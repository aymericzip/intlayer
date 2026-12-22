import { describe, expect, it } from 'bun:test';
import { removeCoveredDirectories } from './removeCoveredDirectories';

describe('removeCoveredDirectories', () => {
  it('leaves out the directories below another one', () => {
    expect(
      removeCoveredDirectories(
        ['/app/src', '/app', '/app/src/i18n', '/app', '/application'],
        []
      )
    ).toEqual(['/app', '/application']);
  });

  it('keeps a directory its parent ignores', () => {
    expect(
      removeCoveredDirectories(
        ['/app', '/app/node_modules/design-system'],
        ['**/node_modules/**']
      )
    ).toEqual(['/app', '/app/node_modules/design-system']);
  });
});
