import { Button } from '@intlayer/design-system/button';
import { ChevronsUp } from '@intlayer/design-system/icons';
import {
  SettingsCard,
  SettingsHeader,
  UsageMeter,
} from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Highlighted } from '../Highlighted';
import { FREE_CREDITS, USED_CREDITS } from '../samplePages';

/** Plan of the organization and its AI credits. */
export const PlanPage: FC = () => {
  const { organization: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const numberFormat = new Intl.NumberFormat(locale);
  const [arePlansShown, setArePlansShown] = useState(false);

  return (
    <>
      <SettingsCard>
        <div className="flex w-full flex-col gap-4">
          <SettingsHeader
            title={labels.plan}
            tag={
              <Tag color="text" size="xs" border="none">
                FREE
              </Tag>
            }
            actions={
              <Highlighted id="upgrade">
                <Button
                  label={labels.upgrade.value}
                  Icon={ChevronsUp}
                  color="text"
                  size="sm"
                  aria-expanded={arePlansShown}
                  onClick={() => setArePlansShown(!arePlansShown)}
                >
                  {labels.upgrade}
                </Button>
              </Highlighted>
            }
          />
          {arePlansShown && (
            <span className="flex gap-2" dir="ltr">
              <Tag>Premium</Tag>
              <Tag>Enterprise</Tag>
            </span>
          )}
        </div>
      </SettingsCard>
      <SettingsCard>
        <div className="flex w-full flex-col gap-6">
          <SettingsHeader title={labels.credits} />
          <Highlighted id="credits">
            <UsageMeter
              label={labels.credits}
              accessibleLabel={labels.credits.value}
              value={
                <bdi dir="ltr">
                  {numberFormat.format(USED_CREDITS)} /{' '}
                  {numberFormat.format(FREE_CREDITS)}
                </bdi>
              }
              ratio={USED_CREDITS / FREE_CREDITS}
            />
          </Highlighted>
        </div>
      </SettingsCard>
    </>
  );
};
