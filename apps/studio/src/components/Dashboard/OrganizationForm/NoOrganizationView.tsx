import { Button } from '@intlayer/design-system/button';
import { Plus } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

type NoOrganizationViewProps = {
  onClickCreateOrganization: () => void;
};

export const NoOrganizationView: FC<NoOrganizationViewProps> = ({
  onClickCreateOrganization,
}) => {
  const {
    createOrganizationButton,
    createOrganizationTitle,
    createOrganizationDescription,
  } = useIntlayer('organization-form');

  return (
    <EmptyState
      glyph="building"
      title={createOrganizationTitle}
      description={createOrganizationDescription}
    >
      <Button
        color="text"
        label={createOrganizationButton.ariaLabel.value}
        isFullWidth={false}
        variant="outline"
        onClick={onClickCreateOrganization}
        Icon={Plus}
      >
        {createOrganizationButton.text}
      </Button>
    </EmptyState>
  );
};
