//! The rewrite phase of the styled component fold: rewrites every foldable JSX
//! usage of a registered component into the plain element it wraps
//!
//! e.g.
//! ```jsx
//! const Card = styled.div`color: red;`;
//! <Card>Hello</Card>
//! ```
//! becomes
//! ```jsx
//! const Card = __yak.__yak_div("yX");
//! <div className="yX">Hello</div>
//! ```
//!
//! A fully static `styled(Component)` wrapper folds to the wrapped component
//! instead - the target component may come from another file:
//! ```jsx
//! const Extended = styled(Card)`padding: 4px;`;
//! <Extended>Hello</Extended>
//! ```
//! becomes
//! ```jsx
//! <Card className="yE">Hello</Card>
//! ```
//!
//! The conditions of a dynamic component are inlined at the usage. The styled
//! function fold builds one class name expression over the props, and the
//! usage puts the attribute values in place of its parameters:
//! ```jsx
//! const Box = styled.div`${({ $active }) => $active && css`color: red;`}`;
//! // class name expression: "yB" + ($active ? " yA" : "")
//! <Box $active={on}>Hello</Box>
//! ```
//! becomes
//! ```jsx
//! <div className={"yB" + (on ? " yA" : "")}>Hello</div>
//! ```
//! (no constant folding for literal values like `<Box $active>` - the minifier
//! simplifies `"yB" + (true ? " yA" : "")` in production)
//!
//! The CSS variables of a component go into the `style` attribute:
//! ```jsx
//! const Dot = styled.div`left: ${({ $x }) => $x}px;`;
//! <Dot $x={x} />
//! ```
//! becomes
//! ```jsx
//! <div className="yD" style={{ "--yD1": __yak_cssValue(x, "px") }} />
//! ```
//! Solid compiles each key of that object to its own update

use std::borrow::Cow;

use rustc_hash::{FxHashMap, FxHashSet};
use swc_core::{
  atoms::{Atom, Wtf8Atom},
  common::{SyntaxContext, DUMMY_SP},
  ecma::ast::{
    ArrowExpr, ArrowFunctionBody, BinExpr, BinaryOp, Bool, CallExpr, Callee, CondExpr, Expr,
    ExprOrSpread, Function, Id, Ident, Invalid, JSXAttr, JSXAttrName, JSXAttrOrSpread,
    JSXAttrValue, JSXElement, JSXElementChild, JSXElementName, JSXEmptyExpr, JSXExpr,
    JSXExprContainer, Lit, Module, Number, ObjectLit, OptChainExpr, Pat, UnaryExpr, UnaryOp,
  },
  ecma::visit::{Visit, VisitMut, VisitMutWith, VisitWith},
};

use super::{DynamicClassName, FoldTarget, FoldableComponent};
use crate::fold::can_inline_prop_value::{purity, Purity};
use crate::fold::css_call_to_class_name::{
  class_name_attr, expr_attr_value, merge_class_names, with_leading_space,
};
use crate::fold::style_attribute::{style_attr, style_object, style_object_literal};
use crate::utils::ast_helper::{binary, str_expr, str_lit};
use crate::yak_imports::{YakImports, YakRuntime};

/// Rewrites every foldable JSX usage of the registered components in the module
pub(super) fn fold(
  module: &mut Module,
  components: &FxHashMap<Id, FoldableComponent>,
  yak_imports: &mut YakImports,
) {
  let runtime = yak_imports.runtime();
  module.visit_mut_with(&mut FoldVisitor {
    components,
    yak_imports,
    runtime,
  });
}

/// The deferred pass which rewrites foldable JSX usages
struct FoldVisitor<'a> {
  components: &'a FxHashMap<Id, FoldableComponent>,
  yak_imports: &'a mut YakImports,
  runtime: YakRuntime,
}

impl FoldVisitor<'_> {
  /// Folds a usage in place and returns the values its parent has to bind
  /// around the element, which is empty for every shape but the element-wrap
  ///
  /// The element cannot wrap itself: only whoever owns the node can put a call
  /// expression where a JSX element was, and each position needs a different
  /// container. Hence the split between this and the three visitor hooks
  fn try_fold(&mut self, n: &mut JSXElement) -> Vec<Binding> {
    let JSXElementName::Ident(ident) = &n.opening.name else {
      return Vec::new();
    };
    // to_id() carries the scope context so a shadowed local with the same
    // name never matches
    let Some(component) = self.components.get(&ident.to_id()) else {
      return Vec::new();
    };
    // native elements can't take type arguments and the wrapper's type
    // parameters don't match the wrapped component's
    if n.opening.type_args.is_some() {
      return Vec::new();
    }
    let Some(plan) = self.fold_attrs(&n.opening.attrs, component) else {
      return Vec::new();
    };
    let tag = match &component.target {
      FoldTarget::Native(tag) => Ident::new(tag.clone(), ident.span, SyntaxContext::empty()),
      // keep the target's syntax context so the reference stays hygienic
      FoldTarget::Component(target) => Ident::new(target.sym.clone(), ident.span, target.ctxt),
    };
    n.opening.name = JSXElementName::Ident(tag.clone());
    if let Some(closing) = &mut n.closing {
      closing.name = JSXElementName::Ident(tag);
    }
    // the attributes which keep a bound value read its parameter instead - the
    // parent evaluates it once, before the element is built. This runs before
    // the className is placed, while the attribute indices still hold
    for binding in &plan.bindings {
      if let Some(JSXAttrOrSpread::JSXAttr(attr)) = n.opening.attrs.get_mut(binding.attr_index) {
        attr.value = Some(expr_attr_value(Box::new(Expr::Ident(
          binding.param.clone(),
        ))));
      }
    }
    // an existing style attribute changes before the className is placed,
    // while the attribute indices still hold
    let new_style = match plan.style {
      Some(StyleFold::Replace(index, value)) => {
        let JSXAttrOrSpread::JSXAttr(attr) = &mut n.opening.attrs[index] else {
          // fold_style only records the index of a plain JSXAttr
          unreachable!("style index points at a JSXAttr");
        };
        attr.value = Some(value);
        None
      }
      Some(StyleFold::Insert(value)) => Some(value),
      None => None,
    };
    match plan.class_name {
      ClassNameFold::Insert(index, value) => n
        .opening
        .attrs
        .insert(index, class_name_attr(self.runtime, value)),
      ClassNameFold::Replace(index, value) => {
        let JSXAttrOrSpread::JSXAttr(attr) = &mut n.opening.attrs[index] else {
          // fold_attrs only records indices of plain JSXAttr entries
          unreachable!("className index points at a JSXAttr");
        };
        attr.value = Some(value);
      }
    }
    // the runtime strips every $prop before the element, so a fold to a plain
    // element has to as well - the class-toggling expressions already consumed
    // the ones they read at compile time. A component target keeps them: it may
    // be a yak component which still has to read them for its own classes
    if matches!(component.target, FoldTarget::Native(_)) {
      n.opening.attrs.retain(|attr| !is_transient_prop(attr));
    }
    if let Some(value) = new_style {
      n.opening.attrs.push(style_attr(value));
    }
    plan.bindings
  }
}

