export {
  STRATEGIES,
  STRATEGY_NO_PREFIX,
  STRATEGY_PREFIX,
  STRATEGY_PREFIX_AND_DEFAULT,
  STRATEGY_PREFIX_EXCEPT_DEFAULT,
} from './constants';
export { nuxtjsI18nModule as default, nuxtjsI18nModule } from './module';
export type {
  ConfigLoader,
  I18nRoute,
  LocaleHeadFunction,
  LocaleLoader,
  LocalePathFunction,
  LocaleRouteFunction,
  LocalizedRoute,
  RouteBaseNameFunction,
  RouteLocationGeneric,
  SetI18nParamsFunction,
  SwitchLocalePathFunction,
} from './types';

export type * from '@nuxtjs/i18n';
