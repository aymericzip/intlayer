import type { PlanAPI } from '@intlayer/backend-contract/organization';
import { PLAN_NAMES } from '@intlayer/backend-contract/plans';
import { useCancelSubscription, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import {
  ChevronsUp,
  CircleX,
  CreditCard,
  RotateCcw,
} from '@intlayer/design-system/icons';
import { App_Pricing_Path } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { SettingsHeader } from '../../SettingsSectionLayout';
import { BillingModal } from './BillingModal';

type PlanDetailsProps = {};

const getIsFreePlan = (plan?: PlanAPI) => plan?.type === 'FREE';

const getStatusTagColor = (plan?: PlanAPI) => {
  switch (plan?.status) {
    case 'active':
      return 'success';

    default:
      return 'error';
  }
};

const getTypeTagColor = (plan?: PlanAPI) => {
  switch (plan?.type) {
    case 'PREMIUM':
      return 'success';
    case 'ENTERPRISE':
      return 'success';
    case 'FREE':
      return 'warning';
    default:
      return 'warning';
  }
};

export const PlanDetails: FC<PlanDetailsProps> = () => {
  const { session } = useSession();
  const isOrganizationAdmin =
    session?.roles?.includes('org_admin') || session?.roles?.includes('admin');
  const {
    title,
    upgradeButton,
    renewButton,
    cancelButton,
    cancelModal,
    billingButton,
  } = useIntlayer('organization-plan');
  const { mutate: cancelSubscription, isPending: isDeleting } =
    useCancelSubscription();
  const plan = session?.organization?.plan;
  const navigate = useLocalizedNavigate();
  const [isCancellationModalOpen, setIsCancellationModalOpen] = useState(false);
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);

  const handleCancelSubscription = () => {
    cancelSubscription(undefined, {
      onSuccess: () => {
        setIsCancellationModalOpen(false);
      },
    });
  };

  return (
    <>
      <ConfirmModal
        isOpen={isCancellationModalOpen}
        onClose={() => setIsCancellationModalOpen(false)}
        onConfirm={handleCancelSubscription}
        title={cancelModal.title}
        description={cancelModal.message}
        confirmLabel={cancelModal.buttonLabel.value}
        isDestructive
        isSensitive
        isLoading={isDeleting}
      />
      <div className="flex w-full flex-col gap-2">
        <SettingsHeader
          title={title}
          tag={
            <>
              <Tag color={getTypeTagColor(plan)} size="xs" border="none">
                {PLAN_NAMES[plan?.type ?? 'FREE'].toUpperCase()}
              </Tag>
              {plan?.period && (
                <Tag color="text" size="xs" border="none">
                  {plan?.period.toUpperCase()}
                </Tag>
              )}
              {plan?.status && (
                <Tag color={getStatusTagColor(plan)} size="xs" border="none">
                  {plan?.status.toUpperCase()}
                </Tag>
              )}
            </>
          }
          actions={
            <>
              {(!plan ||
                (plan?.type !== 'ENTERPRISE' && plan?.status === 'active')) && (
                <Button
                  label={upgradeButton.label.value}
                  color="text"
                  size="sm"
                  Icon={ChevronsUp}
                  onClick={() => navigate({ to: App_Pricing_Path })}
                  disabled={!isOrganizationAdmin}
                >
                  {upgradeButton.text}
                </Button>
              )}
              {plan && plan?.status !== 'active' && (
                <Button
                  label={renewButton.label.value}
                  color="text"
                  size="sm"
                  Icon={RotateCcw}
                  onClick={() => navigate({ to: App_Pricing_Path })}
                  disabled={!isOrganizationAdmin}
                >
                  {renewButton.text}
                </Button>
              )}
              {plan?.customerId && (
                <Button
                  label={billingButton.label.value}
                  color="text"
                  size="sm"
                  variant="outline"
                  Icon={CreditCard}
                  onClick={() => setIsBillingModalOpen(true)}
                  disabled={!isOrganizationAdmin}
                >
                  {billingButton.text}
                </Button>
              )}
            </>
          }
        />
        {!getIsFreePlan(plan) && plan?.status === 'active' && (
          // Kept away from the main actions: cancelling is rare and destructive.
          <div className="mt-4 flex justify-end border-t border-neutral/20 pt-3">
            <Button
              label={cancelButton.label.value}
              color="error"
              variant="hoverable"
              size="sm"
              Icon={CircleX}
              onClick={() => setIsCancellationModalOpen(true)}
              disabled={!isOrganizationAdmin}
            >
              {cancelButton.text}
            </Button>
          </div>
        )}
      </div>
      {plan?.customerId && (
        <BillingModal
          isOpen={isBillingModalOpen}
          onClose={() => setIsBillingModalOpen(false)}
        />
      )}
    </>
  );
};
