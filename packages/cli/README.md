# @yak/cli

The command line tool of [yak](https://yak.style): check yak code with the yak lint rules and see the JSX and CSS
that yak compiles it to, without running a build.

![yak debug prints the JSX and CSS that yak compiles Button.tsx to, and a lint warning](https://raw.githubusercontent.com/galaxuslabs/yak/main/packages/cli/preview.svg)

```bash
npx @yak/cli doctor src/Button.tsx    # check a file with the yak lint rules and compile it
npx @yak/cli debug src/Button.tsx     # print the JSX and CSS yak compiles the file to
npx @yak/cli repl                     # compile code as you type it
```

`yak debug` and `yak repl` compile with the `@yak/react` your project has installed. Without a terminal the CLI
prints plain text. It exits with 0 for success, 1 for a problem in the code and 2 for a problem in the call, the
setup or yak itself.

The [CLI docs](https://yak.style/docs/cli) list every command and option.

## License

MIT
