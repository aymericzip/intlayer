import { AiProviders } from '@intlayer/types/config';
import type { ContentFormat } from '@intlayer/types/contentRule';
import { FLAG_KEY_MAX_LENGTH, FLAG_KEY_PATTERN } from '@intlayer/types/flag';
import { z } from 'zod/mini';
import englishLocale from 'zod/v4/locales/en.js';
import { getApplicationURLs } from '../utils/applicationDomain';
import {
  getMovedEditorKeyMessage,
  getReplacedKeyMessage,
  isMovedEditorKey,
  type ReplacedKeySection,
} from './movedConfigurationKeys';

export const internationalizationSchema = z.object({
  locales: z.array(z.string()).check(z.minLength(1)),
  requiredLocales: z.optional(z.array(z.string())),
  strictMode: z.optional(z.enum(['strict', 'inclusive', 'loose'])),
  defaultLocale: z.optional(z.string()),
});

/**
 * Cross-realm-safe `Date` check.
 *
 * Configuration files are executed inside a `node:vm` sandbox, so a `Date`
 * created there is an instance of the sandbox realm's `Date`, not the host
 * realm's. `instanceof Date` (used by `z.date()`) therefore returns `false`
 * for those values, which would reject a perfectly valid `Date`.
 */
const isDateLike = (value: unknown): value is Date =>
  value instanceof Date ||
  Object.prototype.toString.call(value) === '[object Date]';

/**
 * Cookie expiry: a number of days, an absolute `Date`, or an ISO date string
 * (the form a `Date` takes once the configuration is serialized).
 */
const cookieExpiresSchema = z.union([
  z.custom<Date>(isDateLike, { message: 'Expected a Date' }),
  z.number(),
  z.string().check(
    z.refine((value) => !Number.isNaN(Date.parse(value)), {
      message: 'Expected a valid date string',
    })
  ),
]);

export const cookiesAttributesSchema = z.object({
  type: z.literal('cookie'),
  name: z.optional(z.string()),
  domain: z.optional(z.string()),
  path: z.optional(z.string()),
  secure: z.optional(z.boolean()),
  httpOnly: z.optional(z.boolean()),
  sameSite: z.optional(z.enum(['strict', 'lax', 'none'])),
  expires: z.optional(cookieExpiresSchema),
  maxAge: z.optional(z.number()),
});

export const storageAttributesSchema = z.object({
  type: z.enum(['localStorage', 'sessionStorage', 'header']),
  name: z.optional(z.string()),
});

export const storageSchema = z.union([
  z.literal(false),
  z.enum(['cookie', 'localStorage', 'sessionStorage', 'header']),
  cookiesAttributesSchema,
  storageAttributesSchema,
  z.array(
    z.union([
      z.enum(['cookie', 'localStorage', 'sessionStorage', 'header']),
      cookiesAttributesSchema,
      storageAttributesSchema,
    ])
  ),
]);

export const rewriteRuleSchema = z.object({
  canonical: z.string(),
  localized: z.record(z.string(), z.string()),
});

export const rewriteRulesSchema = z.object({
  rules: z.array(rewriteRuleSchema),
});

export const rewriteObjectSchema = z.object({
  url: rewriteRulesSchema,
  nextjs: z.optional(rewriteRulesSchema),
  vite: z.optional(rewriteRulesSchema),
});

export const routingSchema = z.object({
  rewrite: z.optional(
    z.union([
      z.record(z.string(), z.record(z.string(), z.string())),
      rewriteObjectSchema,
    ])
  ),
  mode: z.optional(
    z.enum(['prefix-no-default', 'prefix-all', 'no-prefix', 'search-params'])
  ),
  enableProxy: z.optional(z.boolean()),
  storage: z.optional(storageSchema),
  basePath: z.optional(z.string()),
  domains: z.optional(z.record(z.string(), z.string())),
});

/** Receives the issues of a `superRefine` check. */
type IssueContext = Parameters<Parameters<typeof z.superRefine>[0]>[1];

/**
 * Reports the v9 options of a section with what replaces them in v10.
 *
 * @param section - Section the value belongs to.
 * @param value - Value of the section.
 * @param context - Receives one issue per replaced option.
 */
