import { randomUUID } from 'node:crypto';
import type { RouteBody } from '@intlayer/backend-contract/defineRoute';
import type {
  ProjectApplicationCapture,
  ProjectRoutes,
} from '@intlayer/backend-contract/project';
import { SessionModel } from '@schemas/session.schema';
import * as ciService from '@services/ci.service';
import {
  createDemoDictionaries,
  findLatestDictionaries,
} from '@services/dictionary.service';
import { linkGitHubApp } from '@services/githubApp.service';
import { getS3State } from '@services/instance.service';
import { getOrganizationById } from '@services/organization.service';
import * as projectService from '@services/project.service';
import {
  hasNewApplicationUrl,
  refreshApplicationCapture,
  refreshVisitedApplication,
  regenerateProjectScreenshot as regenerateProjectScreenshotService,
} from '@services/project/projectScreenshot.service';
import {
  deleteProjectAndData,
  getProjectDeletionImpact as getProjectDeletionImpactService,
} from '@services/projectDeletion.service';
import { setActiveSessionContext } from '@services/session.service';
import * as userService from '@services/user.service';
import * as webhooksService from '@services/webhook.service';
import { requireDictionaryEnvironmentFilter } from '@utils/environmentAccess';
import { type AppError, ErrorHandler } from '@utils/errors';
import type { FiltersAndPagination } from '@utils/filtersAndPagination/getFiltersAndPaginationFromBody';
import {
  getProjectFiltersAndPagination,
  type ProjectFiltersParams,
} from '@utils/filtersAndPagination/getProjectFiltersAndPagination';
import {
  computeProjectInsights,
  type InsightDictionaryInput,
} from '@utils/insights/computeProjectInsights';
import { keepStoredAPIKey } from '@utils/keepStoredAPIKey';
import { keepStoredSections } from '@utils/keepStoredSections';
import { mapDictionaryToAPI } from '@utils/mapper/dictionary';
import { mapProjectsToAPI, mapProjectToAPI } from '@utils/mapper/project';
import { getSessionRoles, hasPermission } from '@utils/permissions';
import { getPlanDetails } from '@utils/plan';
import {
  formatPaginatedResponse,
  formatResponse,
  type PaginatedResponse,
  type ResponseData,
} from '@utils/responseData';
import {
  assertAdmin,
  assertPermission,
  assertProjectInOrganization,
  requireSession,
} from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import type { Types } from 'mongoose';
import type {
  Project,
  ProjectAPI,
  ProjectCreationData,
  ProjectData,
} from '@/types/project.types';
import type { ProjectDeletionImpact } from '@/types/projectDeletion.types';
import type { ProjectInsights } from '@/types/projectInsights.types';
import type { User } from '@/types/user.types';

export type GetProjectsParams = FiltersAndPagination<ProjectFiltersParams>;
export type GetProjectsResult = PaginatedResponse<ProjectAPI>;

/**
 * Retrieves a list of projects based on filters and pagination.
 */
