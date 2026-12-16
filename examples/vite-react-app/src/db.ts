import { createDB } from '@intlayer/db';

/**
 * Intlayer Database client, imported as is on the server and in the browser.
 *
 * The `browser` export condition picks the implementation: in the Vite client
 * bundle, `db` reads `publicRead` tables with the public token and its writes
 * raise `SERVER_ONLY`; in Node or Bun (`db/seed.ts`), it does every operation
 * with the project access key (`editor.clientId` + `INTLAYER_CLIENT_SECRET`).
 * Both are typed by the same `DBClient`, generated from `intlayer.config.ts`.
 */
export const db = createDB();
