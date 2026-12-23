import { IDE } from '@intlayer/design-system/ide';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import type { MotionValue } from 'framer-motion';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useStoryReached } from '~/components/ProductStory/studio/useStoryCount';
import { type Framework, useFramework } from '../FrameworkContext';
import { FrameworkSelector } from '../FrameworkSelector';
import clientComponentI18nEn from './content/client-component-i18n-en.md';
import clientComponentI18nEs from './content/client-component-i18n-es.md';
import clientComponentI18nFr from './content/client-component-i18n-fr.md';
import clientComponent from './content/client-component.md';
import componentAngular from './content/component-angular.md';
import componentLit from './content/component-lit.md';
import componentNextClient from './content/component-next-client.md';
import componentNextServer from './content/component-next-server.md';
import componentPreact from './content/component-preact.md';
import componentReact from './content/component-react.md';
import componentSolid from './content/component-solid.md';
import componentSvelte from './content/component-svelte.md';
import componentVanilla from './content/component-vanilla.md';
import componentVue from './content/component-vue.md';
import configFileCentralized from './content/config-file-centralized.md';
import configFilePerComponent from './content/config-file-per-component.md';
import serverComponent from './content/server-component.md';

const frameworkComponent: Record<
  Exclude<Framework, 'next'>,
  { path: string; content: string }
> = {
  react: { path: 'src/components/Component.tsx', content: componentReact },
  vue: { path: 'src/components/Component.vue', content: componentVue },
  svelte: {
    path: 'src/components/Component.svelte',
    content: componentSvelte,
  },
  lit: { path: 'src/components/Component.ts', content: componentLit },
  angular: {
    path: 'src/app/component.component.ts',
    content: componentAngular,
  },
  preact: { path: 'src/components/Component.tsx', content: componentPreact },
  solid: { path: 'src/components/Component.tsx', content: componentSolid },
  vanilla: { path: 'src/components/component.js', content: componentVanilla },
};

const getPerComponentTabs = (framework: Framework) => {
  if (framework === 'next') {
    return [
      {
        path: 'src/components/server/component.content.ts',
        content: serverComponent,
        isOpen: true,
      },
      {
        path: 'src/components/server/Component.tsx',
        content: componentNextServer,
        isOpen: true,
      },
      {
        path: 'src/components/client/component.content.ts',
        content: clientComponent,
        isOpen: false,
      },
      {
        path: 'src/components/client/Component.tsx',
        content: componentNextClient,
        isOpen: false,
      },
      {
        path: 'intlayer.config.ts',
        content: configFileCentralized,
        isOpen: false,
      },
    ];
  }

  return [
    {
      path: 'src/components/component.content.ts',
      content: clientComponent,
      isOpen: true,
    },
    {
      path: frameworkComponent[framework].path,
      content: frameworkComponent[framework].content,
      isOpen: true,
    },
    {
      path: 'intlayer.config.ts',
      content: configFileCentralized,
      isOpen: false,
    },
  ];
};

const getCentralizedTabs = (framework: Framework) => {
  if (framework === 'next') {
    return [
      {
        path: 'i18n/en/component.json',
        content: clientComponentI18nEn,
        isOpen: true,
      },
      {
        path: 'i18n/es/component.json',
        content: clientComponentI18nEs,
        isOpen: false,
      },
      {
        path: 'i18n/fr/component.json',
        content: clientComponentI18nFr,
        isOpen: false,
      },
      {
        path: 'src/components/server/Component.tsx',
        content: componentNextServer,
        isOpen: true,
      },
      {
        path: 'src/components/client/Component.tsx',
        content: componentNextClient,
        isOpen: false,
      },
      {
        path: 'intlayer.config.ts',
        content: configFilePerComponent,
        isOpen: false,
      },
    ];
  }

  return [
    {
      path: 'i18n/en/component.json',
      content: clientComponentI18nEn,
      isOpen: true,
    },
    {
      path: 'i18n/es/component.json',
      content: clientComponentI18nEs,
      isOpen: false,
    },
    {
      path: 'i18n/fr/component.json',
      content: clientComponentI18nFr,
      isOpen: false,
    },
    {
      path: frameworkComponent[framework].path,
      content: frameworkComponent[framework].content,
      isOpen: true,
    },
  ];
};

/** Files declaring content, opened before the components. */
const CONTENT_FILES: readonly string[] = [
  serverComponent,
  clientComponent,
  clientComponentI18nEn,
  clientComponentI18nEs,
  clientComponentI18nFr,
];

type Mode = 'per-component' | 'centralized';

type IDESectionProps = { position: MotionValue<number> };

/** Content file, then the component reading it, in the framework picked. */
export const IDESection: FC<IDESectionProps> = ({ position }) => {
  const { modeLabel, perComponent, centralized } =
    useIntlayer('features-story');
  const [mode, setMode] = useState<Mode>('per-component');
  const { framework } = useFramework();
  const isComponentShown = useStoryReached(position, 0.15);

  // The IDE goes back to its active tab when its pages change
  const tabs = useMemo(
    () =>
      mode === 'per-component'
        ? getPerComponentTabs(framework)
        : getCentralizedTabs(framework),
    [mode, framework]
  );
  // The content first, then the component next to it
  const componentIndex = tabs.findIndex(
    ({ content }) => !CONTENT_FILES.includes(content)
  );

  return (
    <div className="flex h-full flex-col items-center gap-2 md:gap-3">
      <div className="min-h-0 w-full flex-1">
        <IDE
          key={`${mode}-${framework}`}
          pages={tabs}
          activeTab={isComponentShown ? componentIndex : 0}
          className="h-full shadow-lg"
        />
      </div>
      <div className="flex items-center justify-center gap-3">
        <SwitchSelector
          aria-label={modeLabel.value}
          choices={[
            { content: perComponent, value: 'per-component' },
            { content: centralized, value: 'centralized' },
          ]}
          value={mode}
          onChange={setMode}
          size="sm"
          color="text"
          className="max-md:hidden"
          itemClassName="text-nowrap"
        />
        <FrameworkSelector />
      </div>
    </div>
  );
};
