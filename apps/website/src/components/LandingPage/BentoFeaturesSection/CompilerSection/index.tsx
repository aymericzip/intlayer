import { IDE } from '@intlayer/design-system/ide';
import type { TechLogoName } from '@intlayer/design-system/tech-logo';
import { WithResizer } from '@intlayer/design-system/with-resizer';
import type { FC } from 'react';
import { useTheme } from '~/providers/ThemeProvider';
import { type Framework, useFramework } from '../FrameworkContext';
import { FrameworkSelector } from '../FrameworkSelector';
import componentAngular from './content/component-angular.md';
import componentLit from './content/component-lit.md';
import componentPreact from './content/component-preact.md';
import componentReact from './content/component-react.md';
import componentSolid from './content/component-solid.md';
import componentSvelte from './content/component-svelte.md';
import componentVanilla from './content/component-vanilla.md';
import componentVue from './content/component-vue.md';
import configFile from './content/config-file.md';
import viteConfigFile from './content/vite-config.md';
import { VisualEditorSection } from './Visual';

const frameworkTabs: Record<
  Framework,
  { path: string; content: string; isOpen: boolean; logo?: TechLogoName }[]
> = {
  next: [
    {
      path: 'src/components/Component.tsx',
      content: componentReact,
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  react: [
    {
      path: 'src/components/Component.tsx',
      content: componentReact,
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  vue: [
    {
      path: 'src/components/Component.vue',
      content: componentVue,
      isOpen: false,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  svelte: [
    {
      path: 'src/components/Component.svelte',
      content: componentSvelte,
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  lit: [
    {
      path: 'src/components/Component.ts',
      content: componentLit,
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  angular: [
    {
      path: 'src/app/component.component.ts',
      content: componentAngular,
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  preact: [
    {
      path: 'src/components/Component.tsx',
      content: componentPreact,
      logo: 'preact',
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  solid: [
    {
      path: 'src/components/Component.tsx',
      content: componentSolid,
      logo: 'solid',
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
  vanilla: [
    {
      path: 'src/components/component.html',
      content: componentVanilla,
      isOpen: true,
    },
    { path: 'intlayer.config.ts', content: configFile, isOpen: false },
    { path: 'vite.config.ts', content: viteConfigFile, isOpen: false },
  ],
};

export const CompilerSection: FC = () => {
  const { framework } = useFramework();

  const tabs = frameworkTabs[framework];

  return (
    <div className="flex size-full min-h-90 flex-1 flex-row rounded-3xl bg-neutral-200 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-4xl dark:bg-neutral-950">
      <IDE
        pages={tabs}
        className="border-e-none! mx-auto flex-1 rounded-e-none! text-xs"
        key={framework}
      />
      <WithResizer initialWidth={300} handlePosition="left">
        <VisualEditorSection />
      </WithResizer>
    </div>
  );
};
