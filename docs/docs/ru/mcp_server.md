---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "MCP-сервер Intlayer для ИИ-ассистентов"
description: "Подключите MCP-сервер Intlayer к Cursor, VS Code или Claude Desktop, чтобы ИИ-ассистент читал документацию и помогал настроить Intlayer."
keywords:
  - MCP сервер
  - Управление сервером
  - Оптимизация
  - Intlayer
  - Документация
  - Настройка
  - Возможности
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Инструменты Studio показываются только после подключения к Intlayer Studio. Добавлены инструменты администратора платформы"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Добавлены инструменты входа по сессии, ключей доступа и отправки конфигурации"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Добавлены инструменты аналитики и аутентификация по ключу доступа на удалённом сервере"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Добавлена настройка ChatGPT. Добавлена настройка Claude Desktop. Добавлен Streamable HTTP транспорт и удалённый сервер"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# MCP сервер Intlayer

**MCP сервер Intlayer (Model Context Protocol)** предоставляет помощь в IDE с поддержкой ИИ, адаптированную для экосистемы Intlayer.

## Настройка через Intlayer CLI (рекомендуется)

Intlayer предоставляет команду CLI для автоматической настройки MCP-сервера в вашем проекте.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

Эта команда:

1. Спросит, какую платформу вы используете (Cursor, VS Code, Claude Code и т. д.).
2. Спросит, какой метод транспортировки вы хотите использовать (локальный сервер (stdio) или удаленный сервер (Streamable HTTP)).
3. Обновит файл конфигурации (например, `.cursor/mcp.json`, `.vscode/mcp.json` или `.mcp.json` для Claude Code).

## Где можно использовать?

- В современных средах разработки, таких как **Cursor**, **VS Code** и любой IDE, поддерживающей протокол MCP.
- В вашем любимом AI-ассистенте, таком как **Claude Desktop**, **Gemini**, **ChatGPT** и др.

## Почему использовать MCP сервер Intlayer?

Включив MCP сервер Intlayer в вашей IDE, вы получаете:

- **Контекстно-зависимая документация**  
  MCP сервер загружает и предоставляет документацию Intlayer. Это ускоряет вашу настройку, миграции и прочее.  
  Это гарантирует, что предложения кода, параметры команд и объяснения всегда актуальны и релевантны.

