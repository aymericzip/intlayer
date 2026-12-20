import {
  FormattedDate,
  FormattedMessage,
  FormattedNumber,
  useIntl,
} from 'react-intl';
import { Counter } from './Counter';
import { Newsletter } from './Newsletter';

const RELEASE_DATE = new Date(2026, 0, 15);

export const Home = () => {
  const { formatMessage } = useIntl();

  return (
    <main>
      <h1>{formatMessage({ id: 'home.title' })}</h1>
      <p>{formatMessage({ id: 'home.greeting' }, { name: 'Ada' })}</p>
      <div className="card">
        <Counter />
      </div>
      <ul className="features">
        <li>{formatMessage({ id: 'home.features.code' })}</li>
        <li>{formatMessage({ id: 'home.features.compiled' })}</li>
        <li>{formatMessage({ id: 'home.features.purged' })}</li>
      </ul>
      <p>
        <FormattedDate value={RELEASE_DATE} dateStyle="long" /> ·{' '}
        <FormattedNumber value={1234.5} style="currency" currency="EUR" />
      </p>
      <p>
        <FormattedMessage
          id="home.docs"
          values={{
            link: (chunks) => <a href="https://intlayer.org/doc">{chunks}</a>,
          }}
        />
      </p>
      <Newsletter />
    </main>
  );
};
