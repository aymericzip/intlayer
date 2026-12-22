import { prepareHighlighter } from './components/ui/CodeBlock';
import { router } from './router';

const port = Number(process.env.PORT ?? 4207);

// Every grammar is ready before the first page highlights its snippets
await prepareHighlighter();

/**
 * Bun serves the router. In production, run `bun run build` first (the
 * dictionaries and the stylesheet), then `NODE_ENV=production bun src/server.ts`.
 */
Bun.serve({ port, fetch: (request) => router.fetch(request) });

console.info(`Intlayer showcase on Remix 3: http://localhost:${port}`);
