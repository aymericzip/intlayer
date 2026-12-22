import {
  EmailButton,
  EmailFooter,
  EmailLayout,
  EmailSmallText,
  EmailText,
} from './components/EmailLayout';

export type AffiliateWelcomeEmailProps = {
  dashboardLink: string;
  commissionRate: number;
};

/** Sent when an affiliate joins the program. English only. */
export const AffiliateWelcomeEmail = ({
  dashboardLink,
  commissionRate,
}: AffiliateWelcomeEmailProps) => (
  <EmailLayout
    previewText="Welcome to the Intlayer Affiliate Program — complete your setup"
    heading={
      <>
        Welcome to the <strong>Intlayer Affiliate Program</strong>
      </>
    }
  >
    <EmailText>
      You've successfully joined the Intlayer Affiliate Program.
    </EmailText>
    <EmailText>
      You'll earn a <strong>{commissionRate}%</strong> commission for every
      customer you refer. To start sharing your referral link and receive
      payouts, complete your Stripe account setup in your dashboard.
    </EmailText>
    <EmailButton href={dashboardLink} variant="affiliate" spacing="mt-8 mb-8">
      Complete your account setup
    </EmailButton>
    <EmailSmallText>
      Once you complete the Stripe onboarding, your referral link will be active
      and commissions will be tracked automatically.
    </EmailSmallText>
    <EmailFooter>Intlayer · Developer-friendly i18n platform</EmailFooter>
  </EmailLayout>
);

AffiliateWelcomeEmail.PreviewProps = {
  dashboardLink: 'https://studio.intlayer.org/affiliate',
  commissionRate: 25,
} satisfies AffiliateWelcomeEmailProps;

/** Preview of the react-email server. */
export default AffiliateWelcomeEmail;
