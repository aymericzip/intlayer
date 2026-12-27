import { toOrigin } from '@utils/trustedOrigins';

/** Lifetime of a demo session. It is never extended. */
export const DEMO_SESSION_DURATION_MS = 2 * 60 * 60 * 1000;

type DemoSessionContext = {
  createdAt: Date | string;
  /** `Origin` header, absent from the requests of the Studio server. */
  origin: string | null | undefined;
  now?: Date;
};

/**
 * Whether a session of the shared demo account may be used: for a short time,
 * and from Studio only. The session cookie covers every Intlayer domain, so
 * the other sites must see demo visitors as signed out.
 */
export const isDemoSessionUsable = ({
  createdAt,
  origin,
  now = new Date(),
}: DemoSessionContext): boolean => {
  const age = now.getTime() - new Date(createdAt).getTime();

  if (age >= DEMO_SESSION_DURATION_MS) return false;

  const studioURL = process.env.STUDIO_URL;

  if (!origin || !studioURL) return true;

  return toOrigin(origin) === toOrigin(studioURL);
};
