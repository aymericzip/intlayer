import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import {
  useGetOrganizations,
  useSelectOrganization,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useSearch } from '@intlayer/design-system/hooks';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import { Loader } from '@intlayer/design-system/loader';
import { Modal } from '@intlayer/design-system/modal';
import {
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { Plus } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { NoOrganizationView } from './NoOrganizationView';
import { OrganizationCreationForm } from './OrganizationCreationForm';

type OrganizationListProps = {
  selectedOrganizationId?: OrganizationAPI['id'] | string;
  onSelectOrganization?: (organization: OrganizationAPI) => void;
  isPending?: boolean;
};

export const OrganizationList: FC<OrganizationListProps> = ({
  selectedOrganizationId,
  onSelectOrganization,
  isPending,
}) => {
  const { search, setSearch } = useSearch({});

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const {
    data: organizationsResponse,
    isPending: isLoadingOrganizations,
    refetch,
  } = useGetOrganizations({
    search,
    page: currentPage.toString(),
    pageSize: itemsPerPage.toString(),
  });

  const organizations = organizationsResponse?.data ?? [];
  const totalPages = organizationsResponse?.total_pages ?? 1;
  const totalItems = organizationsResponse?.total_items ?? 0;

  const { mutate: selectOrganization } = useSelectOrganization();

  const { selectButton, addOrganizationButton } =
    useIntlayer('organization-form');
  const { searchPlaceholder, noOrganizationFound } =
    useIntlayer('organization-list');
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const navigate = useLocalizedNavigate();

  const handleSelectOrganization = (organizationId: OrganizationAPI['id']) => {
    if (onSelectOrganization) {
      const organization = organizations.find(
        (organization: any) => organization.id === organizationId
      );

      if (!organization) return;

      onSelectOrganization(organization);
      return;
    }

    selectOrganization(organizationId, {
      onSuccess: () => {
        navigate({ to: App_Dashboard_Projects_Path });
      },
    });
  };

  return (
    <div className="flex size-full flex-1 flex-col gap-10">
      <SearchInput
        placeholder={searchPlaceholder.value}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />
      <Loader isLoading={isLoadingOrganizations}>
        <div className="flex w-full flex-1 flex-col items-center p-10">
          {organizations.length > 0 ? (
            <ul className="flex w-full flex-wrap gap-3">
              {organizations.map((organization: any) => (
                <li
                  className="flex w-full max-w-sm flex-col rounded-lg"
                  key={String(organization.id)}
                >
                  <Container
                    padding="md"
                    roundedSize="2xl"
                    border
                    borderColor="neutral"
                    className="gap-3"
                  >
                    <h2 className="font-bold">{organization.name}</h2>
                    <Button
                      onClick={() => handleSelectOrganization(organization.id)}
                      label={selectButton.ariaLabel.value}
                      color="text"
                      isSelected={selectedOrganizationId === organization.id}
                      className="mt-auto flex items-center gap-2"
                      isLoading={isPending}
                      Icon={
                        selectedOrganizationId
                          ? () => (
                              <Checkbox
                                color="text-inverse"
                                name={`select-organization-checkbox-${organization.id}`}
                                checked={
                                  selectedOrganizationId === organization.id
                                }
                              />
                            )
                          : undefined
                      }
                    >
                      {String(selectedOrganizationId) ===
                      String(organization.id)
                        ? selectButton.selected.value
                        : selectButton.unselected.value}
                    </Button>
                  </Container>
                </li>
              ))}
            </ul>
          ) : (
            <Container
              padding="md"
              roundedSize="2xl"
              className="m-auto flex justify-center p-6"
              border
              borderColor="neutral"
            >
              {search ? (
                <span className="m-auto text-sm text-neutral">
                  {noOrganizationFound}
                </span>
              ) : (
                <NoOrganizationView
                  onClickCreateOrganization={() => setIsCreationModalOpen(true)}
                />
              )}
            </Container>
          )}
        </div>
      </Loader>
      <Button
        label={addOrganizationButton.ariaLabel.value}
        Icon={Plus}
        color="text"
        className="ms-auto mt-12"
        variant="outline"
        onClick={() => setIsCreationModalOpen(true)}
      >
        {addOrganizationButton.text}
      </Button>

      <div className="flex flex-col items-end gap-4">
        <ShowingResultsNumberItems
          currentPage={currentPage}
          pageSize={itemsPerPage}
          totalItems={totalItems}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => {
            setCurrentPage(page);
            refetch();
          }}
          showFirstLast={true}
          showPrevNext={true}
          maxVisiblePages={5}
          color="text"
        />
      </div>

      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        hasCloseButton
        padding="md"
        border
        borderColor="neutral"
        roundedSize="2xl"
      >
        <OrganizationCreationForm />
      </Modal>
    </div>
  );
};
