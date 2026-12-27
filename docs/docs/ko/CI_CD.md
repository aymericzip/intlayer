---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "번역을 위한 Intlayer CI/CD 통합"
description: 자동화된 콘텐츠 관리 및 배포를 위해 Intlayer를 CI/CD 파이프라인에 통합하는 방법을 알아보세요.
keywords:
  - CI/CD
  - 지속적 통합
  - 지속적 배포
  - 자동화
  - 국제화
  - 문서화
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 기록"
author: aymericzip
---

# CI/CD 파이프라인에서 번역 자동 생성

Intlayer는 콘텐츠 선언 파일에 대한 번역을 자동으로 생성할 수 있도록 합니다. 워크플로우에 따라 이를 달성하는 여러 가지 방법이 있습니다.

## 목차

<TOC/>

## CI 파이프라인에서

`intlayer init ci`는 모든 pull request 또는 merge request에서 실행되는 두 개의 job을 작성합니다.

- **fill**은 pull request에서 누락된 콘텐츠를 AI로 번역한 뒤 브랜치에 커밋합니다.
- **test**는 필수 로케일에 번역이 누락되면 실패합니다.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

GitHub에서는 [Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/github_app.md)이 이 파일들을 풀 리퀘스트로 제안할 수도 있습니다.

프로바이더는 `origin` 리모트에서 결정됩니다. `--provider <github|gitlab|bitbucket|codeberg>`로 지정할 수 있습니다.

| 프로바이더                  | 파일                                                                           |
| --------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions              | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI(self-hosted 포함) | `.gitlab/intlayer.gitlab-ci.yml`, 다음에서 include: `.gitlab-ci.yml`           |
| Bitbucket Pipelines         | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)  | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

기존 `.gitlab-ci.yml` 또는 `bitbucket-pipelines.yml`은 절대 수정되지 않으며, 명령어가 추가할 줄을 출력합니다.

### 파이프라인에 AI 액세스 권한 부여

저장소의 시크릿 또는 변수에 다음 중 하나를 추가하세요.

- `AI_API_KEY`: 직접 발급한 AI 프로바이더 키입니다. `AI_PROVIDER`와 `AI_MODEL`로 모델을 선택합니다.
- `INTLAYER_CLIENT_ID`와 `INTLAYER_CLIENT_SECRET`: [Studio 액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md)입니다. GitHub와 Codeberg에서는 workflow의 해당 줄 주석도 해제하세요.

추가 위치:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. "Protect variable"은 체크하지 마세요.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### GitLab이 번역을 push하도록 허용

GitLab job에는 push 권한이 필요합니다. Settings → CI/CD → Job token permissions에서 Git push 요청을 허용하거나, `write_repository` scope를 가진 project access token을 담은 `INTLAYER_GIT_TOKEN` 변수를 추가하세요.

### 컨텍스트로서의 컴포넌트 코드

job은 코드의 checkout에서 실행되므로 `intlayer fill`은 로컬에서처럼 [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)가 추출한 컴포넌트의 소스를 AI에 보냅니다. 컴포넌트를 수정하는 것만으로 해당 딕셔너리가 선택됩니다. 끄려면 명령어에 `--no-component-context`를 추가하세요.

> 모노레포에서 `--ci`는 저장소의 모든 Intlayer 프로젝트에서 각 명령어를 실행합니다.

> `--git-diff`는 대상 브랜치 이후 변경된 콘텐츠만 선택하며, 브랜치는 `--git-diff-base`로 지정합니다(기본값 `origin/main`).

- [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)

## Studio 사용하기

Intlayer를 사용하면 로컬에서는 단일 로케일만 선언하고 모든 번역은 Studio를 통해 원격으로 관리하는 워크플로우를 채택할 수 있습니다. 이를 통해 콘텐츠와 번역이 코드베이스와 완전히 분리되어 콘텐츠 편집자에게 더 많은 유연성을 제공하며, 핫 콘텐츠 리로딩이 가능해져(변경 사항 적용을 위해 애플리케이션을 다시 빌드할 필요 없음) 편리합니다.

<StudioView page="translate" />

### 예제 구성

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // 선택 로케일은 원격에서 관리됩니다
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Studio를 사용하는 경우의 자격 증명
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // 일관된 번역 생성을 돕습니다
  },
};

export default config;
```

Studio에 대해 더 알아보려면 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)를 참조하세요.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

## Husky 사용하기

[Husky](https://typicode.github.io/husky/)를 사용하여 로컬 Git 워크플로우에 번역 생성 과정을 통합할 수 있습니다.

### 예제 구성

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // 선택 로케일은 원격에서 관리됩니다
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // 일관된 번역 생성을 돕습니다
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # 딕셔너리를 최신 상태로 유지하기 위해
npx intlayer fill --unpushed --mode complete    # 누락된 콘텐츠만 채우며 기존 콘텐츠는 업데이트하지 않습니다
```

> Intlayer CLI 명령어 및 사용법에 대한 자세한 내용은 [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)를 참조하세요.

- [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)

> 저장소에 여러 앱이 있고 각각 별도의 intlayer 인스턴스를 사용하는 경우, `--base-dir` 인수를 다음과 같이 사용할 수 있습니다:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## 자주 묻는 질문

<FAQ>

<Question title="fill 작업이 번역을 커밋했는데도 Intlayer test 검사가 계속 실패하는 이유는 무엇인가요?">

GitHub Actions에서는 pull request에서 fill 워크플로와 test 워크플로가 동시에 시작되므로, test 작업은 번역이 추가되기 전의 커밋을 검사합니다. 봇의 커밋 메시지에는 `[skip ci]`가 포함되어 있어 새 실행이 시작되지 않습니다. fill이 push를 마친 뒤 test 작업을 다시 실행하거나, 브랜치에 다른 커밋을 push하세요.

</Question>

<Question title="fork에서 올린 pull request에서는 왜 Intlayer fill 워크플로가 실행되지 않나요?">

생성된 GitHub 워크플로는 의도적으로 fork를 건너뜁니다. fork에서 올린 pull request는 저장소의 secrets에 접근할 수 없고, 작업의 push를 받을 수도 없기 때문입니다. test 워크플로에는 AI 키가 필요하지 않습니다. 기여자의 콘텐츠를 번역하려면 메인 저장소의 브랜치에서 `intlayer fill`을 직접 실행하세요.

</Question>

<Question title="CI 작업은 pull request마다 프로젝트 전체를 번역하나요?">

아니요. 생성되는 명령은 대상 브랜치와 비교하는 `intlayer fill --git-diff --mode complete`입니다. pull request에서 변경된 콘텐츠만 선택하고, 기존 번역은 다시 쓰지 않은 채 누락된 번역만 채웁니다. 다른 필터는 [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 참조하세요.

</Question>

</FAQ>
