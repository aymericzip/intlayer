import { describe, expectTypeOf, it } from 'bun:test';
import type * as upstream from '@ngx-translate/core';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
} from '@utils/compat-api-parity';
import type * as compat from './index';

describe('ngx-translate compat type parity', () => {
  it('types every @ngx-translate/core export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstream>
      >
    >().toBeNever();
  });
});
