import { describe, expect, it } from 'bun:test';
import { isContinuousIntegration } from './isContinuousIntegration';

describe('isContinuousIntegration', () => {
  it.each([
    [{ CI: 'true' }, true],
    [{ CI: '1' }, true],
    [{ GITHUB_ACTIONS: 'true' }, true],
    [{ VERCEL: '1' }, true],
    [{ CI: 'false' }, false],
    [{ CI: '0' }, false],
    [{ CI: '' }, false],
    [{}, false],
  ])('reads %j as %p', (environment, expected) => {
    expect(isContinuousIntegration(environment as NodeJS.ProcessEnv)).toBe(
      expected
    );
  });
});
