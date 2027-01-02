import {
  type ComponentChildren,
  type ComponentType,
  createContext,
  type FunctionComponent,
  type JSX,
} from 'preact';
import { useContext } from 'preact/hooks';
import type { HTMLComponents } from '../html/types';
import type { MarkdownCompilerOptions, ParsedMarkdown } from './compiler';
import { CompiledMarkdown } from './markdownCompiler';

type PropsWithChildren<P = {}> = P & { children?: ComponentChildren };

/**
 * Refined options for the MarkdownProvider.
 */
export type MarkdownProviderOptions = {
  /**
   * Forces the compiler to always output content with a block-level wrapper.
   */
  forceBlock?: boolean;
  /**
   * Forces the compiler to always output content with an inline wrapper.
   */
  forceInline?: boolean;
  /**
   * Whether to preserve frontmatter in the markdown content.
   */
  preserveFrontmatter?: boolean;
  /**
   * Whether to use the GitHub Tag Filter.
   */
  tagfilter?: boolean;
};

type RenderMarkdownOptions = MarkdownProviderOptions & {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements;
  forceWrapper?: boolean;
};

export type MarkdownContextValue = {
  components?: HTMLComponents<'permissive', {}>;
  renderMarkdown: (
    markdown: string | ParsedMarkdown,
    options?: MarkdownProviderOptions,
    components?: HTMLComponents<'permissive', {}>,
    wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements
  ) => ComponentChildren | Promise<ComponentChildren>;
  /**
   * Compiler options of a render: the given ones over those of the provider.
   * Absent when the provider has its own `renderMarkdown`.
   */
  getCompilerOptions?: (
    options?: MarkdownProviderOptions,
    components?: HTMLComponents<'permissive', {}>,
    wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements
  ) => MarkdownCompilerOptions;
};

type MarkdownProviderProps = PropsWithChildren<
  MarkdownProviderOptions & {
    /**
     * Component overrides for HTML tags.
     */
    components?: HTMLComponents<'permissive', {}>;
    /**
     * Wrapper element or component to be used when there are multiple children.
     */
    wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements;
    /**
     * Custom render function for markdown.
     * If provided, it will overwrite all rules and default rendering.
     */
    renderMarkdown?: (
      markdown: string | ParsedMarkdown,
      options?: MarkdownProviderOptions,
      components?: HTMLComponents<'permissive', {}>,
      wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements
    ) => ComponentChildren | Promise<ComponentChildren>;
  }
>;

const MarkdownContext = createContext<MarkdownContextValue | undefined>(
  undefined
);

export const useMarkdownContext = () => useContext(MarkdownContext);

const mergeOptions = (
  baseComponents: HTMLComponents<'permissive', {}> | undefined,
  baseOptions: Omit<RenderMarkdownOptions, 'components'>,
  options: MarkdownProviderOptions = {},
  components: HTMLComponents<'permissive', {}> = {},
  wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements
): RenderMarkdownOptions => {
  return {
    ...baseOptions,
    ...options,
    forceBlock: options.forceBlock ?? baseOptions.forceBlock,
    forceInline: options.forceInline ?? baseOptions.forceInline,
    preserveFrontmatter:
      options.preserveFrontmatter ?? baseOptions.preserveFrontmatter,
    tagfilter: options.tagfilter ?? baseOptions.tagfilter,
    wrapper: wrapper || baseOptions.wrapper,
    forceWrapper: !!(wrapper || baseOptions.wrapper),
    components: { ...baseComponents, ...components },
  };
};

export const MarkdownProvider: FunctionComponent<MarkdownProviderProps> = ({
  children,
  components,
  wrapper,
  forceBlock,
  forceInline,
  preserveFrontmatter,
  tagfilter,
  renderMarkdown: customRenderFn,
}) => {
  const baseOptions: Omit<RenderMarkdownOptions, 'components'> = {
    forceBlock,
    forceInline,
    wrapper,
    forceWrapper: !!wrapper,
    preserveFrontmatter,
    tagfilter,
  };

  const getCompilerOptions = (
    options?: MarkdownProviderOptions,
    componentsOverride?: HTMLComponents<'permissive', {}>,
    wrapperOverride?: ComponentType<unknown> | keyof JSX.IntrinsicElements
  ): MarkdownCompilerOptions =>
    mergeOptions(
      components,
      baseOptions,
      options,
      componentsOverride,
      wrapperOverride
    );

  // Standard internal renderer
  const defaultRenderMarkdown: MarkdownContextValue['renderMarkdown'] = (
    markdown,
    options,
    componentsOverride,
    wrapperOverride
  ) => (
    <CompiledMarkdown
      markdown={markdown}
      options={getCompilerOptions(options, componentsOverride, wrapperOverride)}
    />
  );

  // Wrapper for user-provided custom renderer
  // Note: We wrap in a clean Provider to prevent infinite recursion
  const customRenderMarkdownWrapper = (
    markdown: string | ParsedMarkdown,
    options?: MarkdownProviderOptions,
    componentsOverride?: HTMLComponents<'permissive', {}>,
    wrapperOverride?: ComponentType<unknown> | keyof JSX.IntrinsicElements
  ): ComponentChildren => (
    <MarkdownContext.Provider value={undefined}>
      {customRenderFn?.(markdown, options, componentsOverride, wrapperOverride)}
    </MarkdownContext.Provider>
  );

  return (
    <MarkdownContext.Provider
      value={{
        components,
        renderMarkdown: customRenderFn
          ? customRenderMarkdownWrapper
          : defaultRenderMarkdown,
        getCompilerOptions: customRenderFn ? undefined : getCompilerOptions,
      }}
    >
      {children}
    </MarkdownContext.Provider>
  );
};
