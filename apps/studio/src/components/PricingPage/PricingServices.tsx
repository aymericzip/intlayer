import { Container } from '@intlayer/design-system/container';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { EXPERT_MEETING_URL } from './PricingCarousel';

/** Lowest price of an assisted migration, in dollars. */
const MIGRATION_STARTING_PRICE = 1_500;

type Service = {
  key: string;
  title: ReactNode;
  price: ReactNode;
  description: ReactNode;
};

/** Services sold apart from the plans, after a meeting. */
export const PricingServices: FC = () => {
  const formatNumber = useNumber();
  const { services, pricing } = useIntlayer('pricing');
  const { title, selfHosting, migration } = services;
  const { custom } = pricing.lifetime;

  const serviceList: Service[] = [
    {
      key: 'custom',
      title: custom.title,
      price: custom.priceLabel,
      description: custom.description,
    },
    { key: 'selfHosting', ...selfHosting },
    {
      key: 'migration',
      title: migration.title,
      price: migration.price({
        price: formatNumber(MIGRATION_STARTING_PRICE, {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }),
      }),
      description: migration.description,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 md:pb-24">
      <h2 className="text-center text-3xl leading-tight font-medium tracking-[-0.035em] text-balance md:text-4xl">
        {title}
      </h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {serviceList.map(({ key, title, price, description }) => (
          <Container
            key={key}
            roundedSize="3xl"
            border
            borderColor="neutral"
            transparency="none"
            className="gap-3 p-7"
          >
            <h3 className="text-xl font-medium">{title}</h3>
            <span className="font-medium">{price}</span>
            <p className="text-base leading-relaxed text-neutral">
              {description}
            </p>
          </Container>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link
          label={custom.callToAction.label.value}
          to={EXPERT_MEETING_URL}
          signal="pricing_service_click"
          variant="button"
          color="text"
          roundedSize="lg"
          size="lg"
          className="w-fit"
        >
          {custom.callToAction.text}
        </Link>
      </div>
    </section>
  );
};
