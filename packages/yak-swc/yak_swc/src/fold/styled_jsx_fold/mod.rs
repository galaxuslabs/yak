//! Folds the JSX of a styled component into the plain element it wraps
//!
//! yak normally emits a runtime component for every styled component. When the
//! styles are fully known at build time it can be skipped: a JSX usage of a
//! same-file static component becomes the plain element with the class names
//! it would have received at runtime, and a `styled(Parent)` chain of same-file
//! static components collapses to that element. The fold is opt-in through
//! `foldStatic` and works for React and Solid.
//!
//! - [`jsx_to_plain_element`] rewrites one JSX usage.
//! - [`can_inline_prop_value`] grades how freely a prop value may be moved,
//!   which the rewrite needs to keep inlining unobservable.
//!
//! ## The three phases
//!
//! 1. **Register.** [`StyledFold::try_register`] runs during the main transform
//!    pass and records every declaration whose usages could be folded. A
//!    dynamic component carries the class name expression the
//!    [styled function fold](super::styled_arrow_function_fold) built from its
//!    conditions. A usage may appear before its declaration (inside a hoisted
//!    function), so the rewrite is deferred until the whole module has been
//!    seen.
//! 2. **Resolve.** [`StyledFold::resolve`] collapses the `styled(Parent)` chains
//!    and drops the components that turned out not to be foldable.
//! 3. **Rewrite.** [`StyledFold::fold_module`] rewrites every foldable JSX usage
//!    into its plain element (see [`jsx_to_plain_element`]) and each collapsed chain's
//!    declaration into the same element (see [`collapse_declarations`]).
//!
//! A component that only folds at its usages keeps its declaration - it is
//! `/*#__PURE__*/` annotated so the minifier removes it once every usage folded
//! and it is not exported. A collapsed chain's declaration is rewritten in place,
//! so an exported chain ships one flat wrapper and its base components stay
//! minifier-removable.

use rustc_hash::{FxHashMap, FxHashSet};
use swc_core::{
  atoms::{Atom, Wtf8Atom},
  common::SyntaxContext,
  ecma::ast::{
    CallExpr, Callee, Decl, Expr, ExprOrSpread, Id, Ident, ImportSpecifier, Lit, MemberProp,
    Module, ModuleDecl, ModuleItem, Pat, Stmt, VarDecl, VarDeclKind,
  },
  ecma::visit::{VisitMut, VisitMutWith},
};

use crate::fold::css_call_to_class_name::merge_class_names;
use crate::fold::styled_arrow_function_fold::FoldedClassNames;
use crate::utils::ast_helper::{str_expr, unwrap_type_casts};
use crate::utils::native_elements::VALID_ELEMENTS;
use crate::variable_visitor::ScopedVariableReference;
use crate::yak_imports::{YakImports, YakRuntime};

mod can_inline_prop_value;
mod jsx_to_plain_element;

/// What a foldable JSX usage is rewritten to
#[derive(Debug, PartialEq)]
enum FoldTarget {
  /// A native DOM element, e.g. `div` for `styled.div`
  Native(Atom),
  /// The wrapped component, e.g. `Card` for `styled(Card)`, with what is known
  /// about whether it is a yak component
  Component(Ident, ComponentKind),
}

/// How a folded `styled(Component)` target forwards transient `$` props
#[derive(Debug, Clone, Copy, PartialEq)]
enum ComponentKind {
  /// A same-file yak component - keeps `$` props for its own class names
  Yak,
  /// A same-file non-yak component - drops `$` props like the runtime does
  Ordinary,
  /// Unknown at compile time, e.g. an import - usages with `$` props keep the
  /// runtime wrapper
  Unknown,
}

impl FoldTarget {
  /// Whether a fold to this target has to remove `$` props like the runtime
  /// removes them before the DOM element or a non-yak component
  fn drops_transient_props(&self) -> bool {
    match self {
      FoldTarget::Native(_) => true,
      FoldTarget::Component(_, kind) => *kind == ComponentKind::Ordinary,
    }
  }
}

/// One same-file module binding relevant to classifying a `styled(Component)`
/// target
enum DeclaredBinding {
  /// A direct `const X = styled...` declaration
  Yak,
  /// A function or class component declaration
  Ordinary,
  /// `const X = Other`
  Alias(Id),
}

