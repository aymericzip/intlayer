import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { EndUserTokenVerification } from '@utils/auth/endUserToken';
import type { FastifyRequest } from 'fastify';
import { Types } from 'mongoose';

process.env.BETTER_AUTH_SECRET = 'test-secret';

const PROJECT_ID = new Types.ObjectId();
const MEMBER_ID = String(new Types.ObjectId());
const ISSUER = {
  jwksURL: 'https://auth.example.com/jwks',
  issuer: 'https://auth.example.com',
  audience: 'app',
};

type DeviceFilter = { networkHash: string; deviceHash?: string };

/** Devices registered from Studio. */
let teamDevices: { userId: string; networkHash: string; deviceHash: string }[] =
  [];
/** Ids of the members of the project. */
let projectMembers: string[] = [];
let verification: EndUserTokenVerification;

const lean = <Result>(result: Result) => ({ lean: async () => result });

vi.mock('@logger', () => ({ logger: { warn: vi.fn() } }));
vi.mock('@schemas/analyticsTeamDevice.schema', () => ({
  AnalyticsTeamDeviceModel: {
    find: (filter: DeviceFilter) =>
      lean(
        teamDevices.filter(
          ({ networkHash, deviceHash }) =>
            networkHash === filter.networkHash &&
            (filter.deviceHash === undefined ||
              filter.deviceHash === deviceHash)
        )
      ),
    updateOne: async (
      { userId, deviceHash }: { userId: string; deviceHash: string },
      { $set }: { $set: { networkHash: string } }
    ) => {
      teamDevices.push({ userId, deviceHash, networkHash: $set.networkHash });
    },
  },
}));
vi.mock('@schemas/project.schema', () => ({
  ProjectModel: {
    exists: async ({ $or }: { $or: { membersIds?: { $in: string[] } }[] }) =>
      $or[0]?.membersIds?.$in.some((id) => projectMembers.includes(id)),
    findById: () => lean(null),
  },
}));
vi.mock('@schemas/organization.schema', () => ({ OrganizationModel: {} }));
vi.mock('@schemas/user.schema', () => ({
  UserModel: {
    findOne: ({ email }: { email: string }) =>
      lean(email === 'member@example.com' ? { _id: MEMBER_ID } : null),
  },
}));
vi.mock('@utils/auth/endUserToken', () => ({
  endUserTokenVerifier: { verify: async () => verification },
}));

const { resolveVisitorIdentity } = await import('./visitorIdentity.service');
const { getDeviceHashes, registerTeamDevice } =
  await import('./teamDevice.service');

const createRequest = (ip: string, userAgent = 'Firefox') =>
  ({ ip, headers: { 'user-agent': userAgent } }) as unknown as FastifyRequest;

const project = {
  id: PROJECT_ID,
  analyticsAuth: [{ jwt: [ISSUER] }],
};

/** Makes the JWT of the visitor valid, with these claims. */
const signIn = (claims: Record<string, unknown>, subject = 'alice') => {
  verification = {
    status: 'verified',
    endUser: { subject, issuer: ISSUER.issuer, claims },
  } as EndUserTokenVerification;
};

/** Opens Studio as a member, on this device. */
const openStudio = async (request: FastifyRequest, deviceSignature?: string) =>
  registerTeamDevice(MEMBER_ID, getDeviceHashes(request, deviceSignature)!);

beforeEach(() => {
  teamDevices = [];
  projectMembers = [MEMBER_ID];
  verification = { status: 'invalid' } as unknown as EndUserTokenVerification;
});

describe('resolveVisitorIdentity', () => {
  const visitor = createRequest('203.0.113.7');

  it('says nothing of an anonymous visitor', async () => {
    expect(await resolveVisitorIdentity(visitor, project)).toEqual({});
  });

  it('gives a user their attributes, and the same hash on every device', async () => {
    signIn({});
    const claims = { userToken: 'jwt', session: { age: 34 } };
    const first = await resolveVisitorIdentity(visitor, project, claims);
    const second = await resolveVisitorIdentity(
      createRequest('198.51.100.1', 'Chrome'),
      project,
      claims
    );

    expect(first.session).toEqual({ age: '25-34' });
    expect(first.profile).toBeUndefined();
    expect(first.userHash).toMatch(/^[\da-f]{64}$/);
    expect(second).toEqual(first);
  });

  it('gives a user another hash in another project', async () => {
    signIn({});
    const { userHash } = await resolveVisitorIdentity(visitor, project, {
      userToken: 'jwt',
    });
    const other = await resolveVisitorIdentity(
      visitor,
      { ...project, id: new Types.ObjectId() },
      { userToken: 'jwt' }
    );

    expect(other.userHash).not.toBe(userHash);
  });

  it('ignores a refused JWT', async () => {
    expect(
      await resolveVisitorIdentity(visitor, project, {
        userToken: 'forged',
        session: { age: 34 },
      })
    ).toEqual({});
  });

  it('recognizes a member by their verified email only', async () => {
    signIn({ email: 'Member@example.com', email_verified: true });
    const verified = await resolveVisitorIdentity(visitor, project, {
      userToken: 'jwt',
    });
    signIn({ email: 'member@example.com' });
    const unverified = await resolveVisitorIdentity(visitor, project, {
      userToken: 'jwt',
    });

    expect(verified.profile).toBe('team');
    expect(unverified.profile).toBeUndefined();
  });

  it('recognizes the device a member opened Studio with', async () => {
    await openStudio(visitor);

    expect(await resolveVisitorIdentity(visitor, project)).toEqual({
      profile: 'team',
    });
    expect(
      await resolveVisitorIdentity(
        createRequest('203.0.113.7', 'Chrome'),
        project
      )
    ).toEqual({});
    expect(
      await resolveVisitorIdentity(createRequest('198.51.100.1'), project)
    ).toEqual({});
  });

  it('counts the member of another project as a visitor', async () => {
    await openStudio(visitor);
    projectMembers = [];

    expect(await resolveVisitorIdentity(visitor, project)).toEqual({});
  });

  it('tells apart the devices of a shared network by their signature', async () => {
    const laptop = '1440x900x30|8|MacIntel|0';
    await openStudio(visitor, laptop);

    expect(
      await resolveVisitorIdentity(visitor, project, {
        deviceSignature: laptop,
      })
    ).toEqual({ profile: 'team', device: { screenSize: '1440x900' } });
    expect(
      await resolveVisitorIdentity(visitor, project, {
        deviceSignature: '412x915x24|8|Linux|5',
      })
    ).toEqual({ device: { screenSize: '412x915' } });
  });

  it('stores neither the address nor the browser', async () => {
    await openStudio(visitor, 'laptop');

    expect(JSON.stringify(teamDevices)).not.toMatch(
      /203\.0\.113|Firefox|laptop/
    );
  });
});
