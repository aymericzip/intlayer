import { useIntlayerOAuth, useUser } from '@intlayer/design-system/api';
import { Form, useForm, useFormState } from '@intlayer/design-system/form';
import { H2 } from '@intlayer/design-system/headers';
import { Loader } from '@intlayer/design-system/loader';
import { useSearch } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { StepLayout } from '../StepLayout';
import { Steps } from '../steps';
import { useStep } from '../useStep';
import { getVerifyEmailSchema, type VerifyEmail } from './VerifyEmailSchema';

export const VerifyEmailStepForm: FC = () => {
  const VerifyEmailSchema = getVerifyEmailSchema();
  const { revalidateSession, user } = useUser();
  const { user: userAPI } = useIntlayerOAuth();
  const { verifyEmail } = useIntlayer('verify-email-step');
  const userId = (useSearch({ strict: false }) as any).userId as
    | string
    | undefined;
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const { state: registrationState } = useStep(Steps.Password);
  const { formData, goNextStep, goPreviousStep, setState, setFormData } =
    useStep(Steps.VerifyEmail);
  const form = useForm(VerifyEmailSchema, {
    defaultValues: formData,
  });
  const { isSubmitting } = useFormState(form);

  const targetedUserId = userId ?? registrationState?.user?.id ?? user?.id;
  const sentToEmail = registrationState?.user?.email ?? user?.email;

  const onSubmitSuccess = async (data: VerifyEmail) => {
    setState({
      isEmailVerified: true,
    });
    setFormData(data);
    goNextStep();
  };

  useEffect(() => {
    if (!targetedUserId) return;
    if (isEmailVerified) return;

    // EventSource alow to receive server-sent events from the server
    // In this case, we are listening to the email verification status
    const eventSource = new EventSource(
      userAPI.getVerifyEmailStatusURL(targetedUserId!)
    );

    eventSource.onmessage = async (event) => {
      const data = JSON.parse(event.data);

      if (data.status === 'verified') {
        // Update your UI to reflect the verification

        setIsEmailVerified(true);

        await revalidateSession();

        eventSource.close(); // Close the connection if no longer needed
      }
    };

    eventSource.onerror = (event) => {
      console.error(event);
      // Handle errors or reconnection logic
      eventSource.close();
    };

    return eventSource.close; // Clean up on component unmount
  }, [
    registrationState?.user?.id,
    revalidateSession,
    targetedUserId,
    userId,
    user?.id,
    isEmailVerified,
  ]);

  return (
    <Form autoComplete form={form} onSubmitSuccess={onSubmitSuccess}>
      <StepLayout
        onGoToPreviousStep={goPreviousStep}
        isLoading={isSubmitting}
        disabled={!isEmailVerified}
      >
        <H2>{verifyEmail.title}</H2>
        <span className="text-sm text-neutral">
          {sentToEmail
            ? verifyEmail.descriptionWithEmail({
                email: (
                  <strong className="font-semibold text-text" dir="ltr">
                    {sentToEmail}
                  </strong>
                ),
              })
            : verifyEmail.description}
        </span>
        <Loader isLoading={!isEmailVerified}>
          <div className="m-auto aspect-square rounded-full bg-success/30 p-5">
            <Check className="text-success" size={50} />
          </div>
        </Loader>
      </StepLayout>
    </Form>
  );
};
