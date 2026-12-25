export type ApplicationConnection = {
  isRunning: boolean;
  errorMessage?: string;
};

/**
 * Checks that a server answers at the application URL.
 *
 * Sent without CORS: an application shown in the editor frame has no reason to
 * allow the origin of the studio, and the browser would report it as stopped.
 * The status of the answer is then unknown, the frame shows the error page.
 */
export const checkApplicationConnection = async (
  applicationURL: string
): Promise<ApplicationConnection> => {
  try {
    await fetch(applicationURL, { method: 'HEAD', mode: 'no-cors' });

    return { isRunning: true };
  } catch (error) {
    return {
      isRunning: false,
      errorMessage: error instanceof Error ? error.message : String(error),
    };
  }
};
