import type { Locale } from '@intlayer/types/allLocales';
import { Link, Section } from 'react-email';
import {
  fillPlaceholders,
  renderCopy,
  type TransactionalCopy,
} from './emailCopy';
import {
  EmailButton,
  EmailLayout,
  EmailSmallText,
  EmailText,
} from './EmailLayout';

/** Copy of a subscription event. */
export type SubscriptionEmailCopy = {
  heading: string;
  /** Supports the `{planName}` and event date placeholders. */
  body: string;
  /** Supports the `{organizationName}` placeholder. */
  organization: string;
  button: string;
  billing: string;
};

export type SubscriptionEmailProps = {
  locale?: Locale;
  copy: SubscriptionEmailCopy & TransactionalCopy;
  /** Templates between the greeting and the button. */
  paragraphs: string[];
  /** Value of every placeholder. */
  values: Record<string, string>;
  actionUrl: string;
  billingUrl?: string;
};

/** Subscription event: greeting, details, one call to action, billing link. */
export const SubscriptionEmail = ({
  locale,
  copy,
  paragraphs,
  values,
  actionUrl,
  billingUrl,
}: SubscriptionEmailProps) => (
  <EmailLayout
    locale={locale}
    previewText={fillPlaceholders(copy.preview, values)}
    heading={copy.heading}
  >
    {[copy.greeting, ...paragraphs].map((paragraph) => (
      <EmailText key={paragraph}>{renderCopy(paragraph, values)}</EmailText>
    ))}
    <EmailButton href={actionUrl}>{copy.button}</EmailButton>
    {billingUrl && (
      <Section className="mt-8 text-center">
        <EmailSmallText>
          <Link href={billingUrl} className="text-black underline">
            {copy.billing}
          </Link>
        </EmailSmallText>
      </Section>
    )}
  </EmailLayout>
);
