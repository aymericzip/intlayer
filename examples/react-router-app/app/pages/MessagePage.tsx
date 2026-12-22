import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Header } from '../components/layout/Header';
import { LocalizedLink } from '../components/layout/LocalizedLink';

type MessagePageProps = {
  title: ReactNode;
  children?: ReactNode;
};

/** A short page: the header, a title, some content and the way back. */
export const MessagePage: FC<MessagePageProps> = ({ title, children }) => {
  const { backToShowcase } = useIntlayer('pages');

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-2xl px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-medium tracking-[-0.02em] text-balance">
          {title}
        </h1>
        {children}
        <LocalizedLink
          to="/"
          className="mt-8 inline-flex h-11 items-center rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover"
        >
          {backToShowcase}
        </LocalizedLink>
      </main>
    </div>
  );
};
