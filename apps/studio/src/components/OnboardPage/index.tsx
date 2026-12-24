import { useSession } from '@intlayer/design-system/api';
import { Loader } from '@intlayer/design-system/loader';
import { type FC, Suspense, useEffect } from 'react';
import { ConfirmationsStep } from './ConfirmationsStep/ConfirmationsStep';
import { PaymentStepForm } from './PaymentStep';
import { RegistrationStep } from './RegistrationStep';
import { SetupOrganizationStepForm } from './SetUpOrganizationStep';
import { StepProgress } from './StepProgress';
import { Steps } from './steps';
import { useStep } from './useStep';

/** From a chosen plan to a ready workspace, one step per URL. */
export const OnboardFlow: FC = () => {
  const { session } = useSession();
  const { step, plan, period, goToStep } = useStep();
  // `undefined` while the session loads
  const isAccountMissing =
    step !== Steps.Registration && session !== undefined && !session?.user;

  useEffect(() => {
    if (isAccountMissing) goToStep(Steps.Registration, { replace: true });
  }, [isAccountMissing]);

  if (isAccountMissing) return <Loader />;

  return (
    <Suspense fallback={<Loader />}>
      <StepProgress />
      {step === Steps.Registration && <RegistrationStep />}
      {step === Steps.SetupOrganization && <SetupOrganizationStepForm />}
      {step === Steps.Payment && (
        <PaymentStepForm plan={plan} period={period} />
      )}
      {step === Steps.Confirmation && <ConfirmationsStep />}
    </Suspense>
  );
};
