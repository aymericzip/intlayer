import { internationalization } from '@intlayer/config/built';
import type { LocaleRouteSegment } from '@intlayer/types/config';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { RoutingOptions } from './getPrefix';
import {
  createDestinationLocalizer,
  DEFAULT_DESTINATION_KEYS,
  type DestinationLocalizer,
  isPlainObject,
} from './localizeDestination';
import { type Href, type LocalizedHref, localizeHref } from './localizeHref';
import {
  createPairCache,
  getGlobalLocale,
  isFixedProperty,
  type LocaleGetter,
} from './localizeNavigation';
import { getNativeTarget, setNativeTarget } from './nativeTarget';
import { createRoutePattern } from './routePattern';

/** What a custom {@link LocalizeMapper} receives besides the value. */
export type LocalizeContext = {
  /** The locale the value is localized for */
  locale: LocalesValues;
  /** Localizes a destination for {@link LocalizeContext.locale} */
  localizeHref: <T extends Href | null | undefined>(
    href: T
  ) => LocalizedHref<T>;
};

/**
 * Rewrites what a localized target receives: the props of a component, or the
 * first argument of a function (including the functions it returns).
 */
export type LocalizeMapper = (
  value: unknown,
  context: LocalizeContext
) => unknown;

export type LocalizeOptions = RoutingOptions & {
  /** Locale to localize for, instead of the current one. */
  locale?: LocalesValues;
  /**
   * Keys of props and option objects holding a destination.
   * @default ['to', 'href']
   */
  keys?: readonly string[];
  /**
   * Route parameter holding the locale in route patterns (`'/{-$locale}/about'`,
   * `'/:locale/about'`): such destinations are kept, and the locale is set
   * in their `params` instead.
   * @default the parameter of `prefix` (`'{-$lang}'` → `'lang'`), else `'locale'`
   */
  localeParam?: string;
  /**
   * Route segment holding the locale, prepended to absolute destinations, for
   * routers taking route patterns: with `'{-$locale}'`, `'/about'` goes to
   * `'/{-$locale}/about'`. Localized components then type `to` with or
   * without it.
   */
  prefix?: LocaleRouteSegment;
  /** Replaces the automatic localization of the props / first argument. */
  map?: LocalizeMapper;
};

/**
 * `Path` without its leading `Prefix` route segment: with `'{-$locale}'`,
 * `'/{-$locale}/about'` → `'/about'` and `'/{-$locale}'` → `'/'`.
 */
export type StripRoutePrefix<Path, Prefix extends string> = Path extends
  | `/${Prefix}`
  | `/${Prefix}/`
  ? '/'
  : Path extends `/${Prefix}/${infer Rest}`
    ? `/${Rest}`
    : Path;

/**
 * `params` / `search` of a destination written without its prefix: the types
 * cannot tell its route from `to`, so they stay open.
 */
type PrefixedRouteValues =
  | true
  | Record<string, unknown>
  | ((previous: Record<string, unknown>) => Record<string, unknown>);

/**
 * Props of a component localized with a route `Prefix`: `to` takes its
 * destinations `To` with or without the prefix (and suggests both), and
 * `params` / `search` stay open.
 *
 * `To` is inferred apart from `Props`, and the other props are remapped
 * without `to`, `params` and `search`: generic components (TanStack Router's
 * `Link`) still infer `to`, and accept a computed `string`.
 */
export type WithOptionalRoutePrefix<Props, To, Prefix extends string> = {
  [
    Key in keyof Props as Key extends 'to' | 'params' | 'search' ? never : Key
  ]: Props[Key];
} & {
  to?: StripRoutePrefix<To, Prefix> | To;
  params?: PrefixedRouteValues;
  search?: PrefixedRouteValues;
};

/** Prop a localized component accepts to localize for another locale. */
export type LocaleOverrideProps = {
  /** Locale to localize the destination for, instead of the current one */
  locale?: LocalesValues;
};

