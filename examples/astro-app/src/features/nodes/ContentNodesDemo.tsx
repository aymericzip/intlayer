import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { cn } from '../../components/ui/cn';
import { DemoRow } from '../../components/ui/DemoRow';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';

const GENDERS = ['male', 'female', 'fallback'] as const;
const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
const MAX_COUNT = 12;

type Gender = (typeof GENDERS)[number];
type PostStatus = (typeof POST_STATUSES)[number];

const Control: FC<{ label: ReactNode; children: ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs text-neutral">{label}</span>
    {children}
  </div>
);

const stepperButtonClassName =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Playground of the content nodes: the controls feed the values every node
 * is called with.
 */
const ContentNodesDemoContent: FC = () => {
  const content = useIntlayer('content-nodes');
  const controls = content.controls;
  const [count, setCount] = useState(1);
  const [name, setName] = useState('Alex');
  const [isOnline, setIsOnline] = useState(true);
  const [gender, setGender] = useState<Gender>('female');
  const [status, setStatus] = useState<PostStatus>('published');
  // Fields read by name, so the build can purge the unused ones
  const genderLabels: Record<Gender, ReactNode> = {
    male: controls.genders.male,
    female: controls.genders.female,
    fallback: controls.genders.fallback,
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <Panel className="flex h-fit flex-col gap-5 lg:sticky lg:top-24">
        <Control label={controls.count}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={controls.decrement.value}
              disabled={count === 0}
              onClick={() => setCount(count - 1)}
              className={stepperButtonClassName}
            >
              −
            </button>
            <input
              type="range"
              min={0}
              max={MAX_COUNT}
              value={count}
              aria-label={controls.count.value}
              onChange={(event) => setCount(Number(event.target.value))}
              className="flex-1 accent-(--accent)"
            />
            <button
              type="button"
              aria-label={controls.increment.value}
              disabled={count === MAX_COUNT}
              onClick={() => setCount(count + 1)}
              className={stepperButtonClassName}
            >
              +
            </button>
            <span className="w-6 text-end font-mono text-sm">{count}</span>
          </div>
        </Control>

        <Control label={controls.name}>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
        </Control>

        <Control label={controls.online}>
          <button
            type="button"
            role="switch"
            aria-checked={isOnline}
            aria-label={controls.online.value}
            onClick={() => setIsOnline(!isOnline)}
            className={cn(
              'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
              isOnline ? 'bg-accent' : 'bg-border'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]',
                isOnline ? 'inset-s-5.5' : 'inset-s-0.5'
              )}
            />
          </button>
        </Control>

        <Control label={controls.gender}>
          <SegmentedControl
            label={controls.gender.value}
            value={gender}
            onChange={setGender}
            options={GENDERS.map((genderOption) => ({
              value: genderOption,
              label: genderLabels[genderOption],
            }))}
          />
        </Control>

        <Control label={controls.status}>
          <SegmentedControl
            label={controls.status.value}
            value={status}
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
        <DemoRow api="insert()" call={`content.welcome({ name: '${name}' })`}>
          {content.welcome({ name })}
        </DemoRow>
        <DemoRow api="plural()" call={`content.inbox(${count})`}>
          {content.inbox(count)}
        </DemoRow>
        <DemoRow
          api="plural() + insert"
          call={`content.inboxSummary({ count: ${count}, name })`}
        >
          {content.inboxSummary({ count, name })}
        </DemoRow>
        <DemoRow api="enu()" call={`content.stock(${count})`}>
          {content.stock(count)}
        </DemoRow>
        <DemoRow api="cond()" call={`content.availability(${isOnline})`}>
          {content.availability(isOnline)}
        </DemoRow>
        <DemoRow
          api="gender() + insert()"
          call={`content.profileUpdate('${gender}')({ name })`}
        >
          {content.profileUpdate(gender)({ name })}
        </DemoRow>
        <DemoRow api="select()" call={`content.postStatus('${status}')`}>
          {content.postStatus(status)}
        </DemoRow>
        <DemoRow api="nest()" call="nest('showcase', 'cards.nodes.title')">
          {content.nestedTitle}
        </DemoRow>
        <DemoRow api="arrays & objects" call="content.team.map(…)">
          <ul className="flex flex-wrap gap-2">
            {content.team.map((member) => (
              <li
                key={member.name.value}
                className="rounded-md border border-border px-2 py-0.5 text-xs"
              >
                {member.name} ·{' '}
                <span className="text-neutral">{member.role}</span>
              </li>
            ))}
          </ul>
        </DemoRow>
      </div>
    </div>
  );
};

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const ContentNodesDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <ContentNodesDemoContent />
  </IntlayerIsland>
);
