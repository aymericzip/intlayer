import { log } from '@intlayer/config/built';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getPrefix, v, x } from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import { LiveLogRenderer } from '../utils/liveLogRenderer';
import type { DictionariesStatus } from './loadDictionaries';

/** Identifies one dictionary entry across status updates. */
export const getDictionaryStatusId = ({
  type,
  dictionaryKey,
  localId,
}: Pick<DictionariesStatus, 'type' | 'dictionaryKey' | 'localId'>): string =>
  `${type}|${dictionaryKey}|${localId ?? ''}`;

/** Line of a local source: declarations, or a rule of `content`. */
type SourceProgress = {
  name: string;
  /** Dictionaries of the source, `undefined` until the first one is known. */
  total?: number;
  done: number;
  error?: string;
  statuses: Map<string, DictionariesStatus>;
};

const isDeclarationDone = ({ status }: DictionariesStatus): boolean =>
  status === 'built' || status === 'error';

export class DictionariesLogger {
  /** Local sources, in the order they are loaded. */
  private sources = new Map<string, SourceProgress>();
  /** Status of the remote dictionaries. */
  private statuses = new Map<string, DictionariesStatus>();
  private readonly renderer = new LiveLogRenderer((spinnerFrame) =>
    this.getLines(spinnerFrame)
  );
  private readonly prefix: string;
  private remoteCheckInProgress = false;
  private expectRemote = false;
  private remoteError: string | undefined;
  private pluginTotal = 0;
  private pluginDone = 0;
  private pluginNames: string[] = [];
  private pluginError: string | undefined;

  constructor() {
    this.prefix = getPrefix(log?.prefix) ?? '';
  }

  setExpectRemote(expect: boolean) {
    this.expectRemote = expect;
  }

  startRemoteCheck() {
    if (this.renderer.finished) return;
    this.remoteCheckInProgress = true;
    this.startSpinner();
    this.render();
  }

  stopRemoteCheck() {
    this.remoteCheckInProgress = false;
  }

  /** Shows a local source, before its dictionaries are known. */
  startSource(sourceId: string, name: string) {
    if (this.renderer.finished) return;
    this.sources.set(sourceId, { name, done: 0, statuses: new Map() });
    this.renderProgress();
  }

  /** Updates the progress of a source from the status of its dictionaries. */
  updateSource(sourceId: string, newStatuses: DictionariesStatus[]) {
    const source = this.sources.get(sourceId);

    if (this.renderer.finished || !source) return;

    for (const status of newStatuses) {
      const statusId = getDictionaryStatusId(status);
      const previousStatus = source.statuses.get(statusId);

      source.done +=
        Number(isDeclarationDone(status)) -
        Number(
          previousStatus !== undefined && isDeclarationDone(previousStatus)
        );
      source.statuses.set(statusId, status);
    }

    source.total = source.statuses.size;
    this.renderProgress();
  }

  /** Marks a source as loaded, with the number of its dictionaries. */
  finishSource(sourceId: string, total: number) {
    const source = this.sources.get(sourceId);

    if (this.renderer.finished || !source) return;

    source.total = total;
    source.done = total;
    this.renderProgress();
  }

  setSourceError(sourceId: string, error: Error) {
    const source = this.sources.get(sourceId);

    if (this.renderer.finished || !source) return;

    source.error = extractErrorMessage(error);
    this.renderProgress();
  }

  updateRemote(newStatuses: DictionariesStatus[]) {
    if (this.renderer.finished) return;
    for (const status of newStatuses) {
      this.statuses.set(getDictionaryStatusId(status), status);
    }

    this.renderProgress();
  }

  private renderProgress() {
    // If we expect remote fetch later, avoid rendering a local-only line first
    if (
      this.expectRemote &&
      !this.remoteCheckInProgress &&
      this.statuses.size === 0
    ) {
      // Do not start spinner or render yet; wait until remote check starts
      return;
    }

    this.startSpinner();
    this.render();
  }

  finish() {
    // Render final state and keep it visible
    this.renderer.finish();
  }

  private startSpinner() {
    this.renderer.startSpinner();
  }

  private render() {
    this.renderer.render();
  }

  public setRemoteError = (error?: Error) => {
    this.remoteError = extractErrorMessage(error);
    // Avoid rendering a transient remote-only line while the remote check flag is still true
    // Ensure local + remote are rendered together after a failure
    this.stopRemoteCheck();
    this.render();
  };

