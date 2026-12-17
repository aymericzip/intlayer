import { getFlagStore } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import type { ReactiveController, ReactiveControllerHost } from 'lit';

/**
 * Reactive controller reading `getSnapshot()`: updates the host when the
 * snapshot changes, while the host is connected.
 */
class FlagSnapshotController<Snapshot> implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private readonly getSnapshot: () => Snapshot;
  private unsubscribe: (() => void) | undefined;
  private lastSnapshot: Snapshot;

  constructor(host: ReactiveControllerHost, getSnapshot: () => Snapshot) {
    this.host = host;
    this.getSnapshot = getSnapshot;
    this.lastSnapshot = getSnapshot();
    host.addController(this);
  }

  /** Current snapshot. */
  protected read(): Snapshot {
    return this.getSnapshot();
  }

  hostConnected(): void {
    const updateOnChange = () => {
      const snapshot = this.getSnapshot();

      if (Object.is(snapshot, this.lastSnapshot)) return;

      this.lastSnapshot = snapshot;
      this.host.requestUpdate();
    };

    this.unsubscribe = getFlagStore().subscribe(updateOnChange);
    // A change may have landed while the host was disconnected
    updateOnChange();
  }

  hostDisconnected(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }
}

/** Value of one feature flag, updating its host when the flag changes. */
export class FlagController<Key extends FlagKey> extends FlagSnapshotController<
  FlagValueOf<Key>
> {
  constructor(host: ReactiveControllerHost, key: Key) {
    super(host, () => getFlagStore().getValue(key) as FlagValueOf<Key>);
  }

  /** Current value of the flag. */
  get value(): FlagValueOf<Key> {
    return this.read();
  }
}

/** Values of every feature flag, updating its host when any flag changes. */
export class FlagsController extends FlagSnapshotController<FlagRegistryValues> {
  constructor(host: ReactiveControllerHost) {
    super(host, () => getFlagStore().getValues() as FlagRegistryValues);
  }

  /** Current values, by key. */
  get values(): FlagRegistryValues {
    return this.read();
  }
}

/**
 * Value of a feature flag declared in `intlayer.config.ts`. The host
 * re-renders when this flag changes: live sync (`intlayer live`) or CMS edit.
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
