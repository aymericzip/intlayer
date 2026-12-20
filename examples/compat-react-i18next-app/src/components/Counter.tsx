import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const Counter = () => {
  const { t } = useTranslation('counter');
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      {t('clicks', { count })}
    </button>
  );
};
