import { Container } from '@intlayer/design-system/container';
import { Link } from '@intlayer/design-system/link';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { MigrationDocLink } from '../../migration/getMigrationDocLinks';

/**
 * Suggests migrating the detected i18n library to Intlayer to reduce the
 * bundle size, with one migration guide link per library.
 */
export const MigrationSuggestion: FunctionComponent<{
  links: MigrationDocLink[];
}> = ({ links }) => {
  const { title, description, guideLabel } = useIntlayer(
    'migration-suggestion'
  );

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      padding="lg"
      gap="sm"
      className="mx-4 mb-6"
    >
      <h2 className="m-0 text-base leading-tight font-medium text-text">
        {title}
      </h2>
      <p className="m-0 leading-relaxed text-muted-foreground">{description}</p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {links.map(({ url, libraryName }) => (
          <li key={url}>
            <Link
              href={url}
              label={`${guideLabel.value} ${libraryName}`}
              isExternalLink
              color="text"
              className="-ms-1"
            >
              {guideLabel} {libraryName}
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
};
