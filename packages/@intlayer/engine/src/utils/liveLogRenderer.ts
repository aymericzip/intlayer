import { spinnerFrames } from '@intlayer/config/logger';

/** Delay between two spinner frames, in milliseconds. */
const SPINNER_INTERVAL_MS = 100;

/**
 * Redraws a block of terminal lines in place, with an animated spinner.
 *
 * Shared by the build, push and pull progress loggers: each one only
 * describes its lines, this class owns the timer and the cursor moves.
 */
export class LiveLogRenderer {
  private spinnerTimer: NodeJS.Timeout | null = null;
  private spinnerIndex = 0;
  private renderedLineCount = 0;
  private lastRenderedState = '';
  private isFinished = false;

  /**
   * @param getLines - Builds the lines to display from the current spinner frame
   */
  constructor(private readonly getLines: (spinnerFrame: string) => string[]) {}

  /** Whether `finish()` was called. Later updates are ignored. */
  get finished(): boolean {
    return this.isFinished;
  }

  /** Starts the spinner animation, once. */
  startSpinner = (): void => {
    if (this.spinnerTimer || this.isFinished) return;

    this.spinnerTimer = setInterval(() => {
      this.spinnerIndex = (this.spinnerIndex + 1) % spinnerFrames.length;
      this.render();
    }, SPINNER_INTERVAL_MS);
  };

  /** Stops the spinner animation and renders the final state. */
  finish = (): void => {
    this.isFinished = true;
    this.stopSpinner();
    this.render();
  };

  /** Redraws the lines in place when they changed. */
  render = (): void => {
    const lines = this.getLines(spinnerFrames[this.spinnerIndex] ?? '');

    const currentState = lines.join('\n');
    if (currentState === this.lastRenderedState) return;
    this.lastRenderedState = currentState;

    if (this.renderedLineCount > 0) {
      // Move the cursor back to the first line rendered last time
      process.stdout.write(`\x1b[${this.renderedLineCount}F`);
    }

    const lineCountToClear = Math.max(this.renderedLineCount, lines.length);
    for (let lineIndex = 0; lineIndex < lineCountToClear; lineIndex++) {
      process.stdout.write(`\x1b[2K${lines[lineIndex] ?? ''}\n`);
    }

    this.renderedLineCount = lines.length;
  };

  private stopSpinner = (): void => {
    if (!this.spinnerTimer) return;
    clearInterval(this.spinnerTimer);
    this.spinnerTimer = null;
  };
}
