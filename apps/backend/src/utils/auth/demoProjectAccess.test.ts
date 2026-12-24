import { describe, expect, it } from 'bun:test';
import {
  computeEffectivePermission,
  getSessionRoles,
  hasPermission,
  type Permission,
} from '../permissions';
import { grantDemoProjectAdmin } from './demoProjectAccess';

const demoAdminId = 'demo-admin';

const createContext = ({
  role = 'admin',
  creatorId = demoAdminId,
  projectOrganizationId = 'organization-1',
} = {}) => ({
  user: { id: 'staff-1', email: 'staff@example.com', role },
  organization: {
    id: 'organization-1',
    creatorId,
    membersIds: [demoAdminId],
    adminsIds: [demoAdminId],
  },
  project: {
    id: 'project-1',
    organizationId: projectOrganizationId,
    membersIds: [demoAdminId],
    adminsIds: [demoAdminId],
  },
});

const canPerform = (
  context: ReturnType<typeof createContext>,
  permission: Permission,
  resolvedDemoAdminId: string | null = demoAdminId
): boolean => {
  const project = grantDemoProjectAdmin({
    ...context,
    demoAdminId: resolvedDemoAdminId,
  } as never);
  const session = { ...context, project };
  const roles = getSessionRoles(session as never);

  return Boolean(
    hasPermission(
      roles,
      permission
    )({ ...session, permissions: computeEffectivePermission(roles) } as never)
  );
};

describe('grantDemoProjectAdmin', () => {
  it.each<[Permission]>([
    ['flag:write'],
    ['flag:admin'],
    ['experiment:write'],
    ['databaseRecord:write'],
  ])('gives a super admin %s on a demo project', (permission) => {
    expect(canPerform(createContext(), permission)).toBe(true);
  });

  it('keeps customer flags read-only for a super admin', () => {
    const customerContext = createContext({ creatorId: 'customer-1' });

    expect(canPerform(customerContext, 'flag:read')).toBe(true);
    expect(canPerform(customerContext, 'flag:write')).toBe(false);
  });

  it('gives nothing to other users', () => {
    expect(canPerform(createContext({ role: 'user' }), 'flag:write')).toBe(
      false
    );
  });

  it('gives nothing on a project of another organization', () => {
    const context = createContext({ projectOrganizationId: 'organization-2' });

    expect(canPerform(context, 'flag:write')).toBe(false);
  });

  it('gives nothing without a demo account', () => {
    expect(canPerform(createContext(), 'flag:write', null)).toBe(false);
  });

  it('leaves the original project untouched', () => {
    const context = createContext();

    grantDemoProjectAdmin({ ...context, demoAdminId } as never);

    expect(context.project.adminsIds).toEqual([demoAdminId]);
  });
});