impl VisitMut for FoldVisitor<'_> {
  /// `<Card $a={f()}/>` in expression position, e.g. an arrow body
  fn visit_mut_expr(&mut self, expr: &mut Expr) {
    expr.visit_mut_children_with(self);
    let bindings = match expr {
      Expr::JSXElement(element) => self.try_fold(element),
      _ => return,
    };
    if bindings.is_empty() {
      return;
    }
    let element = std::mem::replace(expr, Expr::Invalid(Invalid { span: DUMMY_SP }));
    *expr = *bind_params(Box::new(element), bindings);
  }

  /// `<li><Card $a={f()}/></li>` and the same inside a fragment - both are a
  /// JSXElementChild, which cannot hold a call expression, so the wrapped
  /// element moves into braces
  fn visit_mut_jsx_element_child(&mut self, child: &mut JSXElementChild) {
    child.visit_mut_children_with(self);
    let bindings = match child {
      JSXElementChild::JSXElement(element) => self.try_fold(element),
      _ => return,
    };
    if bindings.is_empty() {
      return;
    }
    let JSXElementChild::JSXElement(element) = std::mem::replace(
      child,
      JSXElementChild::JSXExprContainer(JSXExprContainer {
        span: DUMMY_SP,
        expr: JSXExpr::JSXEmptyExpr(JSXEmptyExpr { span: DUMMY_SP }),
      }),
    ) else {
      unreachable!("the child was matched as a JSX element");
    };
    *child = JSXElementChild::JSXExprContainer(JSXExprContainer {
      span: DUMMY_SP,
      expr: JSXExpr::Expr(bind_params(Box::new(Expr::JSXElement(element)), bindings)),
    });
  }

  /// `<Foo icon=<Card $a={f()}/>/>` - the unbraced attribute value form
  fn visit_mut_jsx_attr_value(&mut self, value: &mut JSXAttrValue) {
    value.visit_mut_children_with(self);
    let bindings = match value {
      JSXAttrValue::JSXElement(element) => self.try_fold(element),
      _ => return,
    };
    if bindings.is_empty() {
      return;
    }
    let JSXAttrValue::JSXElement(element) = std::mem::replace(
      value,
      JSXAttrValue::JSXExprContainer(JSXExprContainer {
        span: DUMMY_SP,
        expr: JSXExpr::JSXEmptyExpr(JSXEmptyExpr { span: DUMMY_SP }),
      }),
    ) else {
      unreachable!("the value was matched as a JSX element");
    };
    *value = expr_attr_value(bind_params(Box::new(Expr::JSXElement(element)), bindings));
  }
}

/// Matches `$`-prefixed attributes like `$active`
fn is_transient_prop(attr: &JSXAttrOrSpread) -> bool {
  matches!(
    attr,
    JSXAttrOrSpread::JSXAttr(JSXAttr {
      name: JSXAttrName::Ident(name),
      ..
    }) if name.sym.starts_with('$')
  )
}

/// How the static class name is added to the folded element
enum ClassNameFold {
  /// No className attribute - insert `className="yX"` at this index
  ///
  /// The index is the end of the attribute list unless the className carries a
  /// parameter block, which has to evaluate where the props it binds used to
  Insert(usize, JSXAttrValue),
  /// Merge the static class into the existing className attribute value
  Replace(usize, JSXAttrValue),
}

/// How the CSS variables of the component are added to the folded element
enum StyleFold {
  /// No style attribute - add `style={{ "--yX": value }}` as the last attribute
  Insert(JSXAttrValue),
  /// The usage has `style={{ color: "red" }}` at this index - the CSS
  /// variables follow its keys in the same object
  Replace(usize, JSXAttrValue),
}

/// What the visitor has to do to a foldable usage
struct FoldPlan {
  class_name: ClassNameFold,
  /// the style attribute with the CSS variables of the component, `None` for
  /// a component without CSS variables
  style: Option<StyleFold>,
  /// the values the parent binds around the element, in attribute source
  /// order - empty unless the usage takes the element-wrap
  bindings: Vec<Binding>,
}

/// The folded class name of a dynamic component at one usage
struct DynamicFold {
  class_name: Box<Expr>,
  /// see `FoldPlan::style`
  style: Option<StyleFold>,
  /// where the className is inserted when the usage passes none
  slot: usize,
  /// the values the element-wrap binds, empty for the other shapes
  bindings: Vec<Binding>,
  /// under an element-wrap, the parameter that binds the user's className
  user_class_name_param: Option<Ident>,
}

/// One prop value which stays bound as a parameter because inlining it at every
/// read site would change how often it runs
#[derive(Clone)]
struct Binding {
  /// the prop this stands in for, e.g. `$tilt`
  name: Atom,
  param: Ident,
  /// the attribute's source position - bindings are ordered by it, so the
  /// arguments evaluate in the order attribute position evaluated them
  attr_index: usize,
  value: Box<Expr>,
}

/// The complete case analysis - every foldable usage is exactly one of these
///
/// The ladder looks like [`Purity`] but grades a different thing: a purity
/// level is one value in isolation, a shape is the decision for the whole
/// usage - [`select_shape`] derives it from all the values' purities *plus*
/// their attribute positions, so a level never maps to a shape directly
#[derive(Debug, PartialEq, Eq)]
enum FoldShape {
  /// every consumed value could be put back where it is read: the className is
  /// emitted inline
  Inline,
  /// the values which stay bound are all `$`-props, which only the className
  /// has to see, and nothing observable sits between them
  ClassNameIife,
  /// a bound value also has to reach the element, or the parameter block would
  /// have to jump an observable evaluation: the element itself is wrapped, and
  /// captures everything in source order
  ElementWrap,
}

/// The class name(s) a folded usage contributes
enum YakClassName {
  /// A fully static component - mergeable into string literals at compile time
  Static(Wtf8Atom),
  /// A dynamic component - the base class concatenated with the inlined
  /// class-toggling conditions e.g. `"yX" + (on ? " yY" : "")`
  Dynamic(Box<Expr>),
}

impl YakClassName {
  fn into_expr(self) -> Box<Expr> {
    match self {
      YakClassName::Static(class_name) => str_expr(class_name),
      YakClassName::Dynamic(expr) => expr,
    }
  }
}

