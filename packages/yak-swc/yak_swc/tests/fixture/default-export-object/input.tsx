import { css, styled } from "@yak/react";

// Every mixin and component in a default exported object is an export
const theme = {
  title: css`
    font-size: 24px;
  `,
  buttons: {
    Primary: styled.button`
      color: red;
    `,
  },
};

export default theme;
