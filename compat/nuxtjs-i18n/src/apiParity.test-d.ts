import type * as upstream from '@nuxtjs/i18n';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
} from '@utils/compat-api-parity';
import { describe, expectTypeOf, it } from 'vitest';
import type * as compat from './index';

describe('nuxtjs-i18n compat type parity', () => {
  it('types every @nuxtjs/i18n export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstream>
      >
    >().toBeNever();
  });
});
