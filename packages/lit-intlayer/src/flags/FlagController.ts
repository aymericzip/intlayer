import {
  getDecidedHydrationFlags,
  getFlagStore,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { getIntlayerClient } from '../client/installIntlayer';

/** Values served to the visitor of the page, the client locale included. */
const getVisitorFlagValues = (): FlagRegistryValues =>
  getVisitorFlags({ locale: getIntlayerClient().locale as string });

/**
 * Reactive controller reading `getSnapshot()`: updates the host when the
 * snapshot changes, while the host is connected. Until the first update, it
 * reads the values the server rendered, so hydration matches them.
 */
class FlagSnapshotController<Snapshot> implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private readonly getSnapshot: () => Snapshot;
  private readonly getHydrationSnapshot: () => Snapshot;
  private unsubscribers: (() => void)[] = [];
  private lastSnapshot: Snapshot;
  private hasUpdated = false;

  constructor(
    host: ReactiveControllerHost,
    getSnapshot: () => Snapshot,
    getHydrationSnapshot: () => Snapshot
  ) {
    this.host = host;
    this.getSnapshot = getSnapshot;
    this.getHydrationSnapshot = getHydrationSnapshot;
    this.lastSnapshot = getHydrationSnapshot();
    host.addController(this);
  }

  /** Current snapshot, or the hydration one before the first update. */
  protected read(): Snapshot {
    return this.hasUpdated ? this.getSnapshot() : this.getHydrationSnapshot();
  }

  private readonly updateOnChange = (): void => {
    const snapshot = this.getSnapshot();

    if (Object.is(snapshot, this.lastSnapshot)) return;

    this.lastSnapshot = snapshot;
    this.host.requestUpdate();
  };

  hostConnected(): void {
    this.unsubscribers = [
      getFlagStore().subscribe(this.updateOnChange),
      // A rule may target the locale
      getIntlayerClient().subscribe(this.updateOnChange),
    ];
    // A change may have landed while the host was disconnected
    if (this.hasUpdated) this.updateOnChange();
  }

  hostUpdated(): void {
    if (this.hasUpdated) return;

    // Hydrated: render the current values when they differ. Requested once
    // the update completed: from `updated()`, Lit warns `change-in-update`
    this.hasUpdated = true;
    queueMicrotask(this.updateOnChange);
  }

  hostDisconnected(): void {
    for (const unsubscribe of this.unsubscribers) unsubscribe();
    this.unsubscribers = [];
  }
}

/** Value of one feature flag, updating its host when the flag changes. */
export class FlagController<Key extends FlagKey> extends FlagSnapshotController<
  FlagValueOf<Key>
> {
  constructor(host: ReactiveControllerHost, key: Key) {
    super(
      host,
      () => getVisitorFlagValues()[key] as FlagValueOf<Key>,
      () => getDecidedHydrationFlags()[key] as FlagValueOf<Key>
    );
  }

  /** Current value of the flag. */
  get value(): FlagValueOf<Key> {
    return this.read();
  }
}

/** Values of every feature flag, updating its host when any flag changes. */
export class FlagsController extends FlagSnapshotController<FlagRegistryValues> {
  constructor(host: ReactiveControllerHost) {
    super(host, getVisitorFlagValues, getDecidedHydrationFlags);
  }

  /** Current values, by key. */
  get values(): FlagRegistryValues {
    return this.read();
  }
}

/**
 * Value of a feature flag declared in `intlayer.config.ts`. The host
 * re-renders when this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
 *
 * @param host - The LitElement (or any ReactiveControllerHost).
 * @param key - Key of the flag.
 *
 * @example
 * ```ts
 * class PricingTable extends LitElement {
 *   private layout = useFlag(this, 'pricing-layout');
 *
 *   render() {
 *     return html`<div class=${this.layout.value}></div>`;
 *   }
 * }
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  host: ReactiveControllerHost,
  key: Key
): FlagController<Key> => new FlagController(host, key);

/**
 * Values of every feature flag, by key. The host re-renders when any flag
 * changes.
 *
 * @param host - The LitElement (or any ReactiveControllerHost).
 *
 * @example
 * ```ts
 * private flags = useFlags(this); // this.flags.values
 * ```
 */
export const useFlags = (host: ReactiveControllerHost): FlagsController =>
  new FlagsController(host);
