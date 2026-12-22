/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, usually imported with `?raw`. */
  code: string;
};
