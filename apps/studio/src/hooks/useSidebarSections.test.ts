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
  permissions: ['flag:read', 'databaseSchema:read', 'glossary:read'],
};

vi.mock('@intlayer/design-system/api', () => ({
  getSessionApplicationURL: (current: any) =>
    current?.project?.configuration?.editor?.applicationURL,
  useSession: () => ({ session }),
}));

const usage = {
  analytics: false,
  assets: false,
  collections: false,
  tags: false,
};

vi.mock('./useSectionUsage', () => ({ useSectionUsage: () => usage }));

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
/** Only the dictionaries and the translate page are shown at first. */
const defaultSections = {
  ...hidden,
  dictionaries: true,
  translate: true,
  experiments: false,
  editor: false,
  ide: false,
  scanner: false,
  analytics: false,
  assets: false,
  collections: false,
  tags: false,
  glossary: false,
};

describe('useSidebarSections', () => {
  beforeEach(() => {
    session.project = { id: 'first', sidebarSections: undefined };
    session.user.id = 'member';
    session.permissions = ['flag:read', 'databaseSchema:read', 'glossary:read'];
  });

  it('persists manual choices per user and project until the next push', () => {
    const result = renderSections();
    const { rerender } = result;
    expect(result.current.sections).toEqual(defaultSections);
    flushSync(() => result.current.setSection('flags', true));

    session.project.id = 'second';
    rerender();
    expect(result.current.sections).toEqual(defaultSections);
    session.project.id = 'first';
    session.user.id = 'another';
    rerender();
    expect(result.current.sections).toEqual(defaultSections);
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
      ...defaultSections,
      database: true,
      variants: true,
      flags: false,
    });
    flushSync(() => result.current.setSection('database', false));
    expect(result.current.sections).toEqual({
      ...defaultSections,
      variants: true,
    });

    session.project.sidebarSections = {
      ...hidden,
      pushId: 'push-2',
    };
    rerender();
    expect(result.current.sections).toEqual(defaultSections);
  });

  it('resets the choices of the user to the project defaults', () => {
    session.project = {
      id: 'reset',
      sidebarSections: { ...hidden, variants: true, pushId: 'push-1' },
    };
    const result = renderSections();
    expect(result.current.isCustomized).toBe(false);

    flushSync(() => result.current.setSection('variants', false));
    flushSync(() => result.current.setSection('tags', true));
    expect(result.current.isCustomized).toBe(true);

    flushSync(() => result.current.resetSections());
    expect(result.current.isCustomized).toBe(false);
    expect(result.current.sections).toEqual({
      ...defaultSections,
      variants: true,
    });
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
    expect(result.current.sections.glossary).toBeUndefined();
    expect(result.current.sections.experiments).toBeUndefined();
    expect(result.current.sections.variants).toBe(true);
  });

  it('hides the editor and the IDE until the project is set up for them', () => {
    session.project = { id: 'setup', sidebarSections: undefined };
    const result = renderSections();
    expect(result.current.sections).toEqual(defaultSections);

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
      ...defaultSections,
      editor: true,
      ide: true,
      scanner: true,
    });
    flushSync(() => result.current.setSection('editor', false));
    expect(result.current.sections.editor).toBe(false);
  });

  it('shows the experiments with the flags until the user chooses', () => {
    session.project = { id: 'experiments' };
    const result = renderSections();
    flushSync(() => result.current.setSection('flags', true));
    expect(result.current.sections.experiments).toBe(true);

    flushSync(() => result.current.setSection('experiments', false));
    expect(result.current.sections).toMatchObject({
      flags: true,
      experiments: false,
    });

    flushSync(() => result.current.setSection('flags', false));
    flushSync(() => result.current.setSection('experiments', true));
    expect(result.current.sections).toMatchObject({
      flags: false,
      experiments: true,
    });
  });

  it('follows the pushed configuration until the user chooses', () => {
    session.project = {
      id: 'pushed',
      configuration: {
        editor: { applicationURL: 'https://app.example.org' },
      } as ProjectAPI['configuration'],
      sidebarSections: {
        ...hidden,
        flags: true,
        experiments: false,
        editor: false,
        analytics: true,
        pushId: 'push-1',
      },
    };
    const result = renderSections();
    expect(result.current.sections).toMatchObject({
      flags: true,
      experiments: false,
      editor: false,
      analytics: true,
    });

    flushSync(() => result.current.setSection('editor', true));
    flushSync(() => result.current.setSection('analytics', false));
    expect(result.current.sections).toMatchObject({
      editor: true,
      analytics: false,
    });
  });

  it('shows the visits collected although the push disables the analytics', () => {
    session.project = {
      id: 'collected',
      sidebarSections: { ...hidden, analytics: false, pushId: 'push-1' },
    };
    usage.analytics = true;
    onTestFinished(() => {
      usage.analytics = false;
    });
    expect(renderSections().current.sections.analytics).toBe(true);
  });

  it('shows the glossary once the user asks for it', () => {
    session.project = { id: 'glossary' };
    const result = renderSections();
    expect(result.current.sections.glossary).toBe(false);
    flushSync(() => result.current.setSection('glossary', true));
    expect(result.current.sections.glossary).toBe(true);
  });

  it.each(['dictionaries', 'translate'] as const)(
    'shows the %s page until the user hides it',
    (section) => {
      session.project = { id: section };
      const result = renderSections();
      expect(result.current.sections[section]).toBe(true);
      flushSync(() => result.current.setSection(section, false));
      expect(result.current.sections[section]).toBe(false);
    }
  );

  it('hides the scanner for a local application URL', () => {
    session.project = {
      id: 'local',
      configuration: {
        editor: { applicationURL: 'http://localhost:3000' },
      } as ProjectAPI['configuration'],
    };
    const result = renderSections();
    expect(result.current.sections.editor).toBe(true);
    expect(result.current.sections.scanner).toBe(false);
  });

  it('shows the analytics and the assets once the project has some', () => {
    session.project = { id: 'used' };
    Object.assign(usage, { analytics: true, assets: true });
    onTestFinished(() => {
      Object.assign(usage, { analytics: false, assets: false });
    });
    const result = renderSections();
    expect(result.current.sections).toMatchObject({
      analytics: true,
      assets: true,
    });
    flushSync(() => result.current.setSection('assets', false));
    expect(result.current.sections.assets).toBe(false);
  });

  it('lets the user hide the collections and tags in use, or show them early', () => {
    session.project = { id: 'dictionaries' };
    usage.collections = true;
    onTestFinished(() => {
      usage.collections = false;
    });
    const result = renderSections();
    expect(result.current.sections).toMatchObject({
      collections: true,
      tags: false,
    });
    flushSync(() => result.current.setSection('collections', false));
    flushSync(() => result.current.setSection('tags', true));
    expect(result.current.sections).toMatchObject({
      collections: false,
      tags: true,
    });
  });
});
