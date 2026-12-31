import { describe, expect, it } from 'bun:test';
import type { FastifyRequest } from 'fastify';
import { getOrganizationFiltersAndPagination } from './getOrganizationFiltersAndPagination';
import { getProjectFiltersAndPagination } from './getProjectFiltersAndPagination';
import { createProjectSearchConditions } from './projectSearch';

const project: Record<string, string> = {
  name: 'Café Shop',
  'configuration.ai.applicationContext': 'Online store of roasted coffee',
  'configuration.editor.applicationURL': 'https://shop.example.com',
  'repository.url': 'https://github.com/acme/coffee-front',
  framework: 'nextjs',
};

/** Applies the conditions as MongoDB does. */
const isFound = (search: string, searchedProject = project): boolean =>
  createProjectSearchConditions(search).every(({ $or }) =>
    $or.some((condition) =>
      Object.entries(condition).some(([field, expected]) => {
        const value = searchedProject[field];

        return typeof expected === 'string'
          ? value === expected
          : value !== undefined && expected.test(value);
      })
    )
  );

const createRequest = (query: Record<string, string>) =>
  ({
    query,
    session: { user: { id: 'user' }, organization: { id: 'organization' } },
  }) as unknown as FastifyRequest<{ Querystring: Record<string, string> }>;

describe('createProjectSearchConditions', () => {
  it.each([
    'cafe',
    'CAFÉ',
    'roasted',
    'shop.example.com',
    'https://www.shop.example.com/',
    'acme/coffee-front',
    'https://github.com/acme/coffee-front.git',
    'coffeefront',
    'Next.js',
    'shop nextjs acme',
  ])('finds the project with %p', (search) => {
    expect(isFound(search)).toBe(true);
  });

  it.each(['nuxt', 'shop nuxt', '.*', 'a(b'])(
    'does not find it with %p',
    (search) => {
      expect(isFound(search)).toBe(false);
    }
  );

  it.each([
    ['Vue.js', 'vue'],
    ['JavaScript', 'vanilla'],
  ])('finds the framework %s by its usual name', (search, framework) => {
    expect(isFound(search, { framework })).toBe(true);
  });

  it('ignores a text without anything to search', () => {
    expect(createProjectSearchConditions(' - https:// ')).toEqual([]);
  });

  it('limits the number of words', () => {
    expect(createProjectSearchConditions('word '.repeat(50))).toHaveLength(10);
  });
});

describe('list filters', () => {
  it('combines the search with the members and the organization', () => {
    const { filters } = getProjectFiltersAndPagination(
      createRequest({ search: 'my shop', membersIds: 'member' })
    );

    expect(filters.$and).toHaveLength(3);
    expect(filters.organizationId as unknown).toBe('organization');
  });

  it('leaves the project list unfiltered for an empty search', () => {
    const { filters } = getProjectFiltersAndPagination(
      createRequest({ search: ' ' })
    );

    expect(filters).not.toHaveProperty('$and');
  });

  it('keeps the search of organizations within those of the user', () => {
    const { filters } = getOrganizationFiltersAndPagination(
      createRequest({ search: 'acme' }),
      []
    );

    expect(filters.membersIds as unknown).toEqual({ $in: ['user'] });
    expect(filters.$or).toHaveLength(2);
  });
});
