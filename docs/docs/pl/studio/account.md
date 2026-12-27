---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Zarządzanie kontem Intlayer Studio: hasło, 2FA i usuwanie"
description: "Zmień nazwę, awatar lub hasło w Intlayer Studio, włącz uwierzytelnianie dwuskładnikowe, dodaj passkey, połącz GitHub albo usuń konto."
keywords:
  - Konto
  - Profil
  - Hasło
  - Uwierzytelnianie dwuskładnikowe
  - Passkey
  - Usuwanie konta
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Zarządzanie kontem Intlayer Studio

Wszystkie ustawienia osobiste są na jednej stronie.

**Gdzie:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile) albo kliknij swój e-mail na dole paska bocznego, a potem **Pokaż profil**.

## Spis treści

<TOC/>

## Zmiana nazwy lub awatara

- **Nazwa**: kliknij **Edytuj profil**.
- **Awatar**: kliknij obecne zdjęcie i wybierz plik JPEG, PNG, WebP lub GIF.

<StudioView page="profile" highlight="rename" />

## Zmiana lub reset hasła

- **Znasz swoje hasło**: kliknij **Zmień hasło** w profilu albo otwórz [/auth/password/change](https://studio.intlayer.org/auth/password/change). Zaznacz **Wyloguj mnie z innych urządzeń**, aby zamknąć pozostałe sesje.
- **Nie masz jeszcze hasła**, bo rejestracja odbyła się przez GitHub, Google lub innego dostawcę: ta sama strona wyśle Ci e-mailem link do jego ustawienia.
- **Nie pamiętasz hasła**: otwórz [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) i wpisz swój e-mail. Jeśli link wygasł, strona zaproponuje nowy.

## Włączanie uwierzytelniania dwuskładnikowego

1. W sekcji **Uwierzytelnianie dwuskładnikowe** kliknij **Włącz uwierzytelnianie dwuskładnikowe** i wpisz hasło.
2. Zeskanuj kod QR aplikacją uwierzytelniającą lub skopiuj do niej klucz, a potem wpisz 6-cyfrowy kod.
3. Przechowuj kody zapasowe w bezpiecznym miejscu. Jeśli stracisz urządzenie, przy logowaniu kliknij **Użyj kodu zapasowego**.

<StudioView page="profile" highlight="two-factor" />

## Dodawanie passkey

W sekcji **Klucze dostępu** (passkeys) dodaj passkey, aby logować się odciskiem palca, twarzą lub kluczem sprzętowym zamiast hasła.

## Łączenie z GitHub, GitLab lub innym kontem

W sekcji **Połączone konta** kliknij **Połącz** przy dostawcy: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn lub Microsoft.

Aby powiązać repozytorium z projektem, zobacz [Połącz repozytorium Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md#połacz-repozytorium-git).

## Korzystanie z kilku kont

Kliknij swój e-mail na dole paska bocznego, a potem **Dodaj inne konto**. To samo menu przełącza konta i wylogowuje z każdego z nich.

## Usuwanie konta

> [!WARNING]
> Tej operacji nie można cofnąć. Zostaniesz też usunięty ze wszystkich organizacji i projektów.

Twoje organizacje i projekty nie są usuwane razem z kontem. Jeśli jesteś jedynym administratorem organizacji, najpierw [awansuj innego członka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md#zmiana-roli) albo [usuń organizację](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/organization.md#usuwanie-organizacji). W przeciwnym razie nikt nie będzie mógł nią zarządzać.

1. Otwórz [swój profil](https://studio.intlayer.org/profile) i przewiń do strefy niebezpieczeństwa na dole.
2. Kliknij **Usuń konto**.
3. Wpisz swój adres e-mail, a następnie przytrzymaj przycisk, aby potwierdzić.

<StudioView page="profile" highlight="delete" />

## Przydatne linki

- [Gdzie znaleźć wszystko w Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)
- [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md)
