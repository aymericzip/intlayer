import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  CircleCheck,
  GitBranch,
  Trash2 as Trash,
} from '@intlayer/design-system/icons';
import { ProviderTile, SettingsHeader } from '@intlayer/design-system/studio';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Highlighted } from '../Highlighted';
import { SAMPLE_REPOSITORY } from '../samplePages';

const PROVIDERS = [
  { id: 'github', name: 'GitHub' },
  { id: 'gitlab', name: 'GitLab' },
  { id: 'bitbucket', name: 'Bitbucket' },
  { id: 'codeberg', name: 'Codeberg' },
  { id: 'gitee', name: 'Gitee' },
] as const;

export type RepositoryProvider = (typeof PROVIDERS)[number]['id'];

type RepositoryPageProps = {
  connectedProvider?: RepositoryProvider;
  onConnect: (provider: RepositoryProvider | undefined) => void;
};

/** Git repository of the project. */
export const RepositoryPage: FC<RepositoryPageProps> = ({
  connectedProvider,
  onConnect,
}) => {
  const { repository: labels } = useIntlayer('studio-guide');

  return (
    <div className="flex w-full flex-col gap-6">
      <SettingsHeader title={labels.title} />
      {connectedProvider ? (
        <Container
          roundedSize="2xl"
          border
          borderColor="neutral"
          className="flex flex-col gap-4 px-6 py-4"
        >
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-full">
              <CircleCheck className="size-6" />
            </span>
            <div className="flex-1 space-y-1">
              <h5 className="font-semibold">{labels.connectedTo}</h5>
              <div className="flex flex-wrap items-center gap-2">
                <TechLogo name={connectedProvider} className="size-4" />
                <bdi dir="ltr" className="font-medium">
                  {SAMPLE_REPOSITORY}
                </bdi>
                <bdi
                  dir="ltr"
                  className="rounded bg-text/10 px-2 py-0.5 text-xs"
                >
                  intlayer.config.ts
                </bdi>
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button
              label={labels.disconnect.value}
              Icon={Trash}
              variant="outline"
              color="error"
              size="sm"
              onClick={() => onConnect(undefined)}
            >
              {labels.disconnect}
            </Button>
          </div>
        </Container>
      ) : (
        <>
          <p className="text-sm text-neutral">{labels.description}</p>
          <div className="flex items-center justify-center gap-2 text-sm text-neutral">
            <GitBranch aria-hidden className="size-4" />
            <span>{labels.selectProvider}</span>
          </div>
          <Highlighted
            id="provider"
            className="flex flex-wrap justify-center gap-3"
          >
            {PROVIDERS.map(({ id, name }) => (
              <div key={id} className="w-28">
                <ProviderTile
                  logo={
                    <TechLogo
                      name={id}
                      className="size-8 [&_path]:fill-current!"
                    />
                  }
                  name={name}
                  onClick={() => onConnect(id)}
                />
              </div>
            ))}
          </Highlighted>
        </>
      )}
    </div>
  );
};
