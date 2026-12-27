---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027년 Next.js를 위한 최고의 i18n 솔루션 - 벤치마크 리포트
description: next-intl, next-i18next, Intlayer와 같은 Next.js 국제화(i18n) 라이브러리를 비교합니다. 번들 크기, 누수, 반응성에 관한 상세 성능 리포트.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - 성능
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "벤치마크 결과 업데이트"
  - version: 9.5.7
    date: 2026-09-23
    changes: "벤치마크 결과 업데이트"
  - version: 9.5.1
    date: 2026-09-11
    changes: "벤치마크 결과 업데이트"
  - version: 8.9.8
    date: 2026-05-18
    changes: "GitHub 스타 비교 추가"
  - version: 8.7.5
    date: 2026-01-06
    changes: "벤치마크 초기화"
---

# Next.js i18n 라이브러리 - 2027 벤치마크 리포트

동일한 Next.js 앱(10개 페이지, 10개 언어)을 각 i18n 라이브러리로 만들고 브라우저가 무엇을 다운로드하는지 측정했습니다.

## 목차

<Toc/>

## 인터랙티브 벤치마크

<I18nBenchmark framework="nextjs" vertical/>

## 결과 참조:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [전체 벤치마크 데이터 보기](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (2026년 12월 5일)
- [전체 벤치마크 저장소 보기](https://github.com/intlayer-org/benchmark-i18n)

## 서론

국제화 라이브러리는 애플리케이션에 큰 영향을 미칩니다. 주요 위험은 사용자가 한 페이지만 방문할 때 모든 페이지와 모든 언어의 콘텐츠를 로드하는 것입니다.

예를 들어, 가장 좋지 않은 사례의 경우 국제화 후 페이지 크기가 거의 2배까지 커질 수 있습니다.

i18n 라이브러리의 또 다른 영향은 개발 속도 저하입니다. 컴포넌트를 여러 언어를 지원하는 다국어 콘텐츠로 변환하는 작업은 시간이 많이 걸립니다.

이 문제는 해결하기 어렵기 때문에 DX에 초점을 맞춘 솔루션부터 성능이나 확장성에 초점을 맞춘 솔루션 등 다양한 대안이 존재합니다. Intlayer는 이러한 모든 차원에서 최적화를 시도합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## TL;DR

- **가장 가벼운 페이지**: `next-intlayer`와 `next-translate`는 i18n이 없는 앱에 1~2 KB를 추가합니다.
- **가장 유행하는 옵션**: `next-intl`. 무겁고(`next-intlayer`의 약 2.6배) 대규모 앱에서 최적화하기 복잡합니다.
- **인기 있고 플러그인이 많음**: `next-i18next`. 이 라이브러리도 무겁습니다(`next-intlayer`의 약 4.1배).
- **피해야 할 솔루션**: 심각한 성능 문제, 벤더 종속성, 빌드를 깨뜨리는 버그가 있는 `gt-next`와 `lingo.dev`.

![Next.js용 i18n 구성 13가지(static 및 scoped dynamic)의 페이지당 JavaScript 다운로드 크기: next-intlayer 145.2 KB부터 tolgee 281.4 KB까지, i18n이 없으면 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## 앱 테스트하기

무료 [i18n SEO 스캐너](https://intlayer.org/i18n-seo-scanner)로 내 페이지에 이런 문제가 있는지 확인할 수 있습니다.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 문제점

다국어 앱이 번들에 미치는 영향을 제한하는 두 가지 주요 방법이 있습니다:

- 번들러가 특정 페이지에서 사용되지 않는 콘텐츠를 트리 쉐이킹(tree-shake)할 수 있도록 JSON(또는 콘텐츠)을 파일 / 변수 / 네임스페이스별로 분리합니다.
- 사용자의 언어로만 페이지 콘텐츠를 동적으로 로드합니다.

이러한 접근 방식의 기술적 한계:

**동적 로딩**

`[locale]/page.tsx`와 `generateStaticParams`를 사용해도 Next.js는 빌드 시 `locale`을 상수로 취급하지 않습니다. 따라서 Webpack과 Turbopack이 모든 언어를 모든 페이지에 넣을 수 있습니다. 이를 제한하는 주된 방법은 동적 import입니다(예: `import(`./locales/${locale}.json`)`).

그러면 Next.js는 언어마다 JS 파일을 하나씩 생성하고, 브라우저는 추가 HTTP 요청으로 이를 가져옵니다.

> `Tolgee`(`/public`의 JSON 파일에 `fetch()`)와 `next-translate`(`getStaticProps`)도 추가 요청이 한 번 발생합니다.

**콘텐츠 분리**

`t('my-object.my-key')`를 쓰면 라이브러리가 키를 찾기 위해 보통 JSON 전체가 필요하므로 사용하지 않는 콘텐츠도 함께 전송됩니다.

이를 완화하기 위해 일부 라이브러리는 페이지별로 로드할 네임스페이스를 선언하도록 요구합니다(예: `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`).

반면, `Paraglide`는 빌드 전에 JSON을 `const en_my_var = () => 'my value'`와 같은 평면적인 심볼로 변환하는 추가 단계를 추가합니다. 이론적으로 이는 페이지에서 사용되지 않는 콘텐츠의 트리 쉐이킹을 가능하게 합니다. 나중에 살펴보겠지만, 이 방법에도 장단점이 있습니다.

마지막으로, `Intlayer`는 빌드 시 최적화를 적용하여 `useIntlayer('my-key')`가 해당 콘텐츠로 직접 대체되도록 합니다.

## 연구 방법론

이 벤치마크에서는 다음과 같은 라이브러리를 비교했습니다:

- `Base App` (i18n 라이브러리 없음)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

제가 리뷰한 버전입니다. 12월 보고서는 더 최신 버전을 측정했습니다.

앱은 App Router를 사용하는 Next.js `16.5.0`에서 실행됩니다.

**10개의 페이지**와 **10개의 언어**를 가진 다국어 앱을 구축했습니다.

**네 가지 로딩 전략**을 비교했습니다:

| 전략          | 네임스페이스 없음 (글로벌)                   | 네임스페이스 포함 (스코프)                                      |
| :------------ | :------------------------------------------- | :-------------------------------------------------------------- |
| **정적 로딩** | **Static**: 시작 시 모든 것을 메모리에 로드. | **Scoped static**: 네임스페이스별 분리; 시작 시 모든 것을 로드. |
| **동적 로딩** | **Dynamic**: 로케일별 온디맨드 로딩.         | **Scoped dynamic**: 네임스페이스 및 로케일별 세분화된 로딩.     |

![10개 언어, 10개 페이지의 이론적 콘텐츠 누수: 스코프 분할과 동적 로딩을 모두 적용하면 30 KB, 하나만 적용하면 300 KB, 둘 다 없으면 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## 전략 요약

- **Static**: 간단함. 초기 로드 후 네트워크 지연 없음. 단점: 큰 번들 크기.
- **Dynamic**: 초기 무게 감소(지연 로딩). 로케일이 많을 때 적합함.
- **Scoped static**: 복잡한 추가 네트워크 요청 없이 코드 구조를 유지(논리적 분리).
- **Scoped dynamic**: 코드 분할 및 성능을 위한 최선의 접근 방식. 현재 뷰와 활성 로케일에 필요한 것만 로드하여 메모리 사용을 최소화함.

### 측정 항목:

각 페이지는 실제 브라우저에서 열었고, 크기는 gzip 기준입니다.

- **국제화 라이브러리 크기**: 번들링, 트리 쉐이킹 및 미니피케이션 후의 i18n 라이브러리 크기입니다. 빈 컴포넌트 내의 프로바이더(예: `NextIntlClientProvider`) + 훅(예: `useTranslations`) 코드의 크기를 의미합니다. 여기에는 번역 파일의 로딩은 포함되지 않습니다.
- **페이지당 JavaScript**: 각 벤치마크 경로에 대해 브라우저가 해당 방문을 위해 가져오는 스크립트의 양으로, 스위트 내 페이지 전체(및 보고서에서 합산하는 경우 로케일 전체)의 평균값입니다.
- **다른 로케일에서의 누수**: 감시 대상 페이지에서 실수로 로드되는 동일한 페이지의 다른 언어 콘텐츠입니다. 이 콘텐츠는 불필요하며 피해야 합니다(예: `/en/about` 페이지 번들에 포함된 `/fr/about` 페이지 콘텐츠).
- **다른 경로에서의 누수**: 앱의 **다른 화면**에 대해서도 동일한 개념입니다. 한 페이지만 열었는데 다른 페이지의 텍스트가 함께 따라오는지 여부입니다(예: `/en/contact` 페이지 번들에 포함된 `/en/about` 페이지 콘텐츠). 높은 점수는 빈약한 분리 또는 지나치게 넓은 번들을 나타냅니다.
- **평균 컴포넌트 번들 크기**: 공통 UI 조각들을 하나의 거대한 앱 수치 안에 숨기는 대신 **하나씩** 측정합니다. 이는 국제화가 일상의 컴포넌트를 조용히 부풀리는지 여부를 보여줍니다. 예를 들어, 컴포넌트가 재렌더링되면 메모리에서 그 모든 데이터를 로드하게 됩니다.
- **언어 전환 반응성**: 앱 자체 컨트롤을 사용하여 언어를 전환하고 페이지가 명확하게 전환될 때까지 걸리는 시간을 측정합니다. 실험실의 미세한 단계가 아닌 방문자가 체감하는 시간입니다.
- **언어 전환 후 렌더링 작업**: 좁은 범위의 후속 조치로, 전환이 진행된 후 인터페이스가 새 언어로 다시 그려지는 데 소요된 노력을 측정합니다. "체감" 시간과 프레임워크 비용이 다를 때 유용합니다.
- **초기 페이지 로드 시간**: 탐색부터 테스트한 시나리오에 대해 브라우저가 페이지를 완전히 로드한 것으로 간주할 때까지의 시간입니다.
- **하이드레이션 시간**: 앱이 이를 노출할 때, 클라이언트가 서버 HTML을 실제로 클릭할 수 있는 것으로 전환하는 데 걸리는 시간입니다. 표의 대시(-)는 해당 구현이 이 벤치마크에서 신뢰할 수 있는 하이드레이션 수치를 제공하지 않았음을 의미합니다.

## GitHub 스타

GitHub 스타는 프로젝트의 인기, 커뮤니티 신뢰 및 장기적인 관련성을 나타내는 강력한 지표입니다. 기술적 품질을 직접적으로 측정하는 것은 아니지만, 얼마나 많은 개발자가 프로젝트가 유용하다고 생각하고 진행 상황을 팔로우하며 채택할 가능성이 있는지를 반영합니다.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## 커밋 활동

스타는 인기를, 커밋은 프로젝트에 투입된 작업량을 보여줍니다. 작성 시점 기준으로 Intlayer의 커밋 수는 약 8,700개로, 여기서 비교한 대부분의 라이브러리보다 많고 `next-intl`이나 `next-i18next`의 약 5배입니다.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer는 모노레포이므로 이 수치에는 모든 프레임워크 패키지, CLI, 문서가 포함됩니다. 커밋 수는 품질이 아닌 활동의 지표로 읽어 주세요.

## npm 다운로드

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

다운로드 수는 가장 오래된 라이브러리에 유리합니다. 몇 년 전에 선택한 모든 프로젝트와 모든 CI 실행이 지금도 설치하기 때문입니다.

AI 어시스턴트가 이를 더 키웁니다. 학습 중에 가장 많이 본 `next-intl`이나 `i18next`를 기본으로 제안하기 때문입니다. 다운로드 수보다는 벤치마크로 비교하세요.

## 결과 상세

### 1 - 피해야 할 솔루션

`gt-next`나 `lingo.dev`와 같은 일부 솔루션은 분명히 피하는 것이 좋습니다. 이들은 벤더 종속성(vendor lock-in)과 코드베이스 오염을 결합합니다. 이를 구현하기 위해 많은 시간을 투자했음에도 불구하고, TanStack Start나 Next.js에서 제대로 작동하지 않았습니다.

발생한 문제점들:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- 144 KB 페이지에 약 55 KB를 추가합니다.
- General Translation을 사용한 가장 첫 번째 빌드에서 `Quota Exceeded, please upgrade your plan` 메시지가 표시되었습니다.
- 번역이 렌더링되지 않습니다: `Error: <T> used on the client-side outside of <GTProvider>`. 라이브러리의 버그로 보입니다.
- `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` 오류로 앱이 깨졌습니다. [제 제보](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) 후 24시간 안에 메인테이너가 수정했습니다.
- Next.js 페이지의 정적 렌더링을 차단합니다.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- AI 할당량을 초과하면 빌드가 막히므로, 비용을 내지 않으면 프로덕션에 배포할 수 없습니다.
- 컴파일러가 콘텐츠의 거의 40%를 놓쳤습니다. 모든 `.map`을 평평한 컴포넌트 블록으로 다시 작성해야 했습니다.
- CLI에 버그가 있어 아무 이유 없이 설정 파일을 초기화하곤 했습니다.
- 콘텐츠를 추가하면 빌드 시 생성된 JSON 파일이 지워졌습니다. 새 키 몇 개 때문에 기존 키 300개 이상이 사라질 수 있었습니다.

</Tab>
</Tabs>

### 2 - 실험적인 솔루션

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

아이디어는 흥미롭지만 아직 실용적이지 않습니다. 반응성 문제가 있어 provider를 강제로 리렌더링해야 했습니다. 문서도 꽤 불명확해서 시작하기가 더 어렵습니다. 보고서에는 이 라이브러리의 Next.js 수치가 없습니다.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

혁신적이고 잘 고안된 접근 방식이지만, 광고된 트리 쉐이킹은 제 Next.js와 TanStack Start 설정에서 작동하지 않았습니다. 워크플로도 다른 옵션보다 복잡하고, Next.js보다 Vite에 더 초점을 맞춘 도구로 보입니다.

push할 때마다 JS 파일을 다시 생성해야 하는 점이 마음에 들지 않습니다. 머지 충돌 위험이 늘 따라다닙니다.

모든 언어가 번들에 남고 지연 로딩할 방법이 없어, 언어를 추가할 때마다 페이지가 커집니다.

현재 로케일을 위한 스토어(React 컨텍스트 등)가 없습니다. 각 노드가 쿠키나 localStorage에서 로케일을 읽으며, 이 불필요한 작업이 컴포넌트 반응성을 떨어뜨립니다.

> 라이브러리 크기가 0에 가까운 이유는 사용하는 로직만 담은 코드가 코드베이스 안에 생성되기 때문입니다. Intlayer는 빌드 시 주입되는 환경 변수로 비슷한 결과를 얻습니다. 결국 둘 다 `next-intl`과 `next-i18next`보다 2.6~9배 가볍습니다.

</Tab>
</Tabs>

### 3 - 수용 가능한 솔루션

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

위 문제들 중 상당수를 해결하지만, 비슷한 도구보다 도입하기 어려웠습니다. 타입 안전성이 없어서 누락된 키를 감지하려고 함수를 직접 래핑해야 했습니다. 라이브러리는 비교적 무겁습니다(14.3 KB, `next-intlayer`의 약 2.8배).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

가장 유행하는 옵션이자 AI 에이전트가 가장 많이 추천하는 옵션이지만, 제 생각에는 잘못된 추천입니다. 시작하기는 쉽지만 누수를 제한하기는 복잡합니다. 동적 로딩, 네임스페이스, TypeScript 타입을 결합하면 개발 속도가 크게 느려집니다. `NextIntlClientProvider`와 `useTranslations`의 크기는 13.2 KB입니다(`next-intlayer`의 약 2.6배). 예전에는 정적 렌더링을 차단했습니다. `setRequestLocale()` 헬퍼가 `en.json` 같은 중앙 집중식 파일에서는 이를 해결한 듯하지만, 콘텐츠를 `en/shared.json` 같은 네임스페이스로 나누면 정적 렌더링이 여전히 깨집니다.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

초창기 솔루션 중 하나라서 아마 가장 인기 있는 옵션이며, 커뮤니티 플러그인도 많습니다. 주요 단점은 `next-intl`과 같고, `I18nProvider`와 `useTranslation`의 크기는 21.3 KB입니다(`next-intlayer`의 약 4.1배).

메시지 형식도 다릅니다: `next-intl`은 ICU MessageFormat을 사용하는 반면, `i18next`는 자체 형식을 사용합니다.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

`next-intl`이나 `next-i18next`와 크게 다르지 않습니다. 한 네임스페이스의 번역을 위한 `scopedT()` 함수는 번들 크기에 사실상 영향을 주지 않습니다.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

자주 칭찬받는 라이브러리입니다. `lingui extract` / `lingui compile` 워크플로는 다른 대안보다 복잡했고, 뚜렷한 장점은 없었습니다. 일관성 없는 문법(`t()`, `t''`, `i18n.t()`, `<Trans>`)은 AI도 혼란스럽게 합니다.

</Tab>
</Tabs>

### 4 - 추천 사항

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

`t()` 스타일 API를 좋아한다면 가장 추천하는 라이브러리이며, 가장 가벼운 라이브러리 중 하나입니다(3.2 KB). `next-translate-plugin`이 `getStaticProps`를 통해 네임스페이스를 로드합니다. 설정에서 페이지별로 선언하는 방식은 `next-intl`이나 `next-i18next`보다 유지 관리하기 쉽습니다. `3.1.2` 버전에서는 정적 렌더링이 작동하지 않아 Next.js가 동적 렌더링으로 폴백했습니다.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

제가 직접 만든 솔루션이므로 평가하지 않겠습니다.

</Tab>
</Tabs>

### 개인적인 의견

이 의견은 개인적인 것이며 벤치마크 결과에는 영향을 미치지 않습니다. i18n 세계에서는 번역된 콘텐츠를 위해 `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>`와 같은 패턴에 대한 합의가 자주 보입니다. 대부분의 i18n 라이브러리는 `const t = useTranslation('xx')`와 `<>{t('xx.xx')}</>` 패턴을 따릅니다.

React에서 함수를 `ReactNode`로 주입하는 것은 제 생각에 안티 패턴입니다. 거의 느껴지지 않더라도 피할 수 있는 복잡성과 약간의 JavaScript 실행이 추가됩니다.

## 자주 묻는 질문

<FAQ>

<Question title="Next.js App Router에 가장 좋은 i18n 라이브러리는 무엇인가요?">

무엇을 최적화하려는지에 따라 다릅니다. 2026년 12월 보고서에서는 `next-intlayer`와 `next-translate`가 가장 가벼운 페이지를 만들었으며, i18n이 없는 동일한 앱에 1~2 KB를 더했습니다. `t()` 스타일 API를 원한다면 `next-translate`가 좋은 선택입니다. `next-intl`과 `next-i18next`는 인기가 있지만, 라이브러리가 `next-intlayer`보다 각각 약 2.6배, 4.1배 무겁습니다. 참고로 저는 Intlayer의 제작자입니다.

</Question>

<Question title="next-intl과 next-i18next의 차이점은 무엇인가요?">

둘 다 `t()` 함수를 제공하며, 사용하지 않는 콘텐츠를 줄이기 위해 페이지별로 선언하는 namespace에 의존합니다. 주요 차이는 메시지 형식과 용량입니다. `next-intl`은 ICU MessageFormat을 사용하고 `next-i18next`는 i18next 형식을 사용합니다. 이 벤치마크에서 provider와 hook의 용량은 `next-intl`이 13.2 KB, `next-i18next`가 21.3 KB입니다.

</Question>

<Question title="Next.js 페이지가 모든 언어의 번역을 로드하는 이유는 무엇인가요?">

Next.js는 `[locale]/page.tsx`와 `generateStaticParams`를 사용하더라도 `locale`을 빌드 타임 상수로 취급하지 않으므로, Webpack이나 Turbopack이 모든 페이지에 모든 언어를 번들링할 수 있습니다. 요청이 하나 늘어나는 대신, 현재 locale의 메시지를 dynamic import로 로드하세요. Intlayer에서는 `dictionary.importMode`를 `'dynamic'`으로 설정하고 `@intlayer/swc`를 설치합니다. [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)를 참조하세요.

</Question>

</FAQ>
