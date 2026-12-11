/**
 * Normalize Solid `class` values for string merging.
 * Solid 2 allows strings, arrays and object syntax on the class attribute.
 */
export const normalizeClass = (value: unknown): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(normalizeClass).filter(Boolean).join(" ");
  if (typeof value === "object") {
    return Object.keys(value)
      .filter((key) => (value as Record<string, unknown>)[key])
      .join(" ");
  }
  return String(value);
};

/**
 * Merges a user `class` value with the folded yak class name.
 *
 * The user class comes first, like in the runtime styled component.
 * Injected by the compiler (as `__yak_mergeClassNames`) when it replaces a JSX
 * usage of a fully static styled component with a plain element:
 * ```tsx
 * const Card = styled.div`color: red;`;
 * <Card class={active() && "active"} />
 * ```
 * becomes
 * ```tsx
 * <div class={__yak_mergeClassNames(active() && "active", "yX")} />
 * ```
 * combineProps in styled.ts uses it for two attrs layers' classes as well.
 */
export const mergeClasses = (first: unknown, second: unknown): string | undefined => {
  const a = normalizeClass(first);
  const b = normalizeClass(second);
  if (!a) return b || undefined;
  if (!b) return a;
  return a + " " + b;
};
