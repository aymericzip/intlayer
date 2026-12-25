---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Intlayer 패키지 업그레이드
description: Intlayer CLI upgrade 명령어를 사용하여 프로젝트 또는 모노레포의 모든 Intlayer 패키지를 업그레이드하고, 설정 파일과 콘텐츠 파일을 마이그레이션하는 방법을 알아봅니다.
keywords:
  - CLI
  - Upgrade
  - 업그레이드
  - Packages
  - 패키지
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "더 이상 사용되지 않는 Intlayer 패키지 제거. 콘텐츠 선언 파일을 `$` 구문으로 변환. 설정 파일을 v10으로 마이그레이션. 콘텐츠 규칙으로 변환된 sync 플러그인 제거. 설치된 Intlayer 스킬 갱신"
  - version: 9.8.1
    date: 2026-11-13
    changes: "lint / Prettier 플러그인 설치 및 등록, MCP 서버 항목 갱신"
  - version: 9.5.8
    date: 2026-09-23
    changes: "upgrade 명령어 추가"
author: aymericzip
---

# Intlayer 패키지 업그레이드

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

`upgrade` 명령은 monorepo workspace를 포함해 프로젝트의 모든 `package.json`에 선언된 Intlayer 패키지를 나열하고, 최신 배포 버전으로 업그레이드합니다: 프레임워크 통합, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp`, 그 밖의 모든 `@intlayer/*` 패키지. 그런 다음 설정 파일과 콘텐츠 선언 파일을 마이그레이션하고 주변 도구를 최신 상태로 맞춥니다.

> **v9에서 v10으로 업그레이드하나요?** `npx intlayer@latest upgrade`를 실행하세요. `@latest`가 없으면 설치된 v9 CLI가 실행되며, 설정도 콘텐츠 파일도 마이그레이션하지 않습니다. [v10 마이그레이션 노트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v10.md#명령-하나로-마이그레이션)를 참고하세요.

## 인수:

- `--project-root [projectRoot]` - 선택 사항. 프로젝트 루트 디렉터리입니다. 기본적으로 현재 작업 디렉터리 상위의 가장 가까운 `package.json`부터 시작합니다.
- `--dry-run` - 선택 사항. 파일을 수정하지 않고 패키지와 대상 버전, 마이그레이션할 설정 키와 콘텐츠 파일, 오래된 Intlayer 스킬을 나열합니다.
- `--tag <tag>` - 선택 사항. 업그레이드할 npm dist-tag입니다(예: `canary`). 기본값은 `latest`입니다.
- `--no-eslint` - 선택 사항. Intlayer lint 규칙을 설치하거나 등록하지 않습니다.
- `--no-prettier` - 선택 사항. Intlayer Prettier 플러그인을 설치하거나 등록하지 않습니다.

## 동작 방식:

1. **Intlayer 패키지 나열** - 프로젝트의 각 `package.json`(`node_modules` 및 빌드 출력 제외)을 스캔하여 `intlayer`, `@intlayer/*`, `*-intlayer`, `intlayer-*` 종속성 및 devDependencies를 찾습니다.
2. **대상 버전 가져오기** - npm 레지스트리에서 각 패키지의 선택된 dist-tag(기본값: `latest`) 버전을 읽어옵니다.
3. **버전 범위 재작성** - 각 오래된 범위를 파일 내에서 직접 업데이트하며, 연산자(`^`, `~` 또는 없음) 및 파일 들여쓰기를 유지합니다. dist-tag(`latest`, `canary`)는 캐럿 범위로 바뀝니다: 태그의 경우 npm은 이미 설치되었거나 캐시된 버전을 그대로 유지하므로 CI에 이전 패키지가 남을 수 있습니다. `@intlayer/dictionaries-entry`, `@intlayer/chokidar`, `intlayer-cli`처럼 더 이상 Intlayer에 속하지 않는 패키지는 `package.json`에서 제거됩니다: 이 패키지들이 제공하던 기능은 이미 `intlayer`에 포함되어 있습니다.
4. **한 번만 설치** - 잠금 파일(lock file)을 소유한 패키지 관리자를 사용하여 워크스페이스 루트(잠금 파일이 있는 가장 가까운 디렉터리)에서 단일 설치를 실행합니다:

| 잠금 파일                     | 명령어         |
| ----------------------------- | -------------- |
| `bun.lock` / `bun.lockb`      | `bun install`  |
| `pnpm-lock.yaml`              | `pnpm install` |
| `yarn.lock`                   | `yarn install` |
| `package-lock.json` 또는 없음 | `npm install`  |

잠금 파일이 없는 경우 npm으로 대체하기 전에 `package.json`의 `packageManager` 필드(예: `"bun@1.2.0"`)가 사용됩니다.

`workspace:*`, `file:`, `link:`, `catalog:` 또는 git URL과 같이 레지스트리를 가리키지 않는 범위는 수정되지 않습니다.

5. **설정 파일** - [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/configuration.md#구성-마이그레이션)와 마찬가지로, 프로젝트와 각 workspace의 `intlayer.config.*` 또는 `.intlayerrc` 파일을 현재 키로 마이그레이션합니다. `syncJSON`, `loadJSON`, `syncPO`, `loadPO` 플러그인이 모두 콘텐츠 규칙으로 변환되면 `@intlayer/sync-json-plugin` 또는 `@intlayer/sync-po-plugin`이 `package.json`에서 제거되고 설치가 다시 실행됩니다. 프로젝트의 다른 파일이 아직 언급하는 패키지는 그대로 유지됩니다.
6. **콘텐츠 선언** - 프로젝트의 모든 `.json`, `.jsonc`, `.json5`, `.yaml`, `.yml` 파일(`.content.*` 선언과 콘텐츠 규칙 소스 모두)의 콘텐츠 노드를 v9의 `nodeType` 형식에서 [`$` 구문](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v10.md#콘텐츠-노드는-달러-문법-사용)으로 변환합니다: `{ "nodeType": "translation", "translation": { … } }`는 `{ "$t": { … } }`가 됩니다. 주석과 키 순서는 유지됩니다. 유지할 수 없는 파일은 데이터로부터 다시 출력되며 경고가 표시됩니다. `.content.ts` 또는 `.content.js` 파일에 `nodeType`으로 직접 작성한 객체는 다시 쓰지 않고 파일과 줄 번호와 함께 나열됩니다: 해당하는 함수(`t()`, `enu()`…)로 바꾸세요. 이미 `$` 구문을 사용하는 파일은 변경되지 않습니다.
7. **Lint 및 Prettier 플러그인** - 프로젝트가 ESLint / oxlint로 lint하거나 Prettier로 포맷하는 경우, `eslint-plugin-intlayer` / `prettier-plugin-intlayer`가 없으면 설치하고 등록합니다: ESLint flat config에 `...intlayer.configs.recommended`, `.oxlintrc.json`에 규칙, Prettier 설정(JSON, YAML, JavaScript, TypeScript)에 플러그인. 안전하게 수정할 수 없는 형태의 설정에는 붙여 넣을 snippet을 대신 보여줍니다.
8. **MCP 서버** - 프로젝트의 stdio Intlayer MCP 항목(`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…)이 `@intlayer/mcp@<tag>`를 가리키게 해서, `npx`가 캐시된 사본 대신 업그레이드된 서버를 시작하도록 합니다.
9. **스킬** - [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)로 설치된 Intlayer 스킬(`intlayer-usage`, `intlayer-react`…)을 워크스페이스를 포함해 각 AI 도구의 폴더(`.claude/skills`, `.cursor/skills`, `.agents/skills`…)에서 찾습니다. 문서 참조를 포함해 현재 버전과 다른 파일은 다시 작성되므로, 해당 파일에 직접 적용한 변경 사항은 대체됩니다. 새로운 스킬은 추가되지 않으며, 다른 스킬은 변경되지 않습니다.

## 예제:

### 변경 사항을 적용하지 않고 사용 가능한 업그레이드 나열:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### canary 릴리스로 업그레이드:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## 출력 예시:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## 참고:

- 리포지토리 루트에서 명령어를 실행하면 모든 워크스페이스가 업그레이드됩니다. 특정 워크스페이스에서 실행하면 해당 워크스페이스만 업그레이드됩니다.
- 직접 작성한 코드에서 더 이상 사용되지 않는 패키지를 import하고 있다면 해당 import를 수정하세요: 패키지는 소스 파일을 확인하지 않고 제거됩니다.
- 버전을 가져올 수 없는 패키지(비공개 또는 미게시 패키지)는 목록에 표시되지만 변경되지 않습니다. 하나도 가져올 수 없으면(오프라인, 프록시, 알 수 없는 dist-tag) 명령은 파일을 쓰기 전에 중단됩니다.
- 스킬은 실행하는 CLI 버전에서 제공됩니다. 최신 스킬을 받으려면 `npx intlayer@latest upgrade`를 사용하세요.
- 설치에 실패하더라도 업그레이드된 범위는 `package.json`에 유지됩니다. 패키지 관리자의 설치 명령어를 수동으로 실행하세요.
