'use client';

import { getNodeType } from '@intlayer/core/dictionaryManipulator';
import type { ContentNode } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  createContext,
  type FC,
  type PropsWithChildren,
  useContext,
  useMemo,
} from 'react';
import { getInsertionScope, type InsertionScope } from './insertionScope';

const InsertionScopeContext = createContext<InsertionScope | null>(null);

/** Variables of the edited field, `null` outside of a field. */
export const useInsertionScope = (): InsertionScope | null =>
  useContext(InsertionScopeContext);

/**
 * Shares the variables of a field with each of its texts. Set by the outermost
 * node only, so a locale knows the variables used by the other ones. Objects
 * and arrays hold several fields: each child sets its own scope.
 */
export const InsertionScopeProvider: FC<
  PropsWithChildren<{ section: ContentNode }>
> = ({ section, children }) => {
  const parentScope = useInsertionScope();

  const scope = useMemo(() => {
    if (parentScope) return parentScope;
    if (section === null || typeof section !== 'object') return null;

    const nodeType = getNodeType(section);
    if (nodeType === NodeTypes.OBJECT || nodeType === NodeTypes.ARRAY) {
      return null;
    }

    return getInsertionScope(section);
  }, [parentScope, section]);

  return (
    <InsertionScopeContext.Provider value={scope}>
      {children}
    </InsertionScopeContext.Provider>
  );
};
