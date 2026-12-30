import { PLAN_LIMITS } from '@intlayer/backend-contract/plans';
import { auth } from '@intlayer/config/built';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import {
  useDeleteSSOProvider,
  useListSSOProviders,
  useRegisterSSO,
  useSession,
} from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  FormSwitchSelector,
  useForm,
  useWatch,
} from '@intlayer/design-system/form';
import { App_Pricing_Path } from '@intlayer/design-system/routes';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';
import { Link } from '#components/Link/Link';
import { Skeleton } from '#components/Skeleton';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import {
  SettingsActions,
  SettingsCollapse,
  SettingsHeader,
  SettingsRow,
  SettingsRows,
} from '../../SettingsSectionLayout';
import { CurrentProviderInfo } from './CurrentProviderInfo';
import { OIDCConfigForm } from './OIDCConfigForm';
import { SAMLConfigForm } from './SAMLConfigForm';

// SSO Provider type from better-auth
export type SSOProvider = {
  id: string;
  providerId: string;
  issuer: string;
  domain: string;
  oidcConfig?: string;
  samlConfig?: string;
  organizationId?: string;
  userId: string;
};

// Define SSO config schema for registration
const useSSOConfigSchema = () => {
  const content = useIntlayer('sso-settings');

  return z
    .discriminatedUnion('enabled', [
      // State: SSO is Enabled (Fields are required)
      z.object({
        enabled: z.literal(true),
        providerType: z.enum(['saml', 'oidc']),
        domain: z
          .string()
          .check(z.minLength(1, content.domainIsRequired.value)),
        samlConfig: z.optional(
          z.object({
            issuer: z.optional(z.string()),
            entryPoint: z.optional(z.string()),
            cert: z.optional(z.string()),
          })
        ),
        oidcConfig: z.optional(
          z.object({
            issuer: z.optional(z.string()),
            clientId: z.optional(z.string()),
            clientSecret: z.optional(z.string()),
          })
        ),
      }),
      // State: SSO is Disabled (Fields are not required)
      z.object({
        enabled: z.literal(false),
        providerType: z.optional(z.enum(['saml', 'oidc'])),
        domain: z.optional(z.string()),
        samlConfig: z.optional(z.any()),
        oidcConfig: z.optional(z.any()),
      }),
    ])
    .check(
      z.superRefine((data, ctx) => {
        if (data.enabled) {
          if (data.providerType === 'oidc') {
            if (!data.oidcConfig?.issuer) {
              ctx.addIssue({
                code: 'custom',
                message: content.issuerIsRequired.value,
                path: ['oidcConfig', 'issuer'],
              });
            } else if (!/^https?:\/\//.test(data.oidcConfig.issuer)) {
              ctx.addIssue({
                code: 'custom',
                message: content.invalidUrl.value,
                path: ['oidcConfig', 'issuer'],
              });
            }

            if (!data.oidcConfig?.clientId) {
              ctx.addIssue({
                code: 'custom',
                message: content.clientIdIsRequired.value,
                path: ['oidcConfig', 'clientId'],
              });
            }

            if (!data.oidcConfig?.clientSecret) {
              ctx.addIssue({
                code: 'custom',
                message: content.clientSecretIsRequired.value,
                path: ['oidcConfig', 'clientSecret'],
              });
            }
          }

          if (data.providerType === 'saml') {
            if (!data.samlConfig?.issuer) {
              ctx.addIssue({
                code: 'custom',
                message: content.issuerIsRequired.value,
                path: ['samlConfig', 'issuer'],
              });
            }

            if (!data.samlConfig?.entryPoint) {
              ctx.addIssue({
                code: 'custom',
                message: content.entryPointIsRequired.value,
                path: ['samlConfig', 'entryPoint'],
              });
            } else if (!/^https?:\/\//.test(data.samlConfig.entryPoint)) {
              ctx.addIssue({
                code: 'custom',
                message: content.invalidUrl.value,
                path: ['samlConfig', 'entryPoint'],
              });
            }

            if (!data.samlConfig?.cert) {
              ctx.addIssue({
                code: 'custom',
                message: content.certificateIsRequired.value,
                path: ['samlConfig', 'cert'],
              });
            }
          }
        }
      })
    );
};

type SSOFormData = z.infer<ReturnType<typeof useSSOConfigSchema>>;

// Default values for SSO form
const defaultSSOValues: Partial<SSOFormData> = {
  enabled: false,
  providerType: 'oidc',
  domain: '',
  samlConfig: undefined,
  oidcConfig: undefined,
};

