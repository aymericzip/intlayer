import {
  EmailButton,
  EmailLayout,
  EmailSeparator,
  EmailText,
} from './components/EmailLayout';

export type AffiliateConversionEmailProps = {
  commissionRate: number;
  commissionAmount: number; // in cents
  commissionCurrency: string;
  organizationName: string;
  dashboardLink: string;
};

const formatAmount = (cents: number, currency: string) => {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`;
  }
};

/** Sent when a referred organization subscribes. English only. */
export const AffiliateConversionEmail = ({
  commissionRate,
  commissionAmount,
  commissionCurrency,
  organizationName,
  dashboardLink,
}: AffiliateConversionEmailProps) => (
  <EmailLayout
    previewText="You earned a commission — someone just subscribed via your link!"
    heading="New referral conversion!"
  >
    <EmailText>
      Great news — <strong>{organizationName}</strong> just subscribed to
      Intlayer through your referral link.
    </EmailText>
    <EmailText>
      You've earned a <strong>{commissionRate}% commission</strong>
      {commissionAmount > 0
        ? ` worth ${formatAmount(commissionAmount, commissionCurrency)}`
        : ''}
      . Commissions are accumulated and paid out on a monthly basis.
    </EmailText>
    <EmailSeparator />
    <EmailButton href={dashboardLink} variant="affiliate" spacing="mt-4 mb-2">
      View your dashboard
    </EmailButton>
  </EmailLayout>
);

AffiliateConversionEmail.PreviewProps = {
  commissionRate: 25,
  commissionAmount: 1250,
  commissionCurrency: 'eur',
  organizationName: 'Acme',
  dashboardLink: 'https://studio.intlayer.org/affiliate',
} satisfies AffiliateConversionEmailProps;

/** Preview of the react-email server. */
export default AffiliateConversionEmail;
