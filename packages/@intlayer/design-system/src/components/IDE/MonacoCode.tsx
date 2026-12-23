'use client';

import type { BeforeMount, OnChange, OnMount } from '@monaco-editor/react';
import { cn } from '@utils/cn';
import { type FC, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { CopyButton } from '../CopyButton';

/** Default metrics of Monaco on macOS, used to size the text shown meanwhile. */
const LINE_HEIGHT = 18;
const EDITOR_BOTTOM_SPACE = 25;

const DARK_THEME = 'vs-dark-transparent';
const LIGHT_THEME = 'hc-light-theme';

const importMonacoReact = () => import('@monaco-editor/react');

/**
 * Downloads the code editor ahead of its first display, e.g. when the button
 * that opens it is hovered. Safe to call several times.
 */
export const preloadMonaco = async (): Promise<void> => {
  try {
    const { loader } = await importMonacoReact();
    await loader.init();
  } catch {
    // The editor reports its own loading errors once mounted
  }
};

const Editor = lazy(async () => {
  // Started here because React delays the reveal of a lazy component
  void preloadMonaco();
  const { Editor: MonacoEditor } = await importMonacoReact();

  return { default: MonacoEditor };
});

/** Runs before the editor is created, so its first paint is the final one. */
const handleBeforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(DARK_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: { 'editor.background': '#00000000' },
  });
  monaco.editor.defineTheme(LIGHT_THEME, {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: { 'editor.background': '#00000000' },
  });

  // Only the syntax colors are used: skip the features that need the JSON worker
  monaco.languages.json.jsonDefaults.setModeConfiguration({ tokens: true });
};

type CodePlaceholderProps = {
  code: string;
  hasLineNumbers: boolean;
};

/** Plain text shown at the place of the code while the editor loads. */
const CodePlaceholder: FC<CodePlaceholderProps> = ({
  code,
  hasLineNumbers,
}) => (
  <pre
    aria-busy="true"
    className={cn(
      'my-2 w-max self-start font-[Menlo,Monaco,"Courier_New",monospace] text-[12px] leading-[18px] text-text/70',
      hasLineNumbers ? 'ps-[54px]' : 'ps-[18px]'
    )}
  >
    {code}
  </pre>
);

type CodeCompProps = {
  children: string;
  language: string;
  isDarkMode?: boolean;
  showLineNumbers?: boolean;
  showCopyButton?: boolean;
  isReadOnly?: boolean;
  onChange?: OnChange;
};

export const MonacoCode: FC<CodeCompProps> = ({
  children,
  language,
  isDarkMode,
  showLineNumbers,
  showCopyButton = true,
  isReadOnly = false,
  onChange,
}) => {
  const code = String(children).replace(/\n$/, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [editorSize, setEditorSize] = useState<{
    height: number;
    width: number;
  }>(() => ({
    height: code.split('\n').length * LINE_HEIGHT + EDITOR_BOTTOM_SPACE,
    width: 0,
  }));

  // The editor needs a width in pixels: follow its container
  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const resizeObserver = new ResizeObserver(() =>
      setEditorSize((size) => ({ ...size, width: container.clientWidth }))
    );
    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, []);

  const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;

  const handleMountIde: OnMount = (editor) => {
    setEditorSize({
      height: editor.getContentHeight() + EDITOR_BOTTOM_SPACE,
      width: containerRef.current?.clientWidth ?? 0,
    });

    // Then follow the lines added and removed
    editor.onDidContentSizeChange(({ contentHeight, contentHeightChanged }) => {
      if (contentHeightChanged) {
        setEditorSize((size) => ({
          ...size,
          height: contentHeight + EDITOR_BOTTOM_SPACE,
        }));
      }
    });
  };

  const isShowLineNumbers = showLineNumbers ?? code.includes('\n');

  const placeholder = (
    <CodePlaceholder code={code} hasLineNumbers={isShowLineNumbers} />
  );

  return (
    <div
      className={cn('relative size-full text-sm', showLineNumbers && 'ms-0')}
    >
      {showCopyButton && (
        <div className="sticky top-5 z-10">
          <div
            className={cn('absolute inset-e-2 bottom-0 flex h-7 items-center')}
          >
            <CopyButton content={children} />
          </div>
        </div>
      )}
      <div
        className="z-0 grid size-full grid-cols-[0px] overflow-auto"
        ref={containerRef}
      >
        <Suspense fallback={placeholder}>
          <Editor
            {...editorSize}
            language={language}
            loading={placeholder}
            defaultValue={code}
            beforeMount={handleBeforeMount}
            onMount={handleMountIde}
            onChange={onChange}
            options={{
              contextmenu: false,
              readOnly: isReadOnly,
              cursorStyle: 'line',
              minimap: { enabled: false },
              scrollbar: {
                vertical: 'hidden',
                verticalScrollbarSize: 0,
                alwaysConsumeMouseWheel: false,
              },
              renderLineHighlight: 'none', // No frame around the current line
              folding: false, // Disable code folding
              renderValidationDecorations: 'off', // Disable error/warning decorations
              wordBasedSuggestions: 'off',
              quickSuggestions: false, // Disable IntelliSense
              parameterHints: { enabled: false }, // Disable parameter hints
              suggestOnTriggerCharacters: false, // Disable suggestions on typing

              mouseWheelScrollSensitivity: 0,
              fastScrollSensitivity: 0,
              scrollBeyondLastLine: false,
              lineNumbers: isShowLineNumbers ? 'on' : 'off',
            }}
            theme={theme}
            className="my-2 rounded-md"
          />
        </Suspense>
      </div>
    </div>
  );
};
