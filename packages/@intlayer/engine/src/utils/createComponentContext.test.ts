import { describe, expect, it } from 'bun:test';
import {
  createComponentContext,
  MAX_COMPONENT_SOURCE_LENGTH,
} from './createComponentContext';

describe('createComponentContext', () => {
  it('strips CSS classes and redacts secrets', () => {
    const result = createComponentContext(
      'src/Pay.tsx',
      `const key = "sk_live_${'a1B2'.repeat(6)}";\n<p className="flex p-4">Pay</p>;\n`
    );

    expect(result).toEqual({
      componentContext: {
        filePath: 'src/Pay.tsx',
        sourceCode: 'const key = "[REDACTED]";\n<p>Pay</p>;\n',
      },
      secretCount: 1,
    });
  });

  it('truncates large sources', () => {
    const sourceCode = createComponentContext(
      'src/Large.tsx',
      'a'.repeat(MAX_COMPONENT_SOURCE_LENGTH + 500)
    )?.componentContext.sourceCode;

    expect(sourceCode?.endsWith('truncated */')).toBe(true);
    expect(sourceCode?.length).toBeLessThan(MAX_COMPONENT_SOURCE_LENGTH + 50);
  });

  it('ignores empty files', () => {
    expect(createComponentContext('src/Empty.tsx', ' \n')).toBeUndefined();
  });
});
