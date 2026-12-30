/**
 * What the framework packages load in the browser. Kept apart from the package
 * root, whose other exports a dynamic `import()` would add to the chunk.
 */
export { getGlobalAnalyticsClient } from './core/globalManager';
export { identifyUser } from './core/identity';
export {
  initAnalyticsClient,
  stopAnalyticsClient,
} from './core/initAnalyticsClient';
export { buildContentExposure } from './events/contentExposure';
