<script lang="ts">
import { useDictionary } from '../../src/client/useDictionary';

type TestDictionary = { key: string; content: Record<string, never> };

const { dictionary }: { dictionary: TestDictionary } = $props();

let variant = $state('default');
const selectorState = $state({ variant: 'default' });

const fromFunction = useDictionary(dictionary as never, () => ({ variant }));
const fromStateObject = useDictionary(dictionary as never, () => selectorState);
const fromPlainObject = useDictionary(dictionary as never, { variant: 'promo' });

/** Changes the `$state` read by the function selector. */
export const setVariant = (nextVariant: string): void => {
  variant = nextVariant;
};

/** Changes a field of the `$state` object returned by the function selector. */
export const setStateVariant = (nextVariant: string): void => {
  selectorState.variant = nextVariant;
};
</script>

<p id="function">{($fromFunction as { label: string }).label}</p>
<p id="state">{($fromStateObject as { label: string }).label}</p>
<p id="object">{($fromPlainObject as { label: string }).label}</p>
