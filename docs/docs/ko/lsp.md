---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "IDE를 위한 Intlayer 언어 서버 (LSP)"
description: Intlayer 언어 서버가 정의로 이동, 참조 찾기, 호버 미리보기, 키 자동 완성, 진단 기능을 IDE와 AI 에이전트에 제공하는 방법을 알아보세요.
keywords:
  - LSP
  - 언어 서버
  - Go to Definition
  - 자동 완성
  - 진단
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Zed 설정 수정, 값 미리보기 및 Vue, Svelte, Astro 지원 추가"
  - version: 9.1.3
    date: 2026-08-10
    changes: "참조 찾기, 호버, 자동 완성, 진단 추가"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Intlayer LSP 서버

**Intlayer 언어 서버**는 `useIntlayer("home")` 같은 호출과 이를 선언하는 `.content.ts` 파일을 양방향으로 연결합니다. [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/)을 구현하므로 IDE와 AI 에이전트에서 사용할 수 있습니다.

## 기능

| 기능                     | 단축키              | 설명                                                                            |
| ------------------------ | ------------------- | ------------------------------------------------------------------------------- |
| **정의로 이동**          | `F12` / `Cmd+클릭`  | 사전 키 또는 필드 사용처에서 콘텐츠 파일의 선언으로 이동합니다                  |
| **모든 참조 찾기**       | `Shift+F12`         | 콘텐츠 파일에서 해당 키나 필드를 사용하는 모든 호출 지점을 나열합니다           |
| **호버**                 | 커서 올리기         | 파일을 벗어나지 않고 사전의 필드나 필드의 번역 값을 미리 봅니다                 |
| **자동 완성**            | `"` `'` `` ` `` `.` | 게터 안에서 선언된 사전 키를, `.` 뒤나 구조 분해에서는 콘텐츠 필드를 제안합니다 |
| **진단**                 | 자동                | 어떤 콘텐츠 파일에도 선언되지 않은 키를 경고합니다                              |
| **값 미리보기**          | 자동                | 각 필드의 기본 로케일 값을 줄 끝에 표시합니다                                   |
| **사용되지 않는 콘텐츠** | 자동                | 어떤 컴포넌트도 읽지 않는 사전과 필드를 흐리게 표시합니다                       |

- **병합된 사전**: 여러 콘텐츠 파일에 나뉜 키는 파일마다 하나씩 결과를 반환합니다.
- **모노레포 지원**: 서버는 각 파일에서 _가장 가까운_ `intlayer.config.*`를 해석하므로, 한 워크스페이스의 여러 프로젝트가 각자의 사전을 갖습니다.
- **양방향**: 콘텐츠 파일에서는 정의로 이동이 해당 키나 필드를 사용하는 컴포넌트를 나열합니다.
- **Vue, Svelte, Astro**: 싱글 파일 컴포넌트는 script 블록을 통해 분석됩니다.

### 지원되는 호출

키는 위치 기반 문자열 인자 또는 옵션 객체(`{ namespace }`, `{ id }`)에서 읽습니다.

| 라이브러리                  | 호출                                                     |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

지원 패키지: 모든 `*-intlayer` 패키지(`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`)와 기존 i18n 문법을 유지해 주는 compat 어댑터 패키지.

> 서버는 빌드 결과물에서 사전을 읽습니다. `npx intlayer build`를 실행하거나 개발 서버를 계속 켜 두세요.

## 설치

서버는 `@intlayer/lsp`에 포함된 `intlayer-lsp` 바이너리로 배포됩니다.

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Claude Code 플러그인이나 아래에서 바이너리를 직접 호출하는 설정처럼 에디터가 `PATH`의 `intlayer-lsp`를 필요로 한다면 전역으로 설치하세요(`npm install -g @intlayer/lsp`).

## 설정

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

[Intlayer VS Code 확장](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)을 설치하세요. 언어 서버는 v8.12.0부터 포함되어 있으며 자동으로 시작됩니다. **설정이 필요 없습니다**.

확장의 다른 기능:

- [VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/)와 [Windsurf](https://windsurf.com/)는 VS Code 포크입니다. [Intlayer VS Code 확장](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)을 한 번 설치하면 서버가 자동으로 활성화됩니다. **설정이 필요 없습니다**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

Intlayer 저장소에서 호스팅되는 **Claude Code 플러그인**은 `grep`에 의존하는 대신 사전 키를 심볼로 해석합니다.

바이너리를 `PATH`에 두고, 마켓플레이스를 등록한 뒤 플러그인을 설치하세요.

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install`은 플러그인 활성화도 함께 수행합니다. **Claude Code를 재시작하세요**: 언어 서버는 시작 시 로드되므로 그전까지는 플러그인이 적용되지 않습니다.

