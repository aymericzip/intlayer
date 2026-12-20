import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import { act, render } from '@testing-library/react';

const flagStoreReference = vi.hoisted(() => ({
  current: undefined as FlagStore | undefined,
}));

vi.mock('@intlayer/core/flags', async (importOriginal) => {
  const flagModule =
    await importOriginal<typeof import('@intlayer/core/flags')>();

  // Without rules, the values served are those of the store
  return {
    ...flagModule,
    getFlagStore: () => flagStoreReference.current,
    getVisitorFlags: () => flagStoreReference.current?.getValues(),
    getDecidedHydrationFlags: () => flagStoreReference.current?.getValues(),
  };
});

/** `react` as loaded at runtime: its CommonJS exports, also under `default`. */
type ReactModule = typeof import('react') & {
  default: typeof import('react');
};

const withoutUseSyncExternalStore = <T extends object>(module: T): T =>
  Object.fromEntries(
    Object.entries(module).filter(([name]) => name !== 'useSyncExternalStore')
  ) as T;

/**
 * Renders `useFlag('layout')` and records each rendered value.
 *
 * @param useFlagHook - `useFlag` of the module under test.
 */
const renderLayoutFlag = (
  useFlagHook: (key: string) => unknown
): { renderedValues: unknown[] } => {
  const renderedValues: unknown[] = [];

  const LayoutFlag = () => {
    renderedValues.push(useFlagHook('layout'));
    return null;
  };

  render(<LayoutFlag />);

  return { renderedValues };
};

describe('useFlag', () => {
  beforeEach(async () => {
    const { createFlagStore } = await vi.importActual<
      typeof import('@intlayer/core/flags')
    >('@intlayer/core/flags');

    // Same identity on every read, as the generated entry returns
    const initialValues = { layout: 'grid', beta: false };

    flagStoreReference.current = createFlagStore({
      readInitialValues: () => initialValues,
    });
  });

  afterEach(() => {
    vi.doUnmock('react');
  });

  it('serves the current value and re-renders when this flag changes', async () => {
    const { useFlag } = await import('./useFlag');
    const { renderedValues } = renderLayoutFlag(useFlag);

    expect(renderedValues).toEqual(['grid']);

    act(() =>
      flagStoreReference.current?.setValues({ layout: 'list', beta: false })
    );

    expect(renderedValues.at(-1)).toBe('list');
  });

  it('does not re-render when another flag changes', async () => {
    const { useFlag } = await import('./useFlag');
    const { renderedValues } = renderLayoutFlag(useFlag);

    act(() =>
      flagStoreReference.current?.setValues({ layout: 'grid', beta: true })
    );

    expect(renderedValues).toEqual(['grid']);
  });

  it('serves every value through useFlags', async () => {
    const { useFlags } = await import('./useFlag');
    const renderedValues: unknown[] = [];

    const AllFlags = () => {
      renderedValues.push(useFlags());
      return null;
    };

    render(<AllFlags />);
    act(() =>
      flagStoreReference.current?.setValues({ layout: 'list', beta: true })
    );

    expect(renderedValues.at(-1)).toEqual({ layout: 'list', beta: true });
  });

  it('follows the changes on React < 18, without useSyncExternalStore', async () => {
    vi.resetModules();
    vi.doMock('react', async (importOriginal) => {
      const react = await importOriginal<ReactModule>();

      return {
        ...withoutUseSyncExternalStore(react),
        default: withoutUseSyncExternalStore(react.default),
      };
    });

    const { default: mockedReact } = await import('react');
    expect(mockedReact.useSyncExternalStore).toBeUndefined();

    const { useFlag: legacyUseFlag } = await import('./useFlag');
    const { renderedValues } = renderLayoutFlag(legacyUseFlag);

    expect(renderedValues.at(-1)).toBe('grid');

    act(() =>
      flagStoreReference.current?.setValues({ layout: 'list', beta: false })
    );

    expect(renderedValues.at(-1)).toBe('list');
  });
});
