import { ClassNames, ComponentStyles, css } from "./cssLiteral.js";
import { StyleFunction } from "./publicStyledApi.js";

/**
 * Allows to use atomic CSS classes in a styled or css block
 *
 * @usage
 *
 * ```tsx
 * import { styled, atoms } from "@yak/react";
 *
 * const Button = styled.button<{ $primary?: boolean }>`
 *  ${atoms("text-teal-600", "text-base", "rounded-md")}
 *  ${props => props.$primary && atoms("shadow-md")}
 *  ${({ $wide, $round }) => $wide && atoms("w-full", $round && "rounded-full")}
 * `;
 * ```
 */
export const atoms = <T,>(
  ...atoms: (string | StyleFunction<T> | false | null | undefined)[]
): ComponentStyles<T> => {
  const staticClasses = new ClassNames();
  const dynamicFunctions: StyleFunction<T>[] = [];

  for (const atom of atoms) {
    if (typeof atom === "string") {
      staticClasses.add(atom);
    } else if (typeof atom === "function") {
      dynamicFunctions.push(atom);
    }
  }

  // the collected classes are passed as css()'s static class name,
  // only the dynamic atoms stay functions
  // @ts-expect-error the internal implementation of css is not typed
  return css(staticClasses.generated, ...dynamicFunctions);
};
