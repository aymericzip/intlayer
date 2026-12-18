import { css, html, LitElement } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { type FlagValueOf, useFlag, useFlags } from 'lit-intlayer/flags';
import { customElement } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';

const ACCENT_COLORS = {
  indigo: '#646cff',
  emerald: '#10b981',
  amber: '#f59e0b',
} as const satisfies Record<FlagValueOf<'card-theme'>, string>;

/**
 * Feature flags from a Lit element: `useFlag(this, key).value` reads one typed
 * flag, `useFlags(this).values` every flag. The element renders again when
 * `intlayer live` reports a change.
 */
@customElement('feature-flags-demo')
export class FeatureFlagsDemo extends LitElement {
  private content = useIntlayer('feature-flags-demo').observe(this);
  private cardTheme = useFlag(this, 'card-theme'); // .value: 'indigo' | 'emerald' | 'amber'
  private benchmarkShown = useFlag(this, 'show-benchmark'); // .value: boolean
  private flags = useFlags(this);
  // `cta-copy` drives the variant of this dictionary: no selector needed
  private cta = useIntlayer('feature-flags-cta').observe(this);
  private ctaCopy = useFlag(this, 'cta-copy'); // .value: 'default' | 'urgent'

  static override styles = css`
    .card {
      padding: 20px;
      border: 2px solid;
      border-radius: 12px;
      margin-top: 30px;
      text-align: left;
    }
    h2 {
      margin-top: 0;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
      font-family: monospace;
      font-size: 0.9em;
    }
  `;

  override render() {
    const accentColor = ACCENT_COLORS[this.cardTheme.value];

    return html`
      <section
        class="card"
        data-testid="feature-flags-demo"
        data-card-theme=${this.cardTheme.value}
        style=${styleMap({
          borderColor: accentColor,
          background: `${accentColor}0d`,
        })}
      >
        <h2 style=${styleMap({ color: accentColor })}>${this.content.title}</h2>
        <p>${this.content.description}</p>
        <p>
          ${
            this.benchmarkShown.value
              ? this.content.benchmarkShown
              : this.content.benchmarkHidden
          }
        </p>
        <h3>${this.content.currentValues}</h3>
        <ul>
          ${Object.entries(this.flags.values).map(
            ([flagKey, flagValue]) =>
              html`<li>${flagKey}: ${JSON.stringify(flagValue)}</li>`
          )}
        </ul>
        <div
          data-testid="feature-flags-cta"
          data-cta-copy=${this.ctaCopy.value}
        >
          <h3>${this.cta.title}</h3>
          <button type="button">${this.cta.label}</button>
          <p>${this.cta.description}</p>
        </div>
      </section>
    `;
  }
}
