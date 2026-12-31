---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Intlayer Studio에서 콘텐츠 관리: 사전과 번역"
description: "Intlayer Studio에서 사전을 생성, 편집, 번역, 병합, 삭제하고, 사이트에서 콘텐츠를 편집하며, 태그, 컬렉션, 변형으로 정리하세요."
keywords:
  - 사전
  - 번역
  - 콘텐츠 관리
  - 비주얼 에디터
  - 태그
  - 컬렉션
  - 변형
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Intlayer Studio에서 콘텐츠 관리

콘텐츠는 사전에 담깁니다. 목록에서 편집하거나, 나란히 놓고 번역하거나, 사이트에서 직접 편집할 수 있습니다.

| 페이지                                                | 용도                             |
| ----------------------------------------------------- | -------------------------------- |
| [/](https://studio.intlayer.org)                      | 번역 진행률과 누락된 항목 확인   |
| [/dictionary](https://studio.intlayer.org/dictionary) | 사전 찾기, 생성, 편집, 삭제      |
| [/translate](https://studio.intlayer.org/translate)   | 한 페이지에서 여러 사전 번역     |
| [/editor](https://studio.intlayer.org/editor)         | 실행 중인 사이트에서 콘텐츠 편집 |

네 페이지 모두 상단 바에서 선택한 환경을 사용합니다. 편집하기 전에 확인하세요.

> 프로젝트 멤버는 사전을 생성하고 편집할 수 있지만, 삭제는 관리자만 할 수 있습니다. 검토자는 번역을 편집할 수 있으나 원본 언어는 편집할 수 없습니다. [멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md#프로젝트-역할)을 참고하세요.

## 목차

<TOC/>

## 사전 추가

- **코드에서**: [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/push.md)를 실행합니다.
- **Studio에서**: [/dictionary](https://studio.intlayer.org/dictionary)를 열고 **생성**을 클릭한 다음 키를 입력합니다. 애플리케이션은 이 키로 사전을 읽습니다.

<StudioView page="dictionary" highlight="create" />

## 목록의 열 순서 변경

열 머리글을 왼쪽이나 오른쪽으로 드래그하거나, 목록에 **열** 메뉴가 있으면 그 안의 줄을 드래그합니다. 키보드로는 머리글에 포커스를 두고 `Alt + Shift + ←` 또는 `→`를 누릅니다. 브라우저가 목록마다 순서를 기억합니다.

## 목록 가져오기 및 내보내기

목록의 도구 모음에서 **JSON 내보내기**를 클릭하면 항목을 다운로드할 수 있습니다. 파일에 담을 내용을 선택합니다.

| 선택지           | 내보내는 항목                                              |
| ---------------- | ---------------------------------------------------------- |
| **전체 데이터**  | 목록의 모든 페이지에 있는 모든 항목                        |
| **페이지 필터**  | 검색과 필터에 맞는 항목. 둘 중 하나를 사용할 때 표시됩니다 |
| **선택 항목**    | 선택한 행. 한 행 이상 선택했을 때 표시됩니다               |
| **항목 수 제한** | 입력한 수까지                                              |

**JSON 가져오기**는 같은 페이지에서 내보낸 파일을 읽습니다. 항목 수를 확인한 뒤 **가져오기**를 클릭합니다. 이미 있는 항목은 업데이트되고 나머지는 추가되며, 삭제되는 항목은 없습니다. 마지막에 가져오지 못한 항목이 대화 상자에 표시됩니다.

| 목록               | 업데이트되는 일치 기준              | 가져오기에 필요한 권한        |
| ------------------ | ----------------------------------- | ----------------------------- |
| 사전, 컬렉션, 변형 | ID 또는 키, item, 변형              | 콘텐츠 편집(로케일 제한 없음) |
| 태그               | 키                                  | 태그 편집                     |
| 용어집             | 용어. 구성 파일의 용어는 유지됩니다 | 용어집 편집                   |
| 퍼널               | 이름                                | 애널리틱스 편집               |
| 테이블의 레코드    | ID                                  | 레코드 편집                   |

테이블, 에셋, feature flag, 실험은 내보낼 수만 있고 가져올 수는 없습니다. 에셋을 내보내면 이미지 파일이 아니라 세부 정보가 저장됩니다.

## 사전 편집

[목록](https://studio.intlayer.org/dictionary)에서 사전을 클릭하거나 `/dictionary/<dictionary-key>`를 엽니다. 페이지에는 다음 탭이 있습니다.

- **콘텐츠**: 필드와 그 번역.
- **세부 정보**: 제목, 설명, 태그, location, 유형.
- **메타데이터**: slug나 날짜 같은 추가 데이터.

필드를 편집한 다음 **변경 사항 저장**을 클릭합니다. 저장하기 전에 버튼에 마우스를 올리면 각 변경 사항을 검토할 수 있습니다. **변경 사항 취소**를 누르면 저장된 버전으로 돌아갑니다.

사이트에는 다음 build 때 새 콘텐츠가 반영되며, [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 사용하면 바로 반영됩니다.

## 콘텐츠 번역

- **사전 하나**: **콘텐츠** 탭에서 **누락**으로 필터링한 다음, 번역을 직접 입력하거나 AI 버튼으로 행이나 열을 채웁니다. 저장하기 전에 AI가 채운 값을 검토하세요.
- **여러 사전**: [/translate](https://studio.intlayer.org/translate)를 열고 편집한 다음 **모두 저장**을 클릭합니다.
- **자동**: [자동 채우기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#ai-및-자동-채우기-설정)를 켭니다. 그러면 상단 바에 **번역 상태** 버튼이 나타나 실행 중인 작업을 보여 줍니다.

AI 번역은 프로젝트에 자체 AI 키가 없으면 조직의 [AI 크레딧](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/organization.md#ai-크레딧과-스토리지-확인)을 사용합니다.

<StudioView page="translate" />

## 용어집 설정

[/glossary](https://studio.intlayer.org/glossary)를 열어 AI가 제품 이름과 주요 용어를 번역하는 방식을 정합니다. **표시할 섹션**에서 **용어집**을 선택하기 전까지 이 페이지는 사이드바에 표시되지 않습니다.

**용어 추가**를 클릭하고 언어별 번역을 입력합니다. 브랜드 이름처럼 그대로 두어야 하는 용어에는 **번역하지 않음**을 선택합니다. 단어에 여러 뜻이 있을 때는 **의미**가 AI에 도움이 됩니다.

| 출처       | 편집 위치                                                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio** | 이 페이지                                                                                                                                                                                                                 |
| **구성**   | `intlayer.config.ts`의 [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md#ai-구성-(ai)>)에서 편집한 뒤 `npx intlayer config push`를 실행합니다. Studio에서는 읽기 전용입니다 |

양쪽에서 같은 용어를 선언하면 구성 파일이 우선합니다.

- **관리자**는 용어를 추가, 편집, 삭제합니다.
- **멤버**는 용어를 추가하고 편집합니다. 일부 로케일로 제한된 멤버는 해당 로케일에서 검토자 권한을 가집니다.
- **검토자**는 원본 언어를 제외한 담당 언어의 번역을 편집합니다. 담당 언어의 용어를 추가할 수도 있습니다.

> Studio에서 추가한 용어는 Intlayer가 수행하는 번역, 즉 auto-fill과 Intlayer 계정으로 실행하는 `intlayer fill`에 적용됩니다. `@intlayer/ai`와 자체 키로 `fill`을 실행하면 구성 파일의 용어집만 적용됩니다.

새 용어는 기존 번역을 바꾸지 않습니다.

## 사이트에서 콘텐츠 편집

[/editor](https://studio.intlayer.org/editor)를 여세요. Studio에 애플리케이션이 표시됩니다. 텍스트를 길게 누르거나 `Ctrl`/`⌘` + 클릭하면 해당 사전을 편집할 수 있습니다.

이 페이지를 사용하려면 [프로젝트 구성](https://studio.intlayer.org/projects#configuration)에 애플리케이션 URL이 있어야 하고, 애플리케이션에 `@intlayer/editor` 패키지가 설치되어 있어야 합니다. [설정 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md#에디터-및-애널리틱스-패키지-설치)를 참고하세요.

<StudioView page="editor" />

## 사전 삭제

- **하나**: 사전을 열고 **삭제**를 클릭한 다음 버튼을 길게 눌러 확인합니다.
- **여러 개**: [목록](https://studio.intlayer.org/dictionary)에서 선택하고 **삭제**를 클릭한 다음 버튼을 길게 눌러 확인합니다.

Studio에서 사전을 삭제해도 코드의 `.content` 파일은 삭제되지 않습니다.

## 중복 병합

두 사전이 같은 키를 공유하면 [목록](https://studio.intlayer.org/dictionary) 위에 **병합** 버튼이 나타납니다. 남길 사전을 선택하세요. 선택한 사전의 값이 우선하며 다른 사전은 삭제됩니다.

## 태그, 컬렉션, 변형으로 정리

| 페이지                                                | 용도                                                                                                                                                           |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | 사전을 그룹으로 묶고 어조 같은 지침을 AI에 제공                                                                                                                |
| [/collection](https://studio.intlayer.org/collection) | 하나의 키를 공유하는 항목 목록 관리. [컬렉션](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/collections.md)을 참고하세요. |
| [/variants](https://studio.intlayer.org/variants)     | 같은 콘텐츠의 여러 버전 관리. [변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)을 참고하세요.             |

이 페이지들은 사이드바에서 숨겨져 있을 수 있습니다. [숨겨진 섹션 표시](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md#숨겨진-섹션-표시)를 참고하세요.

## 이미지 업로드

[/assets](https://studio.intlayer.org/assets)를 열고 **이미지 업로드**를 클릭한 다음, **URL 복사**로 콘텐츠에서 이미지를 사용하세요.

검색창으로 이름을 검색해 이미지를 찾고, **표시 모드**로 그리드와 목록을 전환할 수 있습니다.

### 언어별로 다른 이미지 표시

다국어 프로젝트에서는 업로드할 때마다 **언어**가 열립니다. 기존 이미지는 카드의 **언어** 아이콘을 클릭하세요. 언어 옆의 **이미지 추가**를 클릭해 해당 언어의 이미지를 설정합니다.

이미지에서 **크게 보기**를 클릭하면 버전을 살펴볼 수 있습니다. 기본 이미지가 먼저 나오고 이어서 각 언어의 이미지가 나오며, 여기에서 교체하거나 제거할 수 있습니다.

콘텐츠에서 사용하는 URL은 바뀌지 않습니다. 이미지는 다음 순서로 선택됩니다.

1. `locale` search param: `https://…/image.png?locale=fr`
2. 방문자의 `INTLAYER_LOCALE` 쿠키
3. 기본 이미지

`fr-CA`에 이미지가 없으면 `fr`의 이미지를 사용합니다. 언어를 추가하기 전에 이미 사용 중이던 URL이라면, 캐시가 최대 한 시간 동안 이전 이미지를 제공할 수 있습니다.

> 브라우저는 쿠키가 설정된 도메인으로만 쿠키를 보냅니다. 사이트와 Intlayer API의 도메인이 다르면(호스팅 버전에서는 항상 해당) URL에 `?locale=`을 추가하세요.

## 자주 묻는 질문

<FAQ>

<Question title="내 사전이 목록에 없는 이유는 무엇인가요?">

상단 바의 프로젝트와 환경을 확인한 다음 목록의 필터를 확인하세요. 사전이 코드에만 있다면 먼저 push하세요.

</Question>
<Question title="사전을 편집하거나 저장할 수 없는 이유는 무엇인가요?">

사전을 생성하고 편집하려면 프로젝트에서 **관리자** 또는 **구성원** 역할이 필요합니다. 검토자는 번역만 편집할 수 있고 원본 언어는 편집할 수 없으며, 일부 언어로 제한된 멤버는 해당 언어만 편집합니다. 일부 필드는 코드에서 오기 때문에 읽기 전용입니다.

</Question>
<Question title="사전과 데이터베이스 테이블 중 무엇을 사용해야 하나요?">

인터페이스의 텍스트에는 사전을, 상품이나 글 같은 데이터에는 [테이블](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md#사전과-테이블-중-무엇을-쓸까요?)을 사용하세요.

</Question>

</FAQ>

## 유용한 링크

- [Studio에서 모든 기능 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md)
- [Intlayer Studio 설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [기능 플래그](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md)