/** Component returned by `localize(Component)`: same props, plus `locale`. */
export type LocalizedComponent<Props extends object, Result> = (
  props: Props & LocaleOverrideProps
) => Result;

/**
 * Destination object of a localized function: the native one plus `locale`.
 * With a route `Prefix`, `to` also takes its routes without the prefix.
 */
type LocalizedDestination<Options, Prefix extends string> = [Prefix] extends [
  never,
]
  ? Options & Required<LocaleOverrideProps>
  : WithOptionalRoutePrefix<
      Options,
      Options extends { to?: infer To } ? To : never,
      Prefix
    > &
      LocaleOverrideProps;

/** Whether `Fn` takes a destination object first (`navigate({ to })`). */
type TakesDestinationObject<Fn> = Fn extends (
  options: infer Options,
  ...rest: infer _Rest
) => unknown
  ? [Options] extends [readonly unknown[]]
    ? false
    : [Options] extends [object]
      ? true
      : false
  : false;

/**
 * `Fn`, also callable with a `locale` in its destination object to localize
 * for another locale (`navigate({ to: '/about', locale: 'fr' })`). Functions
 * not taking an object first (`navigate('/about')`) keep their type.
 *
 * An intersection, so the native signature comes first and keeps its type
 * parameters (TanStack Router's route checking) for calls without `locale`.
 */
export type WithLocaleArgument<Fn, Prefix extends string = never> =
  TakesDestinationObject<Fn> extends true
    ? Fn extends (options: infer Options, ...rest: infer Rest) => infer Return
      ? Fn &
          ((
            options: LocalizedDestination<Options, Prefix>,
            ...rest: Rest
          ) => Return)
      : Fn
    : Fn;

/** Keys of the methods of `Value` taking a destination object. */
type DestinationMethodKeys<Value> = {
  [Key in keyof Value]-?: TakesDestinationObject<Value[Key]> extends true
    ? Key
    : never;
}[keyof Value];

/** Whether `Value` is, or holds, a function taking a destination object. */
type HasDestinations<Value> = Value extends abstract new (
  ...args: never[]
) => unknown
  ? false
  : Value extends (...args: never[]) => unknown
    ? TakesDestinationObject<Value>
    : Value extends object
      ? [DestinationMethodKeys<Value>] extends [never]
        ? false
        : true
      : false;

/**
 * What a localized hook returns, or a localized function or object: its
 * functions and methods taking a destination object also take a `locale`.
 * Anything else (classes, paths, objects without such methods) keeps its type.
 */
export type WithLocaleDestinations<Value, Prefix extends string = never> =
  HasDestinations<Value> extends true
    ? Value extends (...args: never[]) => unknown
      ? WithLocaleArgument<Value, Prefix>
      : Value & {
          [Key in DestinationMethodKeys<Value>]: WithLocaleArgument<
            Value[Key],
            Prefix
          >;
        }
    : Value;

/**
 * Arguments of a hook, or none when they cannot be inferred: the parameters
 * of some generic hooks (TanStack Router's `useNavigate`) do not infer once
 * their type parameters are erased.
 */
type HookArguments<Hook> = Hook extends (...args: infer Args) => unknown
  ? Args
  : [];

/**
 * A hook (`useNavigate`, `useRouter`) whose result takes a `locale` in its
 * destination objects. Hooks rendering an `Element` (components without
 * props) keep their type. The native signature stays callable with explicit
 * type arguments.
 */
export type LocalizedHook<
  Hook,
  Element = never,
  Prefix extends string = never,
> = Hook extends (...args: never[]) => infer Result
  ? [Result] extends [Element]
    ? Hook
    : HasDestinations<Result> extends true
      ? ((
          ...args: HookArguments<Hook>
        ) => WithLocaleDestinations<Result, Prefix>) &
          Hook
      : Hook
  : Hook;

/**
 * Signature of `localize`, for a framework rendering `Element`: functions and
 * objects keep their type, components get a `locale` prop. The overloads keep
 * the type parameters of generic targets (TanStack Router's `Link`).
 * `Segment` lists the route segments suggested for `prefix`, those of the
 * framework's routers taking route patterns.
 */
