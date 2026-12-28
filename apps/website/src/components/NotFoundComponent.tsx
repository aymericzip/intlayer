import { NotFound } from '@intlayer/design-system/not-found';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MagneticLink } from '~/components/Link/MagneticLink';

export const NotFoundComponent: FC = () => {
  const { pageNotFound, thePageYoureLookingFor, backToHome } = useIntlayer(
    'not-found-component'
  );

  return (
    <NotFound title={pageNotFound} description={thePageYoureLookingFor}>
      <MagneticLink
        to="/"
        color="text"
        variant="button"
        label={backToHome.value}
      >
        {backToHome}
      </MagneticLink>
    </NotFound>
  );
};
