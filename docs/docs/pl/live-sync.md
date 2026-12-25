---
createdAt: 2026-07-08
updatedAt: 2026-12-24
priority: 8
title: Live Content | Aktualizuj treści aplikacji na produkcji bez rebuildu
description: Aktualizuj treści działającej aplikacji, także na produkcji, z Intlayer Studio lub edytora wizualnego, bez przebudowy i ponownego wdrożenia.
keywords:
  - Synchronizacja na żywo
  - Live Content
  - Studio
  - Edytor Wizualny
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Zmieniono nazwę konfiguracji `liveSync` na `liveContent`. Tryb proxy (`intlayer live 3000:4143`), trasy live pod `/_intlayer`, opcjonalny `liveSyncURL` (tylko origin), strony aktualizują się bez przeładowania w każdym trybie importu, nic nie jest zapisywane w `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Przeniesiono z dokumentacji Intlayer CMS na osobną stronę"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Dodano dokumentację synchronizacji na żywo"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Zastąpiono pole `hotReload` polem `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content aktualizuje treści działającej aplikacji, także na produkcji, bez rebuildu i ponownego deployu: zmiany wprowadzone w [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) lub edytorze wizualnym do niej docierają. Otwarte strony aktualizują się bez przeładowania, a serwer renderuje nowe treści.

Aplikacja zachowuje treść swojego builda. `intlayer live` działa obok niej, trzyma zmiany z Studio w pamięci i serwuje tylko słowniki, które zmieniły się od builda. Nigdy nie zapisuje do `.intlayer`, więc działa w kontenerach tylko do odczytu.

## Spis treści

<TOC/>

## Włączanie Live Content

<Steps>
<Step number={1} title="Włącz go w konfiguracji">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Klucz dostępu Twojego projektu, do odbierania zmian z Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Po tej zmianie zbuduj aplikację ponownie: każdy słownik niesie rewizję, z którą porównuje Live Content. Live Content działa z każdym `importMode`.

Trasy live są zawsze pod `/_intlayer`. Bez `liveContent.url` strony szukają ich na origin Twojej aplikacji: tryb proxy poniżej serwuje je tam, więc działa to na dowolnej domenie bez zmian w CORS ani CSP.

</Step>
<Step number={2} title="Uruchom aplikację za intlayer live">

`intlayer live 3000:4143` nasłuchuje na porcie `3000`, uruchamia Twoją aplikację na porcie `4143`, przekazuje jej każde żądanie i serwuje trasy live pod `/_intlayer`. Aplikacja otrzymuje swój port w zmiennej środowiskowej `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite nie czyta `PORT`: podaj mu drugi port przez `--port`. Z `--strictPort` Vite zatrzymuje się zamiast przechodzić na inny port, gdy ten jest zajęty.

  </Tab>
  <Tab label="Serwer Node" value="node">

Dla serwera zbudowanego przez TanStack Start, React Router, Nuxt, SvelteKit, SolidStart lub Astro, który czyta `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Aplikacja działa na urządzeniu, a nie za proxy: uruchom `intlayer live` osobno i wskaż w `liveContent.url` IP swojego komputera.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 w emulatorze Androida
},
```

  </Tab>
</Tabs>

Bez portów `intlayer live` działa osobno i nie serwuje Twojej aplikacji. Ustaw `liveContent.url` na jego origin, bez ścieżki: `intlayer live` nasłuchuje na porcie z tego URL (`4000`, gdy go nie ma).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` zatrzymuje się przy starcie, gdy lokalny `liveContent.url` nie wskazuje portu, na którym nasłuchuje, na przykład `http://localhost:4000` z `intlayer live 3000:4143`. Za reverse proxy, gdzie publiczny URL ma inny port, ustaw `liveContent.port` na port, na którym nasłuchuje `intlayer live`.

</Step>
<Step number={3} title="Edytuj słownik w Studio">

Otwórz aplikację i zapisz zmianę w Studio: komponenty wyświetlające ten słownik zaktualizują się w ciągu kilku sekund.

</Step>
</Steps>

## Jak aktualizuje się treść

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Przeglądarki** trzymają otwarty jeden strumień zdarzeń, gdy komponent wyświetla treść. Gdy wyświetlany słownik się zmienia, ładują go tylko w wyświetlanym locale, a potem renderują ponownie komponenty, które go czytają.
- **Twój serwer** sprawdza stan co najwyżej raz na sekundę podczas renderowania i w międzyczasie serwuje poprzednią treść. Uruchomiony przez `intlayer live`, odbiera zmiany na bieżąco.
- **React Native** sprawdza stan co 10 sekund, gdy aplikacja jest na pierwszym planie.