export type Localize<Element = never, Segment extends string = never> = {
  /**
   * Callable without arguments (`useNavigate`, `useRouter`): same type, and
   * what it returns takes a `locale` in its destination objects. The guard is
   * an intersection, not a constraint: a function-type constraint would fix
   * the type parameters of generic hooks.
   */
  <Target, const Prefix extends LocaleRouteSegment<Segment> = never>(
    target: Target & (Target extends () => unknown ? unknown : never),
    options?: LocalizeOptions & { prefix?: Prefix }
  ): LocalizedHook<Target, Element, Prefix>;
  <Target>(
    target: Target & (Target extends () => unknown ? unknown : never),
    options: LocalizeMapper
  ): LocalizedHook<Target, Element>;
  /**
   * A component or a function taking `{ to }` (`navigate`), with a route
   * `prefix` (`'{-$locale}'`): `to` takes and suggests its routes with or
   * without the prefix (`'/about'`).
   */
  <
    Props extends object,
    To,
    Result,
    const Prefix extends LocaleRouteSegment<Segment>,
  >(
    target: (props: Props & { to?: To }) => Result,
    options: LocalizeOptions & { prefix: Prefix }
  ): LocalizedComponent<WithOptionalRoutePrefix<Props, To, Prefix>, Result>;
  /** A component: same props, plus a `locale` prop. */
  <Props extends object, Result extends Element>(
    target: (props: Props) => Result,
    options?: LocalizeOptions | LocalizeMapper
  ): LocalizedComponent<Props, Result>;
  /**
   * A navigation function or a router object: same type, also taking a
   * `locale` in its destination objects.
   */
  <Target>(
    target: Target,
    options?: LocalizeOptions | LocalizeMapper
  ): WithLocaleDestinations<Target>;
};

/** Tools a {@link LocalizeBinding} wraps components with. */
export type LocalizeTools = {
  /** Wraps a function called where the binding reads its locale (render, setup). */
  wrapFunction: <Fn extends (...args: never[]) => unknown>(target: Fn) => Fn;
  /** Localizes `target` with the same options (nested component types). */
  localize: <T>(target: T) => T;
  /** Localizes one value (props, argument) for the locale `getLocale` gives. */
  localizeValue: (value: unknown, getLocale: LocaleGetter) => unknown;
};

/** How a framework gives its locale to {@link createLocalize}. */
export type LocalizeBinding = {
  /**
   * Called where a localized function is called (render of a component, call
   * of a hook during render, setup): returns the getter its values, and the
   * functions it returns, are localized with.
   */
  useLocaleGetter?: () => LocaleGetter;
  /**
   * Locale read outside render: localized objects (router instances), and
   * functions when there is no `useLocaleGetter`. Defaults to the global
   * locale (ambient → storage → default).
   */
  getLocale?: LocaleGetter;
  /**
   * Wraps component types the framework does not call as plain functions
   * (React `forwardRef` / `memo`, class components, Vue component objects).
   * Returns `undefined` for anything else.
   */
  wrapComponent?: (target: object, tools: LocalizeTools) => object | undefined;
  /**
   * Localizes objects through a view instead of a copy, for frameworks whose
   * props are reactive getters (Solid): the view reads the destination keys
   * of `source` through `localizeObject` at each access.
   */
  viewObject?: (
    source: Record<string, unknown>,
    destinationKeys: readonly string[],
    localizeObject: (object: Record<string, unknown>) => Record<string, unknown>
  ) => Record<string, unknown>;
};

/**
 * Whether a value returned by a localized function is wrapped in turn: the
 * functions and objects carrying navigation methods (`navigate`, a router),
 * not elements, promises, refs or built-ins.
 */
const isWrappable = (value: unknown): value is object => {
  if (typeof value === 'function') return true;
  if (typeof value !== 'object' || value === null) return false;
  if (Object.prototype.toString.call(value) !== '[object Object]') return false;
  if (typeof (value as PromiseLike<unknown>).then === 'function') return false;

  // React elements, Vue vnodes and refs
  return !(
    '$$typeof' in value ||
    '__v_isVNode' in value ||
    '__v_isRef' in value
  );
};

