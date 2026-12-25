---
createdAt: 2026-07-08
updatedAt: 2026-12-24
priority: 8
title: Live Content | 재빌드 없이 프로덕션 앱의 콘텐츠 업데이트
description: 실행 중인 애플리케이션의 콘텐츠를 프로덕션에서도 Intlayer Studio나 비주얼 에디터에서 재빌드나 재배포 없이 업데이트하세요.
keywords:
  - 라이브 동기화
  - Live Content
  - Studio
  - 비주얼 에디터
  - 국제화
  - 문서
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`liveSync` 설정을 `liveContent`로 이름 변경. 프록시 모드(`intlayer live 3000:4143`), `/_intlayer` 아래의 live 라우트, 선택 사항이 된 `liveSyncURL`(origin만), 모든 import 모드에서 새로고침 없이 페이지 업데이트, `.intlayer`에는 아무것도 쓰지 않음"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Intlayer CMS 문서에서 별도의 페이지로 이동"
  - version: 6.0.1
    date: 2025-09-22
    changes: "라이브 동기화 문서 추가"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` 필드를 `liveSync`로 교체"
author: aymericzip
---

# Intlayer Live Content

Live Content는 실행 중인 앱의 콘텐츠를 프로덕션에서도 rebuild나 재배포 없이 업데이트합니다. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)나 비주얼 에디터에서 한 변경 사항이 앱에 반영됩니다. 열려 있는 페이지는 새로고침 없이 업데이트되고, 서버는 새 콘텐츠를 렌더링합니다.

앱은 build 시점의 콘텐츠를 유지합니다. `intlayer live`는 그 옆에서 실행되며 Studio 변경 사항을 메모리에 보관하고, build 이후 변경된 딕셔너리만 제공합니다. `.intlayer`에는 쓰지 않으므로 읽기 전용 컨테이너에서도 동작합니다.

## 목차

<TOC/>

## Live Content 활성화

<Steps>
<Step number={1} title="설정에서 활성화하기">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Studio 변경 사항을 받기 위한 프로젝트의 액세스 키
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

이 변경 후에 앱을 다시 build하세요. 각 딕셔너리는 Live Content가 비교하는 리비전을 가지고 있습니다. Live Content는 모든 `importMode`에서 동작합니다.

live 라우트는 항상 `/_intlayer` 아래에 있습니다. `liveContent.url`이 없으면 페이지는 앱의 origin에서 이를 찾습니다. 아래의 프록시 모드가 그곳에서 제공하므로 CORS나 CSP 변경 없이 어떤 도메인에서든 동작합니다.

</Step>
<Step number={2} title="intlayer live 뒤에서 앱 시작하기">

`intlayer live 3000:4143`은 포트 `3000`에서 수신하고, 앱을 포트 `4143`에서 시작하며, 모든 요청을 앱에 전달하고 live 라우트를 `/_intlayer` 아래에서 제공합니다. 앱은 환경 변수 `PORT`로 포트를 전달받습니다.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite는 `PORT`를 읽지 않습니다. 두 번째 포트를 `--port`로 전달하세요. `--strictPort`를 쓰면 해당 포트가 사용 중일 때 Vite가 다른 포트로 옮겨 가지 않고 중단됩니다.

  </Tab>
  <Tab label="Node 서버" value="node">

TanStack Start, React Router, Nuxt, SvelteKit, SolidStart 또는 Astro로 빌드되어 `PORT`를 읽는 서버의 경우:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

앱은 프록시 뒤가 아니라 기기에서 실행됩니다. `intlayer live`를 단독으로 시작하고 `liveContent.url`이 컴퓨터의 IP를 가리키도록 하세요.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // Android 에뮬레이터에서는 10.0.2.2
},
```

  </Tab>
</Tabs>

포트를 지정하지 않으면 `intlayer live`는 단독으로 실행되며 앱을 제공하지 않습니다. `liveContent.url`을 경로 없이 그 origin으로 설정하세요. `intlayer live`는 이 URL의 포트에서 수신합니다(포트가 없으면 `4000`).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

로컬 `liveContent.url`이 수신 포트를 가리키지 않으면(예: `intlayer live 3000:4143`에서 `http://localhost:4000`) `intlayer live`는 시작할 때 중단됩니다. 공개 URL의 포트가 다른 리버스 프록시 뒤에서는 `liveContent.port`를 `intlayer live`가 수신하는 포트로 설정하세요.

</Step>
<Step number={3} title="Studio에서 딕셔너리 편집하기">

앱을 열고 Studio에서 변경 사항을 저장하세요. 이 딕셔너리를 표시하는 컴포넌트가 몇 초 안에 업데이트됩니다.

</Step>
</Steps>

## 콘텐츠가 업데이트되는 방식

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **브라우저**는 컴포넌트가 콘텐츠를 표시하는 동안 이벤트 스트림 하나를 열어 둡니다. 표시 중인 딕셔너리가 바뀌면 표시 중인 로케일에 대해서만 해당 딕셔너리를 불러온 다음, 이를 읽는 컴포넌트를 다시 렌더링합니다.
- **서버**는 렌더링하는 동안 상태를 초당 최대 한 번 확인하며, 그동안은 이전 콘텐츠를 제공합니다. `intlayer live`로 시작하면 변경 사항을 즉시 받습니다.
- **React Native**는 앱이 포그라운드에 있는 동안 10초마다 상태를 확인합니다.

