export type MemberRole = 'admin' | 'member' | 'reviewer';

export type SampleMember = {
  name: string;
  email: string;
  role: MemberRole;
  /** The person using Studio. */
  isCurrentUser?: boolean;
};

export const ORGANIZATION_MEMBERS: readonly SampleMember[] = [
  {
    name: 'Camille Laurent',
    email: 'camille@acme.com',
    role: 'admin',
    isCurrentUser: true,
  },
  { name: 'Jonas Weber', email: 'jonas@acme.com', role: 'member' },
  { name: 'Aiko Tanaka', email: 'aiko@acme.com', role: 'member' },
];

export const PROJECT_MEMBERS: readonly SampleMember[] = [
  ORGANIZATION_MEMBERS[0],
  { ...ORGANIZATION_MEMBERS[1], role: 'reviewer' },
];

/** Whether the member is the only admin left: their role cannot change. */
export const isLastAdmin = (
  members: readonly SampleMember[],
  { email, role }: SampleMember
): boolean =>
  role === 'admin' &&
  !members.some((other) => other.role === 'admin' && other.email !== email);

/** Adds an invited person once, named after their address. */
export const inviteMember = (
  members: readonly SampleMember[],
  email: string,
  role: MemberRole = 'member'
): readonly SampleMember[] => {
  const address = email.trim().toLowerCase();
  const isKnown = members.some((member) => member.email === address);
  if (isKnown || !/^[^\s@]+@[^\s@]+$/.test(address)) return members;

  return [...members, { name: address.split('@')[0], email: address, role }];
};
