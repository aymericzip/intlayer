import { createDB } from '@intlayer/db';

/**
 * Intlayer Database client. Remix reads it on the server only: in Bun, `db`
 * does every operation with the project access key (`auth.clientId` +
 * `INTLAYER_CLIENT_SECRET`), and the browser receives the rendered HTML.
 * Typed by the `DBClient` generated from `intlayer.config.ts`.
 */
export const db = createDB();
