import { describe, expect, it } from 'bun:test';
import type { ProjectConfiguration } from '@/types/project.types';
import { keepStoredSections } from './keepStoredSections';

const stored = {
  liveContent: { enabled: true },
  analytics: { enabled: true },
  ai: { model: 'gpt-5' },
} as Partial<ProjectConfiguration>;

describe('keepStoredSections', () => {
  it('keeps the pushed sections the client does not send', () => {
    expect(
      keepStoredSections(
        { ai: { model: 'gpt-6' } } as Partial<ProjectConfiguration>,
        stored
      )
    ).toEqual({
      ai: { model: 'gpt-6' },
      liveContent: { enabled: true },
      analytics: { enabled: true },
    });
  });

  it('replaces the sections the client sends', () => {
    expect(
      keepStoredSections({ liveContent: { enabled: false } }, stored)
        .liveContent
    ).toEqual({ enabled: false });
  });

  it('does nothing on a first push', () => {
    expect(keepStoredSections({}, undefined)).toEqual({});
  });
});
