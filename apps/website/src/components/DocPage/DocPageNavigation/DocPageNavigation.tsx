import { ChevronLeft, ChevronRight } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';

export type DocPageNavigationProps = {
  nextDoc?: {
    title: string;
    url: string;
  };
  prevDoc?: {
    title: string;
    url: string;
  };
};

export const DocPageNavigation: FC<DocPageNavigationProps> = ({
  nextDoc,
  prevDoc,
}) => {
  const { goToNextSection, goToPreviousSection } = useIntlayer('doc-page');

  return (
    <div className="my-3 flex flex-row flex-wrap justify-between gap-3 px-10 text-sm">
      {prevDoc && (
        <Link
          to={prevDoc?.url}
          label={goToPreviousSection.label.value}
          color="neutral"
          variant="button-outlined"
          className="wrap-wrap-break-word ms-auto flex h-auto w-full max-w-1/2 flex-1 flex-row items-center justify-start gap-2 rounded-lg px-2 py-5 text-nowrap whitespace-normal"
        >
          <ChevronLeft className="size-5" />
          <span className="text-foreground">{prevDoc?.title}</span>
        </Link>
      )}
      {nextDoc && (
        <Link
          to={nextDoc?.url}
          label={goToNextSection.label.value}
          variant="button-outlined"
          color="neutral"
          className="wrap-wrap-break-word ms-auto flex h-auto w-full max-w-1/2 flex-1 flex-row items-center justify-end gap-2 rounded-lg px-2 py-5 text-nowrap whitespace-normal"
        >
          <span className="text-foreground">{nextDoc?.title}</span>
          <ChevronRight className="size-5" />
        </Link>
      )}
    </div>
  );
};
