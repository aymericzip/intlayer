---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Czym jest system zarządzania tłumaczeniami (TMS)? Przewodnik 2027"
description: "Co robi system zarządzania tłumaczeniami, jak rozliczają się TMS, które są open source i kiedy zespół deweloperski tłumaczący z AI może się bez niego obejść."
keywords:
  - system zarządzania tłumaczeniami
  - TMS
  - co to jest TMS
  - open source system zarządzania tłumaczeniami
  - oprogramowanie do zarządzania tłumaczeniami
  - darmowy TMS
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Czym jest system zarządzania tłumaczeniami i czy nadal go potrzebujesz?

System zarządzania tłumaczeniami (TMS, translation management system) to oprogramowanie, które przechowuje teksty produktu we wszystkich językach, wysyła je do tłumaczy lub do tłumaczenia maszynowego i odsyła przetłumaczone pliki do produktu. Stoi między kodem, w którym używane są stringi, a ludźmi, którzy je tłumaczą.

Przez dwadzieścia lat ta warstwa pośrednia była konieczna: tłumacze nie mogli pracować w repozytorium Git, a tłumaczenie było na tyle wolne i drogie, że wymagało osobnego workflow. Duże modele językowe sprawiły, że tłumaczenie jest teraz szybkie i tanie, co odbiera temu workflow sporą część racji bytu. Poniżej: co dziś robi TMS, jak się za niego płaci, które są open source i kiedy zespół deweloperski może go pominąć.

## Spis treści

<TOC/>

## Co robi TMS

Większość TMS obsługuje te same zadania:

- Synchronizacja z kodem: CLI lub integracja z Gitem wysyła stringi źródłowe na platformę i pobiera tłumaczenia jako pliki lub pull requesty.
- Edytor dla tłumaczy: jeden string naraz, z tekstem źródłowym, komentarzami, zrzutami ekranu lub podglądem strony na żywo.
- Pamięć tłumaczeń i glosariusz: już przetłumaczone zdania są używane ponownie, a uzgodnione terminy są wymuszane.
- Tłumaczenie maszynowe i AI: pierwszy szkic z DeepL, Google lub dużego modelu językowego.
- Workflow: przydzielanie języków, recenzja, akceptacja, śledzenie postępu dla każdego locale.
- Kontrole jakości: brakujące placeholdery, limity długości, niespójne terminy.
- Dostarczanie: pliki w repo albo aktualizacje over-the-air przez CDN dla aplikacji mobilnych.

## Jak rozliczają się TMS

Trzy liczniki, często łączone:

| Licznik         | Co jest liczone                                                     | Przykład                                                        |
| :-------------- | :------------------------------------------------------------------ | :-------------------------------------------------------------- |
| Hosted words    | Słowa źródłowe razy języki docelowe, dopóki są przechowywane        | Crowdin: 500 słów w 10 językach zużywa 5000 hosted words        |
| Processed words | Każde utworzone lub zmienione słowo, przez człowieka, import lub AI | Lokalise: przejście AI po zmienionym tekście liczy się ponownie |
| Stanowiska      | Osoby z dostępem, czasem według roli                                | Stanowiska dewelopera, tłumacza i recenzenta w różnych cenach   |

Oprócz platformy niektórzy dostawcy sprzedają tłumaczenia wykonywane przez ludzi za słowo. Phrase podaje profesjonalne tłumaczenie od 0,06 US$ za słowo.

Żeby porównać ceny, przełóż je na własny wzrost: hosted words rosną z każdym nowym locale, processed words z każdą edycją (także przez AI), a stanowiska razem z zespołem.

## Przegląd TMS

Ceny z cenników poszczególnych dostawców na 10 grudnia 2026.

| TMS      | Licencja                                  | Self-hosting            | Podstawa rozliczenia                              |
| :------- | :---------------------------------------- | :---------------------- | :------------------------------------------------ |
| Crowdin  | Własnościowa                              | Nie                     | Hosted words, Pro od 75 $/mies. (rocznie)         |
| Lokalise | Własnościowa                              | Nie                     | Processed words, od 149 $/mies.                   |
| Phrase   | Własnościowa                              | Nie                     | Plany platformy plus tłumaczenie za słowo         |
| Locize   | Własnościowa, od zespołu i18next          | Nie                     | Słowa i języki, plan darmowy, potem od 7 $/mies.  |
| Tolgee   | Open core: Apache-2.0 plus licencja EE    | Tak                     | Chmura od 59 €/mies. (rocznie), klucz licencji EE |
| Weblate  | GPL-3.0                                   | Tak                     | Darmowy self-hosting, płatny hosting              |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Tak, bez limitów użycia | Darmowy self-hosting, plany chmurowe              |

