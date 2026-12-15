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

export class DictionariesLogger {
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

  update(newStatuses: DictionariesStatus[]) {
    if (this.renderer.finished) return;
    for (const status of newStatuses) {
      this.statuses.set(getDictionaryStatusId(status), status);
    }

    // If we expect remote fetch later, avoid rendering a local-only line first
    const { remoteTotal } = this.computeProgress();
    if (this.expectRemote && !this.remoteCheckInProgress && remoteTotal === 0) {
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

  private getLines(spinnerFrame: string): string[] {
    const {
      localTotal,
      localDone,
      remoteTotal,
      remoteDone,
      pluginTotal,
      pluginDone,
    } = this.computeProgress();

    const clock = colorize(spinnerFrame, ANSIColors.BLUE);
    const lines: string[] = [];

    const isLocalDone = localDone === localTotal;
    const isRemoteDone = remoteDone === remoteTotal;
    const isPluginDone = pluginDone === pluginTotal;

    const suppressLocalWhileCheckingRemote =
      this.expectRemote && this.remoteCheckInProgress && remoteTotal === 0;

    if (!suppressLocalWhileCheckingRemote) {
      if (isLocalDone) {
        lines.push(
          `${this.prefix} ${v} Local content: ${colorize(`${localDone}`, ANSIColors.GREEN)}${colorize(`/${localTotal}`, ANSIColors.GREY)}`
        );
      } else {
        lines.push(
          `${this.prefix} ${clock} Local content: ${colorize(`${localDone}`, ANSIColors.BLUE)}${colorize(`/${localTotal}`, ANSIColors.GREY)}`
        );
      }
    }

    // Single remote line: show error, check, or progress counts
    if (remoteTotal > 0 || this.remoteCheckInProgress || this.remoteError) {
      if (this.remoteError) {
        lines.push(
          `${this.prefix} ${x} Remote content: ${colorize(
            this.remoteError,
            ANSIColors.RED
          )}`
        );
      } else if (remoteTotal === 0) {
        lines.push(
          `${this.prefix} ${clock} Remote content: ${colorize('Check server', ANSIColors.BLUE)}`
        );
      } else if (isRemoteDone) {
        lines.push(
          `${this.prefix} ${v} Remote content: ${colorize(`${remoteDone}`, ANSIColors.GREEN)}${colorize(`/${remoteTotal}`, ANSIColors.GREY)}`
        );
      } else {
        lines.push(
          `${this.prefix} ${clock} Remote content: ${colorize(`${remoteDone}`, ANSIColors.BLUE)}${colorize(`/${remoteTotal}`, ANSIColors.GREY)}`
        );
      }
    }

    // Plugin line: show error or progress counts, suffixed by the plugin names
    if (pluginTotal > 0 || this.pluginError) {
      const pluginNamesSuffix =
        this.pluginNames.length > 0
          ? colorize(` (${this.pluginNames.join(', ')})`, ANSIColors.GREY)
          : '';

      if (this.pluginError) {
        lines.push(
          `${this.prefix} ${x} Plugin content: ${colorize(
            this.pluginError,
            ANSIColors.RED
          )}`
        );
      } else if (isPluginDone) {
        lines.push(
          `${this.prefix} ${v} Plugin content: ${colorize(`${pluginDone}`, ANSIColors.GREEN)}${colorize(`/${pluginTotal}`, ANSIColors.GREY)}${pluginNamesSuffix}`
        );
      } else {
        lines.push(
          `${this.prefix} ${clock} Plugin content: ${colorize(`${pluginDone}`, ANSIColors.BLUE)}${colorize(`/${pluginTotal}`, ANSIColors.GREY)}${pluginNamesSuffix}`
        );
      }
    }

    return lines;
  }

  private computeProgress() {
    const statuses = [...this.statuses.values()];
    const countStatuses = (
      type: DictionariesStatus['type'],
      doneStatuses?: DictionariesStatus['status'][]
    ): number =>
      statuses.filter(
        (status) =>
          status.type === type &&
          (!doneStatuses || doneStatuses.includes(status.status))
      ).length;

    return {
      localTotal: countStatuses('local'),
      localDone: countStatuses('local', ['built', 'error']),
      remoteTotal: countStatuses('remote'),
      remoteDone: countStatuses('remote', ['fetched', 'imported', 'error']),
      pluginTotal: this.pluginTotal,
      pluginDone: this.pluginDone,
    } as const;
  }
}
