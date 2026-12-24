import { Button } from '@intlayer/design-system/button';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';

const PROVIDERS = [
  { id: 'github', name: 'GitHub' },
  { id: 'gitlab', name: 'GitLab' },
  { id: 'bitbucket', name: 'Bitbucket' },
  { id: 'codeberg', name: 'Codeberg' },
  { id: 'gitee', name: 'Gitee' },
] as const;

type ProviderId = (typeof PROVIDERS)[number]['id'];

/** Git repository of the project. */
export const RepositoryPage: FC = () => {
  const { repository: labels } = useIntlayer('studio-guide');
  const [connectedId, setConnectedId] = useState<ProviderId>();

  return (
    <GuideCard title={labels.title}>
      {connectedId ? (
        <div className="flex items-center gap-3">
          <TechLogo name={connectedId} className="size-6" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs text-muted-foreground">
              {labels.connectedTo}
            </span>
            <span className="truncate font-mono text-sm" dir="ltr">
              acme/storefront
            </span>
          </span>
          <Button
            label={labels.disconnect.value}
            variant="outline"
            color="error"
            size="sm"
            onClick={() => setConnectedId(undefined)}
          >
            {labels.disconnect}
          </Button>
        </div>
      ) : (
        <>
          <span className="text-center text-xs text-muted-foreground">
            {labels.selectProvider}
          </span>
          <Highlighted
            id="provider"
            className="flex flex-wrap justify-center gap-2"
          >
            {PROVIDERS.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                onClick={() => setConnectedId(id)}
                className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl bg-text/5 text-xs transition-colors hover:bg-text/10"
              >
                <TechLogo name={id} className="size-6" />
                {name}
              </button>
            ))}
          </Highlighted>
        </>
      )}
    </GuideCard>
  );
};
