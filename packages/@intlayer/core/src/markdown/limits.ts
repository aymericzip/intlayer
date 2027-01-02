/**
 * Bounds on the work a markdown source can ask for.
 *
 * Markdown is often written by users, and a few kilobytes of nested or never
 * closed delimiters must not block the thread. No hand-written document gets
 * close to these limits; past them, the remaining syntax is rendered as text.
 */

/** Nesting of blocks, elements and formats, each level being a recursion. */
export const MAX_NESTING_DEPTH = 100;

/** Characters that may be scanned in vain, looking for a closing delimiter. */
const BASE_SCAN_BUDGET = 5_000_000;
const SCAN_BUDGET_PER_CHARACTER = 50;

/** Consumption of the document being parsed. */
export const limits = { depth: 0, scanBudget: 0 };

/** Starts counting for a new document. */
export const resetLimits = (sourceLength: number): void => {
  limits.depth = 0;
  limits.scanBudget =
    BASE_SCAN_BUDGET + sourceLength * SCAN_BUDGET_PER_CHARACTER;
};

/**
 * Whether a matcher may read ahead for a closing delimiter: no longer once such
 * searches failed too often in this document. Each failure reads the source up
 * to its end, so a document made of opening delimiters would take a quadratic
 * time.
 */
export const canScanAhead = (): boolean => limits.scanBudget > 0;

/** Counts characters read in vain. */
export const countScan = (length: number): void => {
  limits.scanBudget -= length;
};

/** Counts a search that read the source to its end and found nothing. */
export const failScan = (source: string): null => {
  countScan(source.length);

  return null;
};
