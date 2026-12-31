---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Nawigacja w Intlayer Studio: gdzie znaleźć każdą stronę i ustawienie"
description: "Znajdź właściwy adres Intlayer Studio dla każdego zadania: klucz dostępu, członkowie, słowniki, zmiana środowiska, zmiana planu lub usunięcie konta."
keywords:
  - Intlayer Studio
  - Nawigacja
  - Pulpit
  - Klucze dostępu
  - Członkowie
  - Słowniki
  - Ustawienia konta
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Nawigacja w Intlayer Studio

Bezpośredni adres dla każdego zadania w [Intlayer Studio](https://studio.intlayer.org).

Hostujesz samodzielnie? Zamień `https://studio.intlayer.org` na swój URL. Ścieżki są takie same.

## Spis treści

<TOC/>

## Na początek: organizacja, projekt, środowisko

Studio ma trzy poziomy:

- **Organizacja** skupia członków, plan i projekty.
- **Projekt** zawiera treść, klucze dostępu i konfigurację jednej aplikacji.
- **Środowisko** (`production`, `staging`…) ma własną wersję treści projektu.

Adresy Studio nie zawierają nazwy projektu. **Każda strona pokazuje organizację, projekt i środowisko wybrane na górnym pasku**: jeśli link otwiera niewłaściwą treść, najpierw je sprawdź.

<StudioView page="overview" highlight="projects" />

## Znajdź stronę według zadania

### Konto

| Chcę…                              | Przejdź do                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| Zalogować się                      | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Utworzyć konto                     | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Zresetować zapomniane hasło        | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Zmienić nazwę, awatar lub hasło    | [/profile](https://studio.intlayer.org/profile)                                 |
| Włączyć 2FA lub dodać passkey      | [/profile](https://studio.intlayer.org/profile)                                 |
| Połączyć GitHub, GitLab lub Google | [/profile](https://studio.intlayer.org/profile), **Połączone konta**            |
| Usunąć konto                       | [/profile](https://studio.intlayer.org/profile), **Usuń konto** na dole         |

Zobacz [Zarządzanie kontem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/account.md).

### Projekt

| Chcę…                                         | Przejdź do                                                                    |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| Utworzyć, otworzyć lub zmienić nazwę projektu | [/projects](https://studio.intlayer.org/projects)                             |
| Utworzyć, odświeżyć lub usunąć klucz dostępu  | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Dodać członka do projektu i ograniczyć dostęp | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Zmienić języki lub URL aplikacji              | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Utworzyć, zmigrować lub usunąć środowisko     | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Użyć własnego klucza AI, włączyć auto-fill    | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Połączyć repozytorium Git, CI lub webhooki    | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Zobaczyć dzienne użycie AI i pamięć           | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Usunąć projekt                                | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Zobacz [Zarządzanie projektami](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md) i [Klucze dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md).

### Organizacja

| Chcę…                                     | Przejdź do                                                                        |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| Zmienić nazwę organizacji                 | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Zaprosić lub usunąć członka, zmienić rolę | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Zmienić plan, zobaczyć faktury            | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Zobaczyć kredyty AI i pamięć              | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Skonfigurować SSO                         | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Wysyłać e-maile przez własnego dostawcę   | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Usunąć organizację                        | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Zobacz [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md) oraz [Zarządzanie organizacją](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/organization.md).

### Treść

| Chcę…                                                | Przejdź do                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| Zobaczyć postęp tłumaczeń                            | [/](https://studio.intlayer.org), strona **Przegląd**        |
| Utworzyć, edytować lub usunąć słownik                | [/dictionary](https://studio.intlayer.org/dictionary)        |
| Otworzyć jeden słownik                               | `/dictionary/<dictionary-key>`                               |
| Tłumaczyć kilka słowników obok siebie                | [/translate](https://studio.intlayer.org/translate)          |
| Edytować treść bezpośrednio na stronie               | [/editor](https://studio.intlayer.org/editor)                |
| Zarządzać kolekcjami                                 | [/collection](https://studio.intlayer.org/collection)        |
| Zarządzać wariantami                                 | [/variants](https://studio.intlayer.org/variants)            |
| Dać AI instrukcje za pomocą tagów                    | [/tags](https://studio.intlayer.org/tags)                    |
| Ustawić glosariusz, którego trzyma się AI            | [/glossary](https://studio.intlayer.org/glossary)            |
| Przesłać obrazy                                      | [/assets](https://studio.intlayer.org/assets)                |
| Przeglądać tabele i rekordy                          | [/database](https://studio.intlayer.org/database)            |
| Importować lub eksportować rekordy                   | `/database/<table>`                                          |
| Importować lub eksportować dowolną inną listę w JSON | **Importuj JSON** i **Eksportuj JSON** na jej pasku narzędzi |
| Odczytać schemat tabeli                              | `/database/<table>/schema`                                   |
| Opróżnić lub usunąć tabelę                           | `/database/<table>/settings`                                 |

Zobacz [Zarządzanie treścią](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/content.md) i [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md).

### Wydania i pomiary

| Chcę…                                    | Przejdź do                                                                  | Przewodnik                                                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Przełączyć feature flag                  | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md)                         |
| Zobaczyć lub uruchomić test A/B          | [/experiments](https://studio.intlayer.org/experiments)                     | [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md)                                |
| Utworzyć test A/B                        | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md)                                |
| Zobaczyć odwiedzających, strony i języki | [/analytics](https://studio.intlayer.org/analytics)                         | [Analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)                                 |
| Zobaczyć cele wysłane przez `track()`    | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)                                 |
| Zbudować lejek konwersji                 | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md#lejki)                           |
| Usunąć dane analityczne                  | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md#usuwanie-danych)                 |
| Wyzerować wyniki testu A/B               | `/experiments/<experiment-key>/setup`                                       | [Testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md#zmiana-trwajacego-eksperymentu) |
| Przeskanować stronę pod kątem SEO i18n   | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                         |
| Edytować repozytorium GitHub online      | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                         |

## Poruszanie się po interfejsie

### Górny pasek

- **Menu organizacji, projektu i środowiska**: przełączaj się między nimi albo utwórz organizację lub projekt. Menu środowiska otwiera się tylko, gdy projekt ma ich kilka.
- **Menu aplikacji**: pojawia się, gdy `auth.applicationURL` zawiera kilka adresów URL. Wybiera ten, który otwierają edytor wizualny, skaner i link do witryny. Analytics ma własny filtr domeny.
- **Wyszukiwarka** (`Ctrl + K` lub `⌘ K`): otwiera dowolną stronę, słownik, tabelę bazy danych lub tag i zmienia motyw.
- **Pierścień użycia**: pozostałe kredyty AI i pamięć.
- **Asystent AI**: odpowiada na pytania o projekt i może wprowadzać zmiany, które najpierw zatwierdzasz.

Kliknij ikonę informacji obok tytułu strony (**O tej stronie**), aby zobaczyć, do czego służy, i otworzyć jej przewodnik.

Język i motyw Studio znajdują się na dole strony.

<StudioView page="assistant" />

### Pasek boczny

Pasek boczny grupuje strony w sekcje **Treść**, **Rozwój**, **Analizy** i **Ustawienia**.

- Kliknij **Wróć do wszystkich projektów**, aby opuścić bieżący projekt i zobaczyć listę. Stamtąd **Wróć do wszystkich organizacji** pokazuje organizacje.
- Kliknij e-mail na dole, aby otworzyć profil, dodać konto lub się wylogować.
- Najedź na słownik, tag, tabelę lub stronę edytora i otwórz **Więcej akcji**, aby przypiąć go lub zmienić nazwę. Przeciągaj elementy, aby zmienić kolejność.
- Otwórz słownik, tag, tabelę lub rekord i kliknij ikonę pinezki (**Przypnij do paska bocznego**), aby zachować go na pasku bocznym.
- Naciśnij `Alt + ←`, aby zwinąć pasek boczny.

<StudioView page="dictionary" />

### Wyświetlanie ukrytej sekcji

Domyślnie ukryte:

| Sekcja                                          | Jak ją wyświetlić                                                                                                                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baza danych, Warianty, Flagi funkcji, Testy A/B | Pojawiają się, gdy deklaruje je konfiguracja wysłana przez push. Aby pokazać je wcześniej, kliknij ikonę ustawień (**Widoczne sekcje**).                                     |
| Kolekcje, Tagi                                  | Pojawiają się, gdy słownik ich używa. Aby pokazać je wcześniej, użyj **Widoczne sekcje**.                                                                                    |
| Glosariusz                                      | Na początku zawsze ukryty. Aby go pokazać, użyj **Widoczne sekcje**.                                                                                                         |
| Edytor                                          | Pojawia się, gdy `editor.enabled` ma wartość `true` w konfiguracji wysłanej przez push. Aby pokazać go wcześniej, użyj **Widoczne sekcje**.                                  |
| IDE                                             | Pojawia się po połączeniu repozytorium GitHub w [/projects#repository](https://studio.intlayer.org/projects#repository). Aby pokazać je wcześniej, użyj **Widoczne sekcje**. |
| Zasoby                                          | Pojawiają się, gdy projekt ma zasób. Aby przesłać pierwszy, użyj **Widoczne sekcje**.                                                                                        |
| Skaner                                          | Pojawia się, gdy URL aplikacji projektu jest publiczny. Adresu `localhost` nie można przeskanować.                                                                           |
| Analityka                                       | Pojawia się, gdy `@intlayer/analytics` jest włączone w konfiguracji wysłanej przez push lub gdy zbierane są wizyty. Aby pokazać ją wcześniej, użyj **Widoczne sekcje**.      |

Sekcje **Słowniki** i **Tłumacz** są domyślnie widoczne. Aby ukryć jedną z nich, odznacz ją w **Widoczne sekcje**.

Uruchom `npx intlayer config push`, aby zaktualizować te ustawienia domyślne na podstawie `intlayer.config.ts`. Nadal możesz zaznaczyć lub odznaczyć dowolną sekcję w **Widoczne sekcje**: przeglądarka pamięta Twój wybór, dopóki push nie zmieni ustawień domyślnych.

Twoja rola również może ukryć sekcję: Baza danych, Flagi funkcji i Testy A/B wymagają odpowiedniego uprawnienia odczytu.

## Często zadawane pytania

<FAQ>

<Question title="Dlaczego /projects otwiera ustawienia jednego projektu zamiast listy?">

Wybrany jest projekt. Kliknij **Wróć do wszystkich projektów** na górze paska bocznego, aby zobaczyć listę.

</Question>
<Question title="Dlaczego po otwarciu linku trafiam na stronę projektu lub organizacji?">

Strona wymaga projektu, a żaden nie jest wybrany. Wybierz organizację, potem projekt i ponownie otwórz link.

</Question>
<Question title="Dlaczego przycisk jest nieaktywny lub brakuje sekcji?">

Twoja rola nie pozwala na tę akcję. Na przykład usuwanie projektu widzą tylko administratorzy projektu. Zobacz [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md).

</Question>

</FAQ>