/// Where the folded className sits among the attributes, which is where its
/// parameter block evaluates
///
/// A merge keeps the user's className where it is. Otherwise the className goes
/// where the first bound prop was, so the parameter block evaluates exactly
/// where that prop's value used to - appending it would run every argument
/// after all the other attributes instead
fn class_name_slot(
  attrs: &[JSXAttrOrSpread],
  bindings: &[Binding],
  class_name_index: Option<usize>,
) -> usize {
  class_name_index
    .or_else(|| bindings.first().map(|binding| binding.attr_index))
    .unwrap_or(attrs.len())
}

/// Decides the output shape of one usage
///
/// Pure data in, pure data out, so every row of the case analysis is a unit
/// test rather than a fixture run
///
/// The parameter block evaluates at the className slot, so it moves across
/// every attribute between the slot and the props it binds. That is only exact
/// if nothing observable sits in the way. `$`-props never do: an unread one is
/// dropped and never evaluates at all, a value that could be put back where it
/// is read is pure by definition, and a bound one *is* what is moving
fn select_shape(
  attrs: &[JSXAttrOrSpread],
  attr_values: &FxHashMap<Atom, PropValue>,
  bindings: &[Binding],
  class_name_index: Option<usize>,
  runtime: YakRuntime,
) -> FoldShape {
  let (Some(first), Some(last)) = (bindings.first(), bindings.last()) else {
    return FoldShape::Inline;
  };
  // a non-$ prop stays on the element, so its value has to reach both the
  // element and the className - only wrapping the element binds it once
  if bindings
    .iter()
    .any(|binding| !binding.name.starts_with('$'))
  {
    return FoldShape::ElementWrap;
  }
  let slot = class_name_slot(attrs, bindings, class_name_index);
  let span = first.attr_index.min(slot)..=last.attr_index.max(slot);
  for (index, name) in attr_names(attrs) {
    if !span.contains(&index) || Some(index) == class_name_index {
      continue;
    }
    if name.starts_with('$') {
      continue;
    }
    if attr_purity(attr_values, &name) < Purity::Reorder {
      return FoldShape::ElementWrap;
    }
  }
  // the user's className expression composes around the parameter block, so it
  // evaluates after it - which only matches source order if every bound prop
  // came first
  if let Some(class_name_index) = class_name_index {
    if attr_purity(attr_values, runtime.class_attr()) < Purity::Reorder
      && bindings
        .iter()
        .any(|binding| binding.attr_index > class_name_index)
    {
      return FoldShape::ElementWrap;
    }
  }
  FoldShape::ClassNameIife
}

/// `((<params>) => <class name>)(<values>)`
///
/// Binds each value once, in attribute source order, and substitutes the
/// parameter wherever the prop is read - which is exactly what attribute
/// position guaranteed before the fold inlined the component
fn bind_params(class_name: Box<Expr>, bindings: Vec<Binding>) -> Box<Expr> {
  let params = bindings
    .iter()
    .map(|binding| Pat::Ident(binding.param.clone().into()))
    .collect();
  let args = bindings
    .into_iter()
    .map(|binding| ExprOrSpread {
      spread: None,
      expr: binding.value,
    })
    .collect();
  Box::new(Expr::Call(CallExpr {
    span: DUMMY_SP,
    ctxt: SyntaxContext::empty(),
    callee: Callee::Expr(Box::new(Expr::Arrow(ArrowExpr {
      span: DUMMY_SP,
      ctxt: SyntaxContext::empty(),
      params,
      body: Box::new(ArrowFunctionBody::Expr(class_name)),
      is_async: false,
      is_generator: false,
      type_params: None,
      return_type: None,
    }))),
    args,
    type_args: None,
  }))
}