export const getProjects = async (
  request: FastifyRequest<{ Querystring: GetProjectsParams }>,
  reply: FastifyReply
): Promise<void> => {
  const { user, roles } = request.session || {};
  const { filters, sortOptions, pageSize, skip, page, getNumberOfPages } =
    getProjectFiltersAndPagination(request);

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  // When no organization is selected in the session,
  // the filter already scopes organizationId to undefined → DB returns []
  // so we can proceed safely without an early 403.

  try {
    const [projects, totalItems] = await Promise.all([
      projectService.findProjects(filters, skip, pageSize, sortOptions),
      projectService.countProjects(filters),
    ]);

    // Skip permission check when there are no projects to protect.
    // An empty result is safe to return without checking roles.
    if (
      projects.length > 0 &&
      !hasPermission(
        roles || [],
        'project:read'
      )({
        ...request.session,
        targetProjects: projects,
      })
    ) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PERMISSION_DENIED'
      );
    }

    const formattedProjects = mapProjectsToAPI(projects);

    const responseData = formatPaginatedResponse<ProjectAPI>({
      data: formattedProjects,
      page,
      pageSize,
      totalPages: getNumberOfPages(totalItems),
      totalItems,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetProjectInsightsResult = ResponseData<ProjectInsights>;

/** Upper bound on dictionaries scanned to compute insights in a single pass. */
const INSIGHTS_DICTIONARY_LIMIT = 100_000;

/**
 * Computes and returns localization insights (locale/key counts, per-locale
 * completion, missing translations, recent activity, team/config status) for
 * the currently selected project. Powers the dashboard overview page.
 */
export const getProjectInsights = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'project', 'user');

    // The full project is read so member/environment/repository metadata is
    // available regardless of how much the session embeds.
    const [latestDictionaries, fullProject] = await Promise.all([
      findLatestDictionaries(
        {
          projectIds: project.id,
          ...requireDictionaryEnvironmentFilter(request.session),
        },
        0,
        INSIGHTS_DICTIONARY_LIMIT
      ),
      projectService.getProjectById(project.id),
    ]);

    assertPermission(request.session, 'dictionary:read', {
      targetDictionaries: latestDictionaries.map(
        ({ dictionary }) => dictionary
      ),
    });

    const projectAPI = mapProjectToAPI(fullProject);

    const insightDictionaries: InsightDictionaryInput[] =
      latestDictionaries.map(({ dictionary }) => {
        const apiDictionary = mapDictionaryToAPI(dictionary);
        return {
          key: apiDictionary.key,
          content: apiDictionary.content,
          updatedAt: new Date(apiDictionary.updatedAt).getTime(),
        };
      });

    const insights = computeProjectInsights(projectAPI, insightDictionaries);

    const responseData = formatResponse<ProjectInsights>({ data: insights });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type AddProjectBody = ProjectCreationData;
export type AddProjectResult = ResponseData<ProjectAPI>;

/**
 * Lets the project use the GitHub App on the repository the user connects. Not
 * for an access key: it acts without its owner, who holds the GitHub account.
 */
const linkConnectedRepository = async (
  request: Pick<FastifyRequest, 'session'>,
  { id: projectId, repository }: Pick<Project, 'id' | 'repository'>
): Promise<void> => {
  const { user, authType } = request.session ?? {};

  if (!user || authType !== 'session') return;

  await linkGitHubApp({ projectId, repository, userId: user.id });
};

/**
 * Adds a new project to the database.
 */
export const addProject = async (
  request: FastifyRequest<{ Body: AddProjectBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { organization, user, roles, session } = request.session || {};
  const projectData = request.body;

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (!organization) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  if (!projectData) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_DATA_NOT_FOUND'
    );
  }

  if (
    !hasPermission(
      roles || [],
      'organization:admin'
    )({
      ...request.session,
      targetOrganizations: [organization],
    })
  ) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const { plan } = organization;

  const planType = getPlanDetails(plan);

  if (planType.numberOfProjects) {
    const projectCount = await projectService.countProjects({
      organizationId: organization.id,
    });

    if (projectCount >= planType.numberOfProjects) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PLAN_PROJECT_LIMIT_REACHED',
        {
          organizationId: organization.id,
        }
      );
    }
  }

  // Client fields first: ownership and organization are server-controlled
  const project: ProjectData = {
    ...projectData,
    membersIds: [user.id],
    adminsIds: [user.id],
    creatorId: user.id,
    organizationId: organization.id,
  };

  try {
    const newProject = await projectService.createProject(project);

    await linkConnectedRepository(request, newProject);

    const formattedProject = mapProjectToAPI(newProject);

    // A freshly created project becomes the active one (on its default
    // environment), saving the client a follow-up select round trip.
    if (session?.id) {
      const defaultEnvironment =
        formattedProject.environments?.find(
          (environment) => environment.isDefault
        ) ?? formattedProject.environments?.[0];

      await setActiveSessionContext({
        sessionId: session.id,
        isCliSession: session.isCliSession,
        userId: user.id,
        organizationId: String(organization.id),
        projectId: formattedProject.id,
        environmentId: defaultEnvironment?.id ?? null,
      });
    }

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project created',
        'en-GB': 'Project created',
        fr: 'Projet créé',
        es: 'Proyecto creado',
        ru: 'Проект создан',
        ja: 'プロジェクトが作成されました',
        ko: '프로젝트가 생성되었습니다',
        zh: '项目已创建',
        de: 'Projekt erstellt',
        ar: 'تم إنشاء المشروع',
        it: 'Progetto creato',
        pt: 'Projeto criado',
        hi: 'प्रोजेक्ट बनाया गया',
        tr: 'Proje oluşturuldu',
        pl: 'Projekt został utworzony',
        id: 'Proyek dibuat',
        vi: 'Dự án đã được tạo',
        uk: 'Проєкт створено',
        'he-IL': 'הפרויקט נוצר',
      }),
      data: formattedProject,
    });

    await reply.send(responseData);

    // Create mock data once it's done
    try {
      await createDemoDictionaries([formattedProject.id], user.id);
    } catch {
      // Skip if fail
    }

    // Project imported with its configuration: capture the application after
    // replying, so creation is not held by it.
    await refreshApplicationCapture({
      projectId: formattedProject.id,
      applicationUrl: newProject.configuration?.editor?.applicationURL,
      previousProject: { framework: newProject.framework },
    });
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type UpdateProjectBody = Partial<ProjectAPI>;
export type UpdateProjectResult = ResponseData<ProjectAPI>;

/**
 * Updates an existing project in the database.
 */
