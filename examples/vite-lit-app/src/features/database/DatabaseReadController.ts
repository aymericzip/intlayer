import {
  isServer,
  type ReactiveController,
  type ReactiveControllerHost,
} from 'lit';

/** State of a read: pending, resolved or failed. */
export type DatabaseReadState<Result> =
  | { status: 'loading' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/**
 * Runs a database read and runs it again when its key changes. A response that
 * arrives after the key changed is dropped. Reads run in the browser only:
 * the pre-rendered page shows the loading state.
 */
export class DatabaseReadController<Result> implements ReactiveController {
  /** State of the read of the current key. */
  state: DatabaseReadState<Result> = { status: 'loading' };

  private readKey?: string;

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  /**
   * Starts `read` when `readKey` differs from the last one. Call it from
   * `willUpdate`, with every input of the read in its key.
   *
   * @param readKey - Identifies the read, such as `post:${postId}:${locale}`.
   * @param read - The read, such as `() => db.blogPost.get(postId, { locale })`.
   */
  run(readKey: string, read: () => Promise<Result>): void {
    if (isServer || readKey === this.readKey) return;

    this.readKey = readKey;
    this.state = { status: 'loading' };

    read().then(
      (data) => this.settle(readKey, { status: 'success', data }),
      (error: unknown) => this.settle(readKey, { status: 'error', error })
    );
  }

  private settle(readKey: string, state: DatabaseReadState<Result>): void {
    if (readKey !== this.readKey) return;

    this.state = state;
    this.host.requestUpdate();
  }

  hostDisconnected(): void {
    // Read again when connected anew
    this.readKey = undefined;
  }
}