impl FoldVisitor<'_> {
  /// Checks all attributes and computes the folded className value
  /// Returns `None` if the usage is not foldable
  ///
  /// All other attributes (style, ref, event handlers) are forwarded
  /// unchanged - a fully static styled component passes them through to the
  /// DOM element or the wrapped component. $props are dropped from a fold to a
  /// plain element, like the runtime drops them before the DOM
  fn fold_attrs(
    &mut self,
    attrs: &[JSXAttrOrSpread],
    component: &FoldableComponent,
  ) -> Option<FoldPlan> {
    let mut class_name_attr: Option<(usize, &JSXAttr)> = None;
    let mut seen: FxHashSet<&Atom> = FxHashSet::default();
    for (index, attr) in attrs.iter().enumerate() {
      match attr {
        // a spread may carry a className or other props only known at runtime
        JSXAttrOrSpread::SpreadElement(_) => return None,
        JSXAttrOrSpread::JSXAttr(attr) => {
          // everything below keys attributes by their plain name, so a
          // namespaced one (`xlink:href`) would be invisible to the ordering
          // analysis while still evaluating on the element - it would never
          // count as something the parameter block may not jump
          let JSXAttrName::Ident(name) = &attr.name else {
            return None;
          };
          // only the last of a repeated attribute is bound, so the earlier
          // expression would be left on the element and reordered, or dropped
          // with the $prop and never evaluated
          if !seen.insert(&name.sym) {
            return None;
          }
          match name.sym.as_ref() {
            // the runtime deletes the injected theme prop before the DOM
            "theme" => return None,
            // a css prop is folded before this pass runs - if it is still
            // present it is invalid and reported by the runtime path
            "css" => return None,
            name if *name == *self.runtime.class_attr() => class_name_attr = Some((index, attr)),
            _ => {}
          }
        }
        #[cfg(swc_ast_unknown)]
        _ => return None,
      }
    }
    let class_name_index = class_name_attr.map(|(index, _)| index);
    let mut user_class_name = class_name_attr.and_then(|(_, attr)| attr.value.clone());
    let (yak_class, slot, bindings, style) = match &component.dynamic {
      None => (
        YakClassName::Static(component.class_name.clone()),
        attrs.len(),
        Vec::new(),
        None,
      ),
      Some(dynamic) => {
        let fold = self.fold_dynamic(attrs, dynamic, class_name_index)?;
        // the user's className is bound like any other value, so it composes
        // around the parameter block instead of evaluating inside it
        if let Some(param) = fold.user_class_name_param {
          user_class_name = Some(expr_attr_value(Box::new(Expr::Ident(param))));
        }
        let yak_class = match *fold.class_name {
          // a component with CSS variables and no condition: `"yB"`
          Expr::Lit(Lit::Str(class_name)) => YakClassName::Static(class_name.value),
          class_name => YakClassName::Dynamic(Box::new(class_name)),
        };
        (yak_class, fold.slot, fold.bindings, fold.style)
      }
    };
    // every bail has to happen before this: merging registers the
    // `__yak_mergeClassNames` import, and a usage which bailed afterwards would
    // leave the specifier behind with nothing referencing it
    let Some(index) = class_name_index else {
      let value = match yak_class {
        // safe as a raw attribute string only while the class name carries no
        // backslash or quote: those print differently under JS and JSX. A
        // merge routes through expression position for the same reason
        YakClassName::Static(class_name) => {
          // scan the raw WTF-8 bytes: `\` and `"` are ASCII, so this never
          // decodes the value and leaves any emoji or surrogate untouched
          debug_assert!(
            !class_name
              .as_bytes()
              .iter()
              .any(|&b| b == b'\\' || b == b'"'),
            "a folded class name must carry no backslash or quote: {class_name:?}"
          );
          JSXAttrValue::Str(str_lit(class_name, DUMMY_SP))
        }
        YakClassName::Dynamic(expr) => expr_attr_value(expr),
      };
      return Some(FoldPlan {
        class_name: ClassNameFold::Insert(slot, value),
        style,
        bindings,
      });
    };
    let value = self.merge_class_name(&user_class_name?, yak_class)?;
    Some(FoldPlan {
      class_name: ClassNameFold::Replace(index, value),
      style,
      bindings,
    })
  }

  /// The class name expression of a dynamic component at one usage, with each
  /// prop it reads replaced by the attribute value or a bound parameter:
  /// `<Button $on={open} />` -> `"yB" + (open ? " yB1" : "")`
  ///
  /// Returns `None` if the usage has to keep the runtime component
  fn fold_dynamic(
    &self,
    attrs: &[JSXAttrOrSpread],
    dynamic: &DynamicClassName,
    class_name_index: Option<usize>,
  ) -> Option<DynamicFold> {
    let attr_values = attr_value_map(attrs);
    let mut binder = ParamBinder::default();
    let (values, bindings) = binder.split(&dynamic.props, attrs, &attr_values);
    let (style, bindings, style_needs_wrap) = if dynamic.style.is_empty() {
      (None, bindings, false)
    } else {
      let style = fold_style(attrs, dynamic, &values, bindings, self.runtime)?;
      (
        Some(style.attr),
        style.class_name_bindings,
        style.needs_wrap,
      )
    };
    let mut class_name = dynamic.class_name.clone();
    class_name.visit_mut_with(&mut BakeParams { values: &values });
    let shape = if style_needs_wrap {
      FoldShape::ElementWrap
    } else {
      select_shape(
        attrs,
        &attr_values,
        &bindings,
        class_name_index,
        self.runtime,
      )
    };
    Some(match shape {
      FoldShape::Inline => DynamicFold {
        class_name,
        style,
        slot: attrs.len(),
        bindings: Vec::new(),
        user_class_name_param: None,
      },
      // the className carries the parameter block, so it can no longer just be
      // appended: it has to sit where the props it binds used to
      FoldShape::ClassNameIife => DynamicFold {
        slot: class_name_slot(attrs, &bindings, class_name_index),
        class_name: bind_params(class_name, bindings),
        style,
        bindings: Vec::new(),
        user_class_name_param: None,
      },
      FoldShape::ElementWrap => {
        // Solid components run once, so an element-wrap would freeze its
        // bound values. The other shapes stay inside the class attribute,
        // which Solid compiles to an effect, so they stay reactive. Here
        // the usage keeps the runtime component.
        if self.runtime == YakRuntime::Solid {
          return None;
        }
        // the element-wrap moves each value with a call to its arguments, but
        // the CSS variables have to follow the keys of the style object:
        // `<Dot style={{ width: f() }} $x={g()} />`
        if style.is_some() && attr_purity(&attr_values, "style") < Purity::Reorder {
          return None;
        }
        let read: FxHashSet<Atom> = binder.bound.keys().cloned().collect();
        let bindings = full_capture(attrs, &mut binder, &attr_values, &read);
        let user_class_name_param = bindings
          .iter()
          .find(|binding| binding.name == *self.runtime.class_attr())
          .map(|binding| binding.param.clone());
        // the parameters stay in the class name: the wrap binds them
        DynamicFold {
          class_name,
          style,
          slot: attrs.len(),
          bindings,
          user_class_name_param,
        }
      }
    })
  }

  /// Merges the folded yak class name with an existing className value
  /// The class names are unique so the order doesn't matter and no
  /// deduplication is needed
  /// - string literals are merged at compile time
  /// - other expressions are merged through the mergeClassNames runtime
  ///   helper which evaluates the expression only once
  fn merge_class_name(
    &mut self,
    value: &JSXAttrValue,
    yak_class: YakClassName,
  ) -> Option<JSXAttrValue> {
    match value {
      // className="user"
      JSXAttrValue::Str(user) => Some(match yak_class {
        // a JSX attribute string prints with JS escaping but re-parses without
        // it, so a user backslash would double; the container keeps both
        // directions in one regime
        YakClassName::Static(class_name) => expr_attr_value(Box::new(Expr::Lit(Lit::Str(
          str_lit(merge_class_names(&class_name, &user.value), user.span),
        )))),
        // `"yX" + (on ? " yY" : "") + " user"`
        YakClassName::Dynamic(expr) => {
          expr_attr_value(append_class_name_str(expr, &user.value, user.span))
        }
      }),
      JSXAttrValue::JSXExprContainer(JSXExprContainer {
        expr: JSXExpr::Expr(user),
        ..
      }) => {
        let merged = match &**user {
          // className={"user"} - keep the span so an attached
          // /*YAK Extracted CSS:*/ comment from a folded css prop survives
          Expr::Lit(Lit::Str(user)) => match yak_class {
            YakClassName::Static(class_name) => Box::new(Expr::Lit(Lit::Str(str_lit(
              merge_class_names(&class_name, &user.value),
              user.span,
            )))),
            YakClassName::Dynamic(expr) => append_class_name_str(expr, &user.value, user.span),
          },
          _ => Box::new(Expr::Call(CallExpr {
            span: DUMMY_SP,
            callee: Callee::Expr(Box::new(Expr::Ident(
              self.yak_imports.get_yak_utility_ident("mergeClassNames"),
            ))),
            args: vec![
              ExprOrSpread {
                spread: None,
                expr: yak_class.into_expr(),
              },
              ExprOrSpread {
                spread: None,
                expr: user.clone(),
              },
            ],
            ctxt: SyntaxContext::empty(),
            type_args: None,
          })),
        };
        Some(expr_attr_value(merged))
      }
      _ => None,
    }
  }
}