export const SSOSettings: FC = () => {
  const { session } = useSession();
  const { organization, roles } = session ?? {};
  const isOrganizationAdmin =
    !!roles?.includes('org_admin') || !!roles?.includes('admin');

  const SSOConfigSchema = useSSOConfigSchema();
  const { mutate: registerSSO, isPending: isPendingRegisterSSO } =
    useRegisterSSO();
  const { mutate: deleteSSOProvider, isPending: isPendingDelete } =
    useDeleteSSOProvider();
  const { data: ssoProvidersData, isLoading: isLoadingProviders } =
    useListSSOProviders();

  const form = useForm(SSOConfigSchema, {
    defaultValues: defaultSSOValues,
  });

  const {
    title,
    description,
    enabledLabel,
    providerTypeLabel,
    providerTypeOptions,
    domainsLabel,
    domainsPlaceholder,
    domainsDescription,
    saveButton,
    planRequired,
    seePlans,
  } = useIntlayer('sso-settings');

  // Get existing SSO provider for this organization
  const existingProvider = (ssoProvidersData?.data as SSOProvider[])?.find(
    (provider) => provider.organizationId === organization?.id
  );

  // Derive state from form values instead of using effects
  const formValues = useWatch({ form });
  const { plan } = organization ?? {};
  // A provider registered before stays editable, so that it can be removed
  const isSSOAvailable =
    IS_SELF_HOSTED ||
    PLAN_LIMITS[plan?.status === 'active' ? plan.type : 'FREE'].hasSSO ||
    Boolean(existingProvider);
  const isSsoEnabled = Boolean(formValues.enabled);

  const providerType = (formValues.providerType as 'saml' | 'oidc') ?? 'oidc';

  // Set enabled to true if there's an existing provider (only once on mount)
  useEffect(() => {
    if (existingProvider && !formValues.enabled) {
      form.reset({ ...formValues, enabled: true });
    }
  }, [existingProvider?.id]); // Only depend on the provider ID, not the whole object

  // Handle form submission - register SSO provider with better-auth
  const onSubmitSuccess = async (data: SSOFormData) => {
    if (!organization?.id) return;

    if (!data.enabled) {
      if (existingProvider) {
        await new Promise<void>((resolve, reject) => {
          deleteSSOProvider(
            { providerId: existingProvider.providerId },
            {
              onSuccess: () => {
                form.reset(defaultSSOValues);
                resolve();
              },
              onError: (e: Error) => reject(e),
            }
          );
        });
      }
      return;
    }

    const providerId = `${organization.id}-${data.providerType}`;

    const registrationData: any = {
      providerId,
      domain: data.domain?.toLowerCase().trim(),
      organizationId: organization.id,
    };

    if (data.providerType === 'oidc' && data.oidcConfig) {
      registrationData.issuer = data.oidcConfig.issuer;
      registrationData.oidcConfig = {
        clientId: data.oidcConfig.clientId,
        clientSecret: data.oidcConfig.clientSecret,
      };
    } else if (data.providerType === 'saml' && data.samlConfig) {
      const backendURL = auth?.backendURL ?? BACKEND_URL;
      registrationData.issuer = data.samlConfig.issuer;
      registrationData.samlConfig = {
        entryPoint: data.samlConfig.entryPoint,
        cert: data.samlConfig.cert,
        callbackUrl: `${backendURL}/api/auth/sso/saml2/sp/acs/${providerId}`,
        spMetadata: {},
      };
    }

    if (!registrationData.issuer) return;

    try {
      if (existingProvider) {
        await new Promise<void>((resolve, reject) => {
          deleteSSOProvider(
            { providerId: existingProvider.providerId },
            { onSuccess: () => resolve(), onError: (e: Error) => reject(e) }
          );
        });
      }

      registerSSO(registrationData);
    } catch {
      // Error toast already shown globally by ReactQueryProvider
    }
  };

  // Handle delete SSO provider
  const handleDeleteProvider = () => {
    if (!existingProvider) return;

    deleteSSOProvider(
      { providerId: existingProvider.providerId },
      {
        onSuccess: () => {
          form.reset(defaultSSOValues);
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <SettingsHeader title={title} description={description} />

      {!isSSOAvailable && !isLoadingProviders && (
        <p className="text-sm text-neutral">
          {planRequired}{' '}
          <Link to={App_Pricing_Path} label={seePlans.value} color="text">
            {seePlans}
          </Link>
        </p>
      )}

      <Form onSubmitSuccess={onSubmitSuccess} className="w-full" form={form}>
        <SettingsRows>
          <SettingsRow
            title={enabledLabel}
            control={
              isLoadingProviders ? (
                <Skeleton className="h-7 w-16 rounded-full" />
              ) : (
                <FormSwitchSelector
                  name="enabled"
                  aria-label={enabledLabel.value}
                  color="text"
                  size="sm"
                  disabled={!isOrganizationAdmin || !isSSOAvailable}
                />
              )
            }
          >
            <SettingsCollapse isOpen={isSsoEnabled && !isLoadingProviders}>
              {existingProvider ? (
                <CurrentProviderInfo
                  existingProvider={existingProvider}
                  existingProviderType={providerType}
                  isOrganizationAdmin={isOrganizationAdmin}
                  handleDeleteProvider={handleDeleteProvider}
                  isPendingDelete={isPendingDelete}
                />
              ) : (
                <>
                  <FormSwitchSelector
                    name="providerType"
                    label={providerTypeLabel}
                    size="sm"
                    shape="squircle"
                    disabled={!isOrganizationAdmin}
                    choices={[
                      { value: 'oidc', content: providerTypeOptions.oidc },
                      { value: 'saml', content: providerTypeOptions.saml },
                    ]}
                  />
                  <FormInput
                    name="domain"
                    label={domainsLabel}
                    description={domainsDescription}
                    placeholder={domainsPlaceholder.value}
                    autoComplete="off"
                    disabled={!isOrganizationAdmin}
                  />
                  {providerType === 'saml' ? (
                    <SAMLConfigForm isOrganizationAdmin={isOrganizationAdmin} />
                  ) : (
                    <OIDCConfigForm isOrganizationAdmin={isOrganizationAdmin} />
                  )}
                </>
              )}
            </SettingsCollapse>
          </SettingsRow>
        </SettingsRows>

        {/* A registered provider can only be removed */}
        {!(existingProvider && isSsoEnabled) && (
          <SettingsActions>
            <FormButton
              type="submit"
              color="text"
              disabled={
                !isOrganizationAdmin || isLoadingProviders || !isSSOAvailable
              }
              isLoading={isPendingRegisterSSO}
              label={saveButton.ariaLabel.value}
            >
              {saveButton.text}
            </FormButton>
          </SettingsActions>
        )}
      </Form>
    </div>
  );
};