Kilku dostawców TMS finansuje też biblioteki i18n. README i18next przedstawia Locize jako oficjalną usługę jego twórców. Crowdin sponsorował `next-intl`, Lingui i `vue-i18n`. Paraglide dołączył do General Translation w listopadzie 2026. Biblioteka finansowana przez platformę rozliczającą się za słowo ma mało powodów, by tłumaczenie w Twoim repo było darmowe.

## TMS open source

Jeśli platforma musi należeć do Ciebie, przyjrzyj się tym trzem:

- Weblate jest w pełni open source na licencji GPL i czyta większość formatów plików. To najbliższy open-source'owy odpowiednik klasycznego hostowanego TMS, z pamięcią tłumaczeń.
- Tolgee jest open core. Większość kodu jest na Apache-2.0, ale oficjalne binaria zawierają moduły enterprise na osobnej licencji, odblokowywane kluczem.
- Intlayer jest w całości na MIT (Studio: Apache 2.0 + Commons Clause): biblioteka, CLI, edytor wizualny, backend CMS i dashboard. W trybie self-hosted backend nie ma limitu stanowisk, słów ani projektów, a AI działa przez Twojego własnego dostawcę. Obsługuje tylko frameworki JavaScript i nie ma pamięci tłumaczeń.

- [Przewodnik po self-hostingu Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

## Czy nadal potrzebujesz TMS?

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS zakłada jeden centralny katalog na locale, edytowany poza kodem przez osoby, które nie używają Gita. Jeśli tak jest, to właściwe narzędzie.

Prawdopodobnie go potrzebujesz, jeśli:

- tłumacze lub agencje wykonują większość pracy i potrzebują pamięci tłumaczeń oraz glosariuszy;
- produkt obejmuje wiele platform: web, natywne iOS i Android, maile z backendu, dokumenty;
- dział prawny lub brandowy musi zatwierdzać każdy string przed release'em.

Prawdopodobnie możesz go pominąć, jeśli:

- deweloperzy piszą teksty i sprawdzają tłumaczenia w pull requestach;
- model AI tworzy pierwszy szkic każdego locale;
- aplikacja jest zbudowana na jednym frameworku JavaScript.

W tym drugim przypadku zadania TMS przenoszą się do repo. Treści leżą obok komponentu, CLI uzupełnia brakujące locale Twoim kluczem AI, CI się wywala przy brakującym tłumaczeniu, a edytor wizualny lub CMS obsługuje osoby, które nie piszą kodu. Wokół takiego układu zbudowany jest [Intlayer TMS](https://intlayer.org/tms).

- [Intlayer TMS](https://intlayer.org/tms)
- [Automatyzacja tłumaczeń w CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_in_ci_cd_pipelines.md)
- [i18n per komponent czy scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)

## Najczęściej zadawane pytania

<FAQ>

<Question title="Czym różni się TMS od narzędzia CAT?">

Narzędzie CAT (tłumaczenie wspomagane komputerowo) to edytor, w którym pracuje tłumacz, z pamięcią tłumaczeń i podpowiedziami terminów. TMS zarządza całym procesem wokół niego: projektami, plikami, ludźmi, terminami i dostarczaniem. Większość nowoczesnych TMS zawiera edytor CAT.

</Question>

<Question title="Czym różni się TMS od CMS?">

CMS zarządza treściami: stronami, artykułami, danymi produktów, zwykle najpierw w jednym języku. TMS zarządza tłumaczeniem treści, które są przechowywane gdzie indziej. Headless CMS z wbudowaną lokalizacją, takie jak Intlayer Studio, zacierają tę granicę dla treści aplikacji.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Question>

<Question title="Czy istnieje darmowy system zarządzania tłumaczeniami?">

Weblate i Intlayer są darmowe przy self-hostingu, bez limitów użycia. Wersja self-hosted Tolgee jest darmowa w części na Apache-2.0. Crowdin jest darmowy dla publicznych projektów open source, a kilka hostowanych TMS ma mały darmowy plan.

</Question>

<Question title="Który TMS jest najlepszy dla deweloperów?">

To zależy, kto tłumaczy. Jeśli tłumacze, wybierz TMS z najlepszą integracją z Gitem dla Twojego stacku i licznikiem pasującym do Twojego tempa release'ów. Jeśli deweloperzy i AI, biblioteka z tłumaczeniem AI w CLI całkowicie usuwa krok synchronizacji. [Strony o alternatywach](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/l10n_platform_alternative/crowdin.md) porównują główne opcje.

- [strony o alternatywach](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Dalsza lektura

- [Alternatywa dla Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/l10n_platform_alternative/crowdin.md)
- [Alternatywa dla Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/l10n_platform_alternative/Lokalise.md)
- [Alternatywa dla Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/l10n_platform_alternative/phrase.md)
- [Narzędzia do lokalizacji oprogramowania dla aplikacji JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/software_localization_tools.md)
- [Czym jest internacjonalizacja](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/what_is_internationalization.md)
