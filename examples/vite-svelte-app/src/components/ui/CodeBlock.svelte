<script module lang="ts">
import type { ThemedToken } from 'shiki/core';
import { cn } from './cn';
import type { CodeLanguage } from './highlighter';

type HighlighterModule = typeof import('./highlighter');

/** The highlighter module, once its chunk is loaded. */
let highlighterModule: HighlighterModule | undefined;

const loadHighlighterModule = async (): Promise<HighlighterModule> => {
  highlighterModule ??= await import('./highlighter');

  return highlighterModule;
};

/** Highlights already computed, shared by every block of the page. */
const tokenCache = new Map<string, ThemedToken[][]>();
const TOKEN_CACHE_SIZE = 300;

const readTokens = (
  code: string,
  language: CodeLanguage
): ThemedToken[][] | undefined => {
  const cacheKey = `${language}\n${code}`;
  const cachedLines = tokenCache.get(cacheKey);

  if (cachedLines) return cachedLines;

  const lines = highlighterModule?.tokenizeCode(code, language);

  if (lines) {
    // Editors tokenize on each keystroke: forget the oldest entries
    if (tokenCache.size >= TOKEN_CACHE_SIZE) {
      const oldestKey = tokenCache.keys().next().value;

      if (oldestKey !== undefined) tokenCache.delete(oldestKey);
    }
    tokenCache.set(cacheKey, lines);
  }

  return lines;
};

/** Picks the language of a file from its extension. */
export const getLanguageFromFileName = (fileName: string): CodeLanguage => {
  if (fileName.endsWith('.svelte')) return 'svelte';
  if (fileName.endsWith('.md')) return 'markdown';
  if (fileName.endsWith('.html')) return 'html';
  if (fileName.endsWith('.sh')) return 'shellscript';

  return 'typescript';
};

/** Plain lines, in the shape of the tokens, while Shiki is not ready. */
const toPlainLines = (code: string): ThemedToken[][] => {
  let offset = 0;

  return code.split('\n').map((lineText) => {
    const line = [{ content: lineText, offset }];
    offset += lineText.length + 1;

    return line;
  });
};

const getLineText = (line: ThemedToken[]): string =>
  line.map((token) => token.content).join('');

/**
 * Wrapped lines start two characters after the indentation of their first
 * line, so a long string stays readable inside its object.
 */
const getHangingIndentStyle = (line: ThemedToken[]): string => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;


return `padding-inline-start:${hangingIndent};text-indent:-${hangingIndent}`;
};
</script>
<script lang="ts">
type CodeBlockProps = {
  code: string;
  language?: CodeLanguage;
  class?: string;
  /** Renders a `<code>` inside text instead of a `<pre>` block. */
  inline?: boolean;
  /** Classes of one line, such as a highlight on the current locale. */
  getLineClassName?: (lineIndex: number) => string | undefined;
  /** Indents wrapped lines under their first line. Off for editors. */
  hasHangingIndent?: boolean;
  'aria-hidden'?: 'true' | 'false';
};

/**
 * Code highlighted with Shiki, in the light and dark GitHub themes. The code
 * is in the HTML from the first render, highlighted or not.
 */

let props:CodeBlockProps=$props();
let element=$state<HTMLElement>();
let visible=$state(false);
let loaded=$state<CodeLanguage>();
const language=$derived(props.language ?? 'typescript');
$effect(()=>{
 const observer = new IntersectionObserver(([entry])=>{
   if (!entry?.isIntersecting) return;
   observer.disconnect();
   visible=true;
 },{rootMargin:'400px'});
 if(element) observer.observe(element);
 return ()=>observer.disconnect();
});
$effect(()=>{
 if(!visible)return;
 const requested=language;
 let active=true;
 void loadHighlighterModule().then((highlighter)=>highlighter.loadLanguage(requested)).then(()=>{
 if(active)loaded=requested;
 }).catch(()=>{ /* Keep the plain code if a grammar cannot load. */ });
 return ()=>{active=false;};
});
const lines=$derived((loaded===language ? readTokens(props.code, language) : undefined) ?? toPlainLines(props.code));
</script>
{#snippet tokens(line:ThemedToken[])}{#each line as token}<span class="code-token" style={token.htmlStyle ? Object.entries(token.htmlStyle).map(([key,value])=>`${key}:${value}`).join(';') : undefined}>{token.content}</span>{/each}{/snippet}
{#if props.inline}
<code bind:this={element} dir="ltr" aria-hidden={props['aria-hidden']} class={cn('font-mono',props.class)}>{#each lines as line,index}<span>{index>0?'\n':''}{@render tokens(line)}</span>{/each}</code>
{:else}
<pre bind:this={element} dir="ltr" aria-hidden={props['aria-hidden']} class={cn('font-mono text-xs',props.class)}><code>{#each lines as line,index}<span class={cn('block',props.getLineClassName?.(index))}><span class="block min-h-[1lh]" style={props.hasHangingIndent === false?undefined:getHangingIndentStyle(line)}>{@render tokens(line)}</span></span>{/each}</code></pre>
{/if}
