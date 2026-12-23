'use client';

import { cn } from '@utils/cn';
import { type FC, type HTMLAttributes, useEffect, useState } from 'react';
import { Container } from '../Container';
import { ScrollFade } from '../ScrollFade';
import { WithResizer } from '../WithResizer';
import { FileTree } from './FileTree';
import { MarkdownRenderer } from './MarkDownRender';

export type IDEProps = {
  pages: {
    path: string;
    content: string;
    isOpen?: boolean;
  }[];
  activeTab?: number;
} & HTMLAttributes<HTMLDivElement>;

export const IDE: FC<IDEProps> = ({
  pages: initialPages,
  className,
  activeTab: defaultActiveTab,
  ...props
}) => {
  const [pages, setPages] = useState(initialPages);
  const tabs = pages.filter(({ isOpen }) => isOpen);

  const firstTabIndex = tabs.findIndex(({ isOpen }) => isOpen);
  const [activeTab, setActiveTab] = useState(defaultActiveTab ?? firstTabIndex);

  useEffect(() => {
    setActiveTab(defaultActiveTab ?? firstTabIndex);
  }, [initialPages, defaultActiveTab]);

  const { content, path } = pages[activeTab] ?? {};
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
          {tabs.map(({ path }, index) => {
            const fullPath = path.split('/');
            const title = fullPath[fullPath.length - 1];
            const isActive = index === activeTab;

            return (
              <button
                className={cn(
                  'flex h-8 max-w-100 min-w-20 items-center justify-start truncate px-3 py-1 text-nowrap transition',
                  isActive
                    ? 'bg-background font-medium text-foreground'
                    : 'cursor-pointer hover:text-foreground'
                )}
                key={title}
                onClick={() => setActiveTab(index)}
              >
                {title}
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

            <div className="size-full flex-1 overflow-auto bg-background text-xs">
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
