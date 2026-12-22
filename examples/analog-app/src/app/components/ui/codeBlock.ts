import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  type CodeLine,
  getHangingIndentStyle,
  loadHighlighting,
  readTokens,
  toCodeLines,
  toPlainLines,
} from './codeTokens';
import type { CodeLanguage } from './highlighter';

/**
 * Lines of the code, highlighted by Shiki once the element has been on screen.
 * Before that, the plain code: it is already in the pre-rendered HTML, for
 * people without JavaScript and for crawlers. Call it in a constructor or a
 * field initializer.
 */
const useHighlightedLines = (
  code: () => string,
  language: () => CodeLanguage
) => {
  const element = inject<ElementRef<HTMLElement>>(ElementRef);
  const destroyRef = inject(DestroyRef);
  const hasBeenVisible = signal(false);
  // Bumped when a grammar lands, so the lines are read again
  const loadedLanguage = signal<CodeLanguage | undefined>(undefined);

  // Hidden elements, such as an inactive tab, never intersect: they are
  // highlighted once shown
  afterNextRender(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        hasBeenVisible.set(true);
        observer.disconnect();
      },
      { rootMargin: '400px' }
    );
    observer.observe(element.nativeElement);
    destroyRef.onDestroy(() => observer.disconnect());
  });

  const highlightedLines = computed(() => {
    loadedLanguage();

    return hasBeenVisible() ? readTokens(code(), language()) : undefined;
  });

  effect(() => {
    if (!hasBeenVisible() || highlightedLines()) return;

    const pendingLanguage = language();

    loadHighlighting(pendingLanguage)
      .then(() => loadedLanguage.set(pendingLanguage))
      .catch(() => {
        // Leave the code plain if a grammar fails to load
      });
  });

  return computed<CodeLine[]>(() =>
    toCodeLines(highlightedLines() ?? toPlainLines(code()))
  );
};

/**
 * A block of code highlighted with Shiki, in the light and dark GitHub themes:
 * `<pre appCodeBlock [code]="source" class="p-4">`. The code is in the HTML
 * from the first render, highlighted or not.
 */
@Component({
  selector: 'pre[appCodeBlock]',
  template: `<code>
    @for (line of lines(); track line.startOffset; let lineIndex = $index) {
      <span class="block" [class]="lineClass()?.(lineIndex) ?? ''"
        ><span
          class="block min-h-[1lh]"
          [style]="hasHangingIndent() ? hangingIndentStyle(line) : null"
        >
          @for (token of line.tokens; track token.offset) {
            <span class="code-token" [style]="token.htmlStyle">{{
              token.content
            }}</span>
          }
        </span></span
      >
    }
  </code>`,
  host: {
    // Code reads left to right, on Arabic and Hebrew pages too
    dir: 'ltr',
    class: 'font-mono text-xs',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly language = input<CodeLanguage>('typescript');
  /** Indents wrapped lines under their first line. Off for editors. */
  readonly hasHangingIndent = input(true);
  /** Classes of one line, such as a highlight on the current locale. */
  readonly lineClass = input<(lineIndex: number) => string>();

  protected readonly lines = useHighlightedLines(this.code, this.language);

  protected hangingIndentStyle = (line: CodeLine) =>
    getHangingIndentStyle(line.tokens);
}

/**
 * Highlighted code inside text: `<code appInlineCode [code]="call">`.
 */
@Component({
  selector: 'code[appInlineCode]',
  template: `@for (line of lines(); track line.startOffset) {
    <span
      >{{ line.startOffset > 0 ? '\\n' : '' }}
      @for (token of line.tokens; track token.offset) {
        <span class="code-token" [style]="token.htmlStyle">{{
          token.content
        }}</span>
      }
    </span>
  }`,
  host: { dir: 'ltr', class: 'font-mono' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InlineCode {
  readonly code = input.required<string>();
  readonly language = input<CodeLanguage>('typescript');

  protected readonly lines = useHighlightedLines(this.code, this.language);
}
