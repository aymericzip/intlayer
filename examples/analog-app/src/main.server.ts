import '@angular/platform-server/init';
import { render } from '@analogjs/router/server';
import { App } from './app/app';
import { config } from './app/app.config.server';

/** Renders a URL on the server, for each request and each pre-rendered page. */
export default render(App, config);
