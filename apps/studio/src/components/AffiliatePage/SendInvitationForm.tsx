import { useSendAffiliateInvitation } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type SendInvitationFormData,
  useSendInvitationFormSchema,
} from './useSendInvitationFormSchema';

type SendInvitationFormProps = {
  onSuccess?: () => void;
};

export const SendInvitationForm: FC<SendInvitationFormProps> = ({
  onSuccess,
}) => {
  const content = useIntlayer('send-invitation-form');
  const schema = useSendInvitationFormSchema();
  const form = useForm(schema, {
    defaultValues: { commissionRate: 10 },
  });
  const { mutateAsync: sendInvitation, isPending } =
    useSendAffiliateInvitation();

  const handleSubmit = async (data: SendInvitationFormData) => {
    await sendInvitation({
      email: data.email,
      commissionRate: data.commissionRate,
      commissionType: 'recurring',
    });
    form.reset();
    onSuccess?.();
  };

  return (
    <Form
      toolName="createAffiliateInvitation"
      toolDescription="Fill the affiliate invitation form with a partner email and a commission rate. The user reviews and sends it."
      onSubmitSuccess={handleSubmit}
      className="flex flex-col gap-6"
      form={form}
    >
      <FormInput
        name="email"
        toolParamDescription="Email address of the partner to invite."
        type="email"
        label={content.emailAddress.value}
        placeholder={content.partnerEmailPlaceholder.value}
        isRequired
      />

      <FormInput
        name="commissionRate"
        toolParamDescription="Commission rate granted to the partner, in percent."
        type="number"
        label={content.commissionRate.value}
        isRequired
      />

      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          isLoading={isPending}
          label={content.sendInvitationLabel.value}
        >
          {isPending ? content.sending : content.sendInvitation}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
