import { expect, it } from 'bun:test';
import { searchItems } from '@intlayer/design-system/utils';
import { getProjectSearchKeywords } from './getProjectSearchKeywords';

type SearchedProject = Parameters<typeof getProjectSearchKeywords>[0];

const project = {
  framework: 'nextjs',
  configuration: {
    editor: { applicationURL: 'https://shop.example.com' },
    ai: { applicationContext: 'Online store of roasted coffee' },
  },
  repository: { provider: 'github', url: 'https://github.com/acme/front' },
} as SearchedProject;

it.each(['shop.example', 'acme/front', 'Next.js', 'nextjs', 'roasted'])(
  'finds a project with %p',
  (query) => {
    expect(searchItems([project], query, getProjectSearchKeywords)).toEqual([
      project,
    ]);
  }
);

it('accepts a project without configuration', () => {
  expect(searchItems([{}], 'nextjs', getProjectSearchKeywords)).toEqual([]);
});
