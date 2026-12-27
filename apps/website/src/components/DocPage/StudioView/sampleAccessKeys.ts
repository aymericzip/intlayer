export const EXPIRATIONS = ['1m', '1y', '3y', 'none'] as const;

export type Expiration = (typeof EXPIRATIONS)[number];

const EXPIRATION_MONTHS: Record<Exclude<Expiration, 'none'>, number> = {
  '1m': 1,
  '1y': 12,
  '3y': 36,
};

export type SampleAccessKey = {
  clientId: string;
  name: string;
  expiration: Expiration;
  /** Number of times the secret was replaced. */
  secretVersion: number;
};

/** Day the sample keys are created. */
export const CREATION_DATE = Date.UTC(2027, 0, 15);

export const ACCESS_KEYS: readonly SampleAccessKey[] = [
  {
    clientId: 'client-id-1',
    name: 'production',
    expiration: '1y',
    secretVersion: 1,
  },
];

/** Date a key stops working, `null` when it never does. */
export const getExpirationDate = (expiration: Expiration): Date | null => {
  if (expiration === 'none') return null;

  const date = new Date(CREATION_DATE);
  date.setUTCMonth(date.getUTCMonth() + EXPIRATION_MONTHS[expiration]);
  return date;
};

/** Placeholder secret, different after each refresh. */
export const getSampleSecret = (secretVersion: number): string =>
  `sample-secret-value-v${secretVersion}`;
