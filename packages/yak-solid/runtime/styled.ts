import { css, Classes, hasName, joinClassNames, yakComponentSymbol } from "./cssLiteral.js";
import type {
  AnyComponent,
  Styled,
  StyledFn,
  CompiledStyleProcessor,
  StyleObject,
  ClassCollector,
} from "./publicStyledApi.js";
import { createComponent, dynamic, isServer, type JSX } from "@solidjs/web";
import { mergeClasses, normalizeClass } from "./internals/mergeClasses.js";
// the runtime and the app share one theme context; vite can alias this export
import { useTheme } from "@yak/solid/context";
import type { YakTheme } from "./context/index.js";
import { createMemo, merge, omit, type Accessor } from "solid-js";

export const styled = ((Component: AnyComponent<any> | string) => {
  const parent =
    typeof Component === "function"
      ? // read the key, because solid-refresh does not forward an `in` check
        (Component as { [yakComponentSymbol]?: ComponentMetadata })[yakComponentSymbol]
      : undefined;
  return createStyledFactory(parent ? parent.print : componentPrinter(Component), parent);
  // the runtime has loose types: this cast gives it the public types of publicStyledApi
}) as Styled;

export const styledTag = (print: Printer) => createStyledFactory(print) as ReturnType<StyledFn>;

const createStyledFactory = (print: Printer, parent?: ComponentMetadata) =>
  Object.assign(createTemplate(print, parent), {
    attrs: (attrs: RuntimeAttrs) => createTemplate(print, parent, attrs),
  });

const createTemplate = (print: Printer, parent?: ComponentMetadata, attrs?: RuntimeAttrs) => {
  const mergedAttrs = composeAttrs(attrs, parent?.attrs);

  return (first: unknown, ...values: unknown[]) => {
    const own =
      typeof first === "number"
        ? // the compiler folded this call: styled.button(0, ({ $on }) => "yB" + ($on ? " yB1" : ""))
          foldedResolver(first, values[0] as string | FoldFunction)
        : // the other form, e.g. styled(Other)("yB")
          runtimeResolver(css(first, ...values));
    // the chain has a fold function only if each level has one
    const resolver = chainResolvers(own, parent?.resolver);
    const fold = resolver.fold;

    let Yak: AnyComponent<Props>;
    if (!fold || typeof mergedAttrs === "function") {
      // the result can change in ways that only a run shows: one memo per element
      Yak = collectorComponent(print, resolver, mergedAttrs);
    } else if (mergedAttrs) {
      // constant attrs, e.g. .attrs({ type: "button" })
      Yak = foldedAttrsComponent(print, resolver, fold, mergedAttrs);
    } else {
      Yak = foldedComponent(print, resolver, fold);
    }

    const metadata: ComponentMetadata = { attrs: mergedAttrs, resolver, print };
    return Object.assign(Yak, { [yakComponentSymbol]: metadata });
  };
};

const foldedResolver = (flags: number, classOrFold: string | FoldFunction): CssResolver => {
  const fold = typeof classOrFold === "string" ? () => classOrFold : classOrFold;
  return {
    fold,
    flags,
    fixedClass: typeof classOrFold === "string" ? classOrFold : undefined,
    run: (props, classes, style) => {
      // collectorComponent puts the theme into the props
      const names = fold(props, style, props.theme);
      if (names) classes.add(names);
    },
  };
};

// a resolver without style values ignores its props, so its class is collected
// one time, here
const runtimeResolver = (run: CompiledStyleProcessor<unknown>): CssResolver => {
  if (run.$dynamic) return { run, flags: FOLD_STYLE };
  const collected = new Classes();
  run(undefined, collected);
  return foldedResolver(0, collected.generated);
};

