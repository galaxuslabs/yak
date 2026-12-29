//! Splits the class name expression of a styled component into a class name
//! expression and the CSS variables it writes
//!
//! The folded function writes each CSS variable while it builds the class
//! names, which a plain element can not do: `class` and `style` are two
//! attributes. So the usage fold needs one expression for each:
//!
//! ```js
//! // class name expression of the styled function fold
//! "yB" + ($on ? " yB1" + (style["--yB2"] = __yak_cssValue($x, "px"), "") : "")
//! // class name
//! "yB" + ($on ? " yB1" : "")
//! // style
//! { "--yB2": $on ? __yak_cssValue($x, "px") : void 0 }
//! ```
//!
//! A CSS variable inside a condition keeps the condition, so the condition
//! runs one more time for each CSS variable. The runtime runs it one time. So
//! the split stops at a condition that can not run twice:
//!
//! ```js
//! ({ $x }) => isBig($x) && css`left: ${() => $x}px;`
//! ```

use swc_core::{
  ecma::ast::{AssignTarget, BinaryOp, Expr, Ident, Lit, MemberProp, PropName, SimpleAssignTarget},
  ecma::visit::{Visit, VisitWith},
};

use crate::fold::can_inline_prop_value::can_run_twice;
use crate::fold::style_attribute::{not, CssVariable};
use crate::fold::styled_arrow_function_fold::FoldedClassNames;
use crate::utils::ast_helper::{binary, str_expr};

/// Returns the class name expression without its writes to the style object,
/// and the writes in source order
///
/// Returns `None` when:
/// - a write sits where its condition is no plain ternary, e.g. behind a call
///   from a block body or behind the `??` of a guard block
/// - the condition of a write can not run twice, e.g. `isBig($x)`
pub(super) fn split_style_writes(
  folded: &FoldedClassNames,
) -> Option<(Box<Expr>, Vec<CssVariable>)> {
  let mut splitter = Splitter {
    folded,
    conditions: Vec::new(),
    style: Vec::new(),
  };
  let mut class_name = Box::new(folded.class_name().clone());
  splitter.split(&mut class_name)?;
  Some((class_name, splitter.style))
}

struct Splitter<'a> {
  folded: &'a FoldedClassNames,
  /// the conditions around the current expression, outermost first
  conditions: Vec<Box<Expr>>,
  style: Vec<CssVariable>,
}

impl Splitter<'_> {
  fn split(&mut self, expr: &mut Box<Expr>) -> Option<()> {
    if let Some(writes) = self.style_writes(expr) {
      if !self.conditions.iter().all(|test| can_run_twice(test)) {
        return None;
      }
      let condition = (self.conditions.iter().cloned())
        .reduce(|all, next| binary(BinaryOp::LogicalAnd, all, next));
      self
        .style
        .extend(writes.into_iter().map(|(key, value)| CssVariable {
          key,
          value,
          condition: condition.clone(),
        }));
      *expr = str_expr("".into());
      return Some(());
    }
    match &mut **expr {
      Expr::Paren(inner) => self.split(&mut inner.expr),
      Expr::Bin(bin) if bin.op == BinaryOp::Add => {
        self.split(&mut bin.left)?;
        self.split(&mut bin.right)?;
        // `"yB" + ""` -> `"yB"`: every operand is a string
        if is_empty_string(&bin.right) {
          *expr = bin.left.clone();
        } else if is_empty_string(&bin.left) {
          *expr = bin.right.clone();
        }
        Some(())
      }
      Expr::Cond(cond) => {
        self.conditions.push(cond.test.clone());
        self.split(&mut cond.cons)?;
        self.conditions.pop();
        self.conditions.push(not(&cond.test));
        self.split(&mut cond.alt)?;
        self.conditions.pop();
        Some(())
      }
      other => {
        let mut finder = StyleParamFinder {
          folded: self.folded,
          found: false,
        };
        other.visit_with(&mut finder);
        (!finder.found).then_some(())
      }
    }
  }

  /// `(style["--yX"] = $x, style["--yY"] = $y, "")` -> its keys and values
  fn style_writes(&self, expr: &Expr) -> Option<Vec<(PropName, Box<Expr>)>> {
    let Expr::Paren(inner) = expr else {
      return None;
    };
    let Expr::Seq(seq) = &*inner.expr else {
      return None;
    };
    let (last, writes) = seq.exprs.split_last()?;
    if writes.is_empty() || !is_empty_string(last) {
      return None;
    }
    writes
      .iter()
      .map(|write| {
        let Expr::Assign(assign) = &**write else {
          return None;
        };
        let AssignTarget::Simple(SimpleAssignTarget::Member(member)) = &assign.left else {
          return None;
        };
        let Expr::Ident(object) = &*member.obj else {
          return None;
        };
        if !self.folded.is_style_param(object) {
          return None;
        }
        let MemberProp::Computed(key) = &member.prop else {
          return None;
        };
        let Expr::Lit(Lit::Str(key)) = &*key.expr else {
          return None;
        };
        Some((PropName::Str(key.clone()), assign.right.clone()))
      })
      .collect()
  }
}

fn is_empty_string(expr: &Expr) -> bool {
  matches!(expr, Expr::Lit(Lit::Str(value)) if value.value.is_empty())
}

/// Finds a use of the style parameter that `style_writes` did not match
struct StyleParamFinder<'a> {
  folded: &'a FoldedClassNames,
  found: bool,
}

impl Visit for StyleParamFinder<'_> {
  fn visit_ident(&mut self, ident: &Ident) {
    if self.folded.is_style_param(ident) {
      self.found = true;
    }
  }
}
