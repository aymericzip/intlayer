import { IDE } from '@intlayer/design-system/ide';
import { type FC, useMemo } from 'react';
import { type Framework, useFramework } from '../FrameworkContext';
import clientComponent from './content/client-component.md';
import componentAngular from './content/component-angular.md';
import componentContent from './content/component-content.md';
import componentLit from './content/component-lit.md';
import componentNextClient from './content/component-next-client.md';
import componentNextServer from './content/component-next-server.md';
import componentPreact from './content/component-preact.md';
import componentReact from './content/component-react.md';
import componentSolid from './content/component-solid.md';
import componentSvelte from './content/component-svelte.md';
import componentVanilla from './content/component-vanilla.md';
import componentVue from './content/component-vue.md';
import configurationFile from './content/config-file.md';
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

/** Texts of the content files, after the lines reading them. */
const INLINE_VALUES = [
  {
    expressions: ['{title}', 'content.title', '= title;'],
    value: 'Title of my component',
  },
  {
    expressions: ['{content}', 'content.content', '= content;'],
    value: 'Lorem ipsum dolor sit amet…',
  },
];

const getTabs = (framework: Framework) => {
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
        inlineValues: INLINE_VALUES,
        definitions: [
          {
            key: 'server-component',
            path: 'src/components/server/component.content.ts',
          },
        ],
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
        inlineValues: INLINE_VALUES,
        definitions: [
          {
            key: 'client-component',
            path: 'src/components/client/component.content.ts',
          },
        ],
      },
      {
        path: 'intlayer.config.ts',
        content: configurationFile,
        isOpen: false,
      },
    ];
  }

  return [
    {
      path: 'src/components/component.content.ts',
      content: componentContent,
      isOpen: true,
    },
    {
      path: frameworkComponent[framework].path,
      content: frameworkComponent[framework].content,
      isOpen: true,
      inlineValues: INLINE_VALUES,
      definitions: [
        { key: 'component', path: 'src/components/component.content.ts' },
      ],
    },
    {
      path: 'intlayer.config.ts',
      content: configurationFile,
      isOpen: false,
    },
  ];
};

/** Tab of the component, after its content file. */
const COMPONENT_TAB = 1;

/** Content file beside its component, in the framework picked. */
export const IDESection: FC = () => {
  const { framework } = useFramework();
  const tabs = useMemo(() => getTabs(framework), [framework]);

  return (
    <IDE
      key={framework}
      pages={tabs}
      activeTab={COMPONENT_TAB}
      className="h-full shadow-lg"
    />
  );
};
