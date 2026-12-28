---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: AI로 사전 번역하기"
description: "CLI에서 로컬 또는 CI로 누락된 번역을 채우고, 기존 번역을 점검하며, Intlayer 사전을 AI로 번역합니다."
keywords:
  - 채우기
  - 감사
  - 번역
  - 사전
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# 사전 채우기 / 감사 / 번역

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill`은 콘텐츠 선언 파일에서 누락된 번역, 구조적 불일치, 타입 불일치를 확인한 다음, 사전을 일관되고 완전하게 유지하는 업데이트를 작성합니다.

<iframe title="AI가 검사하고 채워 주는 i18n JSON 파일" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 주요 포인트:

- 대규모 JSON 파일을 청크로 분할하여 AI 모델의 컨텍스트 윈도우 제한 내에 유지합니다.
- 출력 형식이 올바르지 않으면 번역을 다시 시도합니다.
- 번역 정확도 향상을 위해 애플리케이션 및 파일별 컨텍스트를 통합합니다.
- 컴파일러가 추출한 콘텐츠의 경우, 문자열과 함께 소스 컴포넌트를 전송하여 각 문자열이 어디에 표시되는지(버튼, 제목, placeholder 등)를 고려해 번역합니다.
- `complete` 모드에서는 기존 번역을 절대 덮어쓰지 않습니다.
- 큐 시스템을 사용하여 파일, 청크 및 로케일을 병렬로 처리하여 속도를 높입니다.

## 별칭:

- `fill`에는 별칭이 없습니다. `intlayer dictionary`(`dictionaries`, `dic`)는 `build`, `watch`, `pull`, `push`만 묶습니다.

## 출력 예시:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## 인자:

**파일 목록 옵션:**

- **`-f, --file [files...]`**: 감사할 특정 콘텐츠 선언 파일 목록입니다. 제공하지 않으면 구성 파일 설정에 따라 발견된 모든 `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` 파일이 감사됩니다.

  > 예시: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: 키를 기준으로 사전을 필터링합니다. 제공하지 않으면 모든 사전이 감사됩니다.

  > 예시: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: 키를 기준으로 사전을 필터링합니다 (--keys의 별칭).

  > 예시: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: 키를 기준으로 사전을 제외합니다. 제공하지 않으면 모든 사전이 감사됩니다.

  > 예시: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: 키를 기준으로 사전을 제외합니다 (--excluded-keys의 별칭).

  > 예시: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: 파일 경로로 사전을 필터링합니다. 경로는 기본 디렉토리 기준으로 정확히 일치해야 하며, glob 패턴은 확장되지 않습니다.

  > 예시: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**엔트리 출력 옵션:**

- **`--source-locale [sourceLocale]`**: 번역할 소스 로케일입니다. 지정하지 않으면 구성 파일의 기본 로케일이 사용됩니다.

- **`--output-locales [outputLocales...]`**: 번역 대상 로케일입니다. 지정하지 않으면 소스 로케일을 제외한 구성 파일의 모든 로케일이 사용됩니다.

- **`--mode [mode]`**: 번역 모드: `complete`, `review`. 기본값은 `complete`입니다. `complete`는 누락된 모든 내용을 채우고, `review`는 누락된 내용을 채우고 기존 키를 검토합니다.

**Git 옵션:**

- **`--git-diff`**: 기본 브랜치(기본값 `origin/main`)에서 현재 브랜치(기본값 `HEAD`)로 변경된 사전만 실행합니다.
- **`--git-diff-base`**: git diff의 기준 참조를 지정합니다 (기본값 `origin/main`).
- **`--git-diff-current`**: git diff의 현재 참조를 지정합니다 (기본값 `HEAD`).
- **`--uncommitted`**: 커밋되지 않은 변경 사항을 포함합니다.
- **`--unpushed`**: 푸시되지 않은 변경 사항을 포함합니다.
- **`--untracked`**: 추적되지 않은 파일을 포함합니다.

  > 예시: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 예시: `npx intlayer fill --uncommitted --unpushed --untracked`

**AI 옵션:**

- **`--model [model]`**: 번역에 사용할 AI 모델 (기본값: `claude-haiku-5-5`). 자체 API 키를 사용하거나 `ollama` / `lmstudio`를 사용할 때만 적용됩니다.
- **`--provider [provider]`**: 번역에 사용할 AI 제공자. 기본값은 구성의 `ai.provider`이며, 없으면 `anthropic`입니다.
- **`--temperature [temperature]`**: AI 모델의 온도 설정.
- **`--api-key [apiKey]`**: AI 서비스에 사용할 API 키 제공.
- **`--custom-prompt [prompt]`**: 번역 지침을 위한 커스텀 프롬프트 제공.
- **`--application-context [applicationContext]`**: AI 번역에 추가 컨텍스트 제공.
- **`--data-serialization [dataSerialization]`**: Intlayer의 AI 기능에 사용할 데이터 직렬화 형식. 옵션: `json` (표준, 신뢰할 수 있음), `toon` (토큰 적음, 일관성 낮음).

  > 예시: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**환경 변수 옵션:**

- **`-e, --env`**: 환경을 지정합니다 (예: `development`, `production`).
- **`--env-file [envFile]`**: 변수를 로드할 사용자 정의 환경 파일을 제공합니다.

  > 예시: `npx intlayer fill --env-file .env.production.local`

  > 예시: `npx intlayer fill --env production`

**구성 옵션:**

- **`--base-dir`**: 프로젝트의 기본 디렉토리를 지정합니다.

  > 예시: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: 캐시를 비활성화합니다.

  > 예시: `npx intlayer fill --no-cache`

- **`--ci`**: 모노레포의 모든 Intlayer 프로젝트에서 명령어를 실행합니다(프로젝트 디렉터리 안에서 실행하면 해당 프로젝트만). 프로젝트별 자격 증명은 프로젝트 경로를 `{ "clientId", "clientSecret" }`에 매핑하는 JSON 객체인 `INTLAYER_PROJECT_CREDENTIALS`를 통해 주입할 수 있습니다.

  > 예시: `npx intlayer fill --ci`

**준비 옵션:**

- **`--build`**: 채우기 전에 사전 빌드를 강제하며, `--build false`는 건너뜁니다. 플래그가 없으면 빌드 캐시를 사용합니다.

- **`--skip-metadata`**: 사전의 누락된 메타데이터(설명, 제목, 태그) 채우기를 건너뜁니다.

- **`--no-component-context`**: 컴파일러가 추출한 사전의 소스 컴포넌트를 AI에 전송하지 않습니다. 기본적으로 컴포넌트 코드(30,000자로 잘림)가 컨텍스트로 번역 요청에 첨부됩니다.

**로그 옵션:**

- **`--verbose`**: 디버깅을 위한 상세 로그를 활성화합니다. (CLI 기본값은 true)

## Claude Code, Codex 또는 OpenCode로 번역하기

코딩 에이전트에 이미 로그인되어 있다면 `intlayer fill`이 그 에이전트로 번역할 수 있습니다. API 키는 필요 없습니다:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

기본값으로 사용하려면 설정에서 provider를 지정하세요:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- 에이전트 CLI를 설치하고 로그인한 다음, 프로젝트에 `@intlayer/ai`를 설치하세요.
- Intlayer는 사용자의 머신에서 CLI를 실행할 뿐, 인증 정보를 읽지 않습니다. 사용량은 본인 계정과 그 한도에 집계됩니다.
- `claude-code`는 기본으로 `haiku` 모델을 사용하고, `codex`와 `opencode`는 자체 기본 모델을 사용합니다. `--model`로 변경할 수 있습니다.
- 환경에 `ANTHROPIC_API_KEY`가 설정되어 있으면 Claude Code는 구독 대신 그 키를 사용합니다.
- 이 provider들은 CLI에서만 동작하며 Studio에서는 사용할 수 없습니다. `--temperature`는 적용되지 않습니다.

## 예시:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

이 명령어는 `src/home/` 디렉토리 내 모든 콘텐츠 선언 파일에 대해 Claude Haiku 5.5 모델을 사용하여 영어에서 프랑스어 및 스페인어로 콘텐츠를 번역합니다.

## 자주 묻는 질문

<FAQ>

<Question title="intlayer fill로 번역하려면 Intlayer 계정이 필요한가요?">

아니요. 직접 발급한 AI provider 키(`--api-key` 또는 설정의 `ai.apiKey`)가 있고 `@intlayer/ai` 패키지가 설치되어 있으면, 번역은 사용자의 머신에서 실행되며 비용은 provider에 지불합니다. Ollama는 키가 필요 없습니다. 로컬 키가 없으면 명령이 Intlayer 백엔드를 거치며, 이때는 Studio 인증 정보가 필요합니다(`npx intlayer login`).

</Question>

<Question title="intlayer fill은 어떤 AI provider를 지원하나요?">

기본값은 Anthropic입니다. `ai.provider` 또는 `--provider`를 OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI 또는 Ollama를 통한 로컬 모델 등으로 설정할 수도 있습니다. 허용되는 모든 값은 [설정 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)에 정리되어 있습니다. 모델은 `ai.model` 또는 `--model`로 선택합니다.

</Question>

<Question title="pull request에서 변경된 콘텐츠만 번역하려면 어떻게 하나요?">

`--git-diff`와 함께 `fill`을 실행하세요. 기준 ref와 현재 ref 사이에 변경 사항이 있는 dictionary만 대상으로 하며, 기본값은 `origin/main`과 `HEAD`입니다:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

CI에서는 base 브랜치를 사용할 수 있도록 git 히스토리를 충분히 fetch하세요.

</Question>

</FAQ>
