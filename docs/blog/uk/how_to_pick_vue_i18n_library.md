---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Найкраща бібліотека Vue i18n і Nuxt i18n у 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide та Intlayer для Vue 3 і Nuxt: розмір бандла, типи ключів і SSR на даних бенчмарку."
keywords:
  - найкраща i18n-бібліотека для vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - інтернаціоналізація vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - порівняння i18n-бібліотек для vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Найкраща бібліотека Vue i18n і Nuxt i18n: як обрати у 2027 році

«Vue i18n» це водночас загальний термін і назва бібліотеки, яку встановлюють майже всі. `vue-i18n` це добрий варіант за замовчуванням, але не єдиний, а питання, які мали б визначати вибір (SSR чи ні, скільки сторінок, хто пише переклади), рідко ставлять до `npm install`.

Цей посібник охоплює Vite + Vue 3 і Nuxt. Цифри взято з [бенчмарку Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md), запущеного 5 грудня 2026 року: той самий застосунок Vite + Vue на 10 сторінок, зібраний з кожною бібліотекою.

- [Бенчмарк Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md)

## Коротка відповідь

Ці варіанти за замовчуванням підходять більшості проєктів на Vue і Nuxt.

- **Застосунок Vite + Vue 3 з кількома локалями**: `vue-i18n` у режимі Composition API з `@intlify/unplugin-vue-i18n` для runtime-only збірки. У нього найбільша екосистема, а лінивого завантаження кожної локалі через `import()` на такому масштабі достатньо.
- **Застосунок на Nuxt, якому потрібні локалізовані маршрути, `hreflang` і SEO-теги**: `@nuxtjs/i18n`. Він обгортає `vue-i18n` і бере на себе маршрутизацію, визначення мови та head-теги без коду.
- **Ваші переклади надходять в ICU від TMS або агенції**: Tolgee читає ICU нативно. `vue-i18n` використовує власний синтаксис множини і для ICU потребує кастомного компілятора повідомлень.
- **Вам потрібні типізовані ключі без підтримки схеми**: Paraglide або Intlayer. Обидва генерують типи з контенту.
- **Ваш контент виходить за межі UI-міток (markdown, посилання всередині речень) або його перекладає ШІ**: Intlayer. Його вузли контенту приймають markdown і HTML, а `intlayer fill` перекладає відсутні локалі з вашим власним API-ключем.

## Зміст

<TOC/>

## Шість запитань перед порівнянням бібліотек

1. **Vite + Vue 3 SPA чи Nuxt?** У SPA вартість каталогу це проблема JS-бандла. У Nuxt це ще й проблема HTML payload, бо повідомлення серіалізуються в SSR-стан і гідратуються. Саме тому більшість скарг «vue-i18n повільний» надходить від застосунків на Nuxt.
2. **Хто пише переклади?** Розробники, TMS, агенція, що постачає ICU-рядки, або AI-пайплайн. `vue-i18n` використовує власний синтаксис множини з розділенням через pipe, а не ICU. Це важливо, якщо рядки надходять ззовні.
3. **Скільки локалей і сторінок?** Дві локалі й п'ять сторінок можуть надсилати все. Десять локалей і сорок маршрутів не можуть, і стратегія завантаження стає головною статтею витрат.
4. **Чи потрібні типи для ключів?** `t("cart.totl")` у `vue-i18n` компілюється, якщо ви не передасте generic зі схемою повідомлень, а ця схема конфліктує з каталогами, що завантажуються ліниво.
5. **Що містить контент?** Лише UI-мітки чи markdown, посилання всередині речень і блоки для окремих локалей. Саме на rich content `t()`, що повертає рядок, стає незручним.
6. **Чи є CSP обмеженням?** Стандартна збірка `vue-i18n` компілює повідомлення в браузері через `new Function`. Runtime-only збіркам потрібен `@intlify/unplugin-vue-i18n`, щоб попередньо компілювати повідомлення під час збірки.

Запишіть відповіді. Усе, що нижче, посилається на них.

## Загальна картина

В екосистемі Vue менше i18n-бібліотек, ніж у React, і вони походять з різних архітектурних хвиль.

