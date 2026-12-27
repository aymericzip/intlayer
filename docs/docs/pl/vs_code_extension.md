---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Oficjalne rozszerzenie VS Code
description: Dowiedz się, jak korzystać z rozszerzenia Intlayer w VS Code, aby usprawnić swój proces tworzenia oprogramowania. Szybko nawiguj między zlokalizowanymi treściami i efektywnie zarządzaj swoimi słownikami.
keywords:
  - Rozszerzenie VS Code
  - Intlayer
  - Lokalizacja
  - Narzędzia programistyczne
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Dodano zgodne biblioteki i18n i polecenie zmiany nazwy"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Brakujące tłumaczenia w zakładce Intlayer i wyszukiwanie po tekście"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Ostrzeżenie, gdy zainstalowana wersja Intlayer nie jest zgodna z rozszerzeniem"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Dodano polecenie wyodrębniania treści"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Dodano demo gif"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Dodano sekcję wyboru środowiska"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Karta Intlayer / Komendy Fill & Test"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Oficjalne rozszerzenie VS Code

## Przegląd

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) to oficjalne rozszerzenie Visual Studio Code dla **Intlayer**, zaprojektowane w celu poprawy doświadczenia programisty podczas pracy z zlokalizowanymi treściami w Twoich projektach.

- [Link do rozszerzenia](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Rozszerzenie Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Funkcje

### Wyodrębnij Zawartość

Wyodrębniaj zawartość ze swoich komponentów React / Vue / Svelte / Angular, wszystko naraz lub tekst po tekście dzięki podpowiedziom `Extract · Ignore` na końcu linii.

![Wyodrębnij zawartość](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Wypełnianie Słowników

Przetłumacz za pomocą AI brakujące języki pliku z treścią.

![Wypełnianie słowników](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Natychmiastowa Nawigacja

Najedź kursorem na klucz, aby przeczytać jego tłumaczenia, i kliknij go, aby otworzyć plik z treścią.

![Przechodzenie między komponentem a jego plikiem z treścią](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Zmiana nazw kluczy

Naciśnij `F2` na kluczu słownika, aby zmienić jego nazwę w plikach z treścią i we wszystkich komponentach, które go używają.

![Zmiana nazwy klucza słownika](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Generator deklaracji treści

Twórz pliki słowników treści w różnych formatach (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Tworzenie pliku z treścią](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Testowanie słowników

Testuj słowniki pod kątem brakujących tłumaczeń.

![Testowanie słowników](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Aktualizuj swoje słowniki

Utrzymuj swoje słowniki na bieżąco z najnowszą zawartością z Twojego projektu.

![Odbudowa słownika](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Analiza projektu

Lista komponentów, których teksty są nadal zahardkodowane, oraz słowników, których Twój kod nigdy nie używa.

![Niewyodrębnione komponenty i nieużywana treść](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Zgodne biblioteki i18n

Aby korzystać z rozszerzenia, nie musisz przepisywać kodu. Intlayer ma adapter dla każdej z poniższych bibliotek: importy i wywołania tłumaczeń pozostają takie same, a treść dostarcza Intlayer.

![Podgląd i przejście do definicji klucza react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Dla tych wywołań dostępne są teksty na końcu linii, podglądy po najechaniu kursorem, przejście do definicji, lista **Active File** i wykrywanie nieużywanej treści.

| Biblioteka                                                                                                  | Adapter                   | Wywołania rozumiane przez rozszerzenie                                                                |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, także w szablonach                                              |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Gdy otworzysz projekt, który używa jednej z tych bibliotek bez Intlayer, rozszerzenie zaproponuje skonfigurowanie adaptera. Wybierz **Set up Intlayer**, aby uruchomić `intlayer init`.

## Użytkowanie

### Szybka nawigacja

1. Otwórz projekt korzystający z Intlayer lub ze [zgodnej biblioteki i18n](#zgodne-biblioteki-i18n).
2. Znajdź wywołanie `useIntlayer()`, na przykład:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Command-click** (`⌘+Click` na macOS) lub **Ctrl+Click** (na Windows/Linux) na klucz (np. `"app"`).
4. VS Code automatycznie otworzy odpowiadający plik słownika, np. `src/app.content.ts`.

### Zakładka Intlayer (pasek aktywności)

Zobacz, w których słownikach brakuje tłumaczeń, uzupełnij je i wyszukuj treści po kluczu lub tekście w dedykowanej bocznej zakładce.

![Zakładka Intlayer (pasek aktywności)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Użyj bocznej zakładki do przeglądania i zarządzania słownikami:

- Otwórz ikonę Intlayer na pasku aktywności. Jej plakietka pokazuje liczbę słowników z brakującymi tłumaczeniami.
- **Actions** zaczyna się od Twojego konta Studio: kliknij je, aby się zalogować, otworzyć Studio lub się wylogować. Poniżej znajdują się wszystkie polecenia Intlayer: treść (Fill, Review, Test, Build, Extract), Studio (Pull, Push), narzędzia i konfiguracja (dostawca AI, serwer MCP, agent skills, serwer języka, reguły lintera, CI…).
- **Active File** pokazuje słowniki używane lub deklarowane przez otwarty plik, wraz z tekstem każdego pola. Kliknij pole, aby otworzyć jego deklarację. Jeśli plik zawiera zahardkodowane teksty, wyodrębnij je z tego miejsca.
- **Missing Translations** pokazuje niekompletne słowniki i języki, których w nich brakuje. Brakujący język to ostrzeżenie albo błąd, jeśli należy do Twoich `requiredLocales`.
- **All Dictionaries** pokazuje wszystkie słowniki i ich stan. Najedź kursorem na wiersz, aby zobaczyć podgląd tłumaczeń, i kliknij go, aby otworzyć plik z treścią. Plik z treścią otwarty w edytorze jest zaznaczony.
- **Not Extracted** pokazuje komponenty, których teksty są nadal zahardkodowane. Rozwiń sekcję, aby przeskanować projekt, a następnie wyodrębnij komponent z jego wiersza.
- **Unused Content** pokazuje słowniki, których Twój kod nigdy nie używa. Rozwiń sekcję, aby przeskanować projekt.
- Użyj lupy w **All Dictionaries** (**Intlayer: Search Dictionaries**), aby znaleźć słownik po kluczu lub pole po tekście wyświetlanym w aplikacji.
- Użyj różdżki w wierszu, aby uzupełnić brakujące tłumaczenia. Kliknij wiersz prawym przyciskiem myszy, aby wykonać pull lub push.

### Dostęp do poleceń

Buduj, pushuj, pulluj, wypełniaj, testuj słowniki treści z łatwością.

![Lista poleceń](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Do poleceń możesz uzyskać dostęp z **Command Palette**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Build Dictionaries**
- **Push Dictionaries**
- **Pull Dictionaries**
- **Fill Dictionaries**
- **Test Dictionaries**
- **Create Dictionary File**

### Zgodność wersji

Rozszerzenie podąża za główną wersją Intlayer. Gdy Twój projekt używa starszej głównej wersji (na przykład Intlayer v9 z rozszerzeniem v10), format plików z treścią, konfiguracja i serwer języka są inne, dlatego rozszerzenie wyświetla ostrzeżenie z dwiema akcjami:

- **Run intlayer upgrade**: Uruchamia w terminalu [polecenie `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/upgrade.md) nowej wersji. Aktualizuje ono pakiety, a następnie migruje konfigurację i pliki z treścią.
- **Migration guide**: Otwiera informacje o wydaniu każdej głównej wersji, przez którą trzeba przejść.

Polecenie migruje tylko pliki z poprzedniej głównej wersji. Ze starszej wersji, takiej jak v6, przejdź przez przewodniki migracji po kolei. Rozszerzenie wskazuje je również wtedy, gdy aktualizacja się nie powiedzie.

### Ładowanie zmiennych środowiskowych

Przechowuj klucze API AI oraz client ID i secret Intlayer w zmiennych środowiskowych.

Gdy `intlayer.config` odczytuje `process.env`, rozszerzenie wczytuje pierwszy plik env znaleziony w projekcie, aby uruchamiać polecenia Intlayer.

- **Kolejność ładowania (wg priorytetu)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Bez destrukcji**: istniejące wartości `process.env` nie są nadpisywane.
- **Zakres**: pliki są odczytywane z katalogu projektu Intlayer. W monorepo każdy projekt używa własnych plików.

#### Wybór aktywnego środowiska

Otwórz paletę poleceń i uruchom `Intlayer: Select Environment`, a następnie wybierz środowisko (np. `development`, `staging`, `production`). Domyślnie jest to `development`.

## Często Zadawane Pytania

<FAQ>

<Question title="Jak znaleźć brakujące tłumaczenia w VS Code?">

Otwórz ikonę Intlayer na pasku aktywności. Plakietka liczy niekompletne słowniki, a **Missing Translations** wymienia każdy z brakującymi locales. Locales z `requiredLocales` są pokazywane jako błędy, pozostałe jako ostrzeżenia. Różdżka w wierszu uzupełnia braki przez AI.

</Question>

<Question title="Jak wyciągnąć zahardkodowane stringi do plików tłumaczeń w VS Code?">

Otwórz komponent React, Vue, Svelte lub Angular i użyj podpowiedzi `Extract · Ignore` na końcu linii, aby obsłużyć pojedynczy tekst, albo uruchom akcję extract, by przenieść wszystkie naraz do pliku treści. Aby znaleźć pozostałe komponenty, rozwiń **Not Extracted** w zakładce Intlayer.

</Question>

<Question title="Czy muszę instalować Intlayer LSP osobno, oprócz rozszerzenia VS Code?">

Nie. [Serwer językowy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md) jest dołączony do rozszerzenia i startuje sam, więc przejście do definicji, podglądy hover i uzupełnianie kluczy działają bez dodatkowej konfiguracji. `@intlayer/lsp` instaluj samodzielnie tylko dla innych edytorów lub agentów, takich jak Neovim, Helix czy Claude Code.

</Question>

</FAQ>
