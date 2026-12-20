import { beforeEach, describe, expect, it, vi } from 'bun:test';

const countOrganizationsMock = vi.fn();
const createOrganizationMock = vi.fn();
const updateUserByIdMock = vi.fn();

vi.mock('@services/organization.service', () => ({
  countOrganizations: countOrganizationsMock,
  createOrganization: createOrganizationMock,
}));
vi.mock('@services/user.service', () => ({
  updateUserById: updateUserByIdMock,
}));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), error: vi.fn() },
}));

const { ensureDefaultWorkspace, getDefaultWorkspaceName } =
  await import('./defaultWorkspace.service');

const newUser = {
  id: '6b186c12f0b3b9d1f8c38367',
  email: 'aymeric@example.com',
  name: 'Aymeric Pineau',
};

beforeEach(() => {
  countOrganizationsMock.mockResolvedValue(0);
  createOrganizationMock.mockResolvedValue({ id: 'workspace-id' });
});

describe('getDefaultWorkspaceName', () => {
  it('names the workspace after the first name', () => {
    expect(getDefaultWorkspaceName(newUser)).toBe("Aymeric's workspace");
  });

  it('keeps a single-word name whole', () => {
    expect(
      getDefaultWorkspaceName({ email: 'admin@intlayer.local', name: 'admin' })
    ).toBe("admin's workspace");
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

describe('ensureDefaultWorkspace', () => {
  it('creates and opens a workspace for a user without organization', async () => {
    await expect(ensureDefaultWorkspace(newUser)).resolves.toEqual({
      id: 'workspace-id',
    });

    expect(countOrganizationsMock).toHaveBeenCalledWith({
      membersIds: newUser.id,
    });
    expect(createOrganizationMock).toHaveBeenCalledWith(
      { name: "Aymeric's workspace" },
      newUser.id
    );
    expect(updateUserByIdMock).toHaveBeenCalledWith(newUser.id, {
      lastActiveOrganizationId: 'workspace-id',
    });
  });

  it('leaves an invited user in the organization that invited them', async () => {
    countOrganizationsMock.mockResolvedValue(1);

    await expect(ensureDefaultWorkspace(newUser)).resolves.toBeNull();

    expect(createOrganizationMock).not.toHaveBeenCalled();
    expect(updateUserByIdMock).not.toHaveBeenCalled();
  });

  it('never fails the sign-up when the creation fails', async () => {
    createOrganizationMock.mockRejectedValue(new Error('creation failed'));

    await expect(ensureDefaultWorkspace(newUser)).resolves.toBeNull();

    expect(updateUserByIdMock).not.toHaveBeenCalled();
  });
});
