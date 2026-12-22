import { type FC, lazy, useState } from 'react';

type CompatDemoModule = typeof import('./CompatDemo');

/** The loaded chunk of the card, once `preloadCompatDemo` resolved. */
let compatDemoModule: CompatDemoModule | undefined;

/**
 * Loads the chunk of the compat card. The page loader awaits it, so the
 * server renders the card in place.
 */
export const preloadCompatDemo = async (): Promise<void> => {
  compatDemoModule ??= await import('./CompatDemo');
};

const LoadingCompatDemo = lazy(async () => {
  await preloadCompatDemo();

  return { default: (compatDemoModule as CompatDemoModule).CompatDemo };
});

/**
 * The compat adapters card bundles four adapters: its own chunk keeps them out
 * of the main one. TanStack Router wraps the page in a Suspense boundary, so a
 * `lazy()` that suspends on the server is streamed after the shell and moved
 * in place by a script. Preloaded, the card renders in place instead. In the
 * browser it suspends during hydration, which keeps the server HTML until the
 * chunk loads. The choice is kept for the life of the card, so its state
 * survives a re-render.
 */
export const LazyCompatDemo: FC = () => {
  const [LoadedCompatDemo] = useState(() => compatDemoModule?.CompatDemo);

  return LoadedCompatDemo ? <LoadedCompatDemo /> : <LoadingCompatDemo />;
};
