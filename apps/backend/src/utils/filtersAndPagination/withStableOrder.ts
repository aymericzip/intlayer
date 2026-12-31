type SortOptions = Record<string, 1 | -1>;

/**
 * Ends a sort with the id of the documents. MongoDB orders equal values
 * freely, so a document could be missing from every page, or be on two.
 *
 * @param sortOptions - Sort asked by the client.
 */
export const withStableOrder = (sortOptions: SortOptions): SortOptions =>
  '_id' in sortOptions ? sortOptions : { ...sortOptions, _id: 1 };
