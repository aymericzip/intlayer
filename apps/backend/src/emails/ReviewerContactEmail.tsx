import { Container, Text } from 'react-email';
import { EmailLayout, EmailText } from './components/EmailLayout';

export type ReviewerContactEmailProps = {
  reviewerUsername: string;
  clientName: string;
  message: string;
};

/** Message a client sends to a reviewer. English only. */
export const ReviewerContactEmail = ({
  reviewerUsername,
  clientName,
  message,
}: ReviewerContactEmailProps) => (
  <EmailLayout
    previewText={`${clientName} sent you a message on Intlayer`}
    heading={
      <>
        New <strong>message</strong> from {clientName}
      </>
    }
  >
    <EmailText>Hello {reviewerUsername},</EmailText>
    <EmailText>
      <strong>{clientName}</strong> sent you a message on{' '}
      <strong>Intlayer</strong>:
    </EmailText>
    <Container className="rounded-lg border border-[#eaeaea] bg-[#f9f9f9] p-4">
      <Text className="m-0 text-sm leading-6 text-black">{message}</Text>
    </Container>
    <Text className="text-sm leading-6 text-[#666]">
      Log in to Intlayer to reply to this message.
    </Text>
  </EmailLayout>
);

ReviewerContactEmail.PreviewProps = {
  reviewerUsername: 'ada',
  clientName: 'Alan Turing',
  message: 'Hello, are you available next week?',
} satisfies ReviewerContactEmailProps;

/** Preview of the react-email server. */
export default ReviewerContactEmail;
