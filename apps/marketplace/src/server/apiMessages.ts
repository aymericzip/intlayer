import { getIntlayer, getLocale } from 'intlayer';

/** Value of a cookie of the request, if set. */
const getCookie = (request: Request, name: string): string | undefined => {
  for (const cookie of request.headers.get('cookie')?.split(';') ?? []) {
    const separatorIndex = cookie.indexOf('=');

    if (cookie.slice(0, separatorIndex).trim() === name) {
      return decodeURIComponent(cookie.slice(separatorIndex + 1).trim());
    }
  }

  return undefined;
};

type ApiMessages = ReturnType<typeof getIntlayer<'marketplace-api-messages'>>;

export type ApiMessageKey = keyof ApiMessages;

/**
 * The API messages in the visitor's locale (locale cookie, then
 * `Accept-Language`), as plain strings.
 */
export const getApiMessages = async (
  request: Request
): Promise<Record<ApiMessageKey, string>> => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name),
    getCookie: (name) => getCookie(request, name),
  });
  const messages = getIntlayer('marketplace-api-messages', locale);

  return Object.fromEntries(
    Object.entries(messages).map(([key, message]) => [key, String(message)])
  ) as Record<ApiMessageKey, string>;
};

/** One API message in the visitor's locale. */
export const getApiMessage = async (
  request: Request,
  key: ApiMessageKey
): Promise<string> => (await getApiMessages(request))[key];
