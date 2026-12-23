<script lang="ts">
import { useIntlayer } from 'svelte-intlayer';
import { cn } from '../../components/ui/cn';
import DemoRow from '../../components/ui/DemoRow.svelte';
import Panel from '../../components/ui/Panel.svelte';
import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
import Control from './Control.svelte';
const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;
type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];
const stepperButtonClassName =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

  const content = useIntlayer('content-nodes');
  const {controls}=$derived($content);
  let count = $state(1);
  let name = $state('Alex');
  let isOnline = $state(true);
  let gender = $state<Gender>('female');
  let status = $state<PostStatus>('published');
  // Fields read by name, so the build can purge the unused ones
  const genderLabels: Record<Gender, unknown> = $derived({
    male: controls.genders.male,
    female: controls.genders.female,
    fallback: controls.genders.fallback,
  });

  

</script>
<div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <Panel class="flex h-fit flex-col gap-5 lg:sticky lg:top-24">
        <Control label={controls.count}>
          <div class="flex items-center gap-3">
            <button type="button" aria-label={controls.decrement.value} disabled={count === 0} onclick={() => (count = count - 1)} class={stepperButtonClassName}>
              −
            </button>
            <input type="range" min={0} max={MAX_COUNT} value={count} aria-label={controls.count.value} oninput={(event) => (count = Number(event.currentTarget.value))} class="flex-1 accent-(--accent)" />
            <button type="button" aria-label={controls.increment.value} disabled={count === MAX_COUNT} onclick={() => (count = count + 1)} class={stepperButtonClassName}>
              +
            </button>
            <span class="w-6 text-end font-mono text-sm">{count}</span>
          </div>
        </Control>

        <Control label={controls.name}>
          <input type="text" value={name} oninput={(event) => (name = event.currentTarget.value)} class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent" />
        </Control>

        <Control label={controls.online}>
          <button type="button" role="switch" aria-checked={isOnline ? 'true' : 'false'} aria-label={controls.online.value} onclick={() => (isOnline = !isOnline)} class={cn(
              'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
              isOnline ? 'bg-accent' : 'bg-border'
            )}>
            <span class={cn(
                'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]',
                isOnline ? 'start-5.5' : 'start-0.5'
              )}></span>
          </button>
        </Control>

        <Control label={controls.gender}>
          <SegmentedControl label={controls.gender.value} value={gender} onChange={(value) => gender = value} options={GENDERS.map((genderOption) => ({
              value: genderOption,
              label: genderLabels[genderOption],
            }))} />
        </Control>

        <Control label={controls.status}>
          <SegmentedControl label={controls.status.value} value={status} onChange={(value) => status = value} options={POST_STATUSES.map((statusOption) => ({
              value: statusOption,
              label: statusOption,
            }))} />
        </Control>
      </Panel>

      <div>
        <DemoRow api="t()" call="$content.title">
          {$content.title}
        </DemoRow>
        <DemoRow api="insert()" call={`$content.welcome({ name: '${name}' })`}>
          {$content.welcome({ name: name })}
        </DemoRow>
        <DemoRow api="plural()" call={`$content.inbox(${count})`}>
          {$content.inbox(count)}
        </DemoRow>
        <DemoRow api="plural() + insert" call={`$content.inboxSummary({ count: ${count}, name })`}>
          {$content.inboxSummary({ count: count, name: name })}
        </DemoRow>
        <DemoRow api="enu()" call={`$content.stock(${count})`}>
          {$content.stock(count)}
        </DemoRow>
        <DemoRow api="cond()" call={`$content.availability(${isOnline})`}>
          {$content.availability(isOnline)}
        </DemoRow>
        <DemoRow api="gender + insert()" call={`$content.profileUpdate('${gender}')({ name })`}>
          {$content.profileUpdate(gender)({ name: name })}
        </DemoRow>
        <DemoRow api="select()" call={`$content.postStatus('${status}')`}>
          {$content.postStatus(status)}
        </DemoRow>
        <DemoRow api="nest()" call="nest('showcase', 'cards.nodes.title')">
          {$content.nestedTitle}
        </DemoRow>
        <DemoRow api="arrays & objects" call="$content.team.map(…)">
          <ul class="flex flex-wrap gap-2">
            {#each $content.team as member}<li class="rounded-md border border-border px-2 py-0.5 text-xs">
                {member.name} · <span class="text-neutral">{member.role}</span>
              </li>{/each}
          </ul>
        </DemoRow>
      </div>
    </div>
