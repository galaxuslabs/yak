//! The shared primitive of the fold: turns a compiled `css(...)` expression
//! into the static `className` value it stands for, e.g.
//! `css(() => on && css("b"), "a")` into `"a" + (on ? " b" : "")`
//!
//! The [`css` prop fold](super::css_jsx_prop_fold), the
//! [styled JSX fold](super::styled_jsx_fold) and the
//! [styled arrow function fold](super::styled_arrow_function_fold) build on
//! it, together with the JSX attribute builders at the bottom of the module

use crate::fold::can_inline_prop_value::can_run_twice;
use crate::fold::style_attribute::{not, CssVariable};
use crate::fold::styled_arrow_function_fold::is_css_value_call;
use crate::utils::ast_helper::{
  binary, condition, expr_to_template_string, str_expr, unwrap_type_casts,
};
use crate::utils::css_value_call::css_value_call;
use crate::yak_imports::{YakImports, YakRuntime};
use swc_core::{
  atoms::{wtf8::Wtf8Buf, Wtf8Atom},
  common::{Span, Spanned, DUMMY_SP},
  ecma::ast::{
    ArrowExpr, ArrowFunctionBody, BinaryOp, CallExpr, Callee, CondExpr, Expr, Ident, IdentName,
    JSXAttr, JSXAttrName, JSXAttrOrSpread, JSXAttrValue, JSXExpr, JSXExprContainer, Lit, ObjectLit,
    Prop, PropName, PropOrSpread,
  },
};

/// A conditional class name segment: the condition expression, the class name
/// for the truthy branch and an optional class name for the falsy branch
type ConditionSegment = (Box<Expr>, Wtf8Atom, Option<Wtf8Atom>);

/// Collects the CSS variables of a css expression while `fold_css_expr` folds
/// its class names:
///
/// ```js
/// css({ "--yX": __yak_cssValue(() => x, "px") }, "yA")
/// // class name: "yA"
/// // variables:  "--yX": __yak_cssValue(x, "px")
/// ```
///
/// Each value function runs in place, so its return value stands for it. The
/// runtime turns the value of a function without a unit into text, and so does
/// the fold: `` `${x}` `` with the plugin option `minify`, and
/// `__yak_cssValue(x, "")` without it, which checks the value in development
pub(super) struct CssVariables {
  pub(super) variables: Vec<CssVariable>,
  /// `__yak_cssValue`
  helper: Ident,
  minify: bool,
  /// `true` once a value got the helper, so the caller adds its import
  pub(super) uses_helper: bool,
  /// `false` once the condition of a variable has a call, e.g. `on()` in
  /// `() => on() && css("yB", { "--yX": ... })`. The fold reads the condition
  /// one time for the class name and one time for each variable
  pub(super) conditions_can_run_twice: bool,
  /// `false` once a value function returns a value with a call, e.g. `f()`
  /// in `() => f()`. Such a value has to stay at the place of the css prop
  pub(super) values_can_move: bool,
}

impl CssVariables {
  pub(super) fn new(yak_imports: &YakImports, minify: bool) -> Self {
    Self {
      variables: Vec::new(),
      helper: yak_imports.yak_utility_ident("cssValue"),
      minify,
      uses_helper: false,
      conditions_can_run_twice: true,
      values_can_move: true,
    }
  }

  /// Adds the variables of a `{ "--yX": value }` argument
  fn add_object(&mut self, object: &ObjectLit) -> Option<()> {
    for prop in &object.props {
      let PropOrSpread::Prop(prop) = prop else {
        return None;
      };
      let Prop::KeyValue(variable) = &**prop else {
        return None;
      };
      if !matches!(variable.key, PropName::Str(_) | PropName::Ident(_)) {
        return None;
      }
      let value = self.fold_value(&variable.value)?;
      self.variables.push(CssVariable {
        key: variable.key.clone(),
        value,
        condition: None,
      });
    }
    Some(())
  }

  /// `() => x` -> `` `${x}` `` and
  /// `__yak_cssValue(() => x, "px")` -> `__yak_cssValue(x, "px")`
  fn fold_value(&mut self, value: &Expr) -> Option<Box<Expr>> {
    match unwrap_type_casts(value) {
      Expr::Arrow(arrow) => {
        let returned = returned_value(arrow)?;
        self.values_can_move &= can_run_twice(&returned);
        Some(if self.minify {
          expr_to_template_string(returned)
        } else {
          self.uses_helper = true;
          Box::new(css_value_call(*returned, self.helper.clone(), "", false))
        })
      }
      Expr::Call(call) if is_css_value_call(call) => {
        let mut call = call.clone();
        let first = call.args.first_mut()?;
        if first.spread.is_some() {
          return None;
        }
        let Expr::Arrow(arrow) = unwrap_type_casts(&first.expr) else {
          return None;
        };
        let returned = returned_value(arrow)?;
        self.values_can_move &= can_run_twice(&returned);
        first.expr = returned;
        Some(Box::new(Expr::Call(call)))
      }
      _ => None,
    }
  }

