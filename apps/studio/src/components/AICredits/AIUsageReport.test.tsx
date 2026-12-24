// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'bun:test';
import type { AIUsageReport as AIUsageReportData } from '@intlayer/backend-contract/ai';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const COUNTS = { tokens: 2_000, credits: 2, requestCount: 3 };

const memberReport: AIUsageReportData = {
  scope: 'project',
  from: '2026-12-01',
  to: '2026-12-01',
  days: [{ date: '2026-12-01', ...COUNTS }],
  byFeature: [{ feature: 'chat', ...COUNTS }],
  byModel: [
    { provider: 'openai', model: 'gpt-5.6-mini', isOwnKey: false, ...COUNTS },
  ],
  byAccessKey: [{ accessKeyId: 'ci-key', name: 'CI key', ...COUNTS }],
  byMember: null,
  byProject: null,
};

let roles: string[] = [];
let report = memberReport;
const useGetAIUsage = vi.fn(() => ({
  data: { data: report },
  isPending: false,
}));

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { roles } }),
  useGetAIUsage,
}));

const { AIUsageReport } = await import('./AIUsageReport');

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AIUsageReport', () => {
  test('hides the members and the organization from a member', () => {
    roles = ['project_user'];
    report = memberReport;
    render(<AIUsageReport />);

    expect(screen.queryByText('Members')).toBeNull();
    expect(screen.queryByText('Organization')).toBeNull();

    fireEvent.click(screen.getByText('Access keys'));
    expect(screen.getByText('CI key')).toBeTruthy();
    expect(
      screen.getByText('Only the access keys you created are listed.')
    ).toBeTruthy();
  });

  test('shows the usage per member and the organization to an admin', () => {
    roles = ['project_admin', 'org_admin'];
    report = {
      ...memberReport,
      byMember: [{ userId: 'alice', name: 'Alice', ...COUNTS }],
    };
    render(<AIUsageReport />);

    fireEvent.click(screen.getByText('Members'));
    expect(screen.getByText('Alice')).toBeTruthy();

    fireEvent.click(screen.getByText('Organization'));
    expect(useGetAIUsage).toHaveBeenLastCalledWith({
      days: '30',
      scope: 'organization',
    });
  });

  test('says when nothing was used', () => {
    roles = ['project_user'];
    report = {
      ...memberReport,
      days: [{ date: '2026-12-01', tokens: 0, credits: 0, requestCount: 0 }],
    };
    render(<AIUsageReport />);

    expect(screen.getByText('No AI usage during this period')).toBeTruthy();
  });
});
