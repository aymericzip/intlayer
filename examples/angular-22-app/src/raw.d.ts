/** Text of a file, imported with the `?raw` suffix (see `esbuild.plugins.ts`). */
declare module '*?raw' {
  const source: string;
  export default source;
}
