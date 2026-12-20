import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { act, renderHook } from '@testing-library/react';
import { useFrameConnectionStatus } from './useFrameConnectionStatus';

const editorEnabledState = vi.hoisted(() => ({ enabled: false }));

vi.mock('./EditorEnabledContext', () => ({
  useEditorEnabled: () => ({ enabled: editorEnabledState.enabled }),
}));

const TIMEOUT_MS = 1_000;

const renderStatus = () =>
  renderHook(() => useFrameConnectionStatus(TIMEOUT_MS));

beforeEach(() => {
  vi.useFakeTimers();
  editorEnabledState.enabled = false;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useFrameConnectionStatus', () => {
  it('does not fail before the frame loads', () => {
    const { result } = renderStatus();

    act(() => vi.advanceTimersByTime(TIMEOUT_MS * 2));

    expect(result.current.isConnectionFailed).toBe(false);
  });

  it('fails when the loaded frame never connects', () => {
    const { result } = renderStatus();

    act(() => result.current.handleFrameLoad());
    act(() => vi.advanceTimersByTime(TIMEOUT_MS - 1));

    expect(result.current.isConnectionFailed).toBe(false);

    act(() => vi.advanceTimersByTime(1));

    expect(result.current.isConnectionFailed).toBe(true);
  });

  it('does not fail when the client connects in time', () => {
    const { result, rerender } = renderStatus();

    act(() => result.current.handleFrameLoad());

    editorEnabledState.enabled = true;
    rerender();

    act(() => vi.advanceTimersByTime(TIMEOUT_MS * 2));

    expect(result.current.isConnectionFailed).toBe(false);
  });

  it('hides the failure once dismissed or reloaded', () => {
    const { result } = renderStatus();

    act(() => result.current.handleFrameLoad());
    act(() => vi.advanceTimersByTime(TIMEOUT_MS));
    act(() => result.current.dismiss());

    expect(result.current.isConnectionFailed).toBe(false);

    act(() => result.current.handleFrameLoad());

    expect(result.current.isConnectionFailed).toBe(false);
  });
});
