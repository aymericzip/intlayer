import { useState } from 'react';
import { FormattedMessage } from 'react-intl';

export const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      <FormattedMessage id="counter.clicks" values={{ count }} />
    </button>
  );
};