export const updateProject = async (
  request: FastifyRequest<{ Body: UpdateProjectBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { organization, project, user, session } = request.session || {};
  const projectData = request.body;

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_DATA_NOT_FOUND'
    );
  }

  if (!organization) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  try {
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    if (typeof session === 'undefined') {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'SESSION_NOT_DEFINED'
      );
    }

    const existingProject = await projectService.getProjectById(project.id);

    const captureOptions = {
      projectId: String(project.id),
      applicationUrl: projectData.configuration?.editor?.applicationURL,
      previousProject: existingProject,
      declaredFramework: projectData.framework,
    };
    const isNewApplication = hasNewApplicationUrl(captureOptions);

    const updatedProject = await projectService.updateProjectById(
      project.id,
      projectData.configuration
        ? {
            ...projectData,
            configuration: keepStoredSections(
              keepStoredAPIKey(
                projectData.configuration,
                existingProject.configuration
              ),
              existingProject.configuration
            ),
          }
        : projectData
    );

    if (projectData.repository) {
      await linkConnectedRepository(request, updatedProject);
    }

    // A CLI session already selects this project
    if (!session.isCliSession) {
      await SessionModel.updateOne(
        { _id: session.id },
        {
          $set: {
            activeOrganizationId: String(organization.id),
            activeProjectId: String(project.id),
          },
        }
      );

      await userService.updateUserById(user.id, {
        lastActiveOrganizationId: String(organization.id),
        lastActiveProjectId: String(project.id),
      });
    }

    if (isNewApplication) {
      Object.assign(
        updatedProject,
        await refreshApplicationCapture(captureOptions)
      );
    }

    const formattedProject = mapProjectToAPI(updatedProject);

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project updated',
        'en-GB': 'Project updated',
        fr: 'Projet mis à jour',
        es: 'Proyecto actualizado',
        ru: 'Проект обновлен',
        ja: 'プロジェクトが更新されました',
        ko: '프로젝트가 업데이트되었습니다',
        zh: '项目已更新',
        de: 'Projekt aktualisiert',
        ar: 'تم تحديث المشروع',
        it: 'Progetto aggiornato',
        pt: 'Projeto atualizado',
        hi: 'प्रोजेक्ट अपडेट किया गया',
        tr: 'Proje güncellendi',
        pl: 'Projekt został zaktualizowany',
        id: 'Proyek diperbarui',
        vi: 'Dự án đã được cập nhật',
        uk: 'Проєкт оновлено',
        'he-IL': 'הפרויקט עודכן',
      }),
      data: formattedProject,
    });

    await reply.send(responseData);

    // Same URL: only a missing screenshot or framework is captured, without
    // holding the response
    if (!isNewApplication) await refreshApplicationCapture(captureOptions);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

type ProjectMemberRole = 'admin' | 'member' | 'reviewer';
type UserAndRole = { user: User; role: ProjectMemberRole };
export type ProjectMemberByIdOption = {
  userId: string | Types.ObjectId;
  role?: ProjectMemberRole;
};

/** Role of a member entry, `member` when none is given. */
const getProjectMemberRole = (
  member: ProjectMemberByIdOption
): ProjectMemberRole => member.role ?? 'member';

export type UpdateProjectMembersBody = Partial<{
  membersIds: ProjectMemberByIdOption[];
}>;
export type UpdateProjectMembersResult = ResponseData<ProjectAPI>;

/**
 * Update members to the dictionary in the database.
 */
export const updateProjectMembers = async (
  request: FastifyRequest<{ Body: UpdateProjectMembersBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { user, project, organization } = request.session || {};
  const { membersIds } = request.body;

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  if (!organization) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  if (membersIds?.length === 0) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_MUST_HAVE_MEMBER'
    );
  }

  if (
    membersIds &&
    !membersIds.some((member) => getProjectMemberRole(member) === 'admin')
  ) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_MUST_HAVE_ADMIN'
    );
  }

  try {
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    const existingUsers: UserAndRole[] = [];

    if (membersIds) {
      // Compare as strings: the client sends string ids while the
      // organization stores ObjectIds, so `includes` would never match
      const organizationMemberIds = organization.membersIds.map(String);

      const userIdList = membersIds
        // Keep only members that belong to the organization
        .filter((member) =>
          organizationMemberIds.includes(String(member.userId))
        )
        .map((member) => member.userId);

      const users = await userService.getUsersByIds(userIdList);

      if (users) {
        const userMap: UserAndRole[] = users.map((user) => {
          const member = membersIds.find(
            (memberEntry) => String(memberEntry.userId) === String(user.id)
          );

          return {
            user,
            role: member ? getProjectMemberRole(member) : 'member',
          };
        });

        existingUsers.push(...userMap);
      }
    }

    const formattedMembers: Types.ObjectId[] = existingUsers
      .filter((member) => member.role !== 'reviewer')
      .map((member) => member.user.id);
    const formattedAdmin: Types.ObjectId[] = existingUsers
      .filter((member) => member.role === 'admin')
      .map((member) => member.user.id);

    // Clients unaware of roles never send `role`: their viewers are kept as is
    const isRoleAwareRequest = membersIds?.some((member) => member.role);
    const organizationMemberIdSet = new Set(
      organization.membersIds.map(String)
    );
    const formattedViewers: Types.ObjectId[] = isRoleAwareRequest
      ? [
          // Viewers outside the organization (demo accounts) are not listed
          // to admins, so they are never removed from here
          ...(project.viewersIds ?? []).filter(
            (viewerId) => !organizationMemberIdSet.has(String(viewerId))
          ),
          ...existingUsers
            .filter((member) => member.role === 'reviewer')
            .map((member) => member.user.id),
        ]
      : (project.viewersIds ?? []);

    const updatedOrganization = await projectService.updateProjectById(
      project.id,
      {
        // Only the members: the session project has its secrets masked
        organizationId: project.organizationId,
        membersIds: formattedMembers,
        adminsIds: formattedAdmin,
        viewersIds: formattedViewers,
      }
    );

    const formattedProject = mapProjectToAPI(updatedOrganization);

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project members updated',
        'en-GB': 'Project members updated',
        fr: 'Membres du projet mis à jour',
        es: 'Miembros del proyecto actualizados',
        ru: 'Члены проекта обновлены',
        ja: 'プロジェクトメンバーが更新されました',
        ko: '프로젝트 구성원이 업데이트되었습니다',
        zh: '项目成员已更新',
        de: 'Projektmitglieder aktualisiert',
        ar: 'تم تحديث أعضاء المشروع',
        it: 'Membri del progetto aggiornati',
        pt: 'Membros do projeto atualizados',
        hi: 'प्रोजेक्ट सदस्य अपडेट किए गए',
        tr: 'Proje üyeleri güncellendi',
        pl: 'Członkowie projektu zostali zaktualizowani',
        id: 'Anggota proyek diperbarui',
        vi: 'Thành viên dự án đã được cập nhật',
        uk: 'Члени проєкту оновлені',
        'he-IL': 'חברי הפרויקט עודכנו',
      }),
      data: formattedProject,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type PushProjectConfigurationBody = RouteBody<
  ProjectRoutes['pushProjectConfiguration']
