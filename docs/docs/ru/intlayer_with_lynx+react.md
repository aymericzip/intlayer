---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Полное руководство по переводу вашего приложения"
description: "Настройка Intlayer в мобильном приложении Lynx и React: типизированный контент по компонентам, определение языка устройства и переключатель языка."
keywords:
  - интернационализация
  - документация
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Обновление использования API useIntlayer в Solid для прямого доступа к свойствам"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Добавить команду init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Переведите ваш Lynx and React mobile app с Intlayer

Смотрите [шаблон приложения](https://github.com/aymericzip/intlayer-lynx-template) на GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Как интернационализировать вашу приложение с помощью Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## Почему Intlayer лучше альтернатив?

Чем Intlayer отличается от `react-native-localize` и `i18next`:

<AccordionGroup>
<Accordion header="Полное покрытие Lynx">

**Контент на уровне компонентов**, **поддержка TypeScript** и всё необходимое, чтобы масштабировать интернационализацию (i18n) в приложениях на Lynx и React.

</Accordion>
<Accordion header="Размер бандла">

Во время сборки плагин Lynx удаляет из бандла код Intlayer, который не используется вашим контентом и конфигурацией.

</Accordion>
<Accordion header="Удобство обслуживания">

Каждая функция хранит контент в своей папке. Скопируйте или удалите папку, и переводы последуют за ней. Контент типизирован: неверный ключ виден как ошибка типа.

</Accordion>
<Accordion header="Агент ИИ">

Агент находит компонент и его текст рядом, поэтому ему нужно меньше контекста. CLI проверяет, каких переводов не хватает, а эти инструменты дают агенту документацию и команды:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Автоматизация">

`intlayer fill` переводит недостающий контент, в том числе в CI/CD, с помощью выбранной вами LLM: вы платите только своему провайдеру ИИ. Intlayer также предлагает **компилятор** для автоматического извлечения контента, а Intlayer Studio переводит в фоне:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Большие файлы JSON, подключённые к компонентам, могут замедлять загрузку и повторные рендеры. Intlayer подготавливает контент во время сборки.

</Accordion>
<Accordion header="Масштабирование с не-разработчиками">

Переводчики и копирайтеры редактируют текст в визуальном редакторе, который можно разместить у себя, или в Intlayer Studio. Контент может храниться в репозитории, удалённо или и там, и там. Они могут работать вместе с другими членами команды в реальном времени.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

![Визуальный редактор: выбранный в приложении текст и его значения на английском, французском и испанском в боковой панели](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Быстрая настройка с `intlayer init`">

Запустите команду `init` в корне вашего проекта:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Она определяет ваш фреймворк и пакетный менеджер, а затем:

- устанавливает основной пакет `intlayer`
- создаёт файл конфигурации `intlayer.config.ts`
- добавляет типы Intlayer в `tsconfig.json` и `.intlayer` в `.gitignore`
- подключает плагины Intlayer для линтера и Prettier, если в проекте используются ESLint, oxlint или Prettier

С флагом `--interactive` она также спрашивает, как локаль отображается в ваших URL и как вы объявляете контент, а затем предлагает дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаг 3 уже выполнен: проверьте созданные файлы и добавьте свои локали в `intlayer.config.ts`. `init` не устанавливает `react-intlayer` и `lynx-intlayer`, поэтому переходите к шагу 2.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите пакеты с помощью вашего пакетного менеджера:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Пакеты

- **intlayer**  
  Основной набор инструментов i18n для конфигурации, содержания словарей, генерации типов и CLI-команд.

- **react-intlayer**  
  Интеграция с React, предоставляющая провайдеры контекста и React-хуки, которые вы будете использовать в Lynx для получения и переключения локалей.

- **lynx-intlayer**  
  Интеграция с Lynx, предоставляющая плагин для интеграции Intlayer с бандлером Lynx.

</Step>
<Step number={3} title="Создайте конфигурацию Intlayer">

Создайте файл **конфигурации Intlayer** в корне проекта (или в другом удобном месте):

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Добавьте любые другие локали, которые вам нужны
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

В этой конфигурации вы можете:

- Настроить **список поддерживаемых локалей**.
- Установить **локаль по умолчанию**.
- Позже вы можете добавить более сложные опции (например, логи, пользовательские директории контента и т.д.).
- См. [документацию по конфигурации Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md) для получения дополнительной информации.

</Step>
<Step number={4} title="Добавьте плагин Intlayer в бандлер Lynx">

Чтобы использовать Intlayer с Lynx, вам нужно добавить плагин в файл `lynx.config.ts`:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... другие плагины
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Добавьте провайдер Intlayer">

Оберните корневой компонент в `IntlayerProvider` из `react-intlayer`, чтобы локаль была синхронизирована во всём приложении, и вызовите `intlayerPolyfill()`, чтобы Intlayer работал в Lynx:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="Объявите ваш контент">

Создайте файлы **объявления контента** в любом месте вашего проекта (обычно в `src/`), используя любой из форматов расширений, поддерживаемых Intlayer:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- и т.д.

Пример:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      ru: "на Lynx",
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      ru: "Нажмите на логотип и повеселитесь!",
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        ru: "Редактировать",
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        ru: "чтобы увидеть обновления!",
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "ru": "на Lynx",
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "ru": "Нажмите на логотип и повеселитесь!",
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "ru": "Редактировать",
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "ru": "чтобы увидеть обновления!",
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> Для получения подробной информации о декларациях контента, см. [документацию по контенту Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

- [документацию по контенту Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

</Step>
<Step number={7} title="Используйте Intlayer в ваших компонентах">

Используйте хук `useIntlayer` в дочерних компонентах для получения локализованного контента.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");
  const onTap = useCallback(() => {
    "background only";
    // только фон
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` отображает контент как есть. Свойствам, которые принимают только строку, например `accessibility-label`, нужен `.value`: `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Измените локаль приложения">

Для переключения локалей из ваших компонентов вы можете использовать метод `setLocale` из хука `useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Это вызывает повторный рендер всех компонентов, использующих контент Intlayer, теперь с переводами для новой локали.

> См. [документацию по `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md) для получения дополнительной информации.

- [документацию по `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## Настройка TypeScript (если вы используете TypeScript)

Intlayer генерирует определения типов в скрытой папке (по умолчанию `.intlayer`) для улучшения автозаполнения и обнаружения ошибок перевода:

```json5 fileName="tsconfig.json"
{
  // ... ваш существующий TS конфиг
  "include": [
    "src", // ваш исходный код
    ".intlayer/types/**/*.ts", // <-- убедитесь, что автоматически сгенерированные типы включены
    // ... все остальное, что вы уже включили
  ],
}
```

Это позволяет использовать такие функции, как:

- **Автозаполнение** для ключей вашего словаря.
- **Проверка типов**, которая предупреждает, если вы обращаетесь к несуществующему ключу или несовместимому типу.

![Ошибка TypeScript в home.content.ts: отсутствует перевод en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Конфигурация Git

Папку `.intlayer` генерирует Intlayer, поэтому не добавляйте её в Git. Внесите её в `.gitignore`:

```bash
#  Игнорировать файлы, сгенерированные Intlayer
.intlayer
```

### Расширение VS Code

Установите расширение Intlayer для VS Code:

- [Установить из Marketplace VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Это расширение предоставляет:

- **Автодополнение** для ключей перевода.
- **Обнаружение ошибок в реальном времени** для отсутствующих переводов.
- **Встроенный предпросмотр** переведенного контента.
- **Быстрые действия** для легкого создания и обновления переводов.

![F12 на useIntlayer в Home.tsx открывает файл контента home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Для получения более подробной информации о том, как использовать расширение, обратитесь к [документации Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md).

- [документации Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли использовать хуки react-intlayer в приложении ReactLynx?">

Да. Установите `intlayer`, `react-intlayer` и `lynx-intlayer`, добавьте `pluginIntlayerLynx()` в `lynx.config.ts` и оберните корневой компонент в `IntlayerProvider`. После этого компоненты вызывают `useIntlayer` и `useLocale`, как в веб-приложении на React. Выводите значения внутри элементов `<text>` и используйте `.value` для пропов, принимающих только строку, например `accessibility-label`.

</Question>

<Question title="Зачем нужен intlayerPolyfill() в приложении Lynx?">

В runtime Lynx могут отсутствовать API, которых Intlayer и его зависимости ждут от браузера. `intlayerPolyfill()` из `lynx-intlayer` добавляет `structuredClone`, если его нет, и пустые реализации `window.addEventListener`, `removeEventListener` и `postMessage`, когда `window` существует без них. Вызовите его один раз во входном файле до `root.render()`.

</Question>

<Question title="Как задать язык по умолчанию в приложении Lynx?">

Задайте `internationalization.defaultLocale` в `intlayer.config.ts`. Чтобы выбрать язык при запуске, например по значению, которое нативный хост передаёт приложению, передайте его в provider:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Затем пользователи могут менять язык через `setLocale` из `useLocale`.

</Question>

</FAQ>

## Узнайте больше

- [визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
