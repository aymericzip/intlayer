---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Zarządzanie organizacją Intlayer Studio: plan, rozliczenia i SSO"
description: "Zmień plan Intlayer Studio, znajdź faktury, śledź kredyty AI i pamięć, skonfiguruj SSO lub własny mailer i usuń organizację."
keywords:
  - Organizacja
  - Rozliczenia
  - Plan
  - Faktury
  - Kredyty AI
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Zarządzanie organizacją Intlayer Studio

Organizacja skupia członków, projekty i plan. Jej ustawienia mogą zmieniać tylko administratorzy organizacji.

**Gdzie:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Po otwarciu strony jej sekcje pojawiają się na pasku bocznym.

## Spis treści

<TOC/>

## Tworzenie i przełączanie organizacji

Otwórz menu organizacji na górnym pasku. Wybierz inną organizację albo kliknij **Utwórz nową organizację**. Nazwa taka jak `my-company` zmienia się w **My Company**.

Aby zmienić nazwę bieżącej, otwórz [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Zmiana planu i faktury

**Gdzie:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Uaktualnij**: otwiera [stronę cennika](https://studio.intlayer.org/pricing).
- **Zobacz rozliczenia**: pokazuje faktury i metodę płatności. Pojawia się po wykupieniu subskrypcji.
- **Anuluj plan**: kończy subskrypcję.

Instancja hostowana samodzielnie nie ma planu, więc ta sekcja pokazuje tylko kredyty AI.

<StudioView page="organization#plan" highlight="upgrade" />

## Śledzenie kredytów AI i pamięci

- [/organization#plan](https://studio.intlayer.org/organization#plan): kredyty zużyte w tym miesiącu i pamięć organizacji.
- [/projects#usage](https://studio.intlayer.org/projects#usage): dzienne użycie AI. Administratorzy organizacji mogą przełączyć widok z **Projekt** na **Organizacja**. Zobacz [Śledzenie użycia projektu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md#sledzenie-uzycia-projektu).
- **Użycie własne** pokazuje dostawcę, model i klucz AI bieżącego projektu, gdy ma on własny klucz. Administrator projektu może kliknąć ołówek obok **Model**, aby go zmienić.
- Pierścień na górnym pasku pokazuje, ile zostało.

Po wykorzystaniu wszystkich kredytów funkcje AI przestają działać do miesięcznego resetu. Aby kontynuować, uaktualnij plan albo [użyj własnego klucza AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md#konfiguracja-ai-i-auto-uzupełniania).

## Konfiguracja SSO

**Gdzie:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Włącz **Włącz SSO** i wybierz typ dostawcy: OIDC lub SAML.
2. Wpisz domeny e-mail swojej firmy. Użytkownicy z tych domen będą musieli logować się przez SSO.
3. Wpisz dane dostawcy tożsamości: issuer URL, client ID i client secret dla OIDC albo entity ID, SSO URL i certyfikat dla SAML.
4. Kliknij **Zapisz konfigurację SSO**.

## Wysyłanie e-maili przez własnego dostawcę

**Gdzie:** [/organization#email](https://studio.intlayer.org/organization#email)

Włącz **Użyj własnego mailera**, aby wysyłać zaproszenia i powiadomienia przez SMTP lub Resend zamiast domyślnego mailera Intlayer.

## Usuwanie organizacji

> [!WARNING]
> Tej operacji nie można cofnąć. Konta członków zostają zachowane.

1. Najpierw [usuń wszystkie projekty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/projects.md#usuwanie-projektu) organizacji. Organizacji z projektami nie można usunąć.
2. Otwórz [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), kliknij **Usuń organizację**, a potem przytrzymaj przycisk, aby potwierdzić.

<StudioView page="organization#danger-zone" highlight="delete" />

## Przydatne linki

- [Gdzie znaleźć wszystko w Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/navigation.md)
- [Członkowie i role](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/studio/members.md)
- [Samodzielne hostowanie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)
