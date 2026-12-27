/** Whether the email is the one of the shared read-only demo account. */
export const isDemoUserEmail = (email: string | null | undefined): boolean => {
  const demoUserEmail = process.env.DEMO_USER_EMAIL;

  return Boolean(demoUserEmail) && email === demoUserEmail;
};
