---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Znaczenie i18n: czym jest internacjonalizacja? (vs l10n)"
description: "i18n to skrót od internationalization: i, 18 liter, n. Co obejmuje, czym różni się od l10n, g11n i t9n, z przykładami kodu i typowymi pułapkami."
keywords:
  - i18n znaczenie
  - co oznacza i18n
  - czym jest i18n
  - i18n
  - i18n vs l10n
  - l10n
  - internacjonalizacja
  - lokalizacja
  - blog
  - tworzenie stron internetowych
  - wielojęzyczność
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Znaczenie i18n: czym jest internacjonalizacja i czym różni się od l10n

**i18n** to skrót od internationalization (internacjonalizacja): pierwsza litera i, ostatnia litera n i 18 liter pomiędzy nimi. Oznacza budowanie oprogramowania tak, aby można je było dostosować do dowolnego języka i regionu (teksty, daty, liczby, waluty, kierunek tekstu) bez zmiany jego kodu.

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Spis treści

<TOC/>

## Co oznacza i18n?

"i18n" to numeronim: słowo skrócone do pierwszej litery, liczby pominiętych liter i ostatniej litery. Programiści go używają, bo pełne słowo długo się pisze. Inne popularne numeronimy to l10n (localization, lokalizacja) i a11y (accessibility, dostępność).

W praktyce zinternacjonalizowana aplikacja trzyma teksty i formaty poza kodem. Zamiast etykiety zakodowanej na sztywno:

```jsx
<button>Submit</button>
```

komponent odczytuje klucz, a aplikacja ładuje odpowiedni słownik dla języka użytkownika:

```jsx
<button>{t("submit_button")}</button>
```

Aby dodać japoński, dodajesz japoński słownik, a komponent zostaje bez zmian.

## i18n vs l10n, g11n i t9n

| Termin | Skrót od             | Co obejmuje                                                                                                          | Przykład                                                                     |
| :----- | :------------------- | :------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- |
| i18n   | internationalization | Przygotowanie kodu na dowolny locale: wyodrębnione stringi, formatowanie zależne od locale, układ od prawej do lewej | Zastąpienie `<button>Submit</button>` przez `t("submit_button")`             |
| l10n   | localization         | Dostosowanie produktu do jednego locale: przetłumaczone teksty, lokalne formaty, obrazy, treści prawne               | Wydanie wersji francuskiej z "Envoyer" i datami w formacie dzień/miesiąc/rok |
| g11n   | globalization        | Ogólna strategia sprzedaży na kilku rynkach, łącząca i18n i l10n                                                     | Decyzja o wejściu do Niemiec i Japonii, a potem wykonanie pracy dla obu      |
| t9n    | translation          | Przekład tekstu z jednego języka na inny. To tylko część l10n                                                        | Przetłumaczenie "Submit" na "Envoyer"                                        |

i18n robi się raz, głównie po stronie programistów. l10n powtarza się dla każdego nowego locale, często robią to tłumacze. Pomyśl o i18n jak o budowie samochodu, w którym kierownica może być po dowolnej stronie, a o l10n jak o przeniesieniu kierownicy na prawą stronę, aby sprzedać samochód w Wielkiej Brytanii.

## Jak i18n wygląda w kodzie

Minimalna wersja, bez żadnej biblioteki:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Prawdziwe aplikacje potrzebują więcej: liczby mnogiej, lazy loadingu per strona i per locale, typowanych kluczy, routingu z locale. Tym zajmują się biblioteki i18n. Aby wybrać jedną dla swojego stacku:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_react_i18n_library.md)
- [Vue i Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_vue_i18n_library.md)
- [Svelte i SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Jak przetłumaczyć aplikację na wiele języków](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_translate_an_app.md)

## Co powinno być zinternacjonalizowane?

1. Teksty: nagłówki, treść, przyciski, placeholdery.
2. Komunikaty o błędach: "Invalid email address" po francusku staje się "Adresse e-mail non valide".
3. E-maile i powiadomienia: reset hasła, potwierdzenia zamówień, powiadomienia push.
4. Etykiety dostępności: tekst `alt` i wartości `aria-label`, aby czytniki ekranu mówiły w języku użytkownika.
5. Liczby: "1,000.50" w USA, "1.000,50" w Niemczech.
6. Waluty: zmienia się symbol, jego pozycja i separatory ("$1,000.50" vs "1.000,50 €"). Przeliczanie samej kwoty to decyzja cenowa, która leży poza i18n.
7. Jednostki: 68°F dla użytkowników z USA, 20°C dla większości pozostałych.
8. Kierunek tekstu: arabski i hebrajski czyta się od prawej do lewej, więc układ musi zostać odwrócony.
9. Daty i godziny: "12/25/2026, 3:00 PM" w USA, "25/12/2026 15:00" we Francji.
10. Strefy czasowe: webinar o 15:00 EST to 20:00 GMT dla widza w Londynie.

## Dlaczego i18n ma znaczenie

