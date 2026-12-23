import { Website_Doc_IntlayerStudio } from '@intlayer/design-system/routes';
import { Globe } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';

export const NoApplicationURLView: FC = () => {
  const { title, description, documentationLink } = useIntlayer(
    'no-application-url-view'
  );

  return (
    <div className="flex flex-1 items-center justify-center">
      <EmptyState Icon={Globe} title={title} description={description}>
        <Link
          label={documentationLink.label.value}
          to={`${Website_Doc_IntlayerStudio}#configuration`}
          color="text"
          variant="button"
          isExternalLink
        >
          {documentationLink.text}
        </Link>
      </EmptyState>
    </div>
  );
};
