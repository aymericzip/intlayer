import { NotFound } from '@intlayer/design-system/not-found';
import { Showcase_Root_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from './Link/Link';

export const NotFoundComponent: FC = () => {
  const { pageNotFound, thePageYoureLookingFor, backToHome } =
    useIntlayer('404');

  return (
    <main className="flex w-full flex-1 flex-col">
      <NotFound title={pageNotFound} description={thePageYoureLookingFor}>
        <Link
          to={Showcase_Root_Path}
          color="text"
          variant="button"
          label={backToHome.value}
        >
          {backToHome}
        </Link>
      </NotFound>
    </main>
  );
};