/// The `style` attribute of a usage of a component with CSS variables, e.g.
/// `<Dot $x={x} />` -> `style={{ "--yD1": __yak_cssValue(x, "px") }}`
///
/// A `style` object literal of the usage keeps its keys, and the CSS variables
/// follow them, like the runtime writes them to a copy of the style prop:
/// `style={{ color: "red" }}` -> `style={{ color: "red", "--yD1": ... }}`
///
/// `bindings` holds every value that can not be written at each of its reads,
/// e.g. the call in `$x={f()}`. `react_style` and `solid_style` say what each
/// runtime does with them.
///
/// Returns `None` if the usage has a `style` that is no object literal of
/// plain keys. Such a usage keeps the runtime component
fn fold_style(
  attrs: &[JSXAttrOrSpread],
  dynamic: &DynamicClassName,
  values: &FxHashMap<Id, Cow<'_, Expr>>,
  bindings: Vec<Binding>,
  runtime: YakRuntime,
) -> Option<FoldedStyle> {
  let user_style = attrs.iter().enumerate().find_map(|(index, attr)| match attr {
    JSXAttrOrSpread::JSXAttr(attr)
      if matches!(&attr.name, JSXAttrName::Ident(name) if name.sym == "style") =>
    {
      Some((index, attr))
    }
    _ => None,
  });
  let user_style = match user_style {
    Some((index, attr)) => Some((index, style_object_literal(attr)?)),
    None => None,
  };
  let mut reads = ParamReads::default();
  for variable in &dynamic.style {
    match &variable.condition {
      Some(test) => {
        test.visit_with(&mut reads);
        reads.in_condition(|reads| variable.value.visit_with(reads));
      }
      None => variable.value.visit_with(&mut reads),
    }
  }
  let source = StyleSource {
    user_style,
    dynamic,
    reads,
  };
  match runtime {
    YakRuntime::React => Some(react_style(&source, values, bindings)),
    YakRuntime::Solid => solid_style(&source, values, bindings),
  }
}

/// What both runtimes build the `style` attribute from
struct StyleSource<'a> {
  /// the `style` object literal of the usage, with the index of its attribute
  user_style: Option<(usize, &'a ObjectLit)>,
  dynamic: &'a DynamicClassName,
  /// how the CSS variables read each parameter of the component
  reads: ParamReads,
}

impl StyleSource<'_> {
  /// The read of the parameter that stands for the prop of `binding`
  fn read(&self, binding: &Binding) -> Option<(Id, &ParamRead)> {
    let (_, param) = (self.dynamic.props.iter()).find(|(name, _)| *name == binding.name)?;
    let param = param.to_id();
    let read = self.reads.reads.get(&param)?;
    Some((param, read))
  }

  /// The style object, with `values` in place of the parameters
  fn object(&self, values: &FxHashMap<Id, Cow<'_, Expr>>) -> Box<Expr> {
    let mut variables = self.dynamic.style.clone();
    for variable in &mut variables {
      variable.value.visit_mut_with(&mut BakeParams { values });
      variable
        .condition
        .visit_mut_with(&mut BakeParams { values });
    }
    let user_props = self.user_style.map(|(_, style)| style.props.clone());
    style_object(user_props.unwrap_or_default(), variables)
  }

  fn attr(&self, style: Box<Expr>) -> StyleFold {
    let style = expr_attr_value(style);
    match self.user_style {
      Some((index, _)) => StyleFold::Replace(index, style),
      None => StyleFold::Insert(style),
    }
  }
}

/// React evaluates each attribute one time, in source order. So a usage where
/// the style reads a bound value takes the element-wrap, which binds every
/// value one time and in source order. The class name and the style then read
/// the parameters:
/// `((__yak_$x) => <div className="yD" style={{ "--yD1": __yak_cssValue(__yak_$x, "px") }} />)(f())`
fn react_style(
  source: &StyleSource,
  values: &FxHashMap<Id, Cow<'_, Expr>>,
  bindings: Vec<Binding>,
) -> FoldedStyle {
  let needs_wrap = bindings
    .iter()
    .any(|binding| source.read(binding).is_some());
  FoldedStyle {
    attr: source.attr(source.object(values)),
    class_name_bindings: bindings,
    needs_wrap,
  }
}

/// Solid compiles each key of the object literal to an update of its own, so
/// one changed prop sets one CSS variable. Solid calls a prop value again for
/// each read of the prop, and the runtime reads each prop one time per update
/// of the class names and one time per update of the style. The fold keeps
/// that count:
/// - if the style reads each bound value one time, outside of a condition,
///   each is written at its read: `{ "--yD1": __yak_cssValue(x(), "px") }`
/// - otherwise they become arguments, so each runs one time per update:
///   `((__yak_$on, __yak_$x) => ({ "--yD1": __yak_$on ? ... : void 0 }))(on(), x())`
///
/// Returns `None` if a value that stays on the element can not be written at
/// its read, e.g. `width={f()}` for `({ width }) => width`
fn solid_style(
  source: &StyleSource,
  values: &FxHashMap<Id, Cow<'_, Expr>>,
  bindings: Vec<Binding>,
) -> Option<FoldedStyle> {
  let mut class_name_reads = ParamReads::default();
  source.dynamic.class_name.visit_with(&mut class_name_reads);

  let mut class_name_bindings = Vec::new();
  // each bound value the style reads, with the parameter of the style values
  let mut style_bindings: Vec<(Id, Binding)> = Vec::new();
  // `true` while each of these values can be written at its one read
  let mut writes_at_read = true;
  for binding in bindings {
    let Some((_, param)) = (source.dynamic.props.iter()).find(|(name, _)| *name == binding.name)
    else {
      continue;
    };
    let param = param.to_id();
    if let Some((_, read)) = source.read(&binding) {
      if !binding.name.starts_with('$') {
        return None;
      }
      writes_at_read &= read.count == 1 && !read.in_condition;
      style_bindings.push((param.clone(), binding.clone()));
    }
    if class_name_reads.reads.contains_key(&param) {
      class_name_bindings.push(binding);
    }
  }
  let style = if writes_at_read {
    let mut style_values = values.clone();
    for (param, binding) in &style_bindings {
      style_values.insert(param.clone(), Cow::Owned(Expr::clone(&binding.value)));
    }
    source.object(&style_values)
  } else {
    let bindings = style_bindings.into_iter().map(|(_, binding)| binding);
    bind_params(source.object(values), bindings.collect())
  };
  Some(FoldedStyle {
    attr: source.attr(style),
    class_name_bindings,
    needs_wrap: false,
  })
}

/// What `fold_style` returns
struct FoldedStyle {
  attr: StyleFold,
  /// the bindings the class name expression has to bind
  class_name_bindings: Vec<Binding>,
  /// `true` when the style reads a bound value, so only the element-wrap
  /// keeps the count and the order of the evaluations. React only
  needs_wrap: bool,
}