/// A styled component whose JSX usages can be folded into their [`FoldTarget`]
#[derive(Debug)]
struct FoldableComponent {
  target: FoldTarget,
  /// The generated static class name, e.g. `"ym7uBBu"`
  class_name: Wtf8Atom,
  /// The class names over props of a dynamic component, `None` for a fully
  /// static one
  dynamic: Option<DynamicClassName>,
}

/// The class names of a dynamic component as one expression over its props,
/// built by the styled function fold, e.g. for
/// `${({ $active }) => $active && css`color: red;`}`:
/// `"ym7uBBu" + ($active ? " ym7uBBu1" : "")`
///
/// A usage replaces each parameter with the attribute value or with a
/// parameter it binds, see `jsx_to_plain_element`
///
/// It copies the two values from `FoldedClassNames` because the React runtime
/// fold consumes the original afterwards
#[derive(Debug)]
struct DynamicClassName {
  class_name: Box<Expr>,
  /// The props the expression reads, in order of their first read, with the
  /// parameter that stands for each in `class_name`
  props: Vec<(Atom, Ident)>,
}

/// The registry of foldable styled components and the driver of their fold
///
/// See the module documentation for the register -> resolve -> rewrite phases.
#[derive(Debug, Default)]
pub struct StyledFold {
  components: FxHashMap<Id, FoldableComponent>,
  /// Same-file bindings initialized directly with a styled literal - they are
  /// yak components which may still read `$` props at runtime
  yak_components: FxHashSet<Id>,
}

impl StyledFold {
  /// Records a same-file binding initialized directly with a styled literal,
  /// whether or not its usages are foldable
  pub(crate) fn mark_yak_component(&mut self, declaration: Option<&ScopedVariableReference>) {
    let Some(declaration) = declaration else {
      return;
    };
    if declaration.parts.len() == 1 {
      self.yak_components.insert(declaration.id.clone());
    }
  }

  /// Registers a styled component if its JSX usages are foldable:
  /// - `declaration` is a plain variable, e.g. `Card` in
  ///   `const Card = styled.div`...``
  /// - `tag` (the original tagged template tag) is `styled.element`,
  ///   `styled("element")` with a native DOM element or `styled(Component)` -
  ///   these shapes exclude `.attrs(...)` chains
  /// - `class_name` is the static root class name of the component, e.g.
  ///   `"yB"` in `__yak_button("yB")`
  /// - `runtime_expressions` holds the compiled `${...}` of the template, and
  ///   `folded` the class name expression the styled function fold built from
  ///   them. A component with runtime expressions registers only when that
  ///   expression exists and reads nothing but plain attributes, see
  ///   `reads_only_attributes`
  pub(crate) fn try_register(
    &mut self,
    declaration: Option<&ScopedVariableReference>,
    tag: &Expr,
    class_name: &str,
    runtime_expressions: &[Expr],
    folded: Option<&FoldedClassNames>,
  ) {
    let Some(declaration) = declaration else {
      return;
    };
    if declaration.parts.len() != 1 {
      return;
    }
    let Some(target) = Self::fold_target(tag) else {
      return;
    };
    let dynamic = if runtime_expressions.is_empty() {
      None
    } else {
      // dynamic styled(Component) wrappers keep the runtime path - the $prop
      // forwarding semantics depend on the wrapped component
      if matches!(target, FoldTarget::Component(..)) {
        return;
      }
      let Some(folded) = folded.filter(|folded| reads_only_attributes(folded)) else {
        return;
      };
      Some(DynamicClassName {
        class_name: Box::new(folded.class_name().clone()),
        props: folded.props().to_vec(),
      })
    };
    let previous = self.components.insert(
      declaration.id.clone(),
      FoldableComponent {
        target,
        class_name: class_name.into(),
        dynamic,
      },
    );
    // a binding can only hold one styled component - a second registration
    // would mean the whole-initializer check in the visitor broke
    debug_assert!(previous.is_none());
  }

