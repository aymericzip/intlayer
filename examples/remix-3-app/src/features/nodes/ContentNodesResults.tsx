import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { DemoRow } from '../../components/ui/DemoRow';
import type { ContentNodesState } from './public/contentNodesState';

/**
 * Every content node called with the values of the playground. Rendered by
 * the `/demos/content-nodes` route, inside the frame of the card.
 */
export const ContentNodesResults =
  (handle: Handle<{ state: ContentNodesState }>) => () => {
    const content = useIntlayer('content-nodes');
    const { count, name, isOnline, gender, status } = handle.props.state;

    return (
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
          <ul class="flex flex-wrap gap-2">
            {content.team.map((member) => (
              <li
                key={member.name}
                class="rounded-md border border-border px-2 py-0.5 text-xs"
              >
                {member.name} · <span class="text-neutral">{member.role}</span>
              </li>
            ))}
          </ul>
        </DemoRow>
      </div>
    );
  };
