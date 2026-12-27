import {
  Code,
  DollarSign,
  ListTree,
  Pencil,
  Timer,
  Type,
} from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AnimatedDiv } from './AnimatedDiv';

const iconKeyMap = {
  code: Code,
  type: Type,
  free: DollarSign,
  'file-tree': ListTree,
  timer: Timer,
  cms: Pencil,
};

export const WhyToChoseIntlayerSection: FC = () => {
  const { title, content } = useIntlayer('why-to-chose-intlayer-section');

  return (
    <section className="flex w-full flex-col items-center justify-center gap-6 border-b border-neutral px-4 py-12 sm:px-6 md:gap-10 md:py-10">
      <h2 className="text-3xl leading-tight font-medium text-balance max-md:w-full md:text-4xl md:font-normal">
        {title}
      </h2>

      <div className="m-auto grid w-full divide-neutral max-md:divide-y md:mt-3 md:grid-cols-[1fr_1fr_1fr] md:place-items-center md:justify-evenly md:gap-x-2 md:gap-y-10 md:px-3 md:py-2">
        {content.map((asset) => {
          const Icon =
            iconKeyMap[asset.iconKey.value as keyof typeof iconKeyMap];

          return (
            <AnimatedDiv
              // Phones list the reasons over the whole width, the icon beside the text
              className="self-start max-md:grid max-md:grid-cols-[auto_1fr] max-md:gap-x-4 max-md:gap-y-1 max-md:py-5 md:flex md:max-w-100 md:flex-col md:items-center md:gap-5 md:p-6"
              key={asset.title.value}
            >
              <div className="max-md:contents md:flex md:w-full md:items-center md:gap-4">
                <span className="flex aspect-square size-10 items-center justify-center rounded-full border text-2xl max-md:row-span-2 md:size-12">
                  <Icon className="size-5 text-foreground" />
                </span>
                <h3 className="w-full text-base leading-6 max-md:font-medium">
                  {asset.title}
                </h3>
              </div>
              <AnimatedDiv>
                <p className="text-sm leading-relaxed text-muted-foreground md:leading-5">
                  {asset.description}
                </p>
              </AnimatedDiv>
            </AnimatedDiv>
          );
        })}
      </div>
    </section>
  );
};