/// How an expression reads each parameter
#[derive(Default)]
struct ParamReads {
  reads: FxHashMap<Id, ParamRead>,
  /// above zero inside a part of the expression that does not always run one
  /// time: a branch, the right side of `&&`, `||` or `??`, a function
  conditions: u32,
}

struct ParamRead {
  count: u32,
  in_condition: bool,
}

impl ParamReads {
  fn in_condition(&mut self, visit: impl FnOnce(&mut Self)) {
    self.conditions += 1;
    visit(self);
    self.conditions -= 1;
  }
}

impl Visit for ParamReads {
  fn visit_ident(&mut self, ident: &Ident) {
    let in_condition = self.conditions > 0;
    let read = self.reads.entry(ident.to_id()).or_insert(ParamRead {
      count: 0,
      in_condition: false,
    });
    read.count += 1;
    read.in_condition |= in_condition;
  }

  fn visit_cond_expr(&mut self, cond: &CondExpr) {
    cond.test.visit_with(self);
    self.in_condition(|reads| {
      cond.cons.visit_with(reads);
      cond.alt.visit_with(reads);
    });
  }

  fn visit_bin_expr(&mut self, bin: &BinExpr) {
    bin.left.visit_with(self);
    let is_logical = matches!(
      bin.op,
      BinaryOp::LogicalAnd | BinaryOp::LogicalOr | BinaryOp::NullishCoalescing
    );
    if is_logical {
      self.in_condition(|reads| bin.right.visit_with(reads));
    } else {
      bin.right.visit_with(self);
    }
  }

  fn visit_opt_chain_expr(&mut self, chain: &OptChainExpr) {
    self.in_condition(|reads| chain.visit_children_with(reads));
  }

  fn visit_arrow_expr(&mut self, arrow: &ArrowExpr) {
    self.in_condition(|reads| arrow.visit_children_with(reads));
  }

  fn visit_function(&mut self, function: &Function) {
    self.in_condition(|reads| function.visit_children_with(reads));
  }
}

/// Every attribute value the element-wrap binds: everything the usage evaluates
/// which cannot move
///
/// Capturing all of them, rather than only the props the conditions read, is
/// what makes the element-wrap exact by construction. The arguments then
/// evaluate in attribute source order and the element itself only reads
/// parameters, so nothing can jump anything: without it
/// `<Button id={g()} disabled={f()}/>` would run `f` before `g`
fn full_capture<'a>(
  attrs: &'a [JSXAttrOrSpread],
  binder: &mut ParamBinder,
  attr_values: &FxHashMap<Atom, PropValue<'a>>,
  read: &FxHashSet<Atom>,
) -> Vec<Binding> {
  let mut bindings: Vec<Binding> = Vec::new();
  for (attr_index, name) in attr_names(attrs) {
    let Some(prop_value) = attr_values.get(&name) else {
      continue;
    };
    let is_read = read.contains(&name);
    // an unread $prop is dropped before the DOM, so it never evaluates at all
    if !is_read && name.starts_with('$') {
      continue;
    }
    // a value which may move stays where it is, and a value the conditions
    // read has already been put back wherever that was safe
    let free = if is_read {
      Purity::Dup
    } else {
      Purity::Reorder
    };
    if prop_value.purity >= free {
      continue;
    }
    // a repeated attribute binds its last value, like React reads it
    bindings.retain(|binding| binding.name != name);
    bindings.push(Binding {
      param: binder.param_for(&name),
      name,
      attr_index,
      value: Box::new(Expr::clone(&prop_value.value)),
    });
  }
  bindings
}

/// An attribute's value expression and how freely the fold may treat it
struct PropValue<'a> {
  value: Cow<'a, Expr>,
  /// judged once when the map is built - no later step re-walks the value to
  /// ask the same question
  purity: Purity,
}

/// Maps the attribute names to their value expressions for substitution
/// A bare attribute (`<Box $active>`) counts as `true`
/// Values are borrowed where possible and only cloned when substituted
fn attr_value_map(attrs: &[JSXAttrOrSpread]) -> FxHashMap<Atom, PropValue<'_>> {
  let mut values = FxHashMap::default();
  for attr in attrs {
    let JSXAttrOrSpread::JSXAttr(attr) = attr else {
      continue;
    };
    let JSXAttrName::Ident(name) = &attr.name else {
      continue;
    };
    let value = match &attr.value {
      None => Cow::Owned(Expr::Lit(Lit::Bool(Bool {
        span: DUMMY_SP,
        value: true,
      }))),
      // don't add `raw` as it would otherwise break cases which
      // require escaping like `Food &amp; Drink`
      Some(JSXAttrValue::Str(value)) => Cow::Owned(Expr::Lit(Lit::Str(str_lit(
        value.value.clone(),
        value.span,
      )))),
      Some(JSXAttrValue::JSXExprContainer(JSXExprContainer {
        expr: JSXExpr::Expr(expr),
        ..
      })) => Cow::Borrowed(&**expr),
      Some(JSXAttrValue::JSXElement(element)) => Cow::Owned(Expr::JSXElement(element.clone())),
      Some(JSXAttrValue::JSXFragment(fragment)) => Cow::Owned(Expr::JSXFragment(fragment.clone())),
      _ => continue,
    };
    values.insert(
      name.sym.clone(),
      PropValue {
        purity: purity(&value),
        value,
      },
    );
  }
  values
}

/// The judged purity of a named attribute's value
///
/// An attribute the map skipped (an empty `className={}` container) evaluates
/// nothing, so it counts as freely movable
fn attr_purity(attr_values: &FxHashMap<Atom, PropValue>, name: &str) -> Purity {
  attr_values
    .get(&Atom::from(name))
    .map_or(Purity::Dup, |prop_value| prop_value.purity)
}

/// Hands out one parameter per prop name: for each prop the class name
/// expression reads, and for each attribute the element-wrap binds
///
/// One parameter per prop *name*, so a prop read by two conditions, or twice by
/// one condition, is still bound exactly once
#[derive(Default)]
struct ParamBinder {
  /// prop name -> the parameter standing in for every read of it
  bound: FxHashMap<Atom, Ident>,
  /// the parameter names handed out so far - deriving the name from the prop
  /// is lossy, so two props can arrive at one name
  used: FxHashSet<Atom>,
}

