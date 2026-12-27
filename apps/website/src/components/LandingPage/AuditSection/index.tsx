import { Website_Scanner_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { AnalyzerForm } from '~/components/ScannerPage/Analyzer/Form/AnalyzerForm';
import { useLocalizedNavigate } from '~/hooks/useLocalizedNavigate';

export const AuditSection: FC = () => {
  const { title, description, goToScanner } = useIntlayer('audit-page');
  const navigate = useLocalizedNavigate();

  const handleAnalyze = (url: string) => {
    navigate({
      to: Website_Scanner_Path,
      search: { url, auto_start: true },
    });
  };

  return (
    <section className="flex w-full flex-col gap-4 overflow-hidden border-b border-neutral px-4 py-14 md:gap-16 md:px-20 md:py-20">
      <h2 className="mx-auto max-w-3xl text-center text-[1.75rem] leading-tight font-bold text-foreground sm:text-5xl md:text-5xl lg:text-5xl">
        {title}
      </h2>
      <p className="m-auto max-w-2xl text-center text-base leading-relaxed text-muted-foreground md:text-lg">
        {description}
      </p>
      <div className="m-auto flex w-full max-w-lg flex-col justify-end gap-2">
        <AnalyzerForm
          onAnalyze={handleAnalyze}
          className="m-auto mt-4 md:mt-10"
        />
        <Link
          to={Website_Scanner_Path}
          signal="scanner_click"
          className="flex w-full items-center justify-end gap-2 px-2 text-sm"
          label={goToScanner.text.value}
          color="neutral"
        >
          {goToScanner.text}
        </Link>
      </div>
    </section>
  );
};
