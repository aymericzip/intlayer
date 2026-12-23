import { expect, it, onTestFinished, vi } from 'bun:test';
// @vitest-environment jsdom
import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ProjectCard } from './ProjectCard';

vi.mock('../Members/MemberAvatars', () => ({ MemberAvatars: () => null }));
vi.mock('./ProjectLogo', () => ({ ProjectLogo: () => null }));

const renderCard = (hasCover: boolean, imageUrl?: string) => {
  const container = document.createElement('div');
  const root = createRoot(container);
  onTestFinished(() => root.unmount());

  const project = {
    id: 'project-id',
    name: 'nuxt App',
    membersIds: [],
    imageUrl,
  } as Partial<ProjectAPI> as ProjectAPI;

  flushSync(() =>
    root.render(
      <ProjectCard
        project={project}
        onSelect={() => {}}
        isPending={false}
        hasCover={hasCover}
      />
    )
  );

  return container;
};

it('shows the project image in the cover', () => {
  const container = renderCard(true, 'https://example.com/image.png');

  expect(container.querySelector('img')).not.toBeNull();
  expect(container.querySelector('.rounded-full')).toBeNull();
});

it('shows the first letter in a circle when the project has no image', () => {
  const container = renderCard(true);

  expect(container.querySelector('img')).toBeNull();
  expect(container.querySelector('.rounded-full')?.textContent).toBe('N');
});

it('has no cover when no project of the list has an image', () => {
  const container = renderCard(false);

  expect(container.querySelector('.aspect-16\\/9')).toBeNull();
  expect(container.textContent).toBe('nuxt App');
});