각 프레임워크는 변경 사항을 다음과 같이 렌더링합니다.

| 프레임워크                                                | 서버 렌더링                                                                                        | 브라우저                                                     |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Next.js                                                   | 새 콘텐츠를 렌더링해 HTML과 함께 전송합니다. 열려 있는 페이지는 Server Components를 새로 고칩니다. | 서버가 보낸 콘텐츠로 hydrate한 다음 변경 사항을 따라갑니다.  |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | 컴포넌트가 build 시점의 콘텐츠를 렌더링합니다.                                                     | build 시점의 콘텐츠로 hydrate한 다음 새 콘텐츠를 표시합니다. |
| Vite 싱글 페이지 앱                                       | 없음.                                                                                              | 새 콘텐츠를 표시합니다.                                      |
| Astro 페이지, loader, API 라우트(`getIntlayer`)           | 새 콘텐츠를 읽습니다.                                                                              | island는 위의 각 프레임워크를 따릅니다.                      |
| React Native                                              | 없음.                                                                                              | 새 콘텐츠를 표시합니다.                                      |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md)도 같은 연결을 사용합니다. Live Content가 없어도 액세스 키가 설정되어 있으면 `intlayer build`가 Studio의 flag 값과 실험을 포함합니다.

## Live Content 배포하기

<Steps>
<Step number={1} title="포트 하나만 노출하기">

프록시 모드에서는 앱과 live 라우트가 공개 포트(위의 `3000`)를 공유합니다. Docker에서는 이 포트만 게시하세요. 도메인 뒤에서는 사이트 전체를 이 포트로 전달하면 되며, 서브도메인이나 추가 라우트는 필요하지 않습니다.

</Step>
<Step number={2} title="이벤트 스트림을 버퍼링하지 않기">

`intlayer live`는 `/_intlayer/events`에 `X-Accel-Buffering: no`로 응답하며 nginx는 이를 따릅니다. 다른 리버스 프록시나 로드 밸런서에서는 이 경로의 응답 버퍼링을 끄고, 열린 채로 유지되는 연결을 허용하세요.

</Step>
<Step number={3} title="Intlayer 백엔드에 접근할 수 있게 하기">

`intlayer live`는 Studio 변경 사항을 받기 위해 `studio.backendURL`(기본값 `https://back.intlayer.org`)에 대한 HTTPS 연결을 열어 둡니다. 이 아웃바운드 연결을 허용하세요.

</Step>
</Steps>

## 참고 사항 및 제약

- build 시점에 렌더링되는(정적) Next.js 페이지는 Server Components에서 build 시점의 콘텐츠를 유지합니다. 변경 사항을 표시하려면 동적으로 만드세요. 클라이언트 컴포넌트는 모든 페이지에서 업데이트됩니다.
- `liveContent.url`이 사이트와 다른 origin에 있으면 `auth.applicationURL` 도메인의 페이지와 로컬 페이지만 live 라우트를 읽을 수 있습니다. 다른 origin은 `403`을 받습니다.
- 사이트와 다른 origin에 있는 `liveContent.url`은 보안 정책(CSP)의 `connect-src`에서 허용되어야 합니다.
- `intlayer live`에 연결할 수 없으면 열려 있는 페이지는 마지막으로 받은 콘텐츠를 유지하고 스스로 다시 연결합니다.
- `/_intlayer` 라우트는 공개되어 있으며 읽기 전용입니다. 콘텐츠와 flag는 쓰기 권한이 있는 계정이나 액세스 키로 Studio에서만 변경됩니다. `clientSecret`은 브라우저에 절대 전달되지 않습니다.
- 방문자는 제공되는 모든 flag와 사전을 읽을 수 있습니다. 비밀 정보를 절대 넣지 말고, 권한은 flag가 아니라 서버에서 확인하세요.

## FAQ

<FAQ>

<Question title="intlayer live는 .intlayer 폴더에 쓰나요?">

아니요. 시작할 때 `.intlayer`를 읽고 Studio 변경 사항을 메모리에 보관합니다. 컨테이너에서 읽기 전용으로 마운트할 수 있습니다.

</Question>
<Question title="Live Content 때문에 페이지가 느려지나요?">

아니요. 컴포넌트는 Live Content를 기다리지 않습니다. 변경된 딕셔너리가 로드될 때까지는 이전 콘텐츠를 표시합니다. build 이후 변경된 딕셔너리만 로드됩니다. `liveContent` 없이 만든 build는 번들에서 Live Content 코드를 제거합니다.

</Question>
<Question title="importMode: 'fetch'가 필요한가요?">

아니요. 모든 import 모드가 Studio 변경 사항을 따라갑니다.

</Question>

</FAQ>

## 유용한 링크

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [구성 참조](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
- [자체 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)
