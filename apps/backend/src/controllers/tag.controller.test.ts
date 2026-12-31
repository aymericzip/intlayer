import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

const { tagService } = vi.hoisted(() => ({
  tagService: {
    findTags: vi.fn(),
    countTags: vi.fn(),
    findDictionaryTagKeys: vi.fn(),
  },
}));

vi.mock('@services/tag.service', () => tagService);
vi.mock('@services/deletedItem.service', () => ({ saveDeletedItem: vi.fn() }));
vi.mock('@services/deletedItemRestore.service', () => ({
  readStoredDocuments: vi.fn(),
}));
vi.mock('@schemas/tag.schema', () => ({ TagModel: {} }));
vi.mock('@logger', () => ({ logger: { info: vi.fn(), error: vi.fn() } }));

const { getTags } = await import('./tag.controller');

const project = { id: 'project', organizationId: 'organization' };
const session = {
  session: { id: 'session' },
  user: { id: 'user' },
  organization: { id: 'organization', membersIds: [] },
  project,
  roles: ['project_admin'],
};
const createdTags = ['first', 'second', 'third'].map((key) => ({
  id: key,
  key,
  projectId: 'project',
}));

const listTags = async (query: Record<string, string>) => {
  const send = vi.fn();

  await getTags(
    { query, session } as unknown as Parameters<typeof getTags>[0],
    {
      send,
      code: () => ({ send }),
      status: () => ({ send }),
    } as unknown as FastifyReply
  );

  return send.mock.calls[0]?.[0];
};

beforeEach(() => {
  vi.clearAllMocks();
  tagService.findTags.mockImplementation(
    async (_filters: object, skip: number, limit: number) =>
      createdTags.slice(skip, skip + limit)
  );
  tagService.countTags.mockResolvedValue(createdTags.length);
  tagService.findDictionaryTagKeys.mockResolvedValue(['blog', 'page']);
});

describe('getTags', () => {
  it('lists the created tags only by default', async () => {
    const response = await listTags({});

    expect(response.total_items).toBe(3);
    expect(tagService.findDictionaryTagKeys).not.toHaveBeenCalled();
  });

  it('continues the pages with the tags of the dictionaries', async () => {
    const query = { includeDictionaryTags: 'true', pageSize: '2' };
    const pages = await Promise.all(
      ['1', '2', '3'].map((page) => listTags({ ...query, page }))
    );

    expect(
      pages.map(({ data }) => data.map(({ key }: { key: string }) => key))
    ).toEqual([['first', 'second'], ['third', 'blog'], ['page']]);
    expect(pages[0]).toMatchObject({ total_items: 5, total_pages: 3 });
    expect(pages[2].data[0]).toEqual({
      key: 'page',
      projectId: 'project',
      organizationId: 'organization',
    });
  });

  it('ignores the dictionaries when tags are requested by id', async () => {
    await listTags({ includeDictionaryTags: 'true', ids: 'first' });

    expect(tagService.findDictionaryTagKeys).not.toHaveBeenCalled();
  });
});
