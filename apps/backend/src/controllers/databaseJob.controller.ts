import type {
  DatabaseRoutes,
  GetJobsResult,
  GetOrganizationStorageResult,
  JobResult,
  OrganizationStorageRoutes,
} from '@intlayer/backend-contract/database';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import { ProjectModel } from '@schemas/project.schema';
import {
  getOrganizationAssetsBytes,
  getProjectAssetsBytes,
} from '@services/asset.service';
import {
  controlJob as updateJobStatus,
  getJob as findJob,
  listJobs,
} from '@services/database/databaseJob.service';
import {
  getStorageLimitBytes,
  getStorageUsage,
  setAssetsBytes,
} from '@services/database/databaseStorage.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { GenericError } from '@utils/errors';
import { mapDatabaseJobToAPI } from '@utils/mapper/database';
import { hasPermission } from '@utils/permissions';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply } from 'fastify';
import { Types } from 'mongoose';
import type { DatabaseTableDocument } from '@/types/database.types';

/** Lists the background jobs of the session environment. */
export const getJobs = async (
  request: ContractRequest<DatabaseRoutes['getJobs']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, type, active } = request.query;

    context.assertPermission('databaseRecord:read', table ? { table } : {});

    const jobs = await listJobs(context.scope, {
      table,
      types: type === undefined ? undefined : [type].flat().map(String),
      active: active === 'true',
    });

    reply.send(
      formatResponse<GetJobsResult['data']>({
        data: { jobs: jobs.map(mapDatabaseJobToAPI) },
      })
    );
  });

/** Gets the progress of a background job. */
export const getJob = async (
  request: ContractRequest<DatabaseRoutes['getJob']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseRecord:read');

    const job = await findJob(context.scope, request.params.jobId);

    reply.send(
      formatResponse<JobResult['data']>({
        data: { job: mapDatabaseJobToAPI(job) },
      })
    );
  });

/** Pauses, resumes or cancels a background job. */
export const controlJob = async (
  request: ContractRequest<DatabaseRoutes['controlJob']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { jobId, action } = request.params;

    context.assertPermission('databaseRecord:write');

    const job = await updateJobStatus(context.scope, jobId, action);

    reply.send(
      formatResponse<JobResult['data']>({
        data: { job: mapDatabaseJobToAPI(job) },
      })
    );
  });

/**
 * Storage used by the session organization, by project, environment and
 * table (spec §6.6).
 */
export const getOrganizationStorage = async (
  request: ContractRequest<OrganizationStorageRoutes['getOrganizationStorage']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { session } = request;
    const organization = session?.organization;

    if (!session?.user) throw new GenericError('USER_NOT_DEFINED');
    if (!organization) throw new GenericError('ORGANIZATION_NOT_DEFINED');

    if (
      !hasPermission(
        session.roles ?? [],
        'organization:read'
      )({ ...session, targetOrganizations: [organization] })
    ) {
      throw new GenericError('PERMISSION_DENIED');
    }

    const organizationId = new Types.ObjectId(String(organization.id));
    const tables = await DatabaseTableModel.find({ organizationId })
      .sort({ storageBytes: -1 })
      .lean<DatabaseTableDocument[]>();
    const projects = await ProjectModel.find(
      { _id: { $in: [...new Set(tables.map((table) => table.projectId))] } },
      { name: 1, environments: 1 }
    ).lean();
    const projectsById = new Map(
      projects.map((project) => [String(project._id), project])
    );

    const { databaseBytes } = await getStorageUsage(organizationId);
    const assetsBytes = await getOrganizationAssetsBytes(organizationId);

    // Keeps the asset counter of the limit in step with the uploads
    await setAssetsBytes(organizationId, assetsBytes);

    reply.send(
      formatResponse<GetOrganizationStorageResult['data']>({
        data: {
          usedBytes: databaseBytes,
          assetsBytes,
          projectAssetsBytes: session.project
            ? await getProjectAssetsBytes(session.project.id)
            : undefined,
          limitBytes: getStorageLimitBytes(
            organization as Parameters<typeof getStorageLimitBytes>[0]
          ),
          breakdown: tables.map((table) => {
            const project = projectsById.get(String(table.projectId));
            const environment = table.environmentId
              ? project?.environments?.find(
                  (candidate) =>
                    String(candidate.id) === String(table.environmentId)
                )
              : project?.environments?.find((candidate) => candidate.isDefault);

            return {
              projectId: String(table.projectId),
              projectName: project?.name ?? '',
              environmentId: table.environmentId
                ? String(table.environmentId)
                : null,
              environmentName: environment?.name ?? 'production',
              table: table.name,
              recordCount: Math.max(table.recordCount ?? 0, 0),
              storageBytes: Math.max(table.storageBytes ?? 0, 0),
            };
          }),
        },
      })
    );
  });
