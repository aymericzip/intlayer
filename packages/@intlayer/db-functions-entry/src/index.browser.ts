import type { DatabaseFunctionsModule } from './index';

/** The functions run on the server only: none in a client bundle. */
export const getDatabaseFunctions = (): DatabaseFunctionsModule => ({});
