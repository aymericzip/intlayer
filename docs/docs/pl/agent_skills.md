---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Intlayer Agent Skills dla agentów AI do kodowania"
description: "Daj swojemu agentowi AI umiejętności Intlayer: przewodniki konfiguracji treści, metadanych, sitemap i server actions."
keywords:
  - Intlayer
  - Agent Skills
  - Agent AI
  - Internacjonalizacja
  - Dokumentacja
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Historia początkowa"
author: aymericzip
---

# Agent Skills

## Konfiguracja

### Użycie interfejsu CLI

`intlayer init skills` to najprostszy sposób na skonfigurowanie Agent Skills. Polecenie wykrywa Twoje środowisko i instaluje pliki konfiguracyjne potrzebne Twoim platformom.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Użycie zestawu SDK Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Użycie rozszerzenia VS Code

1. Otwórz Paletę Poleceń (Ctrl+Shift+P lub Cmd+Shift+P).
2. Wpisz `Intlayer: Setup AI Agent Skills`
3. Wybierz platformę, której używasz (np. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` itp.).
4. Wybierz Agent Skills, które chcesz zainstalować (np. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Naciśnij Enter.

## Lista Agent Skills

**intlayer-config**

- Uczy agenta ustawień i18n Twojego projektu, aby precyzyjnie konfigurował lokalizacje, wzorce routingu i strategie fallback.

**intlayer-cli**

- Pozwala agentowi samodzielnie zarządzać tłumaczeniami z wiersza poleceń: audytować brakujące tłumaczenia, budować słowniki i synchronizować treść.

**intlayer-angular**

- Uczy agenta implementacji reaktywnych wzorców i18n i sygnałów zgodnie z dobrymi praktykami Angulara.

**intlayer-astro**

- Obejmuje tłumaczenia po stronie serwera i charakterystyczne dla Astro wzorce zlokalizowanego routingu.

**intlayer-content**

- Uczy agenta budować bogate, dynamiczne, zlokalizowane słowniki z węzłami treści, takimi jak pluralizacja, warunki i markdown.

**intlayer-next-js**

- Obejmuje i18n w komponentach serwerowych i klienckich Next.js, z optymalizacją SEO i zlokalizowanym routingiem.

**intlayer-react**

- Obejmuje deklaratywne komponenty i hooki i18n w dowolnym środowisku opartym na React.

**intlayer-preact**

- Uczy agenta pisać lekkie, zlokalizowane komponenty Preact z hookiem `useIntlayer`.

**intlayer-solid**

- Wykorzystuje drobnoziarnistą reaktywność SolidJS do wydajnej zlokalizowanej treści.

**intlayer-svelte**

- Uczy agenta używać stores Svelte i idiomatycznej składni dla reaktywnej, bezpiecznej typowo zlokalizowanej treści w aplikacjach Svelte i SvelteKit.

**intlayer-remote-content**

- Pozwala agentowi integrować zdalną treść i zarządzać nią, w tym synchronizacją na żywo i zdalnym tłumaczeniem przez Intlayer Studio.

**intlayer-usage**

- Uczy agenta najefektywniejszej struktury projektu i procesów deklarowania treści dla i18n.

**intlayer-vue**

- Obejmuje wzorce Vue, w tym Composables i obsługę Nuxt, dla zlokalizowanych aplikacji webowych.

**intlayer-compiler**

- Agent pisze stringi do tłumaczenia bezpośrednio w kodzie: treść jest wyodrębniana automatycznie, bez ręcznych plików słowników.

**intlayer-bundle-optimization**

- Uczy agenta, jak zmniejszyć rozmiar bundla, usuwając nieużywane pola słowników za pomocą `build.purge`, skracając klucze za pomocą `build.minify` i wybierając sposób ładowania słowników za pomocą `importMode`.

**intlayer-dynamic-dictionaries**

- Uczy agenta grupowania plików z treścią pod jednym kluczem słownika i wybierania w `useIntlayer` elementu kolekcji za pomocą `item` lub wariantu treści za pomocą `variant`.

**intlayer-lit**

- Uczy agenta tłumaczenia komponentów webowych Lit za pomocą ReactiveControllerów `useIntlayer` i `useLocale`.

**intlayer-vanilla**

- Umożliwia agentowi lokalizowanie stron w czystym JavaScript / TypeScript za pomocą `vanilla-intlayer`, z bundlerem lub bez niego.

**intlayer-remix**

- Zapewnia agentowi middleware routera Remix 3 oraz hooki `useIntlayer` / `useLocale` o zasięgu żądania.

**intlayer-backend**

- Przygotowuje agenta do tłumaczenia odpowiedzi serwera w Express, Fastify, Hono, NestJS, AdonisJS i Elysia za pomocą jednego wspólnego wzorca middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Pozwala agentowi skonfigurować narzędzia Intlayer wokół Twojego kodu: reguły ESLint dla zakodowanych na sztywno ciągów znaków, Language Server, rozszerzenia VS Code i Chrome, serwer MCP oraz kontrole tłumaczeń w CI/CD.

**intlayer-markdown**

- Uczy agenta deklarowania treści Markdown (`md()`, pliki `.content.md`, pliki zewnętrzne) i renderowania jej za pomocą komponentów MDX, globalnego `MarkdownProvider`, Suspense oraz parsowania po stronie serwera.

**intlayer-compat**

- Prowadzi agenta przez migrację z i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n lub Lingui za pomocą adapterów kompatybilności, które zachowują oryginalne API, dzięki czemu wywołań tłumaczeń nie trzeba przepisywać.

**intlayer-database**

- Uczy agenta deklarowania wielojęzycznych tabel w Zod, odczytu i zapisu danych za pomocą `@intlayer/db`, konfigurowania tłumaczeń w Auto Fill oraz umożliwiania użytkownikom edycji własnych rekordów w przeglądarce.

**intlayer-analytics**

- Uczy agenta śledzić odsłony stron i wyświetlenia treści za pomocą `@intlayer/analytics`, śledzić cele z `useTracker` i odczytywać wyniki testów A/B dla każdego wariantu.

**intlayer-feature-flags**

- Uczy agenta, jak deklarować flagi funkcji z określonym typem w `intlayer.config.ts`, odczytywać ich wartości w dowolnym frameworku za pomocą `useFlag` lub `getFlag` i zmieniać je z poziomu Studio przez Live Content bez ponownego budowania aplikacji.

**intlayer-ab-testing**

- Uczy agenta, jak przeprowadzić test A/B treści lub kodu: zadeklarować eksperyment, napisać jeden wariant na grupę, wybrać odwiedzających, mierzyć cele i zakończyć test.

**intlayer-live-content**

- Uczy agenta, jak skonfigurować, wdrożyć i debugować `intlayer live`, aby zmiany ze Studio trafiały do działającej aplikacji bez ponownego budowania.

## Często Zadawane Pytania

<FAQ>

<Question title="Które agenty AI do kodowania mogą korzystać z Intlayer Agent Skills?">

`intlayer init skills` obsługuje Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro i inne. Jeśli to możliwe, sam wykrywa platformę. W przeciwnym razie podaj ją ręcznie:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Gdzie w projekcie instalują się skills Intlayer?">

Każdy skill to folder z plikiem `SKILL.md`, umieszczony w katalogu skills Twojego agenta: `.claude/skills` dla Claude Code, `.cursor/skills` dla Cursora, `.windsurf/skills` dla Windsurfa, `.github/skills` dla GitHub Copilot. Zacommituj je, jeśli chcesz, aby agenty w zespole stosowały te same instrukcje.

</Question>

<Question title="Jak zaktualizować Intlayer Agent Skills po upgrade Intlayer?">

Uruchom `npx intlayer upgrade`. Oprócz migracji pakietów i konfiguracji odświeża skills Intlayer już zainstalowane w projekcie i jego workspaces. Możesz też ponownie uruchomić `npx intlayer init skills`, aby dodać skills, których nie wybrałeś za pierwszym razem. Zobacz [polecenie upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/upgrade.md).

</Question>

</FAQ>
