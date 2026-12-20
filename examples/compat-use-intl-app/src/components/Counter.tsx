import { useState } from 'react';
import { useTranslations } from 'use-intl';

export const Counter = () => {
  const translate = useTranslations('counter');
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      {translate('clicks', { count })}
    </button>
  );
};
