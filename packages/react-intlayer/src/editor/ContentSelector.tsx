'use client';

import { isEnabled } from '@intlayer/core/editor';
import type { NodeProps } from '@intlayer/core/interpreter';
import { createElement, type FC, type HTMLAttributes } from 'react';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';

export type ContentSelectorProps = NodeProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Nothing to subscribe to: the snapshot only differs between server and client */
const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Wraps the node in the editor selector element. The server is never in the
 * editor frame and rendered no wrapper: hydration renders the children alone
 * (server snapshot), then wraps them. Client-only renders wrap at once.
 */
const EditorContentSelector: FC<ContentSelectorProps> = ({
  children,
  dictionaryKey,
  keyPath,
}) => {
  const isClientRender = useSyncExternalStoreCompat(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot
  );

  if (!isClientRender) {
    // React < 18 rejects an `undefined` return
    return children ?? null;
  }

  return createElement(
    'intlayer-content-selector-wrapper',
    {
      'key-path': JSON.stringify(keyPath),
      'dictionary-key': dictionaryKey,
    },
    children
  );
};

export const ContentSelector: FC<ContentSelectorProps> = (props) => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) {
    // React < 18 rejects an `undefined` return
    return props.children ?? null;
  }

  return createElement(EditorContentSelector, props);
};
