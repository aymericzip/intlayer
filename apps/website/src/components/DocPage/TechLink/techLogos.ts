import type { TechLogoName } from '@intlayer/design-system/tech-logo';

/** Resolves a framework name, package or slug to the logo that stands for it. */
export const normalizeSingleTechLogo = (
  tech: string
): TechLogoName | undefined => {
  if (!tech) return undefined;
  const t = tech.toLowerCase().trim();

  const directMap: Record<string, TechLogoName> = {
    adonis: 'adonis',
    adonisjs: 'adonis',
    analog: 'angular',
    angular: 'angular',
    anthropic: 'anthropic',
    astro: 'astro',
    bitbucket: 'bitbucket',
    chatgpt: 'chatgpt',
    claude: 'claude',
    cra: 'react',
    deepseek: 'deepseek',
    elysia: 'elysia',
    expo: 'react',
    express: 'express',
    fastify: 'fastify',
    gemini: 'gemini',
    github: 'github',
    gitlab: 'gitlab',
    google: 'google',
    googleai: 'googleai',
    grok: 'grok',
    hono: 'hono',
    htmx: 'htmx',
    i18next: 'vanilla',
    'i18n-js': 'vanilla',
    javascript: 'vanilla',
    js: 'vanilla',
    linkedin: 'linkedin',
    lit: 'lit',
    lynx: 'lynx',
    mistral: 'mistral',
    nest: 'nestjs',
    nestjs: 'nestjs',
    next: 'nextjs',
    nextjs: 'nextjs',
    'next-js': 'nextjs',
    'next.js': 'nextjs',
    'next-intl': 'nextjs',
    'next-i18next': 'nextjs',
    'next-translate': 'nextjs',
    node: 'node',
    nodejs: 'node',
    nuxt: 'nuxt',
    nuxtjs: 'nuxt',
    'nuxtjs-i18n': 'nuxt',
    ollama: 'ollama',
    openai: 'openai',
    perplexity: 'perplexity',
    polyglot: 'vanilla',
    'polyglot.js': 'vanilla',
    preact: 'preact',
    react: 'react',
    reactjs: 'react',
    'react-native': 'react',
    'react-router': 'react',
    'react-i18next': 'react',
    'react-intl': 'react',
    remix: 'remix',
    solid: 'solid',
    solidjs: 'solid',
    solidstart: 'solid',
    'solid-start': 'solid',
    storybook: 'react',
    svelte: 'svelte',
    'svelte-i18n': 'svelte',
    sveltekit: 'svelte',
    'svelte-kit': 'svelte',
    tanstack: 'tanstack',
    'tanstack-start': 'tanstack',
    transloco: 'angular',
    vanilla: 'vanilla',
    vanillajs: 'vanilla',
    vite: 'vite',
    vitejs: 'vite',
    vue: 'vue',
    vuejs: 'vue',
    'vue-i18n': 'vue',
    lingui: 'react',
    'ngx-translate': 'angular',
    ngx: 'angular',
  };

  if (directMap[t]) return directMap[t];

  if (
    /(^|[^a-z0-9]|_)react([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)expo([.-]|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)cra([.-]|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)lynx([.-]|js|\b|_)/i.test(t)
  ) {
    if (/(^|[^a-z0-9]|_)lynx([.-]|js|\b|_)/i.test(t)) return 'lynx';
    return 'react';
  }

  // Next.js: match 'nextjs', 'next.js', 'next-intl', 'next-i18next', 'next-...' or standalone 'next'
  // But NOT 'i18next' where 'next' is preceded by 'i18' or '18'
  if (/(^|[^a-z0-9]|_)next([.-]|js|\b|_)/i.test(t)) return 'nextjs';
  if (/(^|[^a-z0-9]|_)nuxt([.-]|js|\b|_)/i.test(t)) return 'nuxt';
  if (/(^|[^a-z0-9]|_)tanstack([.-]|js|\b|_)/i.test(t)) return 'tanstack';
  if (/(^|[^a-z0-9]|_)solid([.-]|js|start|\b|_)/i.test(t)) return 'solid';
  if (/(^|[^a-z0-9]|_)svelte([.-]|js|kit|\b|_)/i.test(t)) return 'svelte';
  if (/(^|[^a-z0-9]|_)astro([.-]|js|\b|_)/i.test(t)) return 'astro';
  if (
    /(^|[^a-z0-9]|_)angular([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)analog([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)transloco([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)ngx([.-]|\b|_)/i.test(t)
  ) {
    return 'angular';
  }
  if (/(^|[^a-z0-9]|_)preact([.-]|js|\b|_)/i.test(t)) return 'preact';
  if (/(^|[^a-z0-9]|_)vue([.-]|js|\b|_)/i.test(t)) return 'vue';
  if (/(^|[^a-z0-9]|_)vite([.-]|js|\b|_)/i.test(t)) return 'vite';
  if (/(^|[^a-z0-9]|_)remix([.-]|js|\b|_)/i.test(t)) return 'remix';
  if (/(^|[^a-z0-9]|_)express([.-]|js|\b|_)/i.test(t)) return 'express';
  if (/(^|[^a-z0-9]|_)nest(js|[.-]|\b|_)/i.test(t)) return 'nestjs';
  if (/(^|[^a-z0-9]|_)fastify([.-]|js|\b|_)/i.test(t)) return 'fastify';
  if (/(^|[^a-z0-9]|_)hono([.-]|js|\b|_)/i.test(t)) return 'hono';
  if (/(^|[^a-z0-9]|_)elysia([.-]|js|\b|_)/i.test(t)) return 'elysia';
  if (/(^|[^a-z0-9]|_)adonis([.-]|js|\b|_)/i.test(t)) return 'adonis';
  if (/(^|[^a-z0-9]|_)lit([.-]|js|\b|_)/i.test(t)) return 'lit';
  if (/(^|[^a-z0-9]|_)htmx([.-]|js|\b|_)/i.test(t)) return 'htmx';
  if (
    /(^|[^a-z0-9]|_)polyglot([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)i18n-js([.-]|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)i18next([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)vanilla([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)javascript([.-]|js|\b|_)/i.test(t) ||
    /(^|[^a-z0-9]|_)js([.-]|\b|_)/i.test(t)
  ) {
    return 'vanilla';
  }
  if (/(^|[^a-z0-9]|_)node([.-]|js|\b|_)/i.test(t)) return 'node';

  return undefined;
};

/** Resolves one or several technology names to distinct logos. */
export const normalizeTechLogos = (
  input?: TechLogoName | string | (TechLogoName | string)[]
): TechLogoName[] => {
  if (!input) return [];
  const rawList: string[] = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(/[,+]/)
      : [String(input)];

  const seen = new Set<TechLogoName>();
  const result: TechLogoName[] = [];

  for (const item of rawList) {
    const normalized = normalizeSingleTechLogo(item);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }

  return result;
};
