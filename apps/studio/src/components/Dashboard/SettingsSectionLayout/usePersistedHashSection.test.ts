// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'bun:test';
import { act, renderHook } from '@testing-library/react';
import { usePersistedHashSection } from './usePersistedHashSection';

const SECTION_IDS = ['audience', 'signals', 'funnels'] as const;

describe('usePersistedHashSection', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('defaults to the first section when nothing is stored', () => {
    const { result } = renderHook(() =>
      usePersistedHashSection('sections:default', SECTION_IDS)
    );

    expect(result.current[0]).toBe('audience');
  });

  it('reopens the last section after a navigation', () => {
    const firstVisit = renderHook(() =>
      usePersistedHashSection('sections:navigation', SECTION_IDS)
    );
    act(() => firstVisit.result.current[1]('funnels'));
    expect(window.location.hash).toBe('#funnels');
    firstVisit.unmount();
    window.history.replaceState(null, '', '/');

    const { result } = renderHook(() =>
      usePersistedHashSection('sections:navigation', SECTION_IDS)
    );

    expect(result.current[0]).toBe('funnels');
  });

  it('prefers a valid hash and remembers it', () => {
    localStorage.setItem('sections:hash', JSON.stringify('funnels'));
    window.history.replaceState(null, '', '/#signals');

    const { result } = renderHook(() =>
      usePersistedHashSection('sections:hash', SECTION_IDS)
    );

    expect(result.current[0]).toBe('signals');
    expect(localStorage.getItem('sections:hash')).toBe('"signals"');
  });

  it('ignores a stored section that no longer exists', () => {
    localStorage.setItem('sections:unknown', JSON.stringify('removed'));

    const { result } = renderHook(() =>
      usePersistedHashSection('sections:unknown', SECTION_IDS)
    );

    expect(result.current[0]).toBe('audience');
  });
});
