import { useFormatter, useTranslations } from 'use-intl';
import { Counter } from './Counter';
import { Newsletter } from './Newsletter';

const RELEASE_DATE = new Date(2026, 0, 15);

export const Home = () => {
  const translate = useTranslations('home');
  const format = useFormatter();

  return (
    <main>
      <h1>{translate('title')}</h1>
      <p>{translate('greeting', { name: 'Ada' })}</p>
      <div className="card">
        <Counter />
      </div>
      <ul className="features">
        <li>{translate('features.code')}</li>
        <li>{translate('features.compiled')}</li>
        <li>{translate('features.purged')}</li>
      </ul>
      <p>
        {format.dateTime(RELEASE_DATE, { dateStyle: 'long' })} ·{' '}
        {format.number(1234.5, { style: 'currency', currency: 'EUR' })}
      </p>
      <p>
        {translate.rich('docs', {
          link: (chunks) => <a href="https://intlayer.org/doc">{chunks}</a>,
        })}
      </p>
      <Newsletter />
    </main>
  );
};
