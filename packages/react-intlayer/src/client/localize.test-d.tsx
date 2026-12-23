import { describe, expectTypeOf, it } from 'bun:test';
import { Component, forwardRef, type ReactNode } from 'react';
import { localize } from './localize';

type RouteParams = {
  '/': Record<string, never>;
  '/users/$id': { id: string };
};

/** Generic link checking `params` against `to`, as TanStack Router's does. */
const TypedLink = <const To extends keyof RouteParams>(props: {
  to: To;
  params: RouteParams[To];
  children?: ReactNode;
}) => props.children ?? null;

const PlainLink = (props: { href: string; children?: ReactNode }) =>
  props.children ?? null;

const ForwardedLink = forwardRef<HTMLAnchorElement, { href: string }>(
  (props, ref) => (
    <a href={props.href} ref={ref}>
      link
    </a>
  )
);

class ClassLink extends Component<{ href: string }> {
  override render = () => <a href={this.props.href}>link</a>;
}

const useNavigate =
  () =>
  (to: string, options?: { replace?: boolean }): void => {
    void to;
    void options;
  };

describe('localize types (React)', () => {
  it('keeps the type parameters of generic components', () => {
    const LocalizedTypedLink = localize(TypedLink);

    void (
      <>
        <LocalizedTypedLink params={{ id: '1' }} to="/users/$id" />
        <LocalizedTypedLink locale="fr" params={{ id: '1' }} to="/users/$id" />
        {/* @ts-expect-error `id` is required by `/users/$id` */}
        <LocalizedTypedLink params={{}} to="/users/$id" />
        {/* @ts-expect-error `id` is required by `/users/$id`, with `locale` */}
        <LocalizedTypedLink locale="fr" params={{}} to="/users/$id" />
        {/* @ts-expect-error unknown route */}
        <LocalizedTypedLink locale="fr" params={{}} to="/unknown" />
      </>
    );
  });

  it('types `to` with or without the route `prefix`', () => {
    type Route = '/{-$locale}' | '/{-$locale}/about' | '/sitemap.xml' | '..';

    const RouteLink = (_props: {
      to?: Route;
      params?: { locale?: string };
      className?: string;
    }) => null;
    const GenericRouteLink = <const To extends Route>(_props: { to?: To }) =>
      null;

    const PrefixedLink = localize(RouteLink, { prefix: '{-$locale}' });
    const PrefixedGenericLink = localize(GenericRouteLink, {
      prefix: '{-$locale}',
    });

    expectTypeOf<Parameters<typeof PrefixedLink>[0]['to']>().toEqualTypeOf<
      Route | '/' | '/about' | undefined
    >();

    void (
      <>
        <PrefixedLink className="link" params={{ _splat: 'a' }} to="/about" />
        <PrefixedGenericLink locale="es" to="/" />
        {/* @ts-expect-error unknown route */}
        <PrefixedLink to="/unknown" />
        <PrefixedGenericLink to="/{-$locale}/about" />
        <PrefixedLink params={(previous) => ({ ...previous })} to="/about" />
        {/* @ts-expect-error unknown route, with the prefix */}
        <PrefixedGenericLink to="/{-$locale}/unknown" />
      </>
    );
  });

  it('adds a `locale` prop to components', () => {
    const LocalizedPlainLink = localize(PlainLink);
    const LocalizedForwardedLink = localize(ForwardedLink);

    void (
      <>
        <LocalizedPlainLink href="/about" locale="es" />
        <LocalizedForwardedLink href="/about" locale="es" ref={null} />
        {/* @ts-expect-error `href` is required */}
        <LocalizedPlainLink locale="es" />
      </>
    );
  });

  it('takes a `locale` in the destination of a localized hook', () => {
    type Route = '/{-$locale}' | '/{-$locale}/about';

    // TanStack Router's `useNavigate`: a generic `navigate` checking `to`
    const useObjectNavigate =
      () =>
      <const To extends Route>(_options: { to?: To }): Promise<void> =>
        Promise.resolve();

    const navigate = localize(useObjectNavigate)();

    void navigate({ to: '/{-$locale}/about' });
    void navigate({ to: '/{-$locale}/about', locale: 'fr' });
    // @ts-expect-error unknown route, without `locale`
    void navigate({ to: '/unknown' });

    void localize(useObjectNavigate, { prefix: '{-$locale}' })()({
      to: '/about',
      locale: 'fr',
    });
  });

  it('keeps the type of hooks and class components', () => {
    const usePathname = (): string => '/about';
    const useRouter = <Router = { push: (to: string) => void },>(options?: {
      warn?: boolean;
    }) => ({ options }) as unknown as Router;

    expectTypeOf(localize(useNavigate)).toEqualTypeOf<typeof useNavigate>();
    expectTypeOf(localize(usePathname)).toEqualTypeOf<typeof usePathname>();
    expectTypeOf(localize(useRouter)).toEqualTypeOf<typeof useRouter>();
    expectTypeOf(localize(ClassLink)).toEqualTypeOf<typeof ClassLink>();
  });
});