  /// Resolves the registry, then applies it to the module
  ///
  /// Must run before the utility import specifiers are collected as it may
  /// request the `mergeClassNames` utility or a native element import
  pub fn fold_module(&mut self, module: &mut Module, yak_imports: &mut YakImports) {
    if self.components.is_empty() {
      return;
    }
    let collapses = self.resolve(module);
    if self.components.is_empty() {
      return;
    }
    if !collapses.is_empty() {
      collapse_declarations(module, &collapses, yak_imports);
    }
    jsx_to_plain_element::fold(module, &self.components, yak_imports);
  }

  /// Drops the components that can not be folded and collapses the
  /// `styled(Parent)` chains
  ///
  /// Only components declared as a top level `const` are safe to fold (`const`
  /// rules out reassignment). A component fold target must be an immutable
  /// binding as well so it still references the styled component's wrapped value
  /// at every usage
  fn resolve(&mut self, module: &Module) -> Vec<Collapse> {
    let immutable = Self::immutable_bindings(module);
    let collapses = self.collapse_chains(&immutable);
    let declared = Self::declared_bindings(module, &self.yak_components);
    for component in self.components.values_mut() {
      if let FoldTarget::Component(target, kind) = &mut component.target {
        *kind = resolve_component_kind(&target.to_id(), &declared, &mut FxHashSet::default());
      }
    }
    self.components.retain(|id, component| {
      immutable.contains_key(id)
        && match &component.target {
          FoldTarget::Native(_) => true,
          FoldTarget::Component(target, _) => immutable.contains_key(&target.to_id()),
        }
    });
    collapses
  }

  /// Classifies same-file top-level bindings as yak components, ordinary
  /// function/class components, or aliases of another binding
  ///
  /// Anything else - imports, HOC calls, conditional bindings - stays absent
  /// and is treated as unknown, which keeps `$` props on the runtime path
  fn declared_bindings(
    module: &Module,
    yak_components: &FxHashSet<Id>,
  ) -> FxHashMap<Id, DeclaredBinding> {
    let mut bindings: FxHashMap<Id, DeclaredBinding> = yak_components
      .iter()
      .map(|id| (id.clone(), DeclaredBinding::Yak))
      .collect();
    for item in &module.body {
      let var = match item {
        ModuleItem::Stmt(Stmt::Decl(Decl::Var(var))) => var,
        ModuleItem::ModuleDecl(ModuleDecl::ExportDecl(export)) => match &export.decl {
          Decl::Var(var) => var,
          _ => continue,
        },
        _ => continue,
      };
      for declarator in &var.decls {
        let (Pat::Ident(name), Some(init)) = (&declarator.name, &declarator.init) else {
          continue;
        };
        let id = name.to_id();
        if yak_components.contains(&id) {
          // already recorded while its styled literal was transformed
          continue;
        }
        let binding = match unwrap_type_casts(init) {
          Expr::Arrow(_) | Expr::Fn(_) | Expr::Class(_) => DeclaredBinding::Ordinary,
          Expr::Ident(alias) => DeclaredBinding::Alias(alias.to_id()),
          _ => continue,
        };
        bindings.insert(id, binding);
      }
    }
    bindings
  }

  /// Collapses every `styled(Parent)` chain whose parent is a same-file, fully
  /// static component into the native element it resolves to
  ///
  /// The collapsed component's registry entry becomes a native target carrying
  /// the whole chain's class names, so its usages fold to that element like any
  /// other static component. The returned list drives the matching declaration
  /// rewrite
  fn collapse_chains(&mut self, immutable: &FxHashMap<Id, u32>) -> Vec<Collapse> {
    let mut collapses = Vec::new();
    for (id, component) in &self.components {
      let FoldTarget::Component(parent, _) = &component.target else {
        continue;
      };
      let mut seen = FxHashSet::default();
      if let Some((element, class_name)) = resolve_chain(&self.components, immutable, id, &mut seen)
      {
        collapses.push(Collapse {
          id: id.clone(),
          parent: parent.to_id(),
          element,
          class_name,
        });
      }
    }
    for collapse in &collapses {
      if let Some(component) = self.components.get_mut(&collapse.id) {
        component.target = FoldTarget::Native(collapse.element.clone());
        component.class_name = collapse.class_name.clone();
      }
    }
    collapses
  }

