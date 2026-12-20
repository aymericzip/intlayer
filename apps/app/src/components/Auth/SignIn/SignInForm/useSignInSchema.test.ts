import { describe, expect, it, vi } from 'bun:test';
import { useSignInSchema } from './useSignInSchema';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    requiredErrorEmail: { value: 'Email required' },
    invalidTypeErrorEmail: { value: 'Invalid email' },
    requiredErrorPassword: { value: 'Password required' },
    invalidTypeErrorPassword: { value: 'Invalid password' },
  }),
}));

describe('sign-in validation', () => {
  it.each([{}, { email: '', password: '' }])(
    'rejects missing credentials locally',
    (input) => {
      const result = useSignInSchema().safeParse(input);
      expect(result.error?.issues.map(({ message }) => message)).toEqual([
        'Email required',
        'Password required',
      ]);
    }
  );

  it('distinguishes an invalid address from a missing address', () => {
    const result = useSignInSchema().safeParse({
      email: 'invalid',
      password: 'secret',
    });
    expect(result.error?.issues.map(({ message }) => message)).toEqual([
      'Invalid email',
    ]);
  });

  it('accepts an existing password without imposing registration rules', () => {
    expect(
      useSignInSchema().parse({ email: 'test@example.org', password: 'a' })
        .rememberMe
    ).toBe(false);
  });
});
