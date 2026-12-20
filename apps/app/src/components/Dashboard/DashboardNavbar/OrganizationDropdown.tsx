import {
  useGetOrganizations,
  useSelectOrganization,
  useSession,
  useUnselectOrganization,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { useIsMounted } from '@intlayer/design-system/hooks';
import { Modal } from '@intlayer/design-system/modal';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { ChevronsUpDown } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { OrganizationCreationForm } from '../OrganizationForm/OrganizationCreationForm';

export const OrganizationDropdown: FC = () => {
  const { session } = useSession();
  const isMounted = useIsMounted();
  const { data: organizations } = useGetOrganizations();
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const {
    mutate: selectOrganization,
    isPending: isSelectingOrganization,
    variables: selectedOrganizationId,
  } = useSelectOrganization();
  const {
    mutate: unselectOrganization,
    isPending: isUnselectOrganizationLoading,
  } = useUnselectOrganization();
  const navigate = useLocalizedNavigate();
  const {
    organizationTrigger,
    organizationLogout,
    selectOrganizationInstruction,
    noOtherOrganizations,
    createNewOrganization,
  } = useIntlayer('dashboard-navbar');

  const { organization } = session ?? {};

  const handleUnselectOrganization = async () => {
    unselectOrganization(undefined);
  };

  const otherOrganizations = isMounted
    ? (organizations?.data ?? [])
        .filter(({ id }) => id !== organization?.id)
        .slice(0, 10)
    : [];

  return organization ? (
    <>
      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
        roundedSize="2xl"
        border
        borderColor="neutral"
      >
        <OrganizationCreationForm
          onOrganizationCreated={() => {
            setIsCreationModalOpen(false);
            navigate({ to: App_Dashboard_Projects_Path });
          }}
        />
      </Modal>
      <DropDown identifier="organization-dropdown">
        <DropDown.Trigger
          identifier="organization-dropdown"
          label={organizationTrigger.label.value}
          variant="hoverable"
          color="neutral"
          size="custom"
          textAlign="left"
          IconRight={ChevronsUpDown}
          iconClassName="ms-1 size-3.5 opacity-70"
          className="min-h-8 max-w-40 gap-1.5 rounded-lg! px-2! py-1! text-sm font-medium"
        >
          <span className="truncate">{organization.name}</span>
        </DropDown.Trigger>

        <DropDown.Panel identifier="organization-dropdown" isFocusable>
          <Container
            padding="lg"
            transparency="none"
            roundedSize="2xl"
            className="gap-2 border border-text/10"
          >
            <div className="flex flex-col gap-3">
              <span className="font-bold">{selectOrganizationInstruction}</span>
              {otherOrganizations.length ? (
                otherOrganizations.map(({ id, name }) => (
                  <Button
                    key={id}
                    variant="outline"
                    color="text"
                    label={name}
                    onClick={() => selectOrganization(id)}
                    disabled={isSelectingOrganization}
                    isLoading={
                      isSelectingOrganization && selectedOrganizationId === id
                    }
                  >
                    {name}
                  </Button>
                ))
              ) : (
                <span className="text-center text-xs text-neutral">
                  {noOtherOrganizations}
                </span>
              )}
            </div>
            <Button
              variant="outline"
              color="text"
              className="mt-6"
              label={createNewOrganization.label.value}
              onClick={() => setIsCreationModalOpen(true)}
            >
              {createNewOrganization.text}
            </Button>
            <Button
              variant="outline"
              color="text"
              label={organizationLogout.label.value}
              onClick={handleUnselectOrganization}
              isLoading={isUnselectOrganizationLoading}
            >
              {organizationLogout.text}
            </Button>
          </Container>
        </DropDown.Panel>
      </DropDown>
    </>
  ) : (
    <></>
  );
};
