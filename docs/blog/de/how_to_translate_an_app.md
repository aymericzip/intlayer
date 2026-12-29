---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "App übersetzen: 5 Lösungen im Vergleich (2027)"
description: "So übersetzen Sie eine App in mehrere Sprachen: i18n-Bibliothek, Compiler, Coding-Agent, Website-Widget oder Übersetzungsplattform. Vorteile, Grenzen und Schritte."
keywords:
  - wie übersetze ich meine App
  - App übersetzen
  - App in mehrere Sprachen übersetzen
  - App mehrsprachig machen
  - Website übersetzen
  - App-Übersetzung
  - KI-Übersetzung
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internationalisierung
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# So übersetzen Sie Ihre App in mehrere Sprachen

Um eine App zu übersetzen, holen Sie die Texte aus dem Code, übersetzen sie in jede Sprache und zeigen jedem Nutzer die passende Version. Für eine Web-App, die Sie selbst pflegen, nehmen Sie eine i18n-Bibliothek und lassen die KI die ersten Übersetzungen schreiben. Können Sie den Code nicht ändern, nehmen Sie ein Übersetzungs-Widget.

Mit Intlayer, der Open-Source-Bibliothek, die ich entwickle, braucht eine bestehende JavaScript-App vier Befehle:

```bash
npx intlayer init     # erkennt das Framework und installiert die Packages
npx intlayer extract  # verschiebt hartcodierte Texte in Content-Dateien
npx intlayer fill     # übersetzt mit KI, was fehlt
npx intlayer test     # listet die noch fehlenden Übersetzungen auf
```

