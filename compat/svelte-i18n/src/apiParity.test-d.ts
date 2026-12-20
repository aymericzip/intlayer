import { describe, expectTypeOf, it } from 'bun:test';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
} from '@utils/compat-api-parity';
import type * as upstream from 'svelte-i18n';
import type * as compat from './index';

describe('svelte-i18n compat type parity', () => {
  it('types every svelte-i18n export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstream>
      >
    >().toBeNever();
  });
});
