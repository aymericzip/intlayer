---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "Function fetching: caricare contenuti da funzioni"
description: "Dichiara contenuti Intlayer da funzioni sincrone o asincrone, ad esempio per recuperare traduzioni da un'API durante la build."
keywords:
  - Recupero Funzioni
  - Internazionalizzazione
  - Documentazione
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
    changes: "Cronologia iniziale"
author: aymericzip
---

# Recupero Funzioni

Un campo di contenuto può essere una funzione sincrona o asincrona. Intlayer la esegue in fase di build e salva il risultato, che deve essere un oggetto JSON o un valore semplice come una stringa o un numero.

> Attenzione: il recupero di funzioni non è attualmente disponibile nelle dichiarazioni di contenuto JSON e nei file di dichiarazioni di contenuto remoti.

## Dichiarazioni di Funzioni

Una funzione sincrona:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "Questo è il contenuto reso da una funzione",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Questo è il contenuto reso da una funzione"
  }
}
```

La funzione `text` restituisce una stringa. Renderizzala in React con un pacchetto interprete come `react-intlayer`.

## Recupero di Funzioni Asincrone

Una funzione asincrona può recuperare dati da una fonte esterna o restituire dati fittizi.

Questa simula una richiesta al server:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Attendi 200ms per simulare un recupero dal server
  return await setTimeout(200).then(
    () => "Questo è il contenuto recuperato dal server"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Impossibile recuperare contenuti da un file JSON, usa invece un file .ts o .js
```

`fakeFetch` attende per imitare il tempo di risposta del server. Intlayer la esegue e usa il risultato come contenuto di `text`.

## Recupero di Contenuti Remoti

Puoi anche assegnare una promise a un campo di contenuto. Intlayer la attende durante la build dei dizionari e inserisce il valore risolto:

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
Impossibile recuperare contenuti da un file JSON, usa invece un file .ts o .js
```

> La richiesta viene eseguita in fase di build, quindi i dati recuperati sono uno snapshot incorporato nel dizionario. Ricostruisci i dizionari per aggiornarlo.

## Utilizzo di Contenuti Basati su Funzioni nei Componenti React

In un componente React, chiama `useIntlayer` di `react-intlayer` con l'ID del contenuto:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Output: Questo è il contenuto reso da una funzione */}
      <p>{asyncFunctionContent.text}</p>
      {/* Output: Questo è il contenuto recuperato dal server */}
    </div>
  );
};

export default MyComponent;
```