Każdy framework renderuje zmianę w następujący sposób:

| Framework                                                 | Renderowanie na serwerze                                                              | Przeglądarka                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Next.js                                                   | Renderuje nową treść i wysyła ją z HTML. Otwarte strony odświeżają Server Components. | Hydratuje się treścią wysłaną przez serwer, a potem śledzi zmiany. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Komponenty renderują treść builda.                                                    | Hydratują się treścią builda, a potem pokazują nową treść.         |
| Aplikacje jednostronicowe Vite                            | Brak.                                                                                 | Pokazuje nową treść.                                               |
| Strony Astro, loadery, trasy API (`getIntlayer`)          | Czyta nową treść.                                                                     | Islands podążają za swoim frameworkiem powyżej.                    |
| React Native                                              | Brak.                                                                                 | Pokazuje nową treść.                                               |

[Feature flagi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md) korzystają z tego samego połączenia. Bez Live Content `intlayer build` dołącza wartości flag i eksperymenty z Studio, gdy skonfigurowany jest klucz dostępu.

## Wdrażanie Live Content

<Steps>
<Step number={1} title="Udostępnij jeden port">

W trybie proxy Twoja aplikacja i trasy live dzielą publiczny port (`3000` powyżej). W Dockerze opublikuj tylko ten port. Za domeną przekieruj na niego całą witrynę: nie potrzeba subdomeny ani dodatkowej trasy.

</Step>
<Step number={2} title="Wyłącz buforowanie strumienia zdarzeń">

`intlayer live` odpowiada na `/_intlayer/events` nagłówkiem `X-Accel-Buffering: no`, który respektuje nginx. W innym reverse proxy lub load balancerze wyłącz buforowanie odpowiedzi dla tej ścieżki i zezwól na połączenia, które pozostają otwarte.

</Step>
<Step number={3} title="Pozwól mu połączyć się z backendem Intlayer">

`intlayer live` utrzymuje otwarte połączenie HTTPS z `studio.backendURL` (domyślnie `https://back.intlayer.org`), aby odbierać zmiany z Studio. Zezwól na to połączenie wychodzące.

</Step>
</Steps>

## Uwagi i ograniczenia

- Strona Next.js renderowana w czasie builda (statyczna) zachowuje w Server Components treść swojego builda: uczyń ją dynamiczną, aby pokazywać zmiany. Komponenty klienckie aktualizują się na każdej stronie.
- Gdy `liveContent.url` wskazuje inny origin niż Twoja strona, trasy live mogą czytać tylko strony z domen `auth.applicationURL` oraz strony lokalne. Inne originy otrzymują `403`.
- `liveContent.url` na innym origin niż Twoja witryna musi być dozwolony w `connect-src` Twojej polityki bezpieczeństwa (CSP).
- Jeśli `intlayer live` jest niedostępny, otwarte strony zachowują ostatnio otrzymaną treść i łączą się ponownie same.
- Trasy `/_intlayer` są publiczne i tylko do odczytu. Treść i flagi zmieniają się wyłącznie w Studio, z konta lub klucza dostępu z prawem zapisu. `clientSecret` nigdy nie trafia do przeglądarki.
- Odwiedzający mogą odczytać każdą serwowaną flagę i każdy serwowany słownik. Nigdy nie umieszczaj w nich sekretów, a uprawnienia sprawdzaj na swoim serwerze, nie za pomocą flagi.

## FAQ

<FAQ>

<Question title="Czy intlayer live zapisuje do folderu .intlayer?">

Nie. Czyta `.intlayer` przy starcie i trzyma zmiany z Studio w pamięci. Twój kontener może zamontować go tylko do odczytu.

</Question>
<Question title="Czy Live Content spowalnia moje strony?">

Nie. Komponenty nigdy nie czekają na Live Content: dopóki zmieniony słownik się nie załaduje, pokazują poprzednią treść. Ładowane są tylko słowniki, które zmieniły się od builda. Build bez `liveContent` usuwa kod Live Content z bundla.

</Question>
<Question title="Czy potrzebuję importMode: 'fetch'?">

Nie. Każdy tryb importu podąża za zmianami z Studio.

</Question>

</FAQ>

## Przydatne linki

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Edytor Wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Dokumentacja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Przewodnik po samodzielnym hostowaniu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)
