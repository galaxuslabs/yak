use super::{CSSProp, RelevantProp};
use crate::fold::css_call_to_class_name::{
  class_name_attr, expr_attr_value, fold_css_expr, CssVariables,
};
use crate::fold::style_attribute::{style_attr, style_object, style_object_literal};
use crate::remove_pure_annotation;
use crate::yak_imports::{YakImports, YakRuntime};
use swc_core::{
  common::comments::Comments,
  ecma::ast::{
    JSXAttr, JSXAttrOrSpread, JSXAttrValue, JSXExpr, JSXExprContainer, JSXOpeningElement,
  },
};

impl CSSProp {
  /// Replaces a statically known css prop with a plain className attribute
  /// to avoid the runtime `mergeCssProp` call
  /// Bails out (returns false) if the element has a className or spread attribute
  /// or if the css expression contains mixin references
  ///
  /// e.g.
  /// ```jsx
  /// <div css={css("a")} />                        // -> <div className={"a"} />
  /// <div css={css(() => on && css("b"), "a")} />  // -> <div className={"a" + (on ? " b" : "")} />
  /// <div css={on ? css("a") : css("b")} />        // -> <div className={on ? "a" : "b"} />
  /// ```
  ///
  /// The CSS variables of a dynamic value go into the `style` attribute. A
  /// `style` object literal of the element keeps its keys, and the CSS
  /// variables follow them, like the runtime merges them:
  /// ```jsx
  /// <div css={css({ "--v": __yak_cssValue(() => x, "px") }, "a")} />
  /// // -> <div className={"a"} style={{ "--v": __yak_cssValue(x, "px") }} />
  /// <div style={{ color: "red" }} css={css({ "--v": () => x }, "a")} />
  /// // -> <div style={{ color: "red", "--v": `${x}` }} className={"a"} />
  /// ```
  /// It bails out if the element has a `style` that is no object literal of
  /// plain keys, e.g. a variable or an object with a spread
  ///
  /// React evaluates each attribute one time, in source order, so for React
  /// it also bails out if the fold would change that:
  /// - a CSS variable in a nested `css` reads its condition a second time, so
  ///   the condition must be free of calls: `() => on() && css("b", { "--v": ... })`
  /// - next to a `style` attribute, the value moves to the place of that
  ///   attribute, so the value must be free of calls
  ///
  /// Solid runs the expression of each attribute again when a signal in it
  /// changes, so it has no such limit
  pub(super) fn try_fold(
    &self,
    opening_element: &mut JSXOpeningElement,
    yak_imports: &mut YakImports,
    comments: &impl Comments,
    minify: bool,
  ) -> bool {
    // a spread or className may carry class names only known at runtime
    if self
      .relevant_props
      .iter()
      .any(|&(_, kind)| kind != RelevantProp::Style)
    {
      return false;
    }
    let JSXAttrOrSpread::JSXAttr(JSXAttr {
      value:
        Some(JSXAttrValue::JSXExprContainer(JSXExprContainer {
          expr: JSXExpr::Expr(css_expr),
          ..
        })),
      ..
    }) = &opening_element.attrs[self.index]
    else {
      // invalid css attribute - the runtime path reports the error
      return false;
    };
    let mut variables = CssVariables::new(yak_imports, minify);
    let Some((class_name_expr, folded_call_spans)) =
      fold_css_expr(css_expr, yak_imports, &mut variables)
    else {
      return false;
    };
    let runtime = yak_imports.runtime();
    let style = if variables.variables.is_empty() {
      None
    } else {
      let uses_helper = variables.uses_helper;
      let Some(style) = self.fold_style(opening_element, variables, runtime) else {
        return false;
      };
      if uses_helper {
        yak_imports.get_yak_utility_ident("cssValue");
      }
      Some(style)
    };
    // a folded class name is a string, not a call, so the `/*#__PURE__*/` comment it inherits from its css call is invalid
    for span in folded_call_spans {
      remove_pure_annotation(comments, span.lo);
    }
    opening_element.attrs[self.index] = class_name_attr(runtime, expr_attr_value(class_name_expr));
    match style {
      Some((Some(index), style)) => {
        let JSXAttrOrSpread::JSXAttr(attr) = &mut opening_element.attrs[index] else {
          unreachable!("a style prop is a JSXAttr");
        };
        attr.value = Some(style);
      }
      // the style follows the class name, at the place of the css prop
      Some((None, style)) => opening_element
        .attrs
        .insert(self.index + 1, style_attr(style)),
      None => {}
    }
    true
  }

  /// The `style` attribute value with the CSS variables of the css prop, and
  /// the index of the `style` attribute it replaces. Returns `None` where the
  /// fold has to bail out, see `try_fold`
  fn fold_style(
    &self,
    opening_element: &JSXOpeningElement,
    variables: CssVariables,
    runtime: YakRuntime,
  ) -> Option<(Option<usize>, JSXAttrValue)> {
    let style_index = self
      .relevant_props
      .iter()
      .find(|(_, kind)| *kind == RelevantProp::Style)
      .map(|(index, _)| *index);
    let props = match style_index {
      None => Vec::new(),
      Some(index) => {
        let JSXAttrOrSpread::JSXAttr(attr) = &opening_element.attrs[index] else {
          return None;
        };
        style_object_literal(attr)?.props.clone()
      }
    };
    if runtime == YakRuntime::React
      && (!variables.conditions_can_run_twice
        || style_index.is_some() && !variables.values_can_move)
    {
      return None;
    }
    let style = style_object(props, variables.variables);
    Some((style_index, expr_attr_value(style)))
  }
}
