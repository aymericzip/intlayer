import type {
  InstanceService,
  ServiceState,
} from '@intlayer/backend-contract/instance';
import { useGetInstanceServices } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { TriangleAlert, X } from '@intlayer/design-system/icons';
import { Website_Doc_SelfHosting } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { IS_SELF_HOSTED } from '#utils/selfHosted';

const INSTANCE_SERVICES = [
  's3',
  'redis',
] as const satisfies readonly InstanceService[];

/** State each message was hidden in: another failure shows it again. */
type DismissedStates = Partial<Record<InstanceService, ServiceState>>;

const DISMISSED_STATES_KEY = 'intlayer:dismissed-instance-services';
const NO_DISMISSED_STATE: DismissedStates = {};

/**
 * Error strips of a self-hosted instance running without Redis or its S3
 * storage: what does not work, and what to check. Nothing on the hosted cloud.
 */
export const InstanceStatusBanner: FC = () => {
  const { data: services } = useGetInstanceServices(
    IS_SELF_HOSTED ? undefined : { enabled: false }
  );
  const [dismissedStates, setDismissedStates] =
    usePersistedStore<DismissedStates>(
      DISMISSED_STATES_KEY,
      NO_DISMISSED_STATE
    );
  const { guide, dismiss, ...serviceContents } = useIntlayer(
    'instance-status-banner'
  );

  if (!services) return null;

  return INSTANCE_SERVICES.map((service) => {
    const state = services[service];

    if (state === 'connected' || dismissedStates[service] === state) {
      return null;
    }

    const { title, impact, fix } = serviceContents[service];

    return (
      <div
        key={service}
        role="alert"
        className="flex w-full shrink-0 items-start gap-3 border-b border-error/40! bg-error/10 px-4 py-3 text-sm"
      >
        <TriangleAlert
          className="mt-0.5 size-4 shrink-0 text-error"
          aria-hidden
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="font-medium text-text">{title[state]}</p>
          <p className="text-text/80">{impact}</p>
          <p className="text-text/80">
            {fix}{' '}
            <Link
              to={Website_Doc_SelfHosting}
              color="text"
              underlined
              isExternalLink
              label={guide.value}
            >
              {guide}
            </Link>
          </p>
        </div>
        <Button
          type="button"
          label={dismiss.value}
          onClick={() =>
            setDismissedStates((states) => ({ ...states, [service]: state }))
          }
          Icon={X}
          variant="hoverable"
          size="icon-md"
          className="shrink-0"
        />
      </div>
    );
  });
};
