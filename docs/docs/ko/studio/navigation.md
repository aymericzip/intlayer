---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Studio 내비게이션: 모든 페이지와 설정 위치"
description: "작업별로 알맞은 Intlayer Studio URL을 찾으세요. 액세스 키 생성, 멤버 추가, 사전 관리, 환경 전환, 플랜 변경, 계정 삭제."
keywords:
  - Intlayer Studio
  - 내비게이션
  - 대시보드
  - 액세스 키
  - 멤버
  - 사전
  - 계정 설정
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer Studio 내비게이션

[Intlayer Studio](https://studio.intlayer.org)에서 작업별로 바로 열 수 있는 URL입니다.

셀프 호스팅인가요? `https://studio.intlayer.org`를 사용 중인 URL로 바꾸세요. 경로는 같습니다.

## 목차

<TOC/>

## 시작하기 전에: 조직, 프로젝트, 환경

Studio에는 세 가지 수준이 있습니다.

- **조직**에는 멤버, 플랜, 프로젝트가 속합니다.
- **프로젝트**에는 한 애플리케이션의 콘텐츠, 액세스 키, 구성이 담깁니다.
- **환경**(`production`, `staging`…)은 프로젝트 콘텐츠의 자체 버전을 가집니다.

Studio URL에는 프로젝트 이름이 포함되지 않습니다. **각 페이지는 상단 바에서 선택한 조직, 프로젝트, 환경을 보여 줍니다.** 링크를 열었는데 다른 콘텐츠가 보이면 이 선택부터 확인하세요.

<StudioView page="overview" highlight="projects" />

## 작업별 페이지 찾기

### 계정

| 하고 싶은 일                    | 이동할 곳                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------- |
| 로그인                          | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| 계정 만들기                     | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| 잊은 비밀번호 재설정            | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| 이름, 아바타, 비밀번호 변경     | [/profile](https://studio.intlayer.org/profile)                                 |
| 2FA 켜기 또는 패스키 추가       | [/profile](https://studio.intlayer.org/profile)                                 |
| GitHub, GitLab 또는 Google 연결 | [/profile](https://studio.intlayer.org/profile), **연결된 계정**                |
| 내 계정 삭제                    | [/profile](https://studio.intlayer.org/profile), 하단의 **계정 삭제**           |

[계정 관리](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/account.md)를 참고하세요.

### 프로젝트

| 하고 싶은 일                     | 이동할 곳                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------- |
| 프로젝트 생성, 열기, 이름 변경   | [/projects](https://studio.intlayer.org/projects)                             |
| 액세스 키 생성, 새로 고침, 삭제  | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| 프로젝트에 멤버 추가, 접근 제한  | [/projects#members](https://studio.intlayer.org/projects#members)             |
| 언어 또는 애플리케이션 URL 변경  | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| 환경 생성, 마이그레이션, 삭제    | [/projects#general](https://studio.intlayer.org/projects#general)             |
| 내 AI 키 사용, 자동 채우기 켜기  | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Git 저장소, CI 또는 webhook 연결 | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| 일별 AI 사용량 및 스토리지 확인  | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| 프로젝트 삭제                    | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

[프로젝트 관리](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md)와 [액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md)를 참고하세요.

### 조직

| 하고 싶은 일                | 이동할 곳                                                                         |
| --------------------------- | --------------------------------------------------------------------------------- |
| 조직 이름 변경              | [/organization#general](https://studio.intlayer.org/organization#general)         |
| 멤버 초대, 제거, 역할 변경  | [/organization#members](https://studio.intlayer.org/organization#members)         |
| 플랜 변경, 청구서 확인      | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| AI 크레딧과 스토리지 확인   | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| SSO 설정                    | [/organization#security](https://studio.intlayer.org/organization#security)       |
| 자체 provider로 이메일 발송 | [/organization#email](https://studio.intlayer.org/organization#email)             |
| 조직 삭제                   | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

[멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md)과 [조직 관리](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/organization.md)를 참고하세요.

### 콘텐츠

| 하고 싶은 일                                | 이동할 곳                                             |
| ------------------------------------------- | ----------------------------------------------------- |
| 번역 진행률 확인                            | [/](https://studio.intlayer.org), **개요** 페이지     |
| 사전 생성, 편집, 삭제                       | [/dictionary](https://studio.intlayer.org/dictionary) |
| 사전 하나 열기                              | `/dictionary/<dictionary-key>`                        |
| 여러 사전을 나란히 번역                     | [/translate](https://studio.intlayer.org/translate)   |
| 내 사이트에서 직접 편집                     | [/editor](https://studio.intlayer.org/editor)         |
| 컬렉션 관리                                 | [/collection](https://studio.intlayer.org/collection) |
| 변형 관리                                   | [/variants](https://studio.intlayer.org/variants)     |
| 태그로 AI에 지침 제공                       | [/tags](https://studio.intlayer.org/tags)             |
| AI가 따르는 용어집 설정                     | [/glossary](https://studio.intlayer.org/glossary)     |
| 이미지 업로드                               | [/assets](https://studio.intlayer.org/assets)         |
| 테이블과 레코드 둘러보기                    | [/database](https://studio.intlayer.org/database)     |
| 레코드 가져오기 또는 내보내기               | `/database/<table>`                                   |
| 다른 목록을 JSON으로 가져오기 또는 내보내기 | 도구 모음의 **JSON 가져오기** 및 **JSON 내보내기**    |
| 테이블 schema 보기                          | `/database/<table>/schema`                            |
| 테이블 비우기 또는 삭제                     | `/database/<table>/settings`                          |

[콘텐츠 관리](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/content.md)와 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md)를 참고하세요.

### 릴리스 및 측정

| 하고 싶은 일                 | 이동할 곳                                                                   | 가이드                                                                                                            |
| ---------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 기능 플래그 전환             | [/flags](https://studio.intlayer.org/flags)                                 | [기능 플래그](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md)                     |
| A/B 테스트 확인 또는 시작    | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)                         |
| A/B 테스트 만들기            | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)                         |
| 방문자, 페이지, 언어 확인    | [/analytics](https://studio.intlayer.org/analytics)                         | [분석](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md)                                |
| `track()`으로 보낸 목표 확인 | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [분석](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md)                                |
| 전환 퍼널 만들기             | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [분석](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#퍼널)                           |
| 분석 데이터 삭제             | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [분석](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#데이터-삭제)                    |
| A/B 테스트 결과 초기화       | `/experiments/<experiment-key>/setup`                                       | [A/B 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md#실행-중인-실험-변경하기) |
| 사이트의 i18n SEO 문제 스캔  | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                   |
| GitHub 저장소 온라인 편집    | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                   |

## 인터페이스 둘러보기

### 상단 바

- **조직, 프로젝트, 환경 메뉴**: 서로 전환하거나 조직 또는 프로젝트를 만듭니다. 환경 메뉴는 프로젝트에 환경이 여러 개일 때만 열립니다.
- **애플리케이션 메뉴**: `auth.applicationURL`에 URL이 여러 개 있으면 표시됩니다. 비주얼 에디터, 스캐너, 사이트 방문 링크가 열 URL을 선택합니다. Analytics에는 자체 도메인 필터가 있습니다.
- **검색**(`Ctrl + K` 또는 `⌘ K`): 페이지, 사전, 데이터베이스 테이블, 태그를 열고 테마를 변경합니다.
- **사용량 링**: 남은 AI 크레딧과 스토리지.
- **AI 어시스턴트**: 프로젝트에 대한 질문에 답하고, 사용자가 먼저 승인하면 변경 작업을 수행합니다.

페이지 제목 옆의 정보 아이콘(**이 페이지 정보**)을 클릭하면 페이지의 용도를 확인하고 가이드를 열 수 있습니다.

Studio의 언어와 테마는 페이지 하단에 있습니다.

<StudioView page="assistant" />

### 사이드바

사이드바는 페이지를 **콘텐츠**, **개발**, **인사이트**, **설정**으로 묶습니다.

- **모든 프로젝트로 돌아가기**를 클릭하면 현재 프로젝트에서 나와 목록을 봅니다. 거기에서 **모든 조직으로 돌아가기**를 누르면 조직 목록이 표시됩니다.
- 하단의 이메일을 클릭해 프로필을 열거나, 다른 계정을 추가하거나, 로그아웃합니다.
- 사전, 태그, 테이블 또는 에디터 페이지에 마우스를 올리고 **더 많은 작업**을 열어 고정하거나 이름을 바꿉니다. 항목을 드래그해 순서를 바꿀 수 있습니다.
- 사전, 태그, 테이블 또는 데이터베이스 레코드를 열고 핀 아이콘(**사이드바에 고정**)을 클릭하면 사이드바에 유지됩니다.
- `Alt + ←`를 누르면 사이드바가 접힙니다.

<StudioView page="dictionary" />

### 숨겨진 섹션 표시

기본적으로 숨겨진 섹션:

| 섹션                                        | 표시 방법                                                                                                                                                         |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 데이터베이스, 변형, 기능 플래그, A/B 테스트 | push한 설정에 선언되어 있으면 표시됩니다. 더 일찍 표시하려면 설정 아이콘(**표시할 섹션**)을 클릭하세요.                                                           |
| 컬렉션, 태그                                | 사전에서 사용하면 표시됩니다. 더 일찍 표시하려면 **표시할 섹션**을 사용하세요.                                                                                    |
| 용어집                                      | 처음에는 항상 숨겨져 있습니다. 표시하려면 **표시할 섹션**을 사용하세요.                                                                                           |
| 편집기                                      | push한 설정에서 `editor.enabled`가 `true`이면 표시됩니다. 더 일찍 표시하려면 **표시할 섹션**을 사용하세요.                                                        |
| IDE                                         | [/projects#repository](https://studio.intlayer.org/projects#repository)에서 GitHub 저장소를 연결하면 표시됩니다. 더 일찍 표시하려면 **표시할 섹션**을 사용하세요. |
| 자산                                        | 프로젝트에 asset이 있으면 표시됩니다. 첫 asset을 업로드하려면 **표시할 섹션**을 사용하세요.                                                                       |
| 스캐너                                      | 프로젝트의 애플리케이션 URL이 공개되어 있으면 표시됩니다. `localhost` URL은 스캔할 수 없습니다.                                                                   |
| 분석                                        | push한 설정에서 `@intlayer/analytics`가 활성화되어 있거나 방문이 수집되면 표시됩니다. 더 일찍 표시하려면 **표시할 섹션**을 사용하세요.                            |

**사전**과 **번역**은 기본으로 표시됩니다. 숨기려면 **표시할 섹션**에서 선택을 해제하세요.

`npx intlayer config push`를 실행하면 `intlayer.config.ts`를 기준으로 이 기본값이 업데이트됩니다. 그 후에도 **표시할 섹션**에서 원하는 섹션을 선택하거나 해제할 수 있습니다. push로 기본값이 바뀔 때까지 브라우저가 선택을 기억합니다.

역할에 따라 섹션이 숨겨질 수도 있습니다. 데이터베이스, 기능 플래그, A/B 테스트는 해당 읽기 권한이 필요합니다.

## 자주 묻는 질문

<FAQ>

<Question title="/projects가 목록 대신 한 프로젝트의 설정을 여는 이유는 무엇인가요?">

프로젝트가 선택되어 있기 때문입니다. 목록을 보려면 사이드바 상단의 **모든 프로젝트로 돌아가기**를 클릭하세요.

</Question>
<Question title="링크를 열었는데 프로젝트 또는 조직 페이지로 이동하는 이유는 무엇인가요?">

해당 페이지는 프로젝트가 필요한데 선택된 프로젝트가 없습니다. 조직을 선택하고 프로젝트를 선택한 다음 링크를 다시 여세요.

</Question>
<Question title="버튼이 비활성화되거나 섹션이 보이지 않는 이유는 무엇인가요?">

현재 역할로는 해당 작업을 할 수 없기 때문입니다. 예를 들어 프로젝트 삭제는 프로젝트 관리자에게만 표시됩니다. [멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md)을 참고하세요.

</Question>

</FAQ>
