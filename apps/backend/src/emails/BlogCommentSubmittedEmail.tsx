import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  pixelBasedPreset,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';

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
export const BlogCommentSubmittedEmailEN = ({
  blogSlug,
  authorName,
  authorEmail,
  content,
  parentAuthorName,
  postLink,
  moderationLink,
}: BlogCommentSubmittedEmailProps) => (
  <Html>
    <Head />
    <Preview>
      New {parentAuthorName ? 'reply' : 'comment'} on {blogSlug} by {authorName}
    </Preview>
    <Tailwind config={{ presets: [pixelBasedPreset] }}>
      <Body className="m-auto px-2 font-sans">
        <Container className="mx-auto my-10 max-w-116.25 rounded-xl border border-solid border-[#eaeaea] bg-white p-5">
          <Section className="mt-8">
            <Img
              src="https://intlayer.org/apple-touch-icon.png"
              width="40"
              height="37"
              alt="Intlayer"
              className="mx-auto my-0"
            />
          </Section>
          <Heading className="mx-0 my-7.5 p-0 text-center text-2xl font-normal text-black">
            New <strong>blog {parentAuthorName ? 'reply' : 'comment'}</strong>{' '}
            to review
          </Heading>
          <Text className="text-sm leading-6 text-black">
            Hello Intlayer Team,
          </Text>
          <Text className="text-sm leading-6 text-black">
            A comment is waiting for moderation on{' '}
            <Link href={postLink} className="text-black underline">
              {blogSlug}
            </Link>
            {parentAuthorName && <> (in reply to {parentAuthorName})</>}:
          </Text>
          <Section className="rounded-md border border-solid border-[#eaeaea] bg-[#fafafa] px-4">
            <Text className="text-sm leading-6 whitespace-pre-wrap text-black">
              {content}
            </Text>
          </Section>
          <Text className="text-sm leading-6 text-black">
            <strong>Author:</strong> {authorName}
            <br />
            <strong>Email:</strong> {authorEmail}
          </Text>
          <Section className="my-8 text-center">
            <Button
              className="rounded-md bg-[#000000] px-5 py-3 text-center text-xs font-semibold text-white no-underline"
              href={moderationLink}
            >
              Validate or hide
            </Button>
          </Section>
          <Text className="text-sm leading-6 text-black">
            or copy and paste this URL into your browser:
          </Text>
          <Link
            href={moderationLink}
            className="text-xs text-[#8a8a8a] no-underline"
          >
            {moderationLink}
          </Link>
          <Hr className="mx-0 my-6.5 w-full border border-solid border-[#eaeaea]" />
          <Text className="text-xs leading-6 text-[#666666]">
            This is an automated notification from the Intlayer platform.
          </Text>
        </Container>
      </Body>
    </Tailwind>
  </Html>
);

BlogCommentSubmittedEmailEN.PreviewProps = {
  blogSlug: 'what-is-internationalization',
  authorName: 'Jane Doe',
  authorEmail: 'jane@example.com',
  content: 'Great article, thanks!\nDoes this also apply to Vue?',
  parentAuthorName: 'John',
  postLink: 'https://intlayer.org/blog/what-is-internationalization',
  moderationLink:
    'https://app.intlayer.org/admin/blog-comments?status=pending&blogSlug=what-is-internationalization',
} satisfies BlogCommentSubmittedEmailProps;
