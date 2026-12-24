// @vitest-environment jsdom
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'bun:test';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { type SectionUsage, useSectionUsage } from './useSectionUsage';

type AudienceQuery = {
  data?: { data: { dataSince: string | null; viewsInRange: number } };
  isPlaceholderData: boolean;
};

const session = { user: { id: 'member' }, project: { id: 'first' } };
let audienceQuery: AudienceQuery;
let assetsQuery: { data?: { total_items: number } };

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session }),
  useGetAnalyticsAudience: () => audienceQuery,
  useGetAssets: () => assetsQuery,
}));

const renderUsage = (): SectionUsage => {
  const root = createRoot(document.createElement('div'));
  onTestFinished(() => root.unmount());
  let usage: SectionUsage = { analytics: false, assets: false };
  const Usage = () => {
    usage = useSectionUsage();
    return null;
  };
  flushSync(() => root.render(createElement(Usage)));
  return usage;
};

describe('useSectionUsage', () => {
  beforeEach(() => {
    audienceQuery = { isPlaceholderData: false };
    assetsQuery = {};
  });

  it('reports nothing before the first answer', () => {
    session.project.id = 'unknown';
    expect(renderUsage()).toEqual({ analytics: false, assets: false });
  });

  it('keeps the last answer of the project while loading', () => {
    session.project.id = 'used';
    audienceQuery.data = {
      data: { dataSince: '2026-10-01', viewsInRange: 0 },
    };
    assetsQuery.data = { total_items: 2 };
    expect(renderUsage()).toEqual({ analytics: true, assets: true });

    audienceQuery = { isPlaceholderData: false };
    assetsQuery = {};
    expect(renderUsage()).toEqual({ analytics: true, assets: true });

    session.project.id = 'other';
    expect(renderUsage()).toEqual({ analytics: false, assets: false });
  });

  it('ignores the report of the previous project', () => {
    session.project.id = 'next';
    audienceQuery = {
      isPlaceholderData: true,
      data: { data: { dataSince: '2026-10-01', viewsInRange: 5 } },
    };
    expect(renderUsage().analytics).toBe(false);
  });
});