const chainResolvers = (own: CssResolver, parent?: CssResolver): CssResolver => {
  if (!parent) return own;
  // two fixed classes join one time, at module load: a function that joins
  // them for each element was 19% slower on the server
  if (parent.fixedClass !== undefined && own.fixedClass !== undefined) {
    return foldedResolver(0, joinClassNames(parent.fixedClass, own.fixedClass));
  }
  const parentFold = parent.fold;
  const ownFold = own.fold;
  return {
    run: (props, classes, style) => {
      parent.run(props, classes, style);
      own.run(props, classes, style);
    },
    fold:
      parentFold &&
      ownFold &&
      ((props, style, theme) =>
        joinClassNames(parentFold(props, style, theme), ownFold(props, style, theme))),
    flags: parent.flags | own.flags,
  };
};

const composeAttrs = (
  attrs: RuntimeAttrs | undefined,
  parent: RuntimeAttrs | undefined,
): RuntimeAttrs | undefined => {
  if (!attrs) return parent;
  if (!parent) return attrs;
  // two objects stay an object, so the component needs no memo
  if (typeof attrs !== "function" && typeof parent !== "function") {
    return combineProps(parent, attrs);
  }
  const own = typeof attrs === "function" ? attrs : () => attrs;
  const parentFn = typeof parent === "function" ? parent : () => parent;
  return (props) => {
    const parentProps = parentFn(props);
    return combineProps(parentProps, own(combineProps(props, parentProps)));
  };
};

/**
 * the class binding and the style binding each call the fold function. so a
 * fold function that writes CSS variables runs one time for each binding.
 * that is faster than one memo per element, which the two bindings can share
 */
const foldedComponent = (
  print: Printer,
  resolver: CssResolver,
  fold: FoldFunction,
): AnyComponent<Props> => {
  const flags = resolver.flags;
  const themed = flags & FOLD_THEME;
  const writesStyle = flags & FOLD_STYLE;
  return (props) => {
    const theme = themed ? themeOf(props) : undefined;
    return print(
      flags ? (p) => fold(p, unusedStyle, theme) : fold,
      writesStyle
        ? (p) => {
            // a copy: the fold function writes CSS variables to it
            const style = { ...toStyleObject(p.style) };
            fold(p, style, theme);
            return style;
          }
        : propsStyle,
      props,
      () => omit(props, isStyledOnlyKey),
    );
  };
};

/**
 * an attrs object never changes, e.g. `.attrs({ type: "button" })`, so the
 * element needs no memo, no collector and no function source
 */
const foldedAttrsComponent = (
  print: Printer,
  resolver: CssResolver,
  fold: FoldFunction,
  attrs: Props,
): AnyComponent<Props> => {
  const flags = resolver.flags;
  const themed = flags & FOLD_THEME;
  const writesStyle = flags & FOLD_STYLE;
  const attrsClass = normalizeClass(attrs.class);
  const attrsSetTheme = "theme" in attrs;
  // a theme that the attrs set reaches the target
  const attrsRest = omit(
    attrs,
    attrsSetTheme ? (key) => key !== "theme" && isStyledOnlyKey(key) : isStyledOnlyKey,
  );
  const fixedClass = resolver.fixedClass;
  return (props) => {
    const theme = attrsSetTheme ? attrs.theme : themed ? themeOf(props) : undefined;
    // a fixed class needs no view of the props
    const view = fixedClass === undefined ? merge(props, attrs) : props;
    const rest = merge(omit(props, isStyledOnlyKey), attrsRest);
    return print(
      () =>
        joinClassNames(
          fixedClass ?? fold(view, unusedStyle, theme),
          joinClassNames(normalizeClass(props.class), attrsClass),
        ),
      writesStyle || attrs.style
        ? () => {
            const style = { ...toStyleObject(props.style), ...toStyleObject(attrs.style) };
            if (writesStyle) fold(view, style, theme);
            return style;
          }
        : () => props.style,
      // the class of the attrs goes after `props.class`, so the class names
      // hold both already
      emptyProps,
      () => rest,
    );
  };
};

