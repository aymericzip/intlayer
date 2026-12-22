import { defineComponent, type PropType } from 'vue';
import { useHTML } from './installIntlayerHTML';
import { type RenderHTMLProps, renderHTML } from './renderHTML';
import type { HTMLComponents } from './types';

export { type RenderHTMLProps, renderHTML } from './renderHTML';

/**
 * Hook that returns a function to render HTML content.
 *
 * Uses the renderer installed by the `intlayerHTML` plugin when available.
 */
export const useHTMLRenderer = ({ components }: RenderHTMLProps = {}) => {
  const context = useHTML();

  return (content: string) => {
    if (context?.renderHTML) {
      return context.renderHTML(content, {
        components,
      });
    }

    return renderHTML(content, {
      components,
    });
  };
};

export const HTMLRenderer = defineComponent({
  name: 'HTMLRenderer',
  props: {
    content: {
      type: String,
      required: true,
    },
    components: {
      type: Object as PropType<HTMLComponents<'permissive', {}>>,
      default: undefined,
    },
  },
  setup(props) {
    const render = useHTMLRenderer({ components: props.components });

    return () => render(props.content);
  },
});