  /// Matches the tag shapes a JSX usage can be folded for:
  /// - `styled.element` and `styled("element")` with a native DOM element
  /// - `styled(Component)` with an uppercase component reference - a
  ///   lowercase name would be parsed as an intrinsic element in JSX
  ///
  /// `.attrs(...)` chains don't have any of these shapes
  fn fold_target(tag: &Expr) -> Option<FoldTarget> {
    match tag {
      Expr::Member(member) => {
        if !member.obj.is_ident() {
          return None;
        }
        let MemberProp::Ident(element) = &member.prop else {
          return None;
        };
        VALID_ELEMENTS
          .contains(element.sym.as_ref())
          .then(|| FoldTarget::Native(element.sym.clone()))
      }
      Expr::Call(call) => {
        if !matches!(&call.callee, Callee::Expr(callee) if callee.is_ident()) {
          return None;
        }
        let [arg] = call.args.as_slice() else {
          return None;
        };
        if arg.spread.is_some() {
          return None;
        }
        match &*arg.expr {
          Expr::Lit(Lit::Str(element)) => {
            let element = element.value.as_str()?;
            VALID_ELEMENTS
              .contains(element)
              .then(|| FoldTarget::Native(Atom::from(element)))
          }
          Expr::Ident(component) => component
            .sym
            .starts_with(|c: char| c.is_ascii_uppercase())
            .then(|| FoldTarget::Component(component.clone(), ComponentKind::Unknown)),
          _ => None,
        }
      }
      _ => None,
    }
  }

  /// Maps every module scope binding which can not be reassigned to its source
  /// declaration order: top level `const X = ...` (including `export const`) and
  /// import bindings
  ///
  /// The order lets a chain require its parent to be declared first, so an
  /// out-of-order `styled(Parent)` - a const temporal dead zone error at module
  /// eval - is never collapsed into silently working output
  fn immutable_bindings(module: &Module) -> FxHashMap<Id, u32> {
    let mut bindings = FxHashMap::default();
    let mut order: u32 = 0;
    for item in &module.body {
      let var: &VarDecl = match item {
        ModuleItem::Stmt(Stmt::Decl(Decl::Var(var))) => var,
        ModuleItem::ModuleDecl(ModuleDecl::Import(import)) => {
          for specifier in &import.specifiers {
            let local = match specifier {
              ImportSpecifier::Named(named) => &named.local,
              ImportSpecifier::Default(default) => &default.local,
              ImportSpecifier::Namespace(namespace) => &namespace.local,
              #[cfg(swc_ast_unknown)]
              _ => continue,
            };
            bindings.insert(local.to_id(), order);
            order += 1;
          }
          continue;
        }
        ModuleItem::ModuleDecl(ModuleDecl::ExportDecl(export)) => {
          let Decl::Var(var) = &export.decl else {
            continue;
          };
          var
        }
        _ => continue,
      };
      if var.kind != VarDeclKind::Const {
        continue;
      }
      for declarator in &var.decls {
        if let Pat::Ident(name) = &declarator.name {
          bindings.insert(name.to_id(), order);
          order += 1;
        }
      }
    }
    bindings
  }
}

/// `true` when every value the class name expression reads is a JSX attribute
/// of the usage, so a usage can put the attribute values in its place
///
/// The runtime passes the theme, and the expression writes CSS variables to the
/// style prop, neither of which a plain element has. See
/// `is_runtime_injected_prop` for the props the runtime passes differently
fn reads_only_attributes(folded: &FoldedClassNames) -> bool {
  !folded.reads_theme()
    && !folded.writes_style()
    && !folded
      .props()
      .iter()
      .any(|(name, _)| is_runtime_injected_prop(name))
}

/// The runtime passes more than the plain attributes to the class-toggling
/// expressions. The fold can not take these props from the JSX attributes
///
/// `key` is listed for the opposite reason: React strips it before the
/// component sees props, so the runtime path reads `undefined`. A fold would
/// read the attribute value instead, so reading `key` must bail
///
/// `ref` is absent on purpose: React 19, the minimum yak supports, passes
/// it as an ordinary prop, so the runtime and the fold read the same value
fn is_runtime_injected_prop(name: &Atom) -> bool {
  matches!(name.as_ref(), "theme" | "children" | "style" | "key")
    || YakRuntime::is_class_attr(name.as_ref())
}

