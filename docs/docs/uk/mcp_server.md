---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "MCP-сервер Intlayer для ШІ-асистентів"
description: "Підключіть MCP-сервер Intlayer до Cursor, VS Code або Claude Desktop, щоб ШІ-асистент читав документацію та допомагав налаштувати Intlayer."
keywords:
  - MCP Server
  - Управління сервером
  - Оптимізація
  - Intlayer
  - Документація
  - Налаштування
  - Функції
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Інструменти Studio показуються лише після підключення до Intlayer Studio. Додано інструменти адміністратора платформи"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Додано інструменти входу за сесією, ключів доступу та надсилання конфігурації"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Додано інструменти аналітики й автентифікацію ключем доступу на віддаленому сервері"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Додано налаштування ChatGPT. Додано налаштування Claude Desktop. Додано SSE-транспорт і віддалений сервер"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізовано історію"
author: aymericzip
---

# Документація MCP Server

Сервер **Intlayer MCP (Model Context Protocol)** надає підтримку IDE на базі AI, адаптовану для екосистеми Intlayer.

## Налаштування через Intlayer CLI (рекомендовано)

Intlayer надає команду CLI для автоматичного налаштування сервера MCP у вашому проекті.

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

Ця команда:

1. Запитає, яку платформу ви використовуєте (Cursor, VS Code, Claude Code тощо).
2. Запитає, який метод транспортування ви хочете використовувати (локальний сервер (stdio) або віддалений сервер (Streamable HTTP)).
3. Оновить файл конфігурації (наприклад, `.cursor/mcp.json`, `.vscode/mcp.json` або `.mcp.json` для Claude Code).

## Де його можна використовувати?

- У сучасних середовищах розробки, таких як **Cursor**, **VS Code**, та будь-якому IDE, яке підтримує протокол MCP.
- У вашому улюбленому AI-асистенті, наприклад **Claude Desktop**, **Gemini**, **ChatGPT** тощо.

## Чому варто використовувати сервер Intlayer MCP?

Увімкнувши сервер Intlayer MCP у вашому IDE, ви отримуєте доступ до:

- **Контекстно-залежна документація**
  MCP-сервер завантажує й надає документацію Intlayer, щоб прискорити налаштування, міграції тощо.
  Це гарантує, що підказки коду, параметри команд та пояснення завжди актуальні та релевантні.

- **Розумна інтеграція CLI**
  Отримуйте доступ і запускайте команди Intlayer CLI безпосередньо з інтерфейсу вашого IDE. Використовуючи MCP server, ви можете дозволити своєму AI-помічнику виконувати команди, такі як `intlayer dictionaries build` для оновлення словників, або `intlayer dictionaries fill` для заповнення відсутніх перекладів.

