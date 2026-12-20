import { describe, expectTypeOf, it } from 'bun:test';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
} from '@utils/compat-api-parity';
import type * as upstream from 'react-intl';
import type * as upstreamServer from 'react-intl/server';
import type * as compat from './index';
import type * as compatServer from './server';

/** `react-intl` exports typed differently from upstream, and why. */
type TypeGaps = never;

describe('react-intl compat type parity', () => {
  it('types every react-intl export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstream, TypeGaps>
      >
    >().toBeNever();
  });

  it('types every react-intl/server export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compatServer, typeof upstreamServer>
      >
    >().toBeNever();
  });

  it('keeps no stale react-intl type gap', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        Exclude<TypeGaps, IncompatibleMembers<typeof compat, typeof upstream>>
      >
    >().toBeNever();
  });
});
