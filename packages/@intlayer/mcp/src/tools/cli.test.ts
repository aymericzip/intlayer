import { describe, expect, it, mock, vi } from 'bun:test';
import * as intlayerCLI from '@intlayer/cli';
import { loadCLITools, toListGitFilesOptions } from './cli';
import type { ToolResult } from './docs';

const listContentDeclarationRows =
  vi.fn<typeof intlayerCLI.listContentDeclarationRows>();

mock.module('@intlayer/cli', () => ({
  ...intlayerCLI,
  listContentDeclarationRows,
}));

/** Calls a CLI tool the way the server does. */
const callTool = async (
  name: string,
  input: Record<string, unknown> = {}
): Promise<ToolResult> => {
  const handlers = new Map<
    string,
    (input: Record<string, unknown>) => Promise<ToolResult>
  >();

  await loadCLITools({
    registerTool: (toolName, _config, handler) => {
      handlers.set(toolName, handler);
    },
  });

  return handlers.get(name)!(input);
};

describe('toListGitFilesOptions', () => {
  it('keeps the compared refs and the enabled modes', () => {
    expect(
      toListGitFilesOptions({
        gitDiff: true,
        gitDiffBase: 'origin/develop',
        gitDiffCurrent: 'feature',
        uncommitted: false,
        untracked: true,
      })
    ).toEqual({
      mode: ['gitDiff', 'untracked'],
      baseRef: 'origin/develop',
      currentRef: 'feature',
    });
  });

  it('filters nothing without git options', () => {
    expect(toListGitFilesOptions(undefined)).toBeUndefined();
  });
});

describe('intlayer-content-list', () => {
  it('returns the listed content declarations', async () => {
    const rows = [{ key: 'home', path: 'src/home.content.ts' }];
    listContentDeclarationRows.mockResolvedValueOnce(rows);

    const { content, isError } = await callTool('intlayer-content-list');

    expect(isError).toBeUndefined();
    expect(JSON.parse(content[0].text)).toEqual(rows);
  });

  it('reports a failed listing as a tool error', async () => {
    listContentDeclarationRows.mockRejectedValueOnce(
      new Error("Cannot find module 'intlayer'")
    );

    expect(await callTool('intlayer-content-list')).toEqual({
      content: [
        {
          type: 'text',
          text: "Content list failed: Cannot find module 'intlayer'",
        },
      ],
      isError: true,
    });
  });
});
