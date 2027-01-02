import { css, styled } from "@yak/react";
import { outlined } from "./other";
import * as mixins from "./mixins";

const local = css`
  outline: 3px solid red;
`;

const getMixin = () => outlined;

// an imported value that a function returns
const Imported = styled.div<{ $on?: boolean }>`
  ${(p) => p.$on && outlined}
`;

const Namespace = styled.div<{ $on?: boolean }>`
  ${(p) => (p.$on ? mixins.large : null)}
`;

const OptionalChain = styled.div<{ $on?: boolean }>`
  ${(p) => p.$on && mixins?.large}
`;

const Block = styled.div<{ $on?: boolean }>`
  &:hover {
    ${(p) => {
      if (p.$on) {
        return outlined;
      }
      return null;
    }}
  }
`;

// a call that a function returns
const Call = styled.div`
  ${() => getMixin()}
`;

const size = (big?: boolean) => (big ? local : null);

const Helper = styled.div<{ $big?: boolean }>`
  ${(p) => size(p.$big)};
`;

const objectOfMixins = { local, large: css`color: blue;` };

type Lookup = { $key: "local" | "large" };

// a mixin that a function picks with a key
const ImportedLookup = styled.div<Lookup>`
  ${(p) => mixins?.[p.$key]};
`;

const LocalLookup = styled.div<Lookup>`
  ${(p) => objectOfMixins[p.$key]};
`;
