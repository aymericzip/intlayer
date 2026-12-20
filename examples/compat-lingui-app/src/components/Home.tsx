import { Trans, useLingui } from '@lingui/react/macro';
import { Counter } from './Counter';
import { Newsletter } from './Newsletter';

const RELEASE_DATE = new Date(2026, 0, 15);

export const Home = () => {
  const { i18n, t } = useLingui();
  const name = 'Ada';

  return (
    <main>
      <h1>{t({ id: 'home.title', message: 'React + Lingui' })}</h1>
      <p>
        <Trans id="home.greeting">
          Hello {name}, this page is powered by Intlayer
        </Trans>
      </p>
      <div className="card">
        <Counter />
      </div>
      <ul className="features">
        <li>
          <Trans id="home.featureCode">Keep your Lingui code</Trans>
        </li>
        <li>
          <Trans id="home.featureCompiled">
            Messages compiled at build time
          </Trans>
        </li>
        <li>
          <Trans id="home.featurePurged">
            Unused keys purged from the bundle
          </Trans>
        </li>
      </ul>
      <p>
        {i18n.date(RELEASE_DATE, { dateStyle: 'long' })} ·{' '}
        {i18n.number(1234.5, { style: 'currency', currency: 'EUR' })}
      </p>
      <p>
        <Trans id="home.docs">
          Read the <a href="https://intlayer.org/doc">documentation</a>
        </Trans>
      </p>
      <Newsletter />
    </main>
  );
};
