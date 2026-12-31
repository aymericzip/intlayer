// @vitest-environment jsdom
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'bun:test';
import type { GlossaryTermAPI } from '@intlayer/backend-contract/glossary';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, waitFor, within } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { GlossaryTermList } from './GlossaryTermList';

const addTerm = { mutate: vi.fn(), isPending: false };
const updateTerm = { mutate: vi.fn(), isPending: false };
const deleteTerm = { mutate: vi.fn(), isPending: false };
let session: SessionAPI;

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session }),
  useGlossaryAPI: () => ({}),
  useAddGlossaryTerm: () => addTerm,
  useUpdateGlossaryTerm: () => updateTerm,
  useDeleteGlossaryTerm: () => deleteTerm,
}));
vi.mock(
  '@intlayer/design-system/dictionary-field-editor',
  async (
    importOriginal: () => Promise<
      typeof import('@intlayer/design-system/dictionary-field-editor')
    >
  ) => {
    const original = await importOriginal();

    return {
      ...original,
      useDictionaryAccess: () => original.getDictionaryAccess(session),
    };
  }
);

const createSession = (
  role: 'project_admin' | 'project_reviewer',
  fields: Partial<SessionAPI> = {}
) =>
  ({
    roles: [role],
    permissions: [
      'dictionary:write',
      'glossary:read',
      'glossary:write',
      ...(role === 'project_admin' ? ['glossary:admin'] : []),
    ],
    project: {
      configuration: {
        internationalization: {
          locales: ['en', 'fr', 'de'],
          defaultLocale: 'en',
        },
      },
    },
    ...fields,
  }) as unknown as SessionAPI;

const terms: GlossaryTermAPI[] = [
  {
    source: 'configuration',
    term: 'Intlayer',
    translate: false,
    translations: {},
  },
  {
    id: 'dashboard',
    source: 'studio',
    term: 'Dashboard',
    translate: true,
    translations: { fr: 'Tableau', de: 'Übersicht' },
  },
];

const renderList = () => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <QueryClientProvider client={new QueryClient()}>
          <GlossaryTermList terms={terms} />
        </QueryClientProvider>
      </IntlayerProvider>
    )
  );

  return within(document.body);
};

const getField = (name: string): HTMLInputElement => {
  const field = document.querySelector<HTMLInputElement>(`[name="${name}"]`);
  if (!field) throw new Error(`No field ${name}`);

  return field;
};

const submit = () =>
  fireEvent.submit(document.querySelector('[role="dialog"] form')!);

beforeEach(() => {
  addTerm.mutate.mockClear();
  updateTerm.mutate.mockClear();
});

describe('GlossaryTermList', () => {
  it('only lets an admin change the terms added in Studio', () => {
    session = createSession('project_admin');
    const page = renderList();

    // One row out of two: the other term comes from the configuration
    expect(page.getAllByRole('button', { name: 'Edit the term' })).toHaveLength(
      1
    );
    expect(
      page
        .getAllByRole<HTMLButtonElement>('button', { name: 'Delete' })
        .map(({ disabled }) => disabled)
    ).toEqual([true, false]);
    // Explains how to delete the locked one
    expect(
      page.getByRole('button', { name: /run npx intlayer config push/ })
    ).toHaveProperty('disabled', false);
  });

  it('limits a reviewer to the translations of their languages', async () => {
    session = createSession('project_reviewer', {
      allowedLocales: ['fr'] as SessionAPI['allowedLocales'],
    });
    const page = renderList();

    expect(page.queryByRole('button', { name: 'Delete' })).toBeNull();
    fireEvent.click(page.getByRole('button', { name: 'Edit the term' }));
    await page.findByRole('dialog');

    expect(getField('term').disabled).toBe(true);
    expect(getField('description').disabled).toBe(true);
    expect(getField('isKept').disabled).toBe(true);
    expect(getField('translations.de').disabled).toBe(true);
    expect(getField('translations.fr').disabled).toBe(false);

    fireEvent.change(getField('translations.fr'), {
      target: { value: 'Tableau de bord' },
    });
    submit();

    await waitFor(() =>
      expect(updateTerm.mutate.mock.calls[0]?.[0]).toEqual({
        termId: 'dashboard',
        term: { translations: { fr: 'Tableau de bord' } },
      })
    );
  });

  it('asks a reviewer for a translation in a new term', async () => {
    session = createSession('project_reviewer', {
      allowedLocales: ['fr'] as SessionAPI['allowedLocales'],
    });
    const page = renderList();

    fireEvent.click(page.getByRole('button', { name: 'Add a term' }));
    await page.findByRole('dialog');
    fireEvent.change(getField('term'), { target: { value: 'Tag' } });
    submit();

    await page.findByText(
      'Enter a translation in at least one of your languages'
    );
    expect(addTerm.mutate).not.toHaveBeenCalled();

    fireEvent.change(getField('translations.fr'), {
      target: { value: 'Étiquette' },
    });
    submit();

    await waitFor(() =>
      expect(addTerm.mutate.mock.calls[0]?.[0]).toEqual({
        term: 'Tag',
        translate: true,
        translations: { fr: 'Étiquette' },
      })
    );
  });

  it('is read only for the demo', () => {
    session = createSession('project_admin', { isDemo: true });
    const page = renderList();

    expect(page.queryByRole('button', { name: 'Add a term' })).toBeNull();
    expect(page.queryByRole('button', { name: 'Import JSON' })).toBeNull();
    expect(page.queryByRole('button', { name: 'Edit the term' })).toBeNull();
    expect(page.queryByRole('button', { name: 'Delete' })).toBeNull();
  });
});