const checkReplacedKeys = (
  section: ReplacedKeySection,
  value: Record<string, unknown>,
  context: IssueContext
): void => {
  for (const key of Object.keys(value)) {
    const message = getReplacedKeyMessage(section, key);

    if (message) {
      context.addIssue({
        code: 'custom',
        input: value[key],
        message,
        path: [key],
      });
    }
  }
};

/** Message formats of a content rule, see `ContentFormat`. */
const CONTENT_FORMATS = [
  'intlayer',
  'icu',
  'po',
  'i18next',
  'vue-i18n',
  'next-intl',
  'react-intl',
  'lingui',
] as const satisfies readonly ContentFormat[];

/** Formats naming a syntax only: they have no default path. */
const FORMATS_WITHOUT_PATH: readonly unknown[] = [
  'icu',
  'po',
] satisfies ContentFormat[];

const functionSchema = z.custom<(variables: never) => unknown>(
  (value) => typeof value === 'function',
  { message: 'Expected a function' }
);

const contentPathSchema = z.union([
  z.string().check(z.minLength(1)),
  functionSchema,
]);

/** File source (`list`, `read` and `write`), see `ContentAdapter`. */
const contentAdapterSchema = z.looseObject({
  list: functionSchema,
  read: functionSchema,
  write: functionSchema,
});

const contentRuleShape = {
  code: z.optional(z.union([z.string(), z.array(z.string()), functionSchema])),
  content: z.optional(z.union([contentPathSchema, contentAdapterSchema])),
  fill: z.optional(
    z.union([
      z.boolean(),
      contentPathSchema,
      z.record(z.string(), z.union([z.boolean(), contentPathSchema])),
    ])
  ),
  key: z.optional(contentPathSchema),
  format: z.optional(z.enum(CONTENT_FORMATS)),
  locale: z.optional(z.string()),
  readOnly: z.optional(z.boolean()),
  priority: z.optional(z.number()),
  name: z.optional(z.string()),
  splitKeys: z.optional(z.union([z.boolean(), z.literal('key-prefix')])),
  exclude: z.optional(z.array(z.string())),
};

/**
 * Loose so that v9 options and unknown fields reach the check below, which
 * tells what replaces them or which fields exist.
 */
export const contentRuleSchema = z.looseObject(contentRuleShape).check(
  z.superRefine((rule, context) => {
    checkReplacedKeys('content', rule, context);

    const codePatterns =
      typeof rule.code === 'string' ? [rule.code] : (rule.code ?? []);

    if (
      Array.isArray(codePatterns) &&
      codePatterns.some(
        (pattern) => typeof pattern === 'string' && pattern.startsWith('!')
      )
    ) {
      context.addIssue({
        code: 'custom',
        input: rule.code,
        message:
          'A `code` pattern cannot start with `!`: list the paths to leave out in the `exclude` of the rule.',
        path: ['code'],
      });
    }

    for (const key of Object.keys(rule)) {
      if (Object.hasOwn(contentRuleShape, key)) continue;
      if (getReplacedKeyMessage('content', key)) continue;

      context.addIssue({
        code: 'custom',
        input: rule[key],
        message: `Unknown field. The fields of a content rule are ${Object.keys(
          contentRuleShape
        )
          .map((field) => `\`${field}\``)
          .join(', ')}.`,
        path: [key],
      });
    }

    if (rule.content === undefined) {
      if (FORMATS_WITHOUT_PATH.includes(rule.format)) {
        context.addIssue({
          code: 'custom',
          input: rule,
          message: `The format \`${rule.format}\` has no default path: set the \`content\` of this rule.`,
          path: ['content'],
        });
      }
      return;
    }

    const isGlobDestination =
      rule.code !== undefined &&
      typeof rule.content === 'string' &&
      rule.content.includes('*');

    if (isGlobDestination) {
      context.addIssue({
        code: 'custom',
        input: rule.content,
        message:
          'A glob cannot be a destination: extracted content is written to this path. Use variables, such as `./{{fileName}}.content.ts`.',
        path: ['content'],
      });
    }
  })
);

/**
 * One rule, or a list of rules. Wrapped rather than a union, whose issues
 * would only say that nothing matched.
 */
