import { getContentNodeByKeyPath } from '@intlayer/core/dictionaryManipulator';
import { getMarkdownMetadata } from '@intlayer/core/markdown';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import {
  type Component,
  createMemo,
  useContext,
  type ValidComponent,
} from 'solid-js';
import { createEditedContentSource } from '../editor/createEditedContentSource';
import type { HTMLComponents } from '../html/types';
import { LoadingBoundary } from '../LoadingBoundary';
import { createAsyncValue } from '../solidCompat';
import type { SolidElement } from '../solidTypes';
import { compileMarkdown, type ParsedMarkdown } from './compiler';
import { MarkdownContext, useMarkdown } from './MarkdownProvider';

export type RenderMarkdownOptions = {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: ValidComponent;
  forceBlock?: boolean;
  preserveFrontmatter?: boolean;
  tagfilter?: boolean;
};

export const renderMarkdown = (
  content: string | ParsedMarkdown,
  options: RenderMarkdownOptions = {}
): Promise<SolidElement> => {
  return compileMarkdown(content, options as any);
};

export const useMarkdownRenderer = (options: RenderMarkdownOptions = {}) => {
  const context = useContext(MarkdownContext);

  return (content: string | ParsedMarkdown): Promise<SolidElement> => {
    if (context) {
      return context.renderMarkdown(
        content,
        {
          forceBlock: options.forceBlock,
          preserveFrontmatter: options.preserveFrontmatter,
          tagfilter: options.tagfilter,
        },
        options.components,
        options.wrapper
      ) as Promise<SolidElement>;
    }
    return renderMarkdown(content, options);
  };
};

export type MarkdownRendererProps = RenderMarkdownOptions & {
  dictionaryKey: string;
  keyPath: KeyPath[];
  locale?: LocalesValues;
  children: string | ParsedMarkdown;
};

export const MarkdownRenderer = (
  props: MarkdownRendererProps
): SolidElement => {
  const context = useContext(MarkdownContext);
  const { renderMarkdown } = useMarkdown();
  // Live preview of the source edited in the visual editor
  const editedSource = createEditedContentSource(
    () => props.dictionaryKey,
    () => props.keyPath
  );

  // Rendered synchronously when the renderer can: a sync `renderMarkdown`
  // (most providers) never goes through an async value. On Solid 1 that
  // value is a resource, serialized to the client: a JSX value there arrives
  // as a server template the client cannot insert.
  const output = createMemo(() =>
    renderMarkdown(
      editedSource() ?? props.children,
      {
        forceBlock: props.forceBlock,
        preserveFrontmatter: props.preserveFrontmatter,
        tagfilter: props.tagfilter,
      },
      { ...(context?.components ?? {}), ...(props.components ?? {}) },
      props.wrapper
    )
  );

  const asyncOutput = createAsyncValue(
    () => {
      const currentOutput = output();

      return currentOutput instanceof Promise ? currentOutput : false;
    },
    (pendingOutput) => pendingOutput,
    // Solid 1: the rendered JSX stays out of the serialization payload
    { ssrLoadFrom: 'initial' }
  );

  const currentElement = (): SolidElement => {
    const currentOutput = output();

    return currentOutput instanceof Promise ? asyncOutput() : currentOutput;
  };

  return <LoadingBoundary>{currentElement()}</LoadingBoundary>;
};

export type MarkdownMetadataRendererProps = MarkdownRendererProps & {
  metadataKeyPath: KeyPath[];
};

export const MarkdownMetadataRenderer: Component<
  MarkdownMetadataRendererProps
> = (props) => {
  const metadata = createMemo(() =>
    getMarkdownMetadata(props.children as string)
  );

  const metadataEl = createMemo(() =>
    getContentNodeByKeyPath(metadata() as ContentNode, props.metadataKeyPath)
  );

  // The memo itself, rendered (and read) in the tracking scope of the parent
  // insert: a read here, in the component body, would not update
  return metadataEl as unknown as SolidElement;
};
