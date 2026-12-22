import { installSkills, PLATFORMS, SKILLS } from '@intlayer/engine/cli';
import { z } from 'zod/mini';
import type { McpServer } from './docs';

export const loadInstallSkillsTool = (server: McpServer): void => {
  server.registerTool(
    'intlayer-install-skills',
    {
      title: 'Install Intlayer Skills',
      description:
        'Install Intlayer documentation and skills to the project to assist AI agents. Ask the user for the platform (Cursor, VSCode, OpenCode, Claude, etc.) and which skills they want to install before calling this tool.',
      inputSchema: {
        platform: z.enum(PLATFORMS).register(z.globalRegistry, {
          description: 'The platform to install skills for',
        }),
        skills: z.array(z.enum(SKILLS)).register(z.globalRegistry, {
          description: 'List of skills to install',
        }),
        projectRoot: z.optional(z.string()).register(z.globalRegistry, {
          description:
            'Root directory of the project. Defaults to current directory.',
        }),
      },
    },

    async ({ platform, skills, projectRoot }) => {
      try {
        const root = projectRoot || process.cwd();
        const message = await installSkills(root, platform, skills);

        return {
          content: [
            {
              type: 'text',
              text: message,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to install skills: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
};
