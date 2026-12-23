import type { MotionValue } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ArticleEditor } from './ArticleEditor';
import { ChangeReview } from './ChangeReview';
import { ChatPanel } from './ChatPanel';
import {
  type CheckoutEdits,
  type CheckoutProgress,
  type FieldKey,
  MISSING_CELL_COUNT,
  removeFieldEdits,
  type SampleLocale,
  toCellKey,
} from './checkoutContent';
import { ContentList } from './ContentList';
import { ContentPanel } from './ContentPanel';
import { PagePreview } from './PagePreview';
import { StudioFrame, type StudioPage, StudioView } from './StudioFrame';
import { TranslationGrid } from './TranslationGrid';
import { useStoryOverrides } from './useStoryOverrides';

type CheckoutView = 'list' | 'page' | 'grid' | 'article';
type CheckoutPanel = 'content' | 'chat' | 'none';

/** Page of the navigation each view belongs to. */
const VIEW_PAGES: Record<CheckoutView, StudioPage> = {
  list: 'content',
  page: 'editor',
  grid: 'translate',
  article: 'content',
};

/** What Studio shows at one point of a story. */
export type CheckoutScene = {
  view: CheckoutView;
  panel: CheckoutPanel;
  progress: CheckoutProgress;
  /** Field selected on the page and in the content panel. */
  selectedField?: FieldKey;
  /** Whether the pointer of the story shows the selected field. */
  isPointing?: boolean;
  /** Entry of the content list under the pointer. */
  activeEntry?: string;
  /** Cell of the translation grid being typed in. */
  editedCell?: { fieldKey: FieldKey; locale: SampleLocale };
  articleSource: string;
  /** Characters of the chat request typed so far. */
  requestLength: number;
  isRequestSent: boolean;
  isReviewOpened: boolean;
  isApproved: boolean;
  isPublished?: boolean;
};

type CheckoutOverrides = Pick<
  CheckoutScene,
  | 'view'
  | 'panel'
  | 'selectedField'
  | 'articleSource'
  | 'isRequestSent'
  | 'isReviewOpened'
  | 'isApproved'
  | 'isPublished'
> & { filledCount: number; edits: CheckoutEdits };

type CheckoutStudioProps = {
  scene: CheckoutScene;
  position: MotionValue<number>;
};

/**
 * Studio with the content of the sample shop. It plays the scene of the story,
 * and every control works for the visitor who tries it.
 */
export const CheckoutStudio: FC<CheckoutStudioProps> = ({
  scene,
  position,
}) => {
  const { chatRequest } = useIntlayer('studio-story-ui');
  const [overrides, override] = useStoryOverrides<CheckoutOverrides>(position);
  const { view, panel, selectedField, articleSource, ...state } = {
    ...scene,
    ...overrides,
  };
  const { isRequestSent, isReviewOpened, isApproved, isPublished } = state;

  const progress: CheckoutProgress = {
    ...scene.progress,
    filledCount: overrides.filledCount ?? scene.progress.filledCount,
    isSubmitRenamed:
      scene.progress.isSubmitRenamed || overrides.isApproved === true,
    edits: { ...scene.progress.edits, ...overrides.edits },
  };
  const { previewLocale } = progress;

  const changeCell = (fieldKey: FieldKey, locale: SampleLocale, text: string) =>
    override({
      edits: { ...overrides.edits, [toCellKey(fieldKey, locale)]: text },
      isPublished: false,
    });
  const openView = (nextView: CheckoutView) =>
    override({ view: nextView, panel: 'none' });
  const closePanel = () => override({ panel: 'none' });
  const selectField = (fieldKey: FieldKey) =>
    override({
      view: 'page',
      panel: 'content',
      selectedField: fieldKey,
      isPublished: false,
    });

  const renderPanel = () => {
    if (panel === 'chat') {
      return (
        <ChatPanel
          typedLength={
            overrides.panel === 'chat'
              ? chatRequest.value.length
              : scene.requestLength
          }
          isSent={isRequestSent}
          isApproved={isApproved}
          onSend={() => override({ isRequestSent: true, isReviewOpened: true })}
          onClose={closePanel}
        />
      );
    }
    return panel === 'content' ? (
      <ContentPanel
        progress={progress}
        selectedField={selectedField}
        onSelectField={selectField}
        onChangeField={(fieldKey, text) =>
          changeCell(fieldKey, previewLocale, text)
        }
        onPublish={() => override({ isPublished: true, panel: 'none' })}
        onClose={closePanel}
      />
    ) : undefined;
  };

  return (
    <StudioFrame
      activePage={VIEW_PAGES[view]}
      onNavigate={{
        content: () => openView('list'),
        editor: () => openView('page'),
        translate: () => openView('grid'),
      }}
      onToggleChat={() =>
        override({ panel: panel === 'chat' ? 'none' : 'chat' })
      }
      panel={renderPanel()}
      dialog={
        <ChangeReview
          isOpen={isReviewOpened && !isApproved}
          onApprove={() =>
            override({
              isApproved: true,
              edits: removeFieldEdits(overrides.edits, 'payment.submit'),
            })
          }
          onDecline={() =>
            override({ isRequestSent: false, isReviewOpened: false })
          }
        />
      }
    >
      <StudioView isVisible={view === 'list'}>
        <ContentList
          activeKey={scene.activeEntry}
          onOpen={{
            checkout: () => openView('grid'),
            'oak-chair-care': () => openView('article'),
          }}
        />
      </StudioView>
      <StudioView isVisible={view === 'page'}>
        <PagePreview
          progress={progress}
          selectedField={selectedField}
          onSelectField={selectField}
          isPointing={
            scene.isPointing === true && overrides.selectedField === undefined
          }
          isPublished={isPublished}
        />
      </StudioView>
      <StudioView isVisible={view === 'grid'}>
        <TranslationGrid
          progress={progress}
          editedCell={scene.editedCell}
          onChangeCell={changeCell}
          onFill={() => override({ filledCount: MISSING_CELL_COUNT })}
        />
      </StudioView>
      <StudioView isVisible={view === 'article'}>
        <ArticleEditor
          source={articleSource}
          onChange={(source) => override({ articleSource: source })}
        />
      </StudioView>
    </StudioFrame>
  );
};
