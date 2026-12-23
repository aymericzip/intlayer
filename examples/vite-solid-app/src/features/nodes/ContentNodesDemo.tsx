import type { JSX } from '@solidjs/web';
import { useIntlayer } from 'solid-intlayer';
import { type Component, createSignal } from 'solid-js';
import { cn } from '../../components/ui/cn';
import { DemoRow } from '../../components/ui/DemoRow';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';

const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;

type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];

const Control: Component<{ label: JSX.Element; children: JSX.Element }> = (
  props
) => (
  <div class="flex flex-col gap-1.5">
    <span class="text-xs text-neutral">{props.label}</span>
    {props.children}
  </div>
);

const stepperButtonClassName =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Playground of the content nodes: the controls feed the values every node
 * is called with.
 */
export const ContentNodesDemo: Component = () => {
  const content = useIntlayer('content-nodes');
  const [count, setCount] = createSignal(1);
  const [name, setName] = createSignal('Alex');
  const [isOnline, setIsOnline] = createSignal(true);
  const [gender, setGender] = createSignal<Gender>('female');
  const [status, setStatus] = createSignal<PostStatus>('published');
  // Fields read by name, so the build can purge the unused ones
  const genderLabels: Record<Gender, () => JSX.Element> = {
    male: () => content.controls.genders.male,
    female: () => content.controls.genders.female,
    fallback: () => content.controls.genders.fallback,
  };

  return (
    <div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <Panel class="flex h-fit flex-col gap-5 lg:sticky lg:top-24">
        <Control label={content.controls.count}>
          <div class="flex items-center gap-3">
            <button
              type="button"
              aria-label={content.controls.decrement.value}
              disabled={count() === 0}
              onClick={() => setCount(count() - 1)}
              class={stepperButtonClassName}
            >
              −
            </button>
            <input
              type="range"
              min={0}
              max={MAX_COUNT}
              value={count()}
              aria-label={content.controls.count.value}
              onInput={(event) => setCount(Number(event.currentTarget.value))}
              class="flex-1 accent-(--accent)"
            />
            <button
              type="button"
              aria-label={content.controls.increment.value}
              disabled={count() === MAX_COUNT}
              onClick={() => setCount(count() + 1)}
              class={stepperButtonClassName}
            >
              +
            </button>
            <span class="w-6 text-end font-mono text-sm">{count()}</span>
          </div>
        </Control>

        <Control label={content.controls.name}>
          <input
            type="text"
            value={name()}
            onInput={(event) => setName(event.currentTarget.value)}
            class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
        </Control>

        <Control label={content.controls.online}>
          <button
            type="button"
            role="switch"
            aria-checked={isOnline() ? 'true' : 'false'}
            aria-label={content.controls.online.value}
            onClick={() => setIsOnline(!isOnline())}
            class={cn(
              'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
              isOnline() ? 'bg-accent' : 'bg-border'
            )}
          >
            <span
              class={cn(
                'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]',
                isOnline() ? 'inset-s-5.5' : 'inset-s-0.5'
              )}
            />
          </button>
        </Control>

        <Control label={content.controls.gender}>
          <SegmentedControl
            label={content.controls.gender.value}
            value={gender()}
            onChange={setGender}
            options={GENDERS.map((genderOption) => ({
              value: genderOption,
              label: genderLabels[genderOption](),
            }))}
          />
        </Control>

        <Control label={content.controls.status}>
          <SegmentedControl
            label={content.controls.status.value}
            value={status()}
            onChange={setStatus}
            options={POST_STATUSES.map((statusOption) => ({
              value: statusOption,
              label: statusOption,
            }))}
          />
        </Control>
      </Panel>

      <div>
        <DemoRow api="t()" call="content.title">
          {content.title}
        </DemoRow>
        <DemoRow api="insert()" call={`content.welcome({ name: '${name()}' })`}>
          {content.welcome({ name: name() })}
        </DemoRow>
        <DemoRow api="plural()" call={`content.inbox(${count()})`}>
          {content.inbox(count())}
        </DemoRow>
        <DemoRow
          api="plural() + insert"
          call={`content.inboxSummary({ count: ${count()}, name })`}
        >
          {content.inboxSummary({ count: count(), name: name() })}
        </DemoRow>
        <DemoRow api="enu()" call={`content.stock(${count()})`}>
          {content.stock(count())}
        </DemoRow>
        <DemoRow api="cond()" call={`content.availability(${isOnline()})`}>
          {content.availability(isOnline())}
        </DemoRow>
        <DemoRow
          api="gender() + insert()"
          call={`content.profileUpdate('${gender()}')({ name })`}
        >
          {content.profileUpdate(gender())({ name: name() })}
        </DemoRow>
        <DemoRow api="select()" call={`content.postStatus('${status()}')`}>
          {content.postStatus(status())}
        </DemoRow>
        <DemoRow api="nest()" call="nest('showcase', 'cards.nodes.title')">
          {content.nestedTitle}
        </DemoRow>
        <DemoRow api="arrays & objects" call="content.team.map(…)">
          <ul class="flex flex-wrap gap-2">
            {content.team.map((member) => (
              <li class="rounded-md border border-border px-2 py-0.5 text-xs">
                {member.name} · <span class="text-neutral">{member.role}</span>
              </li>
            ))}
          </ul>
        </DemoRow>
      </div>
    </div>
  );
};
