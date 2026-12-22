export const GENDERS = ['male', 'female', 'fallback'] as const;
export const POST_STATUSES = [
  'draft',
  'published',
  'scheduled',
  'archived',
] as const;
export const MAX_COUNT = 12;

export type Gender = (typeof GENDERS)[number];
export type PostStatus = (typeof POST_STATUSES)[number];

/** The values every content node is called with. */
export type ContentNodesState = {
  count: number;
  name: string;
  isOnline: boolean;
  gender: Gender;
  status: PostStatus;
};

export const DEFAULT_CONTENT_NODES_STATE: ContentNodesState = {
  count: 1,
  name: 'Alex',
  isOnline: true,
  gender: 'female',
  status: 'published',
};

const isOneOf = <Value extends string>(
  values: readonly Value[],
  value: string | null
): value is Value => values.includes(value as Value);

/** The state as query parameters of the frame URL. */
export const toSearchParams = (state: ContentNodesState): string =>
  new URLSearchParams({
    count: String(state.count),
    name: state.name,
    online: String(state.isOnline),
    gender: state.gender,
    status: state.status,
  }).toString();

/** Reads the state back from the frame URL, falling back to the defaults. */
export const parseSearchParams = (
  searchParams: URLSearchParams
): ContentNodesState => {
  const count = Number(searchParams.get('count'));
  const gender = searchParams.get('gender');
  const status = searchParams.get('status');

  return {
    count:
      Number.isInteger(count) && count >= 0 && count <= MAX_COUNT
        ? count
        : DEFAULT_CONTENT_NODES_STATE.count,
    name: searchParams.get('name') ?? DEFAULT_CONTENT_NODES_STATE.name,
    isOnline: searchParams.get('online') !== 'false',
    gender: isOneOf(GENDERS, gender)
      ? gender
      : DEFAULT_CONTENT_NODES_STATE.gender,
    status: isOneOf(POST_STATUSES, status)
      ? status
      : DEFAULT_CONTENT_NODES_STATE.status,
  };
};
