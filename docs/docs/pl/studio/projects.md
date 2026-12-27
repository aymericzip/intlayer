---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Zarządzanie projektami Intlayer Studio: środowiska, Git i ustawienia"
description: "Utwórz projekt Intlayer Studio, zmień języki i URL aplikacji, dodaj środowiska, połącz repozytorium Git, skonfiguruj AI i usuń projekt."
keywords:
  - Projekt
  - Środowiska
  - Repozytorium Git
  - Konfiguracja
  - Webhooki
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Zarządzanie projektami w Intlayer Studio

Projekt zawiera treść, klucze dostępu i konfigurację jednej aplikacji.

Osobny projekt dla każdej aplikacji rozdziela analitykę, feature flags i klucze dostępu. Projekty mogą [współdzielić słowniki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#projectids-string).

**Gdzie:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Strona pokazuje ustawienia wybranego projektu, z sekcjami na pasku bocznym, albo listę projektów, gdy żaden nie jest wybrany. Aby wrócić do listy, kliknij **Wróć do wszystkich projektów** na pasku bocznym.

## Spis treści

<TOC/>

## Wyszukiwanie projektu

Przeszukaj listę po nazwie i kliknij projekt, aby go otworzyć. Aby przełączyć się z innej strony, otwórz menu projektu na górnym pasku.

Logo obok nazwy to framework projektu. W przypadku TanStack Start jest to biblioteka UI: React lub Solid. Studio wykrywa je i robi zrzut ekranu projektu, gdy URL aplikacji zostaje ustawiony lub zmieniony. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/configuration.md) odczytuje je z `package.json`. Do tego czasu Studio pokazuje pierwszą literę nazwy.

## Tworzenie projektu

Kliknij **Utwórz projekt** na liście albo otwórz menu projektu na górnym pasku i kliknij **Utwórz nowy projekt**. Następnie:

- **Zaimportuj repozytorium Git**: Studio znajdzie Twój `intlayer.config` i utworzy na jego podstawie projekt.
- **Zacznij od pustego projektu**: wpisz nazwę.

