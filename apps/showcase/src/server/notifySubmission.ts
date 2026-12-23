import type { ProjectDocument, SessionUser } from './types';

/** Inbox told of each new submission. */
const SUBMISSION_NOTIFICATION_RECIPIENT = 'admin@intlayer.org';

const SENDER = 'Intlayer <no-reply@intlayer.org>';

const RESEND_API_URL = 'https://api.resend.com/emails';

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes text from the submitter before it goes into the e-mail. */
const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) => HTML_ESCAPES[character] ?? character
  );

/**
 * Tells the Intlayer team that a project was submitted, through Resend.
 * Does nothing when `RESEND_API_KEY` is not set.
 */
export const notifySubmission = async (
  project: ProjectDocument,
  submitter: SessionUser
): Promise<void> => {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) return;

  const projectLink = `${import.meta.env.VITE_SHOWCASE_URL ?? ''}/project/${project._id.toHexString()}`;
  const rows: [string, string | undefined][] = [
    ['Project', project.title],
    ['Website', project.websiteUrl],
    ['Repository', project.githubUrl ?? undefined],
    ['Use cases', project.tags.join(', ') || undefined],
    [
      'Submitted by',
      `${submitter.name ?? submitter.id} <${submitter.email ?? ''}>`,
    ],
    ['Showcase page', projectLink],
  ];
  const html = `<h1>New showcase project</h1><ul>${rows
    .filter((row): row is [string, string] => Boolean(row[1]))
    .map(
      ([label, value]) =>
        `<li><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</li>`
    )
    .join('')}</ul>`;

  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: SENDER,
      to: SUBMISSION_NOTIFICATION_RECIPIENT,
      subject: 'New showcase project submitted — Intlayer',
      html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend answered ${response.status}`);
  }
};
