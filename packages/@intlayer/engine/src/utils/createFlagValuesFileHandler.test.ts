import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { join } from 'node:path';
import {
  createFlagValuesFileHandler,
  FLAG_VALUES_DEBOUNCE_MS,
} from './createFlagValuesFileHandler';

const flagsDir = join('project', '.intlayer', 'flag');

describe('createFlagValuesFileHandler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls back once per write of flags.json', () => {
    const onValuesFileChange = vi.fn();
    const { handleEvents } = createFlagValuesFileHandler(onValuesFileChange);

    handleEvents(null, [
      { type: 'create', path: join(flagsDir, 'flags.json') },
    ]);
    handleEvents(null, [
      { type: 'update', path: join(flagsDir, 'flags.json') },
    ]);
    vi.advanceTimersByTime(FLAG_VALUES_DEBOUNCE_MS);

    expect(onValuesFileChange).toHaveBeenCalledOnce();
  });

  it('ignores deletions, other files and watcher errors', () => {
    const onValuesFileChange = vi.fn();
    const { handleEvents } = createFlagValuesFileHandler(onValuesFileChange);

    handleEvents(null, [
      { type: 'delete', path: join(flagsDir, 'flags.json') },
    ]);
    handleEvents(null, [{ type: 'update', path: join(flagsDir, 'notes.txt') }]);
    handleEvents(new Error('watcher failed'), [
      { type: 'update', path: join(flagsDir, 'flags.json') },
    ]);
    vi.advanceTimersByTime(FLAG_VALUES_DEBOUNCE_MS);

    expect(onValuesFileChange).not.toHaveBeenCalled();
  });

  it('drops a pending call when cancelled', () => {
    const onValuesFileChange = vi.fn();
    const { handleEvents, cancel } =
      createFlagValuesFileHandler(onValuesFileChange);

    handleEvents(null, [
      { type: 'update', path: join(flagsDir, 'flags.json') },
    ]);
    cancel();
    vi.advanceTimersByTime(FLAG_VALUES_DEBOUNCE_MS);

    expect(onValuesFileChange).not.toHaveBeenCalled();
  });
});
