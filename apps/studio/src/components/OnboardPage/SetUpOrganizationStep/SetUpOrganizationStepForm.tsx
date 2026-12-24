import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import { useSelectOrganization, useSession } from '@intlayer/design-system/api';
import { App_Pricing_Path } from '@intlayer/design-system/routes';
import { useSearch } from '@tanstack/react-router';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AuthPanel } from '#components/Auth/AuthPanel';
import { OrganizationList } from '#components/Dashboard/OrganizationForm/OrganizationList';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { StepLayout } from '../StepLayout';
import { useStep } from '../useStep';

/** Picks the organization the plan is for: a click on it moves on. */
export const SetupOrganizationStepForm: FC = () => {
  const { session } = useSession();
  const navigate = useLocalizedNavigate();
  const search = useSearch({ strict: false });
  const { mutate: selectOrganization, isPending } = useSelectOrganization();
  const { goNextStep } = useStep();
  const { title } = useIntlayer('set-up-organization-step');
  const selectedOrganizationId = session?.organization?.id;

  const handleSelectOrganization = ({ id }: OrganizationAPI) => {
    if (String(id) === String(selectedOrganizationId)) {
      goNextStep();
      return;
    }

    selectOrganization(id, { onSuccess: () => goNextStep() });
  };

  return (
    <AuthPanel glyph="building" title={title} size="lg">
      <StepLayout
        // The account exists: going back means choosing another plan
        onGoToPreviousStep={() => navigate({ to: App_Pricing_Path, search })}
        onGoToNextStep={() => goNextStep()}
        disabled={!selectedOrganizationId || isPending}
      >
        <OrganizationList
          isPending={isPending}
          onSelectOrganization={handleSelectOrganization}
          selectedOrganizationId={selectedOrganizationId}
        />
      </StepLayout>
    </AuthPanel>
  );
};
