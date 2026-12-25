'use client';

import { type FocusEvent, useRef } from 'react';

type UseCommitOnBlurOptions<Value> = {
  isEnabled: boolean;
  onCommit: (draft: Value) => void;
  validate?: (draft: Value) => boolean;
};

/**
 * Saves the typed draft once the focus leaves the editor, buttons included.
 * The draft lives in a ref: a cancelled one must be gone before the blur its
 * own removal can trigger.
 */
export const useCommitOnBlur = <Value>({
  isEnabled,
  onCommit,
  validate,
}: UseCommitOnBlurOptions<Value>) => {
  const draftRef = useRef<{ value: Value } | undefined>(undefined);

  const trackDraft = (value: Value) => {
    draftRef.current = { value };
  };

  const clearDraft = () => {
    draftRef.current = undefined;
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    const draft = draftRef.current;
    if (!isEnabled || !draft) return;
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (validate && !validate(draft.value)) return;

    clearDraft();
    onCommit(draft.value);
  };

  return { trackDraft, clearDraft, handleBlur };
};
