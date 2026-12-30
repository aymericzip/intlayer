---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Open-source альтернатива Crowdin для JavaScript-застосунків"
description: "Шукаєте дешевшу альтернативу Crowdin? Intlayer з відкритим кодом, безкоштовно розгортається у вас і перекладає з вашими ключами ШІ."
keywords:
  - альтернатива crowdin
  - альтернативи crowdin
  - open source альтернатива crowdin
  - ціни crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Початкова версія
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Open-source альтернатива Crowdin для JavaScript-застосунків

Crowdin є зрілою системою керування перекладами (TMS). Вона читає майже будь-який формат файлів, має велику спільноту перекладачів і безкоштовна для публічних open-source проєктів. Якщо ви локалізуєте мобільний застосунок, PHP-бекенд і довідковий центр в одному місці, замінити її непросто.

Ця сторінка про вужчий випадок: JavaScript- або TypeScript-застосунок, де більшість перекладів уже робить модель ШІ, а розробники їх перевіряють. Там хостингова TMS додає крок синхронізації, оплату за слово і другу копію контенту поруч із кодом.

## Зміст

<TOC/>

## Коротка відповідь

Залишайтеся на Crowdin, якщо:

- ви перекладаєте й не-JavaScript контент: Android XML, рядки iOS, PHP, документи Office;
- волонтери або перекладачі агенції щодня працюють у редакторі Crowdin;
- ваш проєкт публічний і open source, тож його покриває план Free.

Подивіться на Intlayer, якщо:

- ваш застосунок працює на React, Next.js, Vue, Nuxt, Svelte, Angular, Solid чи іншому JavaScript-фреймворку;
- більшу частину перекладу робить ШІ, і ви воліли б платити провайдеру моделі, а не платформі за слово;
- вам потрібен self-hosting, або ви хочете типізований контент, який перевіряється в кодовій базі.

## Скільки коштує Crowdin

Crowdin рахує hosted words: слова ваших вихідних файлів, помножені на кількість цільових мов. Файл на 500 слів у проєкті з 10 цільовими мовами витрачає 5 000 hosted words.

Плани на сторінці цін Crowdin станом на 10 грудня 2026 року:

| План     | Ціна (оплата за рік) | Hosted words                                    |
| :------- | :------------------- | :---------------------------------------------- |
| Free     | 0 $                  | 40 000, один приватний проєкт, публічні проєкти |
| Pro      | від 75 $/міс.        | 80 000                                          |
| Team     | від 450 $/міс.       | 500 000                                         |
| Business | за запитом           | індивідуально                                   |

Застосунок на 8 000 вихідних слів у 10 мовах уже заповнює план Pro, а кожна нова локаль знову додає весь вихідний текст.

## Crowdin та i18n-бібліотеки

Crowdin фінансує помітну частину i18n-екосистеми JavaScript:

- `next-intl` показував Crowdin як партнера у своєму README до версії 4.15;
- у README Lingui є партнерський логотип Crowdin, а другий за активністю комітер проєкту працює engineering lead у Crowdin;
- Crowdin спонсорує мейнтейнера `vue-i18n` на GitHub.

Crowdin не купував ці проєкти, вони залишаються під ліцензією MIT. Фінансування підтримує їх і водночас впливає на їхній roadmap. Crowdin заробляє на словах, які зберігаються й обробляються на його платформі, тому бібліотека, що безкоштовно перекладала б ваш застосунок у вашому репозиторії вашою ж моделлю, конкурувала б з його основним продуктом.

Intlayer нічого не продає за слово. Команда `fill` викликає модель з вашим ключем, а self-hosted CMS є тим самим кодом, що й хмарна версія, без обмежень.

## Що Intlayer робить інакше

<iframe title="Візуальний редактор + CMS для вашого вебзастосунку: пояснення Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer починався як i18n-бібліотека, навколо якої виріс CMS. Частини, що замінюють TMS:

- Кожен компонент оголошує свій контент у файлі `.content.ts` або JSON поруч із собою. Типи генеруються з цього контенту, тож відсутня локаль ламає збірку, і немає жодного віддаленого проєкту для синхронізації.
- `npx intlayer fill` перекладає нові або змінені поля з вашим ключем OpenAI, Anthropic, Mistral чи Gemini або з локальною моделлю через Ollama чи LM Studio. Ви платите провайдеру напряму.
- CMS і візуальний редактор постачаються як Docker-образи: один контейнер «все в одному» або стек Compose. Усе під Apache-2.0 + Commons Clause, без обмежень на місця, слова чи проєкти.
- У візуальному редакторі ви клацаєте на текст у запущеному застосунку й редагуєте його. Зміна записується у потрібний файл контенту і проходить ваше звичне рев'ю.
- У CI `intlayer test` виводить відсутні переклади, а `intlayer scan` перевіряє задеплоєну сторінку: `hreflang`, canonical-посилання, `<html lang>` і скільки контенту інших локалей потрапляє в JavaScript.
- Compat-адаптери зберігають API `next-intl`, `vue-i18n`, Lingui, `react-i18next` і `react-intl`, а ваші JSON- чи PO-файли залишаються на місці.

