//! The `style` attribute of a folded element: the CSS variables of a `css`
//! prop or of a styled component, after the keys of the `style` object
//! literal the element already has
//!
//! ```jsx
//! <div style={{ color: "red", "--yD1": on ? __yak_cssValue(x, "px") : void 0 }} />
//! ```

use swc_core::{
  common::DUMMY_SP,
  ecma::ast::{
    Expr, IdentName, JSXAttr, JSXAttrName, JSXAttrOrSpread, JSXAttrValue, JSXExpr,
    JSXExprContainer, KeyValueProp, ObjectLit, Prop, PropName, PropOrSpread, UnaryExpr, UnaryOp,
  },
};

use crate::utils::ast_helper::{condition, paren, void_zero};

/// One write of a CSS variable, e.g. `"--yX"` with the value
/// `__yak_cssValue(x, "px")`
#[derive(Clone, Debug)]
pub(crate) struct CssVariable {
  pub(crate) key: PropName,
  pub(crate) value: Box<Expr>,
  /// the condition of the `css` that sets the variable, e.g. `on` for
  /// `() => on && css("yB", { "--yX": ... })`
  pub(crate) condition: Option<Box<Expr>>,
}

/// `!(test)`
pub(crate) fn not(test: &Expr) -> Box<Expr> {
  Box::new(Expr::Unary(UnaryExpr {
    span: DUMMY_SP,
    op: UnaryOp::Bang,
    arg: paren(Box::new(test.clone())),
  }))
}

/// The object of `style={{ color: "red" }}`. Returns `None` for a style that
/// is no object literal of plain keys, e.g. a string, a variable or an object
/// with a spread: the fold can not add keys to it
pub(crate) fn style_object_literal(attr: &JSXAttr) -> Option<&ObjectLit> {
  let Some(JSXAttrValue::JSXExprContainer(JSXExprContainer {
    expr: JSXExpr::Expr(style),
    ..
  })) = &attr.value
  else {
    return None;
  };
  let Expr::Object(style) = &**style else {
    return None;
  };
  let has_plain_keys = style.props.iter().all(|prop| {
    matches!(prop, PropOrSpread::Prop(prop) if matches!(&**prop, Prop::KeyValue(_) | Prop::Shorthand(_)))
  });
  has_plain_keys.then_some(style)
}

/// `{ color: "red", "--yX": on ? value : void 0 }`: the keys of the element's
/// own style object, then the CSS variables
///
/// A value of `undefined` sets no CSS variable, like the `css` that never
/// ran. A later write to the same CSS variable wins where its condition
/// holds: `b ? second : a ? first : void 0`
pub(crate) fn style_object(mut props: Vec<PropOrSpread>, variables: Vec<CssVariable>) -> Box<Expr> {
  let mut written: Vec<(PropName, Box<Expr>)> = Vec::new();
  for variable in variables {
    let earlier = written
      .iter()
      .position(|(key, _)| key_text(key) == key_text(&variable.key));
    let value = match variable.condition {
      Some(test) => {
        let earlier = earlier.map(|index| std::mem::replace(&mut written[index].1, void_zero()));
        condition(test, variable.value, earlier.unwrap_or_else(void_zero))
      }
      None => variable.value,
    };
    match earlier {
      Some(index) => written[index].1 = value,
      None => written.push((variable.key, value)),
    }
  }
  props.extend(
    written.into_iter().map(|(key, value)| {
      PropOrSpread::Prop(Box::new(Prop::KeyValue(KeyValueProp { key, value })))
    }),
  );
  Box::new(Expr::Object(ObjectLit {
    span: DUMMY_SP,
    props,
  }))
}

fn key_text(key: &PropName) -> Option<String> {
  match key {
    PropName::Ident(ident) => Some(ident.sym.to_string()),
    PropName::Str(value) => Some(value.value.to_string_lossy().into_owned()),
    _ => None,
  }
}

/// `style={value}`
pub(crate) fn style_attr(value: JSXAttrValue) -> JSXAttrOrSpread {
  JSXAttrOrSpread::JSXAttr(JSXAttr {
    span: DUMMY_SP,
    name: JSXAttrName::Ident(IdentName::new("style".into(), DUMMY_SP)),
    value: Some(value),
  })
}
