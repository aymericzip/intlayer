---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio 계정 관리: 비밀번호, 2FA, 계정 삭제"
description: "Intlayer Studio의 이름, 아바타, 비밀번호를 변경하고, 2단계 인증을 켜고, 패스키를 추가하고, GitHub를 연결하거나 계정을 삭제하세요."
keywords:
  - 계정
  - 프로필
  - 비밀번호
  - 2단계 인증
  - 패스키
  - 계정 삭제
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Intlayer Studio 계정 관리

모든 개인 설정은 한 페이지에 있습니다.

**위치:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile). 또는 사이드바 하단의 이메일을 클릭한 다음 **프로필 보기**를 클릭합니다.

## 목차

<TOC/>

## 이름 또는 아바타 변경

- **이름**: **프로필 편집**을 클릭합니다.
- **아바타**: 현재 사진을 클릭하고 JPEG, PNG, WebP 또는 GIF 파일을 선택합니다.

<StudioView page="profile" highlight="rename" />

## 비밀번호 변경 또는 재설정

- **비밀번호를 알고 있는 경우**: 프로필에서 **비밀번호 변경**을 클릭하거나 [/auth/password/change](https://studio.intlayer.org/auth/password/change)를 엽니다. 다른 세션을 종료하려면 **다른 기기에서 로그아웃**을 선택하세요.
- **아직 비밀번호가 없는 경우**(GitHub, Google 또는 다른 provider로 가입한 경우): 같은 페이지에서 비밀번호를 설정할 수 있는 링크를 이메일로 보내 줍니다.
- **비밀번호를 잊은 경우**: [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset)을 열고 이메일을 입력합니다. 링크가 만료되었다면 페이지에서 새 링크를 받을 수 있습니다.

## 2단계 인증 켜기

1. **2단계 인증**에서 **2단계 인증 활성화**를 클릭하고 비밀번호를 입력합니다.
2. 인증 앱으로 QR 코드를 스캔하거나 키를 앱에 복사한 다음, 6자리 코드를 입력합니다.
3. 백업 코드를 안전하게 보관합니다. 기기를 분실한 경우 로그인할 때 **백업 코드 사용**을 클릭하세요.

<StudioView page="profile" highlight="two-factor" />

## 패스키 추가

**패스키**에서 패스키를 추가하면 비밀번호 대신 지문, 얼굴 또는 보안 키로 로그인할 수 있습니다.

## GitHub, GitLab 또는 다른 계정 연결

**연결된 계정**에서 provider(Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn 또는 Microsoft) 옆의 **연결**을 클릭합니다.

저장소를 프로젝트에 연결하려면 [Git 저장소 연결](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#git-저장소-연결)을 참고하세요.

## 여러 계정 사용

사이드바 하단의 이메일을 클릭한 다음 **다른 계정 추가**를 클릭합니다. 같은 메뉴에서 계정을 전환하고 각 계정에서 로그아웃할 수 있습니다.

## 계정 삭제

> [!WARNING]
> 이 작업은 되돌릴 수 없습니다. 모든 조직과 프로젝트에서도 제거됩니다.

계정을 삭제해도 조직과 프로젝트는 삭제되지 않습니다. 어떤 조직의 유일한 관리자라면 먼저 [다른 멤버를 승격](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md#역할-변경)하거나 [조직을 삭제](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/organization.md#조직-삭제)하세요. 그렇지 않으면 아무도 그 조직을 관리할 수 없습니다.

1. [프로필](https://studio.intlayer.org/profile)을 열고 하단의 위험 구역까지 스크롤합니다.
2. **계정 삭제**를 클릭합니다.
3. 이메일 주소를 입력한 다음 버튼을 길게 눌러 확인합니다.

<StudioView page="profile" highlight="delete" />

## 유용한 링크

- [Studio에서 모든 기능 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md)
- [멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md)
