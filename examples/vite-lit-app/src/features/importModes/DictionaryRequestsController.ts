import type { ReactiveController, ReactiveControllerHost } from 'lit';

/** Tells whether a request path loads the dictionary under watch. */
export type RequestMatcher = (path: string) => boolean;

/**
 * Paths of the network requests accepted by `matchesRequest`, such as the
 * chunks of a dynamic dictionary. Read from the Resource Timing API while the
 * host is connected.
 */
export class DictionaryRequestsController implements ReactiveController {
  /** Matching paths, in the order they were first requested. */
  paths: string[] = [];

  private observer?: PerformanceObserver;

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly matchesRequest: RequestMatcher
  ) {
    host.addController(this);
  }

  private readonly addEntries = (entries: PerformanceEntryList): void => {
    const matchingPaths = entries
      .map((entry) => new URL(entry.name).pathname)
      .filter(this.matchesRequest);

    if (matchingPaths.length === 0) return;

    this.paths = [...new Set([...this.paths, ...matchingPaths])];
    this.host.requestUpdate();
  };

  hostConnected(): void {
    this.addEntries(performance.getEntriesByType('resource'));

    this.observer = new PerformanceObserver((list) =>
      this.addEntries(list.getEntries())
    );
    this.observer.observe({ type: 'resource' });
  }

  hostDisconnected(): void {
    this.observer?.disconnect();
  }
}