>;
export type PushProjectConfigurationResult = ResponseData<ProjectAPI>;

type SidebarSections = NonNullable<
  PushProjectConfigurationBody['sidebarSections']
>;

/**
 * Pushed section defaults, with an id that only changes with them: pushing the
 * same configuration again keeps the sections the users chose in Studio.
 */
const identifySidebarSections = (
  pushed: SidebarSections,
  stored: Project['sidebarSections']
): NonNullable<Project['sidebarSections']> => {
  const sectionNames = Object.keys(pushed) as (keyof SidebarSections)[];
  const isUnchanged = sectionNames.every(
    (section) => stored?.[section] === pushed[section]
  );

  return {
    ...pushed,
    pushId: (isUnchanged && stored?.pushId) || randomUUID(),
  };
};

/**
 * Pushes a project configuration to the database.
 */
export const pushProjectConfiguration = async (
  request: FastifyRequest<{ Body: PushProjectConfigurationBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { sidebarSections, framework, ...projectConfiguration } = request.body;

  try {
    const { project, organization } = requireSession(
      request,
      'user',
      'project',
      'organization'
    );
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    const projectObject = await projectService.getProjectById(project.id);

    const captureOptions = {
      projectId: String(project.id),
      applicationUrl: projectConfiguration.editor?.applicationURL,
      previousProject: projectObject,
      declaredFramework: framework,
    };
    const isNewApplication = hasNewApplicationUrl(captureOptions);

    const updatedProject = await projectService.updateProjectById(project.id, {
      configuration: keepStoredSections(
        keepStoredAPIKey(projectConfiguration, projectObject.configuration),
        projectObject.configuration
      ),
      ...(sidebarSections && {
        sidebarSections: identifySidebarSections(
          sidebarSections,
          projectObject.sidebarSections
        ),
      }),
      ...(framework && { framework, isFrameworkDeclared: true }),
    });

    if (isNewApplication) {
      Object.assign(
        updatedProject,
        await refreshApplicationCapture(captureOptions)
      );
    }

    if (!updatedProject.configuration) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_UPDATE_FAILED',
        {
          projectId: project.id,
        }
      );
    }

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project configuration updated',
        'en-GB': 'Project configuration updated',
        fr: 'Configuration du projet mise à jour',
        es: 'Configuración del proyecto actualizada',
        ru: 'Конфигурация проекта обновлена',
        ja: 'プロジェクト構成が更新されました',
        ko: '프로젝트 설정이 업데이트되었습니다',
        zh: '项目配置已更新',
        de: 'Projektkonfiguration aktualisiert',
        ar: 'تم تحديث تكوين المشروع',
        it: 'Configurazione del progetto aggiornata',
        pt: 'Configuração do projeto atualizada',
        hi: 'प्रोजेक्ट कॉन्फ़िगरेशन अपडेट किया गया',
        tr: 'Proje yapılandırması güncellendi',
        pl: 'Konfiguracja projektu została zaktualizowana',
        id: 'Konfigurasi proyek diperbarui',
        vi: 'Cấu hình dự án đã được cập nhật',
        uk: 'Конфігурацію проєкту оновлено',
        'he-IL': 'הגדרות הפרויקט עודכנו',
      }),
      data: mapProjectToAPI(updatedProject),
    });

    // Fastify can otherwise end the response while compression is streaming.
    await reply.send(responseData);

    // Same URL: only a missing screenshot or framework is captured, without
    // holding the response
    if (!isNewApplication) await refreshApplicationCapture(captureOptions);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type RegenerateProjectScreenshotResult = ResponseData<ProjectAPI>;

/**
 * Captures the application URL of the selected project again, e.g. when the
 * stored image is missing or outdated.
 */
