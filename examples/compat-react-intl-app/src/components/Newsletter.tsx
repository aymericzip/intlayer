import { useState } from 'react';

/**
 * Hardcoded on purpose: the Intlayer compiler extracts this text to the
 * message files of the project, and reads it back from them.
 */
export const Newsletter = () => {
  const [isSubscribed, setIsSubscribed] = useState(false);

  return (
    <section className="card">
      <h2>Stay in the loop</h2>
      <p>One email a month, no spam.</p>
      <button type="button" onClick={() => setIsSubscribed(true)}>
        Subscribe
      </button>
      {isSubscribed && <p>Thanks for joining!</p>}
    </section>
  );
};
