// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import { renderToStaticMarkup } from 'react-dom/server';
import { OrganizationBanner } from './OrganizationBanner';

const credits = {
  hasCreditAllowance: true,
  usedCredits: 25,
  monthlyCredits: 100,
  remainingCredits: 75,
  periodEnd: '2027-01-01T00:00:00.000Z',
};
const storage = { usedBytes: 80e6, assetsBytes: 5e6, limitBytes: 100e6 };

const { content, deployment } = vi.hoisted(() => {
  const text = (value: string) => Object.assign([value], { value });

  return {
    deployment: { isSelfHosted: false },
    content: {
      'organization-banner': {
        members: 'Members',
        admins: 'Admins',
        projects: 'Projects',
        storage: 'Storage',
      },
      'organization-ai-credits': {
        title: text('AI credits'),
        usedOf: () => 'used of',
        remaining: () => 'remaining',
        resetsOn: ({ date }: { date: string }) => `Resets on ${date}`,
        exhausted: 'Exhausted',
      },
      'database-tables-page': {
        storageGauge: {
          title: text('Storage of the organization'),
          databaseLabel: 'Database',
          assetsLabel: 'Assets',
          usage: ({ used, limit }: { used: string; limit: string }) =>
            `${used} / ${limit}`,
          unlimited: ({ used }: { used: string }) => `${used} used, unlimited`,
          warning: 'Almost full',
          full: 'Full',
          upgrade: text('See the plans'),
        },
      },
    } as Record<string, unknown>,
  };
});

vi.mock('react-intlayer', () => ({
  useIntlayer: (key: string) => content[key],
  useLocale: () => ({ locale: 'en' }),
}));

vi.mock('react-intlayer/format', () => ({
  useNumber: () => (value: number) => String(value),
  useDate: () => (date: string, options?: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en', options).format(new Date(date)),
}));

vi.mock('@intlayer/design-system/api', () => ({
  useGetAICredits: () => ({ data: { data: credits } }),
  useGetOrganizationStorage: () => ({ data: { data: storage } }),
  useGetProjects: () => ({ data: { total_items: 3 } }),
}));

vi.mock('#components/Link/Link', () => ({ Link: () => null }));
vi.mock('#utils/selfHosted', () => ({
  get IS_SELF_HOSTED() {
    return deployment.isSelfHosted;
  },
}));
vi.mock('../Members/MemberProfiles', () => ({
  OrganizationMemberProfiles: () => null,
}));

const organization = {
  name: 'Acme',
  membersIds: ['first', 'second'],
  adminsIds: ['first'],
} as unknown as OrganizationAPI;

const renderBanner = (): HTMLElement => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(
    <OrganizationBanner organization={organization} />
  );

  return container;
};

describe('OrganizationBanner', () => {
  afterEach(() => {
    deployment.isSelfHosted = false;
    credits.hasCreditAllowance = true;
  });

  it('pairs each figure with its label', () => {
    const figures = [...renderBanner().querySelectorAll('dl > div')].map(
      (figure) => figure.textContent
    );

    expect(figures).toEqual(['Members2', 'Admins1', 'Projects3']);
  });

  it('shows the reset day in UTC, whatever the timezone', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles');

    expect(renderBanner().textContent).toContain('Resets on January 1, 2027');

    vi.unstubAllEnvs();
  });

  it('shows both usages with the same meter', () => {
    const banner = renderBanner();
    const meters = [...banner.querySelectorAll('meter')].map((meter) => [
      meter.getAttribute('aria-label'),
      meter.getAttribute('value'),
    ]);

    expect(meters).toEqual([
      ['AI credits', '0.25'],
      ['Storage of the organization', '0.85'],
    ]);
    expect(banner.textContent).toContain('25 / 100');
    expect(banner.textContent).toContain('Database 80 MB · Assets 5 MB');
    expect(banner.textContent).toContain('Almost full');
  });

  it('hides the plan and its limits on a self-hosted instance', () => {
    deployment.isSelfHosted = true;
    // The backend grants no credits there
    credits.hasCreditAllowance = false;

    const banner = renderBanner();

    expect(banner.querySelectorAll('meter')).toHaveLength(0);
    expect(banner.textContent).toBe('AAcmeMembers2Admins1Projects3');
  });
});
