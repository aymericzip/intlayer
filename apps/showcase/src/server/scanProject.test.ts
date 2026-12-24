import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { ObjectId } from 'mongodb';
import type { WebsiteAudit } from './backend';
import { streamProjectScan } from './scanProject';
import type { ProjectDocument } from './types';

const mocks = vi.hoisted(() => ({
  auditWebsite: vi.fn(),
  deleteProject: vi.fn(),
  updateProject: vi.fn(),
}));

vi.mock('./backend', () => ({ auditWebsite: mocks.auditWebsite }));
vi.mock('./projects', () => ({
  deleteProject: mocks.deleteProject,
  updateProject: mocks.updateProject,
  toShowcaseProject: () => ({ id: 'project' }),
}));
vi.mock('./repository', () => ({ scanRepository: vi.fn() }));
vi.mock('./screenshots', () => ({
  deleteScreenshot: vi.fn(),
  saveScreenshot: vi.fn(),
}));

const project = {
  _id: new ObjectId(),
  websiteUrl: 'https://example.com',
  githubUrl: null,
  status: 'pending_scan',
} as unknown as ProjectDocument;

const audit: WebsiteAudit = {
  score: 90,
  results: {},
  technologies: [
    { id: 'intlayer', name: 'Intlayer', category: 'i18n-library' },
  ] as WebsiteAudit['technologies'],
};

const startScan = (scannedProject = project): Response =>
  streamProjectScan(new Request('http://localhost'), scannedProject, {
    id: 'user-1',
  });

/** Signal given to the last website audit. */
const getAuditSignal = (): AbortSignal => mocks.auditWebsite.mock.calls[0]?.[2];

describe('streamProjectScan', () => {
  beforeEach(() => {
    for (const mock of Object.values(mocks)) mock.mockReset();
    mocks.updateProject.mockResolvedValue(project);
  });

  it('streams the steps up to the listed project', async () => {
    mocks.auditWebsite.mockResolvedValue(audit);

    const events = await startScan().text();

    expect(events).toContain('"step":"SUCCESS"');
    expect(mocks.deleteProject).not.toHaveBeenCalled();
  });

  it('removes a submission whose first scan fails', async () => {
    mocks.auditWebsite.mockRejectedValue(new Error('unreachable'));

    expect(await startScan().text()).toContain('unreachable');
    expect(mocks.deleteProject).toHaveBeenCalledTimes(1);
  });

  it('lists the project when the visitor leaves during the scan', async () => {
    const { promise, resolve } = Promise.withResolvers<WebsiteAudit>();
    mocks.auditWebsite.mockReturnValue(promise);

    await startScan().body?.cancel();
    expect(getAuditSignal().aborted).toBe(false);
    resolve(audit);
    await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 10));

    expect(mocks.updateProject).toHaveBeenCalledTimes(1);
    expect(mocks.deleteProject).not.toHaveBeenCalled();
  });

  it('stops a rescan when the visitor leaves', async () => {
    mocks.auditWebsite.mockReturnValue(new Promise(() => {}));

    await startScan({ ...project, status: 'active' }).body?.cancel();

    expect(getAuditSignal().aborted).toBe(true);
    expect(mocks.deleteProject).not.toHaveBeenCalled();
  });
});
