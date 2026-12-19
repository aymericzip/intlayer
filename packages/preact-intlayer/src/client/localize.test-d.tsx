import { describe, expectTypeOf, it } from 'bun:test';
import type { ComponentChildren } from 'preact';
import { forwardRef } from 'preact/compat';
import { localize } from './localize';

type RouteParams = {
  '/': Record<string, never>;
  '/users/:id': { id: string };
};

/** Generic link checking `params` against `to`. */
const TypedLink = <const To extends keyof RouteParams>(props: {
  to: To;
  params: RouteParams[To];
  children?: ComponentChildren;
}) => props.children ?? null;

const PlainLink = (props: { href: string; children?: ComponentChildren }) =>
  props.children ?? null;

const ForwardedLink = forwardRef<HTMLAnchorElement, { href: string }>(
  (props, ref) => (
    <a href={props.href} ref={ref}>
      link
    </a>
  )
);

const useLocation = () => ({
  route: (to: string, replace?: boolean): void => {
    void to;
    void replace;
  },
});

describe('localize types (Preact)', () => {
  it('keeps the type parameters of generic components', () => {
    const LocalizedTypedLink = localize(TypedLink);

    void (
      <>
        <LocalizedTypedLink params={{ id: '1' }} to="/users/:id" />
        <LocalizedTypedLink locale="fr" params={{ id: '1' }} to="/users/:id" />
        {/* @ts-expect-error `id` is required by `/users/:id`, with `locale` */}
        <LocalizedTypedLink locale="fr" params={{}} to="/users/:id" />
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
        <LocalizedForwardedLink href="/about" locale="es" />
        {/* @ts-expect-error `href` is required */}
        <LocalizedPlainLink locale="es" />
      </>
    );
  });

  it('keeps the type of hooks', () => {
    expectTypeOf(localize(useLocation)).toEqualTypeOf<typeof useLocation>();
  });
});
