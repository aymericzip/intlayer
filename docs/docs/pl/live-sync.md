---
createdAt: 2026-07-08
updatedAt: 2026-12-28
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
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit i SolidStart renderują nową treść na serwerze, trasa `/_intlayer/health`, opcja `--snapshot`, `intlayer live` zatrzymuje się razem z aplikacją. Zmiana nazwy konfiguracji `liveSync` na `liveContent`. Tryb proxy (`intlayer live 3000:4143`), trasy live pod `/_intlayer`, `liveSyncURL` opcjonalny (tylko origin), strony aktualizują się bez przeładowania w każdym trybie importu, nic nie jest zapisywane w `.intlayer`"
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

## Dwa sposoby uruchamiania intlayer live

|                                | Za `intlayer live` (proxy)                    | Na własnym porcie                                                                 |
| ------------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------- |
| Polecenie                      | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                               |
| `liveContent.url`              | Nieustawione                                  | Publiczny origin `intlayer live`                                                  |
| Porty publiczne                | Jeden                                         | Dwa: aplikacja i `intlayer live`                                                  |
| `connect-src` w CSP            | Bez zmian                                     | Musi zezwalać na `liveContent.url`                                                |
| Gdy `intlayer live` nie działa | Twoja strona też nie działa                   | Strona zachowuje ostatnio otrzymaną treść                                         |
| Wybierz, gdy                   | Sam uruchamiasz serwer aplikacji              | Aplikacja jest statyczna na CDN, działa na urządzeniu lub stoi już za Twoim proxy |

### Za intlayer live

