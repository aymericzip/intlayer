---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18n Bedeutung: Was ist Internationalisierung? (vs. l10n)"
description: "i18n steht für Internationalisierung: i, 18 Buchstaben, n. Was dazugehört, wie es sich von l10n, g11n und t9n unterscheidet, mit Codebeispielen und typischen Fallstricken."
keywords:
  - i18n Bedeutung
  - Wofür steht i18n
  - was ist i18n
  - i18n
  - i18n vs l10n
  - l10n
  - Internationalisierung
  - Lokalisierung
  - Blog
  - Webentwicklung
  - mehrsprachig
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18n Bedeutung: Was Internationalisierung ist und wie sie sich von l10n unterscheidet

**i18n** ist die Abkürzung für Internationalisierung (englisch „internationalization“): der erste Buchstabe i, der letzte Buchstabe n und die 18 Buchstaben dazwischen. Gemeint ist, Software so zu bauen, dass sie sich an jede Sprache und Region anpassen lässt (Texte, Datumsangaben, Zahlen, Währungen, Textrichtung), ohne ihren Code zu ändern.

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Inhaltsverzeichnis

<TOC/>

## Was bedeutet i18n?

„i18n“ ist ein Numeronym: ein Wort, das auf seinen ersten Buchstaben, die Anzahl der weggelassenen Buchstaben und seinen letzten Buchstaben verkürzt wird. Entwickler verwenden es, weil das ganze Wort lang zu tippen ist. Weitere verbreitete Beispiele sind l10n (Lokalisierung, englisch „localization“) und a11y (Barrierefreiheit, englisch „accessibility“).

In der Praxis hält eine internationalisierte App ihre Texte und Formate aus dem Code heraus. Statt eines fest kodierten Labels:

```jsx
<button>Absenden</button>
```

liest die Komponente einen Schlüssel, und die App lädt das passende Dictionary für die Sprache des Nutzers:

```jsx
<button>{t("submit_button")}</button>
```

Um Japanisch hinzuzufügen, ergänzen Sie ein japanisches Dictionary und lassen die Komponente, wie sie ist.

## i18n vs. l10n, g11n und t9n

| Begriff | Steht für                                    | Was dazugehört                                                                                                      | Beispiel                                                                                         |
| :------ | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------- |
| i18n    | internationalization (Internationalisierung) | Den Code für jede Locale vorbereiten: ausgelagerte Strings, locale-abhängige Formatierung, Rechts-nach-links-Layout | `<button>Absenden</button>` durch `t("submit_button")` ersetzen                                  |
| l10n    | localization (Lokalisierung)                 | Das Produkt an eine Locale anpassen: übersetzte Texte, lokale Formate, Bilder, rechtliche Inhalte                   | Die französische Version mit „Envoyer“ und Datumsangaben im Format Tag/Monat/Jahr ausliefern     |
| g11n    | globalization (Globalisierung)               | Die Gesamtstrategie, in mehreren Märkten zu verkaufen, die i18n und l10n kombiniert                                 | Entscheiden, in Deutschland und Japan zu starten, und dann die Arbeit für beide Märkte erledigen |
| t9n     | translation (Übersetzung)                    | Text von einer Sprache in eine andere übertragen. Sie ist ein Teil von l10n                                         | „Absenden“ mit „Envoyer“ übersetzen                                                              |

i18n wird einmal erledigt, meist von Entwicklern. l10n wiederholt sich für jede neue Locale, oft durch Übersetzer. Stellen Sie sich i18n als den Bau eines Autos vor, dessen Lenkrad auf beiden Seiten sitzen kann, und l10n als das Versetzen des Lenkrads nach rechts, um das Auto in Großbritannien zu verkaufen.

## Wie i18n im Code aussieht

Eine minimale Version, ganz ohne Bibliothek:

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

