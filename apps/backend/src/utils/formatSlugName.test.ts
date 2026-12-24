import { describe, expect, it } from 'bun:test';
import { formatSlugName } from './formatSlugName';

describe('formatSlugName', () => {
  it.each([
    ['intlayer-vite-react-template', 'Intlayer Vite React Template'],
    ['my_app--v2', 'My App V2'],
    ['intlayer', 'Intlayer'],
    ['équipe-produit', 'Équipe Produit'],
  ])('formats the slug %s', (slug, expectedName) => {
    expect(formatSlugName(slug)).toBe(expectedName);
  });

  it.each([
    'My Project',
    'my project',
    'Coca-Cola',
    'eBay',
    'example.com',
    "aymeric's workspace",
    '---',
    '',
  ])('keeps the name "%s"', (name) => {
    expect(formatSlugName(name)).toBe(name);
  });
});
