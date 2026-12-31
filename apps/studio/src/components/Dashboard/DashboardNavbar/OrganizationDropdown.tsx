import {
  useGetOrganizations,
  useSelectOrganization,
  useSession,
} from '@intlayer/design-system/api';
import { DropDown } from '@intlayer/design-system/drop-down';
import { useIsMounted } from '@intlayer/design-system/hooks';
import { ChevronsUpDown } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { EntityLogo } from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { OrganizationCreationForm } from '../OrganizationForm/OrganizationCreationForm';
import { focusSelectorMenu } from './focusSelectorMenu';
import { SelectorMenu } from './SelectorMenu';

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
  const navigate = useLocalizedNavigate();
  const {
    organizationTrigger,
    selectOrganizationInstruction,
    createNewOrganization,
  } = useIntlayer('dashboard-navbar');
  const { searchPlaceholder, noOrganizationFound } =
    useIntlayer('organization-list');

  const { organization } = session ?? {};

  // The current organization stays first, and is the only one until hydration
  const listedOrganizations = organization
    ? [
        organization,
        ...(isMounted ? (organizations?.data ?? []) : []).filter(
          ({ id }) => id !== organization.id
        ),
      ]
    : [];

  return organization ? (
    <>
      <Modal
        title={createNewOrganization.text}
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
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
          onClick={focusSelectorMenu}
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
          <SelectorMenu
            title={selectOrganizationInstruction}
            items={listedOrganizations.map(({ id, name, domain }) => ({
              id: String(id),
              name,
              keywords: [domain],
              icon: <EntityLogo name={name} />,
            }))}
            selectedId={String(organization.id)}
            pendingId={
              isSelectingOrganization
                ? String(selectedOrganizationId)
                : undefined
            }
            onSelect={selectOrganization}
            search={{
              placeholder: searchPlaceholder.value,
              emptyMessage: noOrganizationFound,
            }}
            createAction={{
              label: createNewOrganization.label.value,
              text: createNewOrganization.text,
              onClick: () => setIsCreationModalOpen(true),
            }}
          />
        </DropDown.Panel>
      </DropDown>
    </>
  ) : (
    <></>
  );
};
