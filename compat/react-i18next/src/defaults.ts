let globalDefaults: unknown = {};

/** Records the options given to `initReactI18next`. */
export const setDefaults = (options: unknown): void => {
  globalDefaults = options;
};

/** Options recorded by {@link setDefaults}. */
export const getDefaults = (): unknown => {
  return globalDefaults;
};
