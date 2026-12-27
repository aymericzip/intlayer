---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Function Fetching: Inhalte aus Funktionen laden"
description: "Deklarieren Sie Intlayer-Inhalte aus synchronen oder asynchronen Funktionen, etwa um Übersetzungen beim Build von einer API zu holen."
keywords:
  - Funktionsabruf
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initialer Verlauf"
author: aymericzip
---

# Funktionsabruf

Ein Inhaltsfeld kann eine synchrone oder asynchrone Funktion sein. Intlayer führt sie beim Build aus und speichert das Ergebnis, das ein JSON-Objekt oder ein einfacher Wert wie String oder Zahl sein muss.

> Warnung: Funktionsabruf ist derzeit in JSON-Inhaltsdeklarationen und entfernten Inhaltsdeklarationsdateien nicht verfügbar.

## Funktionsdeklarationen

Eine synchrone Funktion:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "Dies ist der Inhalt, der von einer Funktion gerendert wird",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Dies ist der Inhalt, der von einer Funktion gerendert wird"
  }
}
```

Die Funktion `text` gibt einen String zurück. Rendern Sie ihn in React mit einem Interpreter-Paket wie `react-intlayer`.

## Asynchrone Funktionsabfrage

Eine asynchrone Funktion kann Daten aus einer externen Quelle abrufen oder Mock-Daten zurückgeben.

Diese simuliert eine Serveranfrage:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Warte 200ms, um einen Abruf vom Server zu simulieren
  return await setTimeout(200).then(
    () => "Dies ist der vom Server abgerufene Inhalt"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Es ist nicht möglich, Inhalte aus einer JSON-Datei abzurufen, verwenden Sie stattdessen eine .ts- oder .js-Datei
```

`fakeFetch` wartet, um die Antwortzeit eines Servers nachzuahmen. Intlayer führt die Funktion aus und nutzt das Ergebnis als Inhalt von `text`.

## Remote-Inhalte abrufen

Sie können einem Inhaltsfeld auch ein Promise zuweisen. Intlayer wartet beim Erstellen der Wörterbücher darauf und setzt den aufgelösten Wert ein:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Es ist nicht möglich, Inhalte aus einer JSON-Datei abzurufen, verwenden Sie stattdessen eine .ts- oder .js-Datei
```

> Die Anfrage wird zur Build-Zeit ausgeführt, die abgerufenen Daten sind also eine im Wörterbuch eingebettete Momentaufnahme. Erstellen Sie Ihre Wörterbücher neu, um sie zu aktualisieren.

## Verwendung von funktionsbasierten Inhalten in React-Komponenten

Rufen Sie in einer React-Komponente `useIntlayer` aus `react-intlayer` mit der Content-ID auf:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Ausgabe: Dies ist der Inhalt, der von einer Funktion gerendert wird */}
      <p>{asyncFunctionContent.text}</p>
      {/* Ausgabe: Dies ist der Inhalt, der vom Server abgerufen wurde */}
    </div>
  );
};

export default MyComponent;
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie aktualisiere ich Übersetzungen, die von einer API abgerufen werden?">

Bauen Sie die Dictionaries neu, zum Beispiel mit `npx intlayer build`, oder deployen Sie erneut. Die Funktion läuft während des Builds, und ihr Ergebnis ist ein Snapshot, eine Änderung in Ihrer API erreicht eine laufende App also nicht. Wenn Redakteure Änderungen ohne Deployment veröffentlichen müssen, nutzen Sie [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) mit Intlayer Studio.

</Question>

<Question title="Kann eine Content-Funktion die aktuelle Locale erhalten?">

Nein. Intlayer ruft sie ohne Argumente auf, einmal für das Dictionary. Geben Sie einen `t()`-Node mit allen Sprachen zurück, und die lesende Komponente wählt die richtige.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Kann ich in einer Content-Funktion einen API-Key verwenden?">

Ja, lesen Sie ihn aus `process.env`. Die Funktion läuft in Node.js auf dem Rechner, der die Dictionaries baut, und nur ihr Rückgabewert wird gespeichert. Der Key gelangt also nicht ins Client-Bundle, sofern Sie ihn nicht zurückgeben. Stellen Sie sicher, dass die Variable auch in Ihrer CI- oder Hosting-Build-Umgebung definiert ist.

</Question>

<Question title="Was passiert, wenn der API-Request während des Builds fehlschlägt?">

Wirft die Funktion oder wird das Promise rejected, loggt Intlayer den Fehler und lässt dieses Dictionary weg, einschließlich seiner statischen Felder. Fangen Sie Fehler innerhalb der Funktion ab und geben Sie Fallback-Text zurück, wenn der Inhalt immer vorhanden sein muss. Prüfen Sie auch den HTTP-Status, da `fetch` bei einem 404 oder 500 nicht rejected.

</Question>

</FAQ>
