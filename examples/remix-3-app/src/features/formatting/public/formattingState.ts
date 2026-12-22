export const FORMATTING_APIS = [
  'hooks',
  'functions',
  'cachedIntl',
  'useIntl',
  'native',
] as const;

export type FormattingApi = (typeof FORMATTING_APIS)[number];

/** The API shown and the amount every row formats. */
export type FormattingState = {
  api: FormattingApi;
  amount: number;
};

export const DEFAULT_FORMATTING_STATE: FormattingState = {
  api: 'hooks',
  amount: 1234.5,
};

const isFormattingApi = (value: string | null): value is FormattingApi =>
  FORMATTING_APIS.includes(value as FormattingApi);

/** The state as query parameters of the frame URL. */
export const toSearchParams = (state: FormattingState): string =>
  new URLSearchParams({
    api: state.api,
    amount: String(state.amount),
  }).toString();

/** Reads the state back from the frame URL, falling back to the defaults. */
export const parseSearchParams = (
  searchParams: URLSearchParams
): FormattingState => {
  const api = searchParams.get('api');
  const amount = Number(searchParams.get('amount') ?? Number.NaN);

  return {
    api: isFormattingApi(api) ? api : DEFAULT_FORMATTING_STATE.api,
    amount: Number.isFinite(amount) ? amount : DEFAULT_FORMATTING_STATE.amount,
  };
};
