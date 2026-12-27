---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Управление организацией Intlayer Studio: тариф, счета и SSO"
description: "Меняйте тариф Intlayer Studio, находите счета, следите за кредитами ИИ и хранилищем, настраивайте SSO или собственный почтовый сервис и удаляйте организацию."
keywords:
  - Организация
  - Счета
  - Тариф
  - Инвойсы
  - Кредиты ИИ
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

# Управление организацией Intlayer Studio

Организация объединяет участников, проекты и тариф. Менять её настройки могут только администраторы организации.

**Где:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Её разделы появляются на боковой панели, когда вы открываете страницу.

## Оглавление

<TOC/>

## Создание и переключение организации

Откройте меню организаций на верхней панели. Выберите другую организацию или нажмите **Создать новую организацию**. Название вида `my-company` превращается в **My Company**.

Чтобы переименовать текущую, откройте [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Смена тарифа и счета

**Где:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Обновить**: открывает [страницу тарифов](https://studio.intlayer.org/pricing).
- **Просмотреть счета**: показывает счета и способ оплаты. Появляется после оформления подписки.
- **Отменить план**: прекращает подписку.

У самостоятельно размещённого экземпляра нет тарифа, поэтому в этом разделе показаны только кредиты ИИ.

<StudioView page="organization#plan" highlight="upgrade" />

## Отслеживание кредитов ИИ и хранилища

- [/organization#plan](https://studio.intlayer.org/organization#plan): кредиты, использованные в этом месяце, и хранилище организации.
- [/projects#usage](https://studio.intlayer.org/projects#usage): использование ИИ по дням. Администраторы организации могут переключить вид с **Проект** на **Организация**. См. [Отслеживание использования проекта](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/projects.md#отслеживание-использования-проекта).
- **Личное использование** показывает провайдера ИИ, модель и ключ текущего проекта, если у него есть собственный ключ. Администратор проекта может нажать на значок карандаша рядом с **Модель**, чтобы изменить её.
- Кольцо на верхней панели показывает остаток.

Когда все кредиты израсходованы, функции ИИ перестают работать до ежемесячного сброса. Чтобы продолжить, обновите тариф или [используйте собственный ключ ИИ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/projects.md#настроика-ии-и-автозаполнения).

## Настройка SSO

**Где:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Включите **Включить SSO** и выберите тип провайдера: OIDC или SAML.
2. Введите email-домены вашей компании. Пользователи с этими доменами должны будут входить через SSO.
3. Введите данные вашего провайдера идентификации: URL издателя (issuer), client ID и client secret для OIDC либо entity ID, SSO URL и сертификат для SAML.
4. Нажмите **Сохранить настройку SSO**.

## Отправка писем через собственный провайдер

**Где:** [/organization#email](https://studio.intlayer.org/organization#email)

Включите **Использовать собственный почтовый сервис**, чтобы отправлять приглашения и уведомления через SMTP или Resend вместо стандартного почтового сервиса Intlayer.

## Удаление организации

> [!WARNING]
> Это действие необратимо. Аккаунты участников сохраняются.

1. Сначала [удалите все проекты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/projects.md#удаление-проекта) организации. Организацию, в которой ещё есть проекты, удалить нельзя.
2. Откройте [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), нажмите **Удалить организацию**, затем удерживайте кнопку для подтверждения.

<StudioView page="organization#danger-zone" highlight="delete" />

## Полезные ссылки

- [Где что находится в Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/navigation.md)
- [Участники и роли](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/members.md)
- [Самостоятельное размещение](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)
