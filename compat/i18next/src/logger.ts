/** A logger module as i18next calls it: each method takes one argument array. */
export type ConcreteLogger = {
  type?: 'logger';
  log: (args: unknown[]) => void;
  warn: (args: unknown[]) => void;
  error: (args: unknown[]) => void;
};

type LogLevel = 'log' | 'warn' | 'error';

type LoggerOptions = { prefix?: string; debug?: boolean };

/** i18next's logger: prefixed, debug-gated output to a concrete logger. */
export type I18nextLogger = {
  prefix: string;
  logger: ConcreteLogger;
  options: LoggerOptions;
  debug: boolean | undefined;
  seen: Set<string>;
  init: (concreteLogger?: ConcreteLogger, options?: LoggerOptions) => void;
  log: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  deprecate: (...args: unknown[]) => void;
  once: (key: string, level: LogLevel, ...args: unknown[]) => void;
  forward: (
    args: unknown[],
    level: LogLevel,
    prefix: string,
    debugOnly?: boolean
  ) => void;
  create: (moduleName: string) => I18nextLogger;
  clone: (options?: LoggerOptions) => I18nextLogger;
};

/** Writes to the console, one argument array per call. */
const consoleLogger: ConcreteLogger = {
  type: 'logger',
  log: (args) => console?.log?.(...args),
  warn: (args) => console?.warn?.(...args),
  error: (args) => console?.error?.(...args),
};

/** Control characters, stripped from messages as upstream does. */
// oxlint-disable-next-line no-control-regex -- matching control characters is the point
const CONTROL_CHARACTERS = /[\r\n\x00-\x1F\x7F]/g;

/** Most distinct `once()` keys remembered, as upstream. */
const MAX_SEEN_KEYS = 1000;

/**
 * Creates i18next's logger: `log` / `warn` / `deprecate` only print with
 * `debug`, `error` always; control characters are stripped from messages and
 * the first string gets the `i18next:` prefix.
 */
export const createLogger = (
  concreteLogger?: ConcreteLogger,
  options: LoggerOptions = {}
): I18nextLogger => {
  const logger: I18nextLogger = {
    prefix: 'i18next:',
    logger: consoleLogger,
    options,
    debug: undefined,
    seen: new Set(),
    init: (nextConcreteLogger, nextOptions = {}) => {
      logger.prefix = nextOptions.prefix || 'i18next:';
      logger.logger = nextConcreteLogger || consoleLogger;
      logger.options = nextOptions;
      logger.debug = nextOptions.debug;
      logger.seen = new Set();
    },
    log: (...args) => logger.forward(args, 'log', '', true),
    warn: (...args) => logger.forward(args, 'warn', '', true),
    error: (...args) => logger.forward(args, 'error', ''),
    deprecate: (...args) =>
      logger.forward(args, 'warn', 'WARNING DEPRECATED: ', true),
    once: (key, level, ...args) => {
      if (
        !logger.debug ||
        logger.seen.has(key) ||
        logger.seen.size >= MAX_SEEN_KEYS
      ) {
        return;
      }
      logger.seen.add(key);
      logger[level](...args);
    },
    forward: (args, level, prefix, debugOnly) => {
      if (debugOnly && !logger.debug) return;

      const cleanArgs = args.map((argument) =>
        typeof argument === 'string'
          ? argument.replace(CONTROL_CHARACTERS, ' ')
          : argument
      );
      if (typeof cleanArgs[0] === 'string') {
        cleanArgs[0] = `${prefix}${logger.prefix} ${cleanArgs[0]}`;
      }
      logger.logger[level](cleanArgs);
    },
    create: (moduleName) =>
      createLogger(logger.logger, {
        prefix: `${logger.prefix}:${moduleName}:`,
        ...logger.options,
      }),
    clone: (cloneOptions = logger.options) =>
      createLogger(logger.logger, {
        ...cloneOptions,
        prefix: cloneOptions.prefix || logger.prefix,
      }),
  };

  logger.init(concreteLogger, options);
  return logger;
};