const collectorComponent = (
  print: Printer,
  resolver: CssResolver,
  attrs: RuntimeAttrs | undefined,
): AnyComponent<Props> => {
  const attrsFn = typeof attrs === "function" ? attrs : attrs && (() => attrs);
  return (props) => {
    const theme = useTheme();
    // the attrs function and the css pieces read `props.theme`. a theme prop
    // of the author wins over the theme of the provider
    const propsWithTheme = merge({ theme }, props);
    // one memo for the attrs function and the css pieces. a prop that only a
    // css piece reads also reruns the attrs function. that is still cheaper
    // than two memos per element
    const computed = createMemo(() => computeStyles(props, propsWithTheme, attrsFn, resolver), {
      transparent: true,
      sync: true,
    });
    let rest: Props;
    if (attrsFn) {
      // `theme` is no attribute, so the element does not get it. one exception:
      // attrs that set a theme of their own, for a target that is a component
      //   .attrs(() => ({ theme: myTheme }))  the target gets myTheme
      //   .attrs((p) => ({ ...p }))           p.theme is the provider theme: no pass
      const attrsSetTheme = () => {
        const attrs = computed().attrs;
        return !!attrs && "theme" in attrs && attrs.theme !== theme;
      };
      const skip = (key: PropertyKey) =>
        key === "theme" ? !attrsSetTheme() : isStyledOnlyKey(key);
      // this merge() takes a hydration id, because its second source is a
      // function. so it must run before print(), which takes the next id
      rest = merge(omit(props, skip), () => {
        const attrs = computed().attrs;
        return attrs ? omit(attrs, skip) : undefined;
      });
    } else {
      rest = omit(props, isStyledOnlyKey);
    }
    return print(
      () => computed().class ?? "",
      () => computed().style,
      // the printer adds `props.class` to the class names. the memo did that
      // already, so the printer gets no props
      emptyProps,
      () => rest,
    );
  };
};

const componentPrinter = (target: AnyComponent<any> | string): Printer => {
  // a tag without a JSX element (an unknown tag): dynamic() of solid, the slowest form
  const Target = typeof target === "string" ? dynamic(() => target, { static: true }) : target;
  return (classNames, style, props, rest) =>
    createComponent(
      Target,
      merge(
        rest(),
        classAndStyleProps((p) => elementClass(classNames, p), style, props),
      ),
    );
};

const computeStyles = (
  props: Props,
  propsWithTheme: Props,
  attrsFn: ((props: Props) => Props) | undefined,
  resolver: CssResolver,
) => {
  const attrs = attrsFn?.(propsWithTheme);
  const authorClass = normalizeClass(props.class);
  const attrsClass = normalizeClass(attrs?.class);
  const classes = new Classes(
    // attrs like (props) => ({ ...props }) hand the class of the author back
    hasName(authorClass, attrsClass) ? authorClass : joinClassNames(authorClass, attrsClass),
  );
  // a resolver without the style flag writes no style values, so the style
  // object of the author passes through without a copy
  const style =
    resolver.flags & FOLD_STYLE || attrs?.style
      ? { ...toStyleObject(props.style), ...toStyleObject(attrs?.style) }
      : toStyleObject(props.style);
  resolver.run(
    attrs ? merge(propsWithTheme, attrs) : propsWithTheme,
    classes,
    // only a resolver with the style flag writes to the style, and that branch
    // gives an object
    style as StyleObject,
  );
  return {
    class: classes.toString() || undefined,
    style: style && hasKeys(style) ? style : undefined,
    attrs,
  };
};

/**
 * { class: "a", foo: 1 } and { class: "b", bar: 2 }  ->  { class: "a b", foo: 1, bar: 2 }
 * a view, not a copy: a copy would run every author getter here, and
 * a children getter renders (twice, and with the wrong hydration keys)
 */
const combineProps = (props: Props, newProps: Props | null | undefined): Props => {
  if (!newProps) return props;
  return merge(props, newProps, {
    get class() {
      if (!("class" in newProps)) return props.class;
      const own = newProps.class;
      const base = props.class;
      // an equal class counts as nothing: own attrs get the combined props and
      // may hand the same class back, merging it again would duplicate it
      return own && base !== own ? mergeClasses(normalizeClass(base), own) : own;
    },
    get style() {
      if (!("style" in newProps)) return props.style;
      const own = newProps.style;
      const base = props.style;
      return own && base !== own ? { ...toStyleObject(base), ...toStyleObject(own) } : own;
    },
  });
};

