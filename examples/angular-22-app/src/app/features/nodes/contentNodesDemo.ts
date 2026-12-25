import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import { DemoRow } from '../../components/ui/demoRow';
import { Panel } from '../../components/ui/panel';
import { SegmentedControl } from '../../components/ui/segmentedControl';

const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;

type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];

/**
 * Playground of the content nodes: the controls feed the values every node
 * is called with.
 */
@Component({
  selector: 'app-content-nodes-demo',
  imports: [DemoRow, IntlayerNodeComponent, Panel, SegmentedControl],
  template: `
    <app-panel class="h-fit lg:sticky lg:top-24">
      <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs text-neutral"
            ><intlayer-node [node]="controls().count"
          /></span>
          <div class="flex items-center gap-3">
            <button
              type="button"
              [attr.aria-label]="controls().decrement.value"
              [disabled]="count() === 0"
              (click)="count.set(count() - 1)"
              [class]="stepperButtonClassName"
            >
              −
            </button>
            <input
              type="range"
              min="0"
              [max]="maxCount"
              [value]="count()"
              [attr.aria-label]="controls().count.value"
              (input)="updateCount($event)"
              class="flex-1 accent-(--accent)"
            />
            <button
              type="button"
              [attr.aria-label]="controls().increment.value"
              [disabled]="count() === maxCount"
              (click)="count.set(count() + 1)"
              [class]="stepperButtonClassName"
            >
              +
            </button>
            <span class="w-6 text-end font-mono text-sm">{{ count() }}</span>
          </div>
        </div>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-neutral"
            ><intlayer-node [node]="controls().name"
          /></span>
          <input
            type="text"
            [value]="name()"
            (input)="updateName($event)"
            class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
        </label>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs text-neutral"
            ><intlayer-node [node]="controls().online"
          /></span>
          <button
            type="button"
            role="switch"
            [attr.aria-checked]="isOnline()"
            [attr.aria-label]="controls().online.value"
            (click)="isOnline.set(!isOnline())"
            class="relative h-6 w-11 cursor-pointer rounded-full transition-colors"
            [class]="isOnline() ? 'bg-accent' : 'bg-border'"
          >
            <span
              class="absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]"
              [class]="isOnline() ? 'inset-s-5.5' : 'inset-s-0.5'"
            ></span>
          </button>
        </div>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs text-neutral"
            ><intlayer-node [node]="controls().gender"
          /></span>
          <app-segmented-control
            [label]="controls().gender.value"
            [(value)]="gender"
            [options]="genderOptions()"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs text-neutral"
            ><intlayer-node [node]="controls().status"
          /></span>
          <app-segmented-control
            [label]="controls().status.value"
            [(value)]="status"
            [options]="statusOptions"
          />
        </div>
      </div>
    </app-panel>

    <div>
      <app-demo-row api="t()" call="content().title">
        <intlayer-node [node]="content().title" />
      </app-demo-row>
      <app-demo-row
        api="insert()"
        [call]="'content().welcome({ name: \\'' + name() + '\\' })'"
      >
        <intlayer-node [node]="content().welcome({ name: name() })" />
      </app-demo-row>
      <app-demo-row api="plural()" [call]="'content().inbox(' + count() + ')'">
        <intlayer-node [node]="content().inbox(count())" />
      </app-demo-row>
      <app-demo-row
        api="plural() + insert"
        [call]="'content().inboxSummary({ count: ' + count() + ', name })'"
      >
        <intlayer-node
          [node]="content().inboxSummary({ count: count(), name: name() })"
        />
      </app-demo-row>
      <app-demo-row api="enu()" [call]="'content().stock(' + count() + ')'">
        <intlayer-node [node]="content().stock(count())" />
      </app-demo-row>
      <app-demo-row
        api="cond()"
        [call]="'content().availability(' + isOnline() + ')'"
      >
        <intlayer-node [node]="content().availability(isOnline())" />
      </app-demo-row>
      <app-demo-row
        api="gender() + insert()"
        [call]="'content().profileUpdate(\\'' + gender() + '\\')({ name })'"
      >
        <intlayer-node
          [node]="content().profileUpdate(gender())({ name: name() })"
        />
      </app-demo-row>
      <app-demo-row
        api="select()"
        [call]="'content().postStatus(\\'' + status() + '\\')'"
      >
        <intlayer-node [node]="content().postStatus(status())" />
      </app-demo-row>
      <app-demo-row api="nest()" call="nest('showcase', 'cards.nodes.title')">
        <intlayer-node [node]="content().nestedTitle" />
      </app-demo-row>
      <app-demo-row
        api="arrays & objects"
        call="@for (member of content().team)"
      >
        <ul class="flex flex-wrap gap-2">
          @for (member of content().team; track member.name.value) {
            <li class="rounded-md border border-border px-2 py-0.5 text-xs">
              <intlayer-node [node]="member.name" /> ·
              <span class="text-neutral"
                ><intlayer-node [node]="member.role"
              /></span>
            </li>
          }
        </ul>
      </app-demo-row>
    </div>
  `,
  host: { class: 'grid gap-6 lg:grid-cols-[18rem_1fr]' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentNodesDemo {
  protected readonly content = useIntlayer('content-nodes');
  protected readonly controls = computed(() => this.content().controls);

  protected readonly maxCount = MAX_COUNT;
  protected readonly count = signal(1);
  protected readonly name = signal('Alex');
  protected readonly isOnline = signal(true);
  protected readonly gender = signal<Gender>('female');
  protected readonly status = signal<PostStatus>('published');

  protected readonly stepperButtonClassName =
    'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

  // Fields read by name, so the build can purge the unused ones
  protected readonly genderOptions = computed(() => {
    const { genders } = this.controls();
    const genderLabels: Record<Gender, unknown> = {
      male: genders.male,
      female: genders.female,
      fallback: genders.fallback,
    };

    return GENDERS.map((genderOption) => ({
      value: genderOption,
      label: genderLabels[genderOption],
    }));
  });

  protected readonly statusOptions = POST_STATUSES.map((statusOption) => ({
    value: statusOption,
    label: statusOption,
  }));

  protected updateCount = (event: Event) =>
    this.count.set(Number((event.target as HTMLInputElement).value));

  protected updateName = (event: Event) =>
    this.name.set((event.target as HTMLInputElement).value);
}
