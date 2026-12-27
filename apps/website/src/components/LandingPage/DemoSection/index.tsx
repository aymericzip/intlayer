import { Container } from '@intlayer/design-system/container';
import { AppWindow, Code } from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DemoCodeSandbox } from './DemoCodeSandbox';
import { DemoFrame } from './DemoFrame';
import { DEMOS, type DemoFramework, type DemoView } from './demos';

/** Templates of the main frameworks: their code, or the running application. */
export const DemoSection: FC = () => {
  const [framework, setFramework] = useState<DemoFramework>('nextjs');
  const [view, setView] = useState<DemoView>('code');
  // A frame loads the first time it is shown, then stays mounted.
  const [openedViews, setOpenedViews] = useState<DemoView[]>(['code']);

  const {
    title,
    demoSwitchSelector,
    frameworkSwitchLabel,
    viewSwitchLabel,
    codeView,
    demoView,
    demoFrameTitle,
  } = useIntlayer('demo-section');

  const demo = DEMOS.find((item) => item.framework === framework) ?? DEMOS[0];
  const { name, repoPath, applicationUrl } = demo;

  const handleFrameworkChange = (nextFramework: DemoFramework) => {
    if (nextFramework === framework) return;

    setFramework(nextFramework);
    setOpenedViews([view]);
  };

  const handleViewChange = (nextView: DemoView) => {
    setView(nextView);
    setOpenedViews((views) =>
      views.includes(nextView) ? views : [...views, nextView]
    );
  };

  return (
    <section className="z-10 flex w-full flex-col items-center justify-center border-b border-neutral p-16">
      <div className="my-6 flex w-full max-w-250 flex-col gap-5">
        <h2 className="text-3xl">{title}</h2>

        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <SwitchSelector<DemoFramework>
            shape="squircle"
            size="sm"
            aria-label={frameworkSwitchLabel.value}
            choices={DEMOS.map((item) => ({
              value: item.framework,
              content: (
                <>
                  <TechLogo
                    name={item.logo}
                    className="size-4 shrink-0"
                    aria-hidden
                  />
                  {demoSwitchSelector[item.framework]}
                </>
              ),
            }))}
            value={framework}
            onChange={handleFrameworkChange}
          />

          <SwitchSelector<DemoView>
            shape="squircle"
            size="sm"
            aria-label={viewSwitchLabel.value}
            choices={[
              {
                value: 'code',
                content: (
                  <>
                    <Code className="size-4 shrink-0" aria-hidden />
                    {codeView}
                  </>
                ),
              },
              {
                value: 'demo',
                content: (
                  <>
                    <AppWindow className="size-4 shrink-0" aria-hidden />
                    {demoView}
                  </>
                ),
              },
            ]}
            value={view}
            onChange={handleViewChange}
          />
        </div>

        <Container
          className="w-full overflow-hidden"
          roundedSize="3xl"
          background="with"
          border
          borderColor="card"
        >
          {openedViews.includes('code') && (
            <DemoCodeSandbox
              key={repoPath}
              repoPath={repoPath}
              framework={name}
              isHidden={view !== 'code'}
            />
          )}
          {openedViews.includes('demo') && (
            <DemoFrame
              key={applicationUrl}
              src={applicationUrl}
              title={demoFrameTitle({ framework: name }).value}
              isHidden={view !== 'demo'}
            />
          )}
        </Container>
      </div>
    </section>
  );
};
