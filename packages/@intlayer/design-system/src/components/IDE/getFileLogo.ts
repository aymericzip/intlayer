import type { TechLogoName } from '../TechLogo';

/** Logo of each file extension that stands for a language or a framework. */
const EXTENSION_LOGOS: Readonly<Record<string, TechLogoName>> = {
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'react',
  js: 'vanilla',
  mjs: 'vanilla',
  cjs: 'vanilla',
  jsx: 'react',
  vue: 'vue',
  svelte: 'svelte',
  astro: 'astro',
};

/** Extensions shared by several frameworks: the imports tell which one. */
const SHARED_EXTENSION_REGEX = /\.[jt]sx?$/;

/** Content declarations and configurations belong to no framework. */
const FRAMEWORK_FREE_FILE_REGEX = /\.(?:content|config)\.\w+$/;

/** Imports that reveal the framework of a script file. */
const FRAMEWORK_IMPORTS: readonly { logo: TechLogoName; regex: RegExp }[] = [
  { logo: 'solid', regex: /from\s+['"](?:solid-js|solid-intlayer)\b/ },
  { logo: 'preact', regex: /from\s+['"](?:preact|@preact)\b/ },
  { logo: 'angular', regex: /from\s+['"](?:@angular\/|angular-intlayer\b)/ },
  { logo: 'lit', regex: /from\s+['"]lit(?:-intlayer)?(?=['"/])/ },
];

/**
 * Logo of a file: its framework when the imports reveal one, else the language
 * of its extension.
 *
 * @param path - Path of the file.
 * @param content - Code of the file.
 * @returns The logo, or `undefined` when no logo matches the file.
 */
export const getFileLogo = (
  path: string,
  content = ''
): TechLogoName | undefined => {
  if (
    SHARED_EXTENSION_REGEX.test(path) &&
    !FRAMEWORK_FREE_FILE_REGEX.test(path)
  ) {
    const framework = FRAMEWORK_IMPORTS.find(({ regex }) =>
      regex.test(content)
    );

    if (framework) return framework.logo;
  }

  const extension = path.split('.').pop()?.toLowerCase() ?? '';

  return Object.hasOwn(EXTENSION_LOGOS, extension)
    ? EXTENSION_LOGOS[extension]
    : undefined;
};