Wenn Ihre App bereits `next-intl`, `i18next` oder eine andere i18n-Bibliothek nutzt, können Sie [sie behalten und Intlayer darauf aufsetzen](#intlayer-auf-ihre-aktuelle-i18n-bibliothek-aufsetzen).

<TOC/>

## Welche Lösung passt zu Ihrer App?

| Lösung                    | Beispiele                                                          | Geeignet für                                 | Wichtigste Grenze                                       |
| :------------------------ | :----------------------------------------------------------------- | :------------------------------------------- | :------------------------------------------------------ |
| i18n-Bibliothek           | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Apps, die Sie selbst pflegen                 | Texte müssen aus den Komponenten heraus                 |
| Compiler oder Extractor   | Intlayer, Lingo.dev, `i18next-cli`                                 | Bestehende Apps voller hartcodierter Texte   | Die Erkennung ist heuristisch, prüfen Sie das Ergebnis  |
| Coding-Agent              | Claude Code, Cursor, Codex                                         | Die Einrichtung für Sie übernehmen           | Kann ohne ausführbaren Check Strings übersehen          |
| Website-Widget oder Proxy | Weglot, Localize                                                   | Websites, deren Code Sie nicht ändern können | Abo, und die Übersetzungen liegen außerhalb Ihres Repos |
| Übersetzungsplattform     | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Teams mit Übersetzern                        | Braucht trotzdem eine i18n-Bibliothek in der App        |

Sie können sie kombinieren. Üblich ist eine i18n-Bibliothek, KI für den ersten Entwurf und eine Person, die die wichtigen Seiten prüft.

Native Mobile-Apps haben eigene Formate: String Catalogs in Xcode, `strings.xml` auf Android und ARB-Dateien in Flutter. Für React Native folgen Sie der [Anleitung für React Native und Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_react_native+expo.md).

## Sollten Sie eine eigene i18n-Lösung bauen?

Ich empfehle, eine bestehende zu verwenden. Eine JSON-Datei pro Sprache und eine `t()`-Funktion sind an einem Nachmittag geschrieben, und man lernt dabei auf unterhaltsame Weise, wie i18n funktioniert. In Produktion müssen Sie dann alles pflegen, was danach kommt:

- Spracherkennung, Cookies und Weiterleitungen
- lokalisierte URLs, `hreflang` und Sitemaps
- Pluralformen, Datumsangaben, Zahlen und Sprachen, die von rechts nach links geschrieben werden
- Server-Rendering ohne Hydration-Fehler
- nur die aktuelle Sprache laden, damit die Seiten leicht bleiben
- fehlende Übersetzungen finden, bevor Ihre Nutzer es tun

Die Maintainer von i18n-Bibliotheken arbeiten jahrelang an diesen Fällen. Meldet ein anderer Nutzer einen Bug oder eine langsame Seite, bekommen Sie den Fix mit dem nächsten Update. Allein Intlayer hat rund 9.000 Commits (8.980 im Dezember 2026), und die [Zahlen zu Tests und Releases](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/is_intlayer_stable.md) sind öffentlich. `i18next` wird seit 2011 gepflegt. Welche Bibliothek Sie auch wählen, Sie bauen auf dieser Arbeit auf, statt sie zu wiederholen.

## 1. Eine i18n-Bibliothek verwenden

Eine i18n-Bibliothek speichert jeden Text einmal pro Sprache und zeigt den an, der zum Nutzer passt. Sie kümmert sich auch um Pluralformen, Datumsangaben und je nach Bibliothek um lokalisierte URLs wie `/fr/about`.

Bei den meisten Bibliotheken ersetzen Sie jeden Text durch einen Key und pflegen eine JSON-Datei pro Sprache. Bei Intlayer liegen die Übersetzungen in einer Datei neben der Komponente:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      de: "Willkommen zurück",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

So wählen Sie eine Bibliothek für Ihr Framework:

- [Eine i18n-Bibliothek für React wählen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)
- [Eine i18n-Bibliothek für Vue wählen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_vue_i18n_library.md)
- [Eine i18n-Bibliothek für Svelte wählen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_svelte_i18n_library.md)
- [Eine i18n-Bibliothek für Solid wählen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_solid_i18n_library.md)
- [i18n-Bibliotheken für Angular im Vergleich](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Texte automatisch extrahieren

In einer bestehenden App dauert es länger, alle hartcodierten Texte zu finden, als sie zu übersetzen. Zwei Arten von Tools übernehmen das:

- Extractors schreiben Ihren Code einmal um. `i18next-cli instrument` umschließt Texte mit `t()`-Aufrufen, und `intlayer extract` verschiebt sie in Content-Dateien.
- Compiler laufen beim Build, Sie schreiben also weiter normalen Text in Ihre Komponenten. Der [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) und Lingo.dev arbeiten so.

Beide raten, welche Strings für Nutzer sichtbar sind. Prüfen Sie den Diff und rechnen Sie damit, Texte, die erst zur Laufzeit entstehen, etwa API-Fehler, selbst zu behandeln.

- [Eine bestehende Next.js-App mehrsprachig machen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/transform_existing_nextjs_app_using_compiler.md)
- [Eine bestehende Vite- und React-App mehrsprachig machen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/transform_existing_vite_react_app_using_compiler.md)
- [Compiler oder deklaratives i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

## 3. Einen Coding-Agent beauftragen

„Übersetze meine App“ ist ein vager Prompt. Nennen Sie die Sprachen, die Wörter, die bleiben sollen, und den Check, der zeigt, dass die Arbeit fertig ist:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Wenn der Agent die Dateien selbst übersetzt, brauchen Sie keinen API-Key für `intlayer fill`. Die [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md) und der [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) geben ihm die aktuelle Dokumentation.

- [Welche i18n-Bibliothek sollten KI-Agenten empfehlen?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/best_i18n_library_for_ai_agents.md)

## 4. Ein Übersetzungs-Widget einbinden

Ein Widget oder Proxy übersetzt die gerenderte Seite, der Code ändert sich daher kaum. Das passt zu einer Marketing-Website aus einem Website-Builder oder zu einer Website, die niemand neu deployen kann.

Prüfen Sie vor dem Abo drei Dinge: wie der Preis mit Wörtern und Sprachen steigt, ob jede Sprache eine eigene URL bekommt, die Suchmaschinen indexieren können, und was bei einer Kündigung mit Ihren Übersetzungen passiert. Bei Seiten hinter einem Login sollten Sie auch prüfen, welche Daten der Dienst liest.

## 5. Mit Übersetzern auf einer Plattform arbeiten

Ein Translation-Management-System (TMS) gibt Übersetzern eine Oberfläche, einen Review-Schritt und einen Verlauf. Es synchronisiert sich mit den Übersetzungsdateien Ihrer App und zeigt sie nicht an, Sie brauchen also weiterhin Lösung 1.

Es lohnt sich, sobald mehrere Personen die Texte bearbeiten. Für ein Solo-Projekt genügen Übersetzungsdateien in Git.

- [Was ist ein Translation-Management-System?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/translation_management_system.md)
- [Lokalisierungstools für JavaScript-Apps](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/software_localization_tools.md)

## Intlayer auf Ihre aktuelle i18n-Bibliothek aufsetzen

Sie müssen sich nicht zwischen Ihrer aktuellen i18n-Bibliothek und Intlayer entscheiden. Es gibt zwei Wege, beide zu nutzen.

![Intlayer im Zusammenspiel mit bestehenden i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Die Bibliothek behalten und mit Intlayer übersetzen.** Verweisen Sie Intlayer mit einer [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) auf Ihre Message-Dateien. `intlayer fill` ergänzt Ihre JSON- oder PO-Dateien, `intlayer test` findet die Lücken, und Ihre App läuft weiter mit der ursprünglichen Bibliothek.

**Den Code behalten und die Engine ersetzen.** Ein [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) stellt die API Ihrer Bibliothek bereit und liefert die Inhalte aus Intlayer. Ihre `useTranslations()`- oder `t()`-Aufrufe und Ihre Message-Dateien bleiben, und Sie können Komponente für Komponente zu `useIntlayer` wechseln.

`npx intlayer init` erkennt die Bibliothek, installiert den passenden Adapter und schreibt die Config. Für die erste Option folgen Sie stattdessen der Anleitung „Ohne Adapter“ Ihrer Bibliothek.

| Ihre Bibliothek | Ohne Adapter                                                                                              | Compat-Adapter                                                                                   |
| :-------------- | :-------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`     | [Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_next-intl.md)     | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)     |
| `next-i18next`  | [Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_next-i18next.md)  | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md)  |
| `react-i18next` | [Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_react-i18next.md) | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md) |
| `i18next`       | [Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_i18next.md)       | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18next.md)       |
| `react-intl`    | [Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_react-intl.md)    | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md)    |
| `vue-i18n`      | [Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_vue-i18n.md)      | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/ngx-translate.md) |

Für Paraglide gibt es keinen Adapter, aber eine [Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/migrate_from_paraglide_to_intlayer.md). Widgets wie Weglot behalten die Übersetzungen in ihrem eigenen Dienst, ein Adapter kann sie also nicht lesen.

## Eine bestehende App Schritt für Schritt übersetzen

<Steps>
<Step number={1} title="Projekt einrichten">

Führen Sie das im Root Ihres Projekts aus:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Tragen Sie dann Ihre Sprachen und Ihren KI-Anbieter ein:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` sagt dem Modell, was Ihre App macht. Das hilft bei kurzen Labels wie „Save“ oder „Home“.

</Step>
<Step number={2} title="Texte extrahieren">

```bash
npx intlayer extract
```

Wählen Sie die Komponenten aus, die umgestellt werden sollen. Beginnen Sie mit einer Seite und prüfen Sie, ob sie noch rendert, bevor Sie den Rest umstellen.

</Step>
<Step number={3} title="Übersetzen">

```bash
npx intlayer fill
```

![Der Befehl npx intlayer fill übersetzt einen Titel ins Englische, Französische und Spanische](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Der Befehl übersetzt die fehlenden Inhalte und behält vorhandene Übersetzungen. Sie bezahlen die Tokens bei Ihrem KI-Anbieter oder nutzen ein lokales Modell mit Ollama.

</Step>
<Step number={4} title="Ergebnis prüfen">

```bash
npx intlayer test
```

Lassen Sie einen Muttersprachler die wichtigsten Seiten lesen: Startseite, Preise, Checkout und Rechtstexte. Achten Sie auch auf überlaufende Buttons, denn deutscher oder französischer Text ist oft länger als englischer.

</Step>
<Step number={5} title="Jede Sprache für Nutzer und Suchmaschinen auffindbar machen">

Fügen Sie einen Sprachumschalter hinzu, geben Sie jeder Sprache eine eigene URL und deklarieren Sie `hreflang`-Links. Die Anleitung für Ihr Framework zeigt den Code.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [Vite und React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack.md)
- [Vite und Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro.md)
- [hreflang-Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie kann ich meine App kostenlos übersetzen?">

Nutzen Sie eine Open-Source-i18n-Bibliothek und schreiben Sie die Übersetzungen selbst, oder überlassen Sie sie einem Coding-Agent, den Sie bereits bezahlen, oder einem lokalen Modell. Die Bibliothek und die CLI von Intlayer sind unter Apache 2.0 kostenlos, und `intlayer fill` funktioniert mit Ollama. So können Sie übersetzen, ohne für eine API zu zahlen.

</Question>
<Question title="Kann ich meine App übersetzen, ohne den Code umzuschreiben?">

Ja. Ein Compiler extrahiert die Texte beim Build, während in Ihren Komponenten normaler Text steht. Ein Widget geht weiter und lässt den Code fast unberührt, dafür hängen Ihre Übersetzungen dann von einem externen Dienst ab.

</Question>
<Question title="Können ChatGPT oder Claude meine App übersetzen?">

Ja, beide können Ihre Übersetzungsdateien übersetzen. Geben Sie dem Modell den Zweck der App und eine Liste der Wörter, die bleiben sollen, und führen Sie danach einen Check wie `intlayer test` aus, denn Modelle können in großen Dateien Strings überspringen.

</Question>
<Question title="Sollte ich ein eigenes Übersetzungssystem bauen oder eine Bibliothek nutzen?">

Nutzen Sie für alles, was in Produktion geht, eine Bibliothek. Eine Lookup-Funktion ist schnell geschrieben, aber die Probleme entstehen bei Sprach-URLs, Cookies, Pluralformen, Server-Rendering und SEO, und bestehende Bibliotheken lösen sie bereits.

</Question>
<Question title="Kann ich Intlayer mit next-intl oder i18next verwenden?">

Ja. Intlayer kann Ihre vorhandenen Message-Dateien ergänzen, während Ihre Bibliothek sie weiter anzeigt, oder mit einem Compat-Adapter die Engine hinter derselben API ersetzen. Ihre Übersetzungsaufrufe bleiben in beiden Fällen gleich.

</Question>
<Question title="In welche Sprachen sollte ich meine App zuerst übersetzen?">

Sehen Sie sich in Ihren Analytics die Länder und Browsersprachen an und beginnen Sie mit der einen oder den zwei Sprachen, die schon Nutzer bringen. Eine weitere Sprache braucht später eine Zeile in der Config und einen neuen Lauf von `intlayer fill`.

</Question>

</FAQ>
