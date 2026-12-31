import { Showcase_Submit_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

/** Title of the gallery, with the entry to submit a project. */
export const ShowcaseHeader: FC = () => {
  const {
    showcase: { title, description, submitButton },
  } = useIntlayer('showcase-index');

  return (
    <header className="flex flex-col items-center gap-6 pt-16 pb-12 text-center md:pt-24 md:pb-16">
      <h1 className="text-5xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
        {title}
      </h1>
      <p className="max-w-xl text-lg leading-relaxed text-balance text-muted-foreground">
        {description}
      </p>
      <Link
        to={Showcase_Submit_Path}
        variant="button"
        color="text"
        size="lg"
        roundedSize="full"
        label={submitButton.value}
        signal="showcase_submit_click"
      >
        {submitButton}
      </Link>
    </header>
  );
};