const ROUTING_KEYS = [
  'locales',
  'defaultLocale',
  'mode',
  'rewrite',
  'domains',
  'currentDomain',
] as const satisfies readonly (keyof RoutingOptions)[];

type ResolvedOptions = Pick<LocalizeOptions, 'locale' | 'map'> & {
  /**
   * The routing overrides only: `getLocalizedPath` skips its cache when given
   * any other option.
   */
  routing: RoutingOptions;
  localizeDestination: DestinationLocalizer;
};

const resolveOptions = (
  options: LocalizeOptions | LocalizeMapper = {}
): ResolvedOptions => {
  const {
    keys = DEFAULT_DESTINATION_KEYS,
    localeParam,
    locale,
    prefix,
    map,
    ...rest
  } = typeof options === 'function' ? { map: options } : options;
  const routing: RoutingOptions = Object.fromEntries(
    ROUTING_KEYS.filter((key) => rest[key] !== undefined).map((key) => [
      key,
      rest[key],
    ])
  );

  return {
    locale,
    map,
    routing,
    localizeDestination: createDestinationLocalizer({
      keys,
      routing,
      routePattern: createRoutePattern({ prefix, localeParam, routing }),
    }),
  };
};

/**
 * Builds a `localize` function for a framework. `localize(target)` returns
 * `target` with its destinations localized, whatever it is:
 *
 * - a component (`Link`): its `to` / `href` props, plus a `locale` prop to
 *   localize for another locale;
 * - a hook (`useNavigate`, `useRouter`): the functions and objects it returns;
 * - a function (`redirect`, `goto`) or an object (a router): their arguments.
 *
 * The framework part is only where the locale comes from, see
 * {@link LocalizeBinding}.
 */
