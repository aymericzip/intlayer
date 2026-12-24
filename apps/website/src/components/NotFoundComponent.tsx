import { NotFound } from '@intlayer/design-system/not-found';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';

export const NotFoundComponent: FC = () => {
  const { pageNotFound, thePageYoureLookingFor, backToHome } = useIntlayer(
    'not-found-component'
  );

  return (
    <NotFound title={pageNotFound} description={thePageYoureLookingFor}>
      <Link to="/" color="text" variant="button" label={backToHome.value}>
        {backToHome}
      </Link>
    </NotFound>
  );
};