![Історія i18n-бібліотек у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime-словники (2015–2019): vue-i18n, @nuxt/i18n">

`vue-i18n` з'явився у 2015 році й відтоді лишається вибором за замовчуванням. `@nuxt/i18n` обгортає його маршрутизацією локалей, SEO-тегами та лінивим завантаженням для кожної локалі. Повідомлення компілюються в render-функції: під час збірки, якщо ви додали unplugin, інакше в браузері.

</Accordion>
<Accordion header="Альтернативні формати (2020): fluent-vue">

Файли Mozilla Fluent `.ftl` принесли зручніший синтаксис повідомлень з варіантами, що враховують граматику. Типів ключів немає, а плагін Vite завантажує всі локалі на кожну сторінку.

</Accordion>
<Accordion header="Компілятор і колокований контент (2024–2026): Paraglide, Intlayer">

Paraglide генерує одну функцію на повідомлення і дає бандлеру прибрати решту через tree-shaking. Intlayer оголошує контент для кожного компонента у файлах `.content.ts` і генерує з нього типи.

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

`vue-i18n` підтримує динамічну вісь: `setLocaleMessage` після `import()` означає, що ви більше не надсилаєте дев'ять локалей, які ніхто не читає. Чого він не дає, так це осі сторінок. Каталог локалі це один об'єкт, і його завантаження тягне тексти всіх сторінок. У SPA цього ніхто не помічає. У Nuxt з `@nuxtjs/i18n` і понад десятьма сторінками кожен маршрут несе рядки всіх інших маршрутів, ще й двічі: у JS-chunk і в SSR payload.

[Бенчмарк Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md) вимірює це як «витік з інших маршрутів» і «витік з інших локалей». Якщо на запитання 3 ви відповіли «багато сторінок», цей розділ важить більше, ніж будь-які уподобання щодо API. Стаття [покомпонентний чи централізований i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md) розглядає той самий компроміс з боку підтримки.

- [Бенчмарк Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md)
- [Покомпонентний чи централізований i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)

## Кандидати

![Екосистема i18n-бібліотек для Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Бібліотека     | Модель контенту                                           | Типи ключів                             | Формат повідомлень                        | Розмір бібліотеки (gzip) |
| :------------- | :-------------------------------------------------------- | :-------------------------------------- | :---------------------------------------- | :----------------------- |
| Paraglide      | Згенеровані функції повідомлень                           | Генеруються                             | Власний                                   | 59.2 KB                  |
| `fluent-vue`   | Файли `.ftl` (Mozilla Fluent)                             | Ні                                      | Fluent                                    | 29.5 KB                  |
| `vue-i18n`     | Центральні каталоги на локаль, опційні SFC-блоки `<i18n>` | Опційно (generic зі схемою)             | Власний (множина через pipe)              | 27.3 KB                  |
| `@nuxtjs/i18n` | Як у `vue-i18n`, плюс маршрутизація і SEO-теги            | Як у `vue-i18n`                         | Як у `vue-i18n`                           | `vue-i18n` плюс модуль   |
| `@tolgee/vue`  | Централізований, редагування в контексті                  | Ні                                      | ICU                                       | 13.7 KB                  |
| `vue-intlayer` | `.content.ts` на компонент                                | Генеруються, увімкнені за замовчуванням | Intlayer (+ ICU, vue-i18n через `format`) | 5.3 KB                   |

Розмір бібліотеки це плагін плюс composable у порожньому компоненті після бандлінгу й мініфікації. Цифру Paraglide читайте обережно: його код генерується у ваш репозиторій, тож межа між бібліотекою і контентом проходить не там, де в інших.

Версії: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` у бенчмарку немає.

### Що насправді надсилає сторінка

Розмір бібліотеки сам по собі мало що каже. Користувачі завантажують бібліотеку плюс контент сторінки. У тому самому прогоні застосунок без i18n завантажує 43.4 KB JavaScript на сторінку (gzip).

- **`vue-i18n`**: 65.3 KB на сторінку з просторами імен для кожного маршруту і динамічним завантаженням, і 0% контенту з інших сторінок чи інших локалей. Без просторів імен 90% перекладеного контенту в бандлі сторінки належить іншим сторінкам.
- **`@tolgee/vue`**: 60.8 KB з динамічним завантаженням. Інші локалі падають до 0%, інші сторінки лишаються на 90%.
- **`fluent-vue`**: 174.0 KB зі стандартним налаштуванням, кожна локаль і кожна сторінка в кожному бандлі, найважча сторінка в прогоні.
- **Intlayer**: його динамічна збірка показала той самий результат, що й статична, 141.4 KB з усіма сторінками й локалями в бандлі, в усіх чотирьох релізах, протестованих з вересня. Бенчмарк поки не підтвердив розбиття за маршрутами на Vue, тож виміряйте це на власному застосунку.
- **Paraglide**: прогін неповний, посторінкової цифри немає.

Кілька застосунків на Vue відпрацювали лише частково, і [сирі результати](https://github.com/intlayer-org/benchmark-i18n/tree/main) позначають це для кожної метрики.

- [Сирі результати](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Активність комітів

Коміти показують, скільки роботи вкладається в кожен проєкт. Монорепозиторії рахують усі пакети, які публікують, тож сприймайте це число як сигнал активності, а не якості.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Завантаження npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Кількість завантажень винагороджує найстаріші рішення, а не найкращі. Бібліотеку, випущену роки тому, досі встановлює кожен проєкт, що обрав її тоді, кожен запуск CI і кожен пакет, який від неї залежить. Ця цифра вимірює радше інерцію, ніж свіжий вибір. ШІ-асистенти це посилюють: вони пропонують `vue-i18n` за замовчуванням, бо ним заповнений код, на якому їх навчали.

## Зіставте відповіді з бібліотекою

<AccordionGroup>
<Accordion header="Vite SPA, невелика команда, кілька локалей">

`vue-i18n` у режимі Composition (`legacy: false`) з `@intlify/unplugin-vue-i18n` для runtime-only збірки та локалями, що ліниво завантажуються через `import()`. SFC-блоки `<i18n>` розміщують повідомлення поруч із компонентом, але tooling для витягування та TMS навколо них бідніший, ніж для JSON-каталогів, тож заздалегідь вирішіть, що з цього використовуватиме команда.

</Accordion>
<Accordion header="Переклади надходять від TMS або агенції в ICU">

Синтаксис множини `vue-i18n` (`"no item | one item | {count} items"`) не є ICU і не переноситься. Експорт з TMS його не створить, а перекладачів треба про нього попередити. `vue-i18n` може читати ICU через кастомний компілятор повідомлень, Tolgee читає його нативно, а Intlayer читає ICU або рядки `vue-i18n` через опцію `format`. Домовтеся про формат ще до появи першого каталогу.

</Accordion>
<Accordion header="Великий застосунок, багато маршрутів, бюджет на бандл або SSR payload">

Плануйте обмежений контент і динамічне завантаження з першого дня. `vue-i18n` досяг 0% витоку в бенчмарку, але лише з просторами імен для кожного маршруту, які ви налаштовуєте вручну, і ніщо їх не вимагає: спільний компонент, що імпортує глобальний простір імен, тихо скасовує розбиття. Intlayer оголошує контент для кожного компонента, щоб маршрут імпортував лише ті словники, які використовує, хоча бенчмарк Vue цього ще не підтвердив. Paraglide покладається на tree-shaking згенерованих функцій і не має завантаження за локаллю.

</Accordion>
<Accordion header="Типобезпека обов'язкова">

`vue-i18n` можна типізувати, передавши generic зі схемою в `createI18n`. Це працює, але ламається, щойно каталоги починають завантажуватися ліниво, бо схема описує повідомлення, яких ще може не бути. Якщо ви не хочете це підтримувати, оберіть бібліотеку, чиї типи генеруються з контенту: Paraglide або Intlayer. Стаття про [виявлення відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md) порівнює, що кожна бібліотека ловить під час збірки.

- [Виявлення відсутніх перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/detecting_missing_translations.md)

</Accordion>
<Accordion header="Контент не обмежується UI-мітками">

Markdown-сторінки, речення з `<RouterLink>` посередині, компоненти для окремих локалей. У `vue-i18n` є `<i18n-t>` для інтерполяції компонентів, і він працює, хоч і багатослівно. Вузли контенту Intlayer напряму приймають markdown, HTML і вкладені об'єкти, що краще пасує застосункам з великим обсягом контенту.

</Accordion>
<Accordion header="Переклади створюватиме ШІ">

Тоді в централізованого JSON не лишається споживача, який би його виправдовував. Колокований контент плюс CLI, що заповнює відсутні локалі, це коротший шлях. Команда `fill` в Intlayer працює з вашим власним API-ключем (OpenAI, Anthropic, Mistral, Gemini) і повторно перекладає лише те, що змінилося.

</Accordion>
</AccordionGroup>

## Nuxt i18n: що додає @nuxtjs/i18n

`@nuxtjs/i18n` це `vue-i18n` плюс усе, що потрібно навколо нього сайту на Nuxt:

- Локалізовані маршрути: стратегія маршрутизації (`prefix`, `prefix_except_default`, `prefix_and_default` або `no_prefix`) і хелпери, як-от `useLocalePath`, `useSwitchLocalePath` і `<NuxtLinkLocale>`.
- Визначення мови з браузера зі збереженням у cookie.
- SEO-теги: `useLocaleHead` виводить посилання `hreflang`, `og:locale` і `<html lang>`.
- Файли локалей завантажуються для кожної локалі окремо, а не всі на старті.

Уже лише це виправдовує модуль для контентного сайту з кількома сторінками. Він має те саме обмеження, що й `vue-i18n`: каталог охоплює всю локаль, тож коли сторінок більше десятка, SSR payload несе тексти кожного маршруту. Щоб це розбити, доведеться вручну налаштовувати повідомлення для кожного маршруту або переходити на обмежений контент.

Щоб зберегти API `@nuxtjs/i18n`, поки контент віддає Intlayer, [compat-адаптер `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md) відтворює його composables для маршрутизації. [Посібник із Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md) описує налаштування з нуля.

- [Compat-адаптер `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md)
- [Посібник із Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)

## Де кожна бібліотека недотягує

- **`vue-i18n`**: важкий runtime, власний формат множини, типи опційні й крихкі з лінивим завантаженням, за замовчуванням немає обмеження контенту за маршрутами, мертві ключі тихо накопичуються. Якщо залишити `legacy: true` у застосунку на Vue 3, зберігається шар сумісності з Vue 2 і втрачається типізація `useI18n()`.
- **`fluent-vue`**: приємний синтаксис повідомлень, немає типів ключів, а стандартне налаштування Vite бандлить кожну мову в кожну сторінку.
- **`@tolgee/vue`**: немає типів ключів, а редагування в контексті це головна причина його обрати.
- **Paraglide**: згенеровані файли комітяться в репозиторій, перегенерація перед кожним push, а локаль визначається при кожному виклику повідомлення, а не читається з реактивного store. У листопаді 2026 року проєкт приєднався до General Translation.
- **Intlayer**: обов'язковий плагін збірки, менша екосистема, нативний синтаксис не ICU (ICU йде через опцію `format` або compat-адаптери), розбиття за маршрутами ще не підтверджене бенчмарком Vue, а контент задумано розкиданий по codebase, тож експорт одного JSON для перекладача потребує tooling.

## Як кожен варіант виглядає в коді

Той самий компонент, підсумок кошика із заголовком і множиною, написаний з кожним кандидатом. Цікавий тут не шаблон, а те, де живе контент і що про нього знає `vue-tsc`.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Іспанська">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Множина через pipe це власний формат vue-i18n, а не ICU, а `{count}` це іменована інтерполяція. Шаблони також можуть викликати глобальний `$t`. `t` приймає будь-який рядок, якщо ви не передасте generic зі схемою повідомлень у `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Англійська">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Французька">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Іспанська">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Синтаксис Fluent добре справляється з множиною і граматичними варіантами. Ідентифікатори повідомлень це нетипізовані рядки, а плагін Vite бандлить кожну локаль у кожну сторінку.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Кожне повідомлення це згенерована типізована функція, тож відсутній ключ дає помилку імпорту. Папка `paraglide/` генерується у ваш репозиторій і перегенеровується при кожній зміні.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      uk: "Ваш кошик",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      uk: plural({
        one: "{{count}} товар",
        few: "{{count}} товари",
        many: "{{count}} товарів",
        other: "{{count}} товару",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Усі локалі в одному файлі поруч із компонентом. Типи генеруються під час збірки, тож `title` автодоповнюється, а помилка в назві валить `vue-tsc`. `<title />` рендерить вузол, на який може націлитися візуальний редактор; `{{ items(props.count) }}` дає звичайний рядок.

  </Tab>
</Tabs>

Уже на `vue-i18n`? [Compat-адаптер `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/vue-i18n.md) підміняє пакет через alias на рівні бандлера, тож `useI18n()`, `$t`, множина через pipe і `v-t` продовжують працювати, а контент віддає Intlayer. [Посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_vue-i18n_to_intlayer.md) описує, як потім відмовитися від адаптера, а є ще й [окремий посібник для Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Compat-адаптер `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/vue-i18n.md)
- [Посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_vue-i18n_to_intlayer.md)
- [Посібник з міграції для Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_nuxtjs_i18n_to_intlayer.md)

## Перед тим як зробити вибір

Таблиця можливостей показує, що бібліотека робить сьогодні. Ці пункти показують, як із нею житиметься.

**Перевірте активність репозиторію.**

Коміти, час відповіді на issues і те, чи виходив останній мінорний реліз цього року. Добрий дизайн без мейнтейнера це міграція, яка чекає свого часу.

![Рейтинг i18n-бібліотек для JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Запитайте, хто платить мейнтейнеру і що він продає.**

Кілька i18n-бібліотек для Vue пов'язані з компанією, яка продає керування перекладами:

- `vue-i18n`: Crowdin спонсорує його мейнтейнера на GitHub.
- `@tolgee/vue`: бібліотека є точкою входу до власної платформи Tolgee.
- Paraglide: 16 листопада 2026 року приєднався до General Translation, і його README тепер радить GT для перекладу файлів повідомлень.

Мейнтейнерам потрібне фінансування, і більшість open source виживає саме завдяки спонсорству. Але воно все одно формує roadmap: компанії, яка виставляє рахунок за кожне розміщене чи оброблене слово, мало сенсу робити переклад безкоштовним усередині вашого toolchain. Intlayer не бере плату за слова. `intlayer fill` викликає модель з вашим власним ключем, а [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md) не має обмежень на місця, слова чи проєкти.

- [Self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

**Чи готова бібліотека до AI-агентів?**

Агентам досі важко з i18n: вони забувають локалі, вигадують ключі й змішують синтаксиси повідомлень. Чи постачає бібліотека [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md) або [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md), щоб агент міг переглядати, заповнювати й тестувати контент? І чи оптимізоване завантаження контенту за замовчуванням, чи комусь доводиться щокварталу переглядати простори імен і ліниві імпорти?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)

**Виявлення невикористаного контенту.**

Каталоги лише ростуть. Збірка Intlayer видаляє невикористані поля і пише їх у лог (`build.purge`). Paraglide досягає цього архітектурою, бо невикликану функцію повідомлення прибирає tree-shaking. Усі інші залишають прибирання вам.

**Досвід розробника.**

Шукайте [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md) або [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md), яке показує переклади при наведенні, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для заповнення й тестування контенту, [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md), який витягує захардкоджені рядки, і спосіб для не-розробників редагувати контент ([візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) або [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)) без pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Часті запитання

<FAQ>

<Question title="Чи лишається vue-i18n правильним вибором за замовчуванням у 2027 році?">

Для більшості застосунків на Vue так. Екосистема найбільша, документація докладна, а витрати передбачувані: важкий runtime, власний формат множини й обмеження контенту за маршрутами, яке вам доведеться будувати й захищати самостійно.

</Question>

<Question title="Яка версія vue-i18n працює з Vue 3?">

Версія 9 і новіші орієнтовані на Vue 3, версія 8 призначена для Vue 2. На Vue 3 використовуйте Composition API (`legacy: false`) і `useI18n()` у `<script setup>`.

</Question>

<Question title="Використовувати @nuxtjs/i18n чи налаштувати vue-i18n у Nuxt вручну?">

Використовуйте модуль, хіба що ваша маршрутизація нестандартна або сторінок у застосунку мало. Ручне налаштування означає самому відтворити локалізовані маршрути, middleware, `hreflang` і sitemap, а це складніше, ніж здається.

</Question>

<Question title="Чи потрібна мені бібліотека на основі компілятора?">

Лише якщо розмір бандла, SSR payload, згенеровані типи чи перевірка відсутніх ключів під час збірки це реальні вимоги. Стаття [компілятор чи декларативний i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md) пояснює, що дають компілятори і де вони можуть помилитися.

- [Компілятор чи декларативний i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Чи впливає вибір бібліотеки на SEO?">

Опосередковано. Для пошукових роботів важать маршрутизація, `hreflang`, `<html lang>` і те, чи є текст у HTML, відрендереному на сервері. Дивіться [посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md).

- [Посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Додаткові матеріали

- [Бенчмарк i18n для Vue: розмір бандла, витік і час перемикання локалі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md)
- [vue-i18n vs Intlayer, можливість за можливістю](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/vue-i18n_vs_intlayer.md)
- [Чи застарів vue-i18n?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/is_vue-i18n_outdated.md)
- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)
- [Компілятор чи декларативний i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/compiler_vs_declarative_i18n.md)
- [Покомпонентний чи централізований i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)
- [Налаштування i18n у застосунку Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+vue.md)
- [Застосунок Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)

Такий самий посібник для

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/how_to_pick_solid_i18n_library.md)
