import { cn } from '@utils/cn';
import {
  AIHighlight,
  CharacterCount,
  CodeBlockShiki,
  Color,
  CustomKeymap,
  DragHandle,
  HighlightExtension,
  HorizontalRule,
  MarkdownExtension,
  Placeholder,
  StarterKit,
  TaskItem,
  TaskList,
  TextStyle,
  TiptapImage,
  TiptapLink,
  TiptapUnderline,
  UpdatedImage,
  UploadImagesPlugin,
  Youtube,
} from './novel';

const aiHighlight = AIHighlight;

const tiptapLink = TiptapLink.configure({
  HTMLAttributes: {
    class: cn(
      'cursor-pointer text-muted-foreground underline underline-offset-[3px] transition-colors hover:text-primary'
    ),
  },
});

const tiptapImage = TiptapImage.extend({
  addProseMirrorPlugins() {
    return [
      UploadImagesPlugin({
        imageClass: cn('rounded-lg border border-stone-200 opacity-40'),
      }),
    ];
  },
}).configure({
  allowBase64: true,
  HTMLAttributes: {
    class: cn('rounded-lg border border-muted'),
  },
});

const updatedImage = UpdatedImage.configure({
  HTMLAttributes: {
    class: cn('rounded-lg border border-muted'),
  },
});

const taskItem = TaskItem.configure({
  nested: true,
});

const horizontalRule = HorizontalRule.configure({
  HTMLAttributes: {
    class: cn('mt-4 mb-6 border-t border-muted-foreground'),
  },
});

const starterKit = StarterKit.configure({
  // Lists and quotes are styled in `markdown-editor.css`.
  // Disabled in favor of the shiki-powered `codeBlock` extension below.
  codeBlock: false,
  code: {
    HTMLAttributes: {
      class: cn('rounded-md bg-muted px-1.5 py-1 font-mono font-medium'),
      spellcheck: 'false',
    },
  },
  horizontalRule: false,
  dropcursor: {
    color: '#DBEAFE',
    width: 4,
  },
  gapcursor: false,
});

/**
 * Code block with syntax highlighting powered by shiki (the same highlighter
 * the rest of the design-system uses in `IDE/CodeBlockShiki` and
 * `MarkDownRender`). Languages are lazy-loaded on demand and the dual
 * `github-light` / `github-dark` themes emit `--shiki-dark` CSS variables that
 * `markdown-editor.css` toggles under `[data-theme="dark"]`.
 */
const codeBlock = CodeBlockShiki.configure({
  defaultLanguage: null,
  defaultTheme: 'github-light',
  themes: {
    light: 'github-light',
    dark: 'github-dark',
  },
  HTMLAttributes: {
    class: cn(
      'rounded-md border bg-muted p-5 font-mono font-medium text-muted-foreground'
    ),
  },
});

const youtube = Youtube.configure({
  HTMLAttributes: {
    class: cn('rounded-lg border border-muted'),
  },
  inline: false,
});

const characterCount = CharacterCount.configure();

const markdownExtension = MarkdownExtension.configure({
  html: true,
  tightLists: true,
  tightListClass: 'tight',
  bulletListMarker: '-',
  linkify: false,
  breaks: false,
  transformPastedText: false,
  transformCopiedText: false,
});

/**
 * Default Tiptap/Novel extensions powering the MarkdownEditor.
 *
 * The slash-command extension is intentionally not included here because it
 * needs a runtime image-upload handler; it is appended by the editor itself.
 */
export const defaultExtensions = [
  starterKit,
  Placeholder,
  tiptapLink,
  tiptapImage,
  updatedImage,
  TaskList,
  taskItem,
  horizontalRule,
  aiHighlight,
  codeBlock,
  youtube,
  characterCount,
  TiptapUnderline,
  markdownExtension,
  HighlightExtension,
  TextStyle,
  Color,
  CustomKeymap,
  DragHandle,
];
