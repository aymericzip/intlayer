import { useIntlayer } from 'vanilla-intlayer';
import { type FlagValueOf, useFlag, useFlags } from 'vanilla-intlayer/flags';

const ACCENT_COLORS = {
  indigo: '#646cff',
  emerald: '#10b981',
  amber: '#f59e0b',
} as const satisfies Record<FlagValueOf<'card-theme'>, string>;

/**
 * Feature flags in plain TypeScript: `useFlag(key).value` reads one typed
 * flag, `useFlags().value` every flag, and `subscribe` follows the changes
 * of `intlayer live`.
 */
export const setupFeatureFlagsDemo = (container: HTMLElement): void => {
  let content = useIntlayer('feature-flags-demo');
  const cardTheme = useFlag('card-theme'); // .value: 'indigo' | 'emerald' | 'amber'
  const isBenchmarkShown = useFlag('show-benchmark'); // .value: boolean
  const flags = useFlags();
  // `cta-copy` drives the variant of this dictionary: no selector needed
  let cta = useIntlayer('feature-flags-cta');
  const ctaCopy = useFlag('cta-copy'); // .value: 'default' | 'urgent'

  const render = () => {
    const accentColor = ACCENT_COLORS[cardTheme.value];
    const valueItems = Object.entries(flags.value)
      .map(
        ([flagKey, flagValue]) =>
          `<li>${flagKey}: ${JSON.stringify(flagValue)}</li>`
      )
      .join('');

    container.innerHTML = `
      <section data-testid="feature-flags-demo" data-card-theme="${cardTheme.value}" style="padding: 20px; border: 2px solid ${accentColor}; border-radius: 12px; margin-top: 30px; background: ${accentColor}0d; text-align: left;">
        <h2 style="color: ${accentColor}; margin-top: 0;">${content.title}</h2>
        <p>${content.description}</p>
        <p>${isBenchmarkShown.value ? content.benchmarkShown : content.benchmarkHidden}</p>
        <h3>${content.currentValues}</h3>
        <ul style="margin: 0; padding: 0; list-style: none; font-family: monospace; font-size: 0.9em;">${valueItems}</ul>
        <div data-testid="feature-flags-cta" data-cta-copy="${ctaCopy.value}">
          <h3>${cta.title}</h3>
          <button type="button">${cta.label}</button>
          <p>${cta.description}</p>
        </div>
      </section>
    `;
  };

  render();

  // Every flag change goes through `useFlags`: one subscription is enough
  flags.subscribe(render);
  content.onChange((newContent) => {
    content = newContent as typeof content;
    render();
  });
  // A change of `cta-copy` (or of the locale) reads the other variant
  cta.onChange((newContent) => {
    cta = newContent as typeof cta;
    render();
  });
};
