---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Inserimento: variabili nei contenuti tradotti"
description: "Inserisci valori dinamici nei testi tradotti con il nodo insert() di Intlayer e i {{placeholder}}, tipizzati dalla dichiarazione dei contenuti."
keywords:
  - Inserimento
  - Contenuto Dinamico
  - Segnaposto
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
    changes: "Gli esempi JSON usano la chiave `$insert`, che sostituisce `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Decorazione automatica del contenuto di inserimento"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Contenuto di Inserimento / Inserimento in Intlayer

## Come Funziona l'Inserimento

La funzione `insert` contrassegna i segnaposto in una stringa, come `{{name}}` o `{{age}}`, che la tua applicazione compila a runtime.

Con React Intlayer o Next Intlayer, passa un oggetto con un valore per ogni segnaposto. Intlayer renderizza la stringa con i valori sostituiti.

## Configurare il Contenuto di Inserimento

Dichiara le inserzioni in un modulo di contenuto.

<Tabs>
  <Tab label="Avvolgimento manuale" value="manual-wrapping">
    Dichiara l'inserzione con la funzione `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Ciao, mi chiamo {{name}} e ho {{age}} anni!"),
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
          "$insert": "Ciao, mi chiamo {{name}} e ho {{age}} anni!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Rilevamento automatico" value="automatic-detection">
    Intlayer trasforma automaticamente le stringhe che contengono indicatori di inserimento come `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Ciao, mi chiamo {{name}} e ho {{age}} anni!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Ciao, mi chiamo {{name}} e ho {{age}} anni!",
      },
    }
    ```

  </Tab>
</Tabs>

> Nei file `.content.json` e `.content.yaml`, la chiave `$insert` dichiara un inserimento, come fa `insert()` in TypeScript. Il suo valore è una stringa o un nodo che ne produce una, come `{ "$insert": { "$t": { … } } }`. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

## Utilizzo del contenuto di inserimento con React Intlayer

In un componente React, leggi la chiave con `useIntlayer` di `react-intlayer`, poi chiama l'inserzione con un oggetto che associa ogni segnaposto al suo valore.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: "Ciao, mi chiamo John e ho 30 anni!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Puoi riutilizzare lo stesso inserimento con valori diversi */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Domande frequenti

<FAQ>

<Question title="Come aggiungo una variabile a una stringa tradotta in Intlayer?">

Racchiudi `t()` in `insert()`. Ogni lingua mette il placeholder dove la sua grammatica lo richiede:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

Nel componente, chiama `greeting({ name: "Alice" })`. TypeScript sa così quali nomi di placeholder si aspetta il nodo.

</Question>

<Question title="Cosa succede se manca il valore di un placeholder?">

Intlayer sostituisce il placeholder con una stringa vuota, quindi le parentesi graffe non compaiono a schermo ma la frase può risultare strana. Con TypeScript, i tipi generati elencano i nomi dei placeholder attesi e segnalano una chiamata che ne omette uno. I valori provenienti da un'API possono comunque essere `undefined` a runtime, quindi assegna loro un default prima di passarli.

</Question>

</FAQ>

## Risorse Aggiuntive

Documentazione correlata:

- [Documentazione CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
