---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App: 풀 리퀘스트 번역 자동화"
description: "Intlayer GitHub App을 설치하면 풀 리퀘스트에서 누락된 콘텐츠를 번역하고, 필수 로케일을 확인하고, Intlayer Studio의 편집 내용을 저장소에 커밋할 수 있습니다."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - 자동 번역
  - CI/CD
  - Intlayer
  - 현지화
  - 개발 도구
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "초기 이력"
author: aymericzip
---

# GitHub App: 풀 리퀘스트 번역 자동화

[Intlayer GitHub App](https://github.com/apps/intlayer-i18n)은 저장소를 Intlayer에 연결합니다. 설치하면 다음을 수행합니다.

- 콘텐츠를 번역하고 확인하는 workflow가 담긴 풀 리퀘스트를 엽니다.
- 팀원의 GitHub 계정에 의존하지 않고 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)가 선택한 저장소에 커밋할 수 있게 합니다.

코드 빌드는 Intlayer 서버가 아니라 사용자의 GitHub Actions에서 실행됩니다.

## 앱 설정하기

<Steps>

<Step number={1} title="저장소 준비하기">

기본 브랜치에 `intlayer.config` 파일이 있어야 합니다. 아직 없다면 다음을 실행하세요.

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

앱을 먼저 설치해도 됩니다. 파일이 기본 브랜치에 추가되면 앱이 풀 리퀘스트를 엽니다.

</Step>

<Step number={2} title="앱 설치하기">

앱은 GitHub에 있는 앱 페이지에서 설치합니다. 이 페이지는 Intlayer의 소스 코드 저장소가 아니며, 컴퓨터나 의존성에는 아무것도 추가되지 않습니다.

1. [Intlayer 앱 페이지](https://github.com/apps/intlayer-i18n)를 열고 **Install**을 클릭합니다.
2. 계정 또는 조직을 선택합니다.
3. **Only select repositories**를 선택한 다음 Intlayer를 사용하는 저장소를 선택합니다.
4. **Install**을 클릭합니다.

GitHub은 앱에 이 저장소들에 대한 접근 권한만 부여합니다. 그런 다음 앱은 `intlayer.config` 파일이 있는 각 저장소에서 풀 리퀘스트를 엽니다.

조직에서는 소유자가 설치를 승인해야 할 수 있습니다.

</Step>

<Step number={3} title="AI 키 추가하기">

번역 workflow에는 AI 접근 권한이 필요합니다. 저장소에서 **Settings → Secrets and variables → Actions**를 열고 다음 중 하나를 추가하세요.

- `AI_API_KEY`: AI 프로바이더의 키입니다. 기본값은 OpenAI입니다. 다른 프로바이더를 사용하려면 `intlayer-fill.yml`에서 `AI_PROVIDER`와 `AI_MODEL`을 변경하세요.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: [Studio 액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md)입니다. `intlayer-fill.yml`에서 해당 줄의 주석도 해제하세요.

키가 없으면 번역 단계를 건너뛰고 workflow는 성공 상태를 유지합니다.

</Step>

<Step number={4} title="풀 리퀘스트 머지하기">

앱이 **ci: add Intlayer workflows**라는 풀 리퀘스트를 엽니다. 검토한 후 머지하세요. 다음 파일이 추가됩니다.

| 파일                                  | 풀 리퀘스트마다                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | 누락된 콘텐츠를 번역하고 브랜치에 커밋합니다                                                                               |
| `.github/workflows/intlayer-test.yml` | [필수 로케일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)에 번역이 누락되면 실패합니다 |

명령어는 사용 중인 패키지 매니저와, 모노레포라면 그 구조에 맞춰집니다. 이미 있는 파일은 변경되지 않습니다.

</Step>

<Step number={5} title="저장소를 Studio에 연결하기" isOptional={true}>

Studio가 편집 내용을 저장소에 커밋하거나 콘텐츠가 변경될 때 파이프라인을 실행하게 하려면 이 단계를 진행하세요.

1. [/projects#repository](https://studio.intlayer.org/projects#repository)를 열고 **GitHub**를 클릭합니다.
2. 저장소를 선택합니다. GitHub 계정에 해당 저장소의 쓰기 권한이 있어야 합니다.
3. **Studio 편집 내용을 저장소에 커밋** 등 원하는 옵션을 켭니다.

<StudioView page="projects#repository" highlight="provider" />

앱을 설치하기 전에 저장소를 연결했다면 연결을 끊고 다시 연결하세요. 그러면 Studio가 GitHub 계정 대신 앱을 사용합니다.

</Step>

</Steps>

## 작동 확인하기

기본 언어로만 텍스트를 추가하는 풀 리퀘스트를 여세요. **Intlayer Fill**이 누락된 번역을 브랜치에 커밋합니다.

## 권한

| 권한              | 접근         | 용도                                                                  |
| ----------------- | ------------ | --------------------------------------------------------------------- |
| **Contents**      | 읽기 및 쓰기 | 설정을 찾고 콘텐츠를 커밋                                             |
| **Pull requests** | 읽기 및 쓰기 | 설정 풀 리퀘스트를 열고, 브랜치가 보호된 경우 Studio 편집 내용을 제안 |
| **Workflows**     | 읽기 및 쓰기 | workflow 파일 추가                                                    |
| **Metadata**      | 읽기 전용    | GitHub이 모든 앱에 요구함                                             |

선택한 저장소를 변경하거나 앱을 제거하려면 GitHub에서 **Settings → Applications → Installed GitHub Apps**를 여세요. 조직의 경우 조직의 **Settings → GitHub Apps**를 여세요.

## 자주 묻는 질문

<FAQ>

<Question title="앱이 풀 리퀘스트를 열지 않은 이유는 무엇인가요?">

다음의 경우 앱은 아무 작업도 하지 않습니다.

- 기본 브랜치에 `intlayer.config` 파일이 없는 경우
- 두 workflow 파일이 이미 있는 경우
- 이전에 이 풀 리퀘스트를 연 적이 있는 경우(닫았더라도 해당)

마지막 경우에는 `npx intlayer init ci`로 workflow를 직접 추가하세요.

</Question>

<Question title="GitHub Actions에서 Intlayer를 사용하려면 앱이 필요한가요?">

아니요. `npx intlayer init ci`가 같은 workflow를 작성합니다. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)를 참고하세요.

</Question>

<Question title="GitLab, Bitbucket, Codeberg에서도 작동하나요?">

앱은 GitHub 전용입니다. 다른 프로바이더에서는 `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`를 사용하세요.

</Question>

<Question title="번역 후 풀 리퀘스트가 체크를 기다리는 이유는 무엇인가요?">

**Intlayer Fill**의 커밋은 workflow를 다시 시작하지 않습니다. 브랜치에 체크가 필수라면 풀 리퀘스트에 커밋을 하나 더 푸시하여 실행하세요.

</Question>

</FAQ>

## 관련 문서

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)
- [Studio 프로젝트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md)
- [CLI로 번역 채우기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