- **Умная интеграция CLI**  
  Получайте доступ и запускайте команды Intlayer CLI прямо из интерфейса вашей IDE. Используя MCP сервер, вы можете позволить вашему AI-ассистенту выполнять команды, такие как `intlayer dictionaries build` для обновления словарей или `intlayer dictionaries fill` для заполнения отсутствующих переводов.

  > Полный список команд и опций смотрите в [документации Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

- **Доступ к Studio и аналитике**
  После входа ассистент может настроить ваш проект Intlayer Studio, управлять его словарями и анализировать аудиторию: трафик по локалям и страницам, показы контента, конверсии и A/B-тесты.

## Локальный сервер (stdio) против удалённого сервера (Streamable HTTP)

MCP сервер можно использовать двумя способами:

- Локальный сервер (stdio)
- Удалённый сервер (Streamable HTTP)

### Локальный сервер (stdio) (рекомендуется)

Intlayer предоставляет пакет NPM, который можно установить локально на вашем компьютере. Его можно установить в вашей любимой IDE, такой как VS Code, Cursor, а также в вашем локальном помощнике, например ChatGPT, Claude Desktop и др.

Этот сервер является рекомендуемым способом использования MCP сервера, так как он интегрирует все функции MCP сервера, включая инструменты CLI.

### Удалённый сервер (Streamable HTTP)

Intlayer размещает его по адресу https://mcp.intlayer.org с транспортом Streamable HTTP. Он публичный, бесплатный и не требует аутентификации.

В нём нет инструментов CLI, AI-автодополнения и т. п. Без учётных данных работают только инструменты документации. Передайте ключ доступа, чтобы использовать также инструменты Studio и аналитики, см. [Инструменты аналитики](#инструменты-аналитики).

> Из-за затрат на хостинг сервера доступность удалённого сервера не гарантируется. Мы ограничиваем количество одновременных подключений. Рекомендуем использовать локальный сервер (stdio) для наиболее стабильной работы.

## Setup via Intlayer VS Code extension

1. Откройте палитру команд (Ctrl+Shift+P или Cmd+Shift+P).
2. Введите `Intlayer: Setup MCP`
3. Выберите платформу, которую вы используете (например, `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` и т. д.).
4. Выберите MCP для установки (stdio, Streamable HTTP)
5. Нажмите Enter.

## Настройка вручную

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Настройка в Cursor

Следуйте [официальной документации](https://docs.cursor.com/context/mcp) для настройки MCP сервера в Cursor.

В корне вашего проекта добавьте следующий конфигурационный файл `.cursor/mcp.json`:

#### Локальный сервер (stdio) (рекомендуется)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Удалённый сервер (Streamable HTTP)

Укажите MCP-клиенту размещённый сервис:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

С `@latest` `npx` при каждом запуске берёт последнюю опубликованную версию, а не копию из кэша.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Настройка в VS Code

Следуйте [официальной документации](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) для настройки MCP сервера в VS Code.

Чтобы использовать MCP сервер Intlayer с VS Code, необходимо настроить его в настройках рабочего пространства или пользователя.

#### Локальный сервер (stdio) (рекомендуется)

Создайте файл `.vscode/mcp.json` в корне вашего проекта:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Удалённый сервер (Streamable HTTP)

Укажите MCP-клиенту размещённый сервис:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Настройка в ChatGPT

#### Удалённый сервер (Streamable HTTP)

Следуйте [официальной документации](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) для настройки MCP сервера в ChatGPT.

1. Перейдите в [панель промптов](https://platform.openai.com/prompts)
2. Нажмите `+ Create`
3. Нажмите `Tools (Create or +)`
4. Выберите `MCP Server`
5. Нажмите `Add new`
6. Заполните следующие поля:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Нажмите `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Настройка в Claude Desktop

Следуйте [официальной документации](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server), чтобы настроить MCP сервер в Claude Desktop.

Путь к файлу конфигурации:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Локальный сервер (stdio) (рекомендуется)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Удалённый сервер (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Настройка в Claude Code (CLI)

Следуйте [официальной документации](https://modelcontextprotocol.io/quickstart/user) для настройки MCP server в Claude Code.

#### Локальный сервер (stdio) (рекомендуется)

Для подключения сервера Intlayer MCP к Claude Code через stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Удаленный сервер (Streamable HTTP)

Чтобы подключить сервер Intlayer MCP к Claude Code с использованием Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Использование MCP Server через CLI

Вы также можете запустить сервер Intlayer MCP напрямую из командной строки для тестирования, отладки или интеграции с другими инструментами.

```bash
# Установить глобально
npm install -g @intlayer/mcp

# Или использовать напрямую через npx (рекомендуется)
npx @intlayer/mcp
```

## Настройка Intlayer Studio из ассистента

На локальном сервере ассистент может войти от вашего имени и подключить приложение к Intlayer Studio. Например, попросите:

> Войди в Intlayer Studio под моим аккаунтом, создай проект для этого приложения, подключи его и опубликуй конфигурацию и контент.

| Инструмент                                       | Для чего нужен                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| `intlayer-login`                                 | Вход через браузер. Сессия длится 2 часа и общая с CLI                      |
| `intlayer-session-get`                           | Показать вошедшего пользователя и выбранные организацию, проект и окружение |
| `intlayer-organization-select`                   | Работать в другой организации                                               |
| `intlayer-cms-project-create`, `-select`         | Создать или выбрать проект                                                  |
| `intlayer-cms-environment-create`, `-select`     | Создать или выбрать окружение                                               |
| `intlayer-access-key-create`, `-list`, `-delete` | Управлять ключами доступа проекта                                           |
| `intlayer-config-push`                           | Опубликовать локальную конфигурацию: локали, редактор, feature flags        |
| `intlayer-push`                                  | Опубликовать локальный контент                                              |
| `intlayer-logout`                                | Удалить сессию с вашего компьютера                                          |

`intlayer-access-key-create` записывает `INTLAYER_CLIENT_ID` и `INTLAYER_CLIENT_SECRET` в файл окружения приложения, добавляет этот файл в `.gitignore` и включает учётные данные в `intlayer.config`. Secret не показывается в разговоре. По умолчанию ключ может читать и изменять контент, конфигурацию и feature flags, но не удалять их.

Выбранные так организация, проект и окружение действуют только в рамках сессии: ваш dashboard не меняется. CLI использует ту же сессию, поэтому `intlayer push` работает с последним выбранным окружением. Передайте `--env production`, чтобы вернуться в production.

> У сессии те же права, что и у вашего аккаунта, кроме удаления проектов и организаций.

### Какие инструменты показываются

Чтобы не занимать контекст ассистента, сервер показывает только те инструменты, которые он может использовать:

- **Нет подключения к Studio**: документация, локальные инструменты CLI и `intlayer-login` на локальном сервере.
- **Есть подключение** по сессии или ключу доступа: также контент, проекты, ключи доступа, аналитика, база данных, feature flags, `intlayer-push` и `intlayer-pull`.

Список обновляется после входа или выхода. Если клиент не показывает новые инструменты, переподключите MCP-сервер.

На удалённом сервере `intlayer-login` недоступен. Передайте токен сессии в заголовке `Authorization: Bearer <session-token>` или используйте ключ доступа. Тогда `intlayer-access-key-create` вернёт secret прямо в разговоре.

## Инструменты администратора платформы

Эти инструменты предназначены для администраторов платформы, например на self-hosted инстансе. Они показываются только на локальном сервере, после входа администратора через `intlayer-login`. Ключ доступа администратора тоже подходит, если у него есть разрешение `user:admin`.

| Инструмент                            | Для чего нужен                                                                                       |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Список аккаунтов, начиная с последних регистраций                                                    |
| `intlayer-admin-user-deletion-impact` | Посмотреть сессии, рабочие пространства и проекты, которые удаляются вместе с аккаунтом              |
| `intlayer-admin-user-sessions-revoke` | Завершить сеансы аккаунта во всех браузерах и CLI                                                    |
| `intlayer-admin-user-delete`          | Безвозвратно удалить аккаунт, его сессии и рабочие пространства, которыми больше никто не пользуется |

Чтобы завершить сессии или удалить аккаунт, нужно указать email аккаунта и причину. Сервер записывает их вместе с администратором, который это запросил. Собственный аккаунт, других администраторов и аккаунты с активной подпиской так удалить нельзя.

## Инструменты аналитики

Сервер отвечает на вопросы вроде «какие локали выросли в этом месяце?», «на какие страницы приходят посетители из Франции?» или «почему на прошлой неделе упали конверсии?» по аналитике вашего проекта Intlayer Studio.

| Инструмент                               | Для чего нужен                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Список доступных измерений и метрик, срок хранения данных, локали и A/B-эксперименты                            |
| `intlayer-analytics-run-report`          | Просмотры страниц, посетители, страницы входа, показы контента и конверсии по дате, локали, странице…           |
| `intlayer-analytics-run-realtime-report` | Активность за последние 60 минут                                                                                |
| `intlayer-analytics-list-annotations`    | Датированные события, объясняющие изменение: правки контента, коммиты в репозитории, новые локали, эксперименты |
| `intlayer-analytics-page-flow`           | Пути навигации от страницы                                                                                      |

Отчёты содержат только агрегированные анонимные данные. Все даты в UTC.

### Воронки

Воронка прослеживает визиты по упорядоченным шагам, каждый из которых достигается страницей или целью `track()`.

| Инструмент                | Для чего нужен                                                         |
| ------------------------- | ---------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Список сохранённых воронок и их шагов                                  |
| `intlayer-funnel-targets` | Список страниц и целей `track()`, доступных для шага                   |
| `intlayer-funnel-report`  | Конверсия, медианное время и уходы на каждом шаге, по языкам и странам |
| `intlayer-funnel-create`  | Сохранить воронку, она появится на странице **Analytics** в dashboard  |
| `intlayer-funnel-update`  | Переименовать воронку или заменить её шаги                             |
| `intlayer-funnel-delete`  | Удалить сохранённую воронку                                            |

Для создания, изменения и удаления воронки нужно право **ANALYTICS : WRITE**.

### Аутентификация

На локальном сервере войдите через `intlayer-login`. Для постоянного доступа создайте ключ доступа в dashboard проекта (**Project settings > Access keys**) и включите право **ANALYTICS : READ**. Оставьте только те права, которые нужны ассистенту.

<Tabs>
  <Tab label="Локальный сервер (stdio)" value="local-server">

Задайте учётные данные как переменные окружения сервера:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Удалённый сервер (Streamable HTTP)" value="remote-server">

Передавайте учётные данные в заголовках:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Не вставляйте client secret в чат: он сохранится в истории разговора.

## Часто задаваемые вопросы

<FAQ>

<Question title="Нужен ли аккаунт Intlayer, чтобы использовать MCP-сервер?">

Для базовых функций нет. Без входа можно искать по документации, а локальный сервер также запускает инструменты CLI, такие как build и content test. Инструментам Studio и аналитики нужен `intlayer-login` или access key. Для перевода через `intlayer-fill` нужен доступ к ИИ: собственный API-ключ провайдера или аккаунт Intlayer.

</Question>

<Question title="Может ли ИИ-ассистент переводить приложение через MCP-сервер Intlayer?">

Да, на локальном сервере. Инструмент `intlayer-fill` переводит недостающий контент, и его можно ограничить ключом словаря, файлом, выходной локалью или изменениями git. Он пишет в файлы контента, поэтому затем проверьте diff. Попросите ассистента запустить `intlayer-content-test`, чтобы увидеть, чего ещё не хватает. См. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md).

</Question>

<Question title="Чем MCP-сервер Intlayer отличается от Agent Skills?">

MCP-сервер - это запущенный процесс, предоставляющий инструменты, которые может вызывать ассистент: поиск по документации, команды CLI и действия Studio. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) - это файлы инструкций, копируемые в проект и объясняющие, как писать код Intlayer для вашего фреймворка. Они хорошо дополняют друг друга.

</Question>

</FAQ>
