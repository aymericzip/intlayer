import {
  type ButtonProps,
  MagneticButton,
} from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { ChevronLeft, ChevronRight } from '@intlayer/design-system/icons';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';

type StepLayoutProps = {
  children?: ReactNode;
  onGoToPreviousStep: () => void;
  /** Without it, the next button submits the form around it. */
  onGoToNextStep?: () => void;
} & Pick<ButtonProps, 'disabled' | 'isLoading'>;

/** Content of an onboarding step, then the buttons to move from it. */
export const StepLayout: FC<StepLayoutProps> = ({
  children,
  onGoToPreviousStep,
  onGoToNextStep,
  ...props
}) => {
  const { nextStepButton, previousStepButton } = useIntlayer('step-layout');
  // The submit button of a form is already magnetic
  const NextButton = onGoToNextStep ? MagneticButton : FormButton;

  return (
    <>
      {children}
      <div className="flex w-full gap-3 pt-4">
        <FormButton
          label={previousStepButton.label.value}
          onClick={onGoToPreviousStep}
          color="text"
          variant="outline"
          isFullWidth
          Icon={ChevronLeft}
          textAlign="center"
        >
          {previousStepButton.text}
        </FormButton>
        <NextButton
          {...props}
          label={nextStepButton.label.value}
          onClick={onGoToNextStep}
          type={onGoToNextStep ? 'button' : 'submit'}
          color="text"
          textAlign="center"
          isFullWidth
          IconRight={ChevronRight}
        >
          {nextStepButton.text}
        </NextButton>
      </div>
    </>
  );
};
