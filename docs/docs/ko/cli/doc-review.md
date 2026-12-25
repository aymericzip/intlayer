---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: 번역된 문서 검토"
description: 다양한 로케일에서 문서 파일의 품질, 일관성 및 완전성을 검토하는 방법을 알아보세요.
keywords:
  - 검토
  - 문서
  - 문서화
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "`--ci` 플래그 추가"
  - version: 9.0.0
    date: 2026-06-17
    changes: "--log 옵션 추가"
author: aymericzip
---

# 문서 검토

`doc review` 명령어는 다양한 로케일에서 문서 파일의 품질, 일관성 및 완전성을 분석합니다.

## 주요 사항:

- 큰 markdown 파일을 AI 모델의 컨텍스트 윈도우에 맞는 청크로 분할합니다.
- 이미 번역되었고 변경되지 않은 청크는 건너뜁니다.
- 큐를 사용해 파일과 로케일을 병렬 처리합니다.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale`, `--locales`는 필수입니다. 아래 예시는 옵션을 하나씩 보여주기 위해 이를 생략합니다.

이미 번역된 파일이 올바른지 확인할 때 사용합니다. 대부분의 경우:

- 번역 파일이 아직 없으면 `doc translate`를 사용합니다.
- 이미 있으면 `doc review`를 사용합니다.

> 파일 전체를 검토하면 번역보다 입력 토큰을 더 많이 사용하지만, `doc review`는 변경되지 않은 부분을 건너뜁니다.

## 인수:

**파일 목록 옵션:**

- **`--doc-pattern [docPattern...]`**: 검토할 파일의 glob 패턴.

  > 예시: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: 제외할 파일의 glob 패턴.

  > 예시: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: 지정된 시간 이전에 수정된 파일은 건너뜁니다.
  - "2025-12-05"와 같은 절대 시간(문자열 또는 Date)
  - `1 * 60 * 60 * 1000`(1시간)과 같은 ms 단위의 상대 시간
  - `fs.stat`으로 파일 수정 시간을 읽으므로, Git이나 파일을 수정하는 다른 도구의 영향을 받을 수 있습니다.

  > 예시: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: 지정된 시간 이내에 수정된 파일은 건너뜁니다.
  - "2025-12-05"와 같은 절대 시간(문자열 또는 Date)
  - `1 * 60 * 60 * 1000`(1시간)과 같은 ms 단위의 상대 시간
  - `fs.stat`으로 파일 수정 시간을 읽으므로, Git이나 파일을 수정하는 다른 도구의 영향을 받을 수 있습니다.

  > 예시: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: 파일이 이미 존재하면 건너뜁니다.

  > 예시: `npx intlayer doc review --skip-if-exists`

**검토 모드 옵션:**

- **`--mode [mode]`**: 검토 실행 방식. 기본값은 `apply`입니다.

  - `apply`: 차이가 있는 블록을 AI로 번역하고 파일을 씁니다.
  - `report`: AI를 호출하지 않습니다. 다른 에이전트가 번역을 작성할 수 있도록 주의가 필요한 블록(줄 번호와 내용, 기본 및 대상 로케일)을 로그로 남깁니다.
  - `synthesis`: AI 호출과 블록별 출력이 없습니다. 최종 요약만 로그로 남깁니다.

  > 예시: `npx intlayer doc review --mode report`

  > 예시: `npx intlayer doc review --mode synthesis`

모든 모드는 종합 보고로 끝납니다. 기본 문서와 일치하는 문서와 편집할 블록이 남은 문서를 보여줍니다.

**출력 옵션:**

- **`--locales [locales...]`**: 검토할 대상 로케일.

  > 예시: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: 비교할 원본 로케일(기본 문서)입니다.

  > 예시: `npx intlayer doc review --base-locale en`

**파일 처리 옵션:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: 동시에 실행하는 검토 수(한 로케일의 파일 하나). 기본값: 3, 최대: 10.

  > 예시: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**AI 옵션:**

- **`--model [model]`**: AI 모델(예: `gpt-3.5-turbo`).
- **`--provider [provider]`**: AI 제공자.
- **`--temperature [temperature]`**: AI 모델의 temperature.
- **`--api-key [apiKey]`**: AI 서비스용 개인 API 키.
- **`--application-context [applicationContext]`**: AI에 제공할 추가 컨텍스트.
- **`--data-serialization [dataSerialization]`**: AI 기능의 데이터 형식: `json`(표준, 안정적), `toon`(토큰이 적지만 일관성이 낮음).
- **`--custom-prompt [prompt]`**: 기본 검토 프롬프트를 커스터마이즈합니다. 대부분의 경우 `--custom-instructions`를 권장합니다.

  > 예시: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**환경 변수 옵션:**

- **`--env`**: 환경을 지정합니다 (예: `development`, `production`).
- **`--env-file [envFile]`**: 변수를 로드할 사용자 정의 환경 파일을 제공합니다.
- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.
- **`--no-cache`**: 캐시를 비활성화합니다.

  > 예시: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

  > 예시: `npx intlayer doc review --ci`

**로그 옵션:**

- **`--verbose`**: 디버깅을 위한 상세 로그 활성화. (CLI에서 기본값은 true)

  > 예시: `npx intlayer doc review --verbose`

**사용자 지정 지침 옵션:**

- **`--custom-instructions [customInstructions]`**: 서식이나 URL 번역 규칙처럼 프롬프트에 추가되는 지시 사항.

  > 예시: `npx intlayer doc review --custom-instructions "URL 번역을 피하고, 마크다운 형식을 유지하세요"`

  > 예시: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Git 옵션:**

- **`--git-diff`**: 기준(기본값 `origin/main`)과 현재 브랜치(기본값 `HEAD`) 사이에 변경된 파일에서만 실행합니다.
- **`--git-diff-base`**: git diff의 기준 참조를 지정합니다 (기본값 `origin/main`).
- **`--git-diff-current`**: git diff의 현재 참조를 지정합니다 (기본값 `HEAD`).
- **`--uncommitted`**: 커밋되지 않은 변경사항을 포함합니다.
- **`--unpushed`**: 푸시되지 않은 변경사항을 포함합니다.
- **`--untracked`**: 추적되지 않은 파일을 포함합니다.

  > 예시: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 예시: `npx intlayer doc review --uncommitted --unpushed --untracked`

> 출력 파일 경로는 다음 패턴을 치환해 만듭니다:
>
> - `/{{baseLocale}}/` 는 `/{{locale}}/` 로 대체 (Unix)
> - `\{{baseLocale}}\` 는 `\{{locale}}\` 로 대체 (Windows)
> - `_{{baseLocale}}.` 는 `_{{locale}}.` 로 대체
> - `{{baseLocale}}_` 는 `{{locale}}_` 로 대체
> - `.{{baseLocale}}.` 는 `.{{locale}}.` 로 대체
>
> 일치하는 패턴이 없으면 파일 확장자 앞에 `.{{locale}}`가 추가됩니다. 프랑스어의 경우 `./my/file.md`는 `./my/file.fr.md`가 됩니다.