Echte Apps brauchen mehr: Plurale, Lazy Loading pro Seite und pro Locale, typisierte Schlüssel, Locale-Routing. Genau das übernehmen i18n-Bibliotheken. So wählen Sie eine für Ihren Stack aus:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)
- [Vue und Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_vue_i18n_library.md)
- [Svelte und SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [So übersetzen Sie Ihre App in mehrere Sprachen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_translate_an_app.md)

## Was sollte internationalisiert werden?

1. Texte: Überschriften, Fließtext, Buttons, Platzhalter.
2. Fehlermeldungen: „Ungültige E-Mail-Adresse“ wird auf Französisch zu „Adresse e-mail non valide“.
3. E-Mails und Benachrichtigungen: Passwort-Resets, Bestellbestätigungen, Push-Nachrichten.
4. Labels für Barrierefreiheit: `alt`-Texte und `aria-label`-Werte, damit Screenreader die Sprache des Nutzers sprechen.
5. Zahlen: „1,000.50“ in den USA, „1.000,50“ in Deutschland.
6. Währungen: Symbol, Position und Trennzeichen ändern sich („$1,000.50“ vs. „1.000,50 €“). Den Betrag selbst umzurechnen ist eine Preisentscheidung, die außerhalb von i18n liegt.
7. Einheiten: 68°F für Nutzer in den USA, 20°C für die meisten anderen.
8. Textrichtung: Arabisch und Hebräisch werden von rechts nach links gelesen, das Layout muss also gespiegelt werden.
9. Datum und Uhrzeit: „12/25/2026, 3:00 PM“ in den USA, „25/12/2026 15:00“ in Frankreich.
10. Zeitzonen: Ein Webinar um 15:00 Uhr EST beginnt für Zuschauer in London um 20:00 Uhr GMT.

## Warum i18n wichtig ist

Menschen, die kein Englisch lesen, können Ihr Produkt nur nutzen, wenn es ihre Sprache spricht, und Datumsangaben, Preise und Einheiten im gewohnten Format lassen sich leichter richtig lesen. Suchmaschinen können außerdem jede Sprachversion in ihrem eigenen Markt ranken, sofern URLs, `hreflang`-Tags und `<html lang>` korrekt gesetzt sind. Siehe [SEO und i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md) und den [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md).

- [SEO und i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md)
- [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md)

## Häufige i18n-Herausforderungen

![i18n pain illustration](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Wartung: Jede Inhaltsänderung muss in jeder Sprache ankommen, sonst driften die Versionen auseinander.
- String-Verkettung: `"Hello, " + username + "!"` funktioniert nicht in Sprachen mit anderer Wortstellung. Verwenden Sie Platzhalter wie `Hello, {username}!`.
- Plurale: Englisch hat zwei Formen, Arabisch sechs, Japanisch eine. Verwenden Sie ICU MessageFormat oder die Plural-API Ihrer Bibliothek. Siehe [ICU Message Format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/icu_message_format.md).
- Textlänge: Deutsche Strings sind oft länger als englische, deshalb laufen Buttons mit fester Breite über.
- Encoding: Verwenden Sie überall UTF-8, sonst werden nicht-lateinische Schriften zu Zeichensalat.
- Sprachwechsel: Nutzer erwarten, die Sprache wechseln zu können, ohne die App neu zu laden oder sich erneut anzumelden.
- Rechts-nach-links-Unterstützung: Wer RTL erst spät ergänzt, muss das Layout überarbeiten.
- Kulturelle Bedeutung: Icons, Farben und Gesten bedeuten nicht überall dasselbe.

- [ICU Message Format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/icu_message_format.md)

## Best Practices

- Planen Sie i18n ab dem ersten Commit. Nachrüsten heißt, fest kodierte Strings in der gesamten Codebase aufzuspüren.
- Verwenden Sie eine Bibliothek. Plurale, Interpolation und Formatierung sind gelöste Probleme.
- Lassen Sie keinen fest kodierten Text in Komponenten. Eine Lint-Regel kann das erzwingen.
- Verwenden Sie die `Intl`-APIs für Datumsangaben, Zahlen, Währungen und Listen, statt von Hand zu formatieren. Siehe [Datums-, Uhrzeit- und Zahlenformatierung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/date_time_number_formatting_locales.md).
- Fangen Sie fehlende Übersetzungen in der CI ab, bevor sie bei Nutzern ankommen. Siehe [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md).
- Geben Sie Übersetzern Kontext: Screenshots, ein visueller Editor oder eine Preview-Umgebung verhindern Übersetzungen, die nicht in die UI passen.

- [Datums-, Uhrzeit- und Zahlenformatierung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/date_time_number_formatting_locales.md)
- [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md)

## Übersetzungsdateien vs. CMS

Für einen Blog oder eine Marketing-Website verwaltet ein CMS wie WordPress, Wix oder Drupal mehrere Sprachen meist schon von Haus aus. Bei einer Anwendung mit Geschäftslogik liegen die Inhalte eher in Übersetzungsdateien in der Codebase, verwaltet von einer i18n-Bibliothek.

Übersetzungsdateien haben einen Nachteil: Eine Inhaltsänderung erfordert eine Codeänderung und ein Deployment. Inhalte in ein Headless CMS auszulagern löst das, bringt aber eigene Kosten mit sich:

- Nicht jedes CMS unterstützt mehrere Sprachen gut, also häufen sich Plugins und Workarounds.
- Locales werden zweimal konfiguriert, einmal im CMS und einmal in der App.
- Inhalte, die zwischen CMS und Code aufgeteilt sind, lassen sich schwerer konsistent halten.
- Premium-CMS-Tarife und i18n-Add-ons kosten Geld.

Entscheiden Sie danach, wer die Inhalte bearbeitet. Sind es Entwickler, reichen Dateien im Repo. Ist es ein Content-Team, planen Sie ein CMS oder einen Editor ein, der mit Ihren Übersetzungsdateien verbunden ist.

## Häufig gestellte Fragen

<FAQ>

<Question title="Wofür steht i18n?">

Für Internationalisierung (englisch „internationalization“). Die „18“ ersetzt die 18 Buchstaben zwischen dem ersten „i“ und dem letzten „n“ des englischen Wortes.

</Question>

<Question title="Wie spricht man i18n aus?">

Im Englischen meist „i-eighteen-n“, im Deutschen auch „i-achtzehn-n“. Manche sagen einfach „Internationalisierung“.

</Question>

<Question title="Was ist der Unterschied zwischen i18n und l10n?">

i18n bereitet den Code darauf vor, jede Locale zu unterstützen. l10n (Lokalisierung) passt das Produkt an eine bestimmte Locale an, indem Texte übersetzt und lokale Formate angewendet werden.

</Question>

<Question title="Ist i18n dasselbe wie Übersetzung?">

Nein. Übersetzung (t9n) betrifft nur den Text. i18n umfasst auch Plurale, Datumsangaben, Zahlen, Währungen, Textrichtung und die Codestruktur, die all das austauschbar macht.

</Question>

<Question title="Lässt sich i18n später zu einer bestehenden App hinzufügen?">

Ja, aber es kostet mehr, als direkt damit zu beginnen: Jeder fest kodierte String muss gefunden und ausgelagert werden, und Layouts, die für eine Sprache gebaut wurden, müssen für längere Texte oder Rechts-nach-links-Schriften oft überarbeitet werden.

</Question>

</FAQ>
