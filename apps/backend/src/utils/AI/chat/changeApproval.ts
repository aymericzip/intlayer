import { type Tool, tool } from '@intlayer/ai';
import type {
  ChangeApproval,
  ChangePreview,
} from '@intlayer/backend-contract/ai';
import { z } from 'zod/mini';
import type { Session } from '@/types/session.types';
import { shapeToJsonSchema } from './mcpInProcessTools';
import { runTool } from './toolHelpers';

/** A change whose permissions and target are checked, not written yet. */
export type PreparedChange =
  | {
      preview: ChangePreview;
      /** Writes the change and returns what the model reads. */
      apply: () => Promise<unknown>;
    }
  /** The change makes no sense: the model is told why, the user is not asked. */
  | { error: string };

/** Builds a chat tool that writes: the user approves each of its calls. */
export type CreateChangeTool = <Shape extends Record<string, z.ZodMiniType>>(
  name: string,
  description: string,
  shape: Shape,
  prepare: (
    input: z.output<z.ZodMiniObject<Shape>>
  ) => Promise<PreparedChange> | PreparedChange
) => Tool<any, any>;

type ChangeToolsOptions = {
  session: Session;
  /** The user approved the call: apply it instead of asking. */
  isApproved?: boolean;
  onApprovalRequest?: (approval: ChangeApproval) => void;
};

const summaryShape = {
  summary: z.optional(z.string()).check(
    z.meta({
      description:
        'One or two Markdown sentences, in the language of the user, telling what changes. Shown above the preview the user approves.',
    })
  ),
};

/**
 * Where a change applies. An approval is refused once the user has moved to
 * another project or environment.
 *
 * @param session - Session of the chat.
 */
export const getApprovalScope = ({
  organization,
  project,
  session,
}: Session): string =>
  [organization?.id, project?.id, session?.activeEnvironmentId]
    .map((id) => String(id ?? ''))
    .join(':');

/**
 * Creates the builder of the tools that write. The model can only prepare a
 * change: it is checked, previewed to the user, and written when the dashboard
 * sends the approval back.
 *
 * @param options - Session, and how to reach the user.
 */
export const createChangeToolBuilder = ({
  session,
  isApproved = false,
  onApprovalRequest,
}: ChangeToolsOptions): CreateChangeTool => {
  let hasPendingChange = false;

  return (name, description, shape, prepare) =>
    tool({
      description: `${description} The user reviews and approves the change before it is applied.`,
      inputSchema: shapeToJsonSchema({ ...shape, ...summaryShape }),
      execute: async (params: Record<string, unknown>): Promise<string> =>
        runTool(async () => {
          if (hasPendingChange) {
            return {
              status: 'not_submitted',
              message:
                'Another change is waiting for the approval of the user. Submit this one after it.',
            };
          }

          const { summary, ...input } = params;
          const change = await prepare(z.object(shape).parse(input));

          if ('error' in change) return change;

          const { preview, apply } = change;

          if (isApproved) return apply();

          hasPendingChange = true;
          onApprovalRequest?.({
            tool: name,
            input,
            scope: getApprovalScope(session),
            ...(typeof summary === 'string' && { summary }),
            ...preview,
          });

          return {
            status: 'awaiting_approval',
            message:
              'Nothing is written yet: the dashboard shows the change to the user. Stop here and wait.',
          };
        }),
    });
};
