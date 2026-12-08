---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "Die i18n von T3 Code: 370 KB vor dem ersten Pixel"
description: "T3 Code sagt, Performance sei das Einzige, bei dem es nie Kompromisse eingeht. Dann hat es Übersetzungen ausgeliefert. Ich habe die Produktions-Bundles auseinandergenommen: 370 KB i18n vor dem ersten Pixel für einen französischen Nutzer, 63 % des Katalogs für Bildschirme, die er nie geöffnet hat, jeder String doppelt ausgeliefert, 18.000 Aufrufe der Library und ein Investoren-Link, den niemand erwähnt hat."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internationalisierung
  - i18n
  - Bundle-Größe
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Wir haben die i18n von T3 Code per Reverse Engineering analysiert: Qualität ist kein Versprechen mehr

Vor weniger als einer Woche schauten alle auf die Telemetrie von T3 Code ([gute Zusammenfassung hier](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code ist Theo Brownes Open-Source-App für Coding-Agenten. Beim Telemetrie-Thema ging es um Daten, die deinen Rechner verlassen. Also habe ich mich ebenfalls in den Code vertieft. In diesem Beitrag geht es um Daten, die hereinkommen.

Am 12. November hat T3 Code [#31313](https://github.com/pingdotgg/t3code/pull/31313) und [#33169](https://github.com/pingdotgg/t3code/pull/33169) gemergt und wurde mehrsprachig: Web, Desktop und Mobile. Zwei Wochen später: 10 Sprachen und 10.298 Strings. Ich habe die Produktions-Bundles gebaut und auseinandergenommen.

<iframe title="Wir haben die i18n von T3 Code per Reverse Engineering analysiert: Qualität ist kein Versprechen mehr" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Das bekommt ein französischer Nutzer:

- **370 KB** gzippte i18n, bevor das erste Pixel erscheint: eine 39 KB große Runtime plus ein 331 KB großer Katalog.
- **Mehr als die Hälfte davon** für Bildschirme, die er nie geöffnet hat.
- **Jeder String doppelt**: einmal auf Englisch, einmal auf Französisch.
- Eine **38 KB** große i18n-Runtime, doppelt so groß wie react-i18next, auch für englische Nutzer.
- Eine `<T>`-Komponente, die beim Rendern ihr JSX durchläuft, serialisiert, hasht und neu aufbaut: **etwa 29-mal** so teuer wie einfaches JSX. Dazu **drei handgeschriebene Patches** am kompilierten Code der Library, in zwei Wochen, damit andere Aufrufe Strings nicht bei jedem Rendern erneut hashen und parsen.
- **18.000 Aufrufe** der Library in der gesamten Codebase, mit einem Hash als Key, der bricht, sobald jemand einen Tippfehler korrigiert.
- Auf Mobile **alle neun Sprachen** in jeder Installation (3,6 MB Bytecode). Weniger dramatisch, aber trotzdem toter Ballast.

Theo gehört außerdem zu den Investoren des Unternehmens hinter dieser Library. Dazu komme ich noch.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> T3 Codes `AGENTS.md`, unter „Performance without compromise“

[![T3 Codes AGENTS.md, hervorgehoben: „the things we can never compromise on“, „2. Performance without compromise“, „We have not, and we're proud of the performance of T3 Code“, „Make sure all changes are considerate of performance impact“](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

Das ist eine mutige Aussage für ein Repo. Performance steht auf der Liste der Dinge, bei denen T3 Code „nie Kompromisse eingehen kann“. Also habe ich es beim Wort genommen.

Theo hat in derselben Datei außerdem eine Regel hinterlassen:

[![Eine Notiz von Theo in T3 Codes AGENTS.md, hervorgehoben: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Zweimal messen, einmal schneiden. Also messen wir.

> **Disclaimer:** Ich habe [Intlayer](https://intlayer.org) gebaut, eine konkurrierende i18n-Library. Lies diesen Beitrag als Wettbewerbs-Notiz, NICHT als neutrale Bewertung.

<TOC/>

## Die Library, die T3 Code gewählt hat: GT

T3 Code hat sich für [General Translation](https://github.com/generaltranslation/gt) (GT) entschieden: `gt-react` auf Web und Desktop, `gt-react-native` auf Mobile.

GT ist eher ein Unternehmen als eine Library. Die SDKs stehen unter MIT-Lizenz und sind kostenlos. Das Geld steckt in der KI-Übersetzung: `gt translate` schickt deine Strings an die Server von GT und liefert sie von GTs CDN zurück. Das SDK ist der Einstiegspunkt.

Das Verkaufsargument lautet „keine Keys“: Der englische Text _ist_ der Key. Du wrappst JSX mit `<T>`, Strings mit `gt()` und Konstanten mit `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Dann hasht `gt generate` jeden englischen String und schreibt pro Sprache einen großen Katalog, mit diesem Hash als Key:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code nutzt den Übersetzungsdienst von GT überhaupt nicht. _„There is no GT cloud“_, heißt es im eigenen i18n-Leitfaden. Das Team schreibt die Übersetzungen direkt in die JSON-Dateien. Behalte das für den Abschnitt über den Lock-in im Kopf.

## #1 Die Runtime: 38 KB, alle zahlen

Die Runtime wird an jeden Nutzer ausgeliefert, bei jedem Seitenaufruf. Eine i18n-Library erkennt die Sprache, lädt die passenden Übersetzungen, weicht auf einen Fallback aus, wenn eine fehlt, und formatiert Plurale, Datumsangaben und Zahlen. Gängige Libraries schaffen das in **5 bis 20 KB gzip**.

GT legt sieben Pakete auf T3 Codes Startpfad: **117 KB minifiziert, etwa 39 KB gzip**. Auch für englische Nutzer.

| Paket                            | Minifiziert |
| -------------------------------- | ----------: |
| `@generaltranslation/react-core` |     23,4 KB |
| `gt-i18n`                        |     23,4 KB |
| `@generaltranslation/icu`        |     20,1 KB |
| `generaltranslation`             |     16,2 KB |
| `@generaltranslation/format`     |     15,9 KB |
| `@generaltranslation/api`        |     12,4 KB |
| `gt-react`                       |      5,7 KB |

`@generaltranslation/api` ist der Client für GTs Cloud, samt Endpunkten. T3 Code nutzt diese Cloud nicht, und der Client wird trotzdem beim Start ausgeliefert.

Das ist die schwerste Runtime im Benchmark: doppelt so viel wie react-i18next, mehr als zehnmal so viel wie Lingui.

[![Laufzeitkosten allein der i18n-Library (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Der Text wiegt mehr als die Library

Eine größere Library ist nicht automatisch vollständiger. Und die Library ist ohnehin selten der schwere Teil.

Nimm irgendeine App. Eine typische i18n-Library wiegt etwa 20 KB. Der Text, der auf einer Seite angezeigt wird, etwa 30 KB. Stapel nun denselben Text für jede Sprache: 30 auf Englisch, 30 auf Französisch, 30 auf Spanisch und so weiter. Genau dieser Stapel macht das Gewicht aus.

In T3 Code ist die Kluft noch größer: 39 KB Library gegenüber 331 KB französischem Text. Behalte das für den nächsten Abschnitt im Kopf.

### Das Team wusste Bescheid

Das Team wusste Bescheid. Der ursprüngliche PR nennt die Zahl:

[![T3 Code PR #31313: „gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure“](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Sie haben es gemessen und akzeptiert. Okay. Die Kataloge sind eine andere Geschichte.

## #2 Der Katalog: 331 KB vor dem ersten Pixel

Derselbe PR hat auch die Kataloge gemessen: _„loaded with a lazy `import()` per locale (3.6 kB each)“_. Das stimmte damals, als nur die Einstellungsseite übersetzt war.

Zwei Wochen und 10.000 Strings später ist jede Locale ein Chunk von **705 KB bis 1,16 MB**. Französisch hat **842 KB roh, 331 KB gzip**. Im Bundle-Analyzer kann man sie nicht übersehen: Die zehn riesigen Blöcke (rot umrandet) sind keine Features, sondern Sprachen.

![Treemap des T3-Code-Web-Builds, mit den zehn Sprachkatalogen umrandet](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

Und die App rendert nichts, bis der Katalog geladen ist:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

Die Absicht ist gut: Niemand will einen kurzen Blitz in Englisch. Aber vor dem ersten Frame lädt ein englischer Nutzer 39 KB i18n herunter. Ein französischer Nutzer: **370 KB**.

![Vor dem First Paint heruntergeladenes i18n-JavaScript, Web-App (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Das sind für einen französischen Nutzer **+18 % gzippetes JavaScript vor dem ersten Frame**.

Auf dem Desktop liest Electron es von der Festplatte, also merkt es niemand. Im Web merkt es jeder: app.t3.codes, plus jeder Browser, der sich über Tailscale oder einen T3-Connect-Tunnel mit einem T3-Server verbindet, was das Projekt als „core to the product“ bezeichnet. Oft vom Smartphone, über das Netzwerk.

### 63 % davon sind für andere Bildschirme

Was steckt also in diesen 331 KB? Ich habe jeden der 10.298 französischen Einträge den JavaScript-Chunks zugeordnet, die seine englische Quelle enthalten:

![Wer braucht die 10.298 Strings im französischen Katalog von T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Nur 35 % werden beim Start benötigt. 63 % sind für Bildschirme, die du noch nicht geöffnet hast**: die Thread-Ansicht (1.014 Strings), Steuerelemente für das Panel-Layout (630), Verbindungseinstellungen (510), der Dialog „Provider hinzufügen“ (392) … Und 177 Strings werden vom Client überhaupt nicht verwendet.

Fairerweise laden viele App-Frameworks eine Seite vor, sobald man mit der Maus über ihren Link fährt. Der Router von T3 Code (TanStack Router mit `defaultPreload: "intent"`) tut das für Route-Chunks, und die Einstellungs-Seitenleiste lädt ihre Abschnitte auf dieselbe Weise vor. Selbst mit seitenweisen Texten würdest du also einen Teil davon trotzdem herunterladen, aber im Hintergrund, nach dem ersten Frame, und nur für die Seiten, auf die du zeigst. Hier blockiert alles den First Paint.

Das ist der Haken an einem Katalog pro Sprache. Es ist ein riesiger globaler Speicher, der an jede Komponente angeschlossen ist. Jedes `<T>` und `gt()` liest aus demselben Objekt, also kann keine Seite nur ihren eigenen Text laden. Um eine Seite anzuzeigen, lädst du alle.

### Sie wurden im Januar gewarnt

Im Januar twitterte Theo, General Translation habe Internationalisierung von „f\*\*\* this“ zu „trivial“ gemacht. Wir antworteten, dass die Magie ihren Preis hat: eine riesige JSON-Datei, die auf jeder Seite geladen wird.

[![Theos Thread vom Januar 2026, der General Translation lobt, unsere Antwort zum auf jeder Seite geladenen JSON und GTs Antwort](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

GTs Antwort: _„Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!“_

Null JSON-Ladevorgänge auf englischen Seiten. Stimmt. Viel Arbeit in die Optimierung übersetzter Seiten? Zehn Monate später lädt ein französischer Nutzer immer noch 331 KB herunter, bevor das erste Pixel erscheint.

### Jeder String, doppelt

GT findet Übersetzungen, indem es zur Laufzeit das Englische hasht. Also muss das Englische ebenfalls mitgeliefert werden:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Ein französischer Nutzer lädt jeden String doppelt herunter: auf Englisch innerhalb der Komponenten, auf Französisch im Katalog.

![Inhalt vs. Library vs. ICU-Parser, Web-Start (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB Englisch** für alle beim Start (162 KB roh). **331 KB Französisch** obendrauf. Daneben sind alle übrigen Teile der Library zusammen 32 KB. Das Gewicht steckt im Inhalt.

## #3 Bei jedem Rendern gepatcht

Die Größe ist nicht der einzige Kostenfaktor. Zwölf Tage nach der Einführung von GT musste ein Performance-PR ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), „thread switches paint the timeline in their first frame“) die kompilierten `dist/`-Dateien von GT patchen. Die Kommentare in den Patches erklären, warum.

In `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

In `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Bis T3 Code das gepatcht hat, hat GT bei jedem Rendern gehasht, geparst und validiert. (Ein vierter Patch aus [#38982](https://github.com/pingdotgg/t3code/pull/38982) behebt den Locale-Setter von `gt-react-native` unter Android.)

Die Patches sind auf exakte Versionen festgelegt, und GT veröffentlicht schnell: **694 Versionen von `gt-react` seit Juli 2024**, 20 im letzten Monat, v12 bereits als Pre-Release. Bei jedem Upgrade muss jemand sie von Hand neu erstellen.

### Was `<T>` beim Rendern tut

Wenn `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` rendert, muss die Komponente:

<Steps spacing="xs">
<Step number={1} title="Durchlaufen">

Den übergebenen JSX-Baum durchlaufen.

</Step>
<Step number={2} title="Serialisieren">

Ihn zu JSON serialisieren (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Hashen">

Dieses JSON hashen (es sei denn, ein vorberechneter `$_hash` wird übergeben).

</Step>
<Step number={4} title="Nachschlagen">

Den Hash im Katalog nachschlagen.

</Step>
<Step number={5} title="Neu aufbauen">

Eine übersetzte Kopie deiner Elemente mit `cloneElement` neu aufbauen.

</Step>
</Steps>

Jedes Mal, wenn sich ihre Children ändern.

Ich habe es gebenchmarkt: 2.000 Absätze, gerendert mit `react-dom/server`, in beiden Varianten dieselbe französische Ausgabe.

![Rendern von 2.000 übersetzten Absätzen: einfaches JSX 1,1 ms vs. die T-Komponente 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Etwa **16 µs pro `<T>`, fast 30-mal so viel wie einfaches JSX.** Das ist nicht katastrophal: `<T>` memoisiert nach Locale, Parametern und Children, T3 Code baut mit dem React Compiler, der einen Teil davon überspringt, und die App bleibt nutzbar. Das ist eine Obergrenze: ein erstes Rendern oder ein erneutes Rendern, bei dem sich die Children geändert haben.

Intlayer, Paraglide und i18next sparen sich diese Arbeit. Du deklarierst den Inhalt vorab, und die Komponente liest ihn, ohne einen Baum zu durchlaufen oder zu hashen.

### ICU: ein Standard, aber schwer

Warum überhaupt ein Parser? Der Katalog ist nur JSON: Text, keine Logik. Irgendetwas muss einen Plural wie `{count, plural, one {# file} other {# files}}` in etwas verwandeln, das das SDK ausführen kann, damit `t.myKey({ count: 2 })` „2 files“ zurückgibt. Genau das ist die Aufgabe des Parsers: die Brücke zwischen dem Nachrichtenformat und der Logik des SDK.

Der Parser hinter diesen Nachrichten ist ICU MessageFormat. Ja, ICU ist ein Standard geworden. Aber er ist schwer: `@generaltranslation/icu` hat in T3 Codes Build etwa **7 KB gzip** (20 KB minifiziert). Und er wurde für Java und C entworfen (ICU4J, ICU4C), nicht für JavaScript-Apps, die ihren Code über die Netzwerke der ganzen Welt ausliefern. Schwer und nicht unbedingt effizient: Deshalb haben mehrere andere Libraries (i18next, vue-i18n, Paraglide, Intlayer) ihr eigenes Nachrichtenformat gewählt. Ich habe mehr dazu geschrieben:

- [Warum ICU die falsche Wahl für clientseitiges JavaScript ist](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Wenn ein Team in zwei Wochen drei Patches braucht, damit seine i18n-Library nicht die CPU verbrennt, liegt das Problem im Design der Library.

## Mobile: neun Sprachen in deiner Tasche (und das ist meistens in Ordnung)

Auf Mobile werden die Kataloge „on demand per require“ geladen:

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

Lazy `require()` verzögert, wann sie _laufen_, aber _ausgeliefert_ werden sie trotzdem: Metro splittet keinen Code, also stecken alle neun Kataloge in der App.

![Übersetzungskataloge im iOS-Bundle von T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21,7 % des JavaScript-Bundles** (4,86 MB von 22,4 MB) sind Übersetzungen.
- Als Hermes-Bytecode **+3,61 MB** (28,53 → 32,14 MB). Ich habe es mit und ohne gebaut, um das zu prüfen.
- Ein englischer Nutzer liest nichts davon. Alle anderen lesen ein Neuntel.

Auf Mobile ist das ein kleines Problem. Die App wird einmal installiert und alles liegt bereits auf dem Gerät, also blockiert nichts den ersten Frame, und der Sprachwechsel erfolgt sofort. Seitenweises Lazy Loading würde auch nicht viel ändern, da Metro ohnehin ein einziges Bundle ausliefert.

Der einzige echte Kostenpunkt ist die Größe: 3,6 MB mehr in jeder Installation und in jedem Over-the-Air-Update (`expo-updates`, `frequentUpdates: true`). Ärgerlich, kein Skandal. Viele mehrsprachige Mobile-Apps haben dasselbe Problem.

Eine Lösung: **Nutzer laden ihre Sprache in der App herunter, und die App speichert sie lokal**.

Dann ist da noch Hermes, dem `Intl.Locale`, `Intl.DisplayNames` und `Intl.PluralRules` fehlen. GT braucht sie, also kommen die FormatJS-Polyfills hinzu. Runtime plus Polyfills: **609 KB minifiziert, 178 KB gzip**. Allein `@formatjs/intl-getcanonicallocales` hat 162 KB.

## #4 Lock-in: 18.000 Aufrufe

### „Keine Keys“ heißt nicht keine Arbeit

`<T>` übersetzt nur [den Text, der direkt zwischen seinen Tags steht](https://github.com/generaltranslation/gt). Jeder Platzhalter, jedes Label, jeder Toast und jede Fehlermeldung braucht einen eigenen Funktionsaufruf:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Ich habe sie gezählt: **18.087 Aufrufe von GT in 1.279 Dateien**, verteilt auf Web (11.576), Mobile (4.934) sowie Shared-Pakete plus Desktop (1.577). Das sind **8.954 `gt()`, 6.888 `msg()` und 2.245 `<T>`**, plus eine eigene Lint-Regel, um die zu erwischen, die man vergisst.

### Einen Tippfehler korrigieren, neun Übersetzungen verlieren

Dann die Wartung. T3 Codes eigener i18n-Leitfaden enthält die Warnungen:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

Das Englische ist der Key. Korrigierst du „recieve“, ändert sich der Hash. Die französische Übersetzung ist weg, und die acht anderen mit ihr. Weder Fehler noch Warnung: Die App fällt auf Englisch zurück.

### Tote Keys

Tote Keys sammeln sich trotzdem an. Die CLI scannt ganze Ordner, statt den Imports der App zu folgen. Nach zwei Wochen gehören **177 Einträge (1,7 %)** zu Code, den die Web-App nie ausliefert, wie „Enter a project path.“ Alle laden sie herunter, in jeder Sprache. Ich schaue in sechs Monaten noch einmal nach. Ich lege meine Hand dafür ins Feuer, dass 5 bis 10 % der geladenen Inhalte verwaist sein werden.

### Schwer zu verlassen

Erinnere dich: T3 Code nutzt GTs Cloud nicht. Es hat das Einzige übersprungen, was GT verkauft. Übrig bleibt das Stück, das es am wenigsten braucht: die schwerste Runtime im Vergleich, gewickelt um **18.000 Aufrufstellen**.

Und der Ausstieg wird nicht billig. Die Kataloge nutzen GTs eigene Hash-Funktion als Key, und der Code ist voll von `<T>`, `gt()` und `msg()`.

## Folge dem Geld

Warum also GT?

Im Februar hat General Translation [ein Video gesponsert](https://www.youtube.com/watch?v=RYWrK2hsIB8) auf Theos Kanal („Never mind (OpenAI won again)“, 6. Februar 2026: _„Thank you General Translation for sponsoring!“_).

[![Die Website von General Translation im gesponserten Abschnitt von Theos Video](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

Am 10. November hat GT [eine Finanzierung über 27 Mio. $ angekündigt](https://slator.com/general-translation-raises-27-million/) (Seed und Series A, die A unter Führung von a16z). Sechs Tage später verkündete es in seinem Blog, dass Paraglide JS „is now part of General Translation“. Paraglide-Nutzer werden in dieselbe Richtung gelenkt: GT verspricht „new, optional paths to GT inference“, und paraglidejs.com empfiehlt inzwischen GT zum Übersetzen von Nachrichten.

`gt-react` ist von 3.300 wöchentlichen Downloads vor einem Jahr auf **443.000** in der letzten Woche gewachsen:

[![Wöchentliche npm-Downloads von gt-react](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

Das Geschäftsmodell? KI-Übersetzung verkaufen. Und ihre CLI akzeptiert nur einen GT-Schlüssel (`GT_API_KEY`). Kein Bring-your-own-Key für OpenAI oder Anthropic.

Aber zoom heraus. In den letzten zwölf Monaten wurde react-i18next fast **700 Millionen**-mal heruntergeladen. `gt-react`: **3,4 Millionen**. Zweihundertmal weniger.

![npm-Downloads der letzten 12 Monate](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

Die Finanzierung ist eine Wette auf den Übersetzungsdienst. Ob das SDK hält, was es verspricht, ist eine andere Frage. T3 Code ist bisher die größte öffentliche Antwort darauf.

Nun zu dem Teil, den ich angekündigt habe. Dieselbe Finanzierungsankündigung bedankt sich bei den Angel-Investoren von GT, und **Theo Browne** steht auf der Liste. Theo hat die PRs, die GT in T3 Code gebracht haben, nicht geschrieben, das war ein Teammitglied, und der Beitrag sagt nicht, wann er investiert hat. Aber es ist seine App, seine Regel („measure twice“) und sein Geld in GT.

Hat also irgendjemand das im vollen Umfang gemessen, bevor es live ging?

## Sollte man General Translation meiden?

Wahrscheinlich. Auf Key-Namen zu verzichten ist verlockend, aber bei T3 Code sieht die Rechnung so aus:

<AccordionGroup>
<Accordion header="Schwerste Runtime">

Die schwerste Runtime, die ich gemessen habe: 38 KB gzip, mit einem Cloud-Client, den die App nicht nutzt.

</Accordion>
<Accordion header="Arbeit bei jedem Render">

Hashing und Parsing bei jedem Rendern, innerhalb von zwei Wochen von Hand gepatcht.

</Accordion>
<Accordion header="Katalog blockiert den ersten Paint">

Ein 331 KB großer Katalog, der den First Paint blockiert, größtenteils für Bildschirme, die du nicht geöffnet hast.

</Accordion>
<Accordion header="Texte doppelt ausgeliefert">

Jeder String doppelt ausgeliefert für nicht-englische Nutzer.

</Accordion>
<Accordion header="18.000 manuelle Aufrufe">

18.000 manuelle Aufrufe.

</Accordion>
<Accordion header="Übersetzungen weg bei einem Tippfehler">

Übersetzungen, die bei einem Tippfehler verschwinden.

</Accordion>
<Accordion header="Schwer zu verlassen">

Eine Codebase, die schwer zu verlassen ist, verschweißt mit GTs Hash.

</Accordion>
<Accordion header="Kosten auf Mobilgeräten">

Auf Mobile ein kleinerer Preis: +3,6 MB Bytecode für Sprachen, die du nicht liest, plus Intl-Polyfills.

</Accordion>
</AccordionGroup>

GT ist nicht nutzlos. Auf Key-Namen zu verzichten spart Zeit, ICU ist ein echter Standard, und gehostete Übersetzung ist praktisch, wenn man sie kauft. Aber GT streicht die Keys und behält die manuelle Arbeit. Ein Compiler kann diesen Text zur Build-Zeit extrahieren und jeder Seite nur ihren eigenen Inhalt in ihrer eigenen Sprache ausliefern. Das kostet Build-Zeit, klar. Ich zahle lieber auf der Build-Maschine als im Browser jedes Nutzers.

Den Quelltext als Key zu verwenden ist übrigens nicht neu. Lingui macht das auch, hasht und kompiliert aber zur Build-Zeit, bei einer 3,4 KB großen Runtime. GT erledigt diese Arbeit im Browser, beim Rendern.

Die drei Ansätze im Vergleich:

|                          | i18next (+ react-i18next)                           | GT (gt-react)                                  | Intlayer (react-intlayer)                                                                                        |
| ------------------------ | --------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Strings markieren        | Jeden durch `t("key")` ersetzen, das JSON schreiben | Jeden in `<T>`, `gt()` oder `msg()` einwickeln | Nichts mit dem Compiler, der einfachen JSX-Text zur Build-Zeit extrahiert. Oder `useIntlayer("key")`             |
| Key                      | Ein selbst gewählter Name: `t("thread.scrollHint")` | Ein Hash des englischen Textes                 | Der Compiler erzeugt ihn aus den ersten Wörtern, editierbar, sobald der Compiler ihn in den Quellcode schreibt   |
| Katalog-Aufbau           | Namespaces, die du pro Route laden kannst           | Eine Datei pro Locale, von der CLI generiert   | Ein Wörterbuch pro Komponente und Locale; gemeinsam genutzte werden nach den Seiten gruppiert, die sie verwenden |
| Nachrichtenformat        | Eigene `{{var}}`-Syntax, ICU über ein Plugin        | ICU MessageFormat, zur Laufzeit geparst        | Typisierte Content-Funktionen (`insert`, `enu`, `cond` …), ICU optional                                          |
| Runtime-Kosten (gzip)    | 18,3 KB                                             | 38,0 KB                                        | 4,8 KB                                                                                                           |
| Arbeit beim Rendern      | Liest einen Key                                     | Durchläuft, serialisiert und hasht das JSX     | Liest einen Key                                                                                                  |
| Automatische Übersetzung | Keine eingebaut: beliebiges Tool oder TMS nutzen    | GTs Dienst                                     | CLI mit deinem eigenen KI-Provider-Schlüssel. Lokal oder in der CI ausführbar                                    |
| Reife                    | Seit 2012                                           | Jung, von einem Übersetzungsanbieter getragen  | Seit 2024                                                                                                        |
| Commits (30. Nov. 2026)  | 2.804 + 2.085 (zwei Repos)                          | 4.053 (`generaltranslation/gt`-Monorepo)       | 8.040 (`aymericzip/intlayer`-Monorepo)                                                                           |

T3 Code hat GT tatsächlich gemessen. Einmal, auf einer Einstellungsseite, mit einem 3,6 kB großen Katalog. Niemand hat noch einmal gemessen, nachdem die ganze App übersetzt war. Diese zweite Messung ist der „zweimal messen“-Teil.

## Wer schreibt den Code heute?

T3 Codes eigener Leitfaden sagt, dass die meisten Beiträge inzwischen von T3 Code selbst kommen:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> T3 Codes `AGENTS.md`, „A note from Theo“

Also Coding-Agenten. Ist das Team mit seinem Code noch so sorgfältig wie früher, oder machen KI-generierter Code und VC-Geld Software schlechter?

Willst du 2026, dass ein VC-finanziertes Unternehmen über deine Übersetzungen bestimmt?

## Dieselbe App, auf Intlayer (erste Ergebnisse)

Also habe ich die Web-App von T3 Code auf Intlayer migriert, auf Basis desselben Commits: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Gemessen mit Intlayer 9.9.4, auf Englisch (die anderen Sprachen sind noch nicht befüllt). Kurz gesagt:

<AccordionGroup>
<Accordion header="Runtime-Größe">

Die Runtime ist mit Intlayer 6-mal leichter.

</Accordion>
<Accordion header="i18n vor dem ersten Frame">

Vor dem ersten Frame lädt ein englischer Nutzer mit Intlayer 44 KB i18n herunter, mit GT sind es 78 KB. Ein französischer Nutzer: weiterhin 44 KB, gegenüber 409 KB.

</Accordion>
<Accordion header="Seitengewicht und Renderzeit">

Jede Seite lädt weniger JavaScript (2,0 bis 2,1 MB statt 2,2 MB). Auf Englisch rendert GT aber trotzdem zuerst: Der Startbildschirm ist nach 578 ms bereit, mit Intlayer erst nach 948 ms, die Einstellungsseiten erscheinen 4 bis 17 % früher. Meine Vermutung: Intlayers Start-Wörterbücher sind 19 einzelne Dateien, während GTs Englisch direkt in den Komponenten steckt.

</Accordion>
<Accordion header="Build-Zeit">

Der Build dauert mit Intlayers Compiler 33 Sekunden, mit GT 19 Sekunden. Das ist der Zusatzschritt: Bei jedem Build parst der Compiler jede Komponente, extrahiert ihren Text und fügt die `useIntlayer()`-Aufrufe im Arbeitsspeicher ein. (Die Option `compiler.saveComponents` schreibt diese Transformation stattdessen zurück in die Quelldateien. Einmal ausführen, oder hin und wieder, wenn neuer Text dazukommt: Die Komponenten sind dann dauerhaft umgewandelt, und der Zusatzschritt entfällt.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![i18n-Bytes vor dem First Paint, Web-App (gzip): General Translation vs. Intlayer, englischer und französischer Nutzer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_i18n-Bytes vor dem First Paint, Web-App (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap des T3-Code-Web-Builds auf Intlayer, mit den beim Start geladenen Wörterbuch-Chunks umrandet](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: die beim Start geladenen Wörterbuch-Chunks_

  </Column>
</Columns>

> **Hinweis:** Intlayers französische Zahlen übernehmen die englische Messung. In Intlayer ist Englisch ein Wörterbuch unter anderen, ohne Übersetzungsschicht darüber, also lädt ein französischer Nutzer französische Wörterbücher genauso, wie ein englischer Nutzer englische lädt.

## Fazit

Auch Intlayer ist nicht perfekt. Nach Jahren Engineering an diesem Problem bin ich überzeugt, dass es im Dez. 2026 keinen perfekten Weg gibt, i18n im Web umzusetzen. Man zahlt immer irgendwo: mit zusätzlichen Requests und Arbeit zur Laufzeit oder mit zusätzlicher Build-Zeit, um alles nachzubearbeiten. Intlayer zahlt vor allem auf der Build-Maschine.

Aber GT ist eine der schlechtesten Implementierungen, die ich gesehen habe. Es erinnert mich an [Lingo.dev](https://github.com/lingodotdev/lingo.dev), einen weiteren Übersetzungsanbieter mit einem KI-generierten SDK als Einstieg. Lingo.dev liefert noch Fixes aus, scheint aber auszulaufen: Sein Package `lingo.dev` warnt jetzt bei jedem Aufruf, dass es ersetzt wird und der Support Ende 2026 endet.

Fairerweise muss man sagen: GT ist jung. Mit dem neuen Geld und mit dem, was KI gerade verändert, könnte das SDK besser werden. Geschäftlich sind 27 Mio. $ beeindruckend, eine der größten Runden im Bereich Lokalisierungs-Tools:

![Finanzierungsrunden bei Lokalisierungs-Tools: Smartling 160 Mio. $, Lokalise 50 Mio. $, Weglot 45 Mio. €, Smartcat 43 Mio. $, General Translation 27 Mio. $, Lingo.dev 4,2 Mio. $](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Ich glaube, GT hat das Geld vor das SDK gestellt. Und Übersetzungen zu verkaufen ist heute ein seltsames Geschäftsmodell, wo jedes KI-Modell deine Strings übersetzen kann (nochmal: Die CLI von Intlayer läuft mit dem Key deines eigenen KI-Providers).

Ja, ein Teil dieses Artikels ist ein frustrierter Konkurrent, der über eine Library herzieht, die die Aufgabe falsch verstanden hat.

Der andere Teil richtet sich gegen Theo, und der fällt mir schwerer. Er war jahrelang ein Vorbild für mich. Heute ist uns nicht mehr dasselbe wichtig: Er bringt immer mehr Videos heraus, jagt immer mehr Views und Umsatz hinterher und achtet weniger auf die Qualität dessen, was er ausliefert. Das i18n von T3 Code ist der deutlichste Fall, den ich gefunden habe.

**Disclaimer:** Ich habe die Web-App von GT zur Verwaltung von Übersetzungen nie benutzt. Von außen wirkt sie gut gemacht.

## Quellen

- T3-Code-PRs: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (Web-i18n), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (Mobile-i18n), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (GT-Patches)
- T3-Code-Dokumentation: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetrie: [Sulat-Zusammenfassung](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Quellcode des General-Translation-SDK](https://github.com/generaltranslation/gt)
- Theos Thread zu GT und die Antworten, 5.–7. Januar 2026 (X)
- Gesponsertes Video: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- GT-Finanzierung: GT-Blog, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- npm-Downloads: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react auf npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: Ablösungshinweis in [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [i18n-Library-Benchmark](https://github.com/intlayer-org/benchmark-i18n)
- [Intlayer-Messung an T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
