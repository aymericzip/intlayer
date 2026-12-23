import type { TechLogoName } from '@intlayer/design-system/tech-logo';

export type Forge = 'github' | 'gitlab' | 'bitbucket' | 'codeberg';

type ForgeSample = {
  value: Forge;
  name: string;
  logo: TechLogoName;
  /** Files written by `intlayer init ci`. */
  files: readonly string[];
  /** Names of the two jobs, as the forge lists them. */
  jobs: { fill: string; test: string };
};

/** Pipelines of `intlayer init ci` (`@intlayer/engine` `init/utils`). */
export const FORGES: readonly ForgeSample[] = [
  {
    value: 'github',
    name: 'GitHub',
    logo: 'github',
    files: [
      '.github/workflows/intlayer-fill.yml',
      '.github/workflows/intlayer-test.yml',
    ],
    jobs: { fill: 'Intlayer Fill / fill', test: 'Intlayer Test / test' },
  },
  {
    value: 'gitlab',
    name: 'GitLab',
    logo: 'gitlab',
    files: ['.gitlab/intlayer.gitlab-ci.yml', '.gitlab-ci.yml'],
    jobs: { fill: 'intlayer_fill', test: 'intlayer_test' },
  },
  {
    value: 'bitbucket',
    name: 'Bitbucket',
    logo: 'bitbucket',
    files: ['bitbucket-pipelines.yml'],
    jobs: {
      fill: 'Fill missing translations',
      test: 'Test for missing translations',
    },
  },
  {
    value: 'codeberg',
    name: 'Codeberg',
    logo: 'codeberg',
    files: [
      '.forgejo/workflows/intlayer-fill.yml',
      '.forgejo/workflows/intlayer-test.yml',
    ],
    jobs: { fill: 'Intlayer Fill / fill', test: 'Intlayer Test / test' },
  },
];

export const CI_COMMIT_MESSAGE =
  'chore(intlayer): fill missing translations [skip ci]';

export type PipelineJob = keyof ForgeSample['jobs'];

/** Output of each job, English being the only required language. */
export const JOB_OUTPUTS: Record<PipelineJob, readonly string[]> = {
  fill: [
    'Affected dictionary keys for processing: booking-card',
    ' - [booking-card]  Processing bookingCard.content.ts',
    ' - [booking-card] [French (fr)]      Preparing bookingCard.content.ts',
    ' - [booking-card] [Japanese (ja)]    Preparing bookingCard.content.ts',
    ' - [booking-card]  Translation completed successfully for bookingCard.content.ts',
    "Translations of 'booking-card' written to src/bookingCard.content.ts",
  ],
  test: [
    'Missing translations:',
    ' - booking-card - French (fr), Japanese (ja) - src/bookingCard.content.ts',
    'Locales: English (en), French (fr), Japanese (ja)',
    'Required locales: English (en)',
    'Missing locales: French (fr), Japanese (ja)',
    'Missing required locales: -',
    'Total missing locales: 2',
    'Total missing required locales: 0',
  ],
};
