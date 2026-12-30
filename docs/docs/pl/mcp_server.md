---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Serwer MCP Intlayer dla asystentów AI"
description: "Podłącz serwer MCP Intlayer do Cursor, VS Code lub Claude Desktop, aby asystent AI czytał dokumentację i pomagał skonfigurować Intlayer."
keywords:
  - Serwer MCP
  - Zarządzanie Serwerem
  - Optymalizacja
  - Intlayer
  - Dokumentacja
  - Konfiguracja
  - Funkcje
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Narzędzia Studio są wyświetlane dopiero po połączeniu z Intlayer Studio. Dodano narzędzia administratora platformy"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Dodano narzędzia logowania sesją, kluczy dostępu i publikacji konfiguracji"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Dodano narzędzia analityczne i uwierzytelnianie kluczem dostępu na serwerze zdalnym"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Dodano konfigurację ChatGPT. Dodano konfigurację Claude Desktop. Dodano transport Streamable HTTP i zdalny serwer"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Serwer Intlayer MCP

**Serwer Intlayer MCP (Model Context Protocol)** zapewnia wsparcie IDE oparte na AI, dostosowane do ekosystemu Intlayer.

## Konfiguracja przez Intlayer CLI (zalecane)

Intlayer zapewnia polecenie CLI do automatycznej konfiguracji serwera MCP w Twoim projekcie.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

To polecenie:

1. Zapyta, której platformy używasz (Cursor, VS Code, Claude Code itp.).
2. Zapyta, której metody transportu chcesz użyć (serwer lokalny (stdio) lub serwer zdalny (Streamable HTTP)).
3. Zaktualizuje plik konfiguracyjny (np. `.cursor/mcp.json`, `.vscode/mcp.json` lub `.mcp.json` dla Claude Code).

## Gdzie mogę go używać?

- W nowoczesnych środowiskach programistycznych, takich jak **Cursor**, **VS Code** oraz w każdym IDE obsługującym protokół MCP.
- W Twoim ulubionym asystencie AI, takim jak **Claude Desktop**, **Gemini**, **ChatGPT** i inne.

## Dlaczego warto używać Serwera Intlayer MCP?

Włączając Serwer Intlayer MCP w swoim IDE, zyskujesz:

- **Dokumentację świadomą kontekstu**
  Serwer MCP ładuje i udostępnia dokumentację Intlayer. Przyspiesza to konfigurację, migracje i inne działania.
  Zapewnia to, że sugestie kodu, opcje poleceń oraz wyjaśnienia są zawsze aktualne i odpowiednie.

- **Inteligentną integrację CLI**
  Uzyskaj dostęp i uruchamiaj polecenia Intlayer CLI bezpośrednio z interfejsu swojego IDE. Korzystając z serwera MCP, możesz pozwolić swojemu asystentowi AI na wykonywanie poleceń takich jak `intlayer dictionaries build` w celu aktualizacji słowników lub `intlayer dictionaries fill` do uzupełniania brakujących tłumaczeń.

