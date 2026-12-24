// Components
export {
  EditorBubble,
  EditorBubbleItem,
  EditorCommand,
  EditorCommandEmpty,
  EditorCommandItem,
  EditorCommandList,
  EditorContent,
  type EditorContentProps,
  type EditorInstance,
  EditorRoot,
  type JSONContent,
  useEditor,
  useToolbarEditor,
} from './components';

// Extensions
export {
  AIHighlight,
  addAIHighlight,
  CharacterCount,
  CodeBlockShiki,
  type CodeBlockShikiOptions,
  Color,
  Command,
  CustomKeymap,
  createSuggestionItems,
  DragHandle,
  HighlightExtension,
  HorizontalRule,
  handleCommandNavigation,
  ImageResizer,
  InputRule,
  MarkdownExtension,
  Placeholder,
  removeAIHighlight,
  renderItems,
  StarterKit,
  type SuggestionItem,
  TaskItem,
  TaskList,
  TextStyle,
  TiptapImage,
  TiptapLink,
  TiptapUnderline,
  UpdatedImage,
  Youtube,
} from './extensions';

// Plugins
export {
  createImageUpload,
  handleImageDrop,
  handleImagePaste,
  type ImageUploadOptions,
  type UploadFn,
  UploadImagesPlugin,
} from './plugins';

// Utils
export { getPrevText, getUrlFromString, isValidUrl } from './utils';

// Store
export { queryStore, rangeStore, useQuery, useRange } from './utils/atoms';
