import { Container } from '@intlayer/design-system/container';
import { useScanCheckGroups } from '@intlayer/design-system/scan-report';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** What the scanner checks, shown until a first scan. */
export const ScanOverview: FC = () => {
  const { title, description } = useIntlayer('audit-page');
  const groups = useScanCheckGroups();

  return (
    <section className="mt-20 grid w-full max-w-6xl gap-x-16 gap-y-10 md:mt-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-5">
        <h2 className="text-3xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-5xl">
          {title}
        </h2>
        <p className="max-w-md leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <Container
        roundedSize="3xl"
        border
        borderColor="neutral"
        className="overflow-hidden"
      >
        <ul className="divide-y divide-text/10 bg-background">
          {groups.map(
            ({ id, title: groupTitle, description, Icon, checks }) => (
              <li
                key={id}
                className="flex items-start gap-4 p-5 md:px-7 md:py-6"
              >
                <Icon aria-hidden className="mt-1 size-5 shrink-0 text-text" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="text-lg font-medium text-text">
                    {groupTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
                <div aria-hidden className="mt-2.5 flex shrink-0 gap-1">
                  {checks.map((check) => (
                    <span key={check.id} className="size-2 bg-text/25" />
                  ))}
                </div>
              </li>
            )
          )}
        </ul>
      </Container>
    </section>
  );
};
