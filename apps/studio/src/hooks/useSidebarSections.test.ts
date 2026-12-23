// @vitest-environment jsdom
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'bun:test';
import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { useSidebarSections } from './useSidebarSections';

const session = {
  user: { id: 'member' },
  project: {
    id: 'first',
    sidebarSections: undefined,
  } as Pick<ProjectAPI, 'sidebarSections' | 'configuration' | 'repository'> & {
    id: string;
  },
  permissions: ['flag:read', 'databaseSchema:read'],
};

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session }),
}));

const renderSections = () => {
  const root = createRoot(document.createElement('div'));
  onTestFinished(() => root.unmount());
  let current: ReturnType<typeof useSidebarSections>;
  const Sections = () => {
    current = useSidebarSections();
    return null;
  };
  const rerender = () => flushSync(() => root.render(createElement(Sections)));
  rerender();
  return {
    get current() {
      return current;
    },
    rerender,
  };
};

const hidden = { database: false, variants: false, flags: false };
const allHidden = { ...hidden, editor: false, ide: false };

describe('useSidebarSections', () => {
  beforeEach(() => {
    session.project = { id: 'first', sidebarSections: undefined };
    session.user.id = 'member';
    session.permissions = ['flag:read', 'databaseSchema:read'];
  });

  it('persists manual choices per user and project until the next push', () => {
    const result = renderSections();
    const { rerender } = result;
    expect(result.current.sections).toEqual(allHidden);
    flushSync(() => result.current.setSection('flags', true));

    session.project.id = 'second';
    rerender();
    expect(result.current.sections).toEqual(allHidden);
    session.project.id = 'first';
    session.user.id = 'another';
    rerender();
    expect(result.current.sections).toEqual(allHidden);
    session.user.id = 'member';
    rerender();
    expect(result.current.sections.flags).toBe(true);

    session.project.sidebarSections = {
      ...hidden,
      database: true,
      variants: true,
      pushId: 'push-1',
    };
    rerender();
    expect(result.current.sections).toEqual({
      ...allHidden,
      database: true,
      variants: true,
      flags: false,
    });
    flushSync(() => result.current.setSection('database', false));
    expect(result.current.sections).toEqual({ ...allHidden, variants: true });

    session.project.sidebarSections = {
      ...hidden,
      pushId: 'push-2',
    };
    rerender();
    expect(result.current.sections).toEqual(allHidden);
  });

  it('keeps unauthorized sections unavailable even when enabled', () => {
    session.project.id = 'restricted';
    session.project.sidebarSections = {
      database: true,
      variants: true,
      flags: true,
      pushId: 'push-1',
    };
    session.permissions = [];
    const result = renderSections();
    expect(result.current.sections.database).toBeUndefined();
    expect(result.current.sections.flags).toBeUndefined();
    expect(result.current.sections.variants).toBe(true);
  });

  it('hides the editor and the IDE until the project is set up for them', () => {
    session.project = { id: 'setup', sidebarSections: undefined };
    const result = renderSections();
    expect(result.current.sections).toEqual(allHidden);

    flushSync(() => result.current.setSection('ide', true));
    expect(result.current.sections.ide).toBe(true);
    expect(result.current.sections.editor).toBe(false);

    session.project = {
      id: 'configured',
      configuration: {
        editor: { applicationURL: 'https://app.example.org' },
      } as ProjectAPI['configuration'],
      repository: { provider: 'github' } as ProjectAPI['repository'],
    };
    result.rerender();
    expect(result.current.sections).toEqual({
      ...allHidden,
      editor: true,
      ide: true,
    });
    flushSync(() => result.current.setSection('editor', false));
    expect(result.current.sections.editor).toBe(false);
  });
});