![Tryb proxy: przeglądarka rozmawia tylko z intlayer live, który przekazuje żądania do serwera WWW i odbiera zmiany ze Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` łączy się ze Studio Twoim kluczem dostępu i odbiera każdą zmianę.
2. Przekazuje każde żądanie do Twojego serwera WWW, z wyjątkiem tych pod `/_intlayer`.
3. Przeglądarka otrzymuje strony i zmiany z tego samego origin.

### Na własnym porcie

![Własny port: przeglądarka pobiera strony z serwera WWW, a zmiany z intlayer live nasłuchującego na innym porcie](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` łączy się ze Studio Twoim kluczem dostępu i odbiera każdą zmianę.
2. Twój serwer WWW odczytuje zmienioną treść z `intlayer live`, aby renderować strony.
3. Przeglądarka otrzymuje strony z Twojej witryny, a zmiany z `liveContent.url`.

## Jak aktualizuje się treść

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Przeglądarki** trzymają otwarty jeden strumień zdarzeń, gdy komponent wyświetla treść. Gdy wyświetlany słownik się zmienia, ładują go tylko w wyświetlanym locale, a potem renderują ponownie komponenty, które go czytają.
- **Twój serwer** trzyma zmienione słowniki w pamięci: renderowanie strony nigdy nie wysyła żądania. Uruchomiony przez `intlayer live` (`--with`) startuje z aktualną treścią i odbiera zmiany na bieżąco. Uruchomiony samodzielnie sprawdza stan co najwyżej raz na sekundę podczas renderowania i w międzyczasie serwuje poprzednią treść.
- **React Native** sprawdza stan co 10 sekund, gdy aplikacja jest na pierwszym planie.

Każdy framework renderuje zmianę w następujący sposób:

| Framework                                                 | Renderowanie na serwerze                                                              | Przeglądarka                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Next.js                                                   | Renderuje nową treść i wysyła ją z HTML. Otwarte strony odświeżają Server Components. | Hydratuje się treścią wysłaną przez serwer, a potem śledzi zmiany. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Renderuje nową treść i wysyła ją z HTML.                                              | Hydratuje się treścią wysłaną przez serwer, a potem śledzi zmiany. |
| Inne serwery (Angular, Preact, Lit, Solid 2, Vue SSR)     | Komponenty renderują treść builda.                                                    | Hydratują się treścią builda, a potem pokazują nową treść.         |
| Aplikacje jednostronicowe Vite                            | Brak.                                                                                 | Pokazuje nową treść.                                               |
| Strony Astro, loadery, trasy API (`getIntlayer`)          | Czyta nową treść.                                                                     | Islands podążają za swoim frameworkiem powyżej.                    |
| React Native                                              | Brak.                                                                                 | Pokazuje nową treść.                                               |

SvelteKit potrzebuje hooka, aby wysłać treść razem z HTML. Bez niego komponenty renderują na serwerze treść z builda:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` to Twój istniejący hook, jeśli go masz
export const handle = sequence(handleLiveContent, handleLocale);
```

Po zmianie otwarte strony Next.js odświeżają Server Components w losowym momencie w ciągu 3 sekund, aby nie trafiły na serwer jednocześnie.

[Feature flagi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md) korzystają z tego samego połączenia. Bez Live Content `intlayer build` dołącza wartości flag i eksperymenty z Studio, gdy skonfigurowany jest klucz dostępu.

## Z Intlayer Database

`intlayer live` obsługuje też [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md):

- Odczyty tabel `publicRead` z przeglądarek są trzymane w pamięci, dopóki jedna z tych tabel się nie zmieni, najwyżej przez 60 sekund. Jeśli `intlayer live` nie odpowiada, przeglądarka pyta backend Intlayer.
- Z `database.exposeFunctions: true` przeglądarka może wywoływać [funkcje `query` i `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md#własny-kod-na-serwerze) z Twoich plików `.db`. Działają one w `intlayer live`, z jego zmiennymi środowiskowymi i Twoimi plikami `.env`.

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
<Step number={4} title="Restart bez Studio" isOptional={true}>

Przy starcie `intlayer live` wczytuje zmiany wprowadzone w Studio od czasu builda, a następnie uruchamia aplikację. Czeka najwyżej 3 sekundy: jeśli Studio nie odpowie na czas, aplikacja startuje z treścią z builda i aktualizuje się, gdy Studio odpowie.

Aby zamiast tego wystartować z ostatnio otrzymaną treścią, podaj plik na wolumenie, który przetrwa restarty:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Plik starszy niż build jest ignorowany.

</Step>
</Steps>

## Sprawdzanie, czy działa

### Za pomocą rozszerzenia przeglądarki

[Rozszerzenie Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/chrome_extension.md) testuje na wdrożonej stronie każde połączenie z powyższych schematów. Najpierw wyślij konfigurację poleceniem `npx intlayer config push`, aby Studio wiedziało, że projekt używa Live Content.

1. Otwórz swoją stronę, potem rozszerzenie i kliknij **Test serwera live**.
2. Zaloguj się do Studio i kliknij **Testuj serwer live** w wierszu **Treści live**.

Studio wysyła test do `intlayer live`, a rozszerzenie sprawdza, czy strona może go odczytać:

| Połączenie                      | Gdy zawodzi                                                                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Studio do `intlayer live`       | Sprawdź, czy `intlayer live` działa, czy jego klucz dostępu należy do tego projektu i środowiska oraz czy osiąga `studio.backendURL`.      |
| `intlayer live` i serwer WWW    | Proxy: aplikacja musi nasłuchiwać na drugim porcie. Własny port: tylko ostrzeżenie, bo strona statyczna nie ma serwera czytającego zmiany. |
| `intlayer live` do przeglądarki | Sprawdź `liveContent.url`, `connect-src` w CSP, `auth.applicationURL` i czy żaden reverse proxy nie buforuje `/_intlayer/events`.          |

### Za pomocą żądania

`/_intlayer/health` zwraca stan `intlayer live`. W trybie proxy wywołaj go na swojej stronie, na własnym porcie pod `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy` lub `standalone` na własnym porcie.
- `isStudioConnected`: czy połączenie ze Studio jest otwarte.
- `lastCheckId`: ostatni test wysłany przez Studio.
- `isApplicationReachable`: czy aplikacja odpowiada na swoim porcie. `null` na własnym porcie.
- `isReadByServer`: czy jakiś serwer odczytał trasy live od startu `intlayer live`.

## Uwagi i ograniczenia

- Strona wyrenderowana podczas builda (statyczna) jest serwowana z treścią z builda. Jej komponenty pokazują zmiany w przeglądarce, z wyjątkiem Server Components w Next.js: aby je aktualizować, uczyń stronę dynamiczną.
- `intlayer live` zatrzymuje się, gdy zatrzyma się aplikacja uruchomiona przez `--with`, z tym samym kodem wyjścia: kontener lub menedżer procesów restartuje oba.
- Gdy `liveContent.url` wskazuje inny origin niż Twoja strona, trasy live mogą czytać tylko strony z domen `auth.applicationURL` oraz strony lokalne. Inne originy otrzymują `403`.
- `liveContent.url` na innym origin niż Twoja witryna musi być dozwolony w `connect-src` Twojej polityki bezpieczeństwa (CSP).
- Jeśli `intlayer live` jest niedostępny, otwarte strony zachowują ostatnio otrzymaną treść i łączą się ponownie same.
- Trasy `/_intlayer` są publiczne i tylko do odczytu. Wyjątkiem są funkcje z Twoich plików `.db`, gdy włączone jest `database.exposeFunctions`. Treść i flagi zmieniają się wyłącznie w Studio, z konta lub klucza dostępu z prawem zapisu. `clientSecret` nigdy nie trafia do przeglądarki.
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

- [Rozszerzenie przeglądarki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Edytor Wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Dokumentacja konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Przewodnik po samodzielnym hostowaniu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)
