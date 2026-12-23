---
createdAt: 2025-03-13
updatedAt: 2026-12-22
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

In Intlayer wird Einfügeinhalt durch die Funktion `insertion` realisiert, die Platzhalterfelder in einem String erkennt (wie `{{name}}` oder `{{age}}`), welche zur Laufzeit dynamisch ersetzt werden können. Dieser Ansatz ermöglicht es Ihnen, flexible, vorlagenähnliche Strings zu erstellen, bei denen bestimmte Teile des Inhalts durch Daten bestimmt werden, die aus Ihrer Anwendung übergeben werden.

Wenn Intlayer mit React Intlayer oder Next Intlayer integriert ist, können Sie einfach das Datenobjekt bereitstellen, das die Werte für jeden Platzhalter enthält, und Intlayer rendert den Inhalt automatisch mit den ersetzten Platzhaltern.

## Einfügeinhalt einrichten

Um Einfügeinhalt in Ihrem Intlayer-Projekt einzurichten, erstellen Sie ein Inhaltsmodul, das Ihre Einfügedefinitionen enthält.

<Tabs>
  <Tab label="Manuelles Wrapping" value="manual-wrapping">
    Verwenden Sie die Funktion `insert`, um Einfügeinhalt explizit zu deklarieren.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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
    Wenn der String gängige Einfügeindikatoren (wie `{{name}}`) enthält, wird Intlayer ihn automatisch transformieren.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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

Um Einfügeinhalte innerhalb einer React-Komponente zu verwenden, importieren Sie den `useIntlayer`-Hook aus dem `react-intlayer`-Paket und verwenden ihn. Dieser Hook ruft den Inhalt für den angegebenen Schlüssel ab und ermöglicht es Ihnen, ein Objekt zu übergeben, das jeden Platzhalter in Ihrem Inhalt auf den Wert abbildet, den Sie anzeigen möchten.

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

## Zusätzliche Ressourcen

Für detailliertere Informationen zur Konfiguration und Nutzung verweisen wir auf die folgenden Ressourcen:

- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)

Diese Ressourcen bieten weitere Einblicke in die Einrichtung und Nutzung von Intlayer in verschiedenen Umgebungen und Frameworks.
