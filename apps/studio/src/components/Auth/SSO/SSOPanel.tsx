import { useSignInSSO } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';
import { AuthPanel } from '../AuthPanel';

const ssoSchema = z.object({
  domain: z.string().check(z.trim(), z.toLowerCase(), z.minLength(1)),
});

type SSOForm = z.infer<typeof ssoSchema>;

type SSOPanelProps = {
  /** Domain to suggest, read from the email already typed. */
  domain?: string;
  callbackUrl?: string;
  footer?: ReactNode;
};

/** Signs in with the identity provider of an organization. */
export const SSOPanel: FC<SSOPanelProps> = ({
  domain,
  callbackUrl,
  footer,
}) => {
  const {
    title,
    domainInputLabel,
    domainInputPlaceholder,
    submitButton,
    noSSOConfigured,
  } = useIntlayer('sso-button');
  const { mutateAsync: signInSSO } = useSignInSSO();
  const [hasNoProvider, setHasNoProvider] = useState(false);
  const form = useForm(ssoSchema, { defaultValues: { domain: domain ?? '' } });

  const handleSubmit = async ({ domain }: SSOForm) => {
    setHasNoProvider(false);

    // On success, better-auth opens the page of the identity provider
    const result = await signInSSO({
      domain,
      callbackURL: getAuthCallbackUrl(callbackUrl),
      errorCallbackURL: getAuthCallbackUrl(),
    });

    setHasNoProvider(result.error?.status === 404);
  };

  return (
    <AuthPanel glyph="building" title={title} footer={footer}>
      <Form
        isSubmittedOnEnter
        toolName="submitSSOSignInForm"
        toolDescription="Fill the company domain to sign in with Single Sign-On. The user submits it and signs in with their identity provider."
        onSubmitSuccess={handleSubmit}
        form={form}
      >
        <FormInput
          name="domain"
          layoutClassName="px-0"
          toolParamDescription="Company domain linked to the identity provider, e.g. example.com."
          label={domainInputLabel}
          placeholder={domainInputPlaceholder.value}
          dir="ltr"
          isRequired
          autoFocus
        />
        {hasNoProvider && (
          <p role="alert" className="px-1 text-sm text-error">
            {noSSOConfigured}
          </p>
        )}
        <FormButton
          type="submit"
          color="text"
          isFullWidth
          label={submitButton.value}
        >
          {submitButton}
        </FormButton>
      </Form>
    </AuthPanel>
  );
};
