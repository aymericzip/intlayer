/**
 * `next-intl/config`: upstream's placeholder for the request config, which
 * its Next.js plugin aliases to the app's `i18n/request.ts`. Unaliased, it
 * throws the same error as upstream.
 */
const getConfig = (): never => {
  throw new Error(
    "Couldn't find next-intl config file. Please follow the instructions at https://next-intl.dev/docs/getting-started/app-router"
  );
};

export default getConfig;
