import { afterEach, describe, expect, it, vi } from 'bun:test';
import { EDITOR_NEXT_STEPS_MESSAGE, initEditor } from './initEditor';

const setupVisualEditorMock = vi.hoisted(() => vi.fn(async () => undefined));
const logInfoMock = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/engine/cli', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/cli')>()),
  setupVisualEditor: setupVisualEditorMock,
}));

vi.mock('./loadPrompts', () => ({
  loadPrompts: async () => ({ log: { info: logInfoMock } }),
}));

vi.mock('./init', () => ({
  resolveProjectRoot: (projectRoot?: string) => projectRoot ?? 'cwd',
}));

describe('initEditor', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('sets up the visual editor at the given version', async () => {
    await initEditor('app', { intlayerVersion: '9.12.0' });

    expect(setupVisualEditorMock).toHaveBeenCalledWith('app', '9.12.0');
  });

  it('prints the next steps', async () => {
    await initEditor('app');

    expect(logInfoMock).toHaveBeenCalledWith(EDITOR_NEXT_STEPS_MESSAGE);
  });
});
