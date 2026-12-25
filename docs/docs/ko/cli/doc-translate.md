---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: 마크다운 문서 번역"
description: AI 번역 서비스를 사용하여 문서 파일을 자동으로 번역하는 방법을 알아보세요.
keywords:
  - 번역
  - 문서
  - 문서화
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# 문서 번역

`doc translate` 명령어는 AI 번역 서비스를 사용하여 기본 로케일에서 대상 로케일로 문서 파일을 자동으로 번역합니다.

## 주요 사항:

- 큰 마크다운 파일을 AI 모델의 컨텍스트 창에 맞는 청크로 분할합니다.
- 출력 형식이 잘못되면 해당 청크를 재시도합니다.
- 정확도를 높이기 위해 애플리케이션 컨텍스트와 주변 청크를 함께 전송합니다.
- 기존 번역을 덮어씁니다. 유지하려면 `--skip-if-exists`를 지정하세요.
- 큐를 사용하여 파일, 청크 및 로케일을 병렬로 처리합니다.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale`, `--locales`는 필수입니다. 아래 예시는 한 번에 하나의 옵션만 보여주기 위해 이를 생략합니다.

## 인수:

**파일 목록 옵션:**

- **`--doc-pattern [docPattern...]`**: 번역할 문서 파일과 일치하는 Glob 패턴입니다.

  > 예시: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: 번역에서 제외할 Glob 패턴입니다.

  > 예시: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: 지정된 시간 이전에 수정된 파일은 건너뜁니다.
  - "2025-12-05"와 같은 절대 시간 (문자열 또는 Date)
  - `1 * 60 * 60 * 1000` (1시간)과 같은 상대 시간(ms)
  - 번역된 파일의 수정 시간을 `fs.stat`으로 읽으므로, Git이나 파일을 수정하는 다른 도구의 영향을 받을 수 있습니다.

  > 예시: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: 지정된 시간 이내에 수정된 파일은 건너뜁니다.
  - "2025-12-05"와 같은 절대 시간 (문자열 또는 Date)
  - `1 * 60 * 60 * 1000` (1시간)과 같은 상대 시간(ms)
  - 번역된 파일의 수정 시간을 `fs.stat`으로 읽으므로, Git이나 파일을 수정하는 다른 도구의 영향을 받을 수 있습니다.

  > 예시: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: 파일이 이미 존재하면 건너뜁니다.

  > 예시: `npx intlayer doc translate --skip-if-exists`

**출력 옵션:**

- **`--locales [locales...]`**: 문서를 번역할 대상 로케일입니다.

  > 예시: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: 번역할 원본 로케일입니다.

  > 예시: `npx intlayer doc translate --base-locale en`

**파일 처리 옵션:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: 모든 파일과 로케일에 걸쳐 동시에 번역하는 청크 수. 기본값: 20.

  > 예시: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**AI 옵션:**

- **`--model [model]`**: 번역에 사용할 AI 모델 (예: `gpt-3.5-turbo`).
- **`--provider [provider]`**: 번역에 사용할 AI 제공자.
- **`--temperature [temperature]`**: AI 모델의 온도 설정.
- **`--api-key [apiKey]`**: AI 서비스에 사용할 API 키를 제공합니다.
- **`--application-context [applicationContext]`**: AI 번역에 추가 컨텍스트를 제공합니다.
- **`--data-serialization [dataSerialization]`**: Intlayer의 AI 기능에 사용할 데이터 직렬화 형식. 옵션: `json` (표준, 신뢰할 수 있음), `toon` (토큰 적음, 일관성 낮음).
- **`--custom-prompt [prompt]`**: 기본 번역 프롬프트를 사용자 정의합니다. 대부분의 경우 `--custom-instructions`를 사용하는 것이 좋습니다.

  > 예시: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**환경 변수 옵션:**

- **`--env`**: 환경을 지정합니다 (예: `development`, `production`).
- **`--env-file [envFile]`**: 변수를 로드할 사용자 정의 환경 파일을 제공합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.
- **`--no-cache`**: 캐시를 비활성화합니다.

  > 예시: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

  > 예시: `npx intlayer doc translate --ci`

**로그 옵션:**

- **`--verbose`**: 디버깅을 위한 상세 로그 활성화. (CLI에서 기본값은 true)

  > 예시: `npx intlayer doc translate --verbose`

**사용자 지정 지침 옵션:**

- **`--custom-instructions [customInstructions]`**: 포맷팅이나 URL 번역 규칙처럼 프롬프트에 추가되는 지침.

  > 예시: `npx intlayer doc translate --custom-instructions "URL 번역을 피하고, 마크다운 형식을 유지하세요"`

  > 예시: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Git 옵션:**

- **`--git-diff`**: 기준(기본값 `origin/main`)과 현재 브랜치(기본값 `HEAD`) 사이에 변경된 파일만 실행합니다.
- **`--git-diff-base`**: git diff의 기준 참조를 지정합니다 (기본값 `origin/main`).
- **`--git-diff-current`**: git diff의 현재 참조를 지정합니다 (기본값 `HEAD`).
- **`--uncommitted`**: 커밋되지 않은 변경사항을 포함합니다.
- **`--unpushed`**: 푸시되지 않은 변경사항을 포함합니다.
- **`--untracked`**: 추적되지 않은 파일을 포함합니다.

  > 예시: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 예시: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> 출력 파일 경로는 다음 패턴을 대체하여 만들어집니다.
>
> - `/{{baseLocale}}/` 는 `/{{locale}}/` 로 대체 (Unix)
> - `\{{baseLocale}}\` 는 `\{{locale}}\` 로 대체 (Windows)
> - `_{{baseLocale}}.` 는 `_{{locale}}.` 로 대체
> - `{{baseLocale}}_` 는 `{{locale}}_` 로 대체
> - `.{{baseLocale}}.` 는 `.{{locale}}.` 로 대체
>
> 일치하는 패턴이 없으면 `.{{locale}}`가 파일 확장자 앞에 추가됩니다. 프랑스어의 경우 `./my/file.md`는 `./my/file.fr.md`가 됩니다.
