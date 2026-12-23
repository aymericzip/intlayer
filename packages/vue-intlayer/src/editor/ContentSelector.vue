<script lang="ts">
import { isEnabled } from '@intlayer/core/editor';
import { defineComponent, h, onMounted, ref } from 'vue';

export default defineComponent({
  name: 'ContentSelector',
  props: {
    dictionaryKey: {
      type: String,
      required: true,
    },
    keyPath: {
      type: Array,
      required: true,
    },
  },
  setup(props, { slots }) {
    // The server is never in the editor frame and renders no wrapper: wrap
    // once mounted, so hydration finds the markup the server rendered
    const isMounted = ref(false);

    if (process.env['INTLAYER_EDITOR_ENABLED'] !== 'false' && isEnabled) {
      onMounted(() => {
        isMounted.value = true;
      });
    }

    return () => {
      if (
        process.env['INTLAYER_EDITOR_ENABLED'] === 'false' ||
        !isEnabled ||
        !isMounted.value
      ) {
        return slots.default?.();
      }

      return h(
        'intlayer-content-selector-wrapper',
        {
          'key-path': JSON.stringify(props.keyPath),
          'dictionary-key': props.dictionaryKey,
        },
        slots.default?.()
      );
    };
  },
});
</script>
