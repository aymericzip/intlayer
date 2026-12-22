import { type RenderHTMLOptions, useHTML } from './installIntlayerHTML';
import type { RenderHTMLProps } from './renderHTML';

export { type RenderHTMLProps, renderHTML } from './renderHTML';

/**
 * Returns a render function that uses the global provider's configuration
 * (installed via `installIntlayerHTML`): its components, merged with the given
 * ones, or its custom `renderHTML`.
 */
export const useHTMLRenderer = ({ components }: RenderHTMLProps = {}): ((
  content: string
) => string) => {
  const context = useHTML();

  return (content: string) =>
    context.renderHTML(content, { components } as RenderHTMLOptions);
};
