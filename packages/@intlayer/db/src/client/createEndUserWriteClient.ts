import {
  createIntlayerAdapter,
  type IntlayerAdapterOptions,
} from '../adapters/createIntlayerAdapter';
import type { DataAdapter } from '../core/adapter';
import type { RecordVariantChain } from '../core/variants';
import { createDatabaseClient } from './createDatabaseClient';
import type { DBClient } from './types';

/** Dependencies of {@link createEndUserWriteClient}. */
export type EndUserWriteClientContext = {
  /** Default variant of a table, from `createDB({ variant })`. */
  getDefaultVariant: (table: string) => RecordVariantChain | undefined;
} & (
  | {
      /** Adapter given to `createDB()`. */
      adapter: DataAdapter;
    }
  | {
      /** Options of the backend adapter, `endUser` access. */
      backend: IntlayerAdapterOptions;
    }
);

/**
 * Write path of the browser client with an end-user token (spec §9.7). Loaded
 * on the first write only, so the bundles of applications without `auth`, or
 * before any write, carry the reads alone. The backend applies the `owner`
 * rule of each table.
 *
 * @param context - Adapter (or backend options) and default variant.
 */
export const createEndUserWriteClient = (
  context: EndUserWriteClientContext
): DBClient =>
  createDatabaseClient({
    adapter:
      'adapter' in context
        ? context.adapter
        : createIntlayerAdapter(context.backend),
    getDefaultVariant: context.getDefaultVariant,
  });
