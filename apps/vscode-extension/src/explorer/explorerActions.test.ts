import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXPLORER_ACTION_GROUPS } from './explorerActions';

const { contributes }: { contributes: { commands: { command: string }[] } } =
  JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8'));
const actionCommands = EXPLORER_ACTION_GROUPS.flatMap(({ actions }) =>
  actions.map(({ command }) => command)
);
const declaredCommands = contributes.commands.map(({ command }) => command);

describe('EXPLORER_ACTION_GROUPS', () => {
  it('only lists declared commands, once each', () => {
    expect(
      actionCommands.filter((command) => !declaredCommands.includes(command))
    ).toEqual([]);
    expect(new Set(actionCommands).size).toBe(actionCommands.length);
  });

  it('lists every setup command', () => {
    expect(actionCommands).toEqual(
      expect.arrayContaining(
        declaredCommands.filter((command) =>
          command.startsWith('intlayer.init')
        )
      )
    );
  });
});
