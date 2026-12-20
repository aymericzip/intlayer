/** Whether a content holds no message at all, missing translations included. */
export const isEmptyContent = (content: unknown): boolean =>
  content === undefined ||
  content === null ||
  (typeof content === 'object' && Object.values(content).every(isEmptyContent));
