import { editor } from '@intlayer/config/built';

const TREE_SHAKE_EDITOR = process.env.INTLAYER_EDITOR_ENABLED === 'false';

/**
 * Whether the page runs inside the editor / CMS frame with the editor enabled.
 *
 * Lives here rather than in `@intlayer/editor`, which is optional: the
 * framework packages read it statically, and only load `@intlayer/editor`
 * (dynamic import) when it is `true`.
 */
export const isEnabled =
  !TREE_SHAKE_EDITOR && // Allow purging a build time using bundler + env var
  editor?.enabled && // Editor enabled in config
  typeof window !== 'undefined' && // Client side
  window.self !== window.top; // Is in iframe