export const regenerateProjectScreenshot = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project, organization } = requireSession(
      request,
      'project',
      'organization'
    );
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    const projectObject = await projectService.getProjectById(project.id);
    const applicationUrl = projectObject.configuration?.editor?.applicationURL;

    if (!applicationUrl) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_APPLICATION_URL_NOT_DEFINED'
      );
    }

    // Checked before the capture, which takes several seconds
    if ((await getS3State()) !== 'connected') {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'STORAGE_UNAVAILABLE'
      );
    }

    const capture = await regenerateProjectScreenshotService(
      applicationUrl,
      String(project.id)
    );

    if (!capture) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_SCREENSHOT_FAILED'
      );
    }

    const updatedProject = await projectService.updateProjectById(project.id, {
      ...capture,
      applicationCheckedAt: new Date(),
      // The CLI reads the framework from `package.json`: keep a known one
      ...(projectObject.framework && { framework: projectObject.framework }),
    });

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Screenshot regenerated',
        'en-GB': 'Screenshot regenerated',
        fr: "Capture d'écran régénérée",
        es: 'Captura de pantalla regenerada',
        ru: 'Скриншот обновлён',
        ja: 'スクリーンショットを再生成しました',
        ko: '스크린샷이 다시 생성되었습니다',
        zh: '截图已重新生成',
        de: 'Screenshot neu erstellt',
        ar: 'تمت إعادة إنشاء لقطة الشاشة',
        it: 'Screenshot rigenerato',
        pt: 'Captura de tela regenerada',
        hi: 'स्क्रीनशॉट फिर से बनाया गया',
        tr: 'Ekran görüntüsü yeniden oluşturuldu',
        pl: 'Zrzut ekranu wygenerowany ponownie',
        id: 'Tangkapan layar dibuat ulang',
        vi: 'Đã tạo lại ảnh chụp màn hình',
        uk: 'Знімок екрана створено повторно',
        'he-IL': 'צילום המסך נוצר מחדש',
      }),
      description: t({
        en: 'The project image has been captured again from your application URL',
        'en-GB':
          'The project image has been captured again from your application URL',
        fr: "L'image du projet a été recapturée depuis l'URL de votre application",
        es: 'La imagen del proyecto se ha capturado de nuevo desde la URL de su aplicación',
        ru: 'Изображение проекта снова снято с URL вашего приложения',
        ja: 'アプリケーションURLからプロジェクト画像を再取得しました',
        ko: '애플리케이션 URL에서 프로젝트 이미지를 다시 캡처했습니다',
        zh: '已从您的应用程序 URL 重新截取项目图片',
        de: 'Das Projektbild wurde erneut von Ihrer Anwendungs-URL erfasst',
        ar: 'تم التقاط صورة المشروع مجددًا من عنوان URL لتطبيقك',
        it: "L'immagine del progetto è stata acquisita di nuovo dall'URL della tua applicazione",
        pt: 'A imagem do projeto foi capturada novamente a partir da URL da sua aplicação',
        hi: 'प्रोजेक्ट की छवि आपके एप्लिकेशन URL से फिर से कैप्चर की गई है',
        tr: 'Proje görseli uygulama URL’nizden yeniden yakalandı',
        pl: 'Obraz projektu został ponownie przechwycony z adresu URL aplikacji',
        id: 'Gambar proyek telah ditangkap ulang dari URL aplikasi Anda',
        vi: 'Hình ảnh dự án đã được chụp lại từ URL ứng dụng của bạn',
        uk: 'Зображення проєкту знову знято з URL вашого застосунку',
        'he-IL': 'תמונת הפרויקט צולמה מחדש מכתובת ה-URL של האפליקציה שלכם',
      }),
      data: mapProjectToAPI(updatedProject),
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type RefreshProjectCaptureResult =
  ResponseData<ProjectApplicationCapture>;

/**
 * Called when a user visits the selected project: captures its application
 * again when the stored screenshot and framework are missing or outdated.
 * Open to read-only members, as they choose neither the URL nor the moment.
 */
