import { RenderMode, type ServerRoute } from '@angular/ssr';

/** Every locale route is pre-rendered, for crawlers and AI agents. */
export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Prerender },
];
