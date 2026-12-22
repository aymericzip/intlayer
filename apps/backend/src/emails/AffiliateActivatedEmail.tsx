import { Text } from 'react-email';
import {
  EmailButton,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type AffiliateActivatedEmailProps = {
  dashboardLink: string;
  commissionRate: number;
  referralLink: string;
};

/** Sent once the payout account of an affiliate is verified. English only. */
export const AffiliateActivatedEmail = ({
  dashboardLink,
  commissionRate,
  referralLink,
}: AffiliateActivatedEmailProps) => (
  <EmailLayout
    previewText="Your Intlayer affiliate account is now active — start earning!"
    heading={
      <>
        Your affiliate account is <strong>active</strong>!
      </>
    }
  >
    <EmailText>
      Your Stripe payout account has been verified. You can now start sharing
      your referral link and earning commissions.
    </EmailText>
    <EmailText>
      You'll earn a <strong>{commissionRate}%</strong> commission for every
      customer you refer. Commissions are tracked automatically as soon as
      someone signs up using your link.
    </EmailText>
    <EmailButton href={referralLink} variant="affiliate" spacing="mt-8 mb-2">
      Share your referral link
    </EmailButton>
    <Text className="text-center text-xs leading-[20px] text-[#666666]">
      {referralLink}
    </Text>
    <EmailButton
      href={dashboardLink}
      variant="affiliateOutline"
      spacing="mt-4 mb-8"
    >
      Go to your affiliate dashboard
    </EmailButton>
    <EmailFooter>Intlayer · Developer-friendly i18n platform</EmailFooter>
  </EmailLayout>
);

AffiliateActivatedEmail.PreviewProps = {
  dashboardLink: 'https://studio.intlayer.org/affiliate',
  commissionRate: 25,
  referralLink: 'https://intlayer.org?ref=foo',
} satisfies AffiliateActivatedEmailProps;

/** Preview of the react-email server. */
export default AffiliateActivatedEmail;