이후 Claude Code는 `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro`, `.svelte` 파일에서 서버를 시작하고, 코드를 탐색할 때 `goToDefinition`, `findReferences`, `hover`를 사용합니다.

정의로 이동이 여전히 동작하지 않는다면, 사용 중인 Claude Code 버전이 LSP 도구를 플래그 뒤에 두고 있을 수 있습니다.

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed는 Zed 자체나 확장 프로그램이 등록한 언어 서버만 실행합니다. 따라서 `@intlayer/lsp`에는 **Intlayer** 확장 프로그램이 필요합니다. 설정에 `lsp.intlayer-lsp.binary` 항목(예: `npx --yes @intlayer/lsp`)만 추가해서는 아무것도 실행되지 않습니다.

Zed의 Extensions 페이지에서 **Intlayer**를 설치하세요. 그곳에 게시되기 전까지는 `zed: install dev extension`으로 [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension)을 설치하세요. dev 설치는 확장 프로그램을 컴파일하므로 [rustup](https://rustup.rs)으로 설치한 Rust와 `wasm32-wasip2` 타깃이 필요합니다(`rustup target add wasm32-wasip2`).

확장 프로그램은 npm에서 `@intlayer/lsp`를 설치하고 최신 상태로 유지하며, Zed 자체 Node.js 바이너리로 Zed의 다른 언어 서버와 함께 실행합니다. 별도 설정은 필요 없습니다. 코드에서 필드 값을 보려면 인레이 힌트를 켜세요.

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints`와 `show_parameter_hints`는 모든 언어 서버에 적용됩니다. `false`로 설정하면 TypeScript의 타입 및 매개변수 힌트는 숨겨지고 Intlayer 값은 유지됩니다.

확장 프로그램은 Intlayer [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)도 등록하므로 Zed의 에이전트가 Intlayer 문서를 읽고 CLI를 실행할 수 있습니다. Agent Panel 설정에서 켜세요.

로컬 checkout 같은 다른 빌드의 서버를 실행하려면 `lsp.intlayer-lsp.binary`를 설정하세요. 그러면 확장 프로그램은 npm 패키지 대신 해당 명령을 실행합니다. `arguments`의 기본값은 `["--stdio"]`입니다.

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

[nvim-lspconfig](https://github.com/neovim/nvim-lspconfig)로 사용자 정의 서버 구성을 등록하세요.

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- 전역 설치가 필요 없도록 npx로 서버를 실행
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Neovim을 재시작하면 사전 키 위에서 `gd`는 정의로 이동을, `gr`은 참조 찾기를 실행합니다.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="기타 에디터" value="other">

LSP를 지원하는 모든 에디터에서 `@intlayer/lsp`를 실행할 수 있습니다. 다음을 지정하세요.

- **실행 파일**: `npx @intlayer/lsp` 또는 `intlayer-lsp` 바이너리
- **전송 방식**: stdio(표준)
- **기능**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider`(트리거 문자 `"` `'` `` ` `` `.`), 푸시 진단, `textDocumentSync: Incremental`
- **루트 패턴**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

정확한 설정 형식은 사용 중인 에디터의 LSP 문서를 확인하세요.

  </Tab>
</Tabs>

## 터미널 AI 에이전트에 대한 참고

**Claude Code**는 실제 LSP 클라이언트로 동작합니다. 위 탭을 참고하세요.

**OpenAI Codex**를 비롯한 대부분의 터미널 도구는 LSP 클라이언트가 아니며 파일을 직접 읽고 씁니다. 서버만 단독으로 실행해도 도움이 되지 않습니다. 에이전트가 색인을 조회할 수 있는 보조 에디터(Cursor Composer, Windsurf Cascade, Copilot Chat)에서 서버가 활성화되어 있을 때 가치가 생깁니다.

## 동작 방식

서버는 각 파일에서 가장 가까운 `intlayer.config.*`를 불러와 컴파일된 사전을 찾습니다. 설정, 사전, 소스 파일 목록은 짧은 TTL로 캐시되며, 감시 중인 파일(콘텐츠, 설정, 빌드된 사전)이 변경되면 무효화됩니다.

요청이 오면 서버는 ([oxc](https://oxc.rs/)로) 문서를 파싱하고 커서 위치를 살펴봅니다.

1. **키 문자열 위**(`useIntlayer("home")`) → 해당 키를 선언한 모든 콘텐츠 파일을 `key:` 줄에 위치시켜 반환합니다.
2. **필드 사용처 위**(`content.title`, 구조 분해된 속성, `t('path.to.field')`, `<Trans>` 등) → 변수를 사전까지 거슬러 해석하고 콘텐츠 파일 내의 해당 필드를 반환합니다.
3. **콘텐츠 파일에서** → 역방향 조회를 수행하여 해당 키나 필드의 호출 지점을 프로젝트 소스에서 찾습니다.

## 문제 해결

| 증상                                        | 가능한 원인                        | 해결                                                                 |
| ------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------- |
| 아무 일도 일어나지 않음                     | 서버가 실행되지 않음               | `@intlayer/lsp`가 설치되어 있고 에디터가 이를 실행하는지 확인하세요  |
| 에디터에서는 되지만 Claude Code에서는 안 됨 | 세션 도중에 플러그인 설치          | Claude Code를 재시작하세요, 언어 서버는 시작 시 로드됩니다           |
| 키의 정의를 찾지 못함                       | 사전이 빌드되지 않음               | `npx intlayer build`를 실행하거나 개발 서버를 시작하세요             |
| 모든 키가 미선언으로 보고됨                 | 설정이 해석되지 않음               | 프로젝트 루트에 `intlayer.config.ts`(또는 `.js`)가 있는지 확인하세요 |
| 모노레포에서 잘못된 프로젝트가 사용됨       | 패키지별 설정 누락                 | 자체 콘텐츠를 선언하는 각 패키지에 `intlayer.config.*`를 추가하세요  |
| 시작 시 서버가 충돌함                       | Node.js 버전이 너무 낮음           | Node.js ^20.19 또는 22.12 이상이 필요합니다                          |
| Zed에서 값 미리보기가 보이지 않음           | 인레이 힌트가 기본적으로 꺼져 있음 | `inlay_hints.enabled`를 `true`로 설정하세요                          |

VS Code에서 서버는 **보기 → 출력 → "Intlayer LSP"**에 로그를 남깁니다. 어떤 설정이 해석되었고 사전이 몇 개 발견되었는지 확인하는 데 유용합니다.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer language server는 TypeScript language server를 대체하나요?">

아니요. 둘은 같은 파일에서 함께 실행됩니다. TypeScript는 타입, 오류, import를 계속 담당하고, `intlayer-lsp`는 dictionary에 의존하는 기능을 추가합니다. 키에서 `.content` 파일로 이동하기, 필드를 읽는 컴포넌트 찾기, 번역 미리 보기, 선언되지 않은 키 표시 등입니다.

</Question>

<Question title="`react-i18next`나 `next-intl` 호출에서도 Intlayer LSP를 사용할 수 있나요?">

네, `useTranslation`, `useTranslations`, `getTranslations` 같은 호출을 인식합니다. 이 호출은 Intlayer dictionary를 기준으로 해석되므로, 프로젝트에 Intlayer 설정과 빌드된 콘텐츠가 필요합니다. 일반적으로 [compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md)를 통해 구성합니다. 단독 i18next나 next-intl 설정만으로는 색인하지 않습니다.

</Question>

<Question title="Intlayer LSP와 MCP server의 차이점은 무엇인가요?">

LSP는 코드 탐색을 제공합니다. 커서 위치의 정의, 참조, hover, 자동 완성, 진단입니다. [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)는 Intlayer 문서 읽기나 build, fill 실행처럼 AI 어시스턴트가 호출할 도구를 제공합니다. 서로 다른 필요에 대응하므로 둘 다 설치할 수 있습니다.

</Question>

</FAQ>
