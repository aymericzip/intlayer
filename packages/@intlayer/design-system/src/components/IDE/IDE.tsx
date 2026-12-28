'use client';

import { Braces, File } from '@components/Icons';
import { cn } from '@utils/cn';
import {
  type FC,
  type HTMLAttributes,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Container } from '../Container';
import { ScrollFade } from '../ScrollFade';
import { TechLogo, type TechLogoName } from '../TechLogo';
import { WithResizer } from '../WithResizer';
import {
  type Definition,
  getDefinitionPath,
  linkDefinitions,
} from './definitionLink';
import { FileTree } from './FileTree';
import { getFileLogo } from './getFileLogo';
import {
  INLINE_VALUE_CLASS_NAME,
  type InlineValue,
  markInlineValues,
} from './inlineValues';
import { MarkdownRenderer } from './MarkDownRender';

export type IDEProps = {
  pages: {
    path: string;
    content: string;
    isOpen?: boolean;
    /** Logo of the tab. Defaults to the one read from the path and the code. */
    logo?: TechLogoName;
    /** Keys of the code that open the file declaring them on click. */
    definitions?: readonly Definition[];
    /** Content shown after the lines of code reading it. */
    inlineValues?: readonly InlineValue[];
  }[];
  activeTab?: number;
} & HTMLAttributes<HTMLDivElement>;

type FileIconProps = Pick<IDEProps['pages'][number], 'path' | 'logo'>;

/** Logo of a file, or a generic icon when its technology has none. */
const FileIcon: FC<FileIconProps> = ({ path, logo }) => {
  const className = 'size-3.5 shrink-0';

  if (logo) {
    return (
      <TechLogo
        name={logo}
        className={className}
        fallback={<span className={className} />}
        aria-hidden
      />
    );
  }

  const Icon = path.endsWith('.json') ? Braces : File;

  return <Icon className={className} aria-hidden />;
};

const NO_INLINE_VALUES: readonly InlineValue[] = [];

export const IDE: FC<IDEProps> = ({
  pages: initialPages,
  className,
  activeTab: defaultActiveTab,
  ...props
}) => {
  const [pages, setPages] = useState(initialPages);
  // The active tab is an index in `pages`, closed files included
  const firstTabIndex = pages.findIndex(({ isOpen }) => isOpen);
  const [activeTab, setActiveTab] = useState(defaultActiveTab ?? firstTabIndex);
  const [syncedProps, setSyncedProps] = useState({
    initialPages,
    defaultActiveTab,
  });

  // The props take over the tab picked by the visitor when they change
  if (
    syncedProps.initialPages !== initialPages ||
    syncedProps.defaultActiveTab !== defaultActiveTab
  ) {
    setSyncedProps({ initialPages, defaultActiveTab });
    setActiveTab(defaultActiveTab ?? firstTabIndex);
  }

  const {
    content,
    path,
    definitions,
    inlineValues = NO_INLINE_VALUES,
  } = pages[activeTab] ?? {};
  const codeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const codeElement = codeRef.current;
    if (!codeElement) return;

    const markLines = () => markInlineValues(codeElement, inlineValues);
    markLines();

    // Shiki replaces the lines once it has loaded
    const observer = new MutationObserver(markLines);
    observer.observe(codeElement, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [inlineValues, path]);

  const filePaths = initialPages.map(({ path: title }) => title);

  const handleClickFile = (title: string) => {
    const page = pages.find(({ path: tabTitle }) => tabTitle === title);
    if (!page) return;

    const newPages = pages.map((page) => {
      if (page.path === title) {
        return { ...page, isOpen: true };
      }
      return page;
    });

    setPages(newPages);

    const newPageIndex = newPages.findIndex(
      ({ path: tabTitle }) => tabTitle === title
    );

    setActiveTab(newPageIndex);
  };

  return (
    <Container
      className={cn(
        'flex size-full flex-col justify-start overflow-hidden border',
        className
      )}
      roundedSize="lg"
      transparency="none"
      // The IDE mimics an editor, which stays left-to-right in RTL locales
      dir="ltr"
      {...props}
    >
      <div className="flex w-auto flex-row items-center justify-start gap-1 border-b bg-card text-xs text-muted-foreground">
        <div className="mx-2 flex items-center justify-start gap-2 p-1">
          <div className="size-3 rounded-full bg-error" />
          <div className="size-3 rounded-full bg-yellow-500" />
          <div className="size-3 rounded-full bg-green-500" />
        </div>
        <div className="flex h-full divide-x overflow-y-auto border-x">
          {pages.map(({ path, content, logo, isOpen }, index) => {
            if (!isOpen) return null;

            const fullPath = path.split('/');
            const title = fullPath[fullPath.length - 1];
            const isActive = index === activeTab;

            return (
              <button
                className={cn(
                  'flex h-8 max-w-100 min-w-20 items-center justify-start gap-1.5 px-3 py-1 text-nowrap transition',
                  isActive
                    ? 'bg-background font-medium text-foreground'
                    : 'cursor-pointer hover:text-foreground'
                )}
                key={path}
                onClick={() => setActiveTab(index)}
              >
                <FileIcon
                  path={path}
                  logo={logo ?? getFileLogo(path, content)}
                />
                <span className="truncate">{title}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative flex size-full flex-1 flex-row justify-start">
        <div className="absolute inset-s-0 top-0 size-full">
          <div className="flex size-full">
            {/* Phones keep the room for the code: the tabs open the files */}
            <div className="contents max-sm:hidden">
              <WithResizer initialWidth={150}>
                <ScrollFade className="max-h-full flex-1">
                  <FileTree
                    filesPaths={filePaths}
                    activeFile={path}
                    onClickFile={handleClickFile}
                  />
                </ScrollFade>
              </WithResizer>
            </div>

            {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- shortcut for the pointer: the tabs open the same files */}
            <div
              ref={codeRef}
              className={cn(
                'size-full flex-1 overflow-auto bg-background text-xs',
                INLINE_VALUE_CLASS_NAME
              )}
              onPointerOver={({ target }) => {
                if (definitions) linkDefinitions(target, definitions);
              }}
              onClick={({ target }) => {
                const definitionPath = getDefinitionPath(target);
                if (definitionPath) handleClickFile(definitionPath);
              }}
            >
              {content && (
                <MarkdownRenderer codeClassName="bg-background rounded-none">
                  {content}
                </MarkdownRenderer>
              )}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
};
