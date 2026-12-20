/**
 * Replaces every `{{name}}` placeholder of the prompt in a single pass, so
 * values containing `$&` or `{{…}}` (source code, content) are kept verbatim.
 *
 * @param template - The prompt template.
 * @param values - The value of each placeholder.
 * @returns The prompt, with unknown placeholders left untouched.
 */
export const fillPromptTemplate = (
  template: string,
  values: Record<string, string>
): string =>
  template.replace(
    /\{\{(\w+)\}\}/g,
    (placeholder, name: string) => values[name] ?? placeholder
  );
