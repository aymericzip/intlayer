import type * as upstream from '@ngx-translate/core';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
} from '@utils/compat-api-parity';
import { describe, expectTypeOf, it } from 'vitest';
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
