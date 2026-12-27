import { useSignInMagicLink } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';
import { AuthPanel } from '../AuthPanel';
import { CheckInbox } from '../CheckInbox';
import { type MagicLinkForm, useMagicLinkSchema } from './useMagicLinkSchema';

type MagicLinkPanelProps = {
  email?: string;
  callbackUrl?: string;
  footer?: ReactNode;
};

/** Signs in with a link sent by email. */
export const MagicLinkPanel: FC<MagicLinkPanelProps> = ({
  email,
  callbackUrl,
  footer,
}) => {
  const { form: content } = useIntlayer('magic-link-button');
  const { emailInput } = useIntlayer('sign-in');
  const { mutateAsync: signInMagicLink, isPending } = useSignInMagicLink();
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);
  const form = useForm(useMagicLinkSchema(), {
    defaultValues: { email: email ?? '' },
  });

  const sendLink = async ({ email }: MagicLinkForm) => {
    // better-auth resolves on failure, with `error` set
    const result = (await signInMagicLink({
      email,
      callbackURL: getAuthCallbackUrl(callbackUrl),
    })) as { error?: unknown };

    if (!result.error) setSentToEmail(email);
  };

  const renderPanel = () => {
    if (sentToEmail) {
      return (
        <CheckInbox
          email={sentToEmail}
          purpose="signIn"
          onResend={() => sendLink({ email: sentToEmail })}
          isResending={isPending}
          footer={footer}
        />
      );
    }

    return (
      <AuthPanel
        glyph="envelope"
        title={content.title}
        description={content.description}
        footer={footer}
      >
        <Form
          isSubmittedOnEnter
          toolName="submitMagicLinkRequest"
          toolDescription="Fill the magic link form with an account email. Once the user submits it, Intlayer emails them a sign-in link."
          onSubmitSuccess={sendLink}
          form={form}
        >
          <FormInput
            name="email"
            layoutClassName="px-0"
            toolParamDescription="Email address that receives the sign-in link."
            type="email"
            autoComplete="email"
            label={emailInput.label}
            placeholder={emailInput.placeholder.value}
            isRequired
            autoFocus
          />
          <FormButton
            type="submit"
            color="text"
            isFullWidth
            label={content.sendButton.value}
          >
            {content.sendButton}
          </FormButton>
        </Form>
      </AuthPanel>
    );
  };

  return (
    <SlideTransition
      stepKey={sentToEmail ? 'sent' : 'form'}
      stepIndex={sentToEmail ? 1 : 0}
      className="flex flex-col items-center"
    >
      {renderPanel()}
    </SlideTransition>
  );
};
