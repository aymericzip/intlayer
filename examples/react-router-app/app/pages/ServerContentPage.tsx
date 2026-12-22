import type { FC } from 'react';
import type { ServerContent } from '../.server/serverContent';
import { MessagePage } from './MessagePage';

/** Renders the content its loader read: no `useIntlayer` for this text. */
export const ServerContentPage: FC<{ content: ServerContent }> = ({
  content: { title, description, facts },
}) => (
  <MessagePage title={title}>
    <p className="mt-4 leading-7 text-neutral">{description}</p>
    <dl className="mt-8 border-t border-border">
      {facts.map(({ label, value }) => (
        <div
          key={label}
          className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-border py-2"
        >
          <dt className="text-sm text-neutral">{label}</dt>
          <dd className="font-mono text-sm">{value}</dd>
        </div>
      ))}
    </dl>
  </MessagePage>
);
