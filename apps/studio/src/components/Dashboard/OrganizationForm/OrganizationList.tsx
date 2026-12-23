import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import {
  useGetOrganizations,
  useSelectOrganization,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useSearch } from '@intlayer/design-system/hooks';
import { SearchInput } from '@intlayer/design-system/input';
import { Loader } from '@intlayer/design-system/loader';
import { Modal } from '@intlayer/design-system/modal';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { Check, ChevronRight, Plus, Users } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { NoResults } from '#components/EmptyState/NoResults';
import { EntityLogo } from '#components/EntityLogo/EntityLogo';
import { ListPagination } from '#components/ListPagination/ListPagination';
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
  const [currentPage, setCurrentPage] = useState(1);
  const [openedId, setOpenedId] = useState<OrganizationAPI['id']>();
  // A search starts over from its first page
  const { search, setSearch } = useSearch({
    onSearch: () => setCurrentPage(1),
    onClear: () => setCurrentPage(1),
  });
  const itemsPerPage = 10;

  const { data: organizationsResponse, isPending: isLoadingOrganizations } =
    useGetOrganizations({
      search,
      page: currentPage.toString(),
      pageSize: itemsPerPage.toString(),
    });

  const organizations = organizationsResponse?.data ?? [];
  const totalPages = organizationsResponse?.total_pages ?? 1;
  const totalItems = organizationsResponse?.total_items ?? 0;

  const { mutate: selectOrganization, isPending: isSelectingOrganization } =
    useSelectOrganization();

  const { addOrganizationButton } = useIntlayer('organization-form');
  const { searchPlaceholder, noOrganizationFound } =
    useIntlayer('organization-list');
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const navigate = useLocalizedNavigate();

  const handleSelectOrganization = (organizationId: OrganizationAPI['id']) => {
    setOpenedId(organizationId);

    if (onSelectOrganization) {
      const organization = organizations.find(
        ({ id }) => id === organizationId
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

  // The parent handles the selection when it passes `onSelectOrganization`
  const isOpening = isPending || isSelectingOrganization;

  return (
    <div className="mx-auto flex size-full max-w-3xl flex-1 flex-col gap-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="w-full max-w-md">
          <SearchInput
            aria-label={searchPlaceholder.value}
            placeholder={searchPlaceholder.value}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button
          label={addOrganizationButton.ariaLabel.value}
          Icon={Plus}
          color="text"
          onClick={() => setIsCreationModalOpen(true)}
        >
          {addOrganizationButton.text}
        </Button>
      </div>

      <Loader isLoading={isLoadingOrganizations}>
        {organizations.length > 0 ? (
          <Container
            padding="none"
            roundedSize="2xl"
            border
            borderColor="neutral"
            className="overflow-hidden"
          >
            <ul className="flex flex-col divide-y divide-neutral/15">
              {organizations.map(({ id, name, membersIds }) => {
                const isSelected =
                  String(selectedOrganizationId) === String(id);

                return (
                  <li key={String(id)}>
                    <button
                      type="button"
                      aria-label={name}
                      aria-current={isSelected || undefined}
                      aria-busy={(isOpening && openedId === id) || undefined}
                      disabled={isOpening}
                      onClick={() => handleSelectOrganization(id)}
                      className="group/row flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-text/5 focus-visible:bg-text/10 focus-visible:outline-none disabled:cursor-default"
                    >
                      <EntityLogo name={name} size="lg" />
                      <span
                        className="min-w-0 flex-1 truncate font-semibold"
                        title={name}
                      >
                        {name}
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-sm text-neutral tabular-nums">
                        <Users className="size-4" aria-hidden />
                        {membersIds.length}
                      </span>
                      <span className="flex size-5 shrink-0 rtl-mirror-icons items-center justify-center">
                        {isOpening && openedId === id ? (
                          <Loader className="size-5 flex-none" />
                        ) : isSelected ? (
                          <Check className="size-5" aria-hidden />
                        ) : (
                          <ChevronRight
                            className="size-5 text-neutral transition-colors group-hover/row:text-text"
                            aria-hidden
                          />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Container>
        ) : search ? (
          <NoResults title={noOrganizationFound} />
        ) : (
          <div className="m-auto flex justify-center py-6">
            <NoOrganizationView
              onClickCreateOrganization={() => setIsCreationModalOpen(true)}
            />
          </div>
        )}
      </Loader>

      <ListPagination
        page={currentPage}
        pageSize={itemsPerPage}
        totalItems={totalItems}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <Modal
        aria-label={addOrganizationButton.text.value}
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
