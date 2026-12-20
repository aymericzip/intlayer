import { describe, expectTypeOf, it } from 'bun:test';
import type {
  ExpectNoIncompatibleMembers,
  IncompatibleMembers,
} from '@utils/compat-api-parity';
import type * as upstream from 'next-i18next';
import type * as upstreamClient from 'next-i18next/client';
import type * as upstreamIcu from 'next-i18next/icu';
import type * as upstreamMf2 from 'next-i18next/mf2';
import type * as upstreamPages from 'next-i18next/pages';
import type * as upstreamServerSideTranslations from 'next-i18next/pages/serverSideTranslations';
import type * as upstreamProxy from 'next-i18next/proxy';
import type * as upstreamServer from 'next-i18next/server';
import type * as compatClient from './client/index';
import type * as compatIcu from './icu/index';
import type * as compat from './index';
import type * as compatMf2 from './mf2/index';
import type * as compatPages from './pages/index';
import type * as compatServerSideTranslations from './pages/serverSideTranslations';
import type * as compatProxy from './proxy/index';
import type * as compatServer from './server/index';

/** `next-i18next/pages` exports typed differently from upstream, and why. */
type PagesTypeGaps =
  /** Typed from the intlayer dictionaries: only declared keys are accepted. */
  'useTranslation';

describe('next-i18next compat type parity', () => {
  it('types every next-i18next export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compat, typeof upstream>
      >
    >().toBeNever();
  });

  it('types every next-i18next/client export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<typeof compatClient, typeof upstreamClient>
      >
    >().toBeNever();
  });

  it('types every next-i18next/icu and /mf2 export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        | IncompatibleMembers<typeof compatIcu, typeof upstreamIcu>
        | IncompatibleMembers<typeof compatMf2, typeof upstreamMf2>
      >
    >().toBeNever();
  });

  it('types every next-i18next/pages export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<
          typeof compatPages,
          typeof upstreamPages,
          PagesTypeGaps
        >
      >
    >().toBeNever();
  });

  it('types every next-i18next/pages/serverSideTranslations export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        IncompatibleMembers<
          typeof compatServerSideTranslations,
          typeof upstreamServerSideTranslations
        >
      >
    >().toBeNever();
  });

  it('types every next-i18next/proxy and /server export compatibly', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        | IncompatibleMembers<typeof compatProxy, typeof upstreamProxy>
        | IncompatibleMembers<typeof compatServer, typeof upstreamServer>
      >
    >().toBeNever();
  });

  it('keeps no stale next-i18next/pages type gap', () => {
    expectTypeOf<
      ExpectNoIncompatibleMembers<
        Exclude<
          PagesTypeGaps,
          IncompatibleMembers<typeof compatPages, typeof upstreamPages>
        >
      >
    >().toBeNever();
  });
});
