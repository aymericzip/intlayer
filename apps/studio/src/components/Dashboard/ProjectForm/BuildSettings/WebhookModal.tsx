import type { Webhook } from '@intlayer/backend-contract/project';
import {
  Form,
  FormButton,
  FormInput,
  FormLabel,
  FormSwitchSelector,
  useForm,
} from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

const createWebhookSchema = (nameRequired: string, invalidUrl: string) =>
  z.object({
    name: z.string().check(z.minLength(1, nameRequired)),
    url: z.url(invalidUrl),
    secret: z.optional(z.string()),
    enabled: z._default(z.boolean(), true),
  });

type WebhookFormData = z.infer<ReturnType<typeof createWebhookSchema>>;

interface WebhookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: Webhook) => void;
  initialValues?: Webhook;
}

export const WebhookModal: FC<WebhookModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialValues,
}) => {
  const { webhooksSection } = useIntlayer('build-settings');
  const { modal, validationErrors } = webhooksSection;

  const schema = createWebhookSchema(
    validationErrors.nameRequired.value,
    validationErrors.invalidUrl.value
  );

  const form = useForm(schema, {
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialValues ?? { enabled: true });
    }
  }, [isOpen, initialValues]);

  const onSubmit = (data: WebhookFormData) => {
    onConfirm(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialValues ? modal.titleEdit : modal.titleAdd}
      padding="md"
    >
      <Form
        toolName="submitWebhookForm"
        toolDescription="Fill a webhook that the current project calls to trigger a build. The user reviews and confirms it."
        onSubmitSuccess={onSubmit}
        form={form}
      >
        <div className="flex flex-col gap-6">
          {/* Name Field */}
          <div className="flex flex-col gap-2">
            <FormLabel>{modal.nameLabel.value}</FormLabel>
            <p className="text-xs text-neutral">
              {modal.nameDescription.value}
            </p>
            <FormInput
              name="name"
              toolParamDescription="Name of the webhook, e.g. Production Vercel."
              placeholder="e.g. Production Vercel"
              isRequired
            />
          </div>

          {/* URL Field */}
          <div className="flex flex-col gap-2">
            <FormLabel>{modal.urlLabel.value}</FormLabel>
            <p className="text-xs text-neutral">{modal.urlDescription.value}</p>
            <FormInput
              name="url"
              toolParamDescription="HTTPS URL called to trigger the build."
              placeholder="https://api.vercel.com/..."
              isRequired
            />
          </div>

          {/* Secret Field */}
          <div className="flex flex-col gap-2">
            <FormLabel>{modal.secretLabel.value}</FormLabel>
            <p className="text-xs text-neutral">
              {modal.secretDescription.value}
            </p>
            <FormInput
              name="secret"
              toolParamDescription="Leave empty: the user pastes this secret themselves."
              type="password"
              placeholder="••••••••••••••••"
              autoComplete="off"
            />
          </div>

          {/* Enabled Switch */}
          <FormSwitchSelector
            name="enabled"
            label={modal.enabledLabel.value}
            color="text"
          />

          <ModalActions className="mt-0">
            <FormButton type="submit" color="text" label={modal.confirm.value}>
              {modal.confirm}
            </FormButton>
          </ModalActions>
        </div>
      </Form>
    </Modal>
  );
};
