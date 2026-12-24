/** Content shown after the lines of code reading it. */
export type InlineValue = {
  /** Pieces of code reading the content, as written in the file. */
  expressions: readonly string[];
  value: string;
};

/**
 * Shows the value at the end of its lines, as the VS Code extension does.
 * Drawn from `data-inline-value`, so it is neither selected nor copied.
 */
export const INLINE_VALUE_CLASS_NAME =
  '[&_[data-inline-value]]:after:ms-[3ch] [&_[data-inline-value]]:after:text-muted-foreground/60 [&_[data-inline-value]]:after:italic [&_[data-inline-value]]:after:content-[attr(data-inline-value)]';

/** Marks the lines of code reading a content with its value. */
export const markInlineValues = (
  container: HTMLElement,
  inlineValues: readonly InlineValue[]
): void => {
  for (const line of container.querySelectorAll<HTMLElement>('.line')) {
    const code = line.textContent ?? '';
    const inlineValue = inlineValues.find(({ expressions }) =>
      expressions.some((expression) => code.includes(expression))
    );

    if (inlineValue) line.dataset.inlineValue = inlineValue.value;
    else delete line.dataset.inlineValue;
  }
};
