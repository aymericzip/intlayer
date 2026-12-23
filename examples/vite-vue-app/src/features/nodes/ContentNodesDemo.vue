<script setup lang="ts">
/**
 * Playground of the content nodes: the controls feed the values every node
 * is called with.
 */
import { computed, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { cn } from '../../components/ui/cn';
import DemoRow from '../../components/ui/DemoRow.vue';
import type { Label } from '../../components/ui/label';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl, {
  type SegmentedOption,
} from '../../components/ui/SegmentedControl.vue';
import NodeControl from './NodeControl.vue';

const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;

type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];

const STEPPER_BUTTON_CLASS_NAME =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

const content = useIntlayer('content-nodes');
const count = ref(1);
const name = ref('Alex');
const isOnline = ref(true);
const gender = ref<Gender>('female');
const status = ref<PostStatus>('published');

// Fields read by name, so the build can purge the unused ones
const genderOptions = computed((): SegmentedOption<Gender>[] => {
  const genderLabels: Record<Gender, Label> = {
    male: content.controls.genders.male,
    female: content.controls.genders.female,
    fallback: content.controls.genders.fallback,
  };

  return GENDERS.map((genderOption) => ({
    value: genderOption,
    label: genderLabels[genderOption],
  }));
});
const statusOptions: SegmentedOption<PostStatus>[] = POST_STATUSES.map(
  (statusOption) => ({ value: statusOption, label: statusOption })
);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
    <Panel class="flex h-fit flex-col gap-5 lg:sticky lg:top-24">
      <NodeControl>
        <template #label><content.controls.count /></template>
        <div class="flex items-center gap-3">
          <button
            type="button"
            :aria-label="content.controls.decrement.value"
            :disabled="count === 0"
            :class="STEPPER_BUTTON_CLASS_NAME"
            @click="count--"
          >
            −
          </button>
          <input
            v-model.number="count"
            type="range"
            min="0"
            :max="MAX_COUNT"
            :aria-label="content.controls.count.value"
            class="flex-1 accent-(--accent)"
          />
          <button
            type="button"
            :aria-label="content.controls.increment.value"
            :disabled="count === MAX_COUNT"
            :class="STEPPER_BUTTON_CLASS_NAME"
            @click="count++"
          >
            +
          </button>
          <span class="w-6 text-end font-mono text-sm">{{ count }}</span>
        </div>
      </NodeControl>

      <NodeControl>
        <template #label><content.controls.name /></template>
        <input
          v-model="name"
          type="text"
          :aria-label="content.controls.name.value"
          class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </NodeControl>

      <NodeControl>
        <template #label><content.controls.online /></template>
        <button
          type="button"
          role="switch"
          :aria-checked="isOnline"
          :aria-label="content.controls.online.value"
          :class="
            cn(
              'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
              isOnline ? 'bg-accent' : 'bg-border'
            )
          "
          @click="isOnline = !isOnline"
        >
          <span
            :class="
              cn(
                'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]',
                isOnline ? 'inset-s-5.5' : 'inset-s-0.5'
              )
            "
          />
        </button>
      </NodeControl>

      <NodeControl>
        <template #label><content.controls.gender /></template>
        <SegmentedControl
          v-model="gender"
          :label="content.controls.gender.value"
          :options="genderOptions"
        />
      </NodeControl>

      <NodeControl>
        <template #label><content.controls.status /></template>
        <SegmentedControl
          v-model="status"
          :label="content.controls.status.value"
          :options="statusOptions"
        />
      </NodeControl>
    </Panel>

    <div>
      <DemoRow api="t()" call="content.title"><content.title /></DemoRow>
      <DemoRow api="insert()" :call="`content.welcome({ name: '${name}' })`">
        <component :is="content.welcome({ name })" />
      </DemoRow>
      <DemoRow api="plural()" :call="`content.inbox(${count})`">
        <component :is="content.inbox(count)" />
      </DemoRow>
      <DemoRow
        api="plural() + insert"
        :call="`content.inboxSummary({ count: ${count}, name })`"
      >
        <component :is="content.inboxSummary({ count, name })" />
      </DemoRow>
      <DemoRow api="enu()" :call="`content.stock(${count})`">
        <component :is="content.stock(count)" />
      </DemoRow>
      <DemoRow api="cond()" :call="`content.availability(${isOnline})`">
        <component :is="content.availability(isOnline)" />
      </DemoRow>
      <DemoRow
        api="gender() + insert()"
        :call="`content.profileUpdate('${gender}')({ name })`"
      >
        <component :is="content.profileUpdate(gender)({ name })" />
      </DemoRow>
      <DemoRow api="select()" :call="`content.postStatus('${status}')`">
        <component :is="content.postStatus(status)" />
      </DemoRow>
      <DemoRow api="nest()" call="nest('showcase', 'cards.nodes.title')">
        <content.nestedTitle />
      </DemoRow>
      <DemoRow api="arrays & objects" call='v-for="member in content.team"'>
        <ul class="flex flex-wrap gap-2">
          <li
            v-for="member in content.team"
            :key="String(member.name)"
            class="rounded-md border border-border px-2 py-0.5 text-xs"
          >
            <component :is="member.name" /> ·
            <span class="text-neutral"><component :is="member.role" /></span>
          </li>
        </ul>
      </DemoRow>
    </div>
  </div>
</template>
