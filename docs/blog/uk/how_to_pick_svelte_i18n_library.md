---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte і SvelteKit i18n: найкраща бібліотека у 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale та Intlayer для Svelte 5 і SvelteKit: розмір бандла, витік контенту, типи ключів і SSR на даних бенчмарку."
keywords:
  - найкраща i18n-бібліотека для svelte
  - svelte i18n
  - sveltekit i18n
  - інтернаціоналізація svelte
  - локалізація svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - порівняння i18n-бібліотек для svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Найкраща i18n-бібліотека для Svelte у SvelteKit і Vite: як обрати у 2027 році

Svelte не постачає нічого для i18n. Ні `$t`, ні примітиву локалі, ні формату повідомлень. Кожен варіант це стороннє рішення, а саме в екосистемі Svelte i18n на етапі компіляції просунулася найдалі, тож кандидати відрізняються між собою сильніше, ніж у React чи Vue.

Цей посібник охоплює Vite + Svelte і SvelteKit. Цифри взято з [бенчмарку Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md), запущеного 5 грудня 2026 року: той самий застосунок Vite + Svelte на 10 сторінок і 10 локалей, зібраний з кожною бібліотекою.

- [Бенчмарк Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)

## Коротка відповідь

Ці варіанти за замовчуванням підходять більшості проєктів.

- **У вас Vite SPA на `svelte-i18n`, і він працює**: залишайте його. Це найкраще задокументований варіант, і він читає ICU. Однак кожен каталог локалі надсилається цілком: у бенчмарку 90% перекладеного тексту на сторінці належало іншим сторінкам.
- **Ви на SvelteKit**: обирайте бібліотеку, яка тримає локаль окремо для кожного запиту, а не в store на рівні модуля. Paraglide та Intlayer це вміють. З `svelte-i18n` ви налаштовуєте це самі (див. розділ про SvelteKit нижче).
- **Ваші переклади надходять в ICU від TMS або агенції**: `svelte-i18n` або Tolgee, якщо вам потрібне редагування в контексті. Обидва читають ICU нативно.
- **Вам потрібен найменший runtime, і ви згодні на згенеровані файли в репозиторії**: Paraglide. Його бібліотека важить 1.8 KB, але кожна локаль повідомлення надсилається разом зі сторінкою.
- **Вам потрібні типізовані ключі та найменше JavaScript на сторінку без згенерованих файлів у репозиторії**: Intlayer. У динамічному режимі він додав 11.2 KB на сторінку порівняно із застосунком без i18n, найменше серед усіх.

## Table of Contents

<TOC/>

## Шість запитань перед порівнянням бібліотек

1. **Vite SPA чи SvelteKit?** В SPA store на рівні модуля цілком підходить. На SvelteKit він спільний для всіх серверних запитів, і це змінює короткий список (див. розділ про SvelteKit).
2. **Хто пише переклади?** Розробники, TMS, агенція, що постачає ICU-рядки, або AI-пайплайн. `svelte-i18n` і Tolgee розуміють ICU. Paraglide і `typesafe-i18n` використовують власний синтаксис. Підлаштовуйтеся під постачальника.
3. **Скільки локалей і сторінок?** Дві локалі й п'ять сторінок можуть надсилати все. Десять локалей і сорок маршрутів не можуть, і різниця між runtime-каталогами та скомпільованими повідомленнями стає головною статтею витрат.
4. **Чи потрібні типи для ключів?** `$_("cart.totl")` у `svelte-i18n` дає помилку під час виконання. Бібліотеки, що працюють на етапі компіляції, за своєю конструкцією перетворюють це на помилку типів.
5. **Stores зі Svelte 4 чи runes зі Svelte 5?** Runes змінюють синтаксис стану локалі, а не проблему спільного стану. Але `$state` у файлі `.ts` компілюється у звичайну змінну, тож runtime бібліотеки має розуміти runes, якщо ви на Svelte 5.
6. **Чи готові ви жити зі згенерованими файлами в репозиторії?** Paraglide і `typesafe-i18n` генерують JavaScript або TypeScript прямо у ваше дерево вихідного коду. Деяким командам це підходить, інші отримують merge-конфлікти в кожній паралельній гілці.

Запишіть відповіді. Усе, що нижче, посилається на них.

## Загальна картина

Бібліотеки i18n для Svelte з'явилися пізніше, ніж для React чи Vue, і одразу перескочили до хвиль, що працюють на етапі компіляції.

