---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Klucze dostępu: tworzenie danych logowania Intlayer Studio i zarządzanie nimi"
description: "Utwórz klucz dostępu Intlayer Studio, pobierz client ID i client secret, wybierz uprawnienia, a potem odśwież lub usuń klucz."
keywords:
  - Klucz dostępu
  - Client ID
  - Client secret
  - API key
  - Uprawnienia
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Klucze dostępu Intlayer Studio

Klucz dostępu to **client ID** i **client secret**, które łączą Twoją aplikację, CLI lub CI z projektem Studio.

**Gdzie:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), przy wybranym projekcie.

## Spis treści

<TOC/>

## Tworzenie klucza dostępu

> Najszybciej: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/login.md) otwiera Studio i podaje dane logowania.

Ręcznie:

<Steps>
<Step number={1} title="Otwórz klucze dostępu">

Wybierz projekt, otwórz [Projekt > Klucze dostępu](https://studio.intlayer.org/projects#access-keys) i kliknij **Utwórz klucz dostępu**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Nadaj nazwę i ustaw limity">

- **Nazwa**: jeden klucz na zastosowanie (`local`, `ci`, `production`) ułatwia reakcję na wyciek.
- **Wygasa**: od 1 dnia do 3 lat, własna data lub brak wygasania.
- **Uprawnienia**: zobacz [Wybór uprawnień](#wybor-uprawnien).
- **Zakres środowiska** i **Zakres języka**: ograniczają klucz do niektórych środowisk lub języków. Każda opcja pojawia się tylko wtedy, gdy projekt ma ich kilka. Klucz ograniczony do niektórych języków [nie może zapisywać słowników](#wybor-uprawnien).
- **Dozwolone adresy IP** (opcjonalnie): zobacz [Ograniczanie adresów IP](#ograniczanie-adresow-ip).

</Step>
<Step number={3} title="Skopiuj dane logowania">

Skopiuj client ID i client secret do pliku `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Odwołaj się do nich w konfiguracji">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> Client secret może dawać dostęp do zapisu Twoich treści. Trzymaj go na serwerze, nigdy go nie commituj i nigdy nie udostępniaj w przeglądarce.

## Wybór uprawnień

Kluczowi możesz nadać tylko te uprawnienia, które sam masz.

Klucz ograniczony do niektórych języków może odczytywać słowniki, ale nie może ich zapisywać, bo `intlayer push` wysyła wszystkie języki naraz. Dotyczy to także kluczy członka ograniczonego do niektórych języków.

| Kategoria   | Uprawnienie       | Domyślnie zaznaczone   | Potrzebne do                                                                                                                  |
| ----------- | ----------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Treść       | **Słowniki**      | Tak                    | Push i pull słowników                                                                                                         |
| Baza danych | **Tabele**        | Nie                    | Odczyt lub push tabel [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md) |
| Baza danych | **Rekordy**       | Nie                    | Odczyt lub zapis rekordów                                                                                                     |
| Rozwój      | **Flagi funkcji** | **Odczyt** i **Zapis** | Odczyt i push [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md)                 |
| Analizy     | **Analityka**     | Nie                    | Odczyt analityki, na przykład przez [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md) |
| Ustawienia  | **Projekt**       | Tak                    | Push konfiguracji                                                                                                             |

Kategorie **Baza danych**, **Rozwój** i **Analizy** odpowiadają paskowi bocznemu: jeśli sekcja jest tam ukryta, kliknij **Zobacz więcej opcji**, aby wyświetlić jej uprawnienia. Uprawnienia już zaznaczone w ukrytej kategorii są wymienione pod przyciskiem.

## Ograniczanie adresów IP

To ograniczenie jest opcjonalne: domyślnie klucz działa z każdego adresu. Aby je ustawić, wpisz w polu **Dozwolone adresy IP** jeden adres IPv4 lub IPv6 albo jeden zakres CIDR w wierszu:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Żądania z każdego innego adresu są odrzucane z błędem `ACCESS_KEY_IP_NOT_ALLOWED`, nawet z prawidłowym sekretem.

- Używaj go dla klientów ze stałym adresem wychodzącym, takich jak serwer produkcyjny. Większość runnerów CI i łączy domowych zmienia adres.
- Jeśli serwer ma też adres IPv6, dodaj go również.
- Adresy ustawia się podczas tworzenia klucza. Aby je zmienić, utwórz nowy klucz.
- Hostowany serwer MCP wywołuje Studio z własnego adresu, więc ograniczony klucz z nim nie działa.

## Kto może używać klucza

Klucz działa jako członek, który go utworzył. Tylko ten członek może zobaczyć client secret, odświeżyć klucz lub go usunąć. Pozostali członkowie projektu, także administratorzy, widzą nazwę, uprawnienia i zamaskowany sekret.

## Odświeżanie klucza

Kliknij **Odśwież** przy kluczu, aby wygenerować nowy client secret. Stary sekret i otwarte nim sesje natychmiast przestają działać, więc zaktualizuj każde miejsce, które go używa. Client ID się nie zmienia.

<StudioView page="projects#access-keys" highlight="refresh" />

## Usuwanie klucza

Kliknij **Usuń** przy kluczu, a następnie przytrzymaj przycisk, aby potwierdzić. Tej operacji nie można cofnąć: aplikacje używające klucza tracą dostęp do Studio.

## Często zadawane pytania

<FAQ>

<Question title="Dlaczego client secret jest ukryty za gwiazdkami?">

Klucz utworzył inny członek albo nie masz dostępu do zapisu w projekcie. Pełny sekret widzi tylko twórca klucza. Utwórz własny klucz.

</Question>
<Question title="Dlaczego przycisk tworzenia jest nieaktywny?">

Potrzebujesz dostępu do zapisu w projekcie. Poproś administratora projektu o zmianę Twojej roli w [Projekt > Członkowie](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Dlaczego intlayer push kończy się błędem uprawnień?">

Klucz może być ograniczony do niektórych języków albo należeć do członka z takim ograniczeniem. Utwórz klucz bez ograniczenia języków z konta, które ma dostęp do wszystkich języków.

</Question>
<Question title="Dlaczego otrzymuję ACCESS_KEY_IP_NOT_ALLOWED?">

Klucz jest ograniczony do niektórych adresów IP, a żądanie pochodzi z innego. Sprawdź adres wychodzący serwera i utwórz klucz, który go dopuszcza.

</Question>
<Question title="Mój sekret wyciekł. Co zrobić?">

Odśwież klucz albo usuń go, jeśli nic go już nie używa, a potem zaktualizuj zmienne środowiskowe.

</Question>

</FAQ>

## Przydatne linki

- [Gdzie znaleźć wszystko w Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)
- [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/login.md)
- [Konfiguracja uwierzytelniania](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#konfiguracja-uwierzytelniania-(auth)>)
