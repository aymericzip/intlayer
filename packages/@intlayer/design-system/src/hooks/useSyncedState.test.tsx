import { describe, expect, it } from 'bun:test';
import { act, renderHook } from '@testing-library/react';
import { useSyncedState } from './useSyncedState';

const renderSyncedState = (initialSource: string | undefined) =>
  renderHook(
    ({ source }: { source: string | undefined }) =>
      useSyncedState(source, 'fallback'),
    { initialProps: { source: initialSource } }
  );

describe('useSyncedState', () => {
  it('starts from the source, else from the fallback', () => {
    expect(renderSyncedState('source').result.current[0]).toBe('source');
    expect(renderSyncedState(undefined).result.current[0]).toBe('fallback');
  });

  it('keeps local changes until the source changes', () => {
    const { result, rerender } = renderSyncedState('first');

    act(() => result.current[1]('local'));
    rerender({ source: 'first' });
    expect(result.current[0]).toBe('local');

    rerender({ source: 'second' });
    expect(result.current[0]).toBe('second');
  });

  it('keeps the state when the source becomes undefined', () => {
    const { result, rerender } = renderSyncedState('first');

    rerender({ source: undefined });
    expect(result.current[0]).toBe('first');
  });
});