export const contentSchema = z.pipe(
  z.transform((content: unknown) =>
    Array.isArray(content) ? content : [content]
  ),
  z.array(contentRuleSchema)
);

/** `http://localhost:4000` or `https://example.com/`: no path, query or hash. */
const isOriginURL = (value: string): boolean => {
  if (!/^[a-z][a-z\d+.-]*:\/\/[^/?#]+\/?$/i.test(value)) return false;

  try {
    return Boolean(new URL(value).host);
  } catch {
    return false;
  }
};

/** URL field accepting an empty string, which falls back to the default. */
const optionalURLSchema = z.optional(z.union([z.url(), z.literal('')]));

/** Network port field. */
const optionalPortSchema = z.optional(
  z.int().check(z.positive(), z.maximum(65535))
);

export const authSchema = z
  .object({
    clientId: z.optional(z.string()),
    clientSecret: z.optional(z.string()),
    applicationURL: z.union([optionalURLSchema, z.array(optionalURLSchema)]),
    backendURL: optionalURLSchema,
  })
  .check(
    z.superRefine(({ clientId, applicationURL }, context) => {
      if (!clientId || getApplicationURLs({ applicationURL }).length > 0) {
        return;
      }

      context.addIssue({
        code: 'custom',
        input: applicationURL,
        message:
          'Required with `auth.clientId`: analytics, Live Content and Intlayer Database only answer the pages of its domains',
        path: ['applicationURL'],
      });
    })
  );

/**
 * Loose so that the v9 keys moved out of `editor` reach the check below and
 * are reported with their new path, instead of being silently dropped.
 */
export const editorSchema = z
  .looseObject({
    enabled: z.optional(z.boolean()),
    url: optionalURLSchema,
    port: optionalPortSchema,
  })
  .check(
    z.superRefine((editor, context) => {
      for (const key of Object.keys(editor)) {
        if (!isMovedEditorKey(key)) continue;

        context.addIssue({
          code: 'custom',
          input: editor[key],
          message: getMovedEditorKeyMessage(key),
          path: [key],
        });
      }
    })
  );

export const studioSchema = z.object({
  enabled: z.optional(z.boolean()),
  url: optionalURLSchema,
  /** @deprecated Read when `auth.backendURL` is not set. */
  backendURL: optionalURLSchema,
  dictionaryPriorityStrategy: z.optional(
    z.enum(['local_first', 'distant_first'])
  ),
});

export const liveContentSchema = z.object({
  enabled: z.optional(z.boolean()),
  // An origin only: the live routes are always under `/_intlayer`
  url: z.optional(
    z.union([
      z.string().check(
        z.refine(isOriginURL, {
          message:
            'Expected an origin without path, such as http://localhost:4000',
        })
      ),
      z.literal(''),
    ])
  ),
  port: optionalPortSchema,
});

/** Trusted issuer of end-user tokens. */
const jwtIssuerSchema = z.object({
  jwksURL: z.url(),
  issuer: z.string().check(z.minLength(1)),
  audience: z.string().check(z.minLength(1)),
});

const analyticsAuthSchema = z.object({
  jwt: z.optional(z.union([jwtIssuerSchema, z.array(jwtIssuerSchema)])),
});

export const analyticsSchema = z.object({
  enabled: z.optional(z.boolean()),
  flushInterval: z.optional(z.int().check(z.positive())),
  sampleRate: z.optional(z.number().check(z.minimum(0), z.maximum(1))),
  deviceSignature: z.optional(z.boolean()),
  crossDomain: z.optional(z.boolean()),
  auth: z.optional(analyticsAuthSchema),
});

export const logSchema = z.object({
  mode: z.optional(z.enum(['default', 'verbose', 'disabled'])),
  prefix: z.optional(z.string()),
  error: z.optional(z.function()),
  log: z.optional(z.function()),
  info: z.optional(z.function()),
  warn: z.optional(z.function()),
});

export const glossaryTermSchema = z.object({
  term: z.string().check(z.trim(), z.minLength(1)),
  translate: z.optional(z.boolean()),
  translations: z.optional(z.record(z.string(), z.string())),
  description: z.optional(z.string()),
});

export const aiSchema = z.object({
  provider: z.optional(z.enum(AiProviders)),
  apiKey: z.optional(z.string()),
  model: z.optional(z.string()),
  temperature: z.optional(z.number().check(z.minimum(0), z.maximum(2))),
  applicationContext: z.optional(z.string()),
  glossary: z.optional(z.array(glossaryTermSchema)),
  baseURL: z.optional(z.url()),
  dataSerialization: z.optional(z.enum(['json', 'toon'])),
});

/**
 * Loose so that the v9 options reach the check below, which tells what
 * replaces them.
 */
export const systemSchema = z
  .looseObject({
    baseDir: z.optional(z.string()),
    dir: z.optional(z.string()),
    outputFormat: z.optional(z.array(z.enum(['cjs', 'esm']))),
  })
  .check(
    z.superRefine((system, context) =>
      checkReplacedKeys('system', system, context)
    )
  );

/** Loose so that the options moved to `system` are reported, not dropped. */
export const buildSchema = z
  .looseObject({
    mode: z.optional(z.enum(['auto', 'manual'])),
    optimize: z.optional(z.boolean()),
    traversePattern: z.optional(z.array(z.string())),
    cache: z.optional(z.boolean()),
    require: z.optional(z.unknown()),
    checkTypes: z.optional(z.boolean()),
    watch: z.optional(z.boolean()),
    formatCommand: z.optional(z.string()),
  })
  .check(
    z.superRefine((build, context) =>
      checkReplacedKeys('build', build, context)
    )
  );

export const compilerSchema = z
  .looseObject({
    enabled: z.optional(z.union([z.boolean(), z.literal('build-only')])),
    saveComponents: z.optional(z.boolean()),
    extractAttributes: z.optional(z.array(z.string())),
    extractComponentProps: z.optional(z.boolean()),
    cache: z.optional(z.boolean()),
  })
  .check(
    z.superRefine((compiler, context) =>
      checkReplacedKeys('compiler', compiler, context)
    )
  );

export const dictionarySchema = z
  .looseObject({
    contentAutoTransformation: z.optional(
      z.union([
        z.boolean(),
        z.object({
          markdown: z.optional(z.boolean()),
          html: z.optional(z.boolean()),
          insertion: z.optional(z.boolean()),
        }),
      ])
    ),
    fillJournal: z.optional(z.union([z.string(), z.literal(false)])),
    location: z.optional(z.string()),
    locale: z.optional(z.string()),
    title: z.optional(z.string()),
  })
  .check(
    z.superRefine((dictionary, context) =>
      checkReplacedKeys('dictionary', dictionary, context)
    )
  );

/** Key of a feature flag (`flags.<key>`). */
const flagKeySchema = z.string().check(
  z.maxLength(FLAG_KEY_MAX_LENGTH),
  z.regex(FLAG_KEY_PATTERN, {
    message:
      'A flag key starts with a letter or a digit, followed by letters, digits, ".", "_" or "-"',
  })
);

const flagAudienceSchema = z.object({
  locales: z.optional(z.array(z.string())),
  countries: z.optional(z.array(z.string())),
  urlPatterns: z.optional(z.array(z.string())),
  devices: z.optional(z.array(z.enum(['mobile', 'tablet', 'desktop']))),
});

/** Share of visitors, from 0 to 100. */
const percentageSchema = z.number().check(z.minimum(0), z.maximum(100));

/**
 * Rules of a flag whose values match `valueSchema`.
 *
 * @param valueSchema - Schema of one value of the flag.
 */
const createFlagRulesSchema = <ValueSchema extends z.ZodMiniType>(
  valueSchema: ValueSchema
) =>
  z.array(
    z.discriminatedUnion('kind', [
      z.object({
        kind: z.literal('target'),
        when: flagAudienceSchema,
        value: valueSchema,
      }),
      z.object({
        kind: z.literal('rollout'),
        id: z.optional(z.string().check(z.minLength(1))),
        percentage: percentageSchema,
        value: valueSchema,
        when: z.optional(flagAudienceSchema),
      }),
      z.object({
        kind: z.literal('experiment'),
        experiment: z.optional(z.string().check(z.minLength(1))),
        arms: z
          .array(
            z.object({
              value: valueSchema,
              weight: z.optional(z.number().check(z.positive())),
            })
          )
          .check(z.minLength(2)),
        allocation: z.optional(percentageSchema),
        when: z.optional(flagAudienceSchema),
      }),
    ])
  );

const booleanFlagSchema = z.object({
  type: z.literal('boolean'),
  default: z.optional(z.boolean()),
  description: z.optional(z.string()),
});

const stringFlagSchema = z
  .object({
    type: z.literal('string'),
    values: z.array(z.string()).check(
      z.minLength(1),
      z.refine((values) => new Set(values).size === values.length, {
        message: 'The values of a flag must be unique',
      })
    ),
    default: z.optional(z.string()),
    description: z.optional(z.string()),
  })
  .check(
    z.refine(
      (declaration) =>
        declaration.default === undefined ||
        declaration.values.includes(declaration.default),
      {
        message: 'The default value must be one of `values`',
        path: ['default'],
      }
    )
  );

/** Feature flag declarations (`flags`). */
export const flagsSchema = z.record(
  flagKeySchema,
  z.discriminatedUnion('type', [booleanFlagSchema, stringFlagSchema])
);

/** Rules of an experiment: their values are checked against the flag. */
const experimentRulesSchema = createFlagRulesSchema(
  z.union([z.boolean(), z.string()])
);

/**
 * Values a list of rules serves.
 *
 * @param rules - Rules of an experiment.
 */
const getRuleValues = (
  rules: z.output<typeof experimentRulesSchema> | undefined
): (boolean | string)[] =>
  (rules ?? []).flatMap((rule) =>
    rule.kind === 'experiment'
      ? rule.arms.map((arm) => arm.value)
      : [rule.value]
  );

/** Experiment declarations (`experiments`). */
export const experimentsSchema = z
  .record(
    flagKeySchema,
    z.object({
      flag: flagKeySchema,
      dictionaries: z.optional(z.array(z.string())),
      database: z.optional(z.array(z.string())),
      rules: z.optional(experimentRulesSchema),
      description: z.optional(z.string()),
    })
  )
  .check(
    z.superRefine((experiments, context) => {
      // A dictionary or a table follows one flag only
      for (const field of ['dictionaries', 'database'] as const) {
        const flagByName = new Map<string, string>();

        for (const [experimentKey, experiment] of Object.entries(experiments)) {
          for (const name of experiment[field] ?? []) {
            const boundFlag = flagByName.get(name);

            if (boundFlag !== undefined && boundFlag !== experiment.flag) {
              context.addIssue({
                code: 'custom',
                input: experiment,
                message: `"${name}" already follows the flag "${boundFlag}": it can follow one flag only`,
                path: [experimentKey, field],
              });
            }
            flagByName.set(name, experiment.flag);
          }
        }
      }
    })
  );

/**
 * Checks each experiment against the flag it serves: the flag exists, every
 * rule serves one of its values, and a string flag driving content declares
 * `'default'`.
 *
 * @param configuration - The `flags` and `experiments` of the configuration.
 * @param context - Receives one issue per mismatch.
 */
const checkExperimentsAgainstFlags = (
  configuration: {
    flags?: z.output<typeof flagsSchema>;
    experiments?: z.output<typeof experimentsSchema>;
  },
  context: IssueContext
): void => {
  for (const [experimentKey, experiment] of Object.entries(
    configuration.experiments ?? {}
  )) {
    const flag = configuration.flags?.[experiment.flag];
    const addIssue = (message: string, field: string) =>
      context.addIssue({
        code: 'custom',
        input: experiment,
        message,
        path: ['experiments', experimentKey, field],
      });

    if (!flag) {
      addIssue(
        `The flag "${experiment.flag}" is not declared in \`flags\``,
        'flag'
      );
      continue;
    }

    const isValidValue = (value: boolean | string) =>
      flag.type === 'boolean'
        ? typeof value === 'boolean'
        : typeof value === 'string' && flag.values.includes(value);

    if (!getRuleValues(experiment.rules).every(isValidValue)) {
      addIssue(
        `Every value of a rule must be a value of the flag "${experiment.flag}"`,
        'rules'
      );
    }

    const drivesContent =
      Boolean(experiment.dictionaries?.length) ||
      Boolean(experiment.database?.length);

    if (
      drivesContent &&
      flag.type === 'string' &&
      !flag.values.includes('default')
    ) {
      addIssue(
        `The flag "${experiment.flag}" drives content: list \`default\` in its \`values\`, the value serving the default entry`,
        'flag'
      );
    }
  }
};

const databaseTableIndexSchema = z.union([
  z.array(z.string()),
  z.object({
    fields: z.array(z.string()),
    unique: z.optional(z.boolean()),
  }),
]);

export const databaseSchema = z.object({
  tables: z.optional(
    z.record(
      z.string(),
      z.object({
        indexes: z.optional(z.array(databaseTableIndexSchema)),
        autoFill: z.optional(
          z.union([
            z.boolean(),
            z.object({
              locales: z.optional(z.array(z.string())),
              mode: z.optional(z.enum(['complete', 'review'])),
              overwriteManual: z.optional(z.boolean()),
            }),
          ])
        ),
        publicRead: z.optional(
          z.union([
            z.boolean(),
            z.object({
              where: z.optional(z.record(z.string(), z.unknown())),
              fields: z.optional(z.array(z.string())),
            }),
          ])
        ),
        owner: z.optional(
          z.object({
            field: z.string().check(z.minLength(1)),
            allow: z
              .array(z.enum(['read', 'insert', 'update', 'delete']))
              .check(z.minLength(1)),
            writableFields: z.optional(z.array(z.string())),
          })
        ),
        relations: z.optional(
          z.record(
            z.string(),
            z.object({
              table: z.optional(z.string()),
              field: z.string(),
            })
          )
        ),
        variants: z.optional(
          z.union([
            z.boolean(),
            z.object({
              names: z.optional(z.array(z.string())),
              objects: z.optional(z.boolean()),
            }),
          ])
        ),
        tags: z.optional(z.array(z.string().check(z.minLength(1)))),
      })
    )
  ),
  auth: z.optional(
    z.object({
      jwt: z.union([jwtIssuerSchema, z.array(jwtIssuerSchema)]),
    })
  ),
  migrationsDir: z.optional(z.string()),
  functions: z.optional(
    z.union([
      z.string().check(z.minLength(1)),
      z.array(z.string().check(z.minLength(1))),
    ])
  ),
  exposeFunctions: z.optional(z.boolean()),
});

export const intlayerConfigSchema = z
  .object({
    preset: z.optional(z.union([z.string(), z.array(z.string())])),
    internationalization: z.optional(internationalizationSchema),
    routing: z.optional(routingSchema),
    content: z.optional(contentSchema),
    system: z.optional(systemSchema),
    auth: z.optional(authSchema),
    editor: z.optional(editorSchema),
    studio: z.optional(studioSchema),
    cms: z.optional(
      z.never({
        error:
          'Renamed to `studio` in v10. Run `npx intlayer upgrade` to update the configuration file.',
      })
    ),
    liveContent: z.optional(liveContentSchema),
    liveSync: z.optional(
      z.never({
        error:
          'Renamed to `liveContent` in v10. Run `npx intlayer upgrade` to update the configuration file.',
      })
    ),
    analytics: z.optional(analyticsSchema),
    log: z.optional(logSchema),
    ai: z.optional(aiSchema),
    build: z.optional(buildSchema),
    compiler: z.optional(compilerSchema),
    dictionary: z.optional(dictionarySchema),
    plugins: z.optional(z.array(z.unknown())),
    schemas: z.optional(z.record(z.string(), z.unknown())),
    database: z.optional(databaseSchema),
    flags: z.optional(flagsSchema),
    experiments: z.optional(experimentsSchema),
    metadata: z.optional(
      z.object({
        name: z.optional(z.string()),
        version: z.optional(z.string()),
        doc: z.optional(z.string()),
      })
    ),
  })
  .check(z.superRefine(checkExperimentsAgainstFlags));

/**
 * Parse context restoring English issue messages: `zod/mini` ships no default
 * locale, so without it every issue reads "Invalid input".
 * Imported directly: `z.locales` is a barrel that bundles every locale.
 */
export const intlayerConfigSchemaParseContext: z.core.ParseContext<z.core.$ZodIssue> =
  {
    error: englishLocale().localeError,
  };
