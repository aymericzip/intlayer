import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const { GlossaryTermModel } = vi.hoisted(() => ({
  GlossaryTermModel: {
    find: vi.fn(),
    create: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock('@schemas/glossaryTerm.schema', () => ({ GlossaryTermModel }));

const {
  createGlossaryTerm,
  getCreationChanges,
  getProjectGlossary,
  getUpdateChanges,
  updateGlossaryTerm,
} = await import('./glossary.service');

const projectId = new Types.ObjectId();
const termId = String(new Types.ObjectId());

beforeEach(() => {
  vi.clearAllMocks();
});

describe('getCreationChanges', () => {
  it('limits a term with translations to their locales', () => {
    expect(
      getCreationChanges({ term: 'Tag', translations: { fr: 'Étiquette' } })
    ).toEqual({ translatedLocales: ['fr'] });
  });

  it('reaches every locale without translation, or when never translated', () => {
    expect(getCreationChanges({ term: 'Tag' })).toEqual({});
    expect(
      getCreationChanges({ term: 'Tag', translations: { fr: '' } })
    ).toEqual({});
    expect(
      getCreationChanges({
        term: 'Tag',
        translate: false,
        translations: { fr: 'Étiquette' },
      })
    ).toEqual({});
  });
});

describe('getUpdateChanges', () => {
  const storedTerm = {
    term: 'Tag',
    translate: true,
    translations: { fr: 'Étiquette', es: 'Etiqueta' },
  };

  it('lists the locales whose translation changes', () => {
    expect(
      getUpdateChanges(storedTerm, {
        term: 'Tag',
        translate: true,
        description: '',
        translations: { fr: 'Tag', es: 'Etiqueta', de: 'Tag' },
      })
    ).toEqual({ translatedLocales: ['fr', 'de'] });
    expect(getUpdateChanges(storedTerm, { translations: { fr: '' } })).toEqual({
      translatedLocales: ['fr'],
    });
  });

  it('reaches every locale when a shared value changes', () => {
    expect(getUpdateChanges(storedTerm, { term: 'Label' })).toEqual({});
    expect(getUpdateChanges(storedTerm, { translate: false })).toEqual({});
    expect(getUpdateChanges(storedTerm, { description: 'A label' })).toEqual(
      {}
    );
  });
});

describe('writes', () => {
  it('answers a term declared twice with its own error', async () => {
    GlossaryTermModel.create.mockRejectedValue(
      Object.assign(new Error('duplicate'), { code: 11000 })
    );

    await expect(
      createGlossaryTerm(
        { term: ' Tag ' },
        { projectId, organizationId: projectId, creatorId: projectId }
      )
    ).rejects.toMatchObject({ errorKey: 'GLOSSARY_TERM_ALREADY_EXISTS' });
  });

  it('writes each translation on its own, and removes the empty ones', async () => {
    GlossaryTermModel.findOneAndUpdate.mockResolvedValue({ term: 'Tag' });

    await updateGlossaryTerm(projectId, termId, {
      translations: { fr: 'Étiquette', 'fr-CA': '' },
    });

    expect(GlossaryTermModel.findOneAndUpdate.mock.calls[0]?.[1]).toEqual({
      $set: { 'translations.fr': 'Étiquette' },
      $unset: { 'translations.fr-CA': 1 },
    });
  });
});

describe('getProjectGlossary', () => {
  beforeEach(() => {
    GlossaryTermModel.find.mockReturnValue({
      sort: async () => [
        { term: 'tag', translate: false, translations: {} },
        { term: 'Flag', translate: false, translations: {} },
      ],
    });
  });

  const project = {
    id: projectId,
    configuration: {
      ai: { glossary: [{ term: 'Tag', translations: { fr: 'Étiquette' } }] },
    },
  };

  it('completes the configuration, which wins, with the Studio terms', async () => {
    const glossary = await getProjectGlossary(project as never);

    expect(glossary.map(({ term }) => term)).toEqual(['Tag', 'Flag']);
    expect(glossary[0]?.translations).toEqual({ fr: 'Étiquette' });
  });

  it('prefers the local configuration of the CLI to the pushed one', async () => {
    const glossary = await getProjectGlossary(project as never, []);

    expect(glossary.map(({ term }) => term)).toEqual(['tag', 'Flag']);
  });
});
