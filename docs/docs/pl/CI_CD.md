---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Integracja Intlayer z CI/CD dla tłumaczeń"
description: Dowiedz się, jak zintegrować Intlayer z Twoim pipeline CI/CD do automatycznego zarządzania treścią i wdrażania.
keywords:
  - CI/CD
  - Integracja ciągła
  - Wdrażanie ciągłe
  - Automatyzacja
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Automatyczne generowanie tłumaczeń w pipeline CI/CD

Intlayer umożliwia automatyczne generowanie tłumaczeń dla Twoich plików deklaracji treści. Istnieje wiele sposobów, aby to osiągnąć, w zależności od Twojego workflow.

## Spis treści

<TOC/>

## W Twoim pipeline CI

`intlayer init ci` zapisuje dwa joby, uruchamiane przy każdym pull lub merge requeście:

- **fill** tłumaczy za pomocą AI brakującą treść z pull requesta, a następnie commituje ją do gałęzi.
- **test** kończy się błędem, gdy dla wymaganych locale brakuje tłumaczeń.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

Na GitHub te pliki może też zaproponować w pull requeście [GitHub App Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/github_app.md).

Dostawca wynika z Twojego remote `origin`. Ustaw go przez `--provider <github|gitlab|bitbucket|codeberg>`.

| Dostawca                     | Pliki                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions               | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, także self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, dołączany z `.gitlab-ci.yml`                 |
| Bitbucket Pipelines          | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)   | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Istniejący `.gitlab-ci.yml` lub `bitbucket-pipelines.yml` nigdy nie jest zmieniany: polecenie wypisuje linie do dodania.

### Daj pipeline dostęp do AI

Dodaj jedną z tych opcji do sekretów lub zmiennych repozytorium:

- `AI_API_KEY`: Twój własny klucz dostawcy AI. `AI_PROVIDER` i `AI_MODEL` wybierają model.
- `INTLAYER_CLIENT_ID` i `INTLAYER_CLIENT_SECRET`: Twój [klucz dostępu Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md). W GitHub i Codeberg odkomentuj też te linie w workflow.

Gdzie je dodać:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Pozostaw „Protect variable” niezaznaczone.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Pozwól GitLab wypychać tłumaczenia

Job GitLab potrzebuje prawa do push. Zezwól na żądania Git push w Settings → CI/CD → Job token permissions albo dodaj zmienną `INTLAYER_GIT_TOKEN` z tokenem dostępu do projektu z zakresem `write_repository`.

### Kod komponentów jako kontekst

Job działa na checkoucie Twojego kodu, więc `intlayer fill` wysyła do AI, tak jak lokalnie, kod źródłowy komponentów wyekstrahowanych przez [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md). Edycja komponentu wystarczy, by wybrać jego słownik. Dodaj `--no-component-context` do polecenia, aby to wyłączyć.

> W monorepo `--ci` uruchamia każde polecenie we wszystkich projektach Intlayer w repozytorium.

> `--git-diff` wybiera tylko treść zmienioną względem gałęzi docelowej, ustawianej przez `--git-diff-base` (domyślnie `origin/main`).

- [dokumentacją CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

## Korzystanie z Studio

Z Intlayer możesz przyjąć workflow, w którym lokalnie deklarowany jest tylko jeden język, podczas gdy wszystkie tłumaczenia są zarządzane zdalnie przez Studio. Pozwala to na całkowite oddzielenie treści i tłumaczeń od bazy kodu, oferując większą elastyczność dla edytorów treści oraz umożliwiając Live Content (brak konieczności przebudowy aplikacji, aby zastosować zmiany).

<StudioView page="translate" />

### Przykładowa konfiguracja

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Opcjonalne locale będą zarządzane zdalnie
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Dane dostępowe Studio, jeśli używasz Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Pomaga zapewnić spójne generowanie tłumaczeń
  },
};

export default config;
```

Aby dowiedzieć się więcej o Studio, zapoznaj się z [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

## Używanie Husky

Możesz zintegrować generowanie tłumaczeń z lokalnym workflow Git za pomocą [Husky](https://typicode.github.io/husky/).

### Przykładowa konfiguracja

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Opcjonalne locale będą zarządzane zdalnie
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Pomaga zapewnić spójne generowanie tłumaczeń
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Aby słowniki były aktualne
npx intlayer fill --unpushed --mode complete    # Uzupełnia tylko brakującą treść, nie aktualizuje istniejącej
```

> Aby uzyskać więcej informacji na temat poleceń Intlayer CLI i ich użycia, zapoznaj się z [dokumentacją CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

- [dokumentacją CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

> Jeśli masz wiele aplikacji w swoim repozytorium korzystających z osobnych instancji intlayer, możesz użyć argumentu `--base-dir` w następujący sposób:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Często Zadawane Pytania

<FAQ>

<Question title="Dlaczego sprawdzenie Intlayer test jest nadal czerwone, mimo że zadanie fill scommitowało tłumaczenia?">

W GitHub Actions workflow fill i test startują razem przy pull requeście, więc job testowy sprawdza commit, który istniał przed tłumaczeniami. Wiadomość commita od bota zawiera `[skip ci]`, co oznacza, że nie rusza żadne nowe uruchomienie. Uruchom ponownie job testowy, gdy fill zrobi push, albo wypchnij kolejny commit na gałąź.

</Question>

<Question title="Dlaczego workflow Intlayer fill nie uruchamia się dla pull requestów z forków?">

Wygenerowany workflow GitHub celowo pomija forki: pull request z forka nie ma dostępu do sekretów repozytorium i nie może otrzymać pusha od joba. Workflow testowy nie potrzebuje klucza AI. Aby przetłumaczyć treść kontrybutora, uruchom samodzielnie `intlayer fill` na gałęzi głównego repozytorium.

</Question>

<Question title="Czy zadanie CI tłumaczy cały projekt przy każdym pull requeście?">

Nie. Wygenerowane polecenie to `intlayer fill --git-diff --mode complete`, porównywane z gałęzią docelową. Wybiera treści zmienione przez pull request i uzupełnia brakujące tłumaczenia bez nadpisywania istniejących. Pozostałe filtry znajdziesz w opisie [polecenia fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md).

</Question>

</FAQ>
