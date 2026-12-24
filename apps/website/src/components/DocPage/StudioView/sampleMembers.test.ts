import { describe, expect, it } from 'bun:test';
import {
  inviteMember,
  isLastAdmin,
  ORGANIZATION_MEMBERS,
} from './sampleMembers';

describe('sample members', () => {
  it('protects the last admin only', () => {
    const [admin, member] = ORGANIZATION_MEMBERS;

    expect(isLastAdmin(ORGANIZATION_MEMBERS, admin)).toBe(true);
    expect(isLastAdmin(ORGANIZATION_MEMBERS, member)).toBe(false);
    expect(isLastAdmin([admin, { ...member, role: 'admin' }], admin)).toBe(
      false
    );
  });

  it('invites a valid address once', () => {
    const members = inviteMember(ORGANIZATION_MEMBERS, ' Lea@acme.com ');

    expect(members.at(-1)).toEqual({
      name: 'lea',
      email: 'lea@acme.com',
      role: 'member',
    });
    expect(inviteMember(members, 'lea@acme.com')).toBe(members);
    expect(inviteMember(members, 'not an address')).toBe(members);
  });
});
