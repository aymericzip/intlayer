import {
  EmailButton,
  EmailFooter,
  EmailLayout,
  EmailSmallText,
  EmailText,
} from './components/EmailLayout';

export type AffiliateInvitationEmailProps = {
  inviteLink: string;
  commissionRate: number;
};

/** Invitation to the affiliate program. English only. */
export const AffiliateInvitationEmail = ({
  inviteLink,
  commissionRate,
}: AffiliateInvitationEmailProps) => (
  <EmailLayout
    previewText="You've been invited to join the Intlayer Affiliate Program"
    heading={
      <>
        Join the <strong>Intlayer Affiliate Program</strong>
      </>
    }
  >
    <EmailText>
      You've been personally invited to become an Intlayer affiliate.
    </EmailText>
    <EmailText>
      As an affiliate you'll earn a <strong>{commissionRate}%</strong>{' '}
      commission for every customer you refer. Simply share your unique referral
      link and get paid automatically via Stripe.
    </EmailText>
    <EmailButton href={inviteLink} variant="affiliate" spacing="mt-8 mb-8">
      Accept invitation &amp; set up your account
    </EmailButton>
    <EmailSmallText>
      This invitation expires in 7 days. If you did not expect this email you
      can safely ignore it.
    </EmailSmallText>
    <EmailFooter>Intlayer · Developer-friendly i18n platform</EmailFooter>
  </EmailLayout>
);

AffiliateInvitationEmail.PreviewProps = {
  inviteLink: 'https://studio.intlayer.org/affiliate/invite/foo',
  commissionRate: 25,
} satisfies AffiliateInvitationEmailProps;

/** Preview of the react-email server. */
export default AffiliateInvitationEmail;