  /// Puts every variable from `start` on under a condition
  fn add_condition(&mut self, start: usize, test: &Expr) {
    if start < self.variables.len() {
      self.conditions_can_run_twice &= can_run_twice(test);
    }
    for variable in &mut self.variables[start..] {
      let test = Box::new(test.clone());
      variable.condition = Some(match variable.condition.take() {
        Some(inner) => binary(BinaryOp::LogicalAnd, test, inner),
        None => test,
      });
    }
  }
}

/// The value a function without parameters returns, e.g. `x` for `() => x`
///
/// The runtime calls a returned function again, which the fold does not
fn returned_value(arrow: &ArrowExpr) -> Option<Box<Expr>> {
  if !arrow.params.is_empty() || arrow.is_async || arrow.is_generator {
    return None;
  }
  let ArrowFunctionBody::Expr(body) = &*arrow.body else {
    return None;
  };
  if matches!(unwrap_type_casts(body), Expr::Arrow(_) | Expr::Fn(_)) {
    return None;
  }
  Some(body.clone())
}

/// Folds a compiled css expression into a className expression and the spans
/// of the folded css calls. The CSS variables it sets go to `variables`
/// Returns `None` if the expression is not statically foldable
pub(super) fn fold_css_expr(
  expr: &Expr,
  yak_imports: &YakImports,
  variables: &mut CssVariables,
) -> Option<(Box<Expr>, Vec<Span>)> {
  match unwrap_type_casts(expr) {
    Expr::Call(call) => fold_css_call(call, yak_imports, variables),
    Expr::Cond(cond) => {
      let start = variables.variables.len();
      let (cons, mut folded_call_spans) = fold_css_branch(&cond.cons, yak_imports, variables)?;
      variables.add_condition(start, &cond.test);
      let start = variables.variables.len();
      let (alt, alt_folded_call_spans) = fold_css_branch(&cond.alt, yak_imports, variables)?;
      variables.add_condition(start, &not(&cond.test));
      folded_call_spans.extend(alt_folded_call_spans);
      let class_name_expr = Box::new(Expr::Cond(CondExpr {
        span: cond.span,
        test: cond.test.clone(),
        cons,
        alt,
      }));
      Some((class_name_expr, folded_call_spans))
    }
    // `cond && css("x")` folds to `cond ? "x" : ""`. There is no base class to
    // concatenate onto, so the class name carries no leading space
    Expr::Bin(bin) if bin.op == BinaryOp::LogicalAnd => {
      let class_name = pure_static_css_class(&bin.right, yak_imports)?;
      // keep the span of the css call so the /*YAK Extracted CSS:*/ comment
      // (parsed by extractCss.ts) stays attached
      let css_call_span = unwrap_type_casts(&bin.right).span();
      let class_name_expr = Box::new(Expr::Cond(CondExpr {
        span: css_call_span,
        test: bin.left.clone(),
        cons: str_expr(class_name),
        alt: str_expr("".into()),
      }));
      Some((class_name_expr, vec![css_call_span]))
    }
    _ => None,
  }
}

/// Folds one branch of a css prop ternary: either a foldable css expression or
/// a falsy value, which applies no styles and therefore yields no class name
fn fold_css_branch(
  expr: &Expr,
  yak_imports: &YakImports,
  variables: &mut CssVariables,
) -> Option<(Box<Expr>, Vec<Span>)> {
  if is_falsy_css_value(expr) {
    return Some((str_expr("".into()), Vec::new()));
  }
  fold_css_expr(expr, yak_imports, variables)
}

/// Matches the falsy css prop values `false`, `null` and `undefined`
/// e.g. `css={on ? css`...` : undefined}`
fn is_falsy_css_value(expr: &Expr) -> bool {
  match unwrap_type_casts(expr) {
    Expr::Lit(Lit::Null(_)) => true,
    Expr::Lit(Lit::Bool(bool_lit)) => !bool_lit.value,
    // a local binding named `undefined` would shadow the global, but the css
    // prop type only admits the real `undefined` here
    Expr::Ident(ident) => ident.sym == "undefined",
    _ => false,
  }
}

