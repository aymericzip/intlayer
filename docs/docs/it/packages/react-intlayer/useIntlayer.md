---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentazione Hook useIntlayer | react-intlayer
description: "Usa useIntlayer in React per leggere il contenuto localizzato di un dizionario tramite chiave, tipizzato dai file di dichiarazione dei contenuti."
keywords:
  - useIntlayer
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
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Storia iniziale"
author: aymericzip
---

# Documentazione dell'hook useIntlayer

L'hook `useIntlayer` permette di recuperare contenuti localizzati da un dizionario tramite la sua chiave. Si basa su `useDictionary`, ma inietta automaticamente una versione ottimizzata del dizionario dalle dichiarazioni generate.

## Utilizzo

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Descrizione

L'hook esegue le seguenti operazioni:

1. **Rilevamento della locale**: Usa la locale corrente del contesto `IntlayerProvider`.
2. **Iniezione del dizionario**: Inietta automaticamente il contenuto del dizionario corrispondente alla chiave, usando le dichiarazioni ottimizzate generate dal compilatore Intlayer.
3. **Elaborazione delle traduzioni**: Risolve il contenuto in base alla locale rilevata, elaborando le definizioni `t()`, `enu()` ecc. presenti nel dizionario.
