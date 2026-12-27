---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentazione Hook useDictionary | next-intlayer
description: "Usa useDictionary in Next.js per interpretare un oggetto dizionario dichiarato da te, con le traduzioni risolte per la locale corrente."
keywords:
  - useDictionary
  - dizionario
  - chiave
  - Intlayer
  - Internazionalizzazione
  - Documentazione
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - next-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Integrazione React: Documentazione Hook `useDictionary`

`useDictionary` legge contenuti localizzati da un oggetto dizionario, nei componenti client e server.

## Importazione di `useDictionary` in React

L'hook `useDictionary` può essere integrato nelle applicazioni React importandolo in base al contesto:

- **Componente Client:**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer"; // Utilizzato nei componenti React lato client
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer"; // Utilizzato nei componenti React lato client
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer"); // Utilizzato nei componenti React lato client
  ```

- **Componente Server:**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer/server"; // Utilizzato nei componenti React lato server
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer/server"; // Utilizzato nei componenti React lato server
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer/server"); // Utilizzato nei componenti React lato server
  ```

## Parametri

L'hook accetta due parametri:

1. **`dictionary`**: Un oggetto dizionario dichiarato contenente contenuti localizzati per chiavi specifiche.
2. **`locale`** (opzionale): La localizzazione desiderata. Per default è quella del contesto corrente se non specificata.

## Dizionario

Tutti gli oggetti dizionario devono essere dichiarati in file di contenuto strutturati per garantire la sicurezza dei tipi e prevenire errori a runtime. Puoi trovare le [istruzioni di configurazione qui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md). Ecco un esempio di dichiarazione del contenuto:

```typescript fileName="component.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const exampleContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Client Component Example",
      fr: "Exemple de composant client",
      es: "Ejemplo de componente cliente",
    }),
    content: t({
      en: "This is the content of a client component example",
      fr: "Ceci est le contenu d'un exemple de composant client",
      es: "Este es el contenido de un ejemplo de componente cliente",
    }),
  },
} satisfies Dictionary;

export default exampleContent;
```

- [File di dichiarazione dei contenuti (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

## Esempio di utilizzo in un componente client React

Di seguito è riportato un esempio di come utilizzare l'hook `useDictionary` in un componente React:

```tsx fileName="ClientComponentExample.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useDictionary } from "next-intlayer";
import clientComponentExampleContent from "./component.content";

const ClientComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## Esempio di utilizzo in un componente React Server

Fuori da `IntlayerProvider` (o `IntlayerServerProvider` per Intlayer < 9.4), l'hook server usa la locale della richiesta. Passa `locale` come secondo argomento per forzarne una:

```tsx fileName="ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useDictionary } from "next-intlayer/server";
import clientComponentExampleContent from "./component.content";

const ServerComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## Note sugli Attributi

Come con `useIntlayer`, aggiungi `.value` quando un attributo richiede una stringa semplice:

```jsx
<button title={content.title.value}>{content.content}</button>
```

## Suggerimenti Aggiuntivi

- **Sicurezza dei Tipi**: Usa sempre `Dictionary` per definire i tuoi dizionari per garantire la sicurezza dei tipi.
- **Aggiornamenti di Localizzazione**: Quando si aggiorna il contenuto, assicurarsi che tutte le localizzazioni siano coerenti per evitare traduzioni mancanti.
