---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "동적 사전: 컬렉션과 변형"
description: Intlayer의 동적 사전 기능(컬렉션 및 변형) 개요, 유연하고 런타임 기반의 i18n 콘텐츠를 구축하기 위한 것입니다.
keywords:
  - 동적 사전
  - 컬렉션
  - 변형
  - Intlayer
  - 국제화
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "빌드 최적화와 로딩 동작 추가"
  - version: 9.1.0
    date: 2026-06-26
    changes: "동적 레코드를 변형으로 통합, 이제 `variant`는 문자열 또는 객체를 허용합니다"
  - version: 9.0.0
    date: 2026-06-12
    changes: "동적 사전 기능 출시"
author: aymericzip
---

# 동적 사전

최상위 메타데이터 필드 두 가지를 사용하면 하나의 키가 둘 이상의 정적 사전을 가질 수 있습니다. 래퍼 함수 없이 콘텐츠 파일에 선언합니다.

| 기능                                                                                                        | 메타데이터 필드                           | `useIntlayer`의 셀렉터                            |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------- |
| [컬렉션](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/collections.md) | `item: N`                                 | `{ item: N }`                                     |
| [변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)      | `variant: "name"` _또는_ `variant: { … }` | `{ variant: "name" }` _또는_ `{ variant: { … } }` |

둘 다 로케일 인수와 조합할 수 있고 `importMode`를 통한 지연 로딩을 지원합니다.

## 무엇을 언제 사용할지

- **컬렉션**: 별도의 파일에서 관리되는 정렬된 항목 목록(FAQ 항목, 블로그 게시물, 제품).
- **변형**: 이름이 지정되었거나 구조화된 콘텐츠 대안:
  - A/B 테스트, 시즌 배너 또는 기능 플래그를 위한 **문자열** 변형;
  - Studio 레코드, 사용자별 콘텐츠, 또는 필드 집합으로 주소가 지정되는 모든 콘텐츠를 위한 **객체** 변형(이전의 "동적 레코드").

> 레코드 키 콘텐츠용이던 `meta` 필드는 `variant`에 통합되었습니다. `variant`에 **객체**를 전달하세요.

## 셀렉터 모호성 해소

키는 둘 다 선언할 수 있습니다(예: 각 항목에 배리언트가 있는 컬렉션). 해석 순서:

```
variant → item
```

따라서 variant × item 키에서 `{ variant: "promo" }`는 모든 promo 항목을 배열로 반환하고, `{ item: 2 }`를 추가하면 단일 항목으로 좁혀집니다.

## 자주 묻는 질문

<FAQ>

<Question title="여러 콘텐츠 파일이 같은 dictionary 키를 공유할 수 있나요?">

네. 같은 `key`를 가진 일반 파일은 하나의 dictionary로 병합되며, 충돌 시 `priority`가 우선할 값을 결정합니다. 반면 `item`이나 `variant`를 추가하면 파일이 분리되어 유지됩니다. `item`은 전체 또는 항목 하나씩 읽는 목록을 만들고, `variant`는 그중 하나가 선택되는 대안을 제공합니다.

</Question>

<Question title="React나 Next.js에서 데이터베이스 ID로 번역 콘텐츠를 로드하려면 어떻게 하나요?">

두 필드 모두 가능합니다. 상품이나 글처럼 레코드가 목록을 이룬다면 `item: "<record id>"`를 사용하고 `useIntlayer("products", { item: id })`로 하나를 읽으세요. `{ id, userId }`처럼 여러 필드로 항목을 식별한다면 객체 `variant`를 사용하세요. 알 수 없는 ID는 `null`을 반환합니다. [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/collections.md)를 참조하세요.

</Question>

</FAQ>
