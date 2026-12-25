import { Button } from '@intlayer/design-system/button';
import { Link } from '@intlayer/design-system/link';
import { StatusMark } from '@intlayer/design-system/scan-report';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { StudioDataState } from '../../features/useStudioData';

/** Name of a feature, its test button, and what the test found. */
export const FeatureRow: FunctionComponent<{
  label: ComponentChildren;
  /** Reads the list of the feature, for the first time or again. */
  onTest: () => void;
  state: StudioDataState<unknown>;
  /** Page of Studio managing the feature. */
  studioUrl: string;
  children?: ComponentChildren;
}> = ({ label, onTest, state: { step }, studioUrl, children }) => {
  const { test, failed, openInStudio } = useIntlayer('site-features');

  return (
    <div className="flex flex-col gap-3 border-t border-text/10 pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-medium text-text">{label}</h3>
        {step === 'ready' ? (
          <Link
            href={studioUrl}
            label={openInStudio.value}
            isExternalLink
            color="neutral"
            underlined={false}
            className="text-xs hover:text-text"
          >
            {openInStudio}
          </Link>
        ) : (
          <Button
            variant="outline"
            color="text"
            size="sm"
            roundedSize="full"
            label={test.value}
            isLoading={step === 'loading'}
            onClick={onTest}
          >
            {test}
          </Button>
        )}
      </div>
      {step === 'failed' && (
        <p
          role="alert"
          className="m-0 flex gap-3 text-xs leading-relaxed text-muted-foreground"
        >
          <StatusMark status="error" />
          <span>{failed}</span>
        </p>
      )}
      {step === 'ready' && children}
    </div>
  );
};