/// Folds one compiled `css(...)` call: one optional static class string plus
/// zero or more `() => cond && css("x")` or `() => cond ? css("x") : css("y")`
/// condition arrows, and the `{ "--yX": value }` objects of its CSS variables
fn fold_css_call(
  call: &CallExpr,
  yak_imports: &YakImports,
  variables: &mut CssVariables,
) -> Option<(Box<Expr>, Vec<Span>)> {
  if !is_yak_css_callee(&call.callee, yak_imports) {
    return None;
  }
  let mut base: Option<Wtf8Atom> = None;
  let mut segments: Vec<ConditionSegment> = Vec::new();
  for arg in &call.args {
    if arg.spread.is_some() {
      return None;
    }
    match unwrap_type_casts(&arg.expr) {
      Expr::Lit(Lit::Str(class_name)) => {
        if base.is_some() {
          return None;
        }
        base = Some(class_name.value.clone());
      }
      Expr::Arrow(arrow) => segments.push(fold_condition_arrow(arrow, yak_imports, variables)?),
      Expr::Object(object) => variables.add_object(object)?,
      // mixin references are not foldable
      _ => return None,
    }
  }
  // an empty `css()` folds to an empty base `""`, so it can collapse into a
  // ternary arm instead of falling back to the runtime path
  let base = base.unwrap_or_else(|| "".into());
  // "base" + (cond1 ? " a" : "") + (cond2 ? " b" : " c") …
  let mut class_name_expr = str_expr(base);
  for segment in segments {
    class_name_expr = append_condition_segment(class_name_expr, segment);
  }
  // keep the span of the original css call so the /*YAK Extracted CSS:*/
  // comment (parsed by extractCss.ts) stays attached
  match &mut *class_name_expr {
    Expr::Lit(Lit::Str(class_name)) => class_name.span = call.span,
    Expr::Bin(bin) => bin.span = call.span,
    _ => {}
  }
  Some((class_name_expr, vec![call.span]))
}

/// Appends one conditional class name segment to a className expression:
/// `<expr> + (cond ? " a" : "")` or `<expr> + (cond ? " b" : " c")`
fn append_condition_segment(
  class_name_expr: Box<Expr>,
  (test, cons_class, alt_class): ConditionSegment,
) -> Box<Expr> {
  let alt = match alt_class {
    Some(class_name) => str_expr(with_leading_space(&class_name)),
    None => str_expr("".into()),
  };
  binary(
    BinaryOp::Add,
    class_name_expr,
    condition(test, str_expr(with_leading_space(&cons_class)), alt),
  )
}

/// Matches the compiled condition shapes `() => cond && css("x")` and
/// `() => cond ? css("x") : css("y")` and returns the condition expression
/// plus the static class name(s)
fn fold_condition_arrow(
  arrow: &ArrowExpr,
  yak_imports: &YakImports,
  variables: &mut CssVariables,
) -> Option<ConditionSegment> {
  if !arrow.params.is_empty() || arrow.is_async || arrow.is_generator {
    return None;
  }
  let ArrowFunctionBody::Expr(body) = &*arrow.body else {
    return None;
  };
  fold_condition_body(body, yak_imports, variables)
}

/// Matches the condition shapes `cond && css("x")` and
/// `cond ? css("x") : css("y")` and returns the condition expression
/// plus the static class name(s)
fn fold_condition_body(
  body: &Expr,
  yak_imports: &YakImports,
  variables: &mut CssVariables,
) -> Option<ConditionSegment> {
  match unwrap_type_casts(body) {
    Expr::Bin(bin) if bin.op == BinaryOp::LogicalAnd => {
      let start = variables.variables.len();
      let class_name = static_css_class(&bin.right, yak_imports, variables)?;
      variables.add_condition(start, &bin.left);
      Some((bin.left.clone(), class_name, None))
    }
    Expr::Cond(cond) => {
      let start = variables.variables.len();
      let cons_class = static_css_class(&cond.cons, yak_imports, variables)?;
      variables.add_condition(start, &cond.test);
      let start = variables.variables.len();
      let alt_class = static_css_class(&cond.alt, yak_imports, variables)?;
      variables.add_condition(start, &not(&cond.test));
      Some((cond.test.clone(), cons_class, Some(alt_class)))
    }
    _ => None,
  }
}

