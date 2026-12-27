import { Button, MagneticButton } from '@intlayer/design-system/button';
import { Building2, Mail } from '@intlayer/design-system/icons';
import { MaxHeightSmoother } from '@intlayer/design-system/max-height-smoother';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { IS_SELF_HOSTED } from '#utils/selfHosted.ts';
import {
  ExternalsLoginButtons,
  OTHER_PROVIDERS,
} from './ExternalsLoginButtons';
import { Separator } from './Separator';

type AlternativeLoginMethodsProps = {
  callbackUrl?: string;
  onSelectSSO: () => void;
  onSelectMagicLink: () => void;
};

/** Less common ways to sign in, folded until asked for. */
export const AlternativeLoginMethods: FC<AlternativeLoginMethodsProps> = ({
  callbackUrl,
  onSelectSSO,
  onSelectMagicLink,
}) => {
  const { showMore } = useIntlayer('externals-login-buttons');
  const sso = useIntlayer('sso-button');
  const magicLink = useIntlayer('magic-link-button');
  // Self-hosted instances have no social provider: nothing to fold
  const [isUnfolded, setIsUnfolded] = useState(IS_SELF_HOSTED);

  return (
    <div className="flex flex-col">
      {/* Wider than its content, so the hover rings are not clipped */}
      <div className="-mx-2">
        <MaxHeightSmoother isHidden={!isUnfolded}>
          {/* Stays mounted for the animation, out of reach while folded */}
          <div className="flex flex-col gap-3 px-2 pb-3" inert={!isUnfolded}>
            <Separator />
            <div className="grid grid-cols-2 gap-3 [&>:last-child:nth-child(odd)]:col-span-2">
              <MagneticButton
                variant="fade"
                color="text"
                isFullWidth
                textAlign="center"
                Icon={Mail}
                label={magicLink.ariaLabel.value}
                onClick={onSelectMagicLink}
              >
                {magicLink.text}
              </MagneticButton>
              <MagneticButton
                variant="fade"
                color="text"
                isFullWidth
                textAlign="center"
                Icon={Building2}
                label={sso.ariaLabel.value}
                onClick={onSelectSSO}
              >
                {sso.text}
              </MagneticButton>
              {!IS_SELF_HOSTED && (
                <ExternalsLoginButtons
                  providers={OTHER_PROVIDERS}
                  callbackUrl={callbackUrl}
                />
              )}
            </div>
          </div>
        </MaxHeightSmoother>
      </div>
      {!IS_SELF_HOSTED && (
        <Button
          variant="link"
          label={showMore(!isUnfolded).value}
          color="neutral"
          size="sm"
          aria-expanded={isUnfolded}
          onClick={() => setIsUnfolded(!isUnfolded)}
          className="mx-auto"
        >
          {showMore(!isUnfolded)}
        </Button>
      )}
    </div>
  );
};
