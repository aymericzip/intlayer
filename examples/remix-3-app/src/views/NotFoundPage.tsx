import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { ArrowRightIcon } from '../components/ui/public/icons';
import { Document, type ScriptEntry } from './Document';

/** The localized 404 page: `/xx`, `/fr/missing`… Not indexed. */
export const NotFoundPage =
  (handle: Handle<{ scriptEntry: ScriptEntry }>) => () => {
    const content = useIntlayer('not-found');
    const { metadata } = useIntlayer('showcase');
    const { locale } = useLocale();

    return (
      <Document
        scriptEntry={handle.props.scriptEntry}
        head={
          <>
            <title>{`${content.title} · ${metadata.title}`}</title>
            <meta name="description" content={content.description} />
            <meta name="robots" content="noindex" />
          </>
        }
      >
        <main class="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6">
          <p class="font-mono text-xs text-neutral">404</p>
          <h1 class="text-4xl font-medium tracking-[-0.02em]">
            {content.title}
          </h1>
          <p class="text-lg leading-7 text-neutral">{content.description}</p>
          <a
            href={getLocalizedUrl('/', locale)}
            class="mt-4 inline-flex h-11 items-center gap-2 self-start rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85"
          >
            {content.back}
            <ArrowRightIcon />
          </a>
        </main>
      </Document>
    );
  };
