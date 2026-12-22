import { Link, Section, Text } from 'react-email';
import {
  EmailButton,
  EmailCopyLink,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type BlogCommentSubmittedEmailProps = {
  blogSlug: string;
  authorName: string;
  authorEmail: string;
  content: string;
  /** Author of the comment replied to, when the new comment is a reply. */
  parentAuthorName?: string;
  postLink: string;
  moderationLink: string;
};

/**
 * Internal admin notification sent when a visitor posts a blog comment.
 * English only: it is never sent to end users.
 */
export const BlogCommentSubmittedEmail = ({
  blogSlug,
  authorName,
  authorEmail,
  content,
  parentAuthorName,
  postLink,
  moderationLink,
}: BlogCommentSubmittedEmailProps) => (
  <EmailLayout
    previewText={`New ${parentAuthorName ? 'reply' : 'comment'} on ${blogSlug} by ${authorName}`}
    heading={
      <>
        New <strong>blog {parentAuthorName ? 'reply' : 'comment'}</strong> to
        review
      </>
    }
  >
    <EmailText>Hello Intlayer Team,</EmailText>
    <EmailText>
      A comment is waiting for moderation on{' '}
      <Link href={postLink} className="text-black underline">
        {blogSlug}
      </Link>
      {parentAuthorName && <> (in reply to {parentAuthorName})</>}:
    </EmailText>
    <Section className="rounded-md border border-solid border-[#eaeaea] bg-[#fafafa] px-4">
      <Text className="text-sm leading-6 whitespace-pre-wrap text-black">
        {content}
      </Text>
    </Section>
    <EmailText>
      <strong>Author:</strong> {authorName}
      <br />
      <strong>Email:</strong> {authorEmail}
    </EmailText>
    <EmailButton href={moderationLink}>Validate or hide</EmailButton>
    <EmailCopyLink url={moderationLink} />
    <EmailFooter>
      This is an automated notification from the Intlayer platform.
    </EmailFooter>
  </EmailLayout>
);

BlogCommentSubmittedEmail.PreviewProps = {
  blogSlug: 'what-is-internationalization',
  authorName: 'Jane Doe',
  authorEmail: 'jane@example.com',
  content: 'Great article, thanks!\nDoes this also apply to Vue?',
  parentAuthorName: 'John',
  postLink: 'https://intlayer.org/blog/what-is-internationalization',
  moderationLink:
    'https://studio.intlayer.org/admin/blog-comments?status=pending&blogSlug=what-is-internationalization',
} satisfies BlogCommentSubmittedEmailProps;

/** Preview of the react-email server. */
export default BlogCommentSubmittedEmail;
