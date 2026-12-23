---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Documentation du hook useIntlayer | solid-intlayer
description: "Utilisez useIntlayer dans Solid pour lire le contenu localisé d'un dictionnaire par sa clé, sous forme de valeurs réactives qui suivent la locale."
keywords:
  - useIntlayer
  - dictionnaire
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Le second argument de chaque hook de lecture peut être une fonction qui retourne la locale ou le sélecteur"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# Documentation du hook useIntlayer

Le hook `useIntlayer` vous permet de récupérer du contenu localisé depuis un dictionnaire en utilisant sa clé. Dans Solid, ce hook renvoie du contenu réactif qui se met à jour à chaque changement de locale.

## Utilisation

```tsx
import { useIntlayer } from "solid-intlayer";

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

## Description

Le hook réalise les tâches suivantes :

1. **Détection de la locale** : Il utilise la locale courante depuis le contexte `IntlayerProvider`.
2. **Injection du dictionnaire** : il injecte automatiquement le contenu du dictionnaire correspondant à la clé fournie, en utilisant les déclarations optimisées générées par le compilateur Intlayer.
3. **Réactivité** : Il renvoie un accessor Solid (`Accessor<T>`) qui se réévalue automatiquement lorsque l'état global de la locale change.
4. **Traitement des traductions** : il résout le contenu en fonction de la locale détectée, en traitant toutes les définitions `t()`, `enu()`, etc., présentes dans le dictionnaire.

## Paramètres

- **key** : La clé unique du dictionnaire (comme définie dans vos fichiers de déclaration de contenu).
- **localeOrSelector** (optionnel) : Une locale, un sélecteur (`{ variant }`, `{ item }`, avec ou sans `locale`), ou une fonction qui en retourne un.

## Sélecteur réactif

Le corps d'un composant Solid ne s'exécute qu'une fois. Pour suivre un signal, passez une fonction : le hook l'appelle dans son scope réactif, et le contenu se met à jour quand le signal change.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Retourne

Une fonction accessor (`() => Content`) qui renvoie le contenu localisé.
