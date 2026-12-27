---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "액세스 키: Intlayer Studio 자격 증명 생성 및 관리"
description: "Intlayer Studio 액세스 키를 만들고 client ID와 client secret을 받은 뒤 권한을 선택하고, 키를 새로 고치거나 삭제하는 방법을 알아보세요."
keywords:
  - 액세스 키
  - Client ID
  - Client secret
  - API key
  - 권한
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer Studio 액세스 키

액세스 키는 애플리케이션, CLI 또는 CI를 Studio 프로젝트에 연결하는 **client ID**와 **client secret**입니다.

**위치:** 프로젝트를 선택한 상태에서 [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys)

## 목차

<TOC/>

## 액세스 키 만들기

> 가장 빠른 방법: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/login.md)을 실행하면 Studio가 열리고 자격 증명을 받을 수 있습니다.

직접 만들기:

<Steps>
<Step number={1} title="액세스 키 열기">

프로젝트를 선택하고 [프로젝트 > 액세스 키](https://studio.intlayer.org/projects#access-keys)를 연 다음 **액세스 키 만들기**를 클릭합니다.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="이름과 제한 설정">

- **이름**: 용도별로 키를 하나씩 만들면(`local`, `ci`, `production`) 유출에 대응하기 쉽습니다.
- **만료일**: 1일에서 3년, 사용자 지정 날짜 또는 만료 없음.
- **권한**: [권한 선택](#권한-선택)을 참고하세요.
- **환경 범위** 및 **언어 범위**: 키를 일부 환경이나 언어로 제한합니다. 프로젝트에 여러 개가 있을 때만 각각 표시됩니다. 일부 언어로 제한된 키는 [사전을 쓸 수 없습니다](#권한-선택).
- **허용된 IP 주소**(선택 사항): [IP 주소 제한](#ip-주소-제한)을 참고하세요.

</Step>
<Step number={3} title="자격 증명 복사">

client ID와 client secret을 `.env` 파일에 복사합니다.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="설정에서 참조하기">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> client secret은 콘텐츠에 대한 쓰기 권한을 줄 수 있습니다. 서버에만 보관하고, 절대 커밋하거나 브라우저에 노출하지 마세요.

## 권한 선택

자신이 가진 권한만 키에 부여할 수 있습니다.

일부 언어로 제한된 키는 사전을 읽을 수 있지만 쓸 수는 없습니다. `intlayer push`가 모든 언어를 한 번에 보내기 때문입니다. 일부 언어로 제한된 멤버의 키도 마찬가지입니다.

| 카테고리     | 권한            | 기본 선택            | 용도                                                                                                                          |
| ------------ | --------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 콘텐츠       | **사전**        | 예                   | 사전 push 및 pull                                                                                                             |
| 데이터베이스 | **테이블**      | 아니요               | [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md) 테이블 읽기 또는 push |
| 데이터베이스 | **레코드**      | 아니요               | 레코드 읽기 또는 쓰기                                                                                                         |
| 개발         | **기능 플래그** | **읽기** 및 **쓰기** | [기능 플래그](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md) 읽기 및 push                    |
| 인사이트     | **분석**        | 아니요               | 분석 데이터 읽기(예: [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md) 사용)            |
| 설정         | **프로젝트**    | 예                   | 설정 push                                                                                                                     |

**데이터베이스**, **개발**, **인사이트** 카테고리는 사이드바를 따릅니다. 사이드바에서 숨겨진 섹션이라면 **더 많은 옵션 보기**를 클릭해 권한을 표시하세요. 숨겨진 카테고리에서 이미 선택된 권한은 버튼 아래에 나열됩니다.

## IP 주소 제한

이 제한은 선택 사항입니다. 기본적으로 키는 모든 주소에서 작동합니다. 제한하려면 **허용된 IP 주소**에 IPv4 또는 IPv6 주소나 CIDR 범위를 한 줄에 하나씩 입력하세요.

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

다른 주소에서 온 요청은 secret이 유효하더라도 `ACCESS_KEY_IP_NOT_ALLOWED` 오류로 거부됩니다.

- 프로덕션 서버처럼 나가는 주소가 고정된 클라이언트에 사용하세요. 대부분의 CI 러너와 가정용 회선은 주소가 바뀝니다.
- 서버에 IPv6 주소도 있다면 함께 추가하세요.
- 주소는 키를 만들 때 설정합니다. 변경하려면 새 키를 만드세요.
- 호스팅된 MCP 서버는 자체 주소에서 Studio를 호출하므로 제한된 키는 함께 사용할 수 없습니다.

## 키를 사용할 수 있는 사람

키는 키를 만든 멤버로서 동작합니다. 해당 멤버만 client secret을 보고 키를 새로 고치거나 삭제할 수 있습니다. 관리자를 포함한 다른 프로젝트 멤버에게는 이름, 권한, 가려진 secret만 보입니다.

## 키 새로 고침

키에서 **새로 고침**을 클릭하면 새 client secret이 생성됩니다. 이전 secret과 그것으로 연 세션은 즉시 작동을 멈추므로, 사용하는 모든 곳을 업데이트하세요. client ID는 바뀌지 않습니다.

<StudioView page="projects#access-keys" highlight="refresh" />

## 키 삭제

키에서 **삭제**를 클릭한 다음 버튼을 길게 눌러 확인합니다. 이 작업은 되돌릴 수 없으며, 키를 사용하는 애플리케이션은 Studio에 접근할 수 없게 됩니다.

## 자주 묻는 질문

<FAQ>

<Question title="client secret이 별표로 가려진 이유는 무엇인가요?">

다른 멤버가 키를 만들었거나 프로젝트에 대한 쓰기 권한이 없기 때문입니다. 전체 secret은 키를 만든 사람만 볼 수 있습니다. 직접 키를 만드세요.

</Question>
<Question title="액세스 키 만들기 버튼이 비활성화된 이유는 무엇인가요?">

프로젝트에 대한 쓰기 권한이 필요합니다. 프로젝트 관리자에게 [프로젝트 > 멤버](https://studio.intlayer.org/projects#members)에서 역할을 변경해 달라고 요청하세요.

</Question>
<Question title="intlayer push가 권한 오류로 실패하는 이유는 무엇인가요?">

키가 일부 언어로 제한되어 있거나, 그렇게 제한된 멤버의 키일 수 있습니다. 모든 언어에 접근할 수 있는 계정에서 언어 제한이 없는 키를 만드세요.

</Question>
<Question title="ACCESS_KEY_IP_NOT_ALLOWED 오류가 발생하는 이유는 무엇인가요?">

키가 일부 IP 주소로 제한되어 있고 요청이 다른 주소에서 왔기 때문입니다. 서버의 나가는 주소를 확인한 다음, 그 주소를 허용하는 키를 만드세요.

</Question>
<Question title="secret이 유출되었습니다. 어떻게 해야 하나요?">

키를 새로 고치거나 더 이상 사용하는 곳이 없으면 삭제한 다음, 환경 변수를 업데이트하세요.

</Question>

</FAQ>

## 유용한 링크

- [Studio에서 모든 기능 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/navigation.md)
- [멤버와 역할](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/login.md)
- [인증 구성](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md#인증-구성-(auth)>)