export const refreshProjectCapture = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'project');
    assertPermission(request.session, 'project:read', {
      targetProjects: [project],
      targetProjectIds: [String(project.id)],
    });

    const projectObject = await projectService.getProjectById(project.id);

    return reply.send(
      formatResponse<ProjectApplicationCapture>({
        data: await refreshVisitedApplication(projectObject),
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type TriggerBuildResult = ResponseData<{
  results: Array<{
    target: string;
    success: boolean;
    message?: string;
  }>;
}>;

export type TriggerWebhookBody = RouteBody<ProjectRoutes['triggerWebhook']>;

export type TriggerWebhookResult = ResponseData<{
  target: string;
  success: boolean;
  message?: string;
}>;

/**
 * Triggers CI builds for a project (Git provider pipelines and webhooks)
 */
export const triggerBuild = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project, organization } = requireSession(
      request,
      'project',
      'organization'
    );
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    // Get full project with all relations
    const fullProject = await projectService.getProjectById(project.id);
    const results = await webhooksService.triggerAll(fullProject);

    const responseData = formatResponse<{
      results: Array<{
        target: string;
        success: boolean;
        message?: string;
      }>;
    }>({
      message: t({
        en: 'Build triggers initiated',
        'en-GB': 'Build triggers initiated',
        fr: 'Déclenchement des builds initié',
        es: 'Inicio de los triggers de build',
        ru: 'Запуск триггеров сборки инициирован',
        ja: 'ビルドトリガーが開始されました',
        ko: '빌드 트리거가 시작되었습니다',
        zh: '构建触发器已启动',
        de: 'Build-Trigger initiiert',
        ar: 'بدء مشغلات البناء',
        it: 'Trigger di build avviati',
        pt: 'Gatilhos de build iniciados',
        hi: 'बिल्ड ट्रिगर शुरू किए गए',
        tr: 'Build tetikleyicileri başlatıldı',
        pl: 'Zainicjowano wyzwalacze budowania',
        id: 'Pemicu build dimulai',
        vi: 'Đã bắt đầu trình kích hoạt bản dựng',
        uk: 'Запуск тригерів збірки ініційовано',
        'he-IL': 'טריגרי הבנייה הופעלו',
      }),
      description: t({
        en: 'CI pipelines and webhooks have been triggered',
        'en-GB': 'CI pipelines and webhooks have been triggered',
        fr: 'Les pipelines CI et webhooks ont été déclenchés',
        es: 'Los pipelines CI y webhooks han sido activados',
        ru: 'CI-конвейеры и вебхуки были запущены',
        ja: 'CIパイプラインとウェブフックがトリガーされました',
        ko: 'CI 파이프라인과 웹후크가 트리거되었습니다',
        zh: 'CI 流水线和 Webhook 已触发',
        de: 'CI-Pipelines und Webhooks wurden ausgelöst',
        ar: 'تم تفعيل أنابيب CI والويب هوك',
        it: 'Le pipeline CI e i webhook sono stati attivati',
        pt: 'Pipelines CI e webhooks foram acionados',
        hi: 'CI पाइपलाइन और वेबहुक ट्रिगर किए गए हैं',
        tr: 'CI hatları ve webhooklar tetiklendi',
        pl: 'Potoki CI i webhooki zostały wyzwolone',
        id: 'Pipa CI dan webhook telah dipicu',
        vi: 'Đường ống CI và webhook đã được kích hoạt',
        uk: 'Конвеєри CI та вебхуки були запущені',
        'he-IL': 'צינורות ה-CI וה-webhooks הופעלו',
      }),
      data: { results },
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Triggers a single webhook by index
 */
export const triggerWebhook = async (
  request: FastifyRequest<{ Body: TriggerWebhookBody }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project, organization } = requireSession(
      request,
      'project',
      'organization'
    );
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    const { webhookIndex } = request.body;

    if (typeof webhookIndex !== 'number' || webhookIndex < 0) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'INVALID_REQUEST_BODY'
      );
    }

    // Get full project with all relations
    const fullProject = await projectService.getProjectById(project.id);
    const result = await webhooksService.triggerSingleWebhook(
      fullProject,
      webhookIndex
    );

    const responseData = formatResponse<{
      target: string;
      success: boolean;
      message?: string;
    }>({
      // A failed call carries no message: clients toast it as a success
      ...(result.success && {
        message: t({
          en: 'Webhook triggered',
          'en-GB': 'Webhook triggered',
          fr: 'Webhook déclenché',
          es: 'Webhook activado',
          ru: 'Вебхук запущен',
          ja: 'ウェブフックがトリガーされました',
          ko: '웹후크가 트리거되었습니다',
          zh: 'Webhook 已触发',
          de: 'Webhook ausgelöst',
          ar: 'تم تفعيل الويب هوك',
          it: 'Webhook attivato',
          pt: 'Webhook acionado',
          hi: 'वेबहुक ट्रिगर किया गया',
          tr: 'Webhook tetiklendi',
          pl: 'Webhook został wyzwolony',
          id: 'Webhook dipicu',
          vi: 'Webhook đã được kích hoạt',
          uk: 'Вебхук запущено',
          'he-IL': 'ה-webhook הופעל',
        }),
        description: t({
          en: `Webhook "${result.target}" has been triggered`,
          'en-GB': `Webhook "${result.target}" has been triggered`,
          fr: `Le webhook "${result.target}" a été déclenché`,
          es: `El webhook "${result.target}" ha sido activado`,
          ru: `Вебхук "${result.target}" был запущен`,
          ja: `ウェブフック "${result.target}" がトリガーされました`,
          ko: `웹후크 "${result.target}"가 트리거되었습니다`,
          zh: `Webhook "${result.target}" 已触发`,
          de: `Webhook "${result.target}" wurde ausgelöst`,
          ar: `تم تفعيل الويب هوك "${result.target}"`,
          it: `Il webhook "${result.target}" è stato attivato`,
          pt: `O webhook "${result.target}" foi acionado`,
          hi: `वेबहुक "${result.target}" ट्रिगर किया गया है`,
          tr: `"${result.target}" webhooku tetiklendi`,
          pl: `Webhook "${result.target}" został wyzwolony`,
          id: `Webhook "${result.target}" telah dipicu`,
          vi: `Webhook "${result.target}" đã được kích hoạt`,
          uk: `Вебхук "${result.target}" запущено`,
          'he-IL': `ה-webhook "${result.target}" הופעל`,
        }),
      }),
      data: result,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetProjectDeletionImpactResult =
  ResponseData<ProjectDeletionImpact>;

/**
 * Counts what the deletion of the project of the session would remove.
 */
export const getProjectDeletionImpact = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'user', 'project');

    assertPermission(request.session, 'project:admin', {
      targetProjectIds: [String(project.id)],
    });

    const data = await getProjectDeletionImpactService(project.id);

    return reply.send(formatResponse<ProjectDeletionImpact>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type DeleteProjectResult = ResponseData<ProjectAPI>;

/**
 * Deletes the project of the session with all its data.
 */
export const deleteProject = async (
  _request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { user, organization, project, session } = _request.session || {};

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (!organization) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  if (String(project.organizationId) !== String(organization.id)) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_IN_ORGANIZATION'
    );
  }

  // CLI sessions (`intlayer login`, MCP) cannot delete from here
  if (typeof session === 'undefined' || session.isCliSession) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'SESSION_NOT_DEFINED'
    );
  }

  try {
    assertPermission(_request.session, 'project:admin', {
      targetProjectIds: [String(project.id)],
    });

    const projectToDelete = await projectService.getProjectById(project.id);

    if (String(projectToDelete.organizationId) !== String(organization.id)) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_NOT_IN_ORGANIZATION'
      );
    }

    const deletedProject = await deleteProjectAndData(project.id);

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project deleted',
        'en-GB': 'Project deleted',
        fr: 'Projet supprimé',
        es: 'Proyecto eliminado',
        ru: 'Проект удален',
        ja: 'プロジェクトが削除されました',
        ko: '프로젝트가 삭제되었습니다',
        zh: '项目已删除',
        de: 'Projekt gelöscht',
        ar: 'تم حذف المشروع',
        it: 'Progetto eliminato',
        pt: 'Projeto excluído',
        hi: 'प्रोजेक्ट हटा दिया गया',
        tr: 'Proje silindi',
        pl: 'Projekt został usunięty',
        id: 'Proyek dihapus',
        vi: 'Dự án đã được xóa',
        uk: 'Проєкт видалено',
        'he-IL': 'הפרויקט נמחק',
      }),
      data: mapProjectToAPI(deletedProject),
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type DeleteProjectByIdAdminParams = { projectId: string };
export type DeleteProjectByIdAdminResult = ResponseData<ProjectAPI>;

