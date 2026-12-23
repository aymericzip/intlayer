import type { CrossFrameMessenger } from './CrossFrameMessenger';

export type CrossFrameStateOptions<T = unknown> = {
  /** Whether to broadcast state changes to other frames. Default: true */
  emit?: boolean;
  /** Whether to listen for state updates from other frames. Default: true */
  receive?: boolean;
  /**
   * Converts a value received from another frame before it is stored. Returns
   * a promise only when there is something to load: a value received or set
   * meanwhile replaces the pending one.
   */
  parseReceived?: (value: T) => T | Promise<T>;
};

/**
 * A new value, or an updater deriving it from the previous one — mirroring
 * React's `SetStateAction` so callers can use the familiar `set(prev => …)` form.
 *
 * Updaters are resolved locally before broadcasting: a function can never be
 * structured-cloned by `postMessage`, so only the resolved value crosses frames.
 */
export type CrossFrameStateAction<T> =
  | T
  | ((previousValue: T | undefined) => T);

/**
 * CrossFrameStateManager synchronizes a single named value across frames using
 * the postMessage API via CrossFrameMessenger.
 *
 * Protocol:
 *   `{key}/post` — broadcast a new value
 *   `{key}/get`  — request the current value from other frames
 *
 * Replaces useCrossFrameState across all frameworks.
 *
 * @fires change — CustomEvent<T> dispatched whenever the value changes (local set or received)
 */
export class CrossFrameStateManager<T> extends EventTarget {
  private _value: T | undefined;
  private readonly _key: string;
  private readonly _messenger: CrossFrameMessenger;
  private readonly _options: { emit: boolean; receive: boolean };
  private readonly _parseReceived: CrossFrameStateOptions<T>['parseReceived'];
  /** Counts the values, to drop a parsed one that was replaced meanwhile. */
  private _revision = 0;
  private readonly _unsubscribers: Array<() => void> = [];

  constructor(
    key: string,
    messenger: CrossFrameMessenger,
    options: CrossFrameStateOptions<T> & { initialValue?: T } = {}
  ) {
    super();
    this._key = key;
    this._messenger = messenger;
    this._options = {
      emit: options.emit ?? true,
      receive: options.receive ?? true,
    };
    this._parseReceived = options.parseReceived;
    if (options.initialValue !== undefined) {
      this._value = options.initialValue;
    }
  }

  get value(): T | undefined {
    return this._value;
  }

  /**
   * Update the value locally and broadcast it to other frames if emit is enabled.
   *
   * Accepts either a concrete value or an updater function. An updater is applied
   * against the current value first, so the function itself is never handed to
   * `postMessage` — doing so throws `DataCloneError`, since functions are not
   * structured-cloneable.
   */
  set(newValue: CrossFrameStateAction<T>): void {
    const resolvedValue =
      typeof newValue === 'function'
        ? (newValue as (previousValue: T | undefined) => T)(this._value)
        : newValue;

    this._store(resolvedValue);
    if (this._options.emit) {
      this._messenger.send(`${this._key}/post`, resolvedValue);
    }
  }

  /** Stores a value and notifies the listeners. */
  private _store(value: T): void {
    this._revision += 1;
    this._value = value;
    this.dispatchEvent(new CustomEvent<T>('change', { detail: value }));
  }

  /** Stores a value received from another frame, once parsed. */
  private _receive(data: T): void {
    const parsedValue = this._parseReceived ? this._parseReceived(data) : data;

    if (!(parsedValue instanceof Promise)) {
      this._store(parsedValue);
      return;
    }

    this._revision += 1;
    const revision = this._revision;

    parsedValue
      .then((value) => {
        if (revision === this._revision) this._store(value);
      })
      .catch((error) =>
        console.error(`[intlayer] Failed to read "${this._key}":`, error)
      );
  }

  /**
   * Start listening for incoming state updates and responding to /get requests.
   * If receive=true and no initial value is set, sends a /get to request the current value.
   */
  start(): void {
    if (this._options.receive) {
      const unsub = this._messenger.subscribe<T>(`${this._key}/post`, (data) =>
        this._receive(data)
      );
      this._unsubscribers.push(unsub);
    }

    if (this._options.emit) {
      // Respond to /get requests by broadcasting current value
      const unsub = this._messenger.subscribe(
        `${this._key}/get`,
        (_, originSenderId) => {
          if (originSenderId === this._messenger.senderId) return;
          if (this._value === undefined) return;
          this._messenger.send(`${this._key}/post`, this._value);
        }
      );
      this._unsubscribers.push(unsub);
    }

    // If receiving and no initial value, request it from other frames
    if (this._options.receive && this._value === undefined) {
      this._messenger.send(`${this._key}/get`);
    }
  }

  /** Stop all listeners. */
  stop(): void {
    for (const unsub of this._unsubscribers) unsub();
    this._unsubscribers.length = 0;
  }

  /** Broadcast the current value to all frames (useful after reconnect). */
  postCurrentValue(): void {
    if (this._value !== undefined) {
      this._messenger.send(`${this._key}/post`, this._value);
    }
  }
}
