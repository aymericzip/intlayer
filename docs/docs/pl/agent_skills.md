---
createdAt: 2026-02-09
updatedAt: 2026-12-17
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

Polecenie `intlayer init skills` to najprostszy sposób na skonfigurowanie Agent Skills w Twoim projekcie. Wykrywa Twoje środowisko i instaluje niezbędne pliki konfiguracyjne dla preferowanych platform.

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
4. Wybierz Agent Skills, które chcesz zainstalować (np. `Next.js`, `React`, `Vite`, `Compiler`, `Configuration`).
5. Naciśnij Enter.

## Lista Agent Skills

**intlayer-config**

- Umożliwia agentowi zrozumienie specyficznych ustawień i18n Twojego projektu, pozwalając mu na dokładne skonfigurowanie lokalizacji, wzorców routingu i strategii wycofywania.

**intlayer-cli**

- Umożliwia agentowi samodzielnie zarządzanie cyklem życia tłumaczeń, w tym audyt brakujących tłumaczeń, budowanie słowników i synchronizację treści za pomocą wiersza poleceń.

**intlayer-angular**

- Wyposaża agenta w wiedzę specyficzną dla frameworka w celu poprawnej implementacji reaktywnych wzorców i18n i sygnałów zgodnie z najlepszymi praktykami Angulara.

**intlayer-astro**

- Zapewnia agentowi wiedzę niezbędną do obsługi tłumaczeń po stronie serwera i zlokalizowanych wzorców routingu unikalnych dla ekosystemu Astro.

**intlayer-content**

- Uczy agenta, jak korzystać z zaawansowanych węzłów treści - takich jak liczba mnoga, warunki i markdown - w celu tworzenia bogatych, dynamicznych i zlokalizowanych słowników.

**intlayer-next-js**

- Daje agentowi wiedzę niezbędną do wdrożenia i18n w komponentach serwerowych i klienckich Next.js, zapewniając optymalizacji SEO i bezproblemowy zlokalizowany routing.

**intlayer-react**

- Zapewnia agentowi specjalistyczną wiedzę w celu wydajnego wdrażania deklaratywnych komponentów i hooków i18n deklaratywnych w dowolnym środowisku opartym na React.

**intlayer-preact**

- Optymalizuje zdolność agenta do implementacji i18n dla Preact, umożliwiając mu pisanie lekkich, zlokalizowanych komponentów przy użyciu sygnałów i wydajnych wzorców reaktywnych.

**intlayer-solid**

- Umożliwia agentowi wykorzystanie drobnoziarnistej reaktywności SolidJS do wysokowydajnego zarządzania zlokalizowaną treścią.

**intlayer-svelte**

- Uczy agenta korzystania ze store'ów Svelte i idiomatycznej składni dla reaktywnych i bezpiecznych typowo zlokalizowanych treści w aplikacjach Svelte i SvelteKit.

**intlayer-remote-content**

- Pozwala agentowi na integrację i zarządzanie zdalną treścią, umożliwiając mu obsługę synchronizacji na żywo i przepływów pracy zdalnego tłumaczenia za pośrednictwem Intlayer CMS.

**intlayer-usage**

- Standaryzuje podejście agenta do struktury projektu i deklaracji treści, zapewniając, że postępuje on zgodnie z najskuteczniejszymi procesami dla Twojego projektu i18n.

**intlayer-vue**

- Wyposaża agenta we wzorce specyficzne dla Vue - w tym Composable i wsparcie dla Nuxt - w celu budowania nowoczesnych, zlokalizowanych aplikacji internetowych.

**intlayer-compiler**

- Upraszcza przepływ pracy agenta poprzez umożliwienie automatycznej ekstrakcji treści, pozwalając mu na pisanie tłumaczywalnych ciągów znaków bezpośrednio w kodzie bez konieczności ręcznego tworzenia plików słownika.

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

- Uczy agenta śledzenia odsłon stron i wyświetleń treści za pomocą `@intlayer/analytics`, prowadzenia testów A/B na wariantach treści z `useExperiment` i `useConversion` oraz odczytu wyników dla każdego wariantu.

**intlayer-feature-flags**

- Uczy agenta, jak deklarować flagi funkcji z określonym typem w `intlayer.config.ts`, odczytywać ich wartości w dowolnym frameworku za pomocą `useFlag` lub `getFlag` i zmieniać je z poziomu CMS przez Live Sync bez ponownego budowania aplikacji.