impl ParamBinder {
  /// The parameter standing in for `name`, created on first read
  ///
  /// Carries the same `__yak_` prefix as the other synthesized bindings, and
  /// for the same reason: the parameter shares a scope with the attribute
  /// values baked in around it, so a bare `$tilt` would capture the user's own
  /// `$tilt` in `<Row $tilt={f()} $b={$tilt} />`
  fn param_for(&mut self, name: &Atom) -> Ident {
    if let Some(param) = self.bound.get(name) {
      return param.clone();
    }
    // an attribute name is not always an identifier: `data-x` has to become
    // `data_x` to be one, which `data_x` itself already is. A duplicate
    // parameter is a SyntaxError, so disambiguate rather than emit one
    let sanitized: String = name
      .chars()
      .map(|char| {
        if char.is_alphanumeric() || char == '$' {
          char
        } else {
          '_'
        }
      })
      .collect();
    let mut candidate: Atom = format!("__yak_{sanitized}").into();
    let mut suffix = 2;
    while !self.used.insert(candidate.clone()) {
      candidate = format!("__yak_{sanitized}{suffix}").into();
      suffix += 1;
    }
    let param = Ident::from(candidate.as_str());
    self.bound.insert(name.clone(), param.clone());
    param
  }

  /// Decides for each prop the class name expression reads what [BakeParams]
  /// puts in place of its parameter, and which values stay bound
  ///
  /// `props` pairs each prop with the parameter that stands for it in the
  /// expression, e.g. `$on` in `"yB" + ($on ? " yB1" : "")`. That parameter
  /// is replaced by:
  /// - `undefined` if the usage does not pass the prop
  /// - the attribute value if it may be put back where it is read
  /// - the prop's `__yak_` parameter otherwise, which the returned bindings
  ///   bind in attribute source order
  ///
  /// The gate is dup-purity, not "is it read twice": a single read is enough to
  /// change the count, because that read can sit inside a callback or behind a
  /// short circuit
  ///
  /// Registers every prop in `props` order, so the `__yak_` names stay stable
  /// and the element-wrap sees exactly the props the class name reads
  fn split<'a>(
    &mut self,
    props: &[(Atom, Ident)],
    attrs: &[JSXAttrOrSpread],
    attr_values: &FxHashMap<Atom, PropValue<'a>>,
  ) -> (FxHashMap<Id, Cow<'a, Expr>>, Vec<Binding>) {
    let mut values = FxHashMap::default();
    for (name, expr_param) in props {
      let param = self.param_for(name);
      let value = match attr_values.get(name) {
        None => Cow::Owned(undefined_expr()),
        Some(prop_value) if prop_value.purity == Purity::Dup => prop_value.value.clone(),
        Some(_) => Cow::Owned(Expr::Ident(param)),
      };
      values.insert(expr_param.to_id(), value);
    }
    // `fold_attrs` rejects a repeated attribute, so each name binds once
    let bindings = attr_names(attrs)
      .filter_map(|(attr_index, name)| {
        let prop_value = attr_values.get(&name)?;
        if prop_value.purity == Purity::Dup {
          return None;
        }
        Some(Binding {
          param: self.bound.get(&name)?.clone(),
          name,
          attr_index,
          value: Box::new(Expr::clone(&prop_value.value)),
        })
      })
      .collect();
    (values, bindings)
  }
}

/// The name and source position of every named attribute, in source order
fn attr_names(attrs: &[JSXAttrOrSpread]) -> impl Iterator<Item = (usize, Atom)> + '_ {
  attrs.iter().enumerate().filter_map(|(index, attr)| {
    let JSXAttrOrSpread::JSXAttr(JSXAttr {
      name: JSXAttrName::Ident(name),
      ..
    }) = attr
    else {
      return None;
    };
    Some((index, name.sym.clone()))
  })
}

/// Replaces each parameter of the class name expression, e.g. `$active` in
/// `"yB" + ($active ? " yA" : "")`, with the attribute value where inlining it
/// cannot be observed, and with the parameter the usage binds otherwise
///
/// The map is keyed by the identifier id of the parameter, which carries a
/// syntax context of its own, so a user variable of the same name stays as it
/// is. A bound parameter gets the `__yak_` name of [ParamBinder::param_for]
struct BakeParams<'a> {
  values: &'a FxHashMap<Id, Cow<'a, Expr>>,
}

impl VisitMut for BakeParams<'_> {
  fn visit_mut_expr(&mut self, expr: &mut Expr) {
    if let Expr::Ident(ident) = expr {
      if let Some(value) = self.values.get(&ident.to_id()) {
        *expr = Expr::clone(value);
        return;
      }
    }
    expr.visit_mut_children_with(self);
  }
}

/// `undefined` for absent attributes
fn undefined_expr() -> Expr {
  Expr::Unary(UnaryExpr {
    span: DUMMY_SP,
    op: UnaryOp::Void,
    arg: Box::new(Expr::Lit(Lit::Num(Number {
      span: DUMMY_SP,
      value: 0.0,
      raw: None,
    }))),
  })
}

/// `<class_name_expr> + " user"` keeping the user span so an attached
/// /*YAK Extracted CSS:*/ comment from a folded css prop survives
fn append_class_name_str(
  class_name_expr: Box<Expr>,
  user_class_name: &Wtf8Atom,
  span: swc_core::common::Span,
) -> Box<Expr> {
  binary(
    BinaryOp::Add,
    class_name_expr,
    Box::new(Expr::Lit(Lit::Str(str_lit(
      with_leading_space(user_class_name),
      span,
    )))),
  )
}

#[cfg(test)]
mod tests {
  use super::*;
  use swc_core::common::sync::Lrc;
  use swc_core::common::{FileName, SourceMap};
  use swc_core::ecma::ast::EsVersion;
  use swc_core::ecma::parser::{lexer::Lexer, Parser, StringInput, Syntax, TsSyntax};
  /// The attributes of a parsed `<Row … />`
  fn attrs_of(source: &str) -> Vec<JSXAttrOrSpread> {
    let cm: Lrc<SourceMap> = Default::default();
    let fm = cm.new_source_file(Lrc::new(FileName::Anon), source.to_string());
    let lexer = Lexer::new(
      Syntax::Typescript(TsSyntax {
        tsx: true,
        ..Default::default()
      }),
      EsVersion::latest(),
      StringInput::from(&*fm),
      None,
    );
    let expr = Parser::new_from(lexer)
      .parse_expr()
      .unwrap_or_else(|err| panic!("failed to parse `{source}`: {err:?}"));
    match *expr {
      Expr::JSXElement(element) => element.opening.attrs,
      _ => panic!("`{source}` is not a JSX element"),
    }
  }

  /// The `className` attribute's string literal value, whether spelled as a
  /// plain attribute or a `{"..."}` container
  fn class_name_value(source: &str) -> Wtf8Atom {
    for attr in attrs_of(source) {
      let JSXAttrOrSpread::JSXAttr(attr) = attr else {
        continue;
      };
      let JSXAttrName::Ident(name) = &attr.name else {
        continue;
      };
      if name.sym != "className" {
        continue;
      }
      match attr.value.as_ref() {
        Some(JSXAttrValue::Str(str_lit)) => return str_lit.value.clone(),
        Some(JSXAttrValue::JSXExprContainer(JSXExprContainer {
          expr: JSXExpr::Expr(expr),
          ..
        })) => {
          if let Expr::Lit(Lit::Str(str_lit)) = &**expr {
            return str_lit.value.clone();
          }
        }
        _ => {}
      }
    }
    panic!("`{source}` has no className string literal");
  }

