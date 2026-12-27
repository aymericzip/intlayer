---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "멤버와 역할: Intlayer Studio에 팀 초대하기"
description: "Intlayer Studio 조직에 멤버를 초대하고, 프로젝트에 추가하고, 역할을 선택하고, 일부 환경이나 언어로 접근을 제한하세요."
keywords:
  - 멤버
  - 역할
  - 권한
  - 팀
  - 초대
  - 검토자
  - 번역가 접근 권한
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Intlayer Studio의 멤버와 역할

먼저 **조직**에 사람을 초대한 다음, 그 사람이 작업하는 각 **프로젝트**에 추가합니다.

| 수준     | 위치                                                                      |
| -------- | ------------------------------------------------------------------------- |
| 조직     | [/organization#members](https://studio.intlayer.org/organization#members) |
| 프로젝트 | [/projects#members](https://studio.intlayer.org/projects#members)         |

## 목차

<TOC/>

## 사람 초대

<Steps>
<Step number={1} title="조직에 초대">

[조직 > 멤버](https://studio.intlayer.org/organization#members)를 열고 **구성원 초대**에 이메일을 입력한 다음, 역할을 선택하고 **초대**를 클릭합니다. 상대방은 이메일을 받습니다. 아직 계정이 없으면 해당 주소로 계정이 생성됩니다.

초대는 조직 관리자만 할 수 있습니다. 멤버 수는 [플랜](https://studio.intlayer.org/pricing)에 따라 다릅니다.

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="프로젝트에 추가">

프로젝트를 선택하고 [프로젝트 > 멤버](https://studio.intlayer.org/projects#members)를 연 다음, **구성원 추가**에서 사람을 고르고 역할을 선택한 뒤 **추가**를 클릭합니다.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## 조직 역할

| 역할       | 할 수 있는 일                               |
| ---------- | ------------------------------------------- |
| **관리자** | 멤버, 역할, 결제, SSO 및 모든 프로젝트 관리 |
| **구성원** | 조직에 소속되어 추가된 프로젝트에서 작업    |

## 프로젝트 역할

| 역할       | 할 수 있는 일                                                                         |
| ---------- | ------------------------------------------------------------------------------------- |
| **관리자** | 사전을 포함해 프로젝트의 설정, 멤버, 액세스 키, 모든 콘텐츠 관리                      |
| **구성원** | 사전, 태그, 데이터베이스 레코드 생성 및 편집, 분석 확인, 기능 플래그 전환, 실험 실행  |
| **검토자** | 콘텐츠와 분석을 읽고, 사전과 데이터베이스 레코드의 번역을 편집(원본 언어는 편집 불가) |

조직 관리자는 모든 프로젝트에서 프로젝트 관리자 권한을 가집니다. 단, 데이터베이스 레코드는 프로젝트에서 역할이 있어야 합니다.

> 사전과 태그는 관리자만 삭제할 수 있습니다.

## 역할 변경

조직 또는 프로젝트의 멤버 목록을 열고 **역할** 열에서 다른 역할을 선택합니다. 변경 사항은 바로 저장됩니다.

조직 또는 프로젝트 페이지 헤더에서 멤버의 아바타를 클릭해도 됩니다. 프로필이 열리며, 관리자는 여기에서 역할을 변경하거나 멤버를 제거할 수 있습니다.

조직과 프로젝트에는 항상 관리자가 한 명 이상 남아 있어야 합니다. 마지막 관리자가 물러나려면 먼저 다른 사람을 승격하세요.

<StudioView page="projects#members" highlight="role" />

## 멤버를 일부 환경이나 언어로 제한

예를 들어 콘텐츠의 프랑스어 버전만 작업하는 사람이나, 프로덕션을 건드려서는 안 되는 외부 계약자가 있습니다.

1. [프로젝트 > 멤버](https://studio.intlayer.org/projects#members)를 엽니다.
2. 해당 멤버의 행에서 **액세스 구성**을 클릭합니다. 프로젝트 관리자는 항상 전체 접근 권한을 가지므로 버튼이 표시되지 않습니다.
3. **특정 환경으로 제한** 또는 **특정 언어로 제한**을 선택하고 사용할 수 있는 항목을 체크합니다.
4. **저장**을 클릭합니다.

일부 언어로 제한된 멤버는 사전에서 해당 언어의 번역만 편집합니다. 사전을 생성하거나, 필드를 추가 또는 삭제하거나, 모든 언어가 공유하는 값을 변경할 수 없습니다. 이 멤버의 [액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md#권한-선택)는 사전을 쓸 수 없습니다.

프로덕션을 사용할 수 없는 멤버가 Studio를 열면 접근 가능한 첫 번째 환경으로 열립니다.

## 멤버 제거

- **프로젝트에서**: [프로젝트 > 멤버](https://studio.intlayer.org/projects#members)에서 **구성원 제거**를 클릭합니다. 조직에는 남습니다.
- **조직에서**: [조직 > 멤버](https://studio.intlayer.org/organization#members)에서 **구성원 제거**를 클릭한 다음 버튼을 길게 눌러 확인합니다.
- **프로필에서**: 페이지 헤더에서 멤버의 아바타를 클릭한 다음 **구성원 제거**를 길게 누릅니다. 지금 보고 있는 프로젝트 또는 조직에서 제거됩니다.

액세스 키는 사람이 아니라 프로젝트에 속합니다. 해당 멤버가 client secret을 알고 있었다면 [키를 새로 고치세요](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md#키-새로-고침).

## 유용한 링크

- [Studio에서 모든 기능 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md)
- [액세스 키](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/access_keys.md)
- [SSO 설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/organization.md#sso-설정)
