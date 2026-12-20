import { H3 } from '@intlayer/design-system/headers';
import { Website_Doc_IntlayerStudio_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';

export const NoApplicationURLView: FC = () => {
  const { title, description, documentationLink } = useIntlayer(
    'no-application-url-view'
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-4">
      <H3 className="mb-4 text-lg">{title}</H3>
      <p className="block text-muted-foreground">{description}</p>
      <Link
        label={documentationLink.label.value}
        to={`${Website_Doc_IntlayerStudio_Path}#configuration`}
        color="text"
        className="ms-auto"
        variant="button"
        isExternalLink
      >
        {documentationLink.text}
      </Link>
    </div>
  );
};
