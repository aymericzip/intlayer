import { useIntlayer } from 'vanilla-intlayer';
import { demoRow } from '../../components/ui/demoRow';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { type HtmlValue, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import {
  defineChoiceAction,
  segmentedControl,
} from '../../components/ui/segmentedControl';

const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;

type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];

/** Values every node is called with, set by the controls. */
const state = {
  count: 1,
  name: 'Alex',
  isOnline: true,
  gender: 'female' as Gender,
  status: 'published' as PostStatus,
};

/** Each node called with the values of the controls. */
const outputRegion = defineRegion('nodes-output', () => {
  const content = useIntlayer('content-nodes');
  const { count, name, isOnline, gender, status } = state;

  return html`${[
    demoRow({ api: 't()', call: 'content.title', result: content.title }),
    demoRow({
      api: 'insert()',
      call: `content.welcome({ name: '${name}' })`,
      result: content.welcome({ name }),
    }),
    demoRow({
      api: 'plural()',
      call: `content.inbox(${count})`,
      result: content.inbox(count),
    }),
    demoRow({
      api: 'plural() + insert',
      call: `content.inboxSummary({ count: ${count}, name })`,
      result: content.inboxSummary({ count, name }),
    }),
    demoRow({
      api: 'enu()',
      call: `content.stock(${count})`,
      result: content.stock(count),
    }),
    demoRow({
      api: 'cond()',
      call: `content.availability(${isOnline})`,
      result: content.availability(isOnline),
    }),
    demoRow({
      api: 'gender() + insert()',
      call: `content.profileUpdate('${gender}')({ name })`,
      result: content.profileUpdate(gender)({ name }),
    }),
    demoRow({
      api: 'select()',
      call: `content.postStatus('${status}')`,
      result: content.postStatus(status),
    }),
    demoRow({
      api: 'nest()',
      call: "nest('showcase', 'cards.nodes.title')",
      result: content.nestedTitle,
    }),
    demoRow({
      api: 'arrays & objects',
      call: 'content.team.map(…)',
      result: html`<ul class="flex flex-wrap gap-2">
        ${content.team.map(
          (member) =>
            html`<li
              class="rounded-md border border-border px-2 py-0.5 text-xs"
            >
              ${member.name} · <span class="text-neutral">${member.role}</span>
            </li>`
        )}
      </ul>`,
    }),
  ]}`;
});

/** Moves the count controls to the new count, without rendering them again. */
const setCount = (count: number): void => {
  state.count = Math.min(MAX_COUNT, Math.max(0, count));

  const controls = document.querySelector<HTMLElement>('[data-count-controls]');
  const range = controls?.querySelector<HTMLInputElement>(
    'input[type="range"]'
  );
  const display = controls?.querySelector('[data-count-value]');

  if (range) range.value = String(state.count);
  if (display) display.textContent = String(state.count);
  for (const button of controls?.querySelectorAll<HTMLButtonElement>(
    'button[data-step]'
  ) ?? []) {
    const step = Number(button.dataset.step);
    button.disabled = state.count + step < 0 || state.count + step > MAX_COUNT;
  }

  outputRegion.refresh();
};

const STEP_ACTION = defineAction('nodes:step', (button) =>
  setCount(state.count + Number(button.dataset.step))
);

const COUNT_ACTION = defineAction('nodes:count', (input) =>
  setCount(Number((input as HTMLInputElement).value))
);

const NAME_ACTION = defineAction('nodes:name', (input) => {
  state.name = (input as HTMLInputElement).value;
  outputRegion.refresh();
});

const ONLINE_ACTION = defineAction('nodes:online', (toggle) => {
  state.isOnline = !state.isOnline;
  toggle.setAttribute('aria-checked', String(state.isOnline));
  outputRegion.refresh();
});

const GENDER_ACTION = defineChoiceAction('nodes:gender', GENDERS, (gender) => {
  state.gender = gender;
  outputRegion.refresh();
});

const STATUS_ACTION = defineChoiceAction(
  'nodes:status',
  POST_STATUSES,
  (status) => {
    state.status = status;
    outputRegion.refresh();
  }
);

const control = (label: HtmlValue, input: SafeHtml): SafeHtml =>
  html`<div class="flex flex-col gap-1.5">
    <span class="text-xs text-neutral">${label}</span>
    ${input}
  </div>`;

const STEPPER_BUTTON_CLASS_NAME =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Playground of the content nodes: the controls feed the values every node
 * is called with. The controls stay in place; only the results render again.
 */
export const renderContentNodesDemo = (): SafeHtml => {
  const { controls } = useIntlayer('content-nodes');
  const { count, name, isOnline, gender, status } = state;
  // Fields read by name, so the build can purge the unused ones
  const genderLabels: Record<Gender, HtmlValue> = {
    male: controls.genders.male,
    female: controls.genders.female,
    fallback: controls.genders.fallback,
  };

  return html`<div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
    ${panel({
      className: 'flex h-fit flex-col gap-5 lg:sticky lg:top-24',
      content: html` ${control(
        controls.count,
        html`<div data-count-controls class="flex items-center gap-3">
          <button
            type="button"
            data-click="${STEP_ACTION}"
            data-step="-1"
            aria-label="${controls.decrement}"
            ${count === 0 ? html` disabled` : ''}
            class="${STEPPER_BUTTON_CLASS_NAME}"
          >
            −
          </button>
          <input
            type="range"
            min="0"
            max="${MAX_COUNT}"
            value="${count}"
            aria-label="${controls.count}"
            data-input="${COUNT_ACTION}"
            class="flex-1 accent-(--accent)"
          />
          <button
            type="button"
            data-click="${STEP_ACTION}"
            data-step="1"
            aria-label="${controls.increment}"
            ${count === MAX_COUNT ? html` disabled` : ''}
            class="${STEPPER_BUTTON_CLASS_NAME}"
          >
            +
          </button>
          <span data-count-value class="w-6 text-end font-mono text-sm"
            >${count}</span
          >
        </div>`
      )}
      ${control(
        controls.name,
        html`<input
          type="text"
          value="${name}"
          aria-label="${controls.name}"
          data-input="${NAME_ACTION}"
          class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
        />`
      )}
      ${control(
        controls.online,
        html`<button
          type="button"
          role="switch"
          aria-checked="${isOnline}"
          aria-label="${controls.online}"
          data-click="${ONLINE_ACTION}"
          class="group relative h-6 w-11 cursor-pointer rounded-full bg-border transition-colors aria-checked:bg-accent"
        >
          <span
            class="absolute inset-s-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start] group-aria-checked:inset-s-5.5"
          ></span>
        </button>`
      )}
      ${control(
        controls.gender,
        segmentedControl({
          label: controls.gender.value,
          value: gender,
          action: GENDER_ACTION,
          options: GENDERS.map((genderOption) => ({
            value: genderOption,
            label: genderLabels[genderOption],
          })),
        })
      )}
      ${control(
        controls.status,
        segmentedControl({
          label: controls.status.value,
          value: status,
          action: STATUS_ACTION,
          options: POST_STATUSES.map((statusOption) => ({
            value: statusOption,
            label: statusOption,
          })),
        })
      )}`,
    })}
    ${outputRegion.render()}
  </div>`;
};
