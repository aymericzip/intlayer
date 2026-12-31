import { useSession } from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import { Form, FormButton, useForm } from '@intlayer/design-system/form';
import { useIsMounted } from '@intlayer/design-system/hooks';
import { ArrowLeft } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { App_Auth_SignIn } from '@intlayer/design-system/routes';
import { useSearch } from '@tanstack/react-router';
import { type FC, type FocusEvent, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { Link } from '#components/Link/Link';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { ModalStatus } from './ModalStatus';
import { ProjectFormFields } from './ProjectFormFields';
import { useProjectSubmit } from './useProjectSubmit';
import { useSubmitProjectFormSchema } from './useSubmitProjectFormSchema';

export const SubmitProjectForm: FC = () => {
  const isHydrated = useIsMounted();
  const navigate = useLocalizedNavigate();
  const { track } = useTracker();
  const { session, revalidateSession } = useSession();
  const schema = useSubmitProjectFormSchema();
  const presetValues = useSearch({ from: '/{-$locale}/submit' });

  const {
    formValue,
    setFormValue,
    submitStep,
    submitError,
    submittedProject,
    submitProject,
    setSubmitStep,
    setSubmitError,
    cancelSubmit,
  } = useProjectSubmit();

  const form = useForm(schema, {
    // Search param presets (`?name=&url=`) win over the persisted draft
    defaultValues: { ...formValue, ...presetValues },
  });

  const content = useIntlayer('submit-project-form');

  // Re-check auth when user returns to the page (e.g. after signing in in another tab/window)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        revalidateSession();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [revalidateSession]);

  // Save form state to persisted store on blur (click out)
  const handleBlur = (_e: FocusEvent<HTMLDivElement>) => {
    setFormValue(form.getValues());
  };

  const handleModalClose = () => {
    if (submitStep === 'SUCCESS' || submitError) {
      setSubmitStep(null);
      setSubmitError(null);
    } else {
      cancelSubmit();
      setSubmitError(content.modal.cancelled.value);
    }
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- just for form saving logic
    <main
      className="mx-auto w-full max-w-2xl flex-1 px-4 pt-10 pb-20"
      onBlur={handleBlur}
    >
      {/* Back Link */}
      <Link
        to="/"
        label={content.backToShowcase.value}
        className="group mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-text"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
        {content.backToShowcase}
      </Link>

      <h1 className="text-4xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-5xl">
        {content.title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">
        {content.description}
      </p>

      <Container
        className="mt-10 min-h-100 bg-background"
        roundedSize="3xl"
        padding="xl"
        border
        borderColor="neutral"
      >
        <Loader isLoading={!isHydrated}>
          <Form
            onSubmitSuccess={submitProject}
            className="flex flex-col gap-2"
            form={form}
          >
            <ProjectFormFields />

            <div className="flex flex-col gap-3 pt-4">
              {!session?.user ? (
                <FormButton
                  className="w-full"
                  roundedSize="full"
                  type="button"
                  color="text"
                  label={content.signInButton.label.value}
                  onClick={() => {
                    track('login_click');
                    const redirectUrl = encodeURIComponent(
                      window.location.href
                    );

                    window.location.href = `${App_Auth_SignIn}?redirect_url=${redirectUrl}`;
                  }}
                >
                  {content.signInButton.label}
                </FormButton>
              ) : (
                <FormButton
                  className="w-full"
                  roundedSize="full"
                  type="submit"
                  color="text"
                  isLoading={
                    !!submitStep &&
                    submitStep !== 'SUCCESS' &&
                    submitStep !== 'ERROR'
                  }
                  label={content.submitButton.label.value}
                  disabled={
                    !!submitStep &&
                    submitStep !== 'SUCCESS' &&
                    submitStep !== 'ERROR'
                  }
                >
                  {content.submitButton.label}
                </FormButton>
              )}
            </div>
          </Form>
        </Loader>

        <ModalStatus
          submitStep={submitStep}
          submitError={submitError}
          onClose={handleModalClose}
          onRetry={() => {
            setSubmitStep(null);
            setSubmitError(null);
          }}
          onSuccess={() =>
            submittedProject
              ? navigate({
                  to: '/project/$projectId',
                  params: { projectId: submittedProject.id },
                })
              : navigate({ to: '/' })
          }
        />
      </Container>
    </main>
  );
};
