import { ProjectModel } from '@schemas/project.schema';
import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import { GenericError } from '@utils/errors';
import type { ProjectFilters } from '@utils/filtersAndPagination/getProjectFiltersAndPagination';
import {
  createProjectMemberFilter,
  createProjectSearchConditions,
} from '@utils/filtersAndPagination/projectSearch';
import { withStableOrder } from '@utils/filtersAndPagination/withStableOrder';
import { formatSlugName } from '@utils/formatSlugName';
import { removeObjectKeys } from '@utils/removeObjectKeys';
import {
  type ProjectFields,
  validateProject,
} from '@utils/validation/validateProject';
import type { Types } from 'mongoose';
import type {
  Project,
  ProjectAPI,
  ProjectData,
  ProjectDocument,
} from '@/types/project.types';

/**
 * Finds projects based on filters and pagination options.
 * @param filters - MongoDB filter query.
 * @param skip - Number of documents to skip.
 * @param limit - Number of documents to limit.
 * @returns List of projects matching the filters.
 */
export const findProjects = async (
  filters: ProjectFilters,
  skip = 0,
  limit = 100,
  sortOptions?: Record<string, 1 | -1>
): Promise<ProjectDocument[]> => {
  let query = ProjectModel.find(filters).skip(skip).limit(limit);

  if (sortOptions && Object.keys(sortOptions).length > 0) {
    query = query.sort(withStableOrder(sortOptions));
  }

  return await query;
};

/**
 * Finds the organizations that own a project matching a search.
 * @param search - Text searched in the projects.
 * @param memberId - Only reads the projects of this user. Every project when
 * omitted: for admins only.
 * @returns The IDs of the organizations.
 */
export const findOrganizationIdsByProjectSearch = async (
  search: string,
  memberId?: string
): Promise<Types.ObjectId[]> => {
  const searchConditions = createProjectSearchConditions(search);

  if (searchConditions.length === 0) return [];

  return await ProjectModel.distinct('organizationId', {
    $and: [
      ...searchConditions,
      ...(memberId ? [createProjectMemberFilter([memberId])] : []),
    ],
  });
};

/**
 * Finds a project by its ID.
 * @param projectId - The ID of the project to find.
 * @returns The project matching the ID.
 */
export const getProjectById = async (
  projectId: string | Types.ObjectId
): Promise<ProjectDocument> => {
  const project = await ProjectModel.findById(projectId);

  if (!project) {
    throw new GenericError('PROJECT_NOT_DEFINED', { projectId });
  }

  return project;
};

/**
 * Counts the total number of projects that match the filters.
 * @param filters - MongoDB filter query.
 * @returns Total number of projects.
 */
export const countProjects = async (
  filters: ProjectFilters
): Promise<number> => {
  const result = await ProjectModel.countDocuments(filters);

  if (typeof result === 'undefined') {
    throw new GenericError('PROJECT_COUNT_FAILED', { filters });
  }

  return result;
};

/**
 * Creates a new project in the database. A slug name (e.g. a repository name)
 * is stored as a display name; later renames are kept as typed.
 * @param  project - The project data to create.
 * @returns The created project.
 */
export const createProject = async (
  project: ProjectData
): Promise<ProjectDocument> => {
  if ((project as Partial<Project>).oAuth2Access) {
    (project as Partial<Project>).oAuth2Access = undefined;
  }

  const errors = await validateProject(project, ['name']);

  if (Object.keys(errors).length > 0) {
    throw new GenericError('PROJECT_INVALID_FIELDS', { errors });
  }

  // Ensure a default production environment always exists
  const projectWithDefaultEnvironment: ProjectData = {
    ...project,
    name: formatSlugName(project.name),
    environments:
      project.environments && project.environments.length > 0
        ? project.environments
        : [{ name: 'production', isDefault: true } as any],
  };

  return await ProjectModel.create(projectWithDefaultEnvironment);
};

/**
 * Updates an existing project in the database by its ID.
 * @param projectId - The ID of the project to update.
 * @param project - The updated project data.
 * @param options.timestamps - `false` keeps `updatedAt`, for a change no user
 * made. Default: `true`.
 * @returns The updated project.
 */
export const updateProjectById = async (
  projectId: string | Types.ObjectId,
  project: Partial<Project | ProjectAPI>,
  { timestamps = true }: { timestamps?: boolean } = {}
): Promise<ProjectDocument> => {
  const projectObject = ensureMongoDocumentToObject(project);
  const projectToUpdate = removeObjectKeys(projectObject, [
    'id',
    'oAuth2Access',
    'organizationId',
  ]);

  const updatedKeys = Object.keys(projectToUpdate) as ProjectFields;

  const errors = await validateProject(project, updatedKeys);

  if (Object.keys(errors).length > 0) {
    throw new GenericError('PROJECT_INVALID_FIELDS', {
      projectId,
      errors,
    });
  }

  const result = await ProjectModel.updateOne(
    { _id: projectId },
    projectToUpdate,
    { timestamps }
  );

  if (result.matchedCount === 0) {
    throw new GenericError('PROJECT_UPDATE_FAILED', { projectId });
  }

  return await getProjectById(projectId);
};

/**
 * Reserves the check of the application of a project, so that concurrent
 * visits capture it once.
 * @param projectId - The ID of the project to check.
 * @param checkedBefore - A project checked since then is left alone.
 * @returns Whether the caller must run the check.
 */
export const claimApplicationCheck = async (
  projectId: string | Types.ObjectId,
  checkedBefore: Date
): Promise<boolean> => {
  const { modifiedCount } = await ProjectModel.updateOne(
    {
      _id: projectId,
      $or: [
        { applicationCheckedAt: null },
        { applicationCheckedAt: { $lt: checkedBefore } },
      ],
    },
    { $set: { applicationCheckedAt: new Date() } },
    { timestamps: false }
  );

  return modifiedCount > 0;
};
