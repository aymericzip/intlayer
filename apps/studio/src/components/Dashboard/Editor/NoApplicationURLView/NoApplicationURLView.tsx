import { Website_Doc_IntlayerStudio } from '@intlayer/design-system/routes';
import { EmptyState } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MagneticLink } from '#components/Link/MagneticLink';

export const NoApplicationURLView: FC = () => {
  const { title, description, documentationLink } = useIntlayer(
    'no-application-url-view'
  );

  return (
    <div className="flex flex-1 items-center justify-center">
      <EmptyState glyph="globe" title={title} description={description}>
        <MagneticLink
          label={documentationLink.label.value}
          to={`${Website_Doc_IntlayerStudio}#configuration`}
          color="text"
          variant="button"
          isExternalLink
        >
          {documentationLink.text}
        </MagneticLink>
      </EmptyState>
    </div>
  );
};