/// A `styled(Parent)` chain that collapses to a plain element: its declaration
/// and every usage carry the whole chain's class names directly
struct Collapse {
  /// the collapsing component's binding
  id: Id,
  /// the direct parent the declaration wraps, e.g. `Card` in `styled(Card)` -
  /// locates the `styled(Card)(...)` call in the compiled declaration
  parent: Id,
  /// the native element the whole chain resolves to
  element: Atom,
  /// the whole chain's class names
  class_name: Wtf8Atom,
}

/// Resolves a chain of `styled(Parent)` components to the native element and
/// merged class names it collapses into, parent-first
///
/// Returns `None` unless every link is a same-file, immutable, fully static
/// foldable component ending in a native element - a dynamic link keeps the
/// runtime chain, whose class-toggling conditions are not merged in
fn resolve_chain(
  components: &FxHashMap<Id, FoldableComponent>,
  immutable: &FxHashMap<Id, u32>,
  id: &Id,
  seen: &mut FxHashSet<Id>,
) -> Option<(Atom, Wtf8Atom)> {
  // a binding reachable twice would be a cycle - the const temporal dead zone
  // rules it out, but the guard keeps the recursion total
  if !immutable.contains_key(id) || !seen.insert(id.clone()) {
    return None;
  }
  let component = components.get(id)?;
  if component.dynamic.is_some() {
    return None;
  }
  match &component.target {
    FoldTarget::Native(element) => Some((element.clone(), component.class_name.clone())),
    FoldTarget::Component(parent, _) => {
      let parent_id = parent.to_id();
      // a parent declared after the child hits the const temporal dead zone at
      // module eval - collapsing it would mask that `ReferenceError`
      if let (Some(child_order), Some(parent_order)) =
        (immutable.get(id), immutable.get(&parent_id))
      {
        if parent_order >= child_order {
          return None;
        }
      }
      let (element, parent_class) = resolve_chain(components, immutable, &parent_id, seen)?;
      Some((
        element,
        merge_class_names(&parent_class, &component.class_name),
      ))
    }
  }
}

/// Resolves a same-file binding through aliases to how its `$` props are
/// handled
fn resolve_component_kind(
  id: &Id,
  bindings: &FxHashMap<Id, DeclaredBinding>,
  seen: &mut FxHashSet<Id>,
) -> ComponentKind {
  if !seen.insert(id.clone()) {
    return ComponentKind::Unknown;
  }
  match bindings.get(id) {
    Some(DeclaredBinding::Yak) => ComponentKind::Yak,
    Some(DeclaredBinding::Ordinary) => ComponentKind::Ordinary,
    Some(DeclaredBinding::Alias(alias)) => resolve_component_kind(alias, bindings, seen),
    None => ComponentKind::Unknown,
  }
}

/// Rewrites each collapsed component's compiled declaration from its
/// `styled(Parent)(...)` chain call into the plain `__yak.__yak_<element>(...)`
/// call carrying the whole chain's class names, matching a native styled
/// component
fn collapse_declarations(
  module: &mut Module,
  collapses: &[Collapse],
  yak_imports: &mut YakImports,
) {
  let by_id: FxHashMap<Id, &Collapse> = collapses
    .iter()
    .map(|collapse| (collapse.id.clone(), collapse))
    .collect();
  for item in &mut module.body {
    let var = match item {
      ModuleItem::Stmt(Stmt::Decl(Decl::Var(var))) => var,
      ModuleItem::ModuleDecl(ModuleDecl::ExportDecl(export)) => {
        let Decl::Var(var) = &mut export.decl else {
          continue;
        };
        var
      }
      _ => continue,
    };
    for declarator in &mut var.decls {
      let Pat::Ident(name) = &declarator.name else {
        continue;
      };
      let Some(collapse) = by_id.get(&name.to_id()) else {
        continue;
      };
      let Some(init) = declarator.init.as_deref_mut() else {
        continue;
      };
      let callee = yak_imports
        .get_yak_component_import(collapse.element.as_ref())
        .expect("a resolved chain element is a valid native element");
      init.visit_mut_with(&mut RewriteChainCall {
        parent: &collapse.parent,
        class_name: &collapse.class_name,
        callee: Some(callee),
      });
    }
  }
}

