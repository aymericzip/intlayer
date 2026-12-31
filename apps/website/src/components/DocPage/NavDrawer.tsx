import { Button } from '@intlayer/design-system/button';
import { ClickOutsideDiv } from '@intlayer/design-system/click-outside-div';
import { Container } from '@intlayer/design-system/container';
import {
  useAreTransitionsReady,
  useDevice,
  usePersistedStore,
} from '@intlayer/design-system/hooks';
import { ArrowLeftToLine } from '@intlayer/design-system/icons';
import { KeyboardShortcut } from '@intlayer/design-system/keyboard-shortcut';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { cn, playSound } from '@intlayer/design-system/utils';
import { getHTMLTextDir } from 'intlayer';
import { type FC, type ReactNode, useEffect } from 'react';
import { useLocale } from 'react-intlayer';
import { SearchTrigger } from '~/components/DocPage/Search/SearchTrigger';
import { FrameworkFilter } from './FrameworkFilter';

export type NavDrawerProps = {
  /** Identifier prefix used for popover keys, IDs and aria attributes (e.g. 'doc-nav' or 'blog-nav') */
  identifier: string;
  collapseLabel: string;
  selectedFramework: string[] | null;
  onSelectFramework: (ids: string[] | null) => void;
  defaultIsHidden?: boolean | undefined;
  storageKey?: string;
  checkFocusParam?: boolean;
  children: ReactNode;
};

export const NavDrawer: FC<NavDrawerProps> = ({
  identifier,
  collapseLabel,
  selectedFramework,
  onSelectFramework,
  defaultIsHidden,
  storageKey,
  checkFocusParam = true,
  children,
}) => {
  const { isMobile } = useDevice();
  const { locale } = useLocale();
  // The arrow points toward the edge the panel slides to
  const toggleShortcut =
    getHTMLTextDir(locale) === 'rtl' ? 'Alt + ArrowRight' : 'Alt + ArrowLeft';
  const storeKey = storageKey ?? `${identifier}-is-hidden`;
  const [isHidden, setIsHidden] = usePersistedStore<boolean | undefined>(
    storeKey,
    defaultIsHidden
  );
  const areTransitionsReady = useAreTransitionsReady();

  useEffect(() => {
    if (checkFocusParam && typeof window !== 'undefined') {
      const isFocus =
        new URLSearchParams(window.location.search).get('focus') === 'true';
      if (isFocus) {
        setIsHidden(true);
      }
    }
  }, [checkFocusParam, setIsHidden]);

  const togglePanel = (nextIsHidden: boolean) => {
    setIsHidden(nextIsHidden);
    playSound(nextIsHidden ? 'close' : 'open');
  };

  const contentId = `${identifier}-content`;
  const expandIdentifier = `${identifier}-expand`;
  const collapseIdentifier = `${identifier}-collapse`;

  return (
    <>
      {isHidden !== false && (
        <div
          className={cn(
            'fixed inset-s-2 top-20 z-30 flex flex-col gap-1 md:inset-s-4',
            // Undecided: the panel is open on desktop, so this belongs to mobile only.
            isHidden === undefined && 'md:hidden'
          )}
        >
          <SearchTrigger isMini />
          <PopoverStatic identifier={expandIdentifier}>
            <Button
              Icon={ArrowLeftToLine}
              size="icon-md"
              variant="hoverable"
              color="text"
              label={collapseLabel}
              aria-expanded={false}
              aria-controls={contentId}
              className="rotate-180"
              onClick={() => togglePanel(false)}
            />
            <PopoverStatic.Detail
              identifier={expandIdentifier}
              className="p-1.5"
            >
              <KeyboardShortcut
                shortcut={toggleShortcut}
                onTriggered={() => togglePanel(false)}
                disabled={isHidden === undefined}
                size="sm"
              />
            </PopoverStatic.Detail>
          </PopoverStatic>
        </div>
      )}
      <ClickOutsideDiv
        className={cn(
          'relative inset-s-0 top-0 z-40 flex h-full justify-end max-md:fixed',
          'max-md:transition-transform max-md:duration-300 max-md:ease-in-out',
          // The drawer and section states persisted in localStorage are only
          // applied after hydration: switch to them without animating.
          !areTransitionsReady && 'transition-none! **:transition-none!',
          isHidden === false
            ? 'max-md:translate-x-0'
            : 'max-md:pointer-events-none max-md:-translate-x-full max-md:rtl:translate-x-full'
        )}
        onClickOutSide={() => {
          if (isMobile && isHidden === false) {
            togglePanel(true);
          }
        }}
      >
        <Container
          className={cn(
            isHidden === undefined
              ? 'max-md:top-25 md:h-full'
              : isHidden
                ? 'top-25'
                : 'h-full',
            'sticky top-15 rounded-ee-2xl'
          )}
          roundedSize="none"
          transparency="xs"
        >
          <div className="relative h-full max-w-80">
            {/* The content keeps a fixed width and only the clipping wrapper is
                animated, so nothing re-lays-out during the transition. */}
            <div
              id={contentId}
              className={cn(
                'h-full overflow-hidden transition-[width] duration-500 ease-in-out',
                isHidden === undefined
                  ? 'max-md:invisible max-md:w-0 md:visible md:w-80'
                  : isHidden
                    ? 'w-0'
                    : 'w-80'
              )}
              aria-hidden={Boolean(isHidden)}
              inert={isHidden ? true : undefined}
            >
              <div className="relative h-full w-80 overflow-hidden max-md:mt-17">
                <Container
                  transparency="xs"
                  className="z-10 m-auto pt-1 lg:pt-4"
                  roundedSize="none"
                >
                  <div className="relative m-auto flex w-full flex-row items-center justify-center gap-2 px-2">
                    <FrameworkFilter
                      selected={selectedFramework}
                      onSelect={onSelectFramework}
                    />
                    <SearchTrigger isShortcutDisabled={Boolean(isHidden)} />
                    <PopoverStatic identifier={collapseIdentifier}>
                      <Button
                        Icon={ArrowLeftToLine}
                        size="icon-md"
                        variant="hoverable"
                        color="text"
                        label={collapseLabel}
                        aria-expanded={!isHidden}
                        aria-controls={contentId}
                        onClick={() => togglePanel(true)}
                      />
                      <PopoverStatic.Detail
                        identifier={collapseIdentifier}
                        className="p-1.5"
                      >
                        <KeyboardShortcut
                          shortcut={toggleShortcut}
                          onTriggered={() => togglePanel(true)}
                          disabled={Boolean(isHidden)}
                          size="sm"
                        />
                      </PopoverStatic.Detail>
                    </PopoverStatic>
                    <div className="absolute inset-s-0 bottom-0 h-8 w-full translate-y-full bg-linear-to-b from-card/90 backdrop-blur" />
                  </div>
                </Container>

                {children}
              </div>
            </div>
          </div>
        </Container>
      </ClickOutsideDiv>
    </>
  );
};