/// Matches a `css("x", { "--yX": value })` call: at most one static class
/// string, and the objects of its CSS variables, which go to `variables`
fn static_css_class(
  expr: &Expr,
  yak_imports: &YakImports,
  variables: &mut CssVariables,
) -> Option<Wtf8Atom> {
  let Expr::Call(call) = unwrap_type_casts(expr) else {
    return None;
  };
  if !is_yak_css_callee(&call.callee, yak_imports) {
    return None;
  }
  let mut class_name: Option<Wtf8Atom> = None;
  for arg in &call.args {
    if arg.spread.is_some() {
      return None;
    }
    match unwrap_type_casts(&arg.expr) {
      Expr::Lit(Lit::Str(value)) if class_name.is_none() => class_name = Some(value.value.clone()),
      Expr::Object(object) => variables.add_object(object)?,
      _ => return None,
    }
  }
  Some(class_name.unwrap_or_else(|| "".into()))
}

/// Matches a `css("x")` call carrying exactly one static class string
pub(super) fn pure_static_css_class(expr: &Expr, yak_imports: &YakImports) -> Option<Wtf8Atom> {
  let Expr::Call(call) = unwrap_type_casts(expr) else {
    return None;
  };
  if !is_yak_css_callee(&call.callee, yak_imports) {
    return None;
  }
  // an argument-less css() carries neither a class name nor runtime content,
  // so it contributes an empty class name
  if call.args.is_empty() {
    return Some("".into());
  }
  if call.args.len() != 1 {
    return None;
  }
  let arg = &call.args[0];
  if arg.spread.is_some() {
    return None;
  }
  match unwrap_type_casts(&arg.expr) {
    Expr::Lit(Lit::Str(class_name)) => Some(class_name.value.clone()),
    _ => None,
  }
}

/// Matches a callee that resolves to a yak `css` import
pub(super) fn is_yak_css_callee(callee: &Callee, yak_imports: &YakImports) -> bool {
  match callee {
    Callee::Expr(expr) => match unwrap_type_casts(expr) {
      Expr::Ident(ident) => yak_imports.yak_css_idents().contains(&ident.to_id()),
      _ => false,
    },
    _ => false,
  }
}

/// Matches a callee that resolves to a yak style function: `css`, which an
/// inline template compiles to, or `atoms`
pub(super) fn is_yak_style_callee(callee: &Callee, yak_imports: &YakImports) -> bool {
  is_yak_css_callee(callee, yak_imports) || is_yak_atoms_callee(callee, yak_imports)
}

/// Matches a callee that resolves to the yak `atoms` import
pub(crate) fn is_yak_atoms_callee(callee: &Callee, yak_imports: &YakImports) -> bool {
  match callee {
    Callee::Expr(expr) => match unwrap_type_casts(expr) {
      Expr::Ident(ident) => {
        yak_imports.get_yak_library_name_for_ident(&ident.to_id()) == Some("atoms".into())
      }
      _ => false,
    },
    _ => false,
  }
}

/// Joins two class names with a single space, e.g. `"a"` and `"b"` -> `"a b"`
///
/// Concatenates at the WTF-8 level so a user class name is copied byte for byte:
/// emoji and any other content survive intact, where a lossy String round-trip
/// would replace unpaired surrogates with U+FFFD
pub(super) fn merge_class_names(first: &Wtf8Atom, second: &Wtf8Atom) -> Wtf8Atom {
  let mut buf = Wtf8Buf::with_capacity(first.len() + 1 + second.len());
  buf.push_wtf8(first);
  buf.push_str(" ");
  buf.push_wtf8(second);
  buf.into()
}

/// Prefixes a class name with a space so it can be concatenated onto a base
/// class, e.g. `"a"` -> `" a"`
pub(super) fn with_leading_space(class_name: &Wtf8Atom) -> Wtf8Atom {
  // an empty class name (from an empty `css``) contributes nothing
  if class_name.is_empty() {
    return "".into();
  }
  let mut buf = Wtf8Buf::with_capacity(1 + class_name.len());
  buf.push_str(" ");
  buf.push_wtf8(class_name);
  buf.into()
}

/// Wraps an expression into a `{...}` JSX attribute value
pub(super) fn expr_attr_value(expr: Box<Expr>) -> JSXAttrValue {
  JSXAttrValue::JSXExprContainer(JSXExprContainer {
    span: DUMMY_SP,
    expr: JSXExpr::Expr(expr),
  })
}

/// Builds the runtime's class JSX attribute
pub(super) fn class_name_attr(runtime: YakRuntime, value: JSXAttrValue) -> JSXAttrOrSpread {
  JSXAttrOrSpread::JSXAttr(JSXAttr {
    span: DUMMY_SP,
    name: JSXAttrName::Ident(IdentName::new(runtime.class_attr().into(), DUMMY_SP)),
    value: Some(value),
  })
}
