---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Hook useDictionary - Documentazione React Intlayer
description: "Usa useDictionary in React per interpretare un oggetto dizionario dichiarato da te, con traduzioni, enumerazioni e altro risolti."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - localizzazione
  - i18n
  - dizionario
  - traduzione
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Documentazione dell'hook useDictionary

L'hook `useDictionary` permette di elaborare un oggetto simile a un dizionario (con chiave e contenuto) e di gestirne traduzioni, enumerazioni ecc. A differenza di `useIntlayer`, pensato per le dichiarazioni di dizionari generate, `useDictionary` è più flessibile e si può usare con qualsiasi oggetto che segua la struttura di un dizionario.

## Utilizzo

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Descrizione

L'hook esegue le seguenti operazioni:

1. **Rilevamento della locale**: Usa la locale corrente del contesto `IntlayerProvider`.
2. **Elaborazione delle traduzioni**: Risolve il contenuto in base alla locale rilevata, elaborando le definizioni `t()`, `enu()` ecc. presenti nell'oggetto.
3. **Contenuto flessibile**: Lavora direttamente con l'oggetto ricevuto, quindi è adatto a oggetti che non fanno parte dei dizionari precompilati. Il risultato è memoizzato in base alla `key` del dizionario e alla locale, quindi modificare solo `content` non lo ricalcola.
