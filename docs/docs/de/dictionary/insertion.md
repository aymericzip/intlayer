---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Insertion: Variablen in übersetzten Inhalten"
description: "Fügen Sie mit dem insert()-Knoten von Intlayer und {{Platzhaltern}} dynamische Werte in übersetzte Texte ein, typisiert aus Ihrer Deklaration."
keywords:
  - Einfügung
  - Dynamischer Inhalt
  - Platzhalter
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$insert`, der `nodeType` ersetzt"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Automatische Dekoration von Insertion-Inhalten"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initiale Historie"
author: aymericzip
---

# Einfügeinhalt / Einfügung in Intlayer

## Wie Einfügung funktioniert

Die Funktion `insert` markiert Platzhalter in einem String, etwa `{{name}}` oder `{{age}}`, die Ihre Anwendung zur Laufzeit füllt.

Mit React Intlayer oder Next Intlayer übergeben Sie ein Objekt mit einem Wert je Platzhalter. Intlayer rendert den String mit den ersetzten Werten.

## Einfügeinhalt einrichten

Deklarieren Sie Insertions in einem Inhaltsmodul.

<Tabs>
  <Tab label="Manuelles Wrapping" value="manual-wrapping">
    Deklarieren Sie die Insertion mit der Funktion `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "Hallo, mein Name ist {{name}} und ich bin {{age}} Jahre alt!"
        ),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Hallo, mein Name ist {{name}} und ich bin {{age}} Jahre alt!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Automatische Erkennung" value="automatic-detection">
    Strings mit Einfügemarkierungen wie `{{name}}` transformiert Intlayer automatisch.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Hallo, mein Name ist {{name}} und ich bin {{age}} Jahre alt!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Hallo, mein Name ist {{name}} und ich bin {{age}} Jahre alt!",
      },
    }
    ```

  </Tab>
</Tabs>

> In `.content.json`- und `.content.yaml`-Dateien deklariert der Schlüssel `$insert` eine Insertion, so wie `insert()` in TypeScript. Sein Wert ist ein String oder ein Knoten, der einen String erzeugt, etwa `{ "$insert": { "$t": { … } } }`. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

## Verwendung von Einfügeinhalten mit React Intlayer

Lesen Sie in einer React-Komponente den Schlüssel mit `useIntlayer` aus `react-intlayer` und rufen Sie die Insertion mit einem Objekt auf, das jedem Platzhalter seinen Wert zuordnet.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Ausgabe: "Hallo, mein Name ist John und ich bin 30 Jahre alt!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Sie können denselben Einfügeinhalt mit unterschiedlichen Werten wiederverwenden */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie füge ich in Intlayer eine Variable in einen übersetzten String ein?">

Umschließen Sie `t()` mit `insert()`. Jede Sprache platziert den Platzhalter dort, wo ihre Grammatik ihn braucht:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

Rufen Sie in Ihrer Komponente `greeting({ name: "Alice" })` auf. TypeScript weiß dann, welche Platzhalternamen der Node erwartet.

</Question>

<Question title="Was passiert, wenn ein Platzhalterwert fehlt?">

Intlayer ersetzt den Platzhalter durch einen leeren String, die Klammern erscheinen also nicht auf dem Bildschirm, der Satz kann aber seltsam klingen. Mit TypeScript listen die generierten Typen die erwarteten Platzhalternamen auf und melden einen Aufruf, der einen auslässt. Werte aus einer API können zur Laufzeit trotzdem `undefined` sein, geben Sie ihnen also vor der Übergabe einen Standardwert.

</Question>

</FAQ>

## Zusätzliche Ressourcen

Verwandte Dokumentation:

- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
