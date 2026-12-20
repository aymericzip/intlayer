import { Trans, useTranslation } from 'react-i18next';
import { Counter } from './Counter';
import { Newsletter } from './Newsletter';

export const Home = () => {
  const { t } = useTranslation('home');
  const features = t('features', { returnObjects: true }) as string[];

  return (
    <main>
      <h1>{t('title')}</h1>
      <p>{t('greeting', { name: 'Ada' })}</p>
      <div className="card">
        <Counter />
      </div>
      <ul className="features">
        {features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <p>
        <Trans
          i18nKey="docs"
          ns="home"
          components={{
            // oxlint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label -- <Trans> fills the link with the message text
            1: <a href="https://intlayer.org/doc" />,
          }}
        />
      </p>
      <Newsletter />
    </main>
  );
};
