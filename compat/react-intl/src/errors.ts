import type {
  MessageDescriptor,
  ReactIntlErrorCode as UpstreamReactIntlErrorCode,
} from 'react-intl';

/**
 * Error codes of react-intl's errors (`IntlErrorCode` of `@formatjs/intl`),
 * typed as the upstream enum so codes compare across both.
 */
export const ReactIntlErrorCode = {
  FORMAT_ERROR: 'FORMAT_ERROR',
  UNSUPPORTED_FORMATTER: 'UNSUPPORTED_FORMATTER',
  INVALID_CONFIG: 'INVALID_CONFIG',
  MISSING_DATA: 'MISSING_DATA',
  MISSING_TRANSLATION: 'MISSING_TRANSLATION',
} as unknown as typeof UpstreamReactIntlErrorCode;

export type ReactIntlErrorCode = UpstreamReactIntlErrorCode;

/** The cause appended to an error message, as an `Error`. */
const toError = (exception: unknown): Error | undefined => {
  if (!exception) return undefined;
  return exception instanceof Error ? exception : new Error(String(exception));
};

/**
 * Base class of react-intl's errors: the message is prefixed with its code
 * and followed by the cause's message and stack.
 */
export class ReactIntlError<
  Code extends ReactIntlErrorCode = UpstreamReactIntlErrorCode.FORMAT_ERROR,
> extends Error {
  public readonly code: Code;

  constructor(code: Code, message: string, exception?: Error | unknown) {
    const cause = toError(exception);
    super(
      `[@formatjs/intl Error ${code}] ${message}\n${cause ? `\n${cause.message}\n${cause.stack}` : ''}`
    );
    this.code = code;
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, ReactIntlError);
    }
  }
}

/** A formatter is missing or not supported. */
export class UnsupportedFormatterError extends ReactIntlError<UpstreamReactIntlErrorCode.UNSUPPORTED_FORMATTER> {
  constructor(message: string, exception?: Error | unknown) {
    super(ReactIntlErrorCode.UNSUPPORTED_FORMATTER, message, exception);
  }
}

/** The intl configuration is invalid. */
export class InvalidConfigError extends ReactIntlError<UpstreamReactIntlErrorCode.INVALID_CONFIG> {
  constructor(message: string, exception?: Error | unknown) {
    super(ReactIntlErrorCode.INVALID_CONFIG, message, exception);
  }
}

/** Locale data is missing. */
export class MissingDataError extends ReactIntlError<UpstreamReactIntlErrorCode.MISSING_DATA> {
  constructor(message: string, exception?: Error | unknown) {
    super(ReactIntlErrorCode.MISSING_DATA, message, exception);
  }
}

/** A value could not be formatted for `locale`. */
export class IntlFormatError extends ReactIntlError<UpstreamReactIntlErrorCode.FORMAT_ERROR> {
  public readonly descriptor?: MessageDescriptor;
  public readonly locale: string;

  constructor(message: string, locale: string, exception?: Error | unknown) {
    super(
      ReactIntlErrorCode.FORMAT_ERROR,
      `${message}\nLocale: ${locale}\n`,
      exception
    );
    this.locale = locale;
  }
}

/** A message could not be formatted. */
export class MessageFormatError extends IntlFormatError {
  declare public readonly descriptor?: MessageDescriptor;
  declare public readonly locale: string;

  constructor(
    message: string,
    locale: string,
    descriptor?: MessageDescriptor,
    exception?: Error | unknown
  ) {
    super(
      `${message}\nMessageID: ${descriptor?.id}\nDefault Message: ${descriptor?.defaultMessage}\nDescription: ${descriptor?.description}\n`,
      locale,
      exception
    );
    this.descriptor = descriptor;
    this.locale = locale;
  }
}

/** The text of a default message, for the missing-translation warning. */
const describeDefaultMessage = (
  defaultMessage: MessageDescriptor['defaultMessage']
): string =>
  typeof defaultMessage === 'string'
    ? defaultMessage
    : (defaultMessage as { value?: string }[])
        .map((element) => element.value ?? JSON.stringify(element))
        .join();

/** A message is missing for `locale`; its default message or id is used. */
export class MissingTranslationError extends ReactIntlError<UpstreamReactIntlErrorCode.MISSING_TRANSLATION> {
  public readonly descriptor?: MessageDescriptor;

  constructor(descriptor: MessageDescriptor, locale: string) {
    super(
      ReactIntlErrorCode.MISSING_TRANSLATION,
      `Missing message: "${descriptor.id}" for locale "${locale}", using ${
        descriptor.defaultMessage
          ? `default message (${describeDefaultMessage(descriptor.defaultMessage)})`
          : 'id'
      } as fallback.`
    );
    this.descriptor = descriptor;
  }
}

/** react-intl's default `onError`: logs outside production. */
export const defaultErrorHandler = (error: Error): void => {
  if (process.env.NODE_ENV !== 'production') console.error(error);
};
