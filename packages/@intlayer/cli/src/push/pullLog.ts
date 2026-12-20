import * as ANSIColors from '@intlayer/config/colors';
import { colorize } from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import type { DictionaryStatus } from '@intlayer/engine/build';
import { LiveLogRenderer } from '@intlayer/engine/utils';

export type PullStatus = {
  dictionaryKey: string;
  status: DictionaryStatus | 'pending' | 'fetching';
  errorMessage?: string;
};

/** Statuses of a dictionary written to disk without error. */
const successStatuses = new Set<PullStatus['status']>([
  'fetched',
  'imported',
  'updated',
  'up-to-date',
  'reimported in JSON',
  'new content file',
]);

/** Live progress line of `intlayer pull`. */
export class PullLogger {
  private readonly statuses = new Map<string, PullStatus>();
  private readonly renderer = new LiveLogRenderer((spinnerFrame) =>
    this.getLines(spinnerFrame)
  );
  private readonly prefix: string;

  constructor() {
    this.prefix = getConfiguration().log.prefix;
  }

  update = (newStatuses: PullStatus[]): void => {
    if (this.renderer.finished) return;

    for (const status of newStatuses) {
      this.statuses.set(status.dictionaryKey, status);
    }

    this.renderer.startSpinner();
    this.renderer.render();
  };

  finish = (): void => this.renderer.finish();

  private getLines = (spinnerFrame: string): string[] => {
    const statuses = [...this.statuses.values()];
    const success = statuses.filter(({ status }) =>
      successStatuses.has(status)
    ).length;
    const errors = statuses.filter(({ status }) => status === 'error').length;
    const done = success + errors;
    const total = statuses.length;

    const details: string[] = [];
    if (success > 0) details.push(`ok: ${success}`);
    if (errors > 0) details.push(colorize(`errors: ${errors}`, ANSIColors.RED));

    const progressLabel = `dictionaries: ${done}/${total}`;
    const suffix = details.length > 0 ? ` (${details.join(', ')})` : '';

    if (done === total) {
      return [
        `${this.prefix} ${colorize('✔', ANSIColors.GREEN)} fetched ${progressLabel}${suffix}`,
      ];
    }

    return [
      `${this.prefix} ${colorize(spinnerFrame, ANSIColors.BLUE)} fetching ${progressLabel}${suffix}`,
    ];
  };
}
