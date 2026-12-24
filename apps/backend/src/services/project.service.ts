import { ProjectModel } from '@schemas/project.schema';
import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import { GenericError } from '@utils/errors';
import type { ProjectFilters } from '@utils/filtersAndPagination/getProjectFiltersAndPagination';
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
    query = query.sort(sortOptions);
  }

  return await query;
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
 * @returns The updated project.
 */
export const updateProjectById = async (
  projectId: string | Types.ObjectId,
  project: Partial<Project | ProjectAPI>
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
    projectToUpdate
  );

  if (result.matchedCount === 0) {
    throw new GenericError('PROJECT_UPDATE_FAILED', { projectId });
  }

  return await getProjectById(projectId);
};

/**
 * Deletes a project from the database by its ID.
 * @param projectId - The ID of the project to delete.
 * @returns The result of the deletion operation.
 */
export const deleteProjectById = async (
  projectId: string | Types.ObjectId
): Promise<ProjectDocument> => {
  const project = await ProjectModel.findByIdAndDelete(projectId);

  if (!project) {
    throw new GenericError('PROJECT_NOT_DEFINED', { projectId });
  }

  return project;
};
