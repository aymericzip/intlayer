import type { FC, FocusEvent } from 'react';
import { FrameworkProvider } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { ContextSheet } from './ContextSheet';
import { ExtractSheet } from './ExtractSheet';
import { MissingSheet } from './MissingSheet';
import { PullRequestSheet } from './PullRequestSheet';

/** Brings back the sheet of an element focused with the keyboard. */
const uncoverFocusedSheet = ({ target, currentTarget }: FocusEvent) => {
  if (!target.matches(':focus-visible')) return;

  const sheets = Array.from(
    currentTarget.querySelectorAll<HTMLElement>('[data-sheet]')
  );
  const focusedIndex = sheets.findIndex((sheet) => sheet.contains(target));
  const nextSheet = sheets[focusedIndex + 1];
  if (!nextSheet) return;

  const coveredHeight =
    target.getBoundingClientRect().bottom -
    nextSheet.getBoundingClientRect().top;

  if (coveredHeight > 0) {
    window.scrollBy({
      top:
        nextSheet.getBoundingClientRect().top -
        sheets[focusedIndex].getBoundingClientRect().bottom,
      behavior: 'instant',
    });
  }
};

/** Four ideas, each one on a sheet laid over the previous one. */
export const SheetStack: FC = () => (
  <FrameworkProvider>
    <div onFocusCapture={uncoverFocusedSheet}>
      <ExtractSheet />
      <ContextSheet />
      <MissingSheet />
      <PullRequestSheet />
    </div>
  </FrameworkProvider>
);
