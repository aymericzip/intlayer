import { Plural } from '@lingui/react/macro';
import { useState } from 'react';

export const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      <Plural
        id="counter.clicks"
        value={count}
        _0="Click to count"
        one="Clicked # time"
        other="Clicked # times"
      />
    </button>
  );
};
