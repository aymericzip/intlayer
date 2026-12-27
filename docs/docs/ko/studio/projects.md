---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio 프로젝트 관리: 환경, Git, 설정"
description: "Intlayer Studio 프로젝트를 만들고, 언어와 애플리케이션 URL을 변경하고, 환경을 추가하고, Git 저장소를 연결하고, AI를 설정하고, 프로젝트를 삭제하세요."
keywords:
  - 프로젝트
  - 환경
  - Git 저장소
  - 구성
  - Webhook
  - 자동 채우기
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Intlayer Studio에서 프로젝트 관리

프로젝트에는 한 애플리케이션의 콘텐츠, 액세스 키, 구성이 담깁니다.

애플리케이션마다 프로젝트를 하나씩 두면 분석, 기능 플래그, 액세스 키가 분리됩니다. 프로젝트끼리 [사전을 공유](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#projectids-string)할 수 있습니다.

**위치:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). 선택한 프로젝트의 설정이 표시되며 섹션은 사이드바에 있습니다. 선택한 프로젝트가 없으면 프로젝트 목록이 표시됩니다. 목록으로 돌아가려면 사이드바의 **모든 프로젝트로 돌아가기**를 클릭하세요.

## 목차

<TOC/>

## 프로젝트 찾기

목록에서 이름으로 검색한 다음 프로젝트를 클릭해 엽니다. 다른 페이지에서 전환하려면 상단 바의 프로젝트 메뉴를 여세요.

이름 옆의 로고는 프로젝트의 framework입니다. TanStack Start의 경우에는 UI 라이브러리인 React 또는 Solid입니다. Studio는 애플리케이션 URL이 설정되거나 변경될 때 이를 감지하고 프로젝트의 스크린샷을 찍습니다. 반면 [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/configuration.md)는 `package.json`에서 읽습니다. 그때까지 Studio는 이름의 첫 글자를 표시합니다.

## 프로젝트 만들기

목록에서 **프로젝트 만들기**를 클릭하거나, 상단 바의 프로젝트 메뉴를 열고 **새 프로젝트 만들기**를 클릭합니다. 그런 다음 다음 중 하나를 선택합니다.

- **Git 저장소 가져오기**: Studio가 `intlayer.config`를 찾아 이를 바탕으로 프로젝트를 만듭니다.
- **빈 프로젝트로 시작하기**: 이름을 입력합니다.

