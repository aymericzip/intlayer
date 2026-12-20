---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Найкраща i18n-бібліотека для React у 2027 році: як обрати"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee та Intlayer у порівнянні за розміром бандла, витоком контенту, типобезпекою та RSC, з даними бенчмарку."
keywords:
  - найкраща i18n бібліотека для react
  - react i18n
  - інтернаціоналізація react
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - порівняння i18n бібліотек react
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Найкраща i18n-бібліотека для React: як обрати у 2027 році

React не має вбудованих примітивів для i18n. Бібліотека, яку ви оберете в перший день, визначає, як зберігатимуться переклади, як вони потраплять у bundle і скільки роботи залишиться за вами на найближчі кілька років. Більшість команд обирають за популярністю, а потім стикаються з компромісами, коли база перекладів досягає 2 000 ключів.

Цей посібник присвячений чистому React (Vite, React Router, TanStack Start). Next.js має власні обмеження, їх розібрано в [порівнянні для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md). Цифри взято з [бенчмарку TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md), запущеного 5 грудня 2026 року: той самий застосунок на 10 сторінок і 10 локалей, зібраний з кожною бібліотекою.

- [порівняння для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)
- [бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)

## Коротка відповідь

Правильна бібліотека залежить від вашого проєкту. Ці варіанти за замовчуванням покривають більшість випадків.

- **Ви вже використовуєте `react-i18next`, і все працює**: залишайтеся на ньому. У нього найбільша екосистема й найбільше відповідей в інтернеті. Namespaces, lazy loading і типи ключів доведеться планувати самостійно, бо нічого з цього не ввімкнено за замовчуванням.
- **Переклади надходять в ICU з TMS або від агенції**: `react-intl` або `use-intl`. Обидві читають ICU нативно.
- **Вам потрібен мінімум JavaScript на сторінку, і ви готові до кроку `extract` / `compile`**: Lingui. Він додавав 4,5 KB на сторінку до застосунку без i18n, найменше в списку.
- **Вам потрібні типізовані ключі й жодного зайвого контенту без ручного поділу на namespaces**: Intlayer. З `importMode: "dynamic"` це була єдина бібліотека з 0 % контенту інших сторінок і 0 % контенту інших локалей без жодної роботи з namespaces.

## Table of Contents

<TOC/>

## Шість запитань перед порівнянням бібліотек

Таблиця можливостей марна без розуміння того, які саме пункти важливі для вас. Спочатку пройдіться по цих запитаннях.

1. **Як рендериться застосунок?** Лише SPA, SSR з гідратацією або React Server Components. Хуки на основі Context працюють скрізь у SPA. З RSC хук змушує додавати `"use client"` до кожного компонента, який рендерить текст, тому вам також знадобиться server-side API.
2. **Хто пише переклади?** Розробники, внутрішня команда через TMS, агенція, що надає файли ICU, або AI-пайплайн. Це диктує формат каталогу набагато більше, ніж будь-які деталі API.
3. **Скільки локалей і сторінок?** Дві локалі та п'ять сторінок можуть дозволити собі надсилати все одразу. Десять локалей і п'ятдесят маршрутів не можуть, і стратегія завантаження стає головною статтею витрат.
4. **Чи потрібна типізація ключів?** Друкарська помилка в `t("checkout.totl")` скомпілюється в будь-якій бібліотеці на основі ключів, якщо ви не налаштуєте типи власноруч. Вирішіть, чи це прийнятно.
5. **Що містить рядок?** Звичайний текст, множину або речення з `<Link>` посередині. Rich content, це те місце, де більшість API стають незручними.
6. **Як довго житиме проєкт?** Тримісячний прототип і п'ятирічний продукт не потребують однакового обсягу build tooling.

Запишіть відповіді. Усе викладене нижче посилатиметься на них.

## Загальна картина

П'ятнадцять років JavaScript i18n укладаються в чотири архітектурні хвилі, і бібліотеки React, які ви порівнюватимете, належать до різних з них.

