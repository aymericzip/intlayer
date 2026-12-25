---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: własny hosting Intlayer Studio"
description: "Zainstaluj aplikację desktopową Intlayer lub hostuj Intlayer Studio samodzielnie w Dockerze, jako kontener all-in-one lub stos Docker Compose."
keywords:
  - CLI
  - Infrastruktura
  - Self-hosting
  - Aplikacja desktopowa
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Dodaj polecenie init infra"
author: aymericzip
---

# Polecenie Intlayer CLI Init Infra

## Opis

`init infra` konfiguruje Intlayer na Twoim komputerze: aplikację desktopową lub samodzielnie hostowane Studio. Pobiera instalator online (`https://intlayer.org/install.sh` w systemie macOS / Linux, `https://intlayer.org/install.ps1` w systemie Windows) i uruchamia go w Twoim terminalu, więc jego pytania i postęp widzisz bez zmian.

Polecenie pyta, jak chcesz uruchomić Intlayer, lub pozwala pominąć ten krok:

- **Aplikacja desktopowa**: pobiera natywny pulpit dla Twojego systemu operacyjnego i procesora, a następnie otwiera go lub instaluje. Komunikuje się z backendem Intlayer Cloud.
- **All-in-one Docker**: pulpit + API + MongoDB + Redis + MinIO w jednym kontenerze z jednym wolumenem. Zapisuje wygenerowane sekrety w `./intlayer.env` i pobiera `intlayer/cms-all`.
- **Docker Compose**: jeden kontener na usługę, dla skalowalnego self-hostingu. Zapisuje `docker-compose.yml` oraz `.env` w `./intlayer/` i pobiera obrazy.

CLI uruchamia instalator online zamiast ponownie implementować jego kroki, więc `npx intlayer init infra` oraz `curl -fsSL https://intlayer.org/install.sh | sh` wykonują tę samą instalację.

## Użycie

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

Ten sam krok jest oferowany na liście kontrolnej `npx intlayer init --interactive` w sekcji **Infrastruktura (aplikacja desktopowa / self-hosting)**.

## Opcje

- `-m, --mode <mode>` - Opcjonalnie, ale wymagane bez terminala. Pomija menu: `desktop`, `docker` (all-in-one) lub `compose`. Każda inna wartość kończy się błędem z listą tych trybów.

## Przykłady

### Wybierz tryb interaktywnie

```bash
npx intlayer init infra
```

### Zainstaluj aplikację desktopową

```bash
npx intlayer init infra --mode desktop
```

### Self-hosting w kontenerze all-in-one

```bash
npx intlayer init infra --mode docker
```

### Self-hosting za pomocą Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Przykładowy wynik

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Po podaniu domeny (na przykład `example.org`) instalator proponuje `https://studio.example.org` dla panelu i `https://back.example.org` dla API oraz zapisuje je w pliku środowiskowym. Opublikowany obraz panelu działa tylko na `localhost`, więc następnie każe zbudować obraz z repozytorium.

- [Własna domena](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md#custom-domain)

## Ustawienia instalatora

CLI przekazuje te zmienne środowiskowe do instalatora. Ustaw je przed uruchomieniem polecenia:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Zmienna                   | Domyślnie                 | Dotyczy   | Opis                                                                         |
| ------------------------- | ------------------------- | --------- | ---------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(zapytanie)_             | wszystkie | `desktop`, `docker` lub `compose`, przy uruchomieniu skryptu (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop   | Gdzie zapisywany jest instalator aplikacji                                   |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker    | Obraz all-in-one do pobrania                                                 |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker    | Gdzie zapisać plik środowiskowy                                              |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker    | Nazwa kontenera                                                              |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker    | Nazwany wolumen zamontowany w `/data`                                        |
| `INTLAYER_APP_PORT`       | `3000`                    | docker    | Port hosta dla pulpitu nawigacyjnego                                         |
| `INTLAYER_API_PORT`       | `3100`                    | docker    | Port hosta dla API                                                           |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker    | Port hosta dla konsoli MinIO                                                 |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose   | Gdzie zapisywane są `docker-compose.yml` i `.env`                            |
| `INTLAYER_SELFHOST_REF`   | `main`                    | oba       | Ref Git, z którego pobierany jest plik compose oraz szablon env              |

> Zmienne portów zmieniają wyłącznie stronę **hosta** w mapowaniu. Opublikowane obrazy mają `http://localhost:3000` i `http://localhost:3100` wkompilowane w bundle pulpitu, więc zachowaj wartości domyślne, chyba że budujesz własne obrazy.

- [przewodnik po self-hostingu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md#limitations)

## Wymagania

- **Aplikacja desktopowa** wymaga [Node.js](https://nodejs.org): aplikacja zawiera wbudowany serwer pulpitu i uruchamia go przy użyciu pliku binarnego `node` z systemu.
- **Tryby Docker** wymagają [Dockera](https://docs.docker.com/get-docker/) (Docker Desktop z backendem WSL 2 w systemie Windows). Tryb Compose wymaga także wtyczki `docker compose`.

## Uwagi

- Ponowne uruchomienie jest bezpieczne i służy też do aktualizacji: instalator nigdy nie nadpisuje istniejącego pliku środowiskowego, pobiera najnowsze obrazy i zachowuje sekrety.
- Instalator jest pobierany do katalogu tymczasowego i usuwany po zakończeniu, niezależnie od wyniku.
- Polecenie kończy się kodem wyjścia instalatora. Jeśli pobieranie się nie powiedzie, CLI wyświetla polecenie `curl … | sh` (lub `irm … | iex`), aby uruchomić instalator bezpośrednio.
- Tryby Docker wymagają usługi poczty do wysyłania wiadomości logowania. Instalator o nią pyta. Jeśli pominiesz pytanie lub uruchomisz go bez terminala (wszystkie pytania są wtedy pomijane), skonfiguruj Resend lub SMTP w wygenerowanym pliku środowiskowym: zobacz [Globalna usługa pocztowa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md#global-mailer).

## Powiązane

- [Przewodnik po self-hostingu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)
- [Zainicjuj Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
