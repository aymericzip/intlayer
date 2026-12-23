import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import { validatePrefix } from 'intlayer';
import type { FC } from 'react';
import { MarkdownProvider } from 'react-intlayer/markdown';
import { Callout } from '../../components/markdown/Callout';
import { NotFoundComponent } from '../../components/NotFoundComponent';

/** Components available to every Markdown node of the app (MDX). */
const LocaleLayout: FC = () => (
  <MarkdownProvider components={{ Callout }}>
    <Outlet />
  </MarkdownProvider>
);

/**
 * One optional segment serves every locale: `/` for English (the default
 * locale has no prefix), `/fr`, `/he-IL`… for the others.
 */
export const Route = createFileRoute('/{-$locale}')({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // `/unknown` is not a locale prefix: answer 404 in place, without a redirect
    if (localePrefix !== params.locale) throw notFound();
  },
  component: LocaleLayout,
  notFoundComponent: NotFoundComponent,
});