export const createLocalize = <Element = never, Segment extends string = never>(
  binding: LocalizeBinding = {}
): Localize<Element, Segment> => {
  /** Locale outside render, and of functions without `useLocaleGetter`. */
  const getDefaultLocale = binding.getLocale ?? getGlobalLocale;

  const localize = <T>(
    localizedOrNativeTarget: T,
    options?: LocalizeOptions | LocalizeMapper
  ): T => {
    // An already localized target (the router of the `navigation` option)
    // starts again from the native one: localized once, with these options
    const target = getNativeTarget(localizedOrNativeTarget);
    const resolvedOptions = resolveOptions(options);
    const getWrappedResult = createPairCache<object>();
    const proxyTargets = new WeakMap<object, object>();

    const resolveLocale = (getLocale: LocaleGetter): LocalesValues =>
      (resolvedOptions.locale ??
        getLocale() ??
        internationalization?.defaultLocale) as LocalesValues;

    const localizeValue = (
      value: unknown,
      getLocale: LocaleGetter
    ): unknown => {
      const { map } = resolvedOptions;

      if (map) {
        const locale =
          (isPlainObject(value) && (value.locale as LocalesValues)) ||
          resolveLocale(getLocale);

        return map(value, {
          locale,
          localizeHref: (href) =>
            localizeHref(href, locale, resolvedOptions.routing),
        });
      }

      const { localizeDestination } = resolvedOptions;

      if (typeof value === 'string') {
        return localizeDestination(value, resolveLocale(getLocale));
      }

      // Command arrays (Angular `router.navigate(['/about', id])`)
      if (Array.isArray(value)) {
        const [first, ...rest] = value;

        if (typeof first !== 'string') return value;

        const localized = localizeDestination(first, resolveLocale(getLocale));

        return localized === first ? value : [localized, ...rest];
      }

      if (!isPlainObject(value)) return value;

      return binding.viewObject
        ? binding.viewObject(
            value,
            localizeDestination.keys,
            (object) =>
              localizeDestination(object, resolveLocale(getLocale)) as Record<
                string,
                unknown
              >
          )
        : localizeDestination(value, resolveLocale(getLocale));
    };

    /**
     * Localizes the first argument only: the destination of navigation
     * functions, the props of components. The others (options, refs) pass.
     * `args` is the list a proxy trap received, owned by this call.
     */
    const localizeArguments = (
      args: unknown[],
      getLocale: LocaleGetter
    ): unknown[] => {
      if (args[0] !== undefined && args[0] !== null) {
        args[0] = localizeValue(args[0], getLocale);
      }

      return args;
    };

    /** The object a method was read from, when read through one of our proxies. */
    const unwrapThis = (thisArgument: unknown): unknown =>
      (typeof thisArgument === 'object' &&
        thisArgument !== null &&
        proxyTargets.get(thisArgument)) ||
      thisArgument;

    /**
     * Wraps what a localized function returns with the locale it was called
     * with: `useNavigate()` returns a `navigate` localizing its destinations.
     * The wrappers are cached, so a stable result stays stable.
     */
    const wrapResult = (value: unknown, getLocale: LocaleGetter): unknown =>
      isWrappable(value)
        ? getWrappedResult(value, getLocale, () =>
            createWrapper(value, getLocale)
          )
        : value;

    /** Proxy of `value` localizing its calls, or the calls of its methods. */
    const createWrapper = (value: object, getLocale: LocaleGetter): object => {
      if (typeof value === 'function') {
        return new Proxy(value, {
          apply: (callable, thisArgument, args) =>
            wrapResult(
              Reflect.apply(
                callable,
                unwrapThis(thisArgument),
                localizeArguments(args, getLocale)
              ),
              getLocale
            ),
        });
      }

      const wrapped = new Proxy(value, {
        get: (object, key) => {
          const property = Reflect.get(object, key);

          return typeof property === 'function' && !isFixedProperty(object, key)
            ? wrapResult(property, getLocale)
            : property;
        },
      });

      proxyTargets.set(wrapped, value);

      return wrapped;
    };

    /** Wraps a function called where the binding reads its locale. */
    const wrapFunction = <Fn extends (...args: never[]) => unknown>(
      callable: Fn
    ): Fn =>
      new Proxy(callable, {
        apply: (target, thisArgument, args: unknown[]) => {
          // A fixed `locale` needs no framework lookup: callable anywhere
          const getLocale =
            (resolvedOptions.locale === undefined
              ? binding.useLocaleGetter?.()
              : undefined) ?? getDefaultLocale;

          return wrapResult(
            Reflect.apply(
              target,
              unwrapThis(thisArgument),
              localizeArguments(args, getLocale)
            ),
            getLocale
          );
        },
      });

    const tools: LocalizeTools = {
      wrapFunction,
      localize: (nestedTarget) => localize(nestedTarget, options),
      localizeValue,
    };

    /** Returns `localized`, remembered as a localized `target`. */
    const remember = (localized: unknown): T =>
      setNativeTarget(localized, target) as T;

    if (typeof target === 'object' && target !== null) {
      return remember(
        binding.wrapComponent?.(target, tools) ??
          wrapResult(target, getDefaultLocale)
      );
    }

    if (typeof target === 'function') {
      return remember(
        binding.wrapComponent?.(target, tools) ??
          wrapFunction(target as (...args: never[]) => unknown)
      );
    }

    // A destination itself
    return localizeValue(target, getDefaultLocale) as T;
  };

  return localize as Localize<Element, Segment>;
};

/**
 * Localizes the destinations of a router primitive, outside any UI framework:
 * the locale is the one of the current request (server integrations), else
 * the stored one (browser), else the default locale.
 *
 * Framework packages export their own `localize`, following the locale of
 * their provider.
 *
 * @example
 * ```ts
 * import { redirect as nextRedirect } from 'next/navigation';
 * import { localize } from 'intlayer';
 *
 * export const redirect = localize(nextRedirect);
 *
 * redirect('/login'); // → '/fr/login'
 * ```
 */
export const localize = createLocalize();
