import {
  type AddFunnelBody,
  type FunnelAPI,
  funnelInputSchema,
} from '@intlayer/backend-contract/analytics';
import {
  type ImportReport,
  type JsonObject,
  saveItems,
} from '#components/DataTransfer/importItems';

/** Fields of a funnel kept in a file. */
export const toPortableFunnel = ({
  name,
  steps,
}: FunnelAPI): AddFunnelBody => ({
  name,
  steps,
});

/** Reads a funnel of a file, with the rules of the backend. */
export const parseFunnel = (entry: JsonObject): AddFunnelBody | undefined =>
  funnelInputSchema.safeParse(entry).data;

type FunnelWriter = {
  addFunnel: (funnel: AddFunnelBody) => Promise<unknown>;
  updateFunnel: (funnelId: string, funnel: AddFunnelBody) => Promise<unknown>;
};

/**
 * Adds the funnels of a file, or updates those with the same name.
 *
 * @param funnels - Funnels of the file.
 * @param storedFunnels - Every funnel of the project.
 */
export const importFunnels = (
  funnels: AddFunnelBody[],
  storedFunnels: FunnelAPI[],
  { addFunnel, updateFunnel }: FunnelWriter
): Promise<ImportReport> => {
  const funnelIds = new Map(storedFunnels.map(({ name, id }) => [name, id]));

  return saveItems(
    funnels,
    ({ name }) => name,
    (funnel) => {
      const funnelId = funnelIds.get(funnel.name);

      return funnelId ? updateFunnel(funnelId, funnel) : addFunnel(funnel);
    }
  );
};