/**
 * Admin-only: Deletes any project with all its data.
 */
export const deleteProjectByIdAdmin = async (
  request: FastifyRequest<{ Params: DeleteProjectByIdAdminParams }>,
  reply: FastifyReply
): Promise<void> => {
  const { projectId } = request.params;

  try {
    // Deletes the project of any organization: the policies of the other roles
    // only know the project of the session
    assertAdmin(request.session);

    const project = await projectService.getProjectById(projectId);

    if (!project) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_NOT_DEFINED'
      );
    }

    assertPermission(request.session, 'project:admin', {
      targetProjectIds: [String(project.id)],
    });

    const deletedProject = await deleteProjectAndData(project.id);
    const formattedProject = mapProjectToAPI(deletedProject);
    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project deleted',
        fr: 'Projet supprimé',
        es: 'Proyecto eliminado',
        'en-GB': 'Project deleted',
        de: 'Projekt gelöscht',
        ja: 'プロジェクトが削除されました',
        ko: '프로젝트가 삭제되었습니다',
        zh: '项目已删除',
        it: 'Progetto eliminato',
        pt: 'Projeto excluído',
        hi: 'परियोजना हटा दी गई',
        ar: 'تم حذف المشروع',
        ru: 'Проект удален',
        tr: 'Proje silindi',
        pl: 'Projekt usunięty',
        id: 'Proyek dihapus',
        vi: 'Dự án đã bị xóa',
        uk: 'Проєкт видалено',
        'he-IL': 'הפרויקט נמחק',
      }),
      data: formattedProject,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type SelectProjectParam = { projectId: string | Types.ObjectId };
export type SelectProjectResult = ResponseData<ProjectAPI>;

/**
 * Select a project.
 */
