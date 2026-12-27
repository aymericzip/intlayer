---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio 조직 관리: 플랜, 결제, SSO"
description: "Intlayer Studio 플랜을 변경하고, 청구서를 찾고, AI 크레딧과 스토리지를 확인하고, SSO나 사용자 지정 메일러를 설정하고, 조직을 삭제하세요."
keywords:
  - 조직
  - 결제
  - 플랜
  - 청구서
  - AI 크레딧
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Intlayer Studio 조직 관리

조직은 멤버, 프로젝트, 플랜을 하나로 묶습니다. 조직 설정은 조직 관리자만 변경할 수 있습니다.

**위치:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). 페이지를 열면 사이드바에 섹션이 표시됩니다.

## 목차

<TOC/>

## 조직 만들기 또는 전환

상단 바에서 조직 메뉴를 엽니다. 다른 조직을 선택하거나 **새 조직 만들기**를 클릭합니다. `my-company` 같은 이름은 **My Company**가 됩니다.

현재 조직의 이름을 바꾸려면 [/organization#general](https://studio.intlayer.org/organization#general)을 여세요.

<StudioView page="organization#general" highlight="rename" />

## 플랜 변경 및 청구서 찾기

**위치:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **업그레이드**: [요금 페이지](https://studio.intlayer.org/pricing)를 엽니다.
- **청구 보기**: 청구서와 결제 수단을 보여 줍니다. 구독한 후에 나타납니다.
- **계획 취소**: 구독을 종료합니다.

셀프 호스팅 인스턴스에는 플랜이 없으므로 이 섹션에는 AI 크레딧만 표시됩니다.

<StudioView page="organization#plan" highlight="upgrade" />

## AI 크레딧과 스토리지 확인

- [/organization#plan](https://studio.intlayer.org/organization#plan): 이번 달에 사용한 크레딧과 조직 스토리지.
- [/projects#usage](https://studio.intlayer.org/projects#usage): 일별 AI 사용량. 조직 관리자는 **프로젝트**에서 **조직**으로 전환할 수 있습니다. [프로젝트 사용량 확인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#프로젝트-사용량-확인)을 참고하세요.
- **개인 사용**은 현재 프로젝트에 자체 키가 있으면 해당 프로젝트의 AI provider, 모델, 키를 보여 줍니다. 프로젝트 관리자는 **모델** 옆의 연필을 클릭해 변경할 수 있습니다.
- 상단 바의 링은 남은 양을 보여 줍니다.

크레딧을 모두 사용하면 월간 초기화까지 AI 기능이 중지됩니다. 계속하려면 플랜을 업그레이드하거나 [자체 AI 키를 사용](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#ai-및-자동-채우기-설정)하세요.

## SSO 설정

**위치:** [/organization#security](https://studio.intlayer.org/organization#security)

1. **SSO 활성화**를 켜고 provider 유형을 선택합니다: OIDC 또는 SAML.
2. 회사의 이메일 도메인을 입력합니다. 이 도메인의 사용자는 SSO로 로그인해야 합니다.
3. identity provider의 정보를 입력합니다. OIDC는 issuer URL, client ID, client secret, SAML은 entity ID, SSO URL, 인증서입니다.
4. **SSO 구성 저장**을 클릭합니다.

## 자체 provider로 이메일 보내기

**위치:** [/organization#email](https://studio.intlayer.org/organization#email)

**사용자 지정 메일러 사용**을 켜면 초대와 알림을 기본 Intlayer 메일러 대신 SMTP 또는 Resend로 보냅니다.

## 조직 삭제

> [!WARNING]
> 이 작업은 되돌릴 수 없습니다. 멤버의 계정은 유지됩니다.

1. 먼저 조직의 [모든 프로젝트를 삭제](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#프로젝트-삭제)합니다. 프로젝트가 남아 있는 조직은 삭제할 수 없습니다.
2. [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone)을 열고 **조직 삭제**를 클릭한 다음 버튼을 길게 눌러 확인합니다.

<StudioView page="organization#danger-zone" highlight="delete" />

## 유용한 링크

- [Studio에서 모든 기능 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md)
- [멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md)
- [셀프 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)
