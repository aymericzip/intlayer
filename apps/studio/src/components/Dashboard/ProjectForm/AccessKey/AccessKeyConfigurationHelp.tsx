import { Info } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CopyableCode } from '#components/EmptyState/SetupSteps';

const POPOVER_IDENTIFIER = 'access-key-configuration';

const CONFIGURATION_CODE = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},`;

const ENVIRONMENT_CODE = `INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret`;

/** Info icon showing where the credentials of an access key go. */
export const AccessKeyConfigurationHelp: FC = () => {
  const { label, description } =
    useIntlayer('access-key-form').configurationHelp;

  return (
    <PopoverStatic identifier={POPOVER_IDENTIFIER}>
      <button
        type="button"
        aria-label={label.value}
        className="cursor-pointer rounded-full text-neutral hover:text-text"
      >
        <Info className="size-4" aria-hidden />
      </button>
      <PopoverStatic.Detail
        identifier={POPOVER_IDENTIFIER}
        isFocusable
        xAlign="center"
        yAlign="above"
        className="w-104 max-w-[80vw] cursor-default gap-3 p-4 text-text"
      >
        <p>{description}</p>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-neutral">intlayer.config.ts</span>
          <CopyableCode code={CONFIGURATION_CODE} lang="typescript" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-neutral">.env</span>
          <CopyableCode code={ENVIRONMENT_CODE} />
        </div>
      </PopoverStatic.Detail>
    </PopoverStatic>
  );
};
