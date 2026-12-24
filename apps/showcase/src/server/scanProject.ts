import type {
  ScanDetails,
  ScanStep,
  ShowcaseProject,
} from '#/utils/projectActions/types';
import { auditWebsite } from './backend';
import {
  deleteProject,
  type ProjectUpdate,
  toShowcaseProject,
  updateProject,
} from './projects';
import { scanRepository } from './repository';
import { deleteScreenshot, saveScreenshot } from './screenshots';
import type { ProjectDocument, SessionUser } from './types';

/** Checks not kept with the project: the bundle analysis is large. */
const UNSTORED_RESULT_PREFIXES = ['url_unusedBundleContent'];

/** Technologies listed as the project's stack. */
const STACK_CATEGORIES = new Set(['framework', 'i18n-library']);

/** One server-sent event of the scan stream. */
type ScanEvent =
  | { step: Exclude<ScanStep, 'SUCCESS' | 'ERROR'> }
  | { step: 'SUCCESS'; project: ShowcaseProject }
  | { step: 'ERROR'; message: string };

/**
 * Scans a project and streams its progress as server-sent events, in the
 * steps the submit and rescan screens show.
 *
 * The backend's i18n scanner audits the website and takes the screenshot;
 * the repository is read from GitHub here. A submission whose first scan fails is removed;
 * an already listed project is left as it was.
 *
 * When the visitor leaves, a submission is still scanned to be listed, while a
 * rescan is stopped.
 *
 * @param request - The visitor's request, whose session the backend scan uses.
 * @param project - The project, already checked to belong to `user`.
 * @param user - The signed-in owner.
 */
export const streamProjectScan = (
  request: Request,
  project: ProjectDocument,
  user: SessionUser
): Response => {
  const encoder = new TextEncoder();
  const auditController = new AbortController();
  /** Set when the visitor leaves: nobody to tell anymore. */
  let isClosed = false;

  const stream = new ReadableStream<Uint8Array>({
    start: async (controller) => {
      const send = (event: ScanEvent) => {
        if (isClosed) return;

        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
        );
      };

      const fail = async (message: string) => {
        if (project.status === 'pending_scan') {
          await Promise.allSettled([
            deleteProject(project._id),
            deleteScreenshot(project._id),
          ]);
        }
        send({ step: 'ERROR', message });
      };

      try {
        send({ step: 'SCANNING_START' });

        const [audit, repository] = await Promise.all([
          auditWebsite(request, project.websiteUrl, auditController.signal),
          project.githubUrl
            ? scanRepository(project.githubUrl)
            : Promise.resolve(null),
        ]);

        const intlayer = audit.technologies.find(
          (technology) => technology.id === 'intlayer'
        );

        // Same detection as the scanner: Intlayer must run on the site itself
        if (!intlayer) {
          await fail('Intlayer not detected on this website');
          return;
        }
        send({ step: 'SCANNING_SUCCESS' });

        // The repository was read along with the website
        send({ step: 'VERIFY_GITHUB_START' });
        const isOpenSource = Boolean(repository?.isValid);
        const packageDetails = repository?.isValid
          ? repository.packageDetails
          : intlayer.version
            ? { intlayer: intlayer.version }
            : {};
        send({ step: 'VERIFY_GITHUB_SUCCESS' });

        send({ step: 'SCREENSHOT_START' });
        const imageUrl = audit.screenshot
          ? await saveScreenshot(project._id, audit.screenshot)
          : project.imageUrl;
        send({ step: 'SCREENSHOT_SUCCESS' });

        const results = Object.fromEntries(
          Object.entries(audit.results).filter(
            ([type]) =>
              !UNSTORED_RESULT_PREFIXES.some((prefix) =>
                type.startsWith(prefix)
              )
          )
        ) as ScanDetails['results'];

        const update: ProjectUpdate = {
          intlayerVersion: packageDetails.intlayer ?? intlayer.version,
          libsUsed: [
            ...new Set([
              ...audit.technologies
                .filter(({ category }) => STACK_CATEGORIES.has(category))
                .map(({ name }) => name),
              ...Object.keys(packageDetails),
            ]),
          ],
          packageDetails,
          scanDetails: { score: audit.score, results },
          imageUrl,
          isOpenSource,
          status: 'active',
          lastScanDate: new Date(),
          // The page's description fills an empty tagline
          ...(!project.description && audit.description
            ? { description: audit.description }
            : {}),
        };

        const updated = await updateProject(project._id, update);

        if (!updated) {
          await fail('Project not found');
          return;
        }

        send({ step: 'SUCCESS', project: toShowcaseProject(updated, user.id) });
      } catch (error) {
        await fail(
          error instanceof Error ? error.message : 'Scan failed unexpectedly'
        );
      } finally {
        if (!isClosed) controller.close();
      }
    },
    cancel: () => {
      isClosed = true;
      if (project.status !== 'pending_scan') auditController.abort();
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream',
      'cache-control': 'no-store',
      connection: 'keep-alive',
    },
  });
};
