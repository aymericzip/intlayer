---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "AI 어시스턴트를 위한 Intlayer MCP 서버"
description: "Intlayer MCP 서버를 Cursor, VS Code, Claude Desktop에 연결해 AI 어시스턴트가 문서를 읽고 Intlayer 설정을 도울 수 있게 하세요."
keywords:
  - MCP 서버
  - 서버 관리
  - 최적화
  - Intlayer
  - 문서
  - 설정
  - 기능
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Intlayer Studio에 연결된 경우에만 Studio 도구 표시. 플랫폼 관리자 도구 추가"
  - version: 9.13.0
    date: 2026-12-22
    changes: "세션 로그인, 액세스 키, 설정 푸시 도구 추가"
  - version: 9.7.3
    date: 2026-11-10
    changes: "분석 도구와 원격 서버의 액세스 키 인증 추가"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "ChatGPT 설정 추가. Claude Desktop 설정 추가. Streamable HTTP 전송 및 원격 서버 추가"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 기록"
author: aymericzip
---

# Intlayer MCP 서버

**Intlayer MCP (Model Context Protocol) 서버**는 Intlayer 생태계에 맞춤화된 AI 기반 IDE 지원을 제공합니다.

## Intlayer CLI를 통한 설정 (권장)

Intlayer는 프로젝트에서 MCP 서버를 자동으로 구성하는 CLI 명령을 제공합니다.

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

이 명령은 다음을 수행합니다:

1. 사용 중인 플랫폼(Cursor, VS Code, Claude Code 등)을 묻습니다.
2. 사용하려는 전송 방식(로컬 서버(stdio) 또는 원격 서버(Streamable HTTP))을 묻습니다.
3. 구성 파일을 업데이트합니다(예: `.cursor/mcp.json`, `.vscode/mcp.json`, Claude Code의 경우 `.mcp.json`).

## 어디에서 사용할 수 있나요?

- **Cursor**, **VS Code**와 같은 최신 개발 환경 및 MCP 프로토콜을 지원하는 모든 IDE에서.
- **Claude Desktop**, **Gemini**, **ChatGPT** 등 좋아하는 AI 어시스턴트에서.

## 왜 Intlayer MCP 서버를 사용해야 하나요?

Intlayer MCP 서버를 IDE에서 활성화하면 다음과 같은 기능을 사용할 수 있습니다:

- **컨텍스트 인식 문서**
  MCP 서버는 Intlayer의 문서를 로드하고 노출합니다. 설정, 마이그레이션 등을 빠르게 진행할 수 있도록 도와줍니다.
  이를 통해 코드 제안, 명령 옵션 및 설명이 항상 최신 상태이고 관련성이 유지됩니다.

- **스마트 CLI 통합**
  IDE 인터페이스에서 직접 Intlayer CLI 명령어에 접근하고 실행할 수 있습니다. MCP 서버를 사용하면 AI 어시스턴트가 `intlayer dictionaries build` 명령어로 사전을 업데이트하거나 `intlayer dictionaries fill` 명령어로 누락된 번역을 채우도록 할 수 있습니다.

  > 전체 명령어 및 옵션 목록은 [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)에서 확인하세요.

- **Studio 및 분석 접근**
  로그인하면 어시스턴트가 Intlayer Studio 프로젝트를 설정하고, 딕셔너리를 관리하며, 로케일 및 페이지별 트래픽, 콘텐츠 노출, 전환, A/B 테스트 등 방문자를 분석할 수 있습니다.

## 로컬 서버 (stdio) vs 원격 서버 (Streamable HTTP)

MCP 서버는 두 가지 방식으로 사용할 수 있습니다:

- 로컬 서버 (stdio)
- 원격 서버 (Streamable HTTP)

### 로컬 서버 (stdio) (권장)

Intlayer는 사용자의 컴퓨터에 로컬로 설치할 수 있는 NPM 패키지를 제공합니다. 이 패키지는 VS Code, Cursor와 같은 선호하는 IDE뿐만 아니라 ChatGPT, Claude Desktop 등과 같은 로컬 어시스턴트 애플리케이션에도 설치할 수 있습니다.

이 서버는 MCP 서버를 사용하는 권장 방법입니다. CLI 도구를 포함한 MCP 서버의 모든 기능이 통합되어 있기 때문입니다.

### 원격 서버 (Streamable HTTP)