Nazwa w stylu repozytorium zmienia się w czytelną: `intlayer-vite-react-template` daje **Intlayer Vite React Template**. Aby zmienić nazwę projektu, otwórz [/projects#general](https://studio.intlayer.org/projects#general).

Liczba projektów zależy od [planu](https://studio.intlayer.org/pricing). Następnie [utwórz klucz dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md), aby podłączyć aplikację.

## Zmiana konfiguracji

**Gdzie:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Ta sekcja zawiera języki, adresy URL aplikacji i ustawienia AI projektu. Aby je zaktualizować:

- Wypchnij je z kodu przez [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/configuration.md).
- Jako administrator projektu użyj przycisków sekcji: **Edytuj konfigurację**, **Prześlij plik konfiguracyjny** lub **Importuj z repozytorium**. Pojawiają się, gdy projekt ma konfigurację.

<StudioView page="projects#configuration" highlight="locales" />

[Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/content.md#edycja-tresci-na-stronie) wymaga URL aplikacji.

## Korzystanie ze środowisk

**Gdzie:** [/projects#general](https://studio.intlayer.org/projects#general), w sekcji **Środowiska**

Każde środowisko ma własną treść. `production` zawsze istnieje i nie można go usunąć. Tylko administratorzy projektu mogą tworzyć, migrować i usuwać środowiska.

- **Tworzenie**: kliknij **Dodaj środowisko**, wpisz nazwę, np. `staging`, i kliknij **Utwórz**.
- **Przełączanie**: wybierz je na liście albo użyj menu środowiska na górnym pasku.
- **Ustawianie URL**: kliknij ikonę ołówka i wpisz, gdzie działa aplikacja, np. `https://my-app-staging.vercel.app`. Analityka, edytor wizualny i żądania z przeglądarki używające klucza publicznego działają wtedy w tej domenie. Bez URL środowisko używa adresu projektu.
- **Kopiowanie treści**: kliknij **Migruj**, wybierz źródło i cel, a potem co skopiować. **Uzupełnij tylko brakujące** zachowuje istniejącą treść celu, **Nadpisz wszystko** ją zastępuje.
- **Usuwanie**: kliknij ikonę kosza, a potem przytrzymaj przycisk, aby potwierdzić. Treść i ustawienia środowiska zostaną utracone.

W CLI `--env staging` ładuje `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` zapisuje konfigurację w środowisku, w tym `auth.applicationURL`. Ustawienia projektu się nie zmieniają.

<StudioView page="projects#general" highlight="environments" />

## Konfiguracja AI i auto-uzupełniania

**Gdzie:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Użyj OpenRouter**: uruchamiaj funkcje AI na własnym kluczu i modelu OpenRouter. Przestają wtedy zużywać kredyty AI z Twojego planu.
- **Auto-uzupełnianie przy push**: automatycznie tłumaczy brakującą treść po zmianie słownika.

<StudioView page="projects#ai" highlight="auto-fill" />

Aby tłumaczyć z poziomu bazy kodu, zobacz [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md).

## Połącz repozytorium Git

**Gdzie:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio obsługuje GitHub, GitLab (także samodzielnie hostowany), Bitbucket, Codeberg i Gitee. Kliknij dostawcę: jeśli konto nie jest jeszcze połączone, od razu otworzy się strona autoryzacji. Następnie wybierz repozytorium. Jeśli zawiera jeden plik konfiguracyjny Intlayer, Studio użyje go bez pytania.

Po połączeniu okno dialogowe proponuje utworzenie [klucza dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md), jeśli projekt nie ma żadnego.

Możesz też:

- **Zmienić gałąź**: edytuj **Gałąź** w połączonym repozytorium i kliknij **Zapisz**. Gałąź musi zawierać plik konfiguracyjny.
- **Commituj zmiany z Studio do repozytorium**: gdy słownik z lokalizacją `hybrid` jest edytowany w Studio, jego plik `.content` jest aktualizowany i commitowany.
- **Używaj kodu komponentów jako kontekstu tłumaczenia**: gdy Studio tłumaczy słownik wyodrębniony przez [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md), AI otrzymuje kod komponentu z repozytorium, więc wie, gdzie wyświetla się każdy tekst. Klasy CSS są usuwane, a wykryte sekrety maskowane. Domyślnie włączone.
- **Skonfiguruj CI**: sprawdź, czy repozytorium ma workflow CI, i dodaj taki, który buduje aplikację po zmianie treści.
- **Dodaj webhook**: wywołaj Vercel, Netlify lub własny pipeline po zmianie treści.

<StudioView page="projects#repository" highlight="provider" />

Zobacz [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md).

## Śledzenie użycia projektu

**Gdzie:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Użycie AI**: kredyty, tokeny i żądania z ostatnich 7, 30 lub 90 dni, dzień po dniu. Wywołania na własnym kluczu AI liczą się w tokenach, ale nie w kredytach.
- **Funkcje**, **Modele** i **Klucze dostępu** dzielą to użycie. Członkowie widzą tylko klucze dostępu, które sami utworzyli.
- **Członkowie** pokazuje użycie każdego członka, tylko administratorom.
- **Pamięć**: rozmiar tabel bazy danych i zasobów projektu oraz to, co zostało w planie organizacji. Instancja hostowana samodzielnie nie ma limitu, więc sekcja jest ukryta.

Administratorzy organizacji mogą przełączyć widok z **Projekt** na **Organizacja**, aby zobaczyć wszystkie projekty razem.

<StudioView page="projects#usage" />

## Usuwanie projektu

> [!WARNING]
> Tej operacji nie można cofnąć. Usuwane jest wszystko w projekcie, we wszystkich środowiskach: słowniki, tagi, zasoby i ich pliki, tabele bazy danych, feature flags, eksperymenty, analityka, klucze dostępu i ustawienia.

Tę sekcję widzą tylko administratorzy projektu.

1. Otwórz [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) i kliknij **Usuń projekt**.
2. Sprawdź listę tego, co zostanie usunięte razem z projektem.
3. Wpisz nazwę projektu albo skopiuj ją przyciskiem i wklej.
4. Przytrzymaj **Usuń**, aby potwierdzić.

Słownik współdzielony z innymi projektami zostaje zachowany. Jest usuwany tylko z tego projektu. Konta członków projektu również zostają.

<StudioView page="projects#danger-zone" highlight="delete" />

## Przydatne linki

- [Gdzie znaleźć wszystko w Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)
- [Klucze dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md)
- [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md)
- [Referencja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