> Перегляньте повний список команд та опцій у [документації Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- **Доступ до Studio та аналітики**
  Після входу асистент може налаштувати ваш проєкт Intlayer Studio, керувати його словниками та аналізувати аудиторію: трафік за локалями й сторінками, покази контенту, конверсії та A/B-тести.

## Локальний сервер (stdio) проти Віддаленого сервера (Streamable HTTP)

MCP server можна використовувати двома способами:

- Локальний сервер (stdio)
- Віддалений сервер (Streamable HTTP)

### Локальний сервер (stdio) (рекомендовано)

Intlayer надає пакет NPM, який можна встановити локально на вашому комп’ютері. Його можна інтегрувати в улюблене IDE, як-от VS Code або Cursor, а також у вашу локальну програму асистента, таку як ChatGPT, Claude Desktop тощо.

Цей сервер є рекомендованим способом використання MCP‑сервера, оскільки він інтегрує всі можливості MCP‑сервера, включно з CLI‑інструментами.

### Віддалений сервер (Streamable HTTP)

Intlayer розміщує його за адресою https://mcp.intlayer.org з транспортом Streamable HTTP. Він публічний, безкоштовний і не потребує автентифікації.

У ньому немає інструментів CLI, AI-автодоповнення тощо. Без облікових даних працюють лише інструменти документації. Передайте ключ доступу, щоб використовувати також інструменти Studio та аналітики, див. [Інструменти аналітики](#інструменти-аналітики).

> Через витрати на хостинг доступність віддаленого сервера не може бути гарантована. Ми обмежуємо кількість одночасних підключень. Для найнадійнішої роботи ми рекомендуємо використовувати локальний сервер з транспортом stdio.

## Setup via Intlayer VS Code extension

1. Відкрийте палітру команд (Ctrl+Shift+P або Cmd+Shift+P).
2. Введіть `Intlayer: Setup MCP`
3. Виберіть платформу, яку ви використовуєте (наприклад, `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` тощо).
4. Виберіть MCP для встановлення (stdio, Streamable HTTP)
5. Натисніть Enter.

## Налаштування вручну

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Налаштування в Cursor

Дотримуйтесь [офіційної документації](https://docs.cursor.com/context/mcp), щоб налаштувати MCP-сервер у Cursor.

У корені вашого проєкту додайте наступний конфігураційний файл `.cursor/mcp.json`:

#### Локальний сервер (stdio) (рекомендовано)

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

#### Віддалений сервер (Streamable HTTP)

Вкажіть MCP-клієнту розміщений сервіс:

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

З `@latest` `npx` під час кожного запуску бере останню опубліковану версію, а не копію з кешу.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Налаштування в VS Code

Дотримуйтесь [офіційної документації](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) для налаштування MCP сервера у VS Code.

Щоб використовувати Intlayer MCP Server у VS Code, потрібно налаштувати його в налаштуваннях робочого простору або у користувацьких налаштуваннях.

#### Локальний сервер (stdio) (рекомендується)

Створіть файл `.vscode/mcp.json` у корені вашого проєкту:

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

#### Віддалений сервер (Streamable HTTP)

Вкажіть MCP-клієнту розміщений сервіс:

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

### Налаштування в ChatGPT

#### Віддалений сервер (Streamable HTTP)

Дотримуйтесь [офіційної документації](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server), щоб налаштувати MCP сервер у ChatGPT.

1. Перейдіть на [панель підказок](https://platform.openai.com/prompts)
2. Натисніть `+ Create`
3. Натисніть `Tools (Create or +)`
4. Виберіть `MCP Server`
5. Натисніть `Add new`
6. Заповніть наступні поля:
   - URL: `https://mcp.intlayer.org`
   - Мітка: `Intlayer MCP Server`
   - Назва: `intlayer-mcp-server`
   - Аутентифікація: `None`

7. Натисніть `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Налаштування в Claude Desktop

Дотримуйтесь [офіційної документації](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) щоб налаштувати MCP-сервер у Claude Desktop.

Шлях до файлу конфігурації:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Локальний сервер (stdio) (рекомендовано)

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

#### Віддалений сервер (Streamable HTTP)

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

### Налаштування в Claude Code (CLI)

Дотримуйтесь [офіційної документації](https://modelcontextprotocol.io/quickstart/user), щоб налаштувати MCP server в Claude Code.

#### Локальний сервер (stdio) (рекомендовано)

Щоб підключити Intlayer MCP сервер до Claude Code, використовуючи stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Віддалений сервер (Streamable HTTP)

Щоб підключити сервер Intlayer MCP до Claude Code за допомогою Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Використання MCP-сервера через CLI

Ви також можете запускати Intlayer MCP-сервер безпосередньо з командного рядка для тестування, налагодження або інтеграції з іншими інструментами.

```bash
# Встановити глобально
npm install -g @intlayer/mcp

# Або використовувати безпосередньо через npx (рекомендовано)
npx @intlayer/mcp
```

## Налаштування Intlayer Studio з асистента

На локальному сервері асистент може увійти від вашого імені та підключити застосунок до Intlayer Studio. Наприклад, попросіть:

> Увійди в Intlayer Studio під моїм акаунтом, створи проєкт для цього застосунку, підключи його та опублікуй конфігурацію й контент.

| Інструмент                                       | Для чого потрібен                                                             |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| `intlayer-login`                                 | Вхід через браузер. Сесія триває 2 години та спільна з CLI                    |
| `intlayer-session-get`                           | Показати користувача, що увійшов, і вибрані організацію, проєкт та середовище |
| `intlayer-organization-select`                   | Працювати в іншій організації                                                 |
| `intlayer-cms-project-create`, `-select`         | Створити або вибрати проєкт                                                   |
| `intlayer-cms-environment-create`, `-select`     | Створити або вибрати середовище                                               |
| `intlayer-access-key-create`, `-list`, `-delete` | Керувати ключами доступу проєкту                                              |
| `intlayer-config-push`                           | Опублікувати локальну конфігурацію: локалі, редактор, feature flags           |
| `intlayer-push`                                  | Опублікувати локальний контент                                                |
| `intlayer-logout`                                | Видалити сесію з вашого комп'ютера                                            |

`intlayer-access-key-create` записує `INTLAYER_CLIENT_ID` і `INTLAYER_CLIENT_SECRET` у файл середовища застосунку, додає цей файл до `.gitignore` та вмикає облікові дані в `intlayer.config`. Secret не показується в розмові. За замовчуванням ключ може читати й змінювати контент, конфігурацію та feature flags, але не видаляти їх.

Вибрані так організація, проєкт і середовище діють лише в межах сесії: ваш dashboard не змінюється. CLI використовує ту саму сесію, тому `intlayer push` працює з останнім вибраним середовищем. Передайте `--env production`, щоб повернутися в production.

> Сесія має ті самі права, що й ваш акаунт, окрім видалення проєктів та організацій.

### Які інструменти показуються

Щоб не займати контекст асистента, сервер показує лише ті інструменти, які він може використати:

- **Немає підключення до Studio**: документація, локальні інструменти CLI та `intlayer-login` на локальному сервері.
- **Є підключення** за сесією або ключем доступу: також контент, проєкти, ключі доступу, аналітика, база даних, feature flags, `intlayer-push` та `intlayer-pull`.

Список оновлюється після входу або виходу. Якщо клієнт не показує нові інструменти, перепідключіть MCP-сервер.

На віддаленому сервері `intlayer-login` недоступний. Передайте токен сесії в заголовку `Authorization: Bearer <session-token>` або скористайтеся ключем доступу. Тоді `intlayer-access-key-create` поверне secret просто в розмові.

## Інструменти адміністратора платформи

Ці інструменти призначені для адміністраторів платформи, наприклад на self-hosted інстансі. Вони показуються лише на локальному сервері, після входу адміністратора через `intlayer-login`. Ключ доступу адміністратора теж підходить, якщо має дозвіл `user:admin`.

| Інструмент                            | Для чого потрібен                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Список акаунтів, починаючи з останніх реєстрацій                                             |
| `intlayer-admin-user-deletion-impact` | Переглянути сесії, робочі простори та проєкти, які видаляються разом з акаунтом              |
| `intlayer-admin-user-sessions-revoke` | Завершити сеанси акаунта в усіх браузерах і CLI                                              |
| `intlayer-admin-user-delete`          | Остаточно видалити акаунт, його сесії та робочі простори, якими більше ніхто не користується |

Щоб завершити сесії або видалити акаунт, потрібно вказати email акаунта та причину. Сервер записує їх разом з адміністратором, який це запросив. Власний акаунт, інших адміністраторів та акаунти з активною підпискою так видалити не можна.

## Інструменти аналітики

Сервер відповідає на запитання на кшталт «які локалі зросли цього місяця?», «на які сторінки потрапляють відвідувачі з Франції?» чи «чому минулого тижня впали конверсії?» за аналітикою вашого проєкту Intlayer Studio.

| Інструмент                               | Для чого потрібен                                                                                           |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Список доступних вимірів і метрик, термін зберігання даних, локалі та A/B-експерименти                      |
| `intlayer-analytics-run-report`          | Перегляди сторінок, відвідувачі, сторінки входу, покази контенту та конверсії за датою, локаллю, сторінкою… |
| `intlayer-analytics-run-realtime-report` | Активність за останні 60 хвилин                                                                             |
| `intlayer-analytics-list-annotations`    | Датовані події, що пояснюють зміну: редагування контенту, коміти в репозиторії, нові локалі, експерименти   |
| `intlayer-analytics-page-flow`           | Шляхи навігації від сторінки                                                                                |

Звіти містять лише агреговані анонімні дані. Усі дати в UTC.

### Воронки

Воронка простежує візити за впорядкованими кроками, кожен із яких досягається сторінкою або ціллю `track()`.

| Інструмент                | Для чого потрібен                                                         |
| ------------------------- | ------------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Список збережених воронок та їхніх кроків                                 |
| `intlayer-funnel-targets` | Список сторінок і цілей `track()`, доступних для кроку                    |
| `intlayer-funnel-report`  | Конверсія, медіанний час і виходи на кожному кроці, за мовами та країнами |
| `intlayer-funnel-create`  | Зберегти воронку, вона з’явиться на сторінці **Analytics** у dashboard    |
| `intlayer-funnel-update`  | Перейменувати воронку або замінити її кроки                               |
| `intlayer-funnel-delete`  | Видалити збережену воронку                                                |

Для створення, зміни та видалення воронки потрібне право **ANALYTICS : WRITE**.

### Автентифікація

На локальному сервері увійдіть через `intlayer-login`. Для постійного доступу створіть ключ доступу в dashboard проєкту (**Project settings > Access keys**) і ввімкніть право **ANALYTICS : READ**. Залиште лише ті права, які потрібні асистенту.

<Tabs>
  <Tab label="Локальний сервер (stdio)" value="local-server">

Задайте облікові дані як змінні середовища сервера:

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
  <Tab label="Віддалений сервер (Streamable HTTP)" value="remote-server">

Передавайте облікові дані в заголовках:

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

> Не вставляйте client secret у чат: він збережеться в історії розмови.

## Поширені запитання

<FAQ>

<Question title="Чи потрібен обліковий запис Intlayer, щоб користуватися MCP-сервером?">

Для базових речей ні. Без входу можна шукати в документації, а локальний сервер також запускає інструменти CLI, як-от build і перевірку контенту. Інструменти Studio та аналітики потребують `intlayer-login` або access key. Для перекладу через `intlayer-fill` потрібен доступ до AI: власний API-ключ провайдера або обліковий запис Intlayer.

</Question>

<Question title="Чи може мій AI-асистент перекласти застосунок через MCP-сервер Intlayer?">

Так, на локальному сервері. Інструмент `intlayer-fill` перекладає відсутній контент, і його можна обмежити ключем словника, файлом, цільовою локаллю або змінами git. Він записує у ваші файли контенту, тож після цього перегляньте diff. Попросіть асистента запустити `intlayer-content-test`, щоб побачити, чого ще бракує. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md).

</Question>

<Question title="Яка різниця між MCP-сервером Intlayer та Agent Skills?">

MCP-сервер це запущений процес, який надає інструменти для вашого асистента: пошук у документації, команди CLI та дії в Studio. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md) це файли інструкцій, скопійовані у ваш проєкт, які пояснюють, як писати код Intlayer для вашого фреймворку. Разом вони добре доповнюють одне одного.

</Question>

</FAQ>