/// Replaces the `styled(Parent)(...)` call of a collapsed declaration with the
/// native `__yak.__yak_<element>("<chain classes>")` call, keeping the original
/// call's span so its `/*#__PURE__*/` and extracted-css comments stay attached
struct RewriteChainCall<'a> {
  parent: &'a Id,
  class_name: &'a Wtf8Atom,
  /// the `__yak.__yak_<element>` callee, taken once the chain call is found
  callee: Option<Box<Expr>>,
}

impl VisitMut for RewriteChainCall<'_> {
  fn visit_mut_expr(&mut self, expr: &mut Expr) {
    let Some(callee) = self.callee.take() else {
      return;
    };
    if let Expr::Call(call) = expr {
      if is_chain_call(call, self.parent) {
        *expr = Expr::Call(CallExpr {
          span: call.span,
          ctxt: SyntaxContext::empty(),
          callee: Callee::Expr(callee),
          args: vec![ExprOrSpread {
            spread: None,
            expr: str_expr(self.class_name.clone()),
          }],
          type_args: None,
        });
        return;
      }
    }
    // put the callee back and keep looking - only the chain call consumes it
    self.callee = Some(callee);
    expr.visit_mut_children_with(self);
  }
}

/// Matches the compiled `styled(Parent)(...)` call: a call whose callee is
/// itself a call taking the single wrapped-component argument `Parent`
fn is_chain_call(call: &CallExpr, parent: &Id) -> bool {
  let Callee::Expr(callee) = &call.callee else {
    return false;
  };
  let Expr::Call(inner) = &**callee else {
    return false;
  };
  let [arg] = inner.args.as_slice() else {
    return false;
  };
  arg.spread.is_none() && matches!(&*arg.expr, Expr::Ident(ident) if ident.to_id() == *parent)
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::utils::ast_helper::str_lit;
  use swc_core::common::{SyntaxContext, DUMMY_SP};
  use swc_core::ecma::ast::{CallExpr, ExprOrSpread, IdentName};

  fn call(callee: Expr, args: Vec<Expr>) -> Expr {
    Expr::Call(CallExpr {
      span: DUMMY_SP,
      callee: Callee::Expr(Box::new(callee)),
      args: args
        .into_iter()
        .map(|expr| ExprOrSpread {
          spread: None,
          expr: Box::new(expr),
        })
        .collect(),
      ctxt: SyntaxContext::empty(),
      type_args: None,
    })
  }

  fn member(obj: &str, prop: &str) -> Expr {
    Expr::Member(swc_core::ecma::ast::MemberExpr {
      span: DUMMY_SP,
      obj: Box::new(Expr::Ident(Ident::new(
        obj.into(),
        DUMMY_SP,
        SyntaxContext::empty(),
      ))),
      prop: MemberProp::Ident(IdentName::new(prop.into(), DUMMY_SP)),
    })
  }

  fn str_lit_expr(value: &str) -> Expr {
    Expr::Lit(Lit::Str(str_lit(value.into(), DUMMY_SP)))
  }

  fn ident(name: &str) -> Expr {
    Expr::Ident(Ident::new(name.into(), DUMMY_SP, SyntaxContext::empty()))
  }

  #[test]
  fn fold_target_matches_native_elements_and_components() {
    // styled.div
    assert_eq!(
      StyledFold::fold_target(&member("styled", "div")),
      Some(FoldTarget::Native("div".into()))
    );
    // styled("section")
    assert_eq!(
      StyledFold::fold_target(&call(ident("styled"), vec![str_lit_expr("section")])),
      Some(FoldTarget::Native("section".into()))
    );
    // styled(Component)
    assert!(matches!(
      StyledFold::fold_target(&call(ident("styled"), vec![ident("Component")])),
      Some(FoldTarget::Component(component, ComponentKind::Unknown))
        if component.sym == *"Component"
    ));
    // styled.customElement
    assert_eq!(
      StyledFold::fold_target(&member("styled", "customElement")),
      None
    );
    // styled(lowercase) - would be parsed as an intrinsic element in JSX
    assert_eq!(
      StyledFold::fold_target(&call(ident("styled"), vec![ident("lowercase")])),
      None
    );
    // styled.div.attrs({ ... })
    assert_eq!(
      StyledFold::fold_target(&call(member("styled.div", "attrs"), vec![])),
      None
    );
  }
}