저장소 형식의 이름은 읽기 쉬운 이름으로 바뀝니다. `intlayer-vite-react-template`은 **Intlayer Vite React Template**이 됩니다. 프로젝트 이름을 바꾸려면 [/projects#general](https://studio.intlayer.org/projects#general)을 여세요.

프로젝트 수는 [플랜](https://studio.intlayer.org/pricing)에 따라 다릅니다. 다음으로 [액세스 키를 만들어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md) 애플리케이션을 연결하세요.

## 구성 변경

**위치:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

이 섹션에는 프로젝트의 언어, 애플리케이션 URL, AI 설정이 있습니다. 업데이트하는 방법:

- [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/configuration.md)로 코드에서 push합니다.
- 프로젝트 관리자는 섹션의 버튼을 사용합니다: **구성 편집**, **구성 파일 업로드** 또는 **저장소에서 가져오기**. 프로젝트에 구성이 생기면 나타납니다.

<StudioView page="projects#configuration" highlight="locales" />

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/content.md#사이트에서-콘텐츠-편집)를 사용하려면 애플리케이션 URL이 필요합니다.

## 환경 사용

**위치:** [/projects#general](https://studio.intlayer.org/projects#general)의 **환경**

환경마다 자체 콘텐츠를 가집니다. `production`은 항상 존재하며 삭제할 수 없습니다. 환경의 생성, 마이그레이션, 삭제는 프로젝트 관리자만 할 수 있습니다.

- **생성**: **환경 추가**를 클릭하고 `staging` 같은 이름을 입력한 다음 **생성**을 클릭합니다.
- **전환**: 목록에서 선택하거나 상단 바의 환경 메뉴를 사용합니다.
- **URL 설정**: 연필 아이콘을 클릭하고 앱이 실행되는 위치를 입력합니다. 예: `https://my-app-staging.vercel.app`. 그러면 분석, 비주얼 에디터, 공개 키를 사용하는 브라우저 요청이 해당 도메인에서 작동합니다. URL이 없으면 환경은 프로젝트의 URL을 사용합니다.
- **콘텐츠 복사**: **마이그레이션**을 클릭하고 원본과 대상을 선택한 다음 복사할 항목을 고릅니다. **누락된 것만 채우기**는 대상의 기존 콘텐츠를 유지하고, **모두 덮어쓰기**는 교체합니다.
- **삭제**: 휴지통 아이콘을 클릭한 다음 버튼을 길게 눌러 확인합니다. 환경의 콘텐츠와 설정이 사라집니다.

CLI에서 `--env staging`은 `.env.staging`을 불러옵니다.

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging`은 `auth.applicationURL`을 포함한 구성을 해당 환경에 저장합니다. 프로젝트 설정은 바뀌지 않습니다.

<StudioView page="projects#general" highlight="environments" />

## AI 및 자동 채우기 설정

**위치:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **OpenRouter 사용**: 자체 OpenRouter 키와 모델로 AI 기능을 실행합니다. 이 경우 플랜의 AI 크레딧을 더 이상 사용하지 않습니다.
- **푸시 시 자동 채우기**: 사전이 변경되면 누락된 콘텐츠를 자동으로 번역합니다.

<StudioView page="projects#ai" highlight="auto-fill" />

코드베이스에서 번역하려면 [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)을 참고하세요.

## Git 저장소 연결

**위치:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio는 GitHub, GitLab(self-hosted 포함), Bitbucket, Codeberg, Gitee를 지원합니다. provider를 클릭하세요. 계정이 아직 연결되지 않았으면 인증 페이지가 바로 열립니다. 그런 다음 저장소를 선택합니다. Intlayer 구성 파일이 하나뿐이면 Studio가 묻지 않고 사용합니다.

연결한 후 프로젝트에 [액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md)가 없으면 생성하라는 대화 상자가 표시됩니다.

다음 작업도 할 수 있습니다.

- **브랜치 변경**: 연결된 저장소에서 **브랜치**를 편집한 다음 **저장**을 클릭합니다. 브랜치에 구성 파일이 있어야 합니다.
- **Studio 편집 내용을 저장소에 커밋**: `hybrid` location의 사전을 Studio에서 편집하면 해당 `.content` 파일이 업데이트되고 커밋됩니다.
- **컴포넌트 코드를 번역 컨텍스트로 사용**: Studio가 [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)로 추출된 사전을 번역할 때 AI는 저장소의 컴포넌트 소스를 받아 각 텍스트가 어디에 표시되는지 파악합니다. CSS 클래스는 제거되고 감지된 secret은 가려집니다. 기본적으로 켜져 있습니다.
- **CI 구성**: 저장소에 CI workflow가 있는지 확인하고, 콘텐츠가 변경될 때 애플리케이션을 build하는 workflow를 추가합니다.
- **웹훅 추가**: 콘텐츠가 변경되면 Vercel, Netlify 또는 자체 파이프라인을 호출합니다.

<StudioView page="projects#repository" highlight="provider" />

[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)를 참고하세요.

## 프로젝트 사용량 확인

**위치:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **AI 사용량**: 최근 7일, 30일 또는 90일의 크레딧, 토큰, 요청을 일별로 보여 줍니다. 자체 AI 키를 사용한 호출은 토큰에는 집계되지만 크레딧에는 집계되지 않습니다.
- **기능**, **모델**, **액세스 키**로 사용량을 나눠 볼 수 있습니다. 구성원은 자신이 만든 액세스 키만 볼 수 있습니다.
- **멤버**는 각 멤버의 사용량을 관리자에게만 보여 줍니다.
- **스토리지**: 프로젝트의 데이터베이스 테이블과 asset의 크기, 그리고 조직 플랜에 남은 용량입니다. 셀프 호스팅 인스턴스에는 스토리지 제한이 없으므로 숨겨집니다.

조직 관리자는 **프로젝트**에서 **조직**으로 전환해 모든 프로젝트를 함께 볼 수 있습니다.

<StudioView page="projects#usage" />

## 프로젝트 삭제

> [!WARNING]
> 이 작업은 되돌릴 수 없습니다. 모든 환경에서 프로젝트의 모든 항목이 삭제됩니다: 사전, 태그, asset과 그 파일, 데이터베이스 테이블, 기능 플래그, 실험, 분석, 액세스 키, 설정.

이 섹션은 프로젝트 관리자에게만 표시됩니다.

1. [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)을 열고 **프로젝트 삭제**를 클릭합니다.
2. 프로젝트와 함께 삭제되는 항목 목록을 확인합니다.
3. 프로젝트 이름을 입력하거나, 버튼으로 복사해 붙여 넣습니다.
4. **삭제**를 길게 눌러 확인합니다.

다른 프로젝트와 공유하는 사전은 유지되며 이 프로젝트에서만 제거됩니다. 프로젝트 멤버의 계정도 유지됩니다.

<StudioView page="projects#danger-zone" highlight="delete" />

## 유용한 링크

- [Studio에서 모든 기능 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md)
- [액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md)
- [멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md)
- [구성 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
