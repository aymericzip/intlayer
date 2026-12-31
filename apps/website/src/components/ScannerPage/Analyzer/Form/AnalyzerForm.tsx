import { Container } from '@intlayer/design-system/container';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { useSearchParamState } from '~/hooks/useSearchParamState';
import type { AnalyzerFormData } from './useAnalyzerUrlSchema';
import { useAnalyzerUrlSchema } from './useAnalyzerUrlSchema';

type AnalyzerFormProps = {
  onAnalyze: (url: string) => void;
  onCancel?: () => void;
  loading?: boolean;
  /** `lg` for the scanner page, where the form is the main action. */
  size?: 'md' | 'lg';
  className?: string;
};

export const AnalyzerForm: FC<AnalyzerFormProps> = ({
  onAnalyze,
  onCancel,
  loading = false,
  size = 'md',
  className,
}) => {
  const isLarge = size === 'lg';
  const { params, setParam } = useSearchParamState({
    url: { type: 'string', fallbackValue: '' },
  });
  const { input, button } = useIntlayer('analyzer-form');
  const { track } = useTracker();
  const urlSchema = useAnalyzerUrlSchema();
  const form = useForm(urlSchema, {
    defaultValues: { url: params.url },
  });

  const onSubmitSuccess = (data: AnalyzerFormData) => {
    track('website_scan_started');
    setParam('url', data.url);
    onAnalyze(data.url);
  };

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      className={cn(
        'w-full max-w-lg p-2 shadow-sm',
        isLarge && 'max-w-2xl md:p-3',
        className
      )}
    >
      <Form
        onSubmitSuccess={onSubmitSuccess}
        toolName="submitWebsiteScanForm"
        toolDescription="Fill the i18n SEO scanner form with a website URL for the user to launch. To run the audit and get the report directly, call `createWebsiteI18nScan` instead."
        className={cn(
          'flex flex-col gap-2 md:flex-row',
          isLarge && 'md:items-center'
        )}
        form={form}
      >
        <FormInput
          name="url"
          aria-label={input.label.value}
          toolParamDescription="Public URL of the website to audit, e.g. https://example.com"
          type="url"
          dir="ltr"
          placeholder={input.placeholder.value}
          className={cn(
            'flex-1 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:outline-none',
            isLarge && 'md:py-4 md:text-base'
          )}
        />
        <div className="flex items-stretch gap-2">
          <FormButton
            type="submit"
            label={button.analyze.value}
            disabled={loading}
            size="md"
            variant={isLarge ? 'default' : 'fade'}
            color={isLarge ? 'text' : 'custom'}
            isLoading={loading}
            className={cn(
              'w-full rounded-lg px-5 py-2 font-medium',
              isLarge && 'md:py-4'
            )}
          >
            {loading ? button.analyzing : button.analyze}
          </FormButton>
          {loading && onCancel && (
            <FormButton
              type="button"
              label={button.cancel.value}
              onClick={onCancel}
              size="md"
              variant="outline"
              color="text"
              className="rounded-lg px-5 py-2 font-medium"
            >
              {button.cancel}
            </FormButton>
          )}
        </div>
      </Form>
    </Container>
  );
};
