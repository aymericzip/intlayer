import { describe, expect, it } from 'bun:test';
import { ObjectId } from 'mongodb';
import { parseObjectId, toReviewerAPI } from './reviewers';
import type { ReviewerDocument } from './types';

const createReviewer = (): ReviewerDocument => ({
  _id: new ObjectId('64b7f0c2a1b2c3d4e5f60718'),
  userId: 'user-1',
  name: 'Ada',
  email: 'ada@example.com',
  locale: 'fr',
  stripeAccountId: 'acct_secret',
  languagePairs: [{ from: 'en', to: 'fr' }],
  categories: ['translator'],
  pricePerHour: 5_000,
  status: 'active',
  totalMissions: 2,
  averageRating: 4.5,
  reviewCount: 2,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-02T00:00:00.000Z'),
});

describe('toReviewerAPI', () => {
  it('keeps the e-mail, locale and Stripe account internal', () => {
    const reviewer = toReviewerAPI(createReviewer());

    expect(JSON.stringify(reviewer)).not.toContain('ada@example.com');
    expect(JSON.stringify(reviewer)).not.toContain('acct_secret');
    expect(reviewer).not.toHaveProperty('locale');
  });

  it('serializes the id and dates', () => {
    const reviewer = toReviewerAPI(createReviewer());

    expect(reviewer.id).toBe('64b7f0c2a1b2c3d4e5f60718');
    expect(reviewer.updatedAt).toBe('2026-01-02T00:00:00.000Z');
  });
});

describe('parseObjectId', () => {
  it('parses a 24-hex id and refuses anything else', () => {
    expect(parseObjectId('64b7f0c2a1b2c3d4e5f60718')?.toHexString()).toBe(
      '64b7f0c2a1b2c3d4e5f60718'
    );
    expect(parseObjectId('not-an-id')).toBeNull();
    expect(parseObjectId('{"$gt":""}')).toBeNull();
  });
});
