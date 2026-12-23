import { createFileRoute, notFound, Outlet } from '@tanstack/solid-router';
import { validatePrefix } from 'intlayer';
import { MarkdownProvider } from 'solid-intlayer/markdown';
import type { Component } from 'solid-js';
import { Callout } from '../../components/markdown/Callout';
import { renderMarkdown } from '../../components/markdown/renderMarkdown';
import { NotFoundComponent } from '../../components/NotFoundComponent';

/** Components available to every Markdown node of the app (MDX). */
const LocaleLayout: Component = () => (
  <MarkdownProvider renderMarkdown={renderMarkdown} components={{ Callout }}>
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
