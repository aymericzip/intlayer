import { describe, expect, it } from 'bun:test';
import {
  canSeeUnlistedReviewer,
  findVisibleReviewer,
  isPublicReviewer,
} from './reviewerAccess';

describe('isPublicReviewer', () => {
  it('only lists active profiles that are not hidden', () => {
    expect(isPublicReviewer({ status: 'active' })).toBe(true);
    expect(isPublicReviewer({ status: 'active', isHidden: true })).toBe(false);
    expect(isPublicReviewer({ status: 'pending' })).toBe(false);
  });
});

describe('canSeeUnlistedReviewer', () => {
  const reviewer = { userId: 'owner' };

  it('is limited to the owner and the admins', () => {
    expect(canSeeUnlistedReviewer(reviewer, { id: 'owner' })).toBe(true);
    expect(
      canSeeUnlistedReviewer(reviewer, { id: 'other', role: 'admin' })
    ).toBe(true);
    expect(canSeeUnlistedReviewer(reviewer, { id: 'other' })).toBe(false);
    expect(canSeeUnlistedReviewer(reviewer, null)).toBe(false);
  });
});

describe('findVisibleReviewer', () => {
  it('finds nothing for a segment that is not an id', async () => {
    const request = new Request('https://marketplace.intlayer.org/kmkmkm');

    expect(await findVisibleReviewer(request, 'kmkmkm')).toBeNull();
  });
});
