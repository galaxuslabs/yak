/**
 * Writes src/lib/playground/generated/yak-solid-internal.js: the internal runtime of
 * @yak/solid with its JSX compiled. The package ships Solid JSX, which Next.js cannot compile.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { transform } from "@babel/standalone";
import solid from "@solidjs/babel-plugin";

const source = new URL("./internal.jsx", import.meta.resolve("@yak/solid"));
const target = new URL("../src/lib/playground/generated/yak-solid-internal.js", import.meta.url);

const result = transform(await readFile(source, "utf8"), {
  filename: "internal.jsx",
  babelrc: false,
  configFile: false,
  plugins: [[solid, { generate: "dom", hydratable: false }]],
});
if (!result?.code) throw new Error("The Solid compiler returned no code for internal.jsx");

await mkdir(new URL("./", target), { recursive: true });
await writeFile(target, result.code);
console.log("solid runtime: compiled internal.jsx");
