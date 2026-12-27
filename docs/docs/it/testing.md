---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Testare le traduzioni con Intlayer"
description: "Testa i tuoi contenuti Intlayer: rileva le traduzioni mancanti, convalida i dizionari in CI e renderizza i componenti per locale nei test."
keywords:
  - Test
  - Intlayer
  - Internazionalizzazione
  - Studio
  - Sistema di Gestione dei Contenuti
  - Editor Visivo
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Chiarire che content test termina con un codice diverso da zero quando mancano locali richiesti"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Test reso asincrono e aggiunta l’opzione build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Introduzione dei test"
author: aymericzip
---

# Testare i tuoi contenuti

Questa guida mostra come verificare automaticamente che i tuoi dizionari siano completi, individuare traduzioni mancanti prima della distribuzione e testare l'interfaccia localizzata nella tua app.

## Cosa puoi testare

- **Traduzioni mancanti**: fallire il CI se mancano locali richiesti in qualsiasi dizionario.
- **Rendering dell'interfaccia localizzata**: renderizzare componenti con un provider di locale specifico e verificare il testo/attributi visibili.
- **Audit a tempo di build**: eseguire `npx intlayer content test` localmente o in CI; termina con un codice diverso da zero quando mancano traduzioni richieste.

## Avvio rapido: audit tramite CLI

Esegui l'audit dalla radice del tuo progetto:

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

Flag utili:

- `--env-file [path]`: carica variabili d'ambiente da un file.
- `-e, --env [name]`: seleziona un profilo ambiente.
- `--base-dir [path]`: imposta la directory base dell'app per la risoluzione.
- `--verbose`: mostra log dettagliati.
- `--prefix [label]`: aggiunge un prefisso alle righe di log.
- `--build [build]`: compila i dizionari prima del test, così il contenuto è aggiornato. `true` forza la build, `false` la salta, senza valore viene riusata la cache di build.

Il comando termina con il codice `1` quando manca un locale richiesto (vedi `requiredLocales` nella tua configurazione), e con `0` altrimenti. Puoi usarlo direttamente per far fallire job CI o hook di commit. Il test programmatico qui sotto è un'alternativa opzionale.

## Test programmatico (Vitest/Jest)

Usa l'API CLI di Intlayer per verificare che non ci siano traduzioni mancanti per i locali richiesti.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("traduzioni", () => {
  it("non ha locali richiesti mancanti", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Utile quando il test fallisce localmente o in CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Equivalente Jest:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("non ha locali richiesti mancanti", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Come funziona:

- Intlayer legge la tua configurazione (locali, requiredLocales) e i dizionari dichiarati, quindi riporta:
  - `missingTranslations`: per chiave, quali locali mancano e da quale file.
  - `missingLocales`: unione di tutti i locali mancanti.
  - `missingRequiredLocales`: sottoinsieme limitato a `requiredLocales` (o tutti i locali se `requiredLocales` non è impostato).

## Testare l'interfaccia localizzata (React / Next.js)

Renderizza i componenti sotto un provider Intlayer e verifica il contenuto visibile.

Esempio React (Testing Library):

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

  expect(screen.getByText("Titolo inglese previsto")).toBeInTheDocument();
});
```

Esempio Next.js (App Router): usa il wrapper del framework:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("renderizza l'intestazione localizzata in francese", () => {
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

Consigli:

- Quando hai bisogno dei valori stringa grezzi per gli attributi (es. `aria-label`), accedi al campo `.value` restituito da `useIntlayer` in React.
- Mantieni i dizionari accanto ai componenti per facilitare i test unitari e la pulizia.

## Integrazione Continua

Esegui l'audit CLI in CI. Fa fallire il job quando mancano traduzioni richieste.

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Alternativa: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Esempio GitHub Actions:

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

Opzionale: esegui l'audit CLI per un riepilogo leggibile dall'uomo insieme ai test:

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

## Risoluzione dei problemi

- Assicurati che la tua configurazione Intlayer definisca `locales` e (opzionalmente) `requiredLocales`.
- Se la tua app utilizza dizionari dinamici o remoti, esegui i test in un ambiente dove i dizionari sono disponibili.
- Per monorepo misti, usa `--base-dir` per indicare al CLI la radice corretta dell'applicazione.

## Domande frequenti

<FAQ>

<Question title="Perché `intlayer content test` passa anche se mancano alcune traduzioni?">

Il comando fallisce solo per le locale elencate in `requiredLocales`. Una traduzione mancante in una locale opzionale non cambia l'exit code. Se non imposti `requiredLocales`, Intlayer richiede tutte le locale in `locales`. Aggiungi una lingua a `requiredLocales` nella [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) quando deve essere completa.

</Question>

<Question title="Come testo un componente React in più lingue con Vitest o Jest?">

Parametrizza il test con `test.each` e passa ogni locale a `IntlayerProvider`, insieme al testo che ti aspetti:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="Devo fare la build dei dizionari Intlayer prima di eseguire i test in CI?">

Sì, per i test dei componenti: i tuoi componenti leggono i dizionari compilati, e un checkout pulito in CI potrebbe non averli. Esegui `npx intlayer build` prima del test runner. Per il solo audit, `npx intlayer content test --build` ricostruisce prima i dizionari, così controlla il contenuto attuale. Vedi il [comando build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/build.md).

</Question>

</FAQ>
