import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { customElement, state } from 'lit/decorators.js';
import { cn } from '../../components/ui/cn';
import { demoRow } from '../../components/ui/DemoRow';
import { panel } from '../../components/ui/Panel';
import { segmentedControl } from '../../components/ui/SegmentedControl';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';

const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;

type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];

const control = (label: unknown, input: unknown): TemplateResult =>
  html`<div class="flex flex-col gap-1.5">
    <span class="text-xs text-neutral">${label}</span>
    ${input}
  </div>`;

const STEPPER_BUTTON_CLASS_NAME =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Playground of the content nodes: the controls feed the values every node
 * is called with.
 */
@customElement('content-nodes-demo')
export class ContentNodesDemo extends ShowcaseElement {
  private readonly content = useIntlayer('content-nodes').observe(this);

  @state() private count = 1;

  @state() private name = 'Alex';

  @state() private isOnline = true;

  @state() private gender: Gender = 'female';

  @state() private status: PostStatus = 'published';

  private renderControls(): TemplateResult {
    const { controls } = this.content;
    const { count } = this;
    // Fields read by name, so the build can purge the unused ones
    const genderLabels: Record<Gender, unknown> = {
      male: controls.genders.male,
      female: controls.genders.female,
      fallback: controls.genders.fallback,
    };

    return panel(
      { className: 'flex h-fit flex-col gap-5 lg:sticky lg:top-24' },
      html`${control(
        controls.count,
        html`<div class="flex items-center gap-3">
          <button
            type="button"
            aria-label=${controls.decrement.value}
            ?disabled=${count === 0}
            @click=${() => {
              this.count = count - 1;
            }}
            class=${STEPPER_BUTTON_CLASS_NAME}
          >
            −
          </button>
          <input
            type="range"
            min="0"
            max=${MAX_COUNT}
            value=${count}
            .value=${String(count)}
            aria-label=${controls.count.value}
            @input=${(event: InputEvent) => {
              this.count = Number((event.target as HTMLInputElement).value);
            }}
            class="flex-1 accent-(--accent)"
          />
          <button
            type="button"
            aria-label=${controls.increment.value}
            ?disabled=${count === MAX_COUNT}
            @click=${() => {
              this.count = count + 1;
            }}
            class=${STEPPER_BUTTON_CLASS_NAME}
          >
            +
          </button>
          <span class="w-6 text-end font-mono text-sm">${count}</span>
        </div>`
      )}
      ${control(
        controls.name,
        html`<input
          type="text"
          value=${this.name}
          .value=${this.name}
          @input=${(event: InputEvent) => {
            this.name = (event.target as HTMLInputElement).value;
          }}
          class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
        />`
      )}
      ${control(
        controls.online,
        html`<button
          type="button"
          role="switch"
          aria-checked=${this.isOnline ? 'true' : 'false'}
          aria-label=${controls.online.value}
          @click=${() => {
            this.isOnline = !this.isOnline;
          }}
          class=${cn(
            'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
            this.isOnline ? 'bg-accent' : 'bg-border'
          )}
        >
          <span
            class=${cn(
              'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]',
              this.isOnline ? 'inset-s-5.5' : 'inset-s-0.5'
            )}
          ></span>
        </button>`
      )}
      ${control(
        controls.gender,
        segmentedControl<Gender>({
          label: controls.gender.value,
          value: this.gender,
          onChange: (gender) => {
            this.gender = gender;
          },
          options: GENDERS.map((genderOption) => ({
            value: genderOption,
            label: genderLabels[genderOption],
          })),
        })
      )}
      ${control(
        controls.status,
        segmentedControl<PostStatus>({
          label: controls.status.value,
          value: this.status,
          onChange: (status) => {
            this.status = status;
          },
          options: POST_STATUSES.map((statusOption) => ({
            value: statusOption,
            label: statusOption,
          })),
        })
      )}`
    );
  }

  protected override render(): TemplateResult {
    const { content, count, name, isOnline, gender, status } = this;

    return html`<div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
      ${this.renderControls()}

      <div>
        ${demoRow({ api: 't()', call: 'content.title' }, content.title)}
        ${demoRow(
          { api: 'insert()', call: `content.welcome({ name: '${name}' })` },
          content.welcome({ name })
        )}
        ${demoRow(
          { api: 'plural()', call: `content.inbox(${count})` },
          content.inbox(count)
        )}
        ${demoRow(
          {
            api: 'plural() + insert',
            call: `content.inboxSummary({ count: ${count}, name })`,
          },
          content.inboxSummary({ count, name })
        )}
        ${demoRow(
          { api: 'enu()', call: `content.stock(${count})` },
          content.stock(count)
        )}
        ${demoRow(
          { api: 'cond()', call: `content.availability(${isOnline})` },
          content.availability(isOnline)
        )}
        ${demoRow(
          {
            api: 'gender() + insert()',
            call: `content.profileUpdate('${gender}')({ name })`,
          },
          content.profileUpdate(gender)({ name })
        )}
        ${demoRow(
          { api: 'select()', call: `content.postStatus('${status}')` },
          content.postStatus(status)
        )}
        ${demoRow(
          { api: 'nest()', call: "nest('showcase', 'cards.nodes.title')" },
          content.nestedTitle
        )}
        ${demoRow(
          { api: 'arrays & objects', call: 'content.team.map(…)' },
          html`<ul class="flex flex-wrap gap-2">
            ${content.team.map(
              (member) =>
                html`<li
                  class="rounded-md border border-border px-2 py-0.5 text-xs"
                >
                  ${member.name} ·
                  <span class="text-neutral">${member.role}</span>
                </li>`
            )}
          </ul>`
        )}
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'content-nodes-demo': ContentNodesDemo;
  }
}
