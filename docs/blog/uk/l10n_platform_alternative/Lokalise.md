---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Open-source альтернатива Lokalise для JavaScript-застосунків"
description: "Lokalise тепер рахує оброблені слова, разом із ШІ. Intlayer як open-source альтернатива для JS-застосунків: self-hosting, ваші ключі ШІ, типізований контент."
keywords:
  - альтернатива lokalise
  - конкуренти lokalise
  - ціни lokalise
  - open source альтернатива lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Початкова версія
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Open-source альтернатива Lokalise для JavaScript-застосунків

Lokalise прославився як система керування перекладами (TMS), якою розробники користувалися без роздратування: охайний редактор, надійний API, плагін для Figma, оновлення over-the-air для мобільних застосунків. Для продуктової команди, що випускає веб, iOS і Android з одного набору ключів, він і досі добре з цим справляється.

Тепер Lokalise рахує processed words, і переклад ШІ теж входить у цей рахунок. Якщо більшість перекладів робить ШІ, ви платите за тарифом за слово свого плану за роботу, яка в провайдера моделі коштує значно менше.

## Зміст

<TOC/>

## Коротка відповідь

Залишайтеся на Lokalise, якщо:

- ви випускаєте нативні застосунки для iOS і Android і покладаєтеся на оновлення рядків over-the-air;
- дизайнери працюють над текстами у Figma до того, як розробники пишуть код;
- вам потрібна хостингова платформа без власної інфраструктури.

Подивіться на Intlayer, якщо:

- ваш продукт є вебзастосунком на React, Next.js, Vue, Nuxt, Svelte, Angular чи іншому JavaScript-фреймворку;
- більшу частину перекладу робить ШІ, і по суті ви платите за квоту processed words;
- ви хочете типізований контент у кодовій базі або вам потрібен self-hosting.

## Як Lokalise виставляє рахунки зараз

Плани Lokalise базуються на processed words, а не на ключах чи місцях. Згідно з довідковим центром, слово зараховується, коли операція створює або оновлює контент базовою чи цільовою мовою: вручну, через імпорт, за допомогою ШІ або машинного перекладу. Видалений ключ, імпортований повторно, зараховується знову.

Плани на сторінці цін Lokalise станом на 10 грудня 2026 року:

| План       | Ціна         |
| :--------- | :----------- |
| Explorer   | 149 $/міс.   |
| Growth     | 379 $/міс.   |
| Advanced   | 1 049 $/міс. |
| Enterprise | за запитом   |

Для команди, яка перекладає насамперед за допомогою ШІ, кожна правка вихідного тексту, що запускає новий прохід ШІ, знову рахує слова, а ціна перекладу ШІ визначається планом, а не реальною вартістю моделі.

## Той самий цикл з Intlayer

<iframe title="Візуальний редактор + CMS для вашого вебзастосунку: пояснення Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer тримає цикл у вашому репозиторії та CI:

- Кожен компонент має файл `.content.ts` або JSON з усіма локалями. Типи генеруються, тож `tsc` ловить пропущений ключ, а збірка ловить пропущену локаль.
- `npx intlayer fill` надсилає лише нові або змінені поля вашому провайдеру (OpenAI, Anthropic, Mistral, Gemini) або локальній моделі через Ollama чи LM Studio. Файл журналу зберігає, що вже перекладено, тому незмінений текст ніколи не надсилається двічі.
- Ті, хто не пише код, редагують текст у візуальному редакторі, який працює поверх вашого застосунку і записує зміни у файли контенту. CMS відповідає за контент, що має змінюватися без деплою.
- Можна використовувати хмару Intlayer або розгорнути CMS і редактор у себе через Docker. Self-hosted версія під Apache-2.0 + Commons Clause, без обмежень на місця, слова чи проєкти.
- `intlayer scan` перевіряє задеплоєну сторінку: `hreflang`, canonical-посилання, `<html lang>` і контент інших локалей, що потрапляє в JavaScript-бандл. TMS цього не перевіряє.

- [команда fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [посібник із self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)
- [команда scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/scan.md)

## Порівняння

|                    | Lokalise                                         | Intlayer                                        |
| :----------------- | :----------------------------------------------- | :---------------------------------------------- |
| Ліцензія           | Пропрієтарна                                     | Apache-2.0 (CMS: Commons Clause)                |
| Хостинг            | Хмара Lokalise                                   | Безкоштовний self-hosting або хмара Intlayer    |
| Оплата             | Processed words, за планом                       | Безкоштовно при self-hosting, рахунок за модель |
| Переклад ШІ        | Вбудований, рахується як processed words         | Ваш ключ або локальна модель                    |
| Джерело істини     | Проєкт Lokalise, синхронізований із репозиторієм | Репозиторій, опційно CMS                        |
| Типобезпека        | Залежить від вашої i18n-бібліотеки               | Генерується з контенту                          |
| Дизайн-інструменти | Плагін Figma                                     | Немає                                           |
| Мобільні платформи | SDK для iOS і Android, over-the-air              | Лише React Native і Expo                        |
| Платформи          | Будь-які                                         | Лише JavaScript-фреймворки                      |
| Аудит i18n і SEO   | Ні                                               | `intlayer scan`, розширення Chrome              |

## Де Intlayer поступається

- Він покриває лише JavaScript-фреймворки: немає нативного iOS і Android, немає PHP, Ruby, Python, Java і .NET.
- Немає інтеграції з дизайн-інструментами, тож тексти, написані у Figma, доводиться переносити вручну.
- Немає пам'яті перекладів і менеджера глосаріїв. Термінологія і тон задаються в промпті `applicationContext`.
- Self-hosting потребує часу на експлуатацію. Якщо ви не хочете нічого обслуговувати, використовуйте хмарну версію або залишайтеся на хостинговій TMS.

## Часті запитання

<FAQ>

<Question title="Open-source i18n-бібліотека чи TMS: що краще для команди, де все вирішують розробники?">

Якщо тексти пишуть і перевіряють розробники, зазвичай виграє бібліотека з перекладом ШІ в CLI: одне джерело істини, жодної синхронізації та типи на кожному ключі. TMS виправдана, коли більшу частину контенту перекладають не розробники або коли продукт охоплює платформи, які бібліотека не покриває.

</Question>

<Question title="Хто головні конкуренти Lokalise?">

Хостингові TMS: Crowdin, Phrase, Transifex, Smartling. Open source: Weblate під GPL і Tolgee, побудований за моделлю open core. Для JavaScript-застосунків, які перекладають за допомогою ШІ, Intlayer замінює TMS бібліотекою, CLI і CMS, яку можна розгорнути у себе.

</Question>

<Question title="Яка платформа перекладу підійде стартапу без ops-команди?">

Хостингова. У випадку Intlayer це хмарна версія або сама лише CLI: `fill` і `test` працюють у вашому поточному CI без сервера. Self-hosting безкоштовний, але бекапи й оновлення тоді на вас.

</Question>

<Question title="Чи можна піти з Lokalise, не переписуючи компоненти?">

Так. Завантажте файли з Lokalise, потім використайте compat-адаптер вашої бібліотеки (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) або плагін синхронізації JSON. Компоненти збережуть поточний API.

- [compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)
- [плагін sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)

</Question>

</FAQ>

## Що почитати далі

- [Альтернатива Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/crowdin.md)
- [Альтернатива Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/phrase.md)
- [Автоматизація перекладів у CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_in_ci_cd_pipelines.md)
- [Пошук відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md)
