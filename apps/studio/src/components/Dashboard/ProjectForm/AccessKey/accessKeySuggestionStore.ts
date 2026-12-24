import { useSyncExternalStore } from 'react';

/** Project whose repository was just connected, until the user answers. */
let suggestedProjectId: string | null = null;

const listeners = new Set<() => void>();

const setSuggestedProjectId = (projectId: string | null): void => {
  suggestedProjectId = projectId;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/**
 * Suggests a first access key on the page of the project. Kept outside React:
 * creating a project from a repository navigates to that page afterwards.
 */
export const suggestAccessKey = (projectId: string): void =>
  setSuggestedProjectId(projectId);

export const dismissAccessKeySuggestion = (): void =>
  setSuggestedProjectId(null);

export const useSuggestedProjectId = (): string | null =>
  useSyncExternalStore(
    subscribe,
    () => suggestedProjectId,
    () => null
  );
