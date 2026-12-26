/**
 * Browser editor client with its settings passed explicitly, for runtimes that
 * serve modules without a bundler (the asset server of Remix 3): built as one
 * file, which never reads `@intlayer/config/built`.
 */
export {
  createEditorClient,
  type EditorClientConfiguration,
  stopEditorClient,
} from './core/createEditorClient';
