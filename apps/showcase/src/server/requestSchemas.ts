import { z } from 'zod/mini';

/** Hosts of code forges: their URLs belong in the repository field. */
const REPOSITORY_HOST_PATTERN =
  /github\.com|gitlab\.com|bitbucket\.org|codeberg\.org|gitee\.com/;

/** Adds `https://` to a URL typed without a scheme. */
const withHttps = (value: string): string =>
  /^https?:\/\//.test(value) ? value : `https://${value}`;

const websiteUrlSchema = z.url({ protocol: /^https?$/ }).check(
  z.refine((value) => !REPOSITORY_HOST_PATTERN.test(value), {
    message: 'Repository URLs should be placed in the GitHub URL field',
  })
);

/** Optional repository URL: empty means none (`null`). */
const repositoryUrlSchema = z.pipe(
  z.optional(z.string()),
  z.transform((value) => (value?.trim() ? withHttps(value.trim()) : null))
);

/** Up to three use cases. */
const useCasesSchema = z.optional(z.array(z.string()).check(z.maxLength(3)));

export const submitProjectSchema = z.object({
  name: z.string().check(z.minLength(1), z.maxLength(255)),
  url: websiteUrlSchema,
  githubUrl: repositoryUrlSchema,
  useCases: useCasesSchema,
});

export const updateProjectSchema = z.object({
  name: z.optional(z.string().check(z.minLength(1), z.maxLength(255))),
  url: z.optional(websiteUrlSchema),
  /** Absent keeps the repository, empty removes it. */
  githubUrl: z.optional(repositoryUrlSchema),
  tagline: z.optional(z.string().check(z.minLength(1), z.maxLength(500))),
  useCases: useCasesSchema,
});

export const voteSchema = z.object({
  direction: z.enum(['up', 'down']),
});

/**
 * Parses a JSON body against a schema.
 *
 * @returns The parsed body, or the first issue's message.
 */
export const parseJsonBody = async <Schema extends z.ZodMiniType>(
  request: Request,
  schema: Schema
): Promise<
  | { success: true; data: z.output<Schema> }
  | { success: false; message: string }
> => {
  const body: unknown = await request.json().catch(() => undefined);
  const result = schema.safeParse(body);

  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join('.');

    return {
      success: false,
      message: `${path ? `${path}: ` : ''}${issue?.message ?? 'Invalid request body'}`,
    };
  }

  return { success: true, data: result.data };
};
