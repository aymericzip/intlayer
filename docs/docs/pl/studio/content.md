---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Zarządzanie treścią w Intlayer Studio: słowniki i tłumaczenia"
description: "Twórz, edytuj, tłumacz, scalaj i usuwaj słowniki w Intlayer Studio, edytuj treść na stronie i porządkuj ją tagami, kolekcjami i wariantami."
keywords:
  - Słowniki
  - Tłumaczenia
  - Zarządzanie treścią
  - Edytor wizualny
  - Tagi
  - Kolekcje
  - Warianty
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Zarządzanie treścią w Intlayer Studio

Treść znajduje się w słownikach. Edytuj je z listy, tłumacz obok siebie albo edytuj bezpośrednio na swojej stronie.

| Strona                                                | Do czego służy                                |
| ----------------------------------------------------- | --------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Postęp tłumaczeń i braki                      |
| [/dictionary](https://studio.intlayer.org/dictionary) | Wyszukiwanie, tworzenie, edycja i usuwanie    |
| [/translate](https://studio.intlayer.org/translate)   | Tłumaczenie kilku słowników na jednej stronie |
| [/editor](https://studio.intlayer.org/editor)         | Edycja treści na działającej stronie          |

Wszystkie cztery używają środowiska wybranego na górnym pasku. Sprawdź je przed edycją.

> Członkowie projektu mogą tworzyć i edytować słowniki, ale tylko administratorzy mogą je usuwać. Recenzenci edytują tłumaczenia, ale nie język źródłowy. Zobacz [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md#role-w-projekcie).

## Spis treści

<TOC/>

## Dodawanie słowników

- **Z kodu**: uruchom [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/push.md).
- **Ze Studio**: otwórz [/dictionary](https://studio.intlayer.org/dictionary), kliknij **Utwórz** i wpisz klucz. Twoja aplikacja odczytuje słownik po tym kluczu.

<StudioView page="dictionary" highlight="create" />

## Zmiana kolejności kolumn listy

Przeciągnij nagłówek kolumny w lewo lub w prawo albo przeciągnij wiersz w menu **Kolumny**, jeśli lista je ma. Na klawiaturze ustaw fokus na nagłówku i naciśnij `Alt + Shift + ←` lub `→`. Przeglądarka zapamiętuje kolejność dla każdej listy.

## Import i eksport listy

Kliknij **Eksportuj JSON** na pasku narzędzi listy, aby pobrać jej elementy. Wybierz, co ma zawierać plik:

| Wybór                         | Eksportowane elementy                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| **Wszystkie dane**            | Wszystkie elementy ze wszystkich stron listy                                       |
| **Filtry strony**             | Elementy zgodne z wyszukiwaniem i filtrami. Widoczne, gdy któryś z nich jest użyty |
| **Zaznaczone**                | Zaznaczone wiersze. Widoczne, gdy zaznaczono co najmniej jeden wiersz              |
| **Ogranicz liczbę elementów** | Nie więcej niż podana liczba                                                       |

**Importuj JSON** odczytuje plik wyeksportowany z tej samej strony. Sprawdź liczbę elementów i kliknij **Importuj**. Istniejące elementy są aktualizowane, pozostałe dodawane i nic nie jest usuwane. Na koniec okno pokazuje elementy, których nie udało się zaimportować.

| Lista                        | Element jest aktualizowany, gdy zgadza się         | Wymagane do importu                     |
| ---------------------------- | -------------------------------------------------- | --------------------------------------- |
| Słowniki, kolekcje, warianty | ID albo klucz, item i wariant                      | Edycja treści, bez ograniczenia języków |
| Tagi                         | Klucz                                              | Edycja tagów                            |
| Glosariusz                   | Termin. Terminy z konfiguracji pozostają bez zmian | Edycja glosariusza                      |
| Funnele                      | Nazwa                                              | Edycja analytics                        |
| Rekordy tabeli               | ID                                                 | Edycja rekordów                         |

Tabele, assety, feature flagi i eksperymenty można eksportować, ale nie importować. Eksport assetów zawiera ich dane, a nie pliki obrazów.

## Edycja słownika

Kliknij słownik na [liście](https://studio.intlayer.org/dictionary) albo otwórz `/dictionary/<dictionary-key>`. Strona ma następujące karty:

- **Zawartość**: pola i ich tłumaczenia.
- **Szczegóły**: tytuł, opis, tagi, lokalizacja i typ.
- **Metadane**: dodatkowe dane, np. slug lub data.

Edytuj pola, a potem kliknij **Zapisz zmiany**. Najedź na przycisk, aby przejrzeć każdą zmianę przed zapisem. **Odrzuć zmiany** przywraca zapisaną wersję.

Twoja strona pokaże nową treść przy następnym buildzie albo od razu dzięki [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md).

## Tłumaczenie treści

- **Jeden słownik**: na karcie **Zawartość** ustaw filtr **Brakujące**, a potem wpisz tłumaczenia lub użyj przycisków AI, aby wypełnić wiersz lub kolumnę. Przed zapisem sprawdź wartości od AI.
- **Kilka słowników**: otwórz [/translate](https://studio.intlayer.org/translate), edytuj i kliknij **Zapisz wszystko**.
- **Automatycznie**: włącz [auto-uzupełnianie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md#konfiguracja-ai-i-auto-uzupełniania). Na górnym pasku pojawi się przycisk **Status tłumaczenia** pokazujący trwające zadania.

Tłumaczenie AI zużywa [kredyty AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/organization.md#sledzenie-kredytow-ai-i-pamieci) organizacji, chyba że projekt ma własny klucz AI.

<StudioView page="translate" />

## Ustawianie glosariusza

Otwórz [/glossary](https://studio.intlayer.org/glossary), aby wybrać, jak AI tłumaczy nazwy produktów i kluczowe terminy. Strona jest ukryta na pasku bocznym, dopóki nie zaznaczysz **Glosariusz** w **Widoczne sekcje**.

Kliknij **Dodaj termin**, a następnie wpisz tłumaczenie w każdym języku. Zaznacz **Nie tłumacz** dla terminu, który ma pozostać bez zmian, np. nazwy marki. **Znaczenie** pomaga AI, gdy słowo ma kilka znaczeń.

| Źródło           | Gdzie edytować                                                                                                                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio**       | Na tej stronie                                                                                                                                                                                                                   |
| **Konfiguracja** | W [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#konfiguracja-ai-(ai)>) w pliku `intlayer.config.ts`, a następnie uruchom `npx intlayer config push`. W Studio tylko do odczytu |

Jeśli oba źródła deklarują ten sam termin, wygrywa konfiguracja.

- **Administratorzy** dodają, edytują i usuwają terminy.
- **Członkowie** dodają i edytują terminy. Członek ograniczony do wybranych języków ma w nich uprawnienia recenzenta.
- **Recenzenci** edytują tłumaczenia w swoich językach, oprócz języka źródłowego. Mogą też dodać termin dla tych języków.

> Terminy dodane w Studio dotyczą tłumaczeń wykonywanych przez Intlayer: auto-fill oraz `intlayer fill` z kontem Intlayer. Jeśli uruchamiasz `fill` z `@intlayer/ai` i własnym kluczem, działa tylko glosariusz z konfiguracji.

Nowy termin nie zmienia istniejących tłumaczeń.

## Edycja treści na stronie

Otwórz [/editor](https://studio.intlayer.org/editor). Studio wyświetla Twoją aplikację: przytrzymaj tekst albo kliknij go z `Ctrl`/`⌘`, aby edytować jego słownik.

Strona wymaga URL aplikacji w [konfiguracji projektu](https://studio.intlayer.org/projects#configuration) oraz pakietu `@intlayer/editor` w aplikacji. Zobacz [instrukcję konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md#instalacja-pakietow-edytora-i-analityki).

<StudioView page="editor" />

## Usuwanie słowników

- **Jeden**: otwórz go i kliknij **Usuń słownik**, a potem przytrzymaj przycisk, aby potwierdzić.
- **Kilka**: zaznacz je na [liście](https://studio.intlayer.org/dictionary), kliknij **Usuń wybrane**, a potem przytrzymaj przycisk, aby potwierdzić.

Usunięcie słownika w Studio nie usuwa pliku `.content` z Twojego kodu.

## Scalanie duplikatów

Jeśli dwa słowniki mają ten sam klucz, nad [listą](https://studio.intlayer.org/dictionary) pojawia się przycisk **Scal**. Wybierz, który zachować: jego wartości mają pierwszeństwo, a drugi zostaje usunięty.

## Porządkowanie tagami, kolekcjami i wariantami

| Strona                                                | Do czego służy                                                                                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Grupowanie słowników i instrukcje dla AI, np. ton                                                                                                                   |
| [/collection](https://studio.intlayer.org/collection) | Zarządzanie listami elementów o jednym kluczu. Zobacz [Kolekcje](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Zarządzanie kilkoma wersjami tej samej treści. Zobacz [Warianty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md)    |

Te strony mogą być ukryte na pasku bocznym. Zobacz [Wyświetlanie ukrytej sekcji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md#wyswietlanie-ukrytej-sekcji).

## Przesyłanie obrazów

Otwórz [/assets](https://studio.intlayer.org/assets), kliknij **Prześlij obraz**, a potem **Kopiuj URL**, aby użyć obrazu w treści.

Użyj wyszukiwarki, aby znaleźć obraz po nazwie, a **Tryb wyświetlania** przełącza widok siatki i listy.

### Inny obraz dla każdego języka

W projekcie wielojęzycznym okno **Języki** otwiera się po każdym przesłaniu. Dla istniejącego obrazu kliknij ikonę **Języki** na jego karcie. Kliknij **Dodaj obraz** obok języka, aby ustawić obraz dla niego.

Kliknij **Powiększ** na obrazie, aby przejrzeć jego wersje: najpierw obraz domyślny, a potem każdy język, który możesz tam podmienić lub usunąć.

URL używany w treści się nie zmienia. Obraz jest wybierany w tej kolejności:

1. Parametr `locale` w adresie: `https://…/image.png?locale=fr`
2. Cookie `INTLAYER_LOCALE` odwiedzającego
3. Obraz domyślny

`fr-CA` używa obrazu dla `fr`, jeśli nie ma własnego. Jeśli URL był już używany przed dodaniem języka, cache może serwować poprzedni obraz nawet przez godzinę.

> Przeglądarka wysyła cookie tylko do domeny, dla której je ustawiono. Jeśli Twoja strona i API Intlayer są w różnych domenach (zawsze tak jest w wersji hostowanej), dodaj `?locale=` do URL.

## Często zadawane pytania

<FAQ>

<Question title="Dlaczego mojego słownika nie ma na liście?">

Sprawdź projekt i środowisko na górnym pasku, a potem filtry listy. Jeśli słownik istnieje tylko w kodzie, najpierw wypchnij go przez push.

</Question>
<Question title="Dlaczego nie mogę edytować lub zapisać słownika?">

Tworzenie i edycja słowników wymaga roli **Administrator** lub **Członek** w projekcie. Recenzenci mogą edytować tylko tłumaczenia, nie język źródłowy, a członek ograniczony do niektórych języków edytuje tylko je. Część pól jest też tylko do odczytu, bo pochodzi z kodu.

</Question>
<Question title="Czy użyć słownika, czy tabeli w bazie danych?">

Słowników używaj do tekstów interfejsu, a [tabel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md#słownik-czy-tabela?) do danych, takich jak produkty czy artykuły.

</Question>

</FAQ>

## Przydatne linki

- [Gdzie znaleźć wszystko w Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)
- [Konfiguracja Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md)
