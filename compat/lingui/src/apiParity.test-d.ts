import { describe, expectTypeOf, it } from 'bun:test';
import type * as upstreamCore from '@lingui/core';
import type * as upstreamReact from '@lingui/react';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
  IncompatibleParameters,
} from '@utils/compat-api-parity';
import type * as compat from './index';

describe('@intlayer/lingui type parity', () => {
  it('types every @lingui/core export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstreamCore>
      >
    >().toBeNever();
  });

  it('preserves all macro and server signatures', () => {
    expectTypeOf<typeof import('./runtime-macro')>().toExtend<
      typeof import('@lingui/core/runtime-macro')
    >();
    expectTypeOf<typeof import('./core-macro')>().toExtend<
      typeof import('@lingui/core/macro')
    >();
    expectTypeOf<typeof import('./react-macro')>().toExtend<
      typeof import('@lingui/react/macro')
    >();
    expectTypeOf<typeof import('./server')>().toExtend<
      typeof import('@lingui/react/server')
    >();
    expectTypeOf<typeof import('./index-rsc')>().toExtend<
      Pick<typeof upstreamReact, 'Trans' | 'useLingui'>
    >();
    expectTypeOf<ReturnType<typeof compat.setupI18n>>().toExtend<compat.I18n>();
    expectTypeOf<compat.formats.DateTimeFormatSize>().toEqualTypeOf<upstreamCore.formats.DateTimeFormatSize>();
  });

  it('types the formats helpers compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat.formats, typeof upstreamCore.formats>
      >
    >().toBeNever();
  });

  it('types every @lingui/react export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstreamReact>
      >
    >().toBeNever();
  });

  it('accepts every upstream call on I18n instance methods', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleParameters<
          import('./I18nClass').I18nClass,
          upstreamCore.I18n
        >
      >
    >().toBeNever();
  });
});
