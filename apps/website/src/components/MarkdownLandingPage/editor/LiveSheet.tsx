import '@intlayer/design-system/markdown-editor.css';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useHasBecomeVisible } from '@intlayer/design-system/hooks';
import {
  Code,
  Image,
  Puzzle,
  RotateCcw,
  Table,
} from '@intlayer/design-system/icons';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import {
  type CSSProperties,
  type FC,
  lazy,
  Suspense,
  useDeferredValue,
  useId,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { MarkdownRenderer } from 'react-intlayer/markdown';
import { ProductSection } from '~/components/ProductLanding/layout';
import { Reveal } from '~/components/ProductLanding/motion';
import { EditorSkeleton } from '../MarkdownSkeletons';
import { insertBlock } from './insertBlock';
import { RenderBoundary } from './RenderBoundary';
import { fromRichSource, toRichSource } from './richSource';
import { SHEET_COMPONENTS } from './sheetComponents';
import { SheetDivider } from './SheetDivider';
import { SOURCE_SHARE } from './sheetSplit';

/** Tiptap is heavy: it loads as the sheet comes near, never with the page. */
const MarkdownEditor = lazy(() =>
  import('@intlayer/design-system/markdown-editor').then((module) => ({
    default: module.MarkdownEditor,
  }))
);

/** How the source is edited. */
type SourceMode = 'rich' | 'plain';

/** Phones have room for one side: the source in a mode, or the result. */
type PhoneView = SourceMode | 'result';

const BLOCKS = [
  { key: 'table', Icon: Table },
  { key: 'code', Icon: Code },
  { key: 'image', Icon: Image },
  { key: 'component', Icon: Puzzle },
] as const;

/** Shared by the field and the hidden copy that gives it its height. */
const SOURCE_TEXT =
  'col-start-1 row-start-1 w-full min-w-0 px-5 py-6 font-mono text-base leading-7 break-words whitespace-pre-wrap [unicode-bidi:plaintext] md:px-8 md:py-10 md:text-sm md:leading-7';

type RenderedSheetProps = { source: string };

const RenderedSheet: FC<RenderedSheetProps> = ({ source }) => (
  <RenderBoundary source={source}>
    <MarkdownRenderer components={SHEET_COMPONENTS} forceBlock tagfilter>
      {source}
    </MarkdownRenderer>
  </RenderBoundary>
);

/** Markdown page the visitor edits beside its rendering. */
export const LiveSheet: FC = () => {
  const content = useIntlayer('markdown-landing-editor');
  const initialPage = content.page.value;

  // `null` until the visitor edits, so the page follows the language
  const [editedPage, setEditedPage] = useState<string | null>(null);
  const [sourceShare, setSourceShare] = useState<number>(SOURCE_SHARE.initial);
  const [sourceMode, setSourceMode] = useState<SourceMode>('rich');
  const [isResultVisible, setIsResultVisible] = useState(false);
  // The rich editor only reads its first value: a new key replaces its text
  const [editorRevision, setEditorRevision] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<number | null>(null);
  const sourceId = useId();
  const { elementRef: sourceRef, hasBecomeVisible: isEditorNeeded } =
    useHasBecomeVisible<HTMLDivElement>();

  const page = editedPage ?? initialPage;
  // Typing stays immediate, the rendering follows
  const renderedPage = useDeferredValue(page);

  const sourceModes: SwitchSelectorChoices<SourceMode> = [
    { content: content.richText, value: 'rich' },
    { content: content.plainText, value: 'plain' },
  ];
  const phoneViews: SwitchSelectorChoices<PhoneView> = [
    ...sourceModes,
    { content: content.result, value: 'result' },
  ];

  const changePhoneView = (view: PhoneView) => {
    setIsResultVisible(view === 'result');
    if (view !== 'result') setSourceMode(view);
  };

  const handleInsert = (block: string) => {
    const inserted = insertBlock(page, block, caretRef.current);

    setEditedPage(inserted.source);
    setIsResultVisible(true);
    setEditorRevision((revision) => revision + 1);
    caretRef.current = inserted.end;

    requestAnimationFrame(() => {
      const field = fieldRef.current;
      // Hidden on phones, where the result is shown instead
      if (!field || field.offsetParent === null) return;
      field.focus({ preventScroll: true });
      field.setSelectionRange(inserted.start, inserted.end);
    });
  };

  const handleReset = () => {
    setEditedPage(null);
    setEditorRevision((revision) => revision + 1);
    caretRef.current = null;
  };

  return (
    <ProductSection className="py-16 md:py-28">
      <Reveal className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
        <h2 className="text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
          {content.title}
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-balance text-muted-foreground">
          {content.description}
        </p>
      </Reveal>

      <Container
        id="write"
        roundedSize="xl"
        border
        className="scroll-mt-24 overflow-clip border-text/10 bg-background shadow-lg"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-text/10 p-3 md:px-5">
          <span className="text-sm text-muted-foreground max-md:sr-only md:me-2 md:ps-3">
            {content.insert}
          </span>
          {BLOCKS.map(({ key, Icon }) => (
            <Button
              key={key}
              type="button"
              variant="outline"
              color="text"
              size="sm"
              roundedSize="full"
              Icon={Icon}
              label={`${content.insert.value}: ${content.blocks[key].label.value}`}
              onClick={() => handleInsert(content.blocks[key].markdown.value)}
            >
              {content.blocks[key].label}
            </Button>
          ))}
          <div className="flex items-center gap-2 max-md:w-full max-md:justify-between md:ms-auto">
            <SwitchSelector
              choices={phoneViews}
              value={isResultVisible ? 'result' : sourceMode}
              onChange={changePhoneView}
              size="sm"
              color="text"
              className="md:hidden"
              aria-label={content.viewLabel.value}
            />
            <SwitchSelector
              choices={sourceModes}
              value={sourceMode}
              onChange={setSourceMode}
              size="sm"
              color="text"
              className="max-md:hidden"
              aria-label={content.sourceLabel.value}
            />
            <Button
              type="button"
              variant="hoverable"
              color="text"
              size="sm"
              roundedSize="full"
              Icon={RotateCcw}
              label={content.reset.value}
              disabled={editedPage === null}
              onClick={handleReset}
            >
              {content.reset}
            </Button>
          </div>
        </div>

        <div
          ref={sheetRef}
          style={{ '--source-share': `${sourceShare}%` } as CSSProperties}
          className="min-h-120 md:grid md:min-h-160 md:grid-cols-[minmax(0,var(--source-share))_1px_minmax(0,1fr)]"
        >
          {/* The page scrolls, never the field: it is as tall as its text */}
          <div
            ref={sourceRef}
            id={sourceId}
            className={cn(
              'grid min-w-0 bg-card/40',
              isResultVisible && 'max-md:hidden'
            )}
          >
            {sourceMode === 'plain' ? (
              <>
                <div
                  dir="auto"
                  aria-hidden
                  className={cn(SOURCE_TEXT, 'invisible')}
                >
                  {`${page}\n`}
                </div>
                <textarea
                  ref={fieldRef}
                  dir="auto"
                  value={page}
                  spellCheck={false}
                  aria-label={content.sourceLabel.value}
                  onChange={(event) => setEditedPage(event.target.value)}
                  onSelect={(event) => {
                    caretRef.current = event.currentTarget.selectionEnd;
                  }}
                  className={cn(
                    SOURCE_TEXT,
                    'resize-none overflow-hidden bg-transparent text-foreground outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-text/30'
                  )}
                />
              </>
            ) : !isEditorNeeded ? (
              <EditorSkeleton />
            ) : (
              <Suspense fallback={<EditorSkeleton />}>
                <MarkdownEditor
                  key={`${editorRevision}-${editedPage === null ? initialPage : ''}`}
                  defaultValue={toRichSource(page)}
                  onChange={(richSource) =>
                    setEditedPage(fromRichSource(richSource))
                  }
                  aria-label={content.sourceLabel.value}
                  enableAI={false}
                  enableAssetLibrary={false}
                  className="min-h-full px-2 py-6 md:px-4 md:py-10"
                />
              </Suspense>
            )}
          </div>

          <SheetDivider
            sheetRef={sheetRef}
            controls={sourceId}
            label={content.divider.value}
            share={sourceShare}
            onChange={setSourceShare}
          />

          <div
            className={cn(
              'min-w-0 px-5 py-6 md:px-12 md:py-10',
              !isResultVisible && 'max-md:hidden'
            )}
          >
            {renderedPage.trim() === '' ? (
              <p className="text-base text-muted-foreground">{content.empty}</p>
            ) : (
              <RenderedSheet source={renderedPage} />
            )}
          </div>
        </div>
      </Container>
    </ProductSection>
  );
};
