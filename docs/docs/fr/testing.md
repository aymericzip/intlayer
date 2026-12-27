---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Tester vos traductions avec Intlayer"
description: "Testez votre contenu Intlayer : détectez les traductions manquantes, validez les dictionnaires en CI et affichez les composants par locale dans vos tests."
keywords:
  - Test
  - Intlayer
  - Internationalisation
  - Studio
  - Système de gestion de contenu
  - Éditeur visuel
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Clarifier que content test renvoie un code non nul lorsque des locales requises sont manquantes"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Test rendu asynchrone et ajout de l’option build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Introduction des tests"
author: aymericzip
---

# Tester votre contenu

Ce guide montre comment vérifier automatiquement que vos dictionnaires sont complets, détecter les traductions manquantes avant la mise en production, et tester l’interface localisée dans votre application.

## Ce que vous pouvez tester

- **Traductions manquantes** : échouer le CI si des locales requises manquent dans un dictionnaire.
- **Rendu de l’interface localisée** : afficher des composants avec un fournisseur de locale spécifique et vérifier le texte/attributs visibles.
- **Audits au moment de la compilation** : exécuter `npx intlayer content test` localement ou en CI ; la commande renvoie un code non nul lorsque des traductions requises sont manquantes.

## Démarrage rapide : audit via CLI

Lancez l’audit depuis la racine de votre projet :

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

Options utiles :

- `--env-file [path]` : charger les variables d’environnement depuis un fichier.
- `-e, --env [name]` : sélectionner un profil d’environnement.
- `--base-dir [path]` : définir le répertoire de base de l’application pour la résolution.
- `--verbose` : afficher les logs détaillés.
- `--prefix [label]` : préfixer les lignes de log.
- `--build [build]` : compiler les dictionnaires avant le test pour que le contenu soit à jour. `true` force la compilation, `false` la saute, sans valeur le cache de compilation est réutilisé.

La commande renvoie le code `1` lorsqu’une locale requise est manquante (voir `requiredLocales` dans votre configuration), et `0` sinon. Vous pouvez l’utiliser directement pour faire échouer des jobs CI ou des hooks de commit. Le test programmatique ci-dessous est une alternative optionnelle.

## Test programmatique (Vitest/Jest)

Utilisez l’API CLI d’Intlayer pour vérifier qu’il n’y a pas de traductions manquantes pour vos locales requises.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("traductions", () => {
  it("n’a pas de locales requises manquantes", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Utile lorsque le test échoue localement ou en CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Équivalent Jest :

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("n’a pas de locales requises manquantes", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Comment ça fonctionne :

- Intlayer lit votre configuration (locales, requiredLocales) et les dictionnaires déclarés, puis rapporte :
  - `missingTranslations` : pour chaque clé, quelles locales sont manquantes et dans quel fichier.
  - `missingLocales` : l’union de toutes les locales manquantes.
  - `missingRequiredLocales` : sous-ensemble limité aux `requiredLocales` (ou toutes les locales si `requiredLocales` n’est pas défini).

## Tester une interface localisée (React / Next.js)

Rendez les composants sous un fournisseur Intlayer et vérifiez le contenu visible.

Exemple React (Testing Library) :

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("renders localized title in English", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("Titre anglais attendu")).toBeInTheDocument();
});
```

Exemple Next.js (App Router) : utilisez le wrapper du framework :

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("affiche le titre localisé en français", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

Conseils :

- Lorsque vous avez besoin des valeurs brutes des chaînes pour des attributs (par exemple, `aria-label`), accédez au champ `.value` retourné par `useIntlayer` dans React.
- Gardez les dictionnaires proches des composants pour faciliter les tests unitaires et le nettoyage.

## Intégration Continue

Exécutez l’audit CLI en CI. Il fait échouer le job lorsque des traductions requises sont manquantes.

`package.json` :

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Alternative : Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Exemple GitHub Actions :

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

Optionnel : lancez l'audit CLI pour un résumé lisible par un humain en parallèle des tests :

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## Dépannage

- Assurez-vous que votre configuration Intlayer définit `locales` et (optionnellement) `requiredLocales`.
- Si votre application utilise des dictionnaires dynamiques ou distants, exécutez les tests dans un environnement où les dictionnaires sont disponibles.
- Pour les monorepos mixtes, utilisez `--base-dir` pour indiquer au CLI la racine correcte de l'application.
