import {
  EmailButton,
  EmailCopyLink,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type ShowcaseProjectSubmittedEmailProps = {
  projectName: string;
  websiteUrl: string;
  githubUrl?: string;
  useCases: string[];
  submitterName: string;
  submitterEmail: string;
  projectLink: string;
};

/**
 * Internal admin notification sent when a project is submitted to the
 * showcase. English only: it is never sent to end users.
 */
export const ShowcaseProjectSubmittedEmail = ({
  projectName,
  websiteUrl,
  githubUrl,
  useCases,
  submitterName,
  submitterEmail,
  projectLink,
}: ShowcaseProjectSubmittedEmailProps) => (
  <EmailLayout
    previewText={`New showcase project submitted: ${projectName}`}
    heading={
      <>
        New <strong>Showcase</strong> Project
      </>
    }
  >
    <EmailText>Hello Intlayer Team,</EmailText>
    <EmailText>A new project has been submitted to the showcase:</EmailText>
    <EmailText>
      <strong>Project:</strong> {projectName}
      <br />
      <strong>Website:</strong> {websiteUrl}
      {githubUrl && (
        <>
          <br />
          <strong>GitHub:</strong> {githubUrl}
        </>
      )}
      {useCases.length > 0 && (
        <>
          <br />
          <strong>Use cases:</strong> {useCases.join(', ')}
        </>
      )}
    </EmailText>
    <EmailText>
      <strong>Submitted by:</strong> {submitterName}
      <br />
      <strong>Email:</strong> {submitterEmail}
    </EmailText>
    <EmailButton href={projectLink}>View Project</EmailButton>
    <EmailCopyLink url={projectLink} />
    <EmailFooter>
      This is an automated notification from the Intlayer platform.
    </EmailFooter>
  </EmailLayout>
);

ShowcaseProjectSubmittedEmail.PreviewProps = {
  projectName: 'Acme',
  websiteUrl: 'https://acme.com',
  githubUrl: 'https://github.com/acme/acme',
  useCases: ['saas', 'ecommerce'],
  submitterName: 'aymericzip',
  submitterEmail: 'user@example.com',
  projectLink: 'https://showcase.intlayer.org/project/123',
} satisfies ShowcaseProjectSubmittedEmailProps;

/** Preview of the react-email server. */
export default ShowcaseProjectSubmittedEmail;
