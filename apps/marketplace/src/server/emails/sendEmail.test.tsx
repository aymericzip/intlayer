import { afterEach, describe, expect, it, mock } from 'bun:test';
import { sendEmail } from './sendEmail';

const originalFetch = globalThis.fetch;
const originalApiKey = process.env.RESEND_API_KEY;

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env.RESEND_API_KEY = originalApiKey;
});

describe('sendEmail', () => {
  it('does nothing without a Resend API key', async () => {
    delete process.env.RESEND_API_KEY;
    const fetchMock = mock(async () => new Response('{}'));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await sendEmail({
      type: 'reviewerContactInquiry',
      to: 'reviewer@example.com',
      props: { reviewerUsername: 'Ada', clientName: 'Alan', message: 'Hi' },
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('renders the template in the recipient locale and posts it to Resend', async () => {
    process.env.RESEND_API_KEY = 'test-key';
    const fetchMock = mock(async () => new Response('{}'));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await sendEmail({
      type: 'reviewerApproved',
      to: 'reviewer@example.com',
      locale: 'fr',
      props: {
        username: 'Ada',
        dashboardLink: 'https://marketplace.intlayer.org/dashboard',
      },
    });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const body = JSON.parse(String(init.body)) as {
      to: string;
      subject: string;
      html: string;
    };

    expect(url).toBe('https://api.resend.com/emails');
    expect(body.to).toBe('reviewer@example.com');
    expect(body.subject).toBe(
      'Votre profil traducteur Intlayer a été approuvé !'
    );
    expect(body.html).toContain('https://marketplace.intlayer.org/dashboard');
  });

  it('throws when Resend refuses the e-mail', async () => {
    process.env.RESEND_API_KEY = 'test-key';
    globalThis.fetch = mock(
      async () => new Response('{}', { status: 422 })
    ) as unknown as typeof fetch;

    expect(
      sendEmail({
        type: 'reviewerContactInquiry',
        to: 'reviewer@example.com',
        props: { reviewerUsername: 'Ada', clientName: 'Alan', message: 'Hi' },
      })
    ).rejects.toThrow('422');
  });
});