Osoby, które nie czytają po angielsku, mogą korzystać z Twojego produktu tylko wtedy, gdy mówi on w ich języku, a daty, ceny i jednostki w ich własnym formacie łatwiej odczytać poprawnie. Wyszukiwarki mogą też pozycjonować każdą wersję językową na jej własnym rynku, pod warunkiem że adresy URL, tagi `hreflang` i `<html lang>` są ustawione poprawnie. Zobacz [SEO i i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md) oraz [przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md).

- [SEO i i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md)
- [Przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md)

## Typowe wyzwania i18n

![ilustracja problemów i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Utrzymanie: każda zmiana treści musi trafić do każdego języka, inaczej wersje się rozjeżdżają.
- Konkatenacja stringów: `"Hello, " + username + "!"` psuje się w językach o innym szyku zdania. Używaj placeholderów, takich jak `Hello, {username}!`.
- Liczba mnoga: angielski ma dwie formy, arabski sześć, japoński jedną. Używaj ICU MessageFormat albo API liczby mnogiej swojej biblioteki. Zobacz [format komunikatów ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/icu_message_format.md).
- Długość tekstu: niemieckie stringi często są dłuższe od angielskich, więc przyciski o stałej szerokości się przepełniają.
- Kodowanie: używaj wszędzie UTF-8, inaczej alfabety niełacińskie zamieniają się w krzaczki.
- Zmiana języka: użytkownicy oczekują, że zmienią język bez przeładowania aplikacji i ponownego logowania.
- Obsługa RTL (od prawej do lewej): dodanie RTL na późnym etapie oznacza przebudowę układu.
- Znaczenie kulturowe: ikony, kolory i gesty nie wszędzie znaczą to samo.

- [Format komunikatów ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/icu_message_format.md)

## Dobre praktyki

- Planuj i18n od pierwszego commita. Dodawanie go później oznacza polowanie na zakodowane na sztywno stringi w całym codebase.
- Używaj biblioteki. Liczba mnoga, interpolacja i formatowanie to rozwiązane problemy.
- Nie zostawiaj w komponentach żadnego tekstu zakodowanego na sztywno. Może to wymuszać reguła lintera.
- Do dat, liczb, walut i list używaj API `Intl` zamiast formatować ręcznie. Zobacz [formatowanie dat, godzin i liczb](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/date_time_number_formatting_locales.md).
- Wyłapuj brakujące tłumaczenia w CI, zanim dotrą do użytkowników. Zobacz [wykrywanie brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md).
- Daj tłumaczom kontekst: zrzuty ekranu, edytor wizualny albo środowisko podglądu zapobiegają tłumaczeniom, które nie pasują do UI.

- [Formatowanie dat, godzin i liczb](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/date_time_number_formatting_locales.md)
- [Wykrywanie brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md)

## Pliki tłumaczeń czy CMS

Na blogu lub stronie marketingowej CMS, taki jak WordPress, Wix czy Drupal, zwykle obsługuje wiele języków od ręki. W aplikacji z logiką biznesową treści zazwyczaj żyją w plikach tłumaczeń wewnątrz codebase, zarządzanych przez bibliotekę i18n.

Pliki tłumaczeń mają jedną wadę: zmiana treści wymaga zmiany w kodzie i deployu. Przeniesienie treści do headless CMS rozwiązuje ten problem, ale niesie własne koszty:

- Nie każdy CMS dobrze obsługuje wiele języków, więc mnożą się wtyczki i obejścia.
- Locale konfiguruje się dwa razy: raz w CMS, raz w aplikacji.
- Treści podzielone między CMS a kod trudniej utrzymać w spójności.
- Płatne plany CMS i dodatki i18n kosztują.

Wybieraj w zależności od tego, kto edytuje treści. Jeśli programiści, pliki w repozytorium wystarczą. Jeśli zespół contentowy, zaplanuj CMS albo edytor połączony z Twoimi plikami tłumaczeń.

## Najczęściej zadawane pytania

<FAQ>

<Question title="Od czego jest skrót i18n?">

Od internationalization (internacjonalizacja). "18" zastępuje 18 liter między pierwszym "i" a ostatnim "n".

</Question>

<Question title="Jak się wymawia i18n?">

Zwykle czyta się to "i-osiemnaście-n" (po angielsku "i-eighteen-n"). Niektórzy po prostu mówią "internacjonalizacja".

</Question>

<Question title="Jaka jest różnica między i18n a l10n?">

i18n przygotowuje kod do obsługi dowolnego locale. l10n (lokalizacja) dostosowuje produkt do jednego konkretnego locale: tłumaczy teksty i stosuje lokalne formaty.

</Question>

<Question title="Czy i18n to to samo co tłumaczenie?">

Nie. Tłumaczenie (t9n) dotyczy tylko tekstu. i18n obejmuje też liczbę mnogą, daty, liczby, waluty, kierunek tekstu i strukturę kodu, która pozwala to wszystko podmieniać.

</Question>

<Question title="Czy można dodać i18n do istniejącej aplikacji później?">

Tak, ale kosztuje to więcej niż uwzględnienie go od początku: trzeba znaleźć i wyodrębnić każdy string zakodowany na sztywno, a układy zbudowane pod jeden język często wymagają przeróbek pod dłuższe teksty lub pisma od prawej do lewej.

</Question>

</FAQ>