![Історія бібліотек i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Словники під час виконання (2011–2017): i18next, react-intl">

JSON-каталоги, завантажені в пам'ять, пошук `t("a.b")` під час виконання, ICU або кастомний синтаксис, що парситься у браузері. Найбільші екосистеми, найважчий runtime, типи підключаються опціонально.

</Accordion>
<Accordion header="Макроси часу компіляції (2018–2021): Lingui, typesafe-i18n">

Повідомлення витягуються під час збірки, компілюються в компактні каталоги, типізовані аргументи. Додатковий крок збірки (`extract`, `compile`) в обмін на менший bundle.

</Accordion>
<Accordion header="Server-first (2022–2024): use-intl / next-intl">

Спроєктовано навколо SSR та Server Components. Рендеринг на сервері, гідратація лише того, що потрібно клієнту. Усе ще на основі ключів та централізовано.

</Accordion>
<Accordion header="Компілятор і колокований контент (2024–2026): Paraglide, Intlayer, wuchale">

Контент компілюється в tree-shakable функції або словники для окремих компонентів. Типи генеруються автоматично, відсутні переклади призводять до помилки збірки, а AI-переклад запускається з CLI.

</Accordion>
</AccordionGroup>

[Історія JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md) детально описує, як кожна хвиля вирішувала проблеми попередньої.

- [Історія JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Найважливіше рішення: де живе контент і коли він завантажується

Кожна бібліотека React i18n має схожу структуру: сховище, провайдер, хук. Усе, що отримує провайдер, потрапляє у клієнтський bundle або в payload гідратації. Отже, є два ключові структурні вибори:

- **Централізований або scoped контент.** Один `en.json` для всього застосунку або одна декларація на компонент (чи на namespace).
- **Статичний або динамічний імпорт.** Усе запаковано в bundle на старті, або активна локаль і маршрут завантажуються на вимогу.

Графік нижче оцінює payload для теоретичного застосунку від 1 до 10 сторінок, перекладеного на 1–10 локалей, приблизно по 30 KB тексту на сторінку.

![Теоретичний витік контенту за архітектурою](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Централізований контент зі статичними імпортами зростає за обома осями: 10 сторінок, помножені на 10 локалей, дають 300 KB тексту на кожній сторінці. Динамічні імпорти прибирають вісь локалей. Scoping прибирає вісь сторінок. Лише їхня комбінація залишає графік плоским.

Це не стільки властивість бібліотеки, скільки питання дисципліни розробки. `react-i18next` можна розділити за допомогою namespaces та lazy backends. `use-intl` можна розбити по маршрутах. Але ніщо не змушує цього робити, і спільний `<Button>`, який викликає `t("common:cta")`, непомітно робить `common` залежністю кожного маршруту. [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md) вимірює це як "витік з інших маршрутів" та "витік з інших локалей", і саме тут виникає більша частина розриву між бібліотеками.

- [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

Якщо вашою відповіддю на запитання 3 було "багато локалей, багато сторінок", надайте цьому розділу більшої ваги, ніж будь-яким уподобанням щодо API. Стаття [per-component проти централізованого i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md) детальніше розглядає сторону підтримки того самого вибору.

- [per-component проти централізованого i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)

## Кандидати

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![Екосистема бібліотек i18n для React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Бібліотека              | Модель контенту                               | Типи ключів                             | Формат повідомлень              | Розмір бібліотеки (gzip) |
| :---------------------- | :-------------------------------------------- | :-------------------------------------- | :------------------------------ | :----------------------- |
| `react-i18next`         | Центральний JSON, namespaces                  | Опційно (`CustomTypeOptions`)           | i18next (множина суфіксами)     | 20,0 KB                  |
| `react-intl` (FormatJS) | Центральний JSON, ICU                         | Опційно (витягування + union)           | ICU                             | 15,8 KB                  |
| `@tolgee/react`         | Централізовано, in-context редагування        | Ні                                      | ICU                             | 13,8 KB                  |
| `use-intl`              | Центральний JSON, ICU                         | Опційно (declaration merging)           | ICU                             | 13,0 KB                  |
| `react-intlayer`        | `.content.ts` на компонент                    | Генеруються, увімкнені за замовчуванням | Intlayer (+ ICU через адаптери) | 4,8 KB                   |
| Lingui                  | Вихідний текст у коді, скомпільовані каталоги | З компілятора                           | ICU через макроси               | 3,7 KB                   |
| Paraglide               | Згенеровані функції повідомлень               | Генеруються                             | Власний                         | 1,7 KB                   |

Розмір бібліотеки складається з provider і хука в порожньому компоненті після бандлінгу та мініфікації. Сам по собі він мало що каже: runtime у Paraglide малий, бо код генерується у ваш репозиторій. Користувачі завантажують бібліотеку плюс контент сторінки, і саме це вимірює наступна таблиця.

### Що насправді віддає сторінка

Той самий застосунок, заміри по сторінках. Застосунок без i18n важить 117,3 KB JavaScript (gzip). "Зайвий JS" означає найкращий результат кожної бібліотеки серед чотирьох стратегій завантаження. Дві колонки витоку використовують динамічне завантаження без namespaces, з якого починає більшість застосунків.

| Бібліотека      | Зайвий JS на сторінку (найкраща стратегія) | Контент інших сторінок (без namespaces) | Контент інших локалей (без namespaces) |
| :-------------- | :----------------------------------------- | :-------------------------------------- | :------------------------------------- |
| Lingui          | +4,5 KB                                    | 0 %                                     | 9,3 %                                  |
| Intlayer        | +10,5 KB                                   | 0 %                                     | 0 %                                    |
| `use-intl`      | +13,2 KB                                   | 89,8 %                                  | 0 %                                    |
| Paraglide       | +13,6 KB                                   | 0 %                                     | 49,7 % (немає динамічного режиму)      |
| `react-intl`    | +15,6 KB                                   | 89,7 %                                  | 0 %                                    |
| `@tolgee/react` | +17,8 KB                                   | 90,0 %                                  | 0 %                                    |
| `react-i18next` | +19,7 KB                                   | 89,7 %                                  | 23,0 %                                 |

Версії: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [Сирі результати](https://github.com/intlayer-org/benchmark-i18n/tree/main) містять кожну сторінку й кожну локаль.

- [сирі результати](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` і Tolgee досягають 0 % витоку, але лише після того, як ви розіб'єте повідомлення на namespaces за маршрутами й завантажуватимете їх ліниво. Lingui віддає найменше коду. Intlayer отримує 0 % за обома осями, бо контент уже оголошено на рівні компонента. У Paraglide немає завантаження за локалями, тому за 2 локалей половина перекладеного тексту сторінки ніколи не відображається.

Дві речі, яких таблиці не показують. Paraglide генерує код у ваш репозиторій, а отже, потрібен крок регенерації перед кожним комітом і можливі merge-конфлікти у згенерованих файлах. А Intlayer потребує плагіна бандлера (`vite-intlayer` або аналог), тож без кроку build він працювати не може.

## Активність комітів

Коміти показують, скільки роботи вкладається в проєкт. Монорепозиторій враховує всі пакети, які він публікує, тому сприймайте це число як сигнал активності, а не якості.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## Завантаження npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Кількість завантажень винагороджує найстаріші рішення, а не найкращі. Бібліотеку, випущену багато років тому, досі встановлює кожен проєкт, що обрав її тоді, кожен запуск CI і кожен пакет, який від неї залежить. Ця цифра вимірює інерцію, а не свідомий вибір.

ШІ-асистенти посилюють цей ефект. `next-intl`, `i18next` і `vue-i18n` трапляються всюди в коді, на якому їх навчали, тож вони пропонують їх за замовчуванням, не порівнюючи альтернатив. Кожна підказка додає завантажень, які живлять наступну підказку. Порівнюйте за бенчмарком, а не за кількістю завантажень.

## Зіставте свої відповіді з бібліотекою

<AccordionGroup>
<Accordion header="Прототип, невелика команда, мало локалей">

Обирайте найпростіший робочий варіант і не перевантажуйте архітектуру. `react-i18next` з одним файлом JSON на локаль чудово підійде, а десятирічний досвід відповідей на Stack Overflow заощадить ваш час. Відкладіть namespaces, поки вони дійсно не знадобляться. Якщо прототип переросте в продукт, закладіть час на міграцію до scoped контенту; [адаптер сумісності react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md) зробить цей процес поступовим.

- [адаптер сумісності react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md)

</Accordion>
<Accordion header="Переклади надходять від агенції або з TMS, яка підтримує ICU">

Формат каталогу вже визначено за вас. `react-intl` нативно працює з ICU, а інструменти витягування FormatJS створені під цей пайплайн. `use-intl` теж читає ICU. `react-i18next` потребує плагіна ICU, інакше використовує власні ключі для множини. Intlayer читає ICU через свої адаптери `react-intl` і `next-intl`, які залишають ваші каталоги без змін. Його власний формат `.content.ts` використовує свій синтаксис множини, тож ICU-пайплайн варто пропускати через адаптер.

</Accordion>
<Accordion header="Великий застосунок, багато маршрутів, розмір bundle має критичне значення">

Обирайте обмежений за областю контент і динамічне завантаження за замовчуванням, а не за домовленістю. `Lingui` досягає цього компіляцією. Paraglide розбиває за сторінками, але не за локалями. Intlayer досягає цього оголошеннями на рівні компонентів: маршрут імпортує лише ті словники, які використовують його компоненти. З `react-i18next` або `use-intl` продумайте стратегію namespaces і lazy loading із першого дня та стежте за нею на рев'ю, бо інструменти цього не зроблять.

</Accordion>
<Accordion header="Типобезпека є обов'язковою вимогою">

Будь-яку бібліотеку на основі ключів можна типізувати, але майже жодна не робить цього за замовчуванням. Якщо ви не хочете підтримувати declaration merging, який має працювати з динамічно завантажуваними namespaces, оберіть бібліотеку, де типи генеруються з контенту: `Lingui`, `Paraglide` або Intlayer. Стаття про [виявлення відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md) порівнює, що саме кожна бібліотека відловлює під час збірки.

- [виявлення відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md)

</Accordion>
<Accordion header="Багато rich-контенту: markdown, посилання всередині речень, компоненти під конкретні локалі">

Вузли rich content, це місце, де підхід з `t()`, що повертає звичайний рядок, починає давати збої. `react-i18next` і `Lingui` мають компонент `<Trans>`, `react-intl` пропонує теги rich text, і все це виглядає менш зручно, ніж робота зі звичайним текстом. Вузли контенту Intlayer приймають JSX, markdown та вкладені об'єкти безпосередньо, що значно зручніше, якщо контент містить щось складніше за прості текстові мітки інтерфейсу.

</Accordion>
<Accordion header="Переклади генеруватимуться за допомогою AI та перевірятимуться розробниками">

Тоді централізований JSON більше не обов'язковий, адже імпортувати нікуди, TMS немає. Контент поруч із компонентом плюс CLI, що заповнює відсутні локалі, і є коротшим шляхом. Команда `fill` в Intlayer працює з вашим власним API-ключем (OpenAI, Anthropic, Mistral, Gemini) або з локальною моделлю й перекладає лише те, що змінилося. Tolgee та Locize продають хостинговий переклад ШІ, а README Paraglide тепер відсилає по те саме до General Translation.

</Accordion>
<Accordion header="У майбутньому можливий перехід на Next.js App Router">

React Context не перетинає межу між сервером і клієнтом. Бібліотеки, побудовані лише на клієнтських хуках (`react-i18next`, `react-intl`), потребуватимуть паралельного server API у той день, коли ви перейдете на RSC. `use-intl` (як `next-intl`) та Intlayer (як `next-intlayer`) уже мають такий розподіл. Ознайомтеся зі статтею про [i18n у Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md), перш ніж стандартизувати архітектурний патерн.

- [i18n у Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Слабкі сторони кожної бібліотеки

Чесні обмеження, оскільки кожен варіант має свої мінуси.

- **`react-i18next`**: найважча серед усіх, власний формат множини, типи вимагають ручного налаштування та підтримки, невикористані ключі накопичуються непомітно.
- **`react-intl`**: громіздкий DX (`useIntl()`, потім `formatMessage({ id })`), глобальний екземпляр прив'язаний до багатьох вузлів.
- **`use-intl`**: просто розпочати, складно оптимізувати. Namespaces, динамічне завантаження та типи разом суттєво уповільнюють розробку.
- **`Lingui`**: додатковий крок збірки `extract` / `compile`, кілька синтаксисів, що перетинаються (`t()`, tagged template, `i18n.t()`, `<Trans>`), які заплутують як людей, так і AI-асистентів.
- **`Paraglide`**: згенеровані файли в репозиторії, кожне повідомлення надсилається з усіма своїми локалями, а локаль обчислюється під час кожного виклику, а не читається зі store. З листопада 2026 року проєкт належить General Translation.
- **`Tolgee`**: немає типізації ключів, складніший онбординг, головна перевага, редагування in-context.
- **`Intlayer`**: обов'язковий плагін збірки, менша екосистема, ICU лише через compat-адаптери, контент за задумом розподілено по codebase, тож для експорту одного JSON перекладачеві потрібні інструменти.
- **`gt-react`, `lingo.dev`**: не рекомендовані в бенчмарку: помилки квот під час збірки, vendor lock-in та проблеми з реактивністю, що вимагали примусового перерендеру провайдера.

## Як кожен варіант виглядає в коді

Один і той самий компонент, підсумок кошика із заголовком та множиною, реалізований за допомогою кожного кандидата. Найцікавіше, не сам компонент, а те, де розташований контент і що про нього знає перевірка типів.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Іспанська">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Множини є суфіксними ключами, що обробляються через `Intl.PluralRules`. `t` має тип `(key: string) => string`, якщо не оголошено `CustomTypeOptions`, тому `t("titel")` скомпілюється без помилок.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Іспанська">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

Повноцінний ICU, тобто формат, який експортує більшість платформ TMS. Типи для `id` з'являються завдяки кроку витягування `formatjs` та згенерованому union-типу, а не з коробки.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Іспанська">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Така ж структура, як у `next-intl`, але без прив'язок до Next.js. Ключі типізуються після розширення `AppConfig` типом повідомлень; розділення namespaces залишається за вами.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Французька">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Іспанська">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

Вихідна мова розміщується в компоненті; інші локалі зберігаються у файлах `.po` під хешованими id після виклику `lingui extract`. Якщо забути виконати `extract` або `compile`, застосунок тихо повертатиме англійську версію за замовчуванням.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Іспанська">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Кожне повідомлення є згенерованою типізованою функцією, тому відсутній ключ спричиняє помилку імпорту. Папка `paraglide/` генерується у вашому репозиторії та оновлюється при кожній зміні.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ en: "Your cart", fr: "Votre panier", es: "Tu carrito" }),
    items: t({
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Усі локалі в одному файлі поруч із компонентом. Типи генеруються під час збірки, тому для `title` працює автодоповнення, а друкарська помилка призводить до збою `tsc` без необхідності у declaration merging. Видалення папки призводить до видалення відповідних рядків.

  </Tab>
</Tabs>

Вже використовуєте `react-i18next`, `react-intl` або `Lingui`? Адаптери сумісності ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md)) створюють аліаси для імпортів на рівні бандлера, тому наявне API продовжує працювати, поки ви переносите проєкт компонент за компонентом. [Посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-i18next_to_intlayer.md) описує решту кроків.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md)
- [Посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-i18next_to_intlayer.md)

## Перед тим як зробити вибір

Таблиця функцій показує, що вміє бібліотека сьогодні. Наведені нижче пункти допоможуть зрозуміти, як це буде працювати на практиці у довгостроковій перспективі.

**Перевірте активність репозиторію.**

Коміти, час відповіді на issue та те, чи виходив останній мінорний реліз цього року. Чудова архітектура без супроводу авторів, це потенційна міграція в майбутньому.

**Не обирайте за кількістю завантажень в npm.**

Найбільш встановлювана бібліотека, це та, що з'явилася першою, а не та, яка найкраще підходить для кодової бази React у 2027 році. Кількість завантажень відображає історію, а не відповідність потребам.

![Рейтинг бібліотек i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Дізнайтеся, хто фінансує підтримку та що саме вони продають.**

Більшість популярних i18n-бібліотек фінансує компанія, яка продає керування перекладами:

- `i18next`: його README представляє Locize як "the official service by i18next's creators", а `i18next-cli localize` під'єднує до нього нові проєкти.
- Lingui: у README є логотип партнера Crowdin, а другий за активністю комітер працює engineering lead у Crowdin.
- `next-intl` / `use-intl`: README показував Crowdin як партнера аж до версії 4.15.
- Paraglide: 16 листопада 2026 року приєднався до General Translation, і його README тепер рекомендує GT для перекладу файлів повідомлень.
- Tolgee: бібліотека слугує входом до власної платформи Tolgee.

Мейнтейнерам потрібне фінансування, і більша частина open source живе завдяки спонсорству. Проте воно впливає на roadmap: компанія, що бере плату за hosted word чи processed word, має мало причин робити переклад безкоштовним у вашому toolchain. Intlayer не бере плату за слово. `intlayer fill` викликає модель з вашим власним ключем, а [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md) не має обмежень на місця, слова чи проєкти.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

**Чи готове рішення до роботи з AI-агентами?**

Агенти все ще відчувають труднощі з i18n: вони забувають локалі, вигадують ключі та змішують синтаксис повідомлень. Чи надає бібліотека [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md) або [сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md), щоб агент міг переглядати, заповнювати та тестувати контент? І чи оптимізовано завантаження контенту за замовчуванням, чи комусь доведеться щокварталу перевіряти namespaces та lazy imports?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)
- [сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)

**Типобезпека з коробки.**

Не "можна типізувати з додатковими налаштуваннями", а "неправильний ключ викликає помилку `tsc` на щойно встановленому проєкті". Перевірте, що відбувається з неіснуючим ключем і з локаллю, у якій бракує одного перекладу.

**Виявлення невикористаного контенту.**

Каталоги лише розростаються. Збірка Intlayer видаляє невикористані поля та логує їх (`build.purge`). Paraglide досягає цього завдяки архітектурі, оскільки невикликана функція повідомлення видаляється через tree-shaking. Всі інші рішення залишають очищення кодової бази на вас.

**Досвід розробника (DX).**

Час від налаштування до першого перекладеного рядка, [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md) або [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md), яке показує переклад при наведенні курсора та переходить до декларації, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для заповнення, тестування й публікації, [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) або екстрактор, який витягує захардкоджені рядки з компонентів, щоб не керувати кожним рядком ключ за ключем, а також можливість редагування контенту для не-розробників ([візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) або [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)) без відкриття pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Поширені запитання

<FAQ>

<Question title="Чи залишається react-i18next вдалим вибором за замовчуванням у 2027 році?">

Так, для більшості команд. Вона має найбільшу екосистему та найбільшу кількість відповідей в інтернеті. Її мінуси відчутні, але передбачувані: найважчий runtime, власний формат множин, а також типобезпека зі scoping, які вам доведеться налаштовувати та контролювати самостійно.

</Question>

<Question title="Яка i18n-бібліотека для React має найменший бандл?">

У бенчмарку TanStack Start за грудень 2026 року найменше JavaScript на сторінку додав Lingui (+4,5 KB до застосунку без i18n), далі Intlayer (+10,5 KB), `use-intl` (+13,2 KB) і Paraglide (+13,6 KB). Найбільше додав `react-i18next` (+19,7 KB). Це найкращі результати: без namespaces більшість бібліотек віддає ще й контент усіх інших сторінок.

</Question>

<Question title="Яка i18n-бібліотека для React найпопулярніша?">

`react-i18next`, з великим відривом за завантаженнями з npm. Завантаження відображають вибір, зроблений багато років тому, і те, що ШІ-асистенти пропонують за замовчуванням, тож мало що кажуть про те, чи підійде бібліотека новому проєкту.

</Question>

<Question title="Чи потрібна мені бібліотека на основі компілятора?">

Лише якщо розмір bundle, згенеровані типи або перевірка відсутніх ключів під час збірки є серед ваших обов'язкових вимог. Для невеликого застосунку з двома локалями бібліотека з runtime-підходом буде простішою. Стаття [компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md) пояснює, які переваги надають компілятори і які нюанси вони можуть мати.

- [компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Чи можна змінити бібліотеку пізніше без переписування кожного компонента?">

Частково. Бібліотеки на основі ключів мають достатньо схожу структуру, щоб адаптер сумісності міг створити аліас одного API для іншого, саме так працюють адаптери Intlayer. Формати повідомлень (ICU проти i18next проти хелперів) не конвертуються автоматично, тому множина та інтерполяція будуть тими частинами, які доведеться змінити вручну.

</Question>

<Question title="Чи впливає вибір бібліотеки на SEO?">

Опосередковано. Те, що бачать пошукові роботи, визначається маршрутизацією, тегами `hreflang`, `<html lang>` і тим, чи присутній текст у серверному HTML. Деякі бібліотеки мають готові хелпери для цього, більшість залишає це на вас. Дивіться [посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md).

- [посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Поглиблені матеріали

<iframe title="Найкраще рішення i18n для Vite та React? Дізнайтеся про Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Бенчмарк бібліотек i18n: розмір bundle, витоки та час перемикання локалі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)
- [звіт про TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)
- [react-i18next проти react-intl проти Intlayer, детальне порівняння можливостей](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next проти next-intl проти Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)
- [Історія JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)
- [Компілятор проти декларативного i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)
- [Per-component проти централізованого i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)
- [Як працює оптимізація bundle під час збірки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [Налаштування i18n у застосунку на Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)
- [Paraglide приєднався до General Translation, чи варто мігрувати?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/migrate_from_paraglide_to_intlayer.md)
- [Open-source альтернатива Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/l10n_platform_alternative/crowdin.md)

Аналогічні посібники для

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_solid_i18n_library.md)
