import { usePersistedStore } from '@intlayer/design-system/hooks';
import {
  createContext,
  type FC,
  type PropsWithChildren,
  useContext,
} from 'react';

const FRAMEWORKS = [
  'next',
  'react',
  'vue',
  'svelte',
  'lit',
  'angular',
  'preact',
  'solid',
  'vanilla',
] as const;

export type Framework = (typeof FRAMEWORKS)[number];

const DEFAULT_FRAMEWORK: Framework = 'next';

type FrameworkContextValue = {
  framework: Framework;
  setFramework: (framework: Framework) => void;
};

const FrameworkContext = createContext<FrameworkContextValue>({
  framework: DEFAULT_FRAMEWORK,
  setFramework: () => {},
});

export const FrameworkProvider: FC<PropsWithChildren> = ({ children }) => {
  const [storedFramework, setFramework] = usePersistedStore<Framework>(
    'landing-framework',
    DEFAULT_FRAMEWORK
  );
  // The browser may hold a value written by another version of the site
  const framework = FRAMEWORKS.includes(storedFramework)
    ? storedFramework
    : DEFAULT_FRAMEWORK;

  return (
    <FrameworkContext.Provider value={{ framework, setFramework }}>
      {children}
    </FrameworkContext.Provider>
  );
};

export const useFramework = () => useContext(FrameworkContext);
