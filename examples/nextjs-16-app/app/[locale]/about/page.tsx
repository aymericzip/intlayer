import type { NextPageIntlayer } from 'next-intlayer';
import { useIntlayer } from 'next-intlayer/server';
import { Suspense } from 'react';
import { LocaleSwitcher } from '@/components/LocaleSwitcher/LocaleSwitcher';

const AboutPageContent = () => {
  const { title } = useIntlayer('about-page');

  return (
    <div>
      <h1 className="text-2xl font-bold text-neutral-400">{title}</h1>
    </div>
  );
};

const AboutPage: NextPageIntlayer = () => {
  const content = useIntlayer('about-page');
  return (
    <Suspense fallback={<div>{content.loading}</div>}>
      <LocaleSwitcher />
      <AboutPageContent />
    </Suspense>
  );
};

export default AboutPage;
