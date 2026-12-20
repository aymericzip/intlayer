import { afterEach } from 'bun:test';
import { render as renderSolid } from '@solidjs/web';

const cleanup = new Set<VoidFunction>();

afterEach(() => {
  for (const dispose of cleanup) dispose();
  cleanup.clear();
});

/** Mount with the Solid 2 renderer and dispose the reactive root after the test. */
export const render = (component: Parameters<typeof renderSolid>[0]) => {
  const container = document.createElement('div');
  document.body.append(container);
  const dispose = renderSolid(component, container);

  cleanup.add(() => {
    dispose();
    container.remove();
  });

  return { container };
};
