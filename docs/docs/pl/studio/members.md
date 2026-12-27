---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Członkowie i role: zaproś zespół do Intlayer Studio"
description: "Zaproś członków do organizacji w Intlayer Studio, dodaj ich do projektu, wybierz rolę i ogranicz dostęp do wybranych środowisk lub języków."
keywords:
  - Członkowie
  - Role
  - Uprawnienia
  - Zespół
  - Zaproszenie
  - Recenzent
  - Dostęp tłumacza
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Członkowie i role w Intlayer Studio

Zaproś osobę do **organizacji**, a potem dodaj ją do każdego **projektu**, nad którym pracuje.

| Poziom      | Gdzie                                                                     |
| ----------- | ------------------------------------------------------------------------- |
| Organizacja | [/organization#members](https://studio.intlayer.org/organization#members) |
| Projekt     | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Spis treści

<TOC/>

## Zapraszanie osoby

<Steps>
<Step number={1} title="Zaproś ją do organizacji">

Otwórz [Organizacja > Członkowie](https://studio.intlayer.org/organization#members), wpisz e-mail w sekcji **Zaproś członka**, wybierz rolę i kliknij **Zaproś**. Osoba otrzyma e-mail. Jeśli nie ma jeszcze konta, zostanie ono utworzone dla tego adresu.

Zapraszać mogą tylko administratorzy organizacji. Liczba członków zależy od [planu](https://studio.intlayer.org/pricing).

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Dodaj ją do projektu">

Wybierz projekt, otwórz [Projekt > Członkowie](https://studio.intlayer.org/projects#members), wskaż osobę w sekcji **Dodaj członka**, wybierz rolę i kliknij **Dodaj**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Role w organizacji

| Rola              | Może                                                                       |
| ----------------- | -------------------------------------------------------------------------- |
| **Administrator** | Zarządzać członkami, rolami, rozliczeniami, SSO i wszystkimi projektami    |
| **Członek**       | Należeć do organizacji i pracować nad projektami, do których został dodany |

## Role w projekcie

| Rola              | Może                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Administrator** | Zarządzać ustawieniami, członkami, kluczami dostępu i całą treścią projektu, także słownikami                                |
| **Członek**       | Tworzyć i edytować słowniki, tagi i rekordy bazy danych, czytać analitykę, przełączać feature flags i prowadzić eksperymenty |
| **Recenzent**     | Czytać treść i analitykę oraz edytować tłumaczenia słowników i rekordów bazy danych, ale nie ich język źródłowy              |

Administratorzy organizacji mają uprawnienia administratora projektu w każdym projekcie, z wyjątkiem rekordów bazy danych, które wymagają roli w projekcie.

> Słowniki i tagi mogą usuwać tylko administratorzy.

## Zmiana roli

Otwórz listę członków organizacji lub projektu i wybierz inną rolę w kolumnie **Rola**. Zmiana zapisuje się od razu.

Możesz też kliknąć awatar członka w nagłówku strony organizacji lub projektu. Otworzy się jego profil, gdzie administrator może zmienić rolę lub usunąć członka.

W organizacji i projekcie zawsze zostaje co najmniej jeden administrator. Aby zrezygnować jako ostatni administrator, najpierw awansuj kogoś innego.

<StudioView page="projects#members" highlight="role" />

## Ograniczanie członka do wybranych środowisk lub języków

Na przykład dla osoby pracującej tylko nad francuską wersją treści albo dla kontraktora, który nie może dotykać produkcji.

1. Otwórz [Projekt > Członkowie](https://studio.intlayer.org/projects#members).
2. Kliknij **Skonfiguruj dostęp** w wierszu członka. Administratorzy projektu zawsze mają pełny dostęp, więc dla nich przycisk się nie pojawia.
3. Wybierz **Ogranicz do określonych środowisk** lub **Ogranicz do określonych języków** i zaznacz te, z których może korzystać.
4. Kliknij **Zapisz**.

Członek ograniczony do niektórych języków edytuje w słownikach tylko ich tłumaczenia. Nie może utworzyć słownika, dodać ani usunąć pola ani zmienić wartości wspólnej dla wszystkich języków. Jego [klucze dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md#wybor-uprawnien) nie mogą zapisywać słowników.

Członek, który nie może korzystać z produkcji, otwiera Studio na pierwszym dostępnym dla siebie środowisku.

## Usuwanie członka

- **Z projektu**: kliknij **Usuń członka** w [Projekt > Członkowie](https://studio.intlayer.org/projects#members). Osoba pozostaje w organizacji.
- **Z organizacji**: kliknij **Usuń członka** w [Organizacja > Członkowie](https://studio.intlayer.org/organization#members), a potem przytrzymaj przycisk, aby potwierdzić.
- **Z profilu**: kliknij awatar członka w nagłówku strony, a potem przytrzymaj **Usuń członka**. Usuwa go to z projektu lub organizacji, którą przeglądasz.

Klucze dostępu należą do projektu, nie do osoby. Jeśli członek znał client secret, [odśwież klucz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md#odswiezanie-klucza).

## Przydatne linki

- [Gdzie znaleźć wszystko w Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)
- [Klucze dostępu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/access_keys.md)
- [Konfiguracja SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/organization.md#konfiguracja-sso)
