import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const countUsersMock = vi.fn();
const updateUserByIdMock = vi.fn();
const createOrganizationMock = vi.fn();

vi.mock('@services/user.service', () => ({
  countUsers: countUsersMock,
  updateUserById: updateUserByIdMock,
}));
vi.mock('@services/organization.service', () => ({
  createOrganization: createOrganizationMock,
}));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), error: vi.fn() },
}));

const { bootstrapFirstSelfHostedUser, getDefaultWorkspaceName } =
  await import('./selfHostedSetup.service');

const firstUser = {
  id: '6b186c12f0b3b9d1f8c38367',
  email: 'admin@intlayer.local',
  name: 'admin',
};

const originalSelfHosted = process.env.SELF_HOSTED;

beforeEach(() => {
  process.env.SELF_HOSTED = 'true';
  countUsersMock.mockResolvedValue(1);
  createOrganizationMock.mockResolvedValue({ id: 'workspace-id' });
});

afterEach(() => {
  process.env.SELF_HOSTED = originalSelfHosted;
  vi.clearAllMocks();
});

describe('getDefaultWorkspaceName', () => {
  it('names the workspace after the user', () => {
    expect(getDefaultWorkspaceName(firstUser)).toBe("admin's workspace");
  });

  it('falls back to the email local part without a name', () => {
    expect(
      getDefaultWorkspaceName({ email: 'jane.doe@example.com', name: '  ' })
    ).toBe("jane.doe's workspace");
  });

  it('falls back to a generic owner name without a name or email', () => {
    expect(getDefaultWorkspaceName({ name: null, email: undefined })).toBe(
      "Admin's workspace"
    );
  });

  it('fits the organization name length limit', () => {
    const workspaceName = getDefaultWorkspaceName({
      email: 'admin@intlayer.local',
      name: 'a'.repeat(200),
    });

    expect(workspaceName).toHaveLength(100);
    expect(workspaceName.endsWith("'s workspace")).toBe(true);
  });
});

describe('bootstrapFirstSelfHostedUser', () => {
  it('promotes the first user and opens their workspace', async () => {
    await expect(bootstrapFirstSelfHostedUser(firstUser)).resolves.toBe(true);

    expect(updateUserByIdMock).toHaveBeenCalledWith(firstUser.id, {
      role: 'admin',
    });
    expect(createOrganizationMock).toHaveBeenCalledWith(
      { name: "admin's workspace" },
      firstUser.id
    );
    expect(updateUserByIdMock).toHaveBeenCalledWith(firstUser.id, {
      lastActiveOrganizationId: 'workspace-id',
    });
  });

  it('leaves the next users alone', async () => {
    countUsersMock.mockResolvedValue(2);

    await expect(bootstrapFirstSelfHostedUser(firstUser)).resolves.toBe(false);

    expect(updateUserByIdMock).not.toHaveBeenCalled();
    expect(createOrganizationMock).not.toHaveBeenCalled();
  });

  it('does nothing on the cloud', async () => {
    process.env.SELF_HOSTED = 'false';

    await expect(bootstrapFirstSelfHostedUser(firstUser)).resolves.toBe(false);

    expect(countUsersMock).not.toHaveBeenCalled();
  });

  it('keeps the admin role when the workspace creation fails', async () => {
    createOrganizationMock.mockRejectedValue(new Error('creation failed'));

    await expect(bootstrapFirstSelfHostedUser(firstUser)).resolves.toBe(true);

    expect(updateUserByIdMock).toHaveBeenCalledTimes(1);
    expect(updateUserByIdMock).toHaveBeenCalledWith(firstUser.id, {
      role: 'admin',
    });
  });
});
