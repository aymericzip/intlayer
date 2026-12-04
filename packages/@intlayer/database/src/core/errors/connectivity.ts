export class ConnectivityError extends Error {
  constructor(
    readonly kind: 'missing_backend' | 'backend_timeout',
    readonly message: string
  ) {
    super();
  }
}
