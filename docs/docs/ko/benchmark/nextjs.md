---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **가장 가벼운 페이지**: `next-intlayer`와 `next-translate`는 i18n이 없는 앱에 1~2 KB를 추가합니다.
- **가장 유행하는 옵션**: `next-intl`. 무겁고(`next-intlayer`의 약 2.6배) 대규모 앱에서 최적화하기 복잡합니다.
- **인기 있고 플러그인이 많음**: `next-i18next`. 이 라이브러리도 무겁습니다(`next-intlayer`의 약 4.1배).
- **피해야 할 솔루션**: 심각한 성능 문제, 벤더 종속성, 빌드를 깨뜨리는 버그가 있는 `gt-next`와 `lingo.dev`.

![Next.js용 i18n 구성 13가지(static 및 scoped dynamic)의 페이지당 JavaScript 다운로드 크기: next-intlayer 145.2 KB부터 tolgee 281.4 KB까지, i18n이 없으면 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## 목차

<Toc/>

## 인터랙티브 벤치마크

<I18nBenchmark framework="nextjs" vertical/>

2026년 12월 5일 리포트의 수치입니다: [전체 데이터](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [소스 코드](https://github.com/intlayer-org/benchmark-i18n).

## i18n이 페이지를 무겁게 만드는 이유

페이지에는 방문자의 언어로 된 해당 페이지의 텍스트만 필요합니다. 하지만 다음 두 종류의 텍스트가 번들에 자주 새어 들어갑니다.

- **다른 언어**: `/en/about`을 열 때의 `/fr/about` 콘텐츠.
- **다른 페이지**: `/en/about`을 열 때의 `/en/contact` 콘텐츠.

최악의 경우 페이지가 거의 2배로 커집니다. 누수량은 로딩 전략에 따라 달라집니다.

| 전략               | 다운로드되는 콘텐츠    | 트레이드오프                                 |
| :----------------- | :--------------------- | :------------------------------------------- |
| **Static**         | 모든 페이지, 모든 언어 | 단순함, 추가 요청 없음, 가장 큰 번들         |
| **Dynamic**        | 모든 페이지, 현재 언어 | 추가 요청 1회, 언어가 많을 때 적합           |
| **Scoped static**  | 현재 페이지, 모든 언어 | 네임스페이스별로 콘텐츠 분할, 추가 요청 없음 |
| **Scoped dynamic** | 현재 페이지, 현재 언어 | 가장 작은 다운로드, 추가 요청 1회            |

![10개 언어, 10개 페이지의 이론적 콘텐츠 누수: 스코프 분할과 동적 로딩을 모두 적용하면 30 KB, 하나만 적용하면 300 KB, 둘 다 없으면 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### 언어별로 분할하기

`[locale]/page.tsx`와 `generateStaticParams`를 사용해도 Next.js는 빌드 시 `locale`을 상수로 취급하지 않습니다. 따라서 Webpack과 Turbopack이 모든 언어를 모든 페이지에 넣을 수 있습니다. 동적 import로 이를 피할 수 있습니다.

```ts
const messages = await import(`./locales/${locale}.json`);
```

그러면 Next.js는 언어마다 JS 파일을 하나씩 생성하고, 브라우저는 추가 HTTP 요청으로 이를 가져옵니다. `Tolgee`(`/public`의 JSON 파일에 `fetch()`)와 `next-translate`(`getStaticProps`)도 추가 요청이 한 번 발생합니다.

### 페이지별로 분할하기

`t('my-object.my-key')`를 쓰면 라이브러리가 키를 찾기 위해 보통 JSON 전체가 필요하므로 사용하지 않는 콘텐츠도 함께 전송됩니다. 라이브러리들은 세 가지 방식으로 이를 해결합니다.

| 접근 방식                                                                  | 라이브러리                                                                    |
| :------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| 각 페이지가 로드할 네임스페이스를 직접 선언                                | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| 빌드 전에 각 키를 함수로 변환해 번들러가 사용하지 않는 것을 제거할 수 있음 | `Paraglide`                                                                   |
| 빌드가 `useIntlayer('my-key')`를 해당 콘텐츠로 교체                        | `Intlayer`                                                                    |

## 라이브러리 리뷰

제목에 표시된 버전으로 각 라이브러리를 통합해 본 뒤의 개인적인 의견입니다. 크기는 최신 리포트의 수치입니다.

### 피해야 할 솔루션

둘 다 벤더 종속성에 더해 코드베이스까지 오염시킵니다. 많은 시간을 들였지만 Next.js에서도 TanStack Start에서도 끝내 작동시키지 못했습니다.

#### gt-next (11.1.24)

- 144 KB 페이지에 약 55 KB를 추가합니다.
- 맨 첫 빌드부터 `Quota Exceeded, please upgrade your plan`이 표시되었습니다.
- 번역이 렌더링되지 않습니다: `Error: <T> used on the client-side outside of <GTProvider>`. 라이브러리의 버그로 보입니다.
- `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` 오류로 앱이 깨졌습니다. [제 제보](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) 후 24시간 안에 메인테이너가 수정했습니다.
- Next.js 페이지의 정적 렌더링을 차단합니다.

#### @lingo.dev/compiler (0.4.12)

- AI 할당량을 초과하면 빌드가 막히므로, 비용을 내지 않으면 프로덕션에 배포할 수 없습니다.
- 컴파일러가 콘텐츠의 거의 40%를 놓쳤습니다. 모든 `.map`을 평평한 컴포넌트 블록으로 다시 작성해야 했습니다.
- CLI에 버그가 있어 아무 이유 없이 설정 파일을 초기화하곤 했습니다.
- 콘텐츠를 추가하면 빌드 시 생성된 JSON 파일이 지워졌습니다. 새 키 몇 개 때문에 기존 키 300개 이상이 사라질 수 있었습니다.

### 실험적인 솔루션

#### wuchale (0.26.6)

아이디어는 흥미롭지만 아직 실용적이지 않습니다. 반응성 문제가 있어 provider를 강제로 리렌더링해야 했습니다. 문서도 꽤 불명확해서 시작하기가 더 어렵습니다.

#### @inlang/paraglide-js (2.15.1)

혁신적이고 잘 고안된 접근 방식이지만, 광고된 트리 쉐이킹은 제 Next.js와 TanStack Start 설정에서 작동하지 않았습니다. 워크플로도 다른 옵션보다 복잡하고, Next.js보다 Vite에 더 초점을 맞춘 도구로 보입니다.

- 모든 언어가 번들에 남고 지연 로딩할 방법이 없어, 언어를 추가할 때마다 페이지가 커집니다.
- 현재 로케일을 위한 스토어(React 컨텍스트 등)가 없습니다. 각 노드가 쿠키나 localStorage에서 로케일을 읽으며, 이 불필요한 작업이 컴포넌트 반응성을 떨어뜨립니다.
- push할 때마다 JS 파일을 다시 생성해야 하는 점이 마음에 들지 않습니다. 머지 충돌 위험이 늘 따라다닙니다.

라이브러리 크기가 0에 가까운 이유는 사용하는 로직만 담은 코드가 코드베이스 안에 생성되기 때문입니다. Intlayer는 빌드 시 주입되는 환경 변수로 비슷한 결과를 얻습니다. 결국 둘 다 `next-intl`과 `next-i18next`보다 2.6~9배 가볍습니다. [Intlayer가 Paraglide보다 가벼울까?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/is_intlayer_lighter_than_paraglide.md)를 참고하세요.

### 수용 가능한 솔루션

#### @tolgee/react (7.2.0)

위 문제들 중 상당수를 해결하지만, 비슷한 도구보다 도입하기 어려웠습니다. 타입 안전성이 없어서 누락된 키를 감지하려고 함수를 직접 래핑해야 했습니다. 라이브러리는 비교적 무겁습니다(14.3 KB, `next-intlayer`의 약 2.8배).

#### next-intl (4.14.2)

가장 유행하는 옵션이자 AI 에이전트가 가장 많이 추천하는 옵션이지만, 제 생각에는 잘못된 추천입니다. 시작하기는 쉽지만 누수를 제한하기는 복잡합니다. 동적 로딩, 네임스페이스, TypeScript 타입을 결합하면 개발 속도가 크게 느려집니다. `NextIntlClientProvider`와 `useTranslations`의 크기는 13.2 KB입니다(`next-intlayer`의 약 2.6배).

예전에는 정적 렌더링을 차단했습니다. `setRequestLocale()` 헬퍼가 `en.json` 같은 중앙 집중식 파일에서는 이를 해결한 듯하지만, 콘텐츠를 `en/shared.json` 같은 네임스페이스로 나누면 정적 렌더링이 여전히 깨집니다.

#### next-i18next (16.3.0)

초창기 솔루션 중 하나라서 아마 가장 인기 있는 옵션이며, 커뮤니티 플러그인도 많습니다. 주요 단점은 `next-intl`과 같고, `I18nProvider`와 `useTranslation`의 크기는 21.3 KB입니다(`next-intlayer`의 약 4.1배). `next-intl`은 ICU MessageFormat을 쓰지만 이 라이브러리는 자체 메시지 형식을 씁니다.

#### next-international (1.3.1)

`next-intl`이나 `next-i18next`와 크게 다르지 않습니다. 한 네임스페이스의 번역을 위한 `scopedT()` 함수는 번들 크기에 사실상 영향을 주지 않습니다.

#### @lingui/core (6.6.0)

자주 칭찬받는 라이브러리입니다. `lingui extract` / `lingui compile` 워크플로는 다른 대안보다 복잡했고, 뚜렷한 장점은 없었습니다. 일관성 없는 문법(`t()`, `t''`, `i18n.t()`, `<Trans>`)은 AI도 혼란스럽게 합니다.

### 추천

#### next-translate (3.2.0)

`t()` 스타일 API를 좋아한다면 가장 추천하는 라이브러리이며, 가장 가벼운 라이브러리 중 하나입니다(3.2 KB). `next-translate-plugin`이 `getStaticProps`를 통해 네임스페이스를 로드합니다. 설정에서 페이지별로 선언하는 방식은 `next-intl`이나 `next-i18next`보다 유지 관리하기 쉽습니다.

`3.1.2` 버전에서는 정적 렌더링이 작동하지 않아 Next.js가 동적 렌더링으로 폴백했습니다.

#### next-intlayer (9.5.10)

제가 직접 만든 솔루션이므로 평가하지 않겠습니다.

### t()에 대한 개인적인 의견

대부분의 i18n 라이브러리는 `const t = useTranslation('xx')`와 `<>{t('xx.xx')}</>` 패턴을 따릅니다. React에서 함수를 `ReactNode`로 주입하는 것은 제 생각에 안티 패턴입니다. 거의 느껴지지 않더라도 피할 수 있는 복잡성과 약간의 JavaScript 실행이 추가됩니다.

## 인기도와 활동

### GitHub 스타

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### 커밋

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer는 모노레포이므로 커밋 수에 모든 프레임워크 패키지, CLI, 문서가 포함됩니다.

### npm 다운로드

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

다운로드 수는 가장 오래된 라이브러리에 유리합니다. 몇 년 전에 선택한 모든 프로젝트와 모든 CI 실행이 지금도 설치하기 때문입니다. AI 어시스턴트가 이를 더 키웁니다. 학습 중에 가장 많이 본 `next-intl`이나 `i18next`를 기본으로 제안하기 때문입니다. 다운로드 수보다는 벤치마크로 비교하세요.

## 방법론

앱은 App Router를 사용하는 Next.js `16.5.0`에서 실행됩니다. 각 페이지는 실제 브라우저에서 열었고, 크기는 gzip 기준입니다. 라이브러리 크기는 번역이 추가되기 전, 빈 컴포넌트에서 provider와 훅이 차지하는 비용입니다.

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

`wuchale`은 위에서 리뷰했지만 리포트에 Next.js 수치가 없습니다. 하이드레이션 시간이 없다면 해당 라이브러리에서 신뢰할 수 있는 값을 얻지 못했다는 뜻입니다.

## 내 앱 테스트하기

무료 [i18n SEO 스캐너](https://intlayer.org/i18n-seo-scanner)로 내 페이지에 이런 문제가 있는지 확인할 수 있습니다.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

다른 벤치마크: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md). 이 라이브러리들이 어디서 왔는지 알고 싶다면 [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)를 읽어 보세요.
