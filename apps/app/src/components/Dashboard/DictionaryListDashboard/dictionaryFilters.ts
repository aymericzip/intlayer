import type {
  DictionaryFilterType,
  DictionaryListKind,
} from './dictionaryFilterType';

/** Where a dictionary lives: in the CMS, or in the code. */
export type DictionaryFilterLocation = 'remote' | 'local';

/** Filters of a dictionary list, as stored in the URL. */
export type DictionaryFilterParams = {
  /** `none`, `remote`, `local` or `both`. */
  location: string;
  /** Tag keys, separated by commas. */
  tags: string;
  /** Dictionary kinds, separated by commas. */
  type: string;
};

/** Filter values selected in a dictionary list. */
export type DictionaryFilterSelection = {
  locations: DictionaryFilterLocation[];
  tags: string[];
  types: DictionaryFilterType[];
};

type DictionaryFilterScope = {
  /** List of one tag: its tag filter is hidden. */
  fixedTag?: string;
  /** List of one kind: the plain one hides the kind filter. */
  kind?: DictionaryListKind;
};

/** Filter params without any filter applied. */
export const EMPTY_DICTIONARY_FILTER_PARAMS: DictionaryFilterParams = {
  location: 'none',
  tags: '',
  type: '',
};

const splitValues = (values: string | undefined): string[] =>
  values ? values.split(',') : [];

/**
 * Reads the filter values selected in the URL, without the filters hidden in
 * the list.
 */
export const parseDictionaryFilters = (
  params: DictionaryFilterParams,
  { fixedTag, kind }: DictionaryFilterScope = {}
): DictionaryFilterSelection => ({
  locations: (['remote', 'local'] as const).filter(
    (location) => params.location === 'both' || params.location === location
  ),
  tags: fixedTag ? [] : splitValues(params.tags),
  types:
    kind === 'dictionary'
      ? []
      : (splitValues(params.type) as DictionaryFilterType[]),
});

/** URL value of the selected locations. */
export const serializeLocations = (
  locations: DictionaryFilterLocation[]
): string => (locations.length === 2 ? 'both' : (locations[0] ?? 'none'));

/** Number of filter values selected, shown on the filter button. */
export const countDictionaryFilters = ({
  locations,
  tags,
  types,
}: DictionaryFilterSelection): number =>
  locations.length + tags.length + types.length;