  /**
   * Register the names of the plugins providing dictionaries.
   * They are displayed next to the plugin progress counters, e.g.
   * `Plugin content: 6/6 (sync-json, load-po)`.
   *
   * @param names - Names of the plugins exposing a `loadDictionaries` hook
   */
  setPluginNames(names: string[]) {
    if (this.renderer.finished) return;
    // Guard against plugins declared without a name at runtime
    this.pluginNames = names.filter((name) => Boolean(name));
    this.render();
  }

  setPluginTotal(total: number) {
    if (this.renderer.finished) return;
    this.pluginTotal = total;
    if (total > 0) {
      this.startSpinner();
    }
    this.render();
  }

  setPluginDone(done: number) {
    if (this.renderer.finished) return;
    this.pluginDone = done;
    this.render();
  }

  /**
   * Flag the plugin line as errored.
   *
   * @param error - Error thrown while loading the plugin dictionaries
   * @param pluginName - Name of the plugin that threw, prefixed to the message
   */
  setPluginError(error?: Error, pluginName?: string) {
    if (this.renderer.finished) return;
    const errorMessage = extractErrorMessage(error);
    this.pluginError = pluginName
      ? `${pluginName}: ${errorMessage}`
      : errorMessage;
    this.render();
  }

  /** `✓ ICU messages: 19/19`, a spinner until the source is loaded. */
  private getProgressLine(
    name: string,
    { done, total, error }: Pick<SourceProgress, 'done' | 'total' | 'error'>,
    spinnerFrame: string
  ): string {
    if (error) {
      return `${this.prefix} ${x} ${name}: ${colorize(error, ANSIColors.RED)}`;
    }

    const clock = colorize(spinnerFrame, ANSIColors.BLUE);

    if (total === undefined) return `${this.prefix} ${clock} ${name}`;

    const isDone = done === total;

    return `${this.prefix} ${isDone ? v : clock} ${name}: ${colorize(`${done}`, isDone ? ANSIColors.GREEN : ANSIColors.BLUE)}${colorize(`/${total}`, ANSIColors.GREY)}`;
  }

  private getLines(spinnerFrame: string): string[] {
    const { remoteTotal, remoteDone, pluginTotal, pluginDone } =
      this.computeProgress();
    const clock = colorize(spinnerFrame, ANSIColors.BLUE);
    const lines: string[] = [];

    const suppressLocalWhileCheckingRemote =
      this.expectRemote && this.remoteCheckInProgress && remoteTotal === 0;

    if (!suppressLocalWhileCheckingRemote) {
      for (const source of this.sources.values()) {
        lines.push(this.getProgressLine(source.name, source, spinnerFrame));
      }
    }

    // Single remote line: show error, check, or progress counts
    if (remoteTotal > 0 || this.remoteCheckInProgress || this.remoteError) {
      if (remoteTotal === 0 && !this.remoteError) {
        lines.push(
          `${this.prefix} ${clock} Remote content: ${colorize('Check server', ANSIColors.BLUE)}`
        );
      } else {
        lines.push(
          this.getProgressLine(
            'Remote content',
            { done: remoteDone, total: remoteTotal, error: this.remoteError },
            spinnerFrame
          )
        );
      }
    }

    // Plugin line: show error or progress counts, suffixed by the plugin names
    if (pluginTotal > 0 || this.pluginError) {
      const pluginNamesSuffix =
        this.pluginNames.length > 0
          ? colorize(` (${this.pluginNames.join(', ')})`, ANSIColors.GREY)
          : '';

      const pluginLine = this.getProgressLine(
        'Plugin content',
        { done: pluginDone, total: pluginTotal, error: this.pluginError },
        spinnerFrame
      );

      lines.push(
        this.pluginError ? pluginLine : `${pluginLine}${pluginNamesSuffix}`
      );
    }

    return lines;
  }

  private computeProgress() {
    const remoteStatuses = [...this.statuses.values()];

    return {
      remoteTotal: remoteStatuses.length,
      remoteDone: remoteStatuses.filter(({ status }) =>
        ['fetched', 'imported', 'error'].includes(status)
      ).length,
      pluginTotal: this.pluginTotal,
      pluginDone: this.pluginDone,
    } as const;
  }
}
