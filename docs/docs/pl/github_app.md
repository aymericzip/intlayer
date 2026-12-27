---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App Intlayer: automatyczne tłumaczenia w pull requestach"
description: "Zainstaluj GitHub App Intlayer, aby tłumaczyć brakujące treści w pull requestach, sprawdzać wymagane locale i commitować zmiany z Intlayer Studio do repozytorium."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Automatyczne tłumaczenie
  - CI/CD
  - Intlayer
  - Lokalizacja
  - Narzędzia deweloperskie
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Historia początkowa"
author: aymericzip
---

# GitHub App: automatyczne tłumaczenia w Twoich pull requestach

[GitHub App Intlayer](https://github.com/apps/intlayer-i18n) łączy Twoje repozytorium z Intlayer. Po instalacji:

- otwiera pull request z workflow, które tłumaczą i sprawdzają Twoje treści,
- pozwala [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) commitować do wybranych przez Ciebie repozytoriów, niezależnie od konta GitHub członka zespołu.

Build Twojego kodu działa w Twoich własnych GitHub Actions, a nie na serwerach Intlayer.

## Konfiguracja aplikacji

<Steps>

<Step number={1} title="Przygotuj repozytorium">

Twój domyślny branch musi zawierać plik `intlayer.config`. Jeśli jeszcze go nie masz, uruchom:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Możesz też najpierw zainstalować aplikację: otworzy pull request, gdy plik trafi na domyślny branch.

</Step>

<Step number={2} title="Zainstaluj aplikację">

Aplikację instaluje się z jej strony na GitHub. Ta strona nie jest repozytorium kodu źródłowego Intlayer, a na Twoim komputerze i w zależnościach nic nie jest dodawane.

1. Otwórz [stronę aplikacji Intlayer](https://github.com/apps/intlayer-i18n) i kliknij **Install**.
2. Wybierz swoje konto lub organizację.
3. Zaznacz **Only select repositories**, a następnie repozytoria, które używają Intlayer.
4. Kliknij **Install**.

GitHub daje aplikacji dostęp tylko do tych repozytoriów. Następnie aplikacja otwiera pull request w każdym z nich, które ma plik `intlayer.config`.

W organizacji instalację może musieć zatwierdzić jej właściciel.

</Step>

<Step number={3} title="Dodaj klucz AI">

Workflow tłumaczący potrzebuje dostępu do AI. W repozytorium otwórz **Settings → Secrets and variables → Actions** i dodaj jedną z tych opcji:

- `AI_API_KEY`: klucz Twojego dostawcy AI. Domyślnie jest to OpenAI. Aby użyć innego, zmień `AI_PROVIDER` i `AI_MODEL` w `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: Twój [klucz dostępu Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md). Odkomentuj też odpowiednie linie w `intlayer-fill.yml`.

Bez klucza krok tłumaczenia jest pomijany, a workflow pozostaje zielony.

</Step>

<Step number={4} title="Zmerguj pull request">

Aplikacja otwiera pull request o nazwie **ci: add Intlayer workflows**. Przejrzyj go i zmerguj. Dodaje on:

| Plik                                  | Przy każdym pull requeście                                                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Tłumaczy brakujące treści i commituje je na branch                                                                                            |
| `.github/workflows/intlayer-test.yml` | Kończy się błędem, gdy w [wymaganym locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md) brakuje tłumaczeń |

Polecenia pasują do Twojego menedżera pakietów i do monorepo, jeśli je masz. Istniejące pliki nie są zmieniane.

</Step>

<Step number={5} title="Połącz repozytorium ze Studio" isOptional={true}>

Wykonaj ten krok, aby Studio commitowało swoje zmiany do repozytorium lub uruchamiało Twój pipeline po zmianie treści.

1. Otwórz [/projects#repository](https://studio.intlayer.org/projects#repository) i kliknij **GitHub**.
2. Wybierz repozytorium. Twoje konto GitHub musi mieć do niego prawo zapisu.
3. Włącz potrzebne opcje, na przykład **Commituj zmiany z Studio do repozytorium**.

<StudioView page="projects#repository" highlight="provider" />

Jeśli repozytorium było połączone przed instalacją aplikacji, rozłącz je i połącz ponownie. Studio użyje wtedy aplikacji zamiast Twojego konta GitHub.

</Step>

</Steps>

## Sprawdź, czy działa

Otwórz pull request, który dodaje tekst tylko w Twoim domyślnym języku. **Intlayer Fill** commituje brakujące tłumaczenia na branch.

## Uprawnienia

| Uprawnienie       | Dostęp         | Do czego służy                                                                                    |
| ----------------- | -------------- | ------------------------------------------------------------------------------------------------- |
| **Contents**      | Odczyt i zapis | Znalezienie konfiguracji i commitowanie treści                                                    |
| **Pull requests** | Odczyt i zapis | Otwarcie pull requesta konfiguracyjnego i proponowanie zmian ze Studio, gdy branch jest chroniony |
| **Workflows**     | Odczyt i zapis | Dodanie plików workflow                                                                           |
| **Metadata**      | Tylko odczyt   | Wymagane przez GitHub dla każdej aplikacji                                                        |

Aby zmienić wybrane repozytoria lub odinstalować aplikację, otwórz na GitHub **Settings → Applications → Installed GitHub Apps**. W przypadku organizacji otwórz w niej **Settings → GitHub Apps**.

## Często zadawane pytania

<FAQ>

<Question title="Dlaczego aplikacja nie otworzyła pull requesta?">

Aplikacja nic nie robi, gdy:

- domyślny branch nie ma pliku `intlayer.config`,
- oba pliki workflow już istnieją,
- otworzyła już wcześniej ten pull request, nawet jeśli został zamknięty.

W ostatnim przypadku dodaj workflow samodzielnie poleceniem `npx intlayer init ci`.

</Question>

<Question title="Czy potrzebuję aplikacji, aby używać Intlayer w GitHub Actions?">

Nie. `npx intlayer init ci` zapisuje te same workflow. Zobacz [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md).

</Question>

<Question title="Czy działa z GitLab, Bitbucket lub Codeberg?">

Aplikacja jest tylko dla GitHub. Dla pozostałych dostawców użyj `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Dlaczego mój pull request czeka na checki po dodaniu tłumaczeń?">

Commit z **Intlayer Fill** nie uruchamia ponownie Twoich workflow. Jeśli branch wymaga checków, wypchnij kolejny commit do pull requesta, aby je uruchomić.

</Question>

</FAQ>

## Powiązana dokumentacja

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md)
- [Projekty Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md)
- [Uzupełnianie tłumaczeń z CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)
