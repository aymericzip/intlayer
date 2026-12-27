---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dynamische Wörterbücher: Collections und Varianten"
description: Überblick über die Funktionen für dynamische Wörterbücher von Intlayer, Sammlungen und Varianten, zum Erstellen flexibler, zur Laufzeit gesteuerter i18n-Inhalte.
keywords:
  - Dynamische Wörterbücher
  - Sammlungen
  - Varianten
  - Intlayer
  - Internationalisierung
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Build-Optimierung und Ladeverhalten ergänzt"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Dynamische Datensätze in Varianten zusammengeführt, `variant` akzeptiert jetzt einen String oder ein Objekt"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Veröffentlichung der Funktion für dynamische Wörterbücher"
author: aymericzip
---

# Dynamische Wörterbücher

Zwei Metadatenfelder auf oberster Ebene erlauben einem Key mehr als ein statisches Wörterbuch. Sie werden in der Inhaltsdatei ohne Wrapper-Funktion deklariert.

| Funktion                                                                                                        | Metadatenfeld                             | Selektor in `useIntlayer`                         |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------- |
| [Sammlungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md) | `item: N`                                 | `{ item: N }`                                     |
| [Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md)     | `variant: "name"` _oder_ `variant: { … }` | `{ variant: "name" }` _oder_ `{ variant: { … } }` |

Beide lassen sich mit dem Locale-Argument kombinieren und unterstützen Lazy Loading über `importMode`.

## Wann was verwenden

- **Sammlungen**: geordnete Liste von Elementen, die in separaten Dateien verwaltet werden (FAQ-Einträge, Blogbeiträge, Produkte).
- **Varianten**: benannte oder strukturierte Inhaltsalternativen:
  - eine **String**-Variante für A/B-Tests, saisonale Banner oder Funktion-Flags;
  - eine **Objekt**-Variante für Studio-Datensätze, benutzerspezifische Inhalte oder beliebige Inhalte, die über eine Reihe von Feldern adressiert werden (die früheren „dynamischen Datensätze").

> Das frühere Feld `meta` für Inhalte mit Record-Schlüsseln ist jetzt Teil von `variant`: Übergeben Sie `variant` ein **Objekt**.

## Selektor-Disambiguierung

Ein Key kann beide deklarieren (z. B. eine Collection, deren Einträge jeweils eine Variante haben). Auflösungsreihenfolge:

```
variant → item
```

So gibt `{ variant: "promo" }` bei einem Variant-×-Item-Schlüssel alle Promo-Elemente als Array zurück, und das Hinzufügen von `{ item: 2 }` grenzt es auf einen einzelnen Eintrag ein.

## Häufig gestellte Fragen

<FAQ>

<Question title="Können mehrere Content-Dateien denselben Dictionary-Key verwenden?">

Ja. Einfache Dateien mit demselben `key` werden zu einem Dictionary zusammengeführt, und `priority` entscheidet, welcher Wert bei einem Konflikt gewinnt. Das Hinzufügen von `item` oder `variant` hält die Dateien stattdessen getrennt: `item` baut eine Liste, die Sie ganz oder Eintrag für Eintrag lesen, und `variant` liefert Alternativen, von denen eine ausgewählt wird.

</Question>

<Question title="Wie lade ich in React oder Next.js übersetzte Inhalte per Datenbank-ID?">

Beide Felder funktionieren. Verwenden Sie `item: "<record id>"`, wenn die Datensätze eine Liste bilden, etwa Produkte oder Posts, und lesen Sie einen mit `useIntlayer("products", { item: id })`. Verwenden Sie ein Objekt als `variant`, wenn mehrere Felder einen Eintrag identifizieren, etwa `{ id, userId }`. Eine unbekannte ID gibt `null` zurück. Siehe [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
