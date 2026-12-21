import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  extractComponentName,
  extractDictionaryKey,
  extractDictionaryKeyFromPath,
} from './extractDictionaryKey';

describe('extractDictionaryKeyFromPath', () => {
  it.each([
    ['src/components/MyComponent.tsx', 'my-component'],
    ['src/components/MyComponent/index.tsx', 'my-component'],
    ['app/[locale]/(marketing)/about/page.tsx', 'about'],
    ['app/[locale]/dashboard/layout.tsx', 'dashboard'],
    ['src/routes/{-$locale}/about/route.tsx', 'about'],
    ['src/routes/blog/[slug]/+page.svelte', 'blog'],
    ['app/routes/_index.tsx', 'routes'],
    ['src/components/user_card.vue', 'user-card'],
  ])('%s -> %s', (filePath, expectedKey) => {
    expect(extractDictionaryKeyFromPath(filePath)).toBe(expectedKey);
  });
});

describe('extractComponentName', () => {
  it.each([
    [
      'src/Card.tsx',
      'export default memo(function ProductCard() {})',
      'ProductCard',
    ],
    ['src/user-card.vue', '<template />', 'user-card'],
    ['app/[locale]/about-us/page.tsx', 'export default () => null;', 'AboutUs'],
  ])('%s -> %s', (filePath, fileText, expectedName) => {
    expect(extractComponentName(filePath, fileText)).toBe(expectedName);
  });
});

describe('extractDictionaryKey', () => {
  it.each([
    [
      'src/components/Card.tsx',
      'export default memo(function ProductCard() {})',
      'product-card',
    ],
    [
      'app/[locale]/about/page.tsx',
      'export default async function Page() { return <h1>About</h1>; }',
      'about',
    ],
    [
      'src/routes/{-$locale}/counter.tsx',
      "export const Route = createFileRoute('/counter')({ component: Counter });",
      'counter',
    ],
    [
      'src/components/Hero.tsx',
      'export default () => <h1>Welcome</h1>;',
      'hero',
    ],
  ])('%s -> %s', (filePath, fileText, expectedKey) => {
    expect(extractDictionaryKey(filePath, fileText)).toBe(expectedKey);
  });

  it('applies the key of the most precise content rule', () => {
    const configuration = {
      system: { baseDir: '/project' },
      content: {
        rules: [
          { code: 'src/**', key: 'app-{{key}}' },
          {
            code: 'src/shop/**',
            key: ({ componentDirPath, componentName }) =>
              `${componentDirPath.replaceAll('/', '-')}-${componentName}`,
          },
        ],
        exclude: [],
        codeDirectories: [],
      } satisfies IntlayerConfig['content'],
    } as unknown as IntlayerConfig;

    const getKey = (filePath: string) =>
      extractDictionaryKey(
        filePath,
        'export const Cart = () => null;',
        configuration
      );

    expect(getKey('/project/src/Cart.tsx')).toBe('app-cart');
    expect(getKey('/project/src/shop/Cart.tsx')).toBe('src-shop-Cart');
    expect(getKey('/project/lib/Cart.tsx')).toBe('cart');
  });
});
