import { getConfiguration } from '@intlayer/config/node';
import { IntlayerBackend } from './backend';
import { ConnectivityError } from './errors/connectivity';

export class IntlayerDB {
  readonly backend: IntlayerBackend;

  constructor(options: { backendUrl?: string }) {
    if (options.backendUrl === undefined) {
      const configuration = getConfiguration();
      if (configuration.editor.backendURL === undefined) {
        throw new ConnectivityError(
          'missing_backend',
          'To use the database you must configure a backend in the configuration at editor.backendUrl'
        );
      } else {
        options.backendUrl = configuration.editor.backendURL;
      }
    }
    console.log(options);
    this.backend = new IntlayerBackend(options.backendUrl);
  }
}