![Історія i18n-бібліотек у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime-словники (2019–2020): svelte-i18n, sveltekit-i18n">

JSON-каталоги, ICU парситься в браузері через `intl-messageformat`, локаль у stores на рівні модуля (`$locale`, `$_`). Найпоширеніший варіант, добре задокументований, налаштування SSR лягає на вас.

</Accordion>
<Accordion header="Згенеровані типи (2020–2022): typesafe-i18n">

Генератор стежить за вашими каталогами і створює типізовані аксесори (`$LL.cart.total()`). Модель надійна, згенеровані файли лежать у репозиторії, а сам репозиторій останнім часом майже не рухається.

</Accordion>
<Accordion header="Компілятор і колокований контент (2022–2026): Paraglide, wuchale, Intlayer">

Paraglide компілює кожне повідомлення в експортовану функцію, тож бандлер через tree-shaking прибирає те, що маршрут ніколи не викликає. `wuchale` витягує рядки з розмітки під час збірки. Intlayer оголошує контент для кожного компонента і генерує типи та покомпонентні словники.

</Accordion>
</AccordionGroup>

[Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md) докладно розглядає кожну хвилю.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Рішення, яке важить найбільше: де живе контент і коли він завантажується

Два структурні рішення пояснюють більшу частину різниці в розмірі бандла між конфігураціями:

- **Централізований чи обмежений (scoped) контент.** Один `locales/en.json` на застосунок або одна декларація на компонент.
- **Статичний чи динамічний імпорт.** Усе на старті або активна локаль (а в ідеалі й активний маршрут), завантажена на вимогу.

Графік оцінює обсяг даних для теоретичного застосунку на 1–10 сторінок, перекладеного на 1–10 локалей, з приблизно 30 KB тексту на сторінку.

![Теоретичний витік контенту залежно від архітектури](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` за замовчуванням опиняється у верхньому лівому куті: `register("fr", () => import("./fr.json"))` дає динамічне завантаження для кожної локалі, але каталог локалі це один об'єкт, і його завантаження тягне тексти всіх сторінок. Paraglide іде протилежним шляхом: кожне повідомлення це окремий експорт, тож tree-shaking прибирає вісь сторінок, але завантаження за локаллю немає. Intlayer закриває вісь сторінок покомпонентними деклараціями, а вісь локалей динамічними імпортами.

Якщо на запитання 3 ви відповіли «багато сторінок», надайте цьому розділу більшої ваги, ніж будь-яким уподобанням щодо API. Стаття [покомпонентний чи централізований i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md) розглядає той самий компроміс з боку підтримки.

- [Покомпонентний чи централізований i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)

## Кандидати

![Екосистема i18n-бібліотек для Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Бібліотека        | Модель контенту                          | Типи ключів                             | Формат повідомлень             | Розмір бібліотеки (gzip) |
| :---------------- | :--------------------------------------- | :-------------------------------------- | :----------------------------- | :----------------------- |
| `svelte-i18n`     | JSON-каталоги для кожної локалі          | Ні (union, написаний вручну)            | ICU                            | 16.6 KB                  |
| `@tolgee/svelte`  | Централізований, редагування в контексті | Ні                                      | ICU                            | 13.0 KB                  |
| `svelte-intlayer` | `.content.ts` поруч із компонентом       | Генеруються, увімкнені за замовчуванням | Intlayer (+ ICU через адаптер) | 3.8 KB                   |
| Paraglide         | Згенеровані функції повідомлень          | Генеруються                             | Власний                        | 1.8 KB                   |
| `wuchale`         | Витягується з розмітки під час збірки    | Не потрібні (без ключів)                | Власний                        | Не виміряно              |
| `typesafe-i18n`   | Згенеровані TS-модулі                    | Генеруються                             | Власний                        | Не в бенчмарку           |

Розмір бібліотеки це store плюс аксесор у порожньому компоненті після бандлінгу й мініфікації. Сам по собі він мало що каже: runtime Paraglide малий, бо код генерується у ваш репозиторій. Користувачі завантажують бібліотеку плюс контент сторінки, і саме це вимірює наступна таблиця.

### Що насправді надсилає сторінка

Той самий застосунок, виміряний посторінково. Застосунок без i18n важить 31.5 KB JavaScript (gzip). «Додатковий JS» це найкращий результат, якого кожна бібліотека досягла серед чотирьох стратегій завантаження. Стовпці витоку використовують динамічне завантаження без просторів імен або єдиний режим, який підтримує бібліотека.

| Бібліотека       | Додатковий JS на сторінку (найкраща стратегія) | Контент інших сторінок | Контент інших локалей          |
| :--------------- | :--------------------------------------------- | :--------------------- | :----------------------------- |
| Intlayer         | +11.2 KB                                       | 58.7%                  | 19.3%                          |
| `@tolgee/svelte` | +17.5 KB                                       | 90.0%                  | 0%                             |
| `svelte-i18n`    | +24.4 KB                                       | 90.0%                  | 23.1%                          |
| Paraglide        | +29.4 KB                                       | 63.1%                  | 50.0% (без динамічного режиму) |
| `wuchale`        | +46.8 KB                                       | 89.8%                  | Не виміряно                    |

Версії: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` і `wuchale` мають часткові результати в деяких режимах. [Сирі результати](https://github.com/intlayer-org/benchmark-i18n/tree/main) містять кожну сторінку й локаль.

- [Сирі результати](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Стовпець інших сторінок читайте відносно нижньої межі: застосунок без i18n уже має 61.6%, бо цей Vite SPA бандлить розмітку всіх сторінок разом. Intlayer і Paraglide тримаються на цій межі, тож з інших сторінок вони майже нічого не додають. Бібліотеки на каталогах доходять до 90%. На осі локалей лише Tolgee мав 0%, а Paraglide надсилає кожну локаль кожного повідомлення.

Таблиці не враховують витрат на робочий процес. Paraglide генерує код у ваш репозиторій, а це означає крок перегенерації перед кожним комітом і merge-конфлікти в згенерованих файлах. Intlayer потребує плагіна бандлера (`vite-intlayer`), тож не може працювати в конфігурації без збірки.

## SvelteKit i18n: одна локаль на запит

У Vite SPA store на рівні модуля коректний: одна вкладка, один користувач, одна локаль. На SvelteKit той самий модуль виконується на сервері для кожного відвідувача, тож локаль, задану під час одного запиту, читає наступний, і запит B рендериться мовою запиту A. Баг проявляється лише під паралельним трафіком, тому зазвичай і доходить до production.

Що з цим робить кожен кандидат:

- **`svelte-i18n`**: store на рівні модуля. Ви читаєте локаль у `hooks.server.ts`, передаєте її через `locals` і `load`, а потім самі кладете в `setContext`.
- **Paraglide**: постачає інтеграцію для SvelteKit, яка керує маршрутизацією, і читає локаль при кожному виклику повідомлення, а не зі спільного store.
- **Intlayer**: опційний сегмент маршруту `[[locale=locale]]`, визначення локалі із заголовків і cookies у `hooks.server.ts` та `setupIntlayer(data.locale)` у кореневому layout, який кладе локаль у context. [Посібник із SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_svelte_kit.md) проводить через кожен файл.

- [Посібник із SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_svelte_kit.md)

Перш ніж обирати бібліотеку, вирішіть два питання маршрутизації: чи отримує локаль за замовчуванням префікс (`/en/about` чи `/about`) і звідки перший запит читає локаль (URL, cookie чи `Accept-Language`). Для SEO обидва важать більше, ніж сама бібліотека.

## Активність комітів

Коміти показують, скільки роботи вкладається в кожен проєкт. Монорепозиторії рахують усі пакети, які публікують, тож сприймайте це число як сигнал активності, а не якості.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Завантаження npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Завантаження вимірюють інерцію. Бібліотеку, випущену роки тому, досі встановлює кожен проєкт, що обрав її тоді, і кожен запуск CI, а ШІ-асистенти пропонують бібліотеки, які найчастіше бачили під час навчання, і це додає ще завантажень.

## Зіставте відповіді з бібліотекою

<AccordionGroup>
<Accordion header="Vite SPA, невелика команда, кілька локалей">

`svelte-i18n`. Це найкраще задокументований варіант, `$_` природно читається в розмітці, а `register` разом із `waitLocale()` покриває ліниве завантаження для кожної локалі. Прив'яжіть перший рендер до `isLoading`, інакше на мить з'являться сирі ключі. Якщо згодом у застосунку може з'явитися сервер, кладіть локаль у context Svelte з першого дня, а не покладайтеся на module store; зараз це нічого не коштує, а пізніше вбереже від бага, що проявляється лише в production.

</Accordion>
<Accordion header="Переклади надходять від TMS або агенції в ICU">

`svelte-i18n` нативно підтримує ICU через `intl-messageformat`, тож напряму підключається до більшості постачальників. Tolgee теж читає ICU. Paraglide і `typesafe-i18n` використовують власний синтаксис і потребують конвертації. Intlayer читає ICU через свій адаптер `svelte-i18n`, який залишає ваші каталоги як є. Його власний формат `.content.ts` має власний синтаксис множини, тож ICU-пайплайн має йти через адаптер.

</Accordion>
<Accordion header="Типобезпека обов'язкова">

Будь-що, крім голого `svelte-i18n`, де вся типізація це написаний вручну union, який одразу розходиться з JSON. `typesafe-i18n`, Paraglide та Intlayer генерують типи з контенту. Перевірте активність репозиторію `typesafe-i18n`, перш ніж будувати на ньому codebase. Стаття про [виявлення відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md) порівнює, що кожна бібліотека ловить під час збірки.

- [Виявлення відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md)

</Accordion>
<Accordion header="Ви не хочете згенерованих файлів у репозиторії">

Це відсіює Paraglide і `typesafe-i18n`. `svelte-i18n` та Intlayer тримають свій результат у `node_modules` або в директорії збірки; в Intlayer файли `.content.ts` це написаний вручну вихідний код, а скомпільовані словники й типи лежать у `.intlayer/` і ігноруються.

</Accordion>
<Accordion header="Переклади створюватиме ШІ">

Тоді в централізованого JSON не лишається споживача, який би його виправдовував. Колокований контент плюс CLI, що заповнює відсутні локалі, це коротший шлях. Команда `fill` в Intlayer працює з вашим власним API-ключем (OpenAI, Anthropic, Mistral, Gemini) або з локальною моделлю і перекладає лише те, що змінилося. Tolgee продає хостований AI-переклад, а README Paraglide тепер радить для цього General Translation.

</Accordion>
</AccordionGroup>

## Де кожна бібліотека недотягує

- **`svelte-i18n`**: найважчий runtime серед усіх, немає типів ключів, немає посторінкового розбиття, а store на рівні модуля протікає між запитами на SvelteKit, якщо ви самі не налаштуєте context.
- **Tolgee**: немає типів ключів, немає посторінкового розбиття (90% контенту інших сторінок), головна перевага це редагування в контексті.
- **`typesafe-i18n`**: процес-watcher, згенеровані файли в репозиторії та репозиторій, який останнім часом майже не рухається.
- **Paraglide**: згенеровані файли комітяться в репозиторій і перегенеровуються перед кожним push, merge-конфлікти в паралельних гілках, кожна локаль повідомлення надсилається разом із ним, а локаль визначається при кожному виклику, а не читається зі store. З листопада 2026 року проєкт належить General Translation.
- **`wuchale`**: цікава ідея з витягуванням рядків, але ще рання стадія. Лише часткові результати в бенчмарку Svelte, проблеми з реактивністю в бенчмарку React і скупа документація.
- **Intlayer**: обов'язковий плагін збірки, менша екосистема, ICU лише через адаптер і контент, задумано розкиданий по codebase, тож експорт одного JSON для перекладача потребує tooling. У динамічному режимі бенчмарк усе одно знайшов на сторінці 19.3% контенту з інших локалей.

## Як кожен варіант виглядає в коді

Той самий компонент, підсумок кошика із заголовком і множиною, написаний з кожним кандидатом. Порівняйте, де живе контент, як зберігається локаль і що знає перевірка типів.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU через `intl-messageformat`, локаль у store на рівні модуля. `$_` приймає будь-який рядок; уся типізація це union, який ви пишете вручну.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Кожне повідомлення це згенерована типізована функція, яку tree-shaking прибирає, якщо її ніколи не викликають. Папка `paraglide/` генерується у ваш репозиторій, а локаль читається при кожному виклику, а не зі store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Французька">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Типізовані аксесори, які генерує процес-watcher. Модель надійна; згенеровані файли живуть у репозиторії, а проєкт останнім часом затих.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ uk: "Ваш кошик", en: "Your cart", fr: "Votre panier" }),
    items: t({
      uk: plural({
        one: "{{count}} товар",
        few: "{{count}} товари",
        many: "{{count}} товарів",
        other: "{{count}} товару",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Усі локалі в одному файлі поруч із компонентом. `useIntlayer` повертає readable store, тож `$content` це вже знайома вам автопідписка, а локаль зберігається в context (безпечно для SSR), а не в singleton модуля.

  </Tab>
</Tabs>

Уже на `svelte-i18n`? [Compat-адаптер `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md) підміняє пакет через alias на рівні бандлера, тож `$_`, `$date`, `$number` і ваші плоскі ключі продовжують працювати, а контент віддає Intlayer.

- [Compat-адаптер `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)

## Перед тим як зробити вибір

**Перевірте активність репозиторію.**

Коміти, час відповіді на issues і те, чи виходив останній мінорний реліз цього року. Добрий дизайн без мейнтейнера це міграція, яка чекає свого часу.

**Не обирайте за завантаженнями npm.**

Найчастіше встановлюють ту бібліотеку, що вийшла першою, а не ту, що пасує до codebase на Svelte у 2027 році. Завантаження вимірюють історію, а не відповідність.

![Рейтинг i18n-бібліотек для JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Запитайте, хто платить мейнтейнеру і що він продає.**

Два кандидати для Svelte ведуть до компанії, яка продає переклад:

- Paraglide: 16 листопада 2026 року приєднався до General Translation, і його README тепер радить GT для перекладу файлів повідомлень.
- Tolgee: бібліотека є точкою входу до власної платформи Tolgee.

Мейнтейнерам потрібне фінансування, і більшість open source виживає саме завдяки спонсорству. Але воно все одно формує roadmap: компанії, яка виставляє рахунок за кожне розміщене чи оброблене слово, мало сенсу робити переклад безкоштовним усередині вашого toolchain. Intlayer не бере плату за слова. `intlayer fill` викликає модель з вашим власним ключем, а [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md) не має обмежень на місця, слова чи проєкти.

- [Self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

**Чи готова бібліотека до AI-агентів?**

Агентам досі важко з i18n: вони забувають локалі, вигадують ключі й змішують синтаксиси повідомлень. Чи постачає бібліотека [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md) або [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md), щоб агент міг переглядати, заповнювати й тестувати контент? І чи оптимізоване завантаження контенту за замовчуванням, чи комусь доводиться щокварталу переглядати простори імен і ліниві імпорти?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)

**Виявлення невикористаного контенту.**

Каталоги лише ростуть. Збірка Intlayer видаляє невикористані поля і пише їх у лог (`build.purge`). Paraglide досягає цього архітектурою, бо невикликану функцію повідомлення прибирає tree-shaking. Усі інші залишають прибирання вам.

**Досвід розробника.**

Час до першого перекладеного рядка, підтримка в редакторі ([розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md) з підказками при наведенні та переходом до визначення), [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md), який витягує захардкоджені рядки з ваших компонентів, і спосіб для не-розробників редагувати контент ([візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)) без pull request.

- [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

## Часті запитання

<FAQ>

<Question title="Чи лишається svelte-i18n правильним вибором за замовчуванням у 2027 році?">

Для Vite SPA з невеликим каталогом так. Це найкраще задокументований варіант, і сумісність з ICU важлива для багатьох команд. На SvelteKit або коли сторінок понад кілька десятків його витрати (немає типів, немає обмеження контенту за сторінками, спільний store) починають накопичуватися.

</Question>

<Question title="Яка i18n-бібліотека для Svelte безпечна для SSR у SvelteKit?">

Та, що тримає локаль окремо для кожного запиту: Paraglide визначає її при кожному виклику, Intlayer тримає її в context Svelte. `svelte-i18n` теж працює, щойно ви самі передасте локаль через `locals`, `load` і `setContext`.

</Question>

<Question title="Чи справді працює tree-shaking у Paraglide?">

Для сторінок так: у бенчмарку Paraglide майже нічого не додавав з інших сторінок. За локалями він не розбиває, тож кожна локаль повідомлення надсилається зі сторінкою. Перевірте обидва аспекти на власному стеку.

</Question>

<Question title="Чи впливає вибір бібліотеки на SEO?">

Опосередковано. Для пошукових роботів важать маршрутизація, `hreflang`, `<html lang>` і те, чи є текст у HTML, відрендереному на сервері. Дивіться [посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md).

- [Посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Додаткові матеріали

- [Бенчмарк i18n для Svelte: розмір бандла, витік і час перемикання локалі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)
- [Compat-адаптер для `svelte-i18n` без переписування коду](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)
- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)
- [Компілятор чи декларативний i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)
- [Покомпонентний чи централізований i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)
- [Як працює оптимізація бандла під час збірки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [Налаштування i18n у застосунку Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+svelte.md)
- [Застосунок SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_svelte_kit.md)

Такий самий посібник для

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_solid_i18n_library.md)
