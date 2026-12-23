import { Link, Meta, Title } from '@solidjs/meta';
import { type Component, For } from 'solid-js';
import type { PageHead as PageHeadDefinition } from '../../utils/getShowcaseHead';

/**
 * Writes a page head with `@solidjs/meta`: in the server HTML, then in
 * `document.head` after a client-side locale change. Each `<meta>` is keyed by
 * its name and content, so the 18 `og:locale:alternate` tags all stay.
 */
export const PageHead: Component<{ head: PageHeadDefinition }> = (props) => (
  <>
    <Title>{props.head.title}</Title>
    <For each={props.head.meta}>{(tag) => <Meta {...tag} />}</For>
    <For each={props.head.links}>{(tag) => <Link {...tag} />}</For>
  </>
);