  #[test]
  fn a_merge_copies_the_user_class_name_byte_for_byte() {
    // emoji are valid UTF-8, so the merge keeps them - to_string_lossy only
    // replaces unpaired surrogates, which valid UTF-8 never has
    assert_eq!(
      merge_class_names(&"yak".into(), &"🔥".into()).as_str(),
      Some("yak 🔥")
    );
  }

  #[test]
  fn only_a_string_literal_carries_an_unpaired_surrogate() {
    // a JSX attribute string spells escapes literally: `\uD800` is six
    // characters and stays valid UTF-8 - a surrogate cannot enter this way
    assert_eq!(
      class_name_value(r#"<div className="\uD800" />"#).as_str(),
      Some(r"\uD800")
    );
    // a JS string literal decodes the escape to the surrogate, which as_str()
    // cannot represent - this is the only path an unpaired surrogate reaches
    let surrogate = class_name_value(r#"<div className={"\uD800"} />"#);
    assert_eq!(surrogate.as_str(), None);
    // the merge keeps it byte-exact instead of collapsing it to U+FFFD
    let merged = merge_class_names(&"yak".into(), &surrogate);
    assert_eq!(merged.as_str(), None);
    assert_eq!(
      merged.as_bytes(),
      [b"yak ", surrogate.as_bytes()].concat().as_slice()
    );
  }

  /// The shape a usage takes, given which of its props the style conditions
  /// read and could not put back - which is what the [ParamBinder] and
  /// [ParamBinder::split] establish at fold time
  fn shape_of(source: &str, bound: &[&str]) -> FoldShape {
    let attrs = attrs_of(source);
    let attr_values = attr_value_map(&attrs);
    let class_name_index = attr_names(&attrs)
      .find(|(_, name)| name == "className")
      .map(|(index, _)| index);
    let bindings: Vec<Binding> = attr_names(&attrs)
      .filter(|(_, name)| bound.contains(&name.as_ref()))
      .map(|(index, name)| Binding {
        param: Ident::from(format!("__yak_{name}")),
        name,
        attr_index: index,
        // select_shape decides on positions and prop names; the value it binds
        // has already been judged impure by then
        value: Box::new(Expr::Ident(Ident::from("bound_value"))),
      })
      .collect();
    select_shape(
      &attrs,
      &attr_values,
      &bindings,
      class_name_index,
      YakRuntime::React,
    )
  }

  #[test]
  fn a_parameter_name_is_never_handed_out_twice() {
    let mut binder = ParamBinder::default();
    // `data-x` has to be sanitized to be an identifier, and `data_x` already
    // is one - so both want `__yak_data_x`, and two parameters of one name are
    // a SyntaxError rather than a divergence
    let dashed = binder.param_for(&"data-x".into());
    let underscored = binder.param_for(&"data_x".into());
    assert_ne!(dashed.sym, underscored.sym);
    // …while one prop keeps one parameter however often it is read
    assert_eq!(binder.param_for(&"data-x".into()).sym, dashed.sym);
  }

  #[test]
  fn nothing_bound_stays_on_todays_output() {
    assert_eq!(shape_of("<Row $a={size} />", &[]), FoldShape::Inline);
    assert_eq!(shape_of("<Row />", &[]), FoldShape::Inline);
  }

  #[test]
  fn bound_transient_props_only_need_the_class_name() {
    assert_eq!(
      shape_of("<Row $a={f()} />", &["$a"]),
      FoldShape::ClassNameIife
    );
    assert_eq!(
      shape_of("<Row $a={f()} $b={g()} />", &["$a", "$b"]),
      FoldShape::ClassNameIife
    );
    // an impure attribute outside the span the block moves across keeps its
    // order either way
    assert_eq!(
      shape_of("<Row id={g()} $a={f()} />", &["$a"]),
      FoldShape::ClassNameIife
    );
    assert_eq!(
      shape_of("<Row $a={f()} id={g()} />", &["$a"]),
      FoldShape::ClassNameIife
    );
  }

  #[test]
  fn a_bound_prop_kept_on_the_element_wraps_it() {
    // the value has to reach the DOM attribute and the className, and only one
    // binding around both can do that
    assert_eq!(
      shape_of("<Button disabled={f()} />", &["disabled"]),
      FoldShape::ElementWrap
    );
  }

  #[test]
  fn an_evaluation_the_block_cannot_jump_wraps_the_element() {
    // g() ran before h() in attribute position; binding f() and h() together
    // would run it after
    assert_eq!(
      shape_of("<Row $a={f()} id={g()} $b={h()} />", &["$a", "$b"]),
      FoldShape::ElementWrap
    );
    // a reorder-pure obstacle is not one - this is what keeps event handlers,
    // and style objects, on the cheap shape
    assert_eq!(
      shape_of(
        "<Row $a={f()} onClick={() => t()} $b={h()} />",
        &["$a", "$b"]
      ),
      FoldShape::ClassNameIife
    );
    assert_eq!(
      shape_of(
        "<Row $a={f()} style={{ top: 0 }} $b={h()} />",
        &["$a", "$b"]
      ),
      FoldShape::ClassNameIife
    );
    // an unread $prop is dropped and never evaluates, so it is never in the way
    assert_eq!(
      shape_of("<Row $a={f()} $unread={g()} $b={h()} />", &["$a", "$b"]),
      FoldShape::ClassNameIife
    );
  }

  #[test]
  fn a_user_class_name_composes_around_the_parameter_block() {
    // a string merges at compile time and evaluates nothing
    assert_eq!(
      shape_of(r#"<Row $a={f()} className="user" />"#, &["$a"]),
      FoldShape::ClassNameIife
    );
    // cn(x) composes after the block, which is where it already ran
    assert_eq!(
      shape_of("<Row $a={f()} className={cn(x)} />", &["$a"]),
      FoldShape::ClassNameIife
    );
    // …but here it ran *before* f(), and composing would run it after
    assert_eq!(
      shape_of("<Row className={cn(x)} $a={f()} />", &["$a"]),
      FoldShape::ElementWrap
    );
    // a className which evaluates nothing has no order to keep
    assert_eq!(
      shape_of("<Row className={cx} $a={f()} />", &["$a"]),
      FoldShape::ClassNameIife
    );
  }
}