- [посібник із self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)
- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [команда scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/scan.md)
- [compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

## Порівняння

|                         | Crowdin                                         | Intlayer                                        |
| :---------------------- | :---------------------------------------------- | :---------------------------------------------- |
| Ліцензія                | Пропрієтарна платформа, open-source CLI і SDK   | MIT (Studio: Apache 2.0 + Commons Clause)       |
| Хостинг                 | Хмара Crowdin                                   | Безкоштовний self-hosting або хмара Intlayer    |
| Оплата                  | Hosted words, за планом                         | Безкоштовно при self-hosting, рахунок за модель |
| Переклад ШІ             | Вбудований, у межах планів Crowdin              | Ваш ключ або локальна модель                    |
| Джерело істини          | Проєкт Crowdin, синхронізований із репозиторієм | Репозиторій, опційно CMS                        |
| Типобезпека             | Залежить від вашої i18n-бібліотеки              | Генерується з контенту                          |
| Редагування в контексті | Так                                             | Так, записує у файли контенту                   |
| Формати файлів          | Десятки: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown               |
| Платформи               | Будь-які                                        | Лише JavaScript-фреймворки                      |
| Перекладачі-люди        | Маркетплейс підрядників і спільнота             | Ваші власні рев'юери                            |
| Аудит i18n і SEO        | Ні                                              | `intlayer scan`, розширення Chrome              |

## Де Intlayer поступається

- Він покриває лише JavaScript-фреймворки. Немає підтримки PHP, Ruby, Python, Java, .NET, нативного iOS чи нативного Android. React Native і Expo підтримуються.
- Немає пам'яті перекладів, менеджера глосаріїв і маркетплейсу підрядників. Термінологія і тон задаються в промпті `applicationContext` конфігурації ШІ.
- Self-hosting нічого не коштує в ліцензіях, але бекапи, оновлення, поштовий сервер і рахунок за модель лягають на вас.
- Екосистема менша. Crowdin має роки інтеграцій з дизайн-інструментами, довідковими центрами й перекладацькими агенціями.

## Перехід із Crowdin

<Steps>
<Step number={1} title="Завантажте переклади востаннє">

Запустіть `crowdin download`, щоб у репозиторії була остання версія кожної локалі.

</Step>
<Step number={2} title="Залиште поточну бібліотеку">

Установіть compat-адаптер вашої бібліотеки або плагін синхронізації JSON чи PO. Компоненти й файли повідомлень залишаються як є.

- [плагін sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [плагін sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)

</Step>
<Step number={3} title="Перекладайте локально, потім у CI">

Додайте провайдера ШІ в `intlayer.config.ts`, запустіть `npx intlayer fill` і перевірте diff. Потім запускайте ту саму команду в CI на кожному pull request.

- [посібник із CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

</Step>
<Step number={4} title="Дайте редактор тим, хто не пише код, якщо він потрібен">

Запустіть візуальний редактор для контенту розробників або розгорніть CMS у себе для контенту маркетингової команди.

</Step>
</Steps>

<iframe title="Як автоматизувати JSON-переклади next-intl за допомогою Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Часті запитання

<FAQ>

<Question title="Чи є Crowdin open source?">

Ні. Платформа пропрієтарна. Її CLI та кілька SDK відкриті на GitHub, а публічні open-source проєкти можуть користуватися платформою безкоштовно.

</Question>

<Question title="Чи є безкоштовна альтернатива Crowdin?">

Для JavaScript-застосунків self-hosted Intlayer безкоштовний і без обмежень використання: ви платите лише провайдеру ШІ. Для будь-яких форматів файлів Weblate є повністю відкритою TMS під GPL, ближчою до того, як працює Crowdin. Tolgee побудований за моделлю open core: більша частина коду під Apache-2.0, а корпоративні функції потребують ліцензійного ключа.

</Question>

<Question title="Чи є дешевша альтернатива Crowdin, яка використовує ШІ замість перекладачів?">

Так. З Intlayer запит до ШІ йде напряму з вашої машини чи CI до вашого провайдера, тож переклад коштує стільки, скільки модель бере за токени, без націнки за слово.

</Question>

<Question title="Crowdin чи Lokalise?">

Обидві є хостинговими TMS з оплатою за слова, але лічильник різний. Crowdin рахує hosted words: збережені слова, помножені на цільові мови. Lokalise рахує processed words: кожне створене чи змінене слово, зокрема ШІ або машинним перекладом. Стабільний контент вигідніший у моделі Lokalise, часті оновлення вигідніші в моделі Crowdin. Див. [альтернативу Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/Lokalise.md).

- [альтернатива Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Чи можна залишити next-intl, Lingui або vue-i18n?">

Так. Compat-адаптери зберігають їхній API, тож можна спершу підключити CLI, редактор і CMS, а компоненти перенести пізніше, якщо захочете.

</Question>

</FAQ>

## Що почитати далі

- [Альтернатива Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/phrase.md)
- [Альтернатива Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/Lokalise.md)
- [Автоматизація перекладів у CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Найкраща i18n-бібліотека для React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_react_i18n_library.md)