/**
 * server: data properties. the values are final there, and a getter for each
 * key costs time for each element (10% to 17% for styled(Component)).
 * browser: getters, so the target follows each update
 */
const classAndStyleProps = (
  className: (props: Props) => string | undefined,
  style: (props: Props) => Props["style"],
  props: Props,
): Props => {
  if (isServer) {
    const extras: Props = { class: className(props) };
    const value = style(props);
    if (value !== undefined) extras.style = value;
    return extras;
  }
  return {
    get class() {
      return className(props);
    },
    get style() {
      return style(props);
    },
  };
};

export const elementClass = (classNames: (props: Props) => string, props: Props) =>
  joinClassNames(classNames(props), normalizeClass(props.class)) || undefined;

const themeOf = (props: Props) => {
  const provider = useTheme();
  return "theme" in props ? props.theme : provider;
};

// a view asks the filter for each key that some code reads, also for a
// symbol, and a symbol has no charCodeAt
const isStyledOnlyKey = (key: PropertyKey) =>
  typeof key !== "string" ||
  key.charCodeAt(0) === 36 /* $ */ ||
  key === "class" ||
  key === "style" ||
  key === "theme";

const propsStyle = (props: Props) => props.style;

// the fold function writes its CSS variables here when only the class names
// matter. nothing reads this object
const unusedStyle: StyleObject = {};

const emptyProps: Props = {};

/** string styles become objects before css variables are added */
const toStyleObject = (style: StyleObject | string | undefined): StyleObject | undefined => {
  if (typeof style !== "string") {
    return style;
  }
  const result: Record<string, string> = {};
  for (const declaration of style.split(";")) {
    const colonIndex = declaration.indexOf(":");
    if (colonIndex === -1) continue;
    const property = declaration.slice(0, colonIndex).trim();
    const value = declaration.slice(colonIndex + 1).trim();
    if (property && value) {
      result[property] = value;
    }
  }
  return result as StyleObject;
};

/** avoids the array that Object.keys makes */
const hasKeys = (object: object): boolean => {
  for (const _ in object) return true;
  return false;
};

/**
 * theme is an accessor: the one of the provider or the one of the author.
 * a "view" in this file is a merge() or omit() of props: it reads the
 * sources on each access and copies nothing
 */
type Props = {
  class?: string;
  style?: StyleObject | string;
  theme?: Accessor<YakTheme>;
} & Record<PropertyKey, unknown>;

/** e.g. ({ $on }, style, theme) => "yB" + ($on ? " yB1" : "") */
type FoldFunction = (props: Props, style?: StyleObject, theme?: Accessor<YakTheme>) => string;

/** fold flag: the fold function reads the theme, its third argument */
const FOLD_THEME = 1;

/**
 * fold flag: the fold function writes CSS variables into its second
 * argument. a resolver that the compiler did not fold also has it: its pieces
 * can write style values
 */
const FOLD_STYLE = 2;

type CssResolver = {
  run: (props: any, classes: ClassCollector, style: StyleObject) => void;
  /**
   * absent when a level of the chain is not folded: such a level can read and
   * remove names in the collector
   */
  fold?: FoldFunction;
  flags: number;
  /** the class names when they never change */
  fixedClass?: string;
};

/**
 * `classNames` and `style` take the props, so a fold function goes in as it is,
 * without a new closure for each element. `rest` is a function, so the element
 * takes its hydration key before a view of the props exists
 */
type Printer = (
  classNames: (props: Props) => string,
  style: (props: Props) => StyleObject | string | undefined,
  props: Props,
  rest: () => Props,
) => JSX.Element;

type RuntimeAttrs = Props | ((props: Props) => Props);

type ComponentMetadata = {
  readonly attrs: RuntimeAttrs | undefined;
  readonly resolver: CssResolver;
  readonly print: Printer;
};