export const selectProject = async (
  request: FastifyRequest<{ Params: SelectProjectParam }>,
  reply: FastifyReply
) => {
  const { projectId } = request.params;
  const { session, user } = request.session || {};

  if (!projectId) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_ID_NOT_FOUND'
    );
  }

  if (typeof session === 'undefined') {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'SESSION_NOT_DEFINED'
    );
  }

  try {
    const project = await projectService.getProjectById(projectId);

    const organization = await getOrganizationById(project.organizationId);

    // Checked in the context being switched to: the roles held in the current
    // organization give no right on the project of another one.
    const targetContext = { user, organization, project };

    if (
      !hasPermission(
        getSessionRoles(targetContext),
        'project:read'
      )({
        ...targetContext,
        targetProjects: [project],
        targetProjectIds: [project.id],
      })
    ) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PERMISSION_DENIED'
      );
    }

    // When selecting a project, reset to its default environment
    const defaultEnvId =
      project.environments?.find((e: any) => e.isDefault)?.id ??
      project.environments?.[0]?.id;

    await setActiveSessionContext({
      sessionId: session.id,
      isCliSession: session.isCliSession,
      userId: user?.id,
      organizationId: String(project.organizationId),
      projectId: String(projectId),
      environmentId: defaultEnvId ? String(defaultEnvId) : null,
    });

    const responseData = formatResponse<ProjectAPI>({
      message: t({
        en: 'Project selected',
        'en-GB': 'Project selected',
        fr: 'Projet sélectionné',
        es: 'Proyecto seleccionado',
        ru: 'Проект выбран',
        ja: 'プロジェクトが選択されました',
        ko: '프로젝트가 선택되었습니다',
        zh: '项目已选择',
        de: 'Projekt ausgewählt',
        ar: 'تم اختيار المشروع',
        it: 'Progetto selezionato',
        pt: 'Projeto selecionado',
        hi: 'प्रोजेक्ट चुना गया',
        tr: 'Proje seçildi',
        pl: 'Projekt został wybrany',
        id: 'Proyek dipilih',
        vi: 'Dự án đã được chọn',
        uk: 'Проєкт вибрано',
        'he-IL': 'הפרויקט נבחר',
      }),
      data: mapProjectToAPI(project),
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type UnselectProjectResult = ResponseData<null>;

/**
 * Unselect a project.
 */
export const unselectProject = async (
  _request: FastifyRequest,
  reply: FastifyReply
) => {
  const { session, user } = _request.session || {};

  if (typeof session === 'undefined' || session.isCliSession) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'SESSION_NOT_DEFINED'
    );
  }

  try {
    await SessionModel.updateOne(
      { _id: session.id },
      { $set: { activeProjectId: null, activeEnvironmentId: null } }
    );

    if (user) {
      await userService.updateUserById(user.id, {
        lastActiveProjectId: null,
      });
    }

    const responseData = formatResponse<null>({
      message: t({
        en: 'Project unselected',
        'en-GB': 'Project unselected',
        fr: 'Projet désélectionné',
        es: 'Proyecto deseleccionado',
        ru: 'Проект снят с выбора',
        ja: 'プロジェクトの選択が解除されました',
        ko: '프로젝트 선택이 해제되었습니다',
        zh: '项目已取消选择',
        de: 'Projekt abgewählt',
        ar: 'تم إلغاء تحديد المشروع',
        it: 'Progetto deselezionato',
        pt: 'Projeto desmarcado',
        hi: 'प्रोजेक्ट अनसेलेक्ट किया गया',
        tr: 'Proje seçimi kaldırıldı',
        pl: 'Wybór projektu został cofnięty',
        id: 'Proyek batal dipilih',
        vi: 'Dự án đã được bỏ chọn',
        uk: 'Вибір проєкту скасовано',
        'he-IL': 'בחירת הפרויקט בוטלה',
      }),
      data: null,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetCIConfigurationResult = ResponseData<ciService.CIStatus>;

/**
 * Get CI configuration status for the current project
 */
export const getCIConfiguration = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project, user } = requireSession(request, 'project', 'user');
    assertPermission(request.session, 'project:read', {
      targetProjects: [project],
    });

    const ciStatus = await ciService.getCIStatus(project, user.id);

    const responseData = formatResponse<ciService.CIStatus>({
      data: ciStatus,
    });

    return reply.send(responseData);
  } catch (error) {
    if ((error as any)?.isAppError) {
      return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
    }
    return ErrorHandler.handleCustomErrorResponse(
      reply,
      'CI_CONFIG_ERROR',
      'CI Configuration Error',
      (error as Error)?.message ?? 'Failed to get CI configuration',
      undefined,
      500
    );
  }
};

export type PushCIConfigurationResult = ResponseData<{ success: boolean }>;

/**
 * Push CI configuration file to the repository
 */
export const pushCIConfiguration = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { user, project, organization } = requireSession(
      request,
      'user',
      'project',
      'organization'
    );
    assertProjectInOrganization({ project, organization });
    assertPermission(request.session, 'project:write', {
      targetProjectIds: [String(project.id)],
    });

    // Links the projects connected before the app was installed
    await linkConnectedRepository(request, project);
    await ciService.installCI(project, user.id);

    const responseData = formatResponse<{ success: boolean }>({
      message: t({
        en: 'CI configuration installed',
        'en-GB': 'CI configuration installed',
        fr: 'Configuration CI installée',
        es: 'Configuración CI instalada',
        ru: 'CI-конфигурация установлена',
        ja: 'CI構成がインストールされました',
        ko: 'CI 설정이 설치되었습니다',
        zh: 'CI 配置已安装',
        de: 'CI-Konfiguration installiert',
        ar: 'تم تثبيت تكوين CI',
        it: 'Configurazione CI installata',
        pt: 'Configuração CI instalada',
        hi: 'CI कॉन्फ़िगरेशन स्थापित किया गया',
        tr: 'CI yapılandırması yüklendi',
        pl: 'Konfiguracja CI została zainstalowana',
        id: 'Konfigurasi CI diinstal',
        vi: 'Đã cài đặt cấu hình CI',
        uk: 'Конфігурацію CI встановлено',
        'he-IL': 'הגדרות ה-CI הותקנו',
      }),
      description: t({
        en: 'The CI workflow file has been added to your repository',
        'en-GB': 'The CI workflow file has been added to your repository',
        fr: 'Le fichier de workflow CI a été ajouté à votre dépôt',
        es: 'El archivo de flujo de trabajo CI se ha agregado a su repositorio',
        ru: 'Файл рабочего процесса CI был добавлен в ваш репозиторий',
        ja: 'CIワークフローファイルがリポジトリに追加されました',
        ko: 'CI 워크플로 파일이 저장소에 추가되었습니다',
        zh: 'CI 工作流文件已添加到您的存储库中',
        de: 'Die CI-Workflow-Datei wurde Ihrem Repository hinzugefügt',
        ar: 'تمت إضافة ملف سير عمل CI إلى مستودعك',
        it: 'Il file del workflow CI è stato aggiunto al tuo repository',
        pt: 'O arquivo de fluxo de trabalho CI foi adicionado ao seu repositório',
        hi: 'CI वर्कफ़्लो फ़ाइल आपके रिपॉजिटरी में जोड़ दी गई है',
        tr: 'CI iş akışı dosyası deponuza eklendi',
        pl: 'Plik przepływu pracy CI został dodany do Twojego repozytorium',
        id: 'File alur kerja CI telah ditambahkan ke repositori Anda',
        vi: 'Tệp quy trình làm việc CI đã được thêm vào kho lưu trữ của bạn',
        uk: 'Файл робочого процесу CI додано до вашого репозиторію',
        'he-IL': 'קובץ ה-workflow של ה-CI נוסף למאגר שלכם',
      }),
      data: { success: true },
    });

    return reply.send(responseData);
  } catch (error) {
    if ((error as any)?.isAppError) {
      return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
    }
    return ErrorHandler.handleCustomErrorResponse(
      reply,
      'CI_INSTALL_ERROR',
      'CI Installation Error',
      (error as Error)?.message ?? 'Failed to install CI configuration',
      undefined,
      500
    );
  }
};
