import { PLAN_NAMES } from '@intlayer/backend-contract/plans';
import { useCreatePromoCode } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  FormSelect,
  FormSwitchSelector,
  useForm,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
import { Select } from '@intlayer/design-system/select';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type CreatePromoCodeFormData,
  useCreatePromoCodeFormSchema,
} from './useCreatePromoCodeFormSchema';

type ExpirationPreset = 'none' | '1m' | '2m' | '3m' | '6m' | '1y' | 'custom';

const computeExpiresAt = (preset: ExpirationPreset): string | undefined => {
  if (preset === 'none' || preset === 'custom') return undefined;
  const now = new Date();
  switch (preset) {
    case '1m':
      return new Date(now.setMonth(now.getMonth() + 1))
        .toISOString()
        .slice(0, 10);
    case '2m':
      return new Date(now.setMonth(now.getMonth() + 2))
        .toISOString()
        .slice(0, 10);
    case '3m':
      return new Date(now.setMonth(now.getMonth() + 3))
        .toISOString()
        .slice(0, 10);
    case '6m':
      return new Date(now.setMonth(now.getMonth() + 6))
        .toISOString()
        .slice(0, 10);
    case '1y':
      return new Date(now.setFullYear(now.getFullYear() + 1))
        .toISOString()
        .slice(0, 10);
  }
};

type CreatePromoCodeFormProps = {
  onSuccess?: () => void;
  affiliateId?: string;
};

export const CreatePromoCodeForm: FC<CreatePromoCodeFormProps> = ({
  onSuccess,
  affiliateId,
}) => {
  const content = useIntlayer('admin-promo-codes');
  const schema = useCreatePromoCodeFormSchema();
  const [expirationPreset, setExpirationPreset] =
    useState<ExpirationPreset>('none');

  const form = useForm(schema, {
    defaultValues: {
      discountType: 'percentage',
      discountValue: 10,
      plan: 'all',
      period: 'all',
      isPublic: false,
    },
  });

  const { mutateAsync: createPromoCode, isPending } = useCreatePromoCode();

  const handlePresetChange = (value: string) => {
    const preset = value as ExpirationPreset;
    setExpirationPreset(preset);
    form.setValue(
      'expiresAt',
      preset !== 'custom' ? computeExpiresAt(preset) : undefined
    );
  };

  const PRESETS: { value: ExpirationPreset; label: string }[] = [
    { value: 'none', label: content.expirationPresets.none.value },
    { value: '1m', label: content.expirationPresets.oneMonth.value },
    { value: '2m', label: content.expirationPresets.twoMonths.value },
    { value: '3m', label: content.expirationPresets.threeMonths.value },
    { value: '6m', label: content.expirationPresets.sixMonths.value },
    { value: '1y', label: content.expirationPresets.oneYear.value },
    { value: 'custom', label: content.expirationPresets.custom.value },
  ];

  const handleSubmit = async (data: CreatePromoCodeFormData) => {
    await createPromoCode({
      code: data.code.toUpperCase(),
      discountType: data.discountType as 'amount' | 'percentage',
      discountValue: data.discountValue,
      affiliateId,
      plans: data.plan === 'all' ? undefined : [data.plan],
      periods: data.period === 'all' ? undefined : [data.period],
      maxRedemptions: data.maxRedemptions,
      isPublic: data.isPublic,
      startsAt: data.startsAt ? `${data.startsAt}T00:00:00.000Z` : undefined,
      // The code stays valid until the end of the chosen day
      expiresAt: data.expiresAt ? `${data.expiresAt}T23:59:59.999Z` : undefined,
    });
    form.reset();
    setExpirationPreset('none');
    onSuccess?.();
  };

  return (
    <Form
      toolName="createPromoCode"
      toolDescription="Fill the promo code form. The user picks the discount type and expiration, then creates it."
      onSubmitSuccess={handleSubmit}
      className="flex flex-col gap-6"
      form={form}
    >
      <FormInput
        name="code"
        toolParamDescription="Promo code customers enter at checkout."
        label={content.codeLabel.value}
        placeholder={content.codePlaceholder.value}
        isRequired
      />

      <FormSelect
        name="discountType"
        label={content.discountTypeLabel.value}
        isRequired
      >
        <Select.Trigger>
          <Select.Value placeholder={content.discountTypePlaceholder.value} />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="percentage">
            {content.percentage.value}
          </Select.Item>
          <Select.Item value="amount">{content.amount.value}</Select.Item>
        </Select.Content>
      </FormSelect>

      <FormInput
        name="discountValue"
        toolParamDescription="Discount value: a percentage or an amount, depending on the discount type."
        type="number"
        label={content.discountValueLabel.value}
        isRequired
      />

      <FormSelect name="plan" label={content.plansLabel.value}>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="all">{content.everyPlan.value}</Select.Item>
          <Select.Item value="premium">{PLAN_NAMES.PREMIUM}</Select.Item>
          <Select.Item value="enterprise">{PLAN_NAMES.ENTERPRISE}</Select.Item>
          <Select.Item value="lifetime">{PLAN_NAMES.LIFETIME}</Select.Item>
        </Select.Content>
      </FormSelect>

      <FormSelect name="period" label={content.periodsLabel.value}>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="all">{content.everyPeriod.value}</Select.Item>
          <Select.Item value="monthly">{content.monthly.value}</Select.Item>
          <Select.Item value="yearly">{content.yearly.value}</Select.Item>
        </Select.Content>
      </FormSelect>

      <FormInput
        name="maxRedemptions"
        toolParamDescription="Maximum number of paid uses, empty for no maximum."
        type="number"
        min={1}
        label={content.maxRedemptionsLabel.value}
      />

      <FormInput
        name="startsAt"
        toolParamDescription="Date from which the promo code can be used, empty for now."
        type="date"
        label={content.startsAtLabel.value}
      />

      <div className="flex w-full flex-col gap-1 px-1">
        <span className="ms-1 mb-1 text-sm leading-none font-bold select-none">
          {content.expiresAtLabel.value}
        </span>
        <Select value={expirationPreset} onValueChange={handlePresetChange}>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            {PRESETS.map(({ value, label }) => (
              <Select.Item key={value} value={value}>
                {label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </div>

      {expirationPreset === 'custom' && (
        <FormInput
          name="expiresAt"
          toolParamDescription="Expiration date of the promo code."
          type="date"
          min={new Date().toISOString().slice(0, 10)}
        />
      )}

      <FormSwitchSelector
        name="isPublic"
        label={content.publicLabel}
        description={content.publicDescription.value}
        color="text"
        size="sm"
      />

      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          isLoading={isPending}
          label={content.submitButton.value}
        >
          {isPending ? content.creating.value : content.submitButton.value}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
export default CreatePromoCodeForm;
