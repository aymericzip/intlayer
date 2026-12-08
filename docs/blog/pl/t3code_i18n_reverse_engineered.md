---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "i18n w T3 Code: 370 KB przed pierwszym pikselem"
description: "T3 Code twierdzi, że wydajność to jedyna rzecz, na której nigdy nie idzie na kompromis. Potem wypuścił tłumaczenia. Rozebrałem produkcyjne paczki na części: 370 KB i18n przed pierwszym pikselem dla francuskiego użytkownika, 63% katalogu dla ekranów, których nie otworzył, każdy string dostarczony dwa razy, 18 000 wywołań biblioteki i link do inwestora, o którym nikt nie wspomniał."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internacjonalizacja
  - i18n
  - Rozmiar paczki
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Zrobiliśmy inżynierię wsteczną i18n w T3 Code: jakość przestała być obietnicą

Niecały tydzień temu wszyscy przyglądali się telemetrii T3 Code ([dobre podsumowanie tutaj](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code to open-source'owa aplikacja Theo Browne'a dla agentów programistycznych. Telemetria dotyczyła danych opuszczających twoją maszynę. Więc ja też zajrzałem do kodu. Ten wpis jest o danych, które do niej wpływają.

12 listopada T3 Code zmergował [#31313](https://github.com/pingdotgg/t3code/pull/31313) i [#33169](https://github.com/pingdotgg/t3code/pull/33169) i stał się wielojęzyczny: web, desktop i mobile. Dwa tygodnie później: 10 języków i 10 298 stringów. Zbudowałem produkcyjne paczki i rozłożyłem je na części.

<iframe title="Zrobiliśmy inżynierię wsteczną i18n w T3 Code: jakość przestała być obietnicą" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Co dostaje francuski użytkownik:

- **370 KB** i18n po gzipie, zanim pojawi się pierwszy piksel: 39 KB runtime'u plus 331 KB katalogu.
- **Ponad połowa tego** to ekrany, których nie otworzył.
- **Każdy string dwa razy**: raz po angielsku, raz po francusku.
- **38 KB** runtime'u i18n, dwa razy tyle co react-i18next, także dla użytkowników angielskiego.
- Komponent `<T>`, który podczas renderowania przechodzi po drzewie, serializuje, hashuje i odbudowuje swój JSX: **około 29 razy** drożej niż zwykły JSX. Do tego **trzy ręcznie napisane patche** na skompilowany kod biblioteki w ciągu dwóch tygodni, żeby inne wywołania nie hashowały i nie parsowały stringów przy każdym renderze.
- **18 000 wywołań** biblioteki w całym kodzie, kluczowanych hashem, który psuje się, gdy ktoś poprawi literówkę.
- Na mobile **wszystkie dziewięć języków** w każdej instalacji (3,6 MB bytecode'u). Mniej dramatycznie, ale nadal martwy balast.

Theo jest też jednym z inwestorów firmy stojącej za tą biblioteką. Dojdę do tego.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> `AGENTS.md` T3 Code, w sekcji "Performance without compromise"

[![AGENTS.md T3 Code z wyróżnieniem: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

To odważne zdanie jak na repozytorium. Wydajność jest na liście rzeczy, na których T3 Code "can never compromise". Wziąłem je więc za słowo.

Theo zostawił w tym samym pliku jeszcze jedną regułę:

[![Notatka od Theo w AGENTS.md T3 Code, z wyróżnieniem: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Siedem razy miar, raz ciąć. Zmierzmy więc.

> **Disclaimer:** Zbudowałem [Intlayer](https://intlayer.org), konkurencyjną bibliotekę i18n. Czytaj ten wpis jako notatkę konkurenta, NIE neutralną recenzję.

<TOC/>

## Biblioteka wybrana przez T3 Code: GT

T3 Code wybrał [General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` na web i desktop, `gt-react-native` na mobile.

GT to bardziej firma niż biblioteka. SDK są na licencji MIT i darmowe. Pieniądze są w tłumaczeniu AI: `gt translate` wysyła twoje stringi na serwery GT i serwuje je z powrotem z CDN GT. SDK to tylko furtka.

Obietnica brzmi "bez kluczy": angielski tekst _jest_ kluczem. Opakowujesz JSX w `<T>`, stringi w `gt()`, stałe w `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Potem `gt generate` hashuje każdy angielski string i zapisuje jeden duży katalog na język, kluczowany tym hashem:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code w ogóle nie korzysta z usługi tłumaczeniowej GT. _"There is no GT cloud"_, mówi jego własny przewodnik i18n. Zespół wpisuje tłumaczenia prosto w JSON. Zapamiętaj to na sekcję o uzależnieniu.

## #1 Runtime: 38 KB, płacą wszyscy

Runtime trafia do każdego użytkownika, przy każdym załadowaniu strony. Biblioteka i18n wykrywa język, ładuje właściwe tłumaczenia, wraca do domyślnego, gdy jakiegoś brakuje, i formatuje liczby mnogie, daty i liczby. Popularne robią to w **5 do 20 KB po gzipie**.

GT umieszcza siedem pakietów na ścieżce startowej T3 Code: **117 KB po minifikacji, około 39 KB po gzipie**. Użytkownicy angielskiego też.

| Pakiet                           | Po minifikacji |
| -------------------------------- | -------------: |
| `@generaltranslation/react-core` |        23,4 KB |
| `gt-i18n`                        |        23,4 KB |
| `@generaltranslation/icu`        |        20,1 KB |
| `generaltranslation`             |        16,2 KB |
| `@generaltranslation/format`     |        15,9 KB |
| `@generaltranslation/api`        |        12,4 KB |
| `gt-react`                       |         5,7 KB |

`@generaltranslation/api` to klient chmury GT, razem z endpointami. T3 Code z tej chmury nie korzysta, a klient i tak ładuje się na starcie.

To najcięższy runtime w benchmarku: dwa razy react-i18next, ponad dziesięć razy Lingui.

[![Koszt samej biblioteki i18n w runtime (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Tekst waży więcej niż biblioteka

Większa biblioteka nie musi być pełniejsza. A biblioteka i tak rzadko jest tą ciężką częścią.

Weź dowolną aplikację. Typowa biblioteka i18n waży około 20 KB. Tekst wyświetlany na stronie, około 30 KB. Teraz poukładaj ten sam tekst dla każdego języka: 30 po angielsku, 30 po francusku, 30 po hiszpańsku i tak dalej. To ten stos waży najwięcej.

W T3 Code różnica jest jeszcze większa: 39 KB biblioteki wobec 331 KB francuskiego tekstu. Zapamiętaj to na następną sekcję.

### Zespół wiedział

Zespół wiedział. Oryginalny PR podaje liczbę:

[![PR #31313 w T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Zmierzyli to i zaakceptowali. Dobrze. Katalogi to inna historia.

## #2 Katalog: 331 KB przed pierwszym pikselem

Ten sam PR zmierzył też katalogi: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. Prawda w tamtym czasie, gdy przetłumaczona była tylko strona ustawień.

Dwa tygodnie i 10 000 stringów później każdy język to jeden chunk o rozmiarze **705 KB do 1,16 MB**. Francuski ma **842 KB surowo, 331 KB po gzipie**. W analizatorze paczki nie sposób tego przeoczyć: dziesięć gigantycznych bloków (obrysowanych na czerwono) to nie funkcje, to języki.

![Treemap builda web T3 Code z obrysowanymi dziesięcioma katalogami językowymi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

A aplikacja nie wyrenderuje niczego, dopóki katalog nie zostanie załadowany:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

Intencja jest dobra: nikt nie chce mignięcia angielskiego. Ale przed pierwszą klatką użytkownik angielskiego pobiera 39 KB i18n. Francuski: **370 KB**.

![JavaScript i18n pobrany przed pierwszym wyrenderowaniem, aplikacja web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

To **+18% JavaScriptu po gzipie przed pierwszą klatką** dla francuskiego użytkownika.

Na desktopie Electron czyta to z dysku, więc nikt nie zauważa. W sieci zauważają wszyscy: app.t3.codes oraz każda przeglądarka łącząca się z serwerem T3 przez Tailscale lub tunel T3 Connect, co projekt nazywa "core to the product". Często z telefonu, przez sieć.

### 63% to ekrany, których nie otworzyłeś

Co jest w tych 331 KB? Dopasowałem każdy z 10 298 francuskich wpisów do chunków JavaScriptu zawierających jego angielski oryginał:

![Kto potrzebuje 10 298 stringów z francuskiego katalogu T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Tylko 35% jest używane na starcie. 63% przypada na ekrany, których jeszcze nie otworzyłeś**: widok wątku (1 014 stringów), sterowanie układem paneli (630), ustawienia połączeń (510), okno "add provider" (392)… A 177 stringów nie jest używane przez klienta w ogóle.

Uczciwie: wiele frameworków wstępnie ładuje stronę, gdy tylko najedziesz na jej link. Router T3 Code (TanStack Router, z `defaultPreload: "intent"`) robi to dla chunków tras, a pasek boczny ustawień wstępnie ładuje swoje sekcje tak samo. Więc nawet przy tekście per strona część i tak byś pobrał, ale w tle, po pierwszej klatce i tylko dla stron, na które wskazujesz. Tutaj wszystko blokuje pierwsze wyrenderowanie.

Taki jest haczyk jednego katalogu na język. To gigantyczny globalny magazyn, wpięty w każdy komponent. Każde `<T>` i `gt()` czyta z tego samego obiektu, więc żadna strona nie może załadować tylko własnego tekstu. Żeby pokazać jedną stronę, ładujesz wszystkie.

### Ostrzegano ich w styczniu

Jeszcze w styczniu Theo napisał na Twitterze, że General Translation sprawiło, iż internacjonalizacja przeszła od "f\*\*\* this" do "trivial". Odpowiedzieliśmy, że magia ma swoją cenę: ogromny plik JSON ładowany na każdej stronie.

[![Wątek Theo ze stycznia 2026 chwalący General Translation, nasza odpowiedź o JSON ładowanym na każdej stronie i odpowiedź GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

Odpowiedź GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

Zero ładowań JSON na angielskich stronach. Prawda. Dużo pracy nad optymalizacją przetłumaczonych stron? Dziesięć miesięcy później francuski użytkownik nadal pobiera 331 KB przed pierwszym pikselem.

### Każdy string dwa razy

GT znajduje tłumaczenia, hashując angielski tekst w runtime. Więc angielski też musi być dostarczony:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Francuski użytkownik pobiera każdy string dwa razy: po angielsku w komponentach, po francusku w katalogu.

![Treść vs biblioteka vs parser ICU, start web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB angielskiego** dla wszystkich na starcie (162 KB surowo). **331 KB francuskiego** dodatkowo. Obok tego cała reszta biblioteki to 32 KB. Waga siedzi w treści.

## #3 Łatane przy każdym renderze

Rozmiar to nie jedyny koszt. Dwanaście dni po przyjęciu GT PR wydajnościowy ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") musiał łatać skompilowane pliki `dist/` GT. Komentarze w patchach wyjaśniają dlaczego.

W `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

W `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Dopóki T3 Code tego nie załatał, GT hashował, parsował i walidował przy każdym renderze. (Czwarty patch, z [#38982](https://github.com/pingdotgg/t3code/pull/38982), naprawia setter lokalizacji `gt-react-native` na Androidzie.)

Łatki są przypięte do dokładnych wersji, a GT wydaje szybko: **694 wersje `gt-react` od lipca 2024**, 20 w ostatnim miesiącu, v12 już w pre-release. Przy każdej aktualizacji ktoś robi je od nowa ręcznie.

### Co robi `<T>` podczas renderowania

Gdy renderuje się `<T>Clone <Var>{repo}</Var> and bring the local files.</T>`, komponent musi:

<Steps spacing="xs">
<Step number={1} title="Przechodzi">

Przechodzi po drzewie JSX, które mu dałeś.

</Step>
<Step number={2} title="Serializuje">

Serializuje je do JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Hashuje">

Hashuje ten JSON (chyba że przekazano wstępnie policzony `$_hash`).

</Step>
<Step number={4} title="Wyszukuje">

Wyszukuje hash w katalogu.

</Step>
<Step number={5} title="Odbudowuje">

Odbudowuje przetłumaczoną kopię twoich elementów za pomocą `cloneElement`.

</Step>
</Steps>

Za każdym razem, gdy zmieniają się jego dzieci.

Zrobiłem benchmark: 2 000 akapitów renderowanych przez `react-dom/server`, w obu przypadkach to samo francuskie wyjście.

![Renderowanie 2 000 przetłumaczonych akapitów: zwykły JSX 1,1 ms vs komponent T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Około **16 µs na `<T>`, prawie 30 razy więcej niż zwykły JSX.** To nie katastrofa: `<T>` memoizuje po lokalizacji, parametrach i dzieciach, T3 Code buduje z React Compiler, który pomija część tej pracy, a aplikacja pozostaje używalna. To górne ograniczenie: pierwszy render albo ponowny render ze zmienionymi dziećmi.

Intlayer, Paraglide i i18next pomijają tę pracę. Deklarujesz treść z góry, a komponent ją czyta bez chodzenia po drzewie i hashowania.

### ICU: standard, ale ciężki

Po co w ogóle parser? Katalog to tylko JSON: tekst, bez logiki. Coś musi zamienić liczbę mnogą zapisaną jako `{count, plural, one {# file} other {# files}}` na coś, co SDK potrafi wykonać, tak aby `t.myKey({ count: 2 })` zwróciło „2 files”. To jest rola parsera: pomost między formatem komunikatów a logiką SDK.

Parser stojący za tymi komunikatami to ICU MessageFormat. Tak, ICU stało się standardem. Ale jest ciężki: `@generaltranslation/icu` to około **7 KB po gzipie** (20 KB po minifikacji) w buildzie T3 Code. I zaprojektowano go dla Javy i C (ICU4J, ICU4C), a nie dla aplikacji JavaScript, które rozsyłają swój kod po sieciach całego świata. Ciężki i niekoniecznie wydajny: dlatego kilka innych bibliotek (i18next, vue-i18n, Paraglide, Intlayer) wybrało własny format komunikatów. Pisałem o tym więcej:

- [ICU nie pasuje do JavaScriptu po stronie klienta](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Gdy zespół potrzebuje trzech łatek w dwa tygodnie, żeby jego biblioteka i18n przestała palić CPU, problem leży w designie biblioteki.

## Mobile: dziewięć języków w kieszeni (i to w większości w porządku)

Na mobile katalogi są "required on demand":

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

Leniwe `require()` opóźnia moment, w którym się _wykonują_, ale i tak są _dostarczane_: Metro nie dzieli kodu, więc wszystkie dziewięć katalogów jest w aplikacji.

![Katalogi tłumaczeń wewnątrz paczki iOS T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21,7% paczki JavaScript** (4,86 MB z 22,4 MB) to tłumaczenia.
- Jako bytecode Hermes, **+3,61 MB** (28,53 → 32,14 MB). Zbudowałem z nimi i bez nich, żeby to sprawdzić.
- Użytkownik angielskiego nie czyta z tego nic. Pozostali czytają jedną dziewiątą.

Na mobile to drobna sprawa. Aplikację instaluje się raz i wszystko jest już na urządzeniu, więc nic nie blokuje pierwszej klatki, a zmiana języka jest natychmiastowa. Leniwe ładowanie per strona też niewiele by zmieniło, bo Metro i tak dostarcza jedną paczkę.

Jedyny realny koszt to rozmiar: 3,6 MB więcej w każdej instalacji i w każdej aktualizacji over-the-air (`expo-updates`, `frequentUpdates: true`). Irytujące, nie skandal. Wiele wielojęzycznych aplikacji mobilnych ma ten sam problem.

Jedno rozwiązanie: **pozwolić użytkownikowi pobrać swój język w aplikacji i przechowywać go lokalnie**.

Jest jeszcze Hermes, któremu brakuje `Intl.Locale`, `Intl.DisplayNames` i `Intl.PluralRules`. GT ich potrzebuje, więc wchodzą polyfille FormatJS. Runtime plus polyfille: **609 KB po minifikacji, 178 KB po gzipie**. Sam `@formatjs/intl-getcanonicallocales` to 162 KB.

## #4 Zamknięci w klatce: 18 000 wywołań

### "Bez kluczy" nie znaczy bez pracy

`<T>` tłumaczy tylko [tekst wpisany bezpośrednio między jego tagami](https://github.com/generaltranslation/gt). Każdy placeholder, etykieta, toast i komunikat błędu potrzebuje własnego wywołania funkcji:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Policzyłem je: **18 087 wywołań GT w 1 279 plikach**, w web (11 576), mobile (4 934) oraz pakietach współdzielonych plus desktop (1 577). To **8 954 `gt()`, 6 888 `msg()` i 2 245 `<T>`**, plus własna reguła lintera, żeby łapać te, o których ludzie zapominają.

### Popraw literówkę, strać dziewięć tłumaczeń

Potem utrzymanie. Własny przewodnik i18n T3 Code ma ostrzeżenia:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

Angielski jest kluczem. Popraw "recieve" i hash się zmienia. Francuskie tłumaczenie znika, a z nim osiem pozostałych. Ani błędu, ani ostrzeżenia: aplikacja wraca do angielskiego.

### Martwe klucze

Martwe klucze i tak się kumulują. CLI skanuje całe foldery, zamiast śledzić, co importuje aplikacja. Po dwóch tygodniach **177 wpisów (1,7%)** należy do kodu, którego aplikacja web nigdy nie dostarcza, jak "Enter a project path." Wszyscy je pobierają, w każdym języku. Sprawdzę ponownie za sześć miesięcy. Dam sobie rękę uciąć, że osieroconych będzie od 5 do 10% ładowanej treści.

### Trudno odejść

Pamiętaj: T3 Code nie używa chmury GT. Pominął jedyną rzecz, którą GT sprzedaje. Zostało to, czego potrzebuje najmniej: najcięższy runtime w porównaniu, owinięty wokół **18 000 miejsc wywołań**.

A odejście nie będzie tanie. Katalogi są kluczowane własną funkcją hashującą GT, a kod jest pełen `<T>`, `gt()` i `msg()`.

## Idź za pieniędzmi

Dlaczego więc GT?

W lutym General Translation [sponsorowało film](https://www.youtube.com/watch?v=RYWrK2hsIB8) na kanale Theo ("Never mind (OpenAI won again)", 6 lutego 2026: _"Thank you General Translation for sponsoring!"_).

[![Strona General Translation w sponsorowanym segmencie filmu Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

10 listopada GT [ogłosiło rundę 27 mln USD](https://slator.com/general-translation-raises-27-million/) (Seed i Series A, A prowadzone przez a16z). Sześć dni później ogłosiło na swoim blogu, że Paraglide JS "is now part of General Translation". Użytkownicy Paraglide są kierowani w tę samą stronę: GT obiecuje "new, optional paths to GT inference", a paraglidejs.com poleca teraz GT do tłumaczenia komunikatów.

`gt-react` przeszło z 3 300 pobrań tygodniowo rok temu do **443 000** w zeszłym tygodniu:

[![Tygodniowe pobrania gt-react z npm](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

Model biznesowy? Sprzedaż tłumaczeń AI. A ich CLI przyjmuje tylko klucz GT (`GT_API_KEY`). Żadnego własnego klucza OpenAI czy Anthropic.

Ale spójrzmy szerzej. W ciągu ostatnich dwunastu miesięcy react-i18next pobrano prawie **700 milionów** razy. `gt-react`: **3,4 miliona**. Dwieście razy mniej.

![Pobrania npm w ciągu ostatnich 12 miesięcy](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

Finansowanie to zakład na usługę tłumaczeniową. Czy SDK się sprawdzi, to inne pytanie. T3 Code to jak dotąd największa publiczna odpowiedź.

Teraz część, którą zapowiadałem. To samo ogłoszenie o finansowaniu dziękuje aniołom biznesu GT, a na liście jest **Theo Browne**. Theo nie napisał PR-ów, które wprowadziły GT do T3 Code, zrobił to członek zespołu, a wpis nie mówi, kiedy zainwestował. Ale to jego aplikacja, jego zasada ("measure twice") i jego pieniądze w GT.

Czy więc ktoś zmierzył to w pełnej skali, zanim to wypuścił?

## Czy unikać General Translation?

Prawdopodobnie tak. Pominięcie nazw kluczy kusi, ale w T3 Code rachunek obejmuje:

<AccordionGroup>
<Accordion header="Najcięższy runtime">

Najcięższy runtime, jaki zmierzyłem: 38 KB po gzipie, z klientem chmury, którego aplikacja nie używa.

</Accordion>
<Accordion header="Praca przy każdym renderze">

Hashowanie i parsowanie przy każdym renderze, łatane ręcznie w dwa tygodnie.

</Accordion>
<Accordion header="Katalog blokujący pierwsze malowanie">

331 KB katalogu blokującego pierwsze wyrenderowanie, głównie dla ekranów, których nie otworzyłeś.

</Accordion>
<Accordion header="Teksty wysyłane dwa razy">

Każdy string dostarczony dwa razy użytkownikom nieangielskim.

</Accordion>
<Accordion header="18 000 ręcznych wywołań">

18 000 ręcznych wywołań.

</Accordion>
<Accordion header="Tłumaczenia znikające przez literówkę">

Tłumaczenia, które znikają przez literówkę.

</Accordion>
<Accordion header="Trudno odejść">

Kod, od którego trudno odejść, przyspawany do hasha GT.

</Accordion>
<Accordion header="Koszt na urządzeniach mobilnych">

Na mobile mniejszy koszt: +3,6 MB bytecode'u za języki, których nie czytasz, plus polyfille Intl.

</Accordion>
</AccordionGroup>

GT nie jest bezużyteczne. Pominięcie nazw kluczy oszczędza czas, ICU to prawdziwy standard, a hostowane tłumaczenie jest wygodne, jeśli je kupisz. Ale GT porzuca klucze i zostawia ręczną pracę. Kompilator może wyciągnąć ten tekst w czasie builda i dostarczyć każdej stronie tylko jej własną treść, w jej własnym języku. To kosztuje czas builda, owszem. Wolę płacić na maszynie buildującej niż w przeglądarce każdego użytkownika.

Zresztą używanie tekstu źródłowego jako klucza nie jest nowe. Lingui też to robi, ale hashuje i kompiluje w czasie builda, dla runtime'u o rozmiarze 3,4 KB. GT robi tę pracę w przeglądarce, przy renderze.

Trzy podejścia obok siebie:

|                          | i18next (+ react-i18next)                          | GT (gt-react)                             | Intlayer (react-intlayer)                                                                        |
| ------------------------ | -------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Oznaczanie stringów      | Zamień każdy na `t("key")`, napisz JSON            | Opakuj każdy w `<T>`, `gt()` lub `msg()`  | Nic z kompilatorem, który wyciąga zwykły tekst JSX w czasie builda. Albo `useIntlayer("key")`    |
| Klucz                    | Nazwa, którą wybierasz: `t("thread.scrollHint")`   | Hash angielskiego tekstu                  | Kompilator tworzy go z pierwszych słów, edytowalny, gdy kompilator zapisze go w kodzie źródłowym |
| Układ katalogu           | Przestrzenie nazw, które możesz ładować per trasa  | Jeden plik na język, generowany przez CLI | Jeden słownik na komponent, na język; współdzielone są grupowane według stron, które ich używają |
| Format komunikatów       | Własna składnia `{{var}}`, ICU przez wtyczkę       | ICU MessageFormat, parsowany w runtime    | Typowane funkcje treści (`insert`, `enu`, `cond`…), ICU opcjonalne                               |
| Koszt runtime (gzip)     | 18,3 KB                                            | 38,0 KB                                   | 4,8 KB                                                                                           |
| Praca przy renderze      | Czyta klucz                                        | Przechodzi, serializuje i hashuje JSX     | Czyta klucz                                                                                      |
| Automatyczne tłumaczenie | Brak wbudowanego: użyj dowolnego narzędzia lub TMS | Usługa GT                                 | CLI używające twojego własnego klucza providera AI. Uruchamiane lokalnie lub w CI                |
| Dojrzałość               | Od 2012                                            | Młode, wspierane przez dostawcę tłumaczeń | Od 2024                                                                                          |
| Commity (30 lis 2026)    | 2 804 + 2 085 (dwa repozytoria)                    | 4 053 (monorepo `generaltranslation/gt`)  | 8 040 (monorepo `aymericzip/intlayer`)                                                           |

T3 Code zmierzył GT. Raz, na stronie ustawień, z katalogiem 3,6 kB. Nikt nie zmierzył ponownie, gdy przetłumaczono całą aplikację. Ten drugi pomiar to właśnie część "measure twice".

## Kto teraz pisze kod?

Własny przewodnik T3 Code mówi, że większość wkładu pochodzi teraz od samego T3 Code:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> `AGENTS.md` T3 Code, "A note from Theo"

Czyli agenci programistyczni. Czy zespół nadal dba o swój kod tak jak kiedyś, czy kod generowany przez AI i pieniądze VC pogarszają oprogramowanie?

Czy w 2026 chcesz, żeby za twoje tłumaczenia odpowiadała firma wspierana przez VC?

## Ta sama aplikacja na Intlayer (pierwsze wyniki)

Zmigrowałem więc aplikację web T3 Code na Intlayer, na tym samym commicie: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Zmierzone z Intlayer 9.9.4, po angielsku (pozostałe języki nie są jeszcze uzupełnione). W skrócie:

<AccordionGroup>
<Accordion header="Rozmiar runtime'u">

Runtime jest 6 razy lżejszy z Intlayer.

</Accordion>
<Accordion header="i18n przed pierwszą klatką">

Przed pierwszą klatką użytkownik wersji angielskiej pobiera 44 KB i18n z Intlayer, wobec 78 KB z GT. Użytkownik wersji francuskiej: nadal 44 KB, wobec 409 KB.

</Accordion>
<Accordion header="Waga stron i czas renderowania">

Każda strona pobiera mniej JavaScriptu (od 2,0 do 2,1 MB, wobec 2,2 MB). Ale po angielsku GT wciąż renderuje pierwszy: ekran główny jest gotowy po 578 ms wobec 948 ms, strony ustawień o 4 do 17% szybciej. Moje przypuszczenie: słowniki ładowane przez Intlayer przy starcie to 19 osobnych plików, a angielski GT siedzi bezpośrednio w komponentach.

</Accordion>
<Accordion header="Czas builda">

Build trwa 33 sekundy z kompilatorem Intlayer, wobec 19 sekund z GT. To dodatkowy krok: przy każdym buildzie kompilator parsuje każdy komponent, wyciąga jego tekst i wstrzykuje wywołania `useIntlayer()`, w pamięci. (Opcja `compiler.saveComponents` zapisuje zamiast tego tę transformację z powrotem w plikach źródłowych. Uruchom ją raz albo od czasu do czasu, gdy pojawia się nowy tekst: komponenty są przekształcone na stałe, a dodatkowy krok znika.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Bajty i18n przed pierwszym wyrenderowaniem, aplikacja web (gzip): General Translation vs. Intlayer, użytkownik angielskiego i francuskiego](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Bajty i18n przed pierwszym wyrenderowaniem, aplikacja web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap builda web T3 Code na Intlayer, z obrysowanymi chunkami słowników ładowanymi na starcie](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: chunki słowników ładowane na starcie_

  </Column>
</Columns>

> **Uwaga:** Francuskie liczby Intlayer wykorzystują pomiar angielski. W Intlayer angielski to jeden słownik wśród innych, bez warstwy tłumaczeń nałożonej na wierzch, więc francuski użytkownik ładuje francuskie słowniki dokładnie tak, jak angielski ładuje angielskie.

## Podsumowanie

Intlayer też nie jest idealny. Po latach dłubania w tym problemie jestem przekonany, że w grud. 2026 nie ma idealnego sposobu na i18n w webie. Zawsze gdzieś się płaci: dodatkowymi requestami i pracą w runtime albo dodatkowym czasem builda na post-processing wszystkiego. Intlayer płaci głównie na maszynie buildującej.

Ale GT to jedna z najgorszych implementacji, jakie widziałem. Przypomina mi [Lingo.dev](https://github.com/lingodotdev/lingo.dev), kolejnego sprzedawcę tłumaczeń, dla którego furtką jest SDK wygenerowane przez AI. Lingo.dev wciąż wypuszcza fixy, ale wygląda na to, że się zwija: jego package `lingo.dev` przy każdym uruchomieniu ostrzega teraz, że zostaje zastąpiony, a wsparcie kończy się z końcem 2026.

Uczciwie trzeba przyznać, że GT jest młode. Z nowymi pieniędzmi i z tym, co zmienia AI, SDK może się poprawić. Biznesowo 27 mln USD robi wrażenie, to jedna z największych rund w narzędziach do lokalizacji:

![Rundy finansowania w narzędziach do lokalizacji: Smartling 160 mln USD, Lokalise 50 mln USD, Weglot 45 mln EUR, Smartcat 43 mln USD, General Translation 27 mln USD, Lingo.dev 4,2 mln USD](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Myślę, że GT postawiło pieniądze przed SDK. A sprzedawanie tłumaczeń to dziś dziwny model biznesowy, skoro każdy model AI przetłumaczy twoje stringi (jeszcze raz: CLI Intlayer działa na twoim własnym kluczu providera AI).

Tak, część tego artykułu to sfrustrowany konkurent, który krytykuje bibliotekę, która źle zrozumiała wyzwanie.

Druga część uderza w Theo i tę pisze się trudniej. Przez lata był dla mnie wzorem. Dziś zależy nam na różnych rzeczach: publikuje coraz więcej filmów, goni za coraz większymi wyświetleniami i przychodami i poświęca mniej uwagi jakości tego, co wypuszcza. i18n w T3 Code to najwyraźniejszy przypadek, jaki znalazłem.

**Disclaimer:** nigdy nie używałem aplikacji webowej GT do zarządzania tłumaczeniami. Z zewnątrz wygląda na dobrze zrobioną.

## Źródła

- PR-y T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (web i18n), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (mobile i18n), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patche GT)
- Dokumentacja T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetria: [podsumowanie Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Kod źródłowy SDK General Translation](https://github.com/generaltranslation/gt)
- Wątek Theo o GT i odpowiedzi, 5–7 stycznia 2026 (X)
- Sponsorowany film: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Finansowanie GT: blog GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Pobrania npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react na npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: komunikat o zastąpieniu w [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark bibliotek i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Pomiar Intlayer na T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
