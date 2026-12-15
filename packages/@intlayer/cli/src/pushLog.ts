import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeNumber } from '@intlayer/config/logger';
import { LiveLogRenderer } from '@intlayer/engine/utils';

export type PushStatus = {
  dictionaryKey: string;
  /** Tells apart declarations that share a key. */
  localId?: string;
  status:
    | 'pending'
    | 'pushing'
    | 'pushed'
    | 'modified'
    | 'up-to-date'
    | 'error';
  errorMessage?: string;
};

/** Identifies one pushed declaration across status updates. */
const getPushStatusId = ({ dictionaryKey, localId }: PushStatus): string =>
  `${dictionaryKey}|${localId ?? ''}`;

/** Live progress line of `intlayer push`, one count per declaration. */
export class PushLogger {
  private readonly statuses = new Map<string, PushStatus>();
  private readonly renderer = new LiveLogRenderer((spinnerFrame) =>
    this.getLines(spinnerFrame)
  );

  update = (newStatuses: PushStatus[]): void => {
    if (this.renderer.finished) return;

    for (const status of newStatuses) {
      this.statuses.set(getPushStatusId(status), status);
    }

    this.renderer.startSpinner();
    this.renderer.render();
  };

  finish = (): void => this.renderer.finish();

  private getLines = (spinnerFrame: string): string[] => {
    const statuses = [...this.statuses.values()];
    const countStatus = (status: PushStatus['status']): number =>
      statuses.filter((pushStatus) => pushStatus.status === status).length;

    const pushed = countStatus('pushed');
    const modified = countStatus('modified');
    const upToDate = countStatus('up-to-date');
    const errors = countStatus('error');
    const done = pushed + modified + upToDate + errors;
    const total = statuses.length;

    const details: string[] = [];
    if (pushed > 0) details.push(`new: ${colorizeNumber(pushed)}`);
    if (modified > 0) details.push(`modified: ${colorizeNumber(modified)}`);
    if (upToDate > 0)
      details.push(
        colorize(`up-to-date: ${colorizeNumber(upToDate)}`, ANSIColors.GREY)
      );
    if (errors > 0)
      details.push(
        colorize(`errors: ${colorizeNumber(errors)}`, ANSIColors.RED)
      );

    const progressLabel = `dictionaries: ${colorizeNumber(done)}/${colorizeNumber(total)}`;
    const suffix = details.length > 0 ? ` (${details.join(', ')})` : '';

    if (done === total) {
      const icon =
        errors > 0
          ? colorize('✖', ANSIColors.RED)
          : colorize('✔', ANSIColors.GREEN);
      return [`${icon} pushed ${progressLabel}${suffix}`];
    }

    return [
      `${colorize(spinnerFrame, ANSIColors.BLUE)} pushing ${progressLabel}${suffix}`,
    ];
  };
}
