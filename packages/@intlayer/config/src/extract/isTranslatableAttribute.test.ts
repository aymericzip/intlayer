import { describe, expect, it } from 'bun:test';
import { isTranslatableAttribute } from './isTranslatableAttribute';

describe('isTranslatableAttribute', () => {
  it('extracts the built-in attributes on any element', () => {
    expect(isTranslatableAttribute('input', 'placeholder', 'Search')).toBe(
      true
    );
    expect(
      isTranslatableAttribute('SettingsRow', 'description', 'Shown here')
    ).toBe(true);
  });

  it('leaves other attributes unless configured', () => {
    expect(
      isTranslatableAttribute('Setting', 'hint', 'Shown in the sidebar')
    ).toBe(false);
    expect(
      isTranslatableAttribute('Setting', 'hint', 'Shown', {
        attributes: ['hint'],
      })
    ).toBe(true);
  });

  describe('with componentProps', () => {
    const options = { componentProps: true };

    it('extracts a prose prop of a component', () => {
      expect(
        isTranslatableAttribute(
          'SettingsRow',
          'subtitle',
          'Shown in the sidebar',
          options
        )
      ).toBe(true);
      expect(
        isTranslatableAttribute(
          'Menu.Item',
          'hint',
          'Opens a new thread',
          options
        )
      ).toBe(true);
    });

    it('leaves the props of a DOM element', () => {
      expect(
        isTranslatableAttribute('div', 'subtitle', 'Shown here', options)
      ).toBe(false);
    });

    it('leaves identifiers, styles and single words', () => {
      expect(
        isTranslatableAttribute('Button', 'variant', 'ghost outline', options)
      ).toBe(false);
      expect(
        isTranslatableAttribute('Icon', 'iconClassName', 'size four', options)
      ).toBe(false);
      expect(
        isTranslatableAttribute('Field', 'data-state', 'is open', options)
      ).toBe(false);
      expect(
        isTranslatableAttribute('Setting', 'subtitle', 'Sidebar', options)
      ).toBe(false);
      expect(
        isTranslatableAttribute('Route', 'path', '/settings general', options)
      ).toBe(false);
    });
  });
});