Intlayer가 https://mcp.intlayer.org에서 Streamable HTTP 전송 방식으로 호스팅합니다. 공개 서버이며 무료이고 인증이 필요 없습니다.

CLI 도구, AI 자동 완성 등은 없습니다. 자격 증명이 없으면 문서 도구만 동작합니다. Studio 및 분석 도구도 사용하려면 액세스 키를 보내세요. [분석 도구](#분석-도구)를 참고하세요.

> 서버 호스팅 비용으로 인해 원격 서버의 가용성을 보장할 수 없습니다. 동시 연결 수를 제한하고 있습니다. 가장 안정적인 경험을 위해 로컬 서버(stdio) 전송 방식을 사용하는 것을 권장합니다.

## Setup via Intlayer VS Code extension

1. 명령 팔레트를 엽니다(Ctrl+Shift+P 또는 Cmd+Shift+P).
2. `Intlayer: Setup MCP`를 입력합니다.
3. 사용하는 플랫폼을 선택합니다(예: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` 등).
4. 설치할 MCP를 선택합니다(stdio, Streamable HTTP).
5. Enter를 누릅니다.

## 수동 설정

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Cursor에서 설정하기

Cursor에서 MCP 서버를 구성하려면 [공식 문서](https://docs.cursor.com/context/mcp)를 참고하세요.

프로젝트 루트에 다음과 같은 `.cursor/mcp.json` 구성 파일을 추가합니다:

#### 로컬 서버 (stdio) (권장)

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

#### 원격 서버 (Streamable HTTP)

MCP 클라이언트가 호스팅 서비스를 가리키도록 설정합니다.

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

`@latest`를 사용하면 `npx`가 캐시된 사본을 재사용하지 않고 시작할 때마다 최신 배포 버전을 가져옵니다.

  </Tab>
  <Tab label="VS Code" value="vscode">

### VS Code에서 설정하기

[공식 문서](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)를 참고하여 VS Code에서 MCP 서버를 구성하세요.

VS Code에서 Intlayer MCP 서버를 사용하려면 작업 공간 또는 사용자 설정에서 구성해야 합니다.

#### 로컬 서버 (stdio) (권장)

프로젝트 루트에 `.vscode/mcp.json` 파일을 생성하세요:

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

#### 원격 서버 (Streamable HTTP)

MCP 클라이언트가 호스팅 서비스를 가리키도록 설정합니다.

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

### ChatGPT 설정

#### 원격 서버 (Streamable HTTP)

ChatGPT에서 MCP 서버를 구성하려면 [공식 문서](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server)를 참조하세요.

1. [프롬프트 대시보드](https://platform.openai.com/prompts)로 이동
2. `+ Create` 클릭
3. `Tools (Create or +)` 클릭
4. `MCP Server` 선택
5. `Add new` 클릭
6. 다음 필드를 입력:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. `Save` 클릭

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Claude Desktop 설정

[공식 문서](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server)를 참고하여 Claude Desktop에서 MCP 서버를 설정하세요.

설정 파일 경로:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### 로컬 서버 (stdio) (권장)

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

#### 원격 서버 (Streamable HTTP)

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

### Claude Code (CLI)에서 설정

Claude Code에서 MCP 서버를 구성하려면 [공식 문서](https://modelcontextprotocol.io/quickstart/user)를 따르세요.

#### Local server (stdio) (권장)

Intlayer MCP 서버를 stdio를 사용하여 Claude Code에 연결하려면:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### 원격 서버 (Streamable HTTP)

Streamable HTTP를 사용하여 Intlayer MCP 서버를 Claude Code에 연결하려면:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## CLI를 통한 MCP 서버 사용

테스트, 디버깅 또는 다른 도구와의 통합을 위해 Intlayer MCP 서버를 명령줄에서 직접 실행할 수도 있습니다.

```bash
# 전역 설치
npm install -g @intlayer/mcp

# 또는 npx로 직접 사용 (권장)
npx @intlayer/mcp
```

## 어시스턴트에서 Intlayer Studio 설정하기

로컬 서버에서는 어시스턴트가 사용자 대신 로그인하고 애플리케이션을 Intlayer Studio에 연결할 수 있습니다. 예를 들어 이렇게 요청하세요.

> Intlayer Studio에 로그인하고, 이 애플리케이션용 프로젝트를 만들어 연결한 다음, 설정과 콘텐츠를 푸시해 줘.

| 도구                                             | 용도                                                            |
| ------------------------------------------------ | --------------------------------------------------------------- |
| `intlayer-login`                                 | 브라우저로 로그인합니다. 세션은 2시간 유지되며 CLI와 공유됩니다 |
| `intlayer-session-get`                           | 로그인한 사용자와 선택된 조직, 프로젝트, 환경을 표시합니다      |
| `intlayer-organization-select`                   | 다른 조직에서 작업                                              |
| `intlayer-cms-project-create`, `-select`         | 프로젝트 생성 또는 선택                                         |
| `intlayer-cms-environment-create`, `-select`     | 환경 생성 또는 선택                                             |
| `intlayer-access-key-create`, `-list`, `-delete` | 프로젝트의 액세스 키 관리                                       |
| `intlayer-config-push`                           | 로컬 설정 게시: 로케일, 에디터, feature flag                    |
| `intlayer-push`                                  | 로컬 콘텐츠 게시                                                |
| `intlayer-logout`                                | 내 컴퓨터에서 세션 제거                                         |

`intlayer-access-key-create`는 `INTLAYER_CLIENT_ID`와 `INTLAYER_CLIENT_SECRET`을 애플리케이션의 환경 파일에 쓰고, 해당 파일을 `.gitignore`에 추가하며, `intlayer.config`에서 자격 증명을 활성화합니다. 시크릿은 대화에 표시되지 않습니다. 기본적으로 이 키는 콘텐츠, 설정, feature flag를 읽고 쓸 수 있지만 삭제할 수는 없습니다.

이렇게 선택한 조직, 프로젝트, 환경은 세션에만 적용되며 대시보드는 바뀌지 않습니다. CLI가 세션을 공유하므로 `intlayer push`는 마지막으로 선택한 환경을 사용합니다. 프로덕션으로 돌아가려면 `--env production`을 전달하세요.

> 세션은 프로젝트와 조직 삭제를 제외하고 계정과 동일한 권한을 가집니다.

### 표시되는 도구

어시스턴트의 컨텍스트를 작게 유지하기 위해 서버는 사용할 수 있는 도구만 표시합니다.

- **Studio에 연결되지 않음**: 문서, 로컬 CLI 도구, 그리고 로컬 서버의 `intlayer-login`.
- 세션 또는 액세스 키로 **연결됨**: 콘텐츠, 프로젝트, 액세스 키, 분석, 데이터베이스, feature flag, `intlayer-push`, `intlayer-pull`도 표시됩니다.

목록은 로그인하거나 로그아웃한 후 업데이트됩니다. 클라이언트에 새 도구가 표시되지 않으면 MCP 서버를 다시 연결하세요.

원격 서버에서는 `intlayer-login`을 사용할 수 없습니다. 세션 토큰을 `Authorization: Bearer <session-token>` 헤더로 보내거나 액세스 키를 사용하세요. 이 경우 `intlayer-access-key-create`는 시크릿을 대화에 반환합니다.

## 플랫폼 관리자 도구

이 도구는 셀프 호스팅 인스턴스 등의 플랫폼 관리자를 위한 것입니다. 관리자가 `intlayer-login`으로 로그인한 후 로컬 서버에서만 표시됩니다. `user:admin` 권한이 있는 관리자의 액세스 키로도 사용할 수 있습니다.

| 도구                                  | 용도                                                                       |
| ------------------------------------- | -------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | 최근 가입 순으로 계정을 나열합니다                                         |
| `intlayer-admin-user-deletion-impact` | 계정과 함께 삭제되는 세션, 워크스페이스, 프로젝트를 확인합니다             |
| `intlayer-admin-user-sessions-revoke` | 모든 브라우저와 CLI에서 계정을 로그아웃합니다                              |
| `intlayer-admin-user-delete`          | 계정과 해당 세션, 다른 사람이 사용하지 않는 워크스페이스를 영구 삭제합니다 |

세션을 종료하거나 계정을 삭제하려면 계정의 이메일과 사유가 필요합니다. 서버는 요청한 관리자와 함께 이를 기록합니다. 본인 계정, 다른 관리자, 활성 구독이 있는 계정은 이 방법으로 삭제할 수 없습니다.

## 분석 도구

서버는 Intlayer Studio 프로젝트가 수집한 분석 데이터를 바탕으로 "이번 달에 어떤 로케일이 성장했나?", "프랑스 방문자는 어떤 페이지로 들어오나?", "지난주에 전환이 왜 줄었나?" 같은 질문에 답합니다.

| 도구                                     | 용도                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------------ |
| `intlayer-analytics-get-schema`          | 사용 가능한 차원과 지표, 데이터 보존 기간, 로케일, A/B 실험 나열                     |
| `intlayer-analytics-run-report`          | 날짜, 로케일, 페이지 등 기준의 페이지 조회수, 방문자, 랜딩 페이지, 콘텐츠 노출, 전환 |
| `intlayer-analytics-run-realtime-report` | 최근 60분간의 활동                                                                   |
| `intlayer-analytics-list-annotations`    | 변화를 설명하는 날짜별 이벤트: 콘텐츠 수정, 저장소 커밋, 새 로케일, 실험             |
| `intlayer-analytics-page-flow`           | 특정 페이지에서 시작하는 탐색 경로                                                   |

보고서에는 집계된 익명 데이터만 포함됩니다. 모든 날짜는 UTC입니다.

### 퍼널

퍼널은 순서가 있는 단계를 따라 방문을 추적하며, 각 단계는 페이지 또는 `track()` 목표로 도달합니다.

| 도구                      | 용도                                                            |
| ------------------------- | --------------------------------------------------------------- |
| `intlayer-funnel-list`    | 저장된 퍼널과 단계 목록 보기                                    |
| `intlayer-funnel-targets` | 단계에 사용할 수 있는 페이지와 `track()` 목표 목록 보기         |
| `intlayer-funnel-report`  | 각 단계의 전환율, 소요 시간 중앙값, 이탈을 언어별·국가별로 집계 |
| `intlayer-funnel-create`  | 퍼널을 저장하여 대시보드의 **Analytics** 페이지에 표시          |
| `intlayer-funnel-update`  | 퍼널의 이름을 바꾸거나 단계를 교체                              |
| `intlayer-funnel-delete`  | 저장된 퍼널 삭제                                                |

퍼널을 생성, 수정, 삭제하려면 **ANALYTICS : WRITE** 권한이 필요합니다.

### 인증

로컬 서버에서는 `intlayer-login`으로 로그인합니다. 지속적으로 접근하려면 프로젝트 대시보드(**Project settings > Access keys**)에서 액세스 키를 만들고 **ANALYTICS : READ** 권한을 활성화하세요. 어시스턴트에 필요한 권한만 남기세요.

<Tabs>
  <Tab label="로컬 서버 (stdio)" value="local-server">

자격 증명을 서버의 환경 변수로 설정합니다.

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
  <Tab label="원격 서버 (Streamable HTTP)" value="remote-server">

자격 증명을 헤더로 보냅니다.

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

> 클라이언트 시크릿을 채팅에 붙여 넣지 마세요. 대화 기록에 저장됩니다.

## 자주 묻는 질문

<FAQ>

<Question title="MCP server를 사용하려면 Intlayer 계정이 필요한가요?">

기본 기능에는 필요 없습니다. 로그인 없이 문서를 검색할 수 있고, 로컬 서버에서는 build와 content test 같은 CLI 도구도 실행합니다. Studio와 analytics 도구에는 `intlayer-login`이나 access key가 필요합니다. `intlayer-fill`로 번역하려면 AI 접근 권한, 즉 직접 발급한 provider API 키나 Intlayer 계정이 필요합니다.

</Question>

<Question title="AI 어시스턴트가 Intlayer MCP server로 앱을 번역할 수 있나요?">

네, 로컬 서버에서 가능합니다. `intlayer-fill` 도구는 누락된 콘텐츠를 번역하며, dictionary 키, 파일, 출력 locale, git 변경 사항으로 범위를 제한할 수 있습니다. 콘텐츠 파일에 직접 기록하므로 이후 diff를 검토하세요. 아직 누락된 항목을 확인하려면 어시스턴트에게 `intlayer-content-test` 실행을 요청하세요. [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 참조하세요.

</Question>

<Question title="Intlayer MCP server와 Agent Skills의 차이점은 무엇인가요?">

MCP server는 실행 중인 프로세스로, 문서 조회, CLI 명령, Studio 작업처럼 어시스턴트가 호출할 수 있는 도구를 제공합니다. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)는 프로젝트에 복사되는 지침 파일로, 프레임워크에 맞는 Intlayer 코드 작성법을 설명합니다. 함께 사용하면 좋습니다.

</Question>

</FAQ>
