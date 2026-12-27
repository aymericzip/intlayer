---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Керування організацією Intlayer Studio: тариф, рахунки та SSO"
description: "Змінюйте тариф Intlayer Studio, знаходьте рахунки, стежте за кредитами ШІ та сховищем, налаштовуйте SSO чи власний поштовий сервіс і видаляйте організацію."
keywords:
  - Організація
  - Рахунки
  - Тариф
  - Інвойси
  - Кредити ШІ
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

# Керування організацією Intlayer Studio

Організація об'єднує учасників, проєкти й тариф. Змінювати її налаштування можуть лише адміністратори організації.

**Де:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Її розділи з'являються на бічній панелі, коли ви відкриваєте сторінку.

## Зміст

<TOC/>

## Створення та перемикання організації

Відкрийте меню організацій на верхній панелі. Виберіть іншу організацію або натисніть **Створити нову організацію**. Назва на кшталт `my-company` перетворюється на **My Company**.

Щоб перейменувати поточну, відкрийте [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Зміна тарифу та рахунки

**Де:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Оновити**: відкриває [сторінку тарифів](https://studio.intlayer.org/pricing).
- **Переглянути рахунки**: показує ваші рахунки та спосіб оплати. З'являється після оформлення підписки.
- **Скасувати підписку**: припиняє підписку.

Самостійно розгорнутий екземпляр не має тарифу, тому в цьому розділі показано лише кредити ШІ.

<StudioView page="organization#plan" highlight="upgrade" />

## Відстеження кредитів ШІ та сховища

- [/organization#plan](https://studio.intlayer.org/organization#plan): кредити, використані цього місяця, і сховище організації.
- [/projects#usage](https://studio.intlayer.org/projects#usage): використання ШІ за днями. Адміністратори організації можуть перемкнути вигляд із **Проєкт** на **Організація**. Див. [Відстеження використання проєкту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/projects.md#відстеження-використання-проєкту).
- **Особисте використання** показує провайдера ШІ, модель і ключ поточного проєкту, якщо в нього є власний ключ. Адміністратор проєкту може натиснути значок олівця біля **Модель**, щоб змінити її.
- Кільце на верхній панелі показує залишок.

Коли всі кредити витрачено, функції ШІ зупиняються до щомісячного скидання. Щоб продовжити, оновіть тариф або [використовуйте власний ключ ШІ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/projects.md#налаштування-ші-та-автозаповнення).

## Налаштування SSO

**Де:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Увімкніть **Увімкнути SSO** та виберіть тип провайдера: OIDC або SAML.
2. Введіть email-домени вашої компанії. Користувачі з цими доменами повинні будуть входити через SSO.
3. Введіть дані вашого провайдера ідентифікації: URL видавця (issuer), client ID і client secret для OIDC або entity ID, SSO URL і сертифікат для SAML.
4. Натисніть **Зберегти налаштування SSO**.

## Надсилання листів через власного провайдера

**Де:** [/organization#email](https://studio.intlayer.org/organization#email)

Увімкніть **Використовувати власний поштовий сервіс**, щоб надсилати запрошення та сповіщення через SMTP або Resend замість стандартного поштового сервісу Intlayer.

## Видалення організації

> [!WARNING]
> Цю дію не можна скасувати. Облікові записи учасників зберігаються.

1. Спершу [видаліть усі проєкти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/projects.md#видалення-проєкту) організації. Організацію, в якій ще є проєкти, видалити не можна.
2. Відкрийте [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), натисніть **Видалити організацію**, потім утримуйте кнопку для підтвердження.

<StudioView page="organization#danger-zone" highlight="delete" />

## Корисні посилання

- [Де що знайти в Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/navigation.md)
- [Учасники та ролі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/members.md)
- [Самостійне розгортання](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)
