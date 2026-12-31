/**
 * Downloads a text file in the browser.
 *
 * @param fileName - Name proposed to the user.
 * @param content - Text of the file.
 * @param mimeType - Type of the file.
 */
export const downloadTextFile = (
  fileName: string,
  content: string,
  mimeType: string
): void => {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};
