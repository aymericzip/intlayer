import { useState } from 'react';

export type UncontrolledEditorValue = {
  /** Changes when the value was replaced from outside the editor. */
  revision: number;
  /** Reports a value typed in the editor. */
  trackTypedValue: (value: string) => void;
};

/**
 * Detects values that do not come from the editor itself (discarded edits, AI
 * translation…). Editors that only read their initial value have to be
 * remounted for those, but never for what the user is typing.
 */
export const useUncontrolledEditorValue = (
  value: string
): UncontrolledEditorValue => {
  const [previousValue, setPreviousValue] = useState(value);
  const [typedValue, setTypedValue] = useState(value);
  const [revision, setRevision] = useState(0);

  if (value !== previousValue) {
    setPreviousValue(value);

    // Owners may trim the typed value, e.g. when splitting the front matter
    if (value.trim() !== typedValue.trim()) {
      setTypedValue(value);
      setRevision(revision + 1);
    }
  }

  return { revision, trackTypedValue: setTypedValue };
};