> Pełną listę poleceń i opcji znajdziesz w [dokumentacji Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

- **Dostęp do Studio i analityki**
  Po zalogowaniu asystent może skonfigurować Twój projekt Intlayer Studio, zarządzać jego słownikami i analizować odbiorców: ruch według locale i strony, ekspozycję treści, konwersje i testy A/B.

## Serwer lokalny (stdio) vs Serwer zdalny (Streamable HTTP)

Serwer MCP można używać na dwa sposoby:

- Serwer lokalny (stdio)
- Serwer zdalny (Streamable HTTP)

### Serwer lokalny (stdio) (zalecany)

Intlayer udostępnia pakiet NPM, który można zainstalować lokalnie na swoim komputerze. Może być on zainstalowany w Twoim ulubionym IDE, takim jak VS Code, Cursor, a także w lokalnej aplikacji asystenta, takiej jak ChatGPT, Claude Desktop itp.

Ten serwer jest zalecanym sposobem korzystania z serwera MCP, ponieważ integruje wszystkie funkcje serwera MCP, w tym narzędzia CLI.

### Serwer zdalny (Streamable HTTP)

Intlayer hostuje go pod adresem https://mcp.intlayer.org z transportem Streamable HTTP. Jest publiczny, darmowy i nie wymaga uwierzytelniania.

Nie ma narzędzi CLI, autouzupełniania AI itp. Bez poświadczeń działają tylko narzędzia dokumentacji. Wyślij klucz dostępu, aby korzystać także z narzędzi Studio i analityki, zobacz [Narzędzia analityczne](#narzedzia-analityczne).

> Ze względu na koszty hostingu serwera, dostępność serwera zdalnego nie może być gwarantowana. Ograniczamy liczbę jednoczesnych połączeń. Zalecamy korzystanie z lokalnego serwera (stdio) jako metody transportu dla najbardziej niezawodnego doświadczenia.

## Setup via Intlayer VS Code extension

1. Otwórz paletę komend (Ctrl+Shift+P lub Cmd+Shift+P).
2. Wpisz `Intlayer: Setup MCP`
3. Wybierze platformę, której używasz (np. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` itp.).
4. Wybierz MCP do zainstalowania (stdio, Streamable HTTP)
5. Naciśnij Enter.

## Konfiguracja ręczna

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Konfiguracja w Cursor

Postępuj zgodnie z [oficjalną dokumentacją](https://docs.cursor.com/context/mcp), aby skonfigurować serwer MCP w Cursor.

W katalogu głównym projektu dodaj następujący plik konfiguracyjny `.cursor/mcp.json`:

#### Lokalny serwer (stdio) (zalecany)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Serwer zdalny (Streamable HTTP)

Skieruj klienta MCP na hostowaną usługę:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

Z `@latest` `npx` przy każdym starcie pobiera najnowszą opublikowaną wersję zamiast używać kopii z cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Konfiguracja w VS Code

Postępuj zgodnie z [oficjalną dokumentacją](https://code.visualstudio.com/docs/copilot/chat/mcp-servers), aby skonfigurować serwer MCP w VS Code.

Aby korzystać z serwera Intlayer MCP w VS Code, musisz go skonfigurować w ustawieniach workspace lub użytkownika.

#### Lokalny serwer (stdio) (zalecane)

Utwórz plik `.vscode/mcp.json` w katalogu głównym projektu:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Serwer zdalny (Streamable HTTP)

Skieruj klienta MCP na hostowaną usługę:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Konfiguracja w ChatGPT

#### Serwer zdalny (Streamable HTTP)

Postępuj zgodnie z [oficjalną dokumentacją](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server), aby skonfigurować serwer MCP w ChatGPT.

1. Przejdź do [panelu promptów](https://platform.openai.com/prompts)
2. Kliknij `+ Create`
3. Kliknij `Tools (Create or +)`
4. Wybierz `MCP Server`
5. Kliknij `Add new`
6. Wypełnij następujące pola:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Kliknij `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Konfiguracja w Claude Desktop

Postępuj zgodnie z [oficjalną dokumentacją](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server), aby skonfigurować serwer MCP w Claude Desktop.

Ścieżka do pliku konfiguracyjnego:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Lokalny serwer (stdio) (zalecane)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Serwer zdalny (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Konfiguracja w Claude Code (CLI)

Postępuj zgodnie z [oficjalną dokumentacją](https://modelcontextprotocol.io/quickstart/user), aby skonfigurować serwer MCP w Claude Code.

#### Lokalny serwer (stdio) (rekomendowany)

Aby połączyć serwer Intlayer MCP z Claude Code za pomocą stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Serwer zdalny (Streamable HTTP)

Aby połączyć serwer Intlayer MCP z Claude Code przy użyciu Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Korzystanie z serwera MCP przez CLI

Możesz również uruchomić serwer Intlayer MCP bezpośrednio z linii poleceń do testowania, debugowania lub integracji z innymi narzędziami.

```bash
# Instalacja globalna
npm install -g @intlayer/mcp

# Lub użycie bezpośrednio przez npx (zalecane)
npx @intlayer/mcp
```

## Konfiguracja Intlayer Studio z poziomu asystenta

Na serwerze lokalnym asystent może zalogować się w Twoim imieniu i połączyć aplikację z Intlayer Studio. Poproś na przykład:

> Zaloguj mnie do Intlayer Studio, utwórz projekt dla tej aplikacji, połącz ją, a potem opublikuj jej konfigurację i treści.

| Narzędzie                                        | Do czego służy                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Logowanie przez przeglądarkę. Sesja trwa 2 godziny i jest współdzielona z CLI    |
| `intlayer-session-get`                           | Pokazuje zalogowanego użytkownika oraz wybraną organizację, projekt i środowisko |
| `intlayer-organization-select`                   | Praca w innej organizacji                                                        |
| `intlayer-cms-project-create`, `-select`         | Tworzenie lub wybór projektu                                                     |
| `intlayer-cms-environment-create`, `-select`     | Tworzenie lub wybór środowiska                                                   |
| `intlayer-access-key-create`, `-list`, `-delete` | Zarządzanie kluczami dostępu projektu                                            |
| `intlayer-config-push`                           | Publikacja lokalnej konfiguracji: locale, edytor, feature flags                  |
| `intlayer-push`                                  | Publikacja lokalnych treści                                                      |
| `intlayer-logout`                                | Usuwa sesję z Twojego komputera                                                  |

`intlayer-access-key-create` zapisuje `INTLAYER_CLIENT_ID` i `INTLAYER_CLIENT_SECRET` w pliku środowiskowym aplikacji, dodaje ten plik do `.gitignore` i włącza poświadczenia w `intlayer.config`. Secret nie jest pokazywany w rozmowie. Domyślnie klucz może czytać i zapisywać treści, konfigurację i feature flags, ale nie może ich usuwać.

Tak wybrane organizacja, projekt i środowisko dotyczą tylko sesji: Twój dashboard się nie zmienia. CLI współdzieli sesję, więc `intlayer push` używa ostatnio wybranego środowiska. Dodaj `--env production`, aby wrócić na produkcję.

> Sesja ma te same uprawnienia co Twoje konto, z wyjątkiem usuwania projektów i organizacji.

### Które narzędzia są wyświetlane

Aby nie obciążać kontekstu asystenta, serwer wyświetla tylko narzędzia, których może użyć:

- **Bez połączenia ze Studio**: dokumentacja, lokalne narzędzia CLI oraz `intlayer-login` na serwerze lokalnym.
- **Po połączeniu** przez sesję lub klucz dostępu: także treści, projekty, klucze dostępu, analityka, baza danych, feature flags, `intlayer-push` i `intlayer-pull`.

Lista aktualizuje się po zalogowaniu lub wylogowaniu. Jeśli klient nie pokazuje nowych narzędzi, połącz ponownie serwer MCP.

Na serwerze zdalnym `intlayer-login` nie jest dostępne. Wyślij token sesji w nagłówku `Authorization: Bearer <session-token>` lub użyj klucza dostępu. `intlayer-access-key-create` zwraca wtedy secret w rozmowie.

## Narzędzia administratora platformy

Te narzędzia są przeznaczone dla administratorów platformy, na przykład w instancji self-hosted. Są wyświetlane tylko na serwerze lokalnym, gdy administrator zaloguje się przez `intlayer-login`. Działa też klucz dostępu administratora, jeśli ma uprawnienie `user:admin`.

| Narzędzie                             | Do czego służy                                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Lista kont, od najnowszych rejestracji                                                       |
| `intlayer-admin-user-deletion-impact` | Podgląd sesji, przestrzeni roboczych i projektów usuwanych razem z kontem                    |
| `intlayer-admin-user-sessions-revoke` | Wylogowanie konta ze wszystkich przeglądarek i CLI                                           |
| `intlayer-admin-user-delete`          | Trwałe usunięcie konta, jego sesji i przestrzeni roboczych, z których nikt inny nie korzysta |

Zamknięcie sesji i usunięcie konta wymagają adresu e-mail konta i powodu. Serwer zapisuje je razem z administratorem, który o to poprosił. Własnego konta, innych administratorów i kont z aktywną subskrypcją nie można usunąć w ten sposób.

## Narzędzia analityczne

Serwer odpowiada na pytania takie jak „które locale urosły w tym miesiącu?”, „na jakie strony trafiają odwiedzający z Francji?” czy „dlaczego konwersje spadły w zeszłym tygodniu?” na podstawie analityki zbieranej przez Twój projekt Intlayer Studio.

| Narzędzie                                | Do czego służy                                                                                           |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Lista dostępnych wymiarów i metryk, retencja danych, locale i eksperymenty A/B                           |
| `intlayer-analytics-run-report`          | Odsłony, odwiedzający, strony wejścia, ekspozycja treści i konwersje według daty, locale, strony…        |
| `intlayer-analytics-run-realtime-report` | Aktywność z ostatnich 60 minut                                                                           |
| `intlayer-analytics-list-annotations`    | Datowane zdarzenia wyjaśniające zmianę: edycje treści, commity w repozytorium, nowe locale, eksperymenty |
| `intlayer-analytics-page-flow`           | Ścieżki nawigacji od wybranej strony                                                                     |

Raporty zawierają wyłącznie zagregowane, anonimowe dane. Wszystkie daty są w UTC.

### Lejki

Lejek śledzi wizyty przez kolejne kroki, z których każdy osiąga się przez stronę lub cel `track()`.

| Narzędzie                 | Do czego służy                                                              |
| ------------------------- | --------------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Lista zapisanych lejków i ich kroków                                        |
| `intlayer-funnel-targets` | Lista stron i celów `track()`, których można użyć w kroku                   |
| `intlayer-funnel-report`  | Konwersja, mediana czasu i wyjścia dla każdego kroku, według języka i kraju |
| `intlayer-funnel-create`  | Zapisanie lejka, widocznego na stronie **Analytics** w dashboardzie         |
| `intlayer-funnel-update`  | Zmiana nazwy lejka lub zastąpienie jego kroków                              |
| `intlayer-funnel-delete`  | Usunięcie zapisanego lejka                                                  |

Tworzenie, zmiana i usuwanie lejka wymaga uprawnienia **ANALYTICS : WRITE**.

### Uwierzytelnianie

Na serwerze lokalnym zaloguj się przez `intlayer-login`. Aby uzyskać trwały dostęp, utwórz klucz dostępu w dashboardzie projektu (**Project settings > Access keys**) i włącz uprawnienie **ANALYTICS : READ**. Zostaw tylko te uprawnienia, których potrzebuje asystent.

<Tabs>
  <Tab label="Serwer lokalny (stdio)" value="local-server">

Ustaw poświadczenia jako zmienne środowiskowe serwera:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Serwer zdalny (Streamable HTTP)" value="remote-server">

Wyślij poświadczenia jako nagłówki:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Nie wklejaj client secret na czacie: zostałby zapisany w historii rozmowy.

## Często Zadawane Pytania

<FAQ>

<Question title="Czy potrzebuję konta Intlayer, aby używać serwera MCP?">

Do podstaw nie. Bez logowania możesz przeszukiwać dokumentację, a lokalny serwer uruchamia też narzędzia CLI, takie jak build i content test. Narzędzia Studio i analytics wymagają `intlayer-login` lub klucza dostępu. Tłumaczenie przez `intlayer-fill` wymaga dostępu do AI, czyli własnego klucza API dostawcy lub konta Intlayer.

</Question>

<Question title="Czy asystent AI może przetłumaczyć moją aplikację przez serwer MCP Intlayer?">

Tak, na serwerze lokalnym. Narzędzie `intlayer-fill` tłumaczy brakującą treść i możesz je ograniczyć kluczem słownika, plikiem, locale wyjściowym lub zmianami git. Zapisuje do plików treści, więc potem przejrzyj diff. Poproś asystenta o uruchomienie `intlayer-content-test`, aby zobaczyć, czego jeszcze brakuje. Zobacz [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md).

</Question>

<Question title="Czym różni się serwer MCP Intlayer od Agent Skills?">

Serwer MCP to działający proces udostępniający narzędzia, które asystent może wywoływać: wyszukiwanie w dokumentacji, polecenia CLI i akcje Studio. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) to pliki instrukcji kopiowane do projektu, które wyjaśniają, jak pisać kod Intlayer dla Twojego frameworka. Dobrze się uzupełniają.

</Question>

</FAQ>
