import { Container } from '@intlayer/design-system/container';
import { H3 } from '@intlayer/design-system/headers';
import { Website_Doc_IntlayerStudio } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

export const NoApplicationURLView: FC = () => {
  const { title, description, documentationLink } = useIntlayer(
    'no-application-url-view'
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-4">
      <Container
        roundedSize="3xl"
        padding="2xl"
        className="mb-[30%]"
        border
        borderColor="neutral"
      >
        <H3 className="mb-4 text-lg">{title}</H3>
        <p className="block text-neutral">{description}</p>
        <Link
          label={documentationLink.label.value}
          to={`${Website_Doc_IntlayerStudio}#configuration`}
          color="text"
          className="ms-auto mt-6"
          variant="button"
          isExternalLink
        >
          {documentationLink.text}
        </Link>
      </Container>
    </div>
  );
};
