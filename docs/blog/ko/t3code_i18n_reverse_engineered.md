---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "T3 Code의 i18n: 첫 픽셀이 뜨기 전 370 KB"
description: "T3 Code는 성능만큼은 절대 타협하지 않는다고 말합니다. 그런데 번역 기능을 출시했습니다. 프로덕션 번들을 뜯어봤습니다. 프랑스어 사용자는 첫 픽셀이 뜨기 전에 370 KB의 i18n을 받고, 카탈로그의 63%는 열어보지도 않은 화면을 위한 것이며, 모든 문자열은 두 번씩 전송되고, 라이브러리 호출은 18,000번에 달하고, 아무도 언급하지 않은 투자자 링크까지 있었습니다."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - 국제화
  - i18n
  - 번들 크기
  - 블로그
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# T3 Code의 i18n을 리버스 엔지니어링했습니다: 품질은 더 이상 약속이 아닙니다

일주일도 채 되지 않은 얼마 전, 모두가 T3 Code의 텔레메트리를 들여다보고 있었습니다([좋은 요약은 여기](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code는 Theo Browne이 만든 코딩 에이전트용 오픈소스 앱입니다. 텔레메트리 논점은 내 컴퓨터에서 나가는 데이터에 관한 것이었습니다. 그래서 저도 코드를 파헤쳐 봤습니다. 이 글은 들어오는 데이터에 관한 이야기입니다.

11월 12일, T3 Code는 [#31313](https://github.com/pingdotgg/t3code/pull/31313)과 [#33169](https://github.com/pingdotgg/t3code/pull/33169)를 머지하며 웹, 데스크톱, 모바일 전반에서 다국어를 지원하기 시작했습니다. 2주 뒤: 10개 언어, 10,298개 문자열. 저는 프로덕션 번들을 빌드해서 하나하나 분해해 봤습니다.

<iframe title="T3 Code의 i18n을 리버스 엔지니어링했습니다: 품질은 더 이상 약속이 아닙니다" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

프랑스어 사용자가 받는 것:

- 첫 픽셀이 나타나기 전에 gzip 기준 **370 KB**의 i18n: 39 KB 런타임과 331 KB 카탈로그.
- 그중 **절반 이상**은 열어본 적 없는 화면을 위한 것.
- **모든 문자열이 두 번**: 영어로 한 번, 프랑스어로 한 번.
- **38 KB**의 i18n 런타임. react-i18next의 두 배이며, 영어 사용자도 마찬가지.
- 렌더링할 때마다 JSX를 순회하고, 직렬화하고, 해시하고, 다시 만들어내는 `<T>` 컴포넌트: 일반 JSX의 **약 29배** 비용. 거기에 더해, 다른 호출들이 렌더링마다 문자열을 다시 해시하고 파싱하지 않도록 라이브러리의 컴파일된 코드에 2주 동안 **직접 작성한 패치 3개**.
- 코드베이스 전체에 걸친 라이브러리 **18,000번 호출**. 누군가 오타를 고치면 깨지는 해시를 키로 사용.
- 모바일에서는 모든 설치본에 **아홉 개 언어 전부**(바이트코드 3.6 MB). 덜 극적이지만 여전히 쓸모없는 짐.

Theo는 그 라이브러리를 만든 회사의 투자자이기도 합니다. 뒤에서 다루겠습니다.

> "많은 앱이 잘못된 기술적 결정과 '슬롭'에 발목을 잡혀 왔습니다. 우리는 그렇지 않았고, T3 Code의 성능이 자랑스럽습니다."
>
> T3 Code의 `AGENTS.md`, "Performance without compromise" 항목

[![T3 Code의 AGENTS.md 강조 표시: "절대 타협할 수 없는 것들", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

저장소에 쓰기엔 꽤 대담한 문장입니다. 성능은 T3 Code가 "절대 타협할 수 없다"고 한 목록에 올라 있습니다. 그래서 그 말을 그대로 믿고 확인해 봤습니다.

Theo는 같은 파일에 규칙 하나를 더 남겼습니다.

[![T3 Code의 AGENTS.md에 있는 Theo의 노트 강조 표시: "measure twice, cut once"와 "yagni"를 모두 따를 것](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

두 번 재고 한 번 자르라. 그럼 재 봅시다.

> **공개:** 저는 경쟁 i18n 라이브러리인 [Intlayer](https://intlayer.org)를 만들었습니다. 이 글은 중립적인 리뷰가 아니라 경쟁사의 시각이 담긴 글로 읽어 주세요.

<TOC/>

## T3 Code가 고른 라이브러리: GT

T3 Code는 [General Translation](https://github.com/generaltranslation/gt)(GT)을 선택했습니다. 웹과 데스크톱에는 `gt-react`, 모바일에는 `gt-react-native`입니다.

GT는 라이브러리라기보다 회사입니다. SDK는 MIT 라이선스로 무료입니다. 돈은 AI 번역에서 벌립니다. `gt translate`가 문자열을 GT 서버로 보내고, 번역 결과를 GT의 CDN에서 내려줍니다. SDK는 그 입구일 뿐입니다.

내세우는 말은 "키가 없다"입니다. 영어 텍스트 자체가 키입니다. JSX는 `<T>`로, 문자열은 `gt()`로, 상수는 `msg()`로 감쌉니다.

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

그다음 `gt generate`가 모든 영어 문자열을 해시하고, 언어별로 그 해시를 키로 하는 거대한 카탈로그 하나를 씁니다.

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code는 GT의 번역 서비스를 전혀 쓰지 않습니다. 자체 i18n 가이드에도 _"GT 클라우드는 없다"_고 적혀 있습니다. 팀은 번역을 JSON에 직접 씁니다. 종속(lock-in)을 다루는 부분에서 다시 나오니 기억해 두세요.

## #1 런타임: 38 KB, 모두가 비용을 치릅니다

런타임은 모든 페이지 로드마다 모든 사용자에게 전달됩니다. i18n 라이브러리는 언어를 감지하고, 알맞은 번역을 불러오고, 번역이 없을 때 대체하고, 복수형·날짜·숫자를 포맷합니다. 주류 라이브러리들은 이것을 gzip 기준 **5~20 KB**로 해냅니다.

GT는 T3 Code의 시작 경로에 패키지 일곱 개를 올려놓습니다. **minify 기준 117 KB, gzip 기준 약 39 KB**입니다. 영어 사용자도 포함해서요.

| 패키지                           | Minified |
| -------------------------------- | -------: |
| `@generaltranslation/react-core` |  23.4 KB |
| `gt-i18n`                        |  23.4 KB |
| `@generaltranslation/icu`        |  20.1 KB |
| `generaltranslation`             |  16.2 KB |
| `@generaltranslation/format`     |  15.9 KB |
| `@generaltranslation/api`        |  12.4 KB |
| `gt-react`                       |   5.7 KB |

`@generaltranslation/api`는 엔드포인트까지 포함된 GT 클라우드용 클라이언트입니다. T3 Code는 이 클라우드를 쓰지 않는데도 클라이언트는 시작할 때 같이 전송됩니다.

벤치마크에서 가장 무거운 런타임입니다. react-i18next의 두 배, Lingui의 열 배가 넘습니다.

[![i18n 라이브러리만의 런타임 비용 (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### 라이브러리보다 텍스트가 더 무겁습니다

더 큰 라이브러리가 더 완전하다는 보장은 없습니다. 게다가 무거운 부분이 라이브러리인 경우는 드뭅니다.

아무 앱이나 생각해 보세요. 전형적인 i18n 라이브러리는 약 20 KB입니다. 한 페이지에 표시되는 텍스트는 약 30 KB 정도. 이제 같은 텍스트를 모든 언어마다 쌓아 보세요. 영어 30, 프랑스어 30, 스페인어 30, 이런 식으로요. 무게는 이렇게 쌓입니다.

T3 Code에서는 격차가 훨씬 더 큽니다. 라이브러리 39 KB 대 프랑스어 텍스트 331 KB. 다음 섹션을 위해 기억해 두세요.

### 팀도 알고 있었습니다

팀도 알고 있었습니다. 최초 PR에 수치가 적혀 있습니다.

[![T3 Code PR #31313: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

팀은 측정했고, 받아들였습니다. 좋습니다. 카탈로그는 다른 이야기입니다.

## #2 카탈로그: 첫 픽셀 전에 331 KB

같은 PR은 카탈로그도 측정했습니다. _"로케일마다 지연 `import()`로 로드(각 3.6 kB)"_. 설정 페이지만 번역되어 있던 당시에는 맞는 말이었습니다.

2주와 10,000개 문자열이 지난 지금, 각 로케일은 **705 KB ~ 1.16 MB**짜리 청크 하나입니다. 프랑스어는 **원본 842 KB, gzip 331 KB**. 번들 분석기에서 놓칠 수가 없습니다. 빨간 테두리를 친 열 개의 거대한 블록은 기능이 아니라 언어입니다.

![열 개의 언어 카탈로그를 표시한 T3 Code 웹 빌드의 트리맵](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

그리고 카탈로그가 들어오기 전까지 앱은 아무것도 렌더링하지 않습니다.

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

의도는 좋습니다. 아무도 영어가 번쩍 보이는 것을 원하지 않으니까요. 하지만 첫 프레임 전에 영어 사용자는 39 KB의 i18n을 내려받습니다. 프랑스어 사용자는 **370 KB**입니다.

![첫 페인트 이전에 내려받는 i18n JavaScript, 웹 앱 (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

프랑스어 사용자에게는 첫 프레임 전에 **gzip JavaScript가 +18%** 늘어나는 셈입니다.

데스크톱에서는 Electron이 디스크에서 읽으니 아무도 눈치채지 못합니다. 웹에서는 모두가 느낍니다. app.t3.codes, 그리고 Tailscale이나 T3 Connect 터널을 통해 T3 서버에 접속하는 모든 브라우저가 해당하며, 프로젝트가 이를 "제품의 핵심"이라고 부르는 바로 그 경로입니다. 대개 휴대폰에서, 네트워크를 통해서요.

### 63%는 다른 화면을 위한 것

그럼 그 331 KB에는 무엇이 들어 있을까요? 저는 10,298개 프랑스어 항목 각각을, 영어 원문을 포함하는 JavaScript 청크와 대조했습니다.

![T3 Code의 프랑스어 카탈로그 10,298개 문자열은 누가 필요로 할까?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**시작 시점에 쓰이는 것은 35%뿐입니다. 63%는 아직 열어보지 않은 화면을 위한 것입니다.** 스레드 뷰(1,014개 문자열), 패널 레이아웃 컨트롤(630), 연결 설정(510), "프로바이더 추가" 대화상자(392)… 그리고 177개 문자열은 클라이언트에서 아예 쓰이지 않습니다.

공정하게 말하면, 많은 앱 프레임워크는 링크에 마우스를 올리는 순간 페이지를 미리 로드합니다. T3 Code의 라우터(`defaultPreload: "intent"`를 쓰는 TanStack Router)도 라우트 청크에 대해 그렇게 하고, 설정 사이드바도 같은 방식으로 섹션을 미리 로드합니다. 그러니 페이지별 텍스트였더라도 일부는 어차피 내려받게 됩니다. 다만 첫 프레임 이후 백그라운드에서, 그리고 가리킨 페이지에 대해서만입니다. 여기서는 전부가 첫 페인트를 막습니다.

이것이 언어당 카탈로그 하나 방식의 함정입니다. 모든 컴포넌트에 연결된 거대한 전역 저장소입니다. 모든 `<T>`와 `gt()`가 같은 객체에서 읽기 때문에, 어떤 페이지도 자기 텍스트만 로드할 수 없습니다. 한 페이지를 보여주려면 전부를 로드해야 합니다.

### 1월에 이미 경고를 받았습니다

1월에 Theo는 General Translation 덕분에 국제화가 "f\*\*\* this"에서 "trivial"로 바뀌었다고 트윗했습니다. 우리는 그 마법에는 대가가 있다고 답했습니다. 모든 페이지에서 로드되는 거대한 JSON 파일이라고요.

[![General Translation을 칭찬한 Theo의 2026년 1월 스레드, 모든 페이지에서 로드되는 JSON에 대한 우리의 답글, 그리고 GT의 답변](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

GT의 답변: _"사실 영어 페이지를 방문할 때는 그런 일이 없고(JSON 로드 0건), 번역된 페이지를 최적화하는 데에도 많은 노력을 기울였습니다!"_

영어 페이지에서 JSON 로드 0건. 맞습니다. 번역된 페이지 최적화에 많은 노력이요? 열 달 뒤에도 프랑스어 사용자는 첫 픽셀 전에 331 KB를 내려받습니다.

### 모든 문자열이 두 번

GT는 런타임에 영어를 해시해서 번역을 찾습니다. 그래서 영어도 함께 전송되어야 합니다.

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

프랑스어 사용자는 모든 문자열을 두 번 내려받습니다. 컴포넌트 안의 영어로 한 번, 카탈로그의 프랑스어로 한 번.

![콘텐츠 vs 라이브러리 vs ICU 파서, 웹 시작 시점 (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

시작 시점에 모두에게 **영어 39 KB**(원본 162 KB). 그 위에 **프랑스어 331 KB**. 그에 비하면 라이브러리의 나머지 전부를 합쳐도 32 KB입니다. 무게는 콘텐츠에 있습니다.

## #3 렌더링마다 패치됨

크기만이 비용은 아닙니다. GT를 도입한 지 12일 뒤, 성능 PR([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame")은 GT의 컴파일된 `dist/` 파일을 패치해야 했습니다. 패치의 주석에 이유가 적혀 있습니다.

`patches/gt-i18n@1.0.40.patch`에서:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

`patches/@generaltranslation__format@0.1.9.patch`에서:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

T3 Code가 패치하기 전까지 GT는 렌더링할 때마다 해시, 파싱, 검증을 했습니다. (네 번째 패치인 [#38982](https://github.com/pingdotgg/t3code/pull/38982)는 Android에서 `gt-react-native`의 로케일 설정자를 고칩니다.)

패치는 정확한 버전에 고정되어 있는데, GT는 빠르게 릴리스됩니다. **2024년 7월 이후 `gt-react`는 694개 버전**, 지난달에만 20개, v12는 이미 프리릴리스 상태입니다. 업그레이드할 때마다 누군가 손으로 패치를 다시 해야 합니다.

### `<T>`가 렌더링될 때 하는 일

`<T>Clone <Var>{repo}</Var> and bring the local files.</T>`가 렌더링될 때 컴포넌트는:

<Steps spacing="xs">
<Step number={1} title="순회">

전달받은 JSX 트리를 순회합니다.

</Step>
<Step number={2} title="직렬화">

그것을 JSON으로 직렬화합니다(`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="해시">

그 JSON을 해시합니다(미리 계산된 `$_hash`가 전달되지 않는 한).

</Step>
<Step number={4} title="조회">

카탈로그에서 해시를 조회합니다.

</Step>
<Step number={5} title="다시 만듭니다">

`cloneElement`로 번역된 엘리먼트 사본을 다시 만듭니다.

</Step>
</Steps>

자식이 바뀔 때마다 이 과정을 거칩니다.

벤치마크를 해봤습니다. `react-dom/server`로 문단 2,000개를 렌더링했고, 두 방식 모두 프랑스어 출력은 동일합니다.

![번역된 문단 2,000개 렌더링: 일반 JSX 1.1 ms vs T 컴포넌트 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

`<T>` 하나당 약 **16 µs, 일반 JSX의 거의 30배**입니다. 치명적이진 않습니다. `<T>`는 로케일, 매개변수, 자식을 기준으로 메모이제이션하고, T3 Code는 일부 작업을 건너뛰는 React Compiler로 빌드하며, 앱도 여전히 쓸 만합니다. 이것은 상한값입니다. 첫 렌더링이거나 자식이 바뀐 재렌더링의 경우입니다.

Intlayer, Paraglide, i18next는 이 작업을 건너뜁니다. 콘텐츠를 미리 선언하면 컴포넌트는 트리 순회나 해싱 없이 읽습니다.

### ICU: 표준이지만 무겁다

애초에 왜 파서가 필요할까요? 카탈로그는 그냥 JSON입니다. 텍스트만 있고 로직은 없습니다. `{count, plural, one {# file} other {# files}}`처럼 작성된 복수형을 SDK가 실행할 수 있는 형태로 바꿔야 `t.myKey({ count: 2 })`가 "2 files"를 반환합니다. 그것이 파서의 역할입니다. 메시지 포맷과 SDK의 로직을 이어 주는 다리죠.

이 메시지들 뒤에 있는 파서는 ICU MessageFormat입니다. 네, ICU는 표준이 되었습니다. 하지만 무겁습니다. T3 Code 빌드에서 `@generaltranslation/icu`는 **gzip 기준 약 7 KB**(minify 20 KB)입니다. 게다가 Java와 C(ICU4J, ICU4C)를 위해 설계되었지, 전 세계 네트워크로 코드를 실어 보내는 JavaScript 앱을 위한 것이 아닙니다. 무겁고, 효율적이라는 보장도 없습니다. 그래서 여러 다른 라이브러리(i18next, vue-i18n, Paraglide, Intlayer)는 자체 메시지 포맷을 선택했습니다. 이에 대해서는 더 자세히 써 두었습니다:

- [ICU가 클라이언트 측 JavaScript에 맞지 않는 이유](https://intlayer.org/blog/why-icu-is-not-made-for-js)

팀이 i18n 라이브러리가 CPU를 태우지 않도록 2주 동안 패치를 세 개나 만들어야 했다면, 문제는 라이브러리의 설계에 있습니다.

## 모바일: 주머니 속의 아홉 개 언어 (대체로 괜찮습니다)

모바일에서 카탈로그는 "필요할 때 require"됩니다.

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

지연 `require()`는 카탈로그가 _실행되는_ 시점을 늦추지만, 카탈로그는 그래도 _포함됩니다_. Metro는 코드를 분할하지 않으므로 아홉 개 카탈로그가 모두 앱에 들어 있습니다.

![T3 Code의 iOS 번들 안에 있는 번역 카탈로그](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **JavaScript 번들의 21.7%**(22.4 MB 중 4.86 MB)가 번역입니다.
- Hermes 바이트코드로는 **+3.61 MB**(28.53 → 32.14 MB). 포함한 빌드와 제외한 빌드를 직접 만들어 확인했습니다.
- 영어 사용자는 하나도 읽지 않습니다. 나머지 사용자도 아홉 개 중 하나만 읽습니다.

모바일에서는 사소한 문제입니다. 앱은 한 번 설치되고 모든 것이 이미 기기에 있으니 첫 프레임을 막는 것은 없고, 언어 전환도 즉각적입니다. 페이지별 지연 로딩도 어차피 Metro가 번들 하나로 내보내므로 크게 달라지지 않을 겁니다.

실질적인 비용은 크기뿐입니다. 모든 설치본과 모든 무선 업데이트(`expo-updates`, `frequentUpdates: true`)마다 3.6 MB가 더 늘어납니다. 짜증스럽지만 스캔들은 아닙니다. 많은 다국어 모바일 앱이 같은 문제를 안고 있습니다.

해결책 하나: **사용자가 앱 안에서 자기 언어를 내려받아 로컬에 저장하게 하는 것**입니다.

그다음은 Hermes입니다. Hermes에는 `Intl.Locale`, `Intl.DisplayNames`, `Intl.PluralRules`가 없습니다. GT에는 이것들이 필요하니 FormatJS 폴리필이 들어옵니다. 런타임과 폴리필을 합치면 **minify 609 KB, gzip 178 KB**. `@formatjs/intl-getcanonicallocales` 하나만 162 KB입니다.

## #4 종속: 18,000번의 호출

### "키 없음"은 "작업 없음"이 아닙니다

`<T>`는 [태그 사이에 직접 쓴 텍스트](https://github.com/generaltranslation/gt)만 번역합니다. 모든 플레이스홀더, 레이블, 토스트, 에러 메시지에는 각각 함수 호출이 필요합니다.

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

세어 봤습니다. **1,279개 파일에서 GT 호출 18,087번**. 웹(11,576), 모바일(4,934), 공유 패키지와 데스크톱(1,577)입니다. **`gt()` 8,954, `msg()` 6,888, `<T>` 2,245**이며, 사람들이 빠뜨린 것을 잡아내기 위한 커스텀 린트 규칙까지 있습니다.

### 오타를 고치면 번역 아홉 개가 사라진다

그다음은 유지보수입니다. T3 Code 자체 i18n 가이드에 경고가 있습니다.

> "소스의 영어 텍스트는 한 글자도 바뀌어서는 안 됩니다. 해시가 키이고, 테스트가 그것을 검증하기 때문입니다."

> "로컬 모듈을 통한 re-export는 그 뒤의 모든 문자열을 숨기고, 다음 `gt generate`가 그 키들을 삭제합니다."

영어가 곧 키입니다. "recieve"를 고치면 해시가 바뀝니다. 프랑스어 번역은 사라지고, 나머지 여덟 개 언어의 번역도 함께 사라집니다. 에러도 경고도 없습니다. 앱은 영어로 대체됩니다.

### 죽은 키

죽은 키는 어차피 쌓입니다. CLI는 앱의 import를 따라가지 않고 폴더 전체를 스캔합니다. 2주가 지난 시점에서 **177개 항목(1.7%)**이 "Enter a project path."처럼 웹 앱이 전혀 배포하지 않는 코드에 속합니다. 모든 사용자가 모든 언어로 그것을 내려받습니다. 6개월 뒤에 다시 확인해 보겠습니다. 장담컨대, 로드되는 콘텐츠의 5~10%는 고아 상태가 되어 있을 겁니다.

### 떠나기 어렵다

기억하세요. T3 Code는 GT의 클라우드를 쓰지 않습니다. GT가 파는 유일한 것을 건너뛴 겁니다. 남은 것은 가장 덜 필요한 부분입니다. 비교 대상 중 가장 무거운 런타임이, **18,000개의 호출 지점**을 감싸고 있습니다.

그리고 떠나는 데는 큰 비용이 듭니다. 카탈로그는 GT 고유의 해시 함수를 키로 쓰고, 코드는 `<T>`, `gt()`, `msg()`로 가득합니다.

## 돈의 흐름을 따라가 보기

그렇다면 왜 GT일까요?

2월에 General Translation은 Theo의 채널에서 [영상 하나를 후원](https://www.youtube.com/watch?v=RYWrK2hsIB8)했습니다("Never mind (OpenAI won again)", 2026년 2월 6일: _"Thank you General Translation for sponsoring!"_).

[![Theo 영상의 스폰서 구간에 나온 General Translation 사이트](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

11월 10일, GT는 [2,700만 달러 투자 유치를 발표](https://slator.com/general-translation-raises-27-million/)했습니다(시드와 시리즈 A, A는 a16z 주도). 엿새 뒤에는 블로그를 통해 Paraglide JS가 "이제 General Translation의 일부"가 되었다고 발표했습니다. Paraglide 사용자들도 같은 방향으로 안내받고 있습니다. GT는 "GT 추론으로 가는 새로운 선택적 경로"를 약속하고, paraglidejs.com은 이제 메시지 번역에 GT를 추천합니다.

`gt-react`는 1년 전 주간 다운로드 3,300회에서 지난주 **443,000회**로 늘었습니다.

[![gt-react 주간 npm 다운로드](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

비즈니스 모델은요? AI 번역 판매입니다. 그리고 그들의 CLI는 GT 키(`GT_API_KEY`)만 받습니다. 자신의 OpenAI나 Anthropic 키를 가져와 쓸 수 없습니다.

하지만 시야를 넓혀 보세요. 지난 12개월 동안 react-i18next는 거의 **7억 번** 다운로드되었습니다. `gt-react`는 **340만 번**. 200분의 1입니다.

![지난 12개월간 npm 다운로드](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

투자금은 번역 서비스에 거는 베팅입니다. SDK가 제대로 버텨 주느냐는 별개의 문제입니다. T3 Code는 지금까지 나온 가장 큰 공개 답안입니다.

이제 제가 예고했던 부분입니다. 같은 투자 발표문은 GT의 엔젤 투자자들에게 감사를 전하는데, 그 명단에 **Theo Browne**이 있습니다. GT를 T3 Code에 들여온 PR을 쓴 사람은 Theo가 아니라 팀원이고, 발표문에는 그가 언제 투자했는지도 나와 있지 않습니다. 하지만 그것은 그의 앱이고, 그의 규칙("measure twice")이며, GT에 들어간 그의 돈입니다.

그래서, 출시하기 전에 전체 규모에서 누군가 측정해 봤을까요?

## General Translation은 피해야 할까요?

아마도요. 키 이름을 짓지 않아도 된다는 점은 솔깃하지만, T3 Code에서는 이런 대가가 따랐습니다.

<AccordionGroup>
<Accordion header="가장 무거운 런타임">

제가 측정한 중 가장 무거운 런타임: gzip 38 KB, 앱이 쓰지도 않는 클라우드 클라이언트 포함.

</Accordion>
<Accordion header="렌더마다 하는 작업">

렌더링마다 해싱과 파싱, 2주 만에 손으로 패치.

</Accordion>
<Accordion header="첫 페인트를 막는 카탈로그">

첫 페인트를 막는 331 KB 카탈로그, 대부분 열어보지 않은 화면용.

</Accordion>
<Accordion header="두 번 전송되는 문자열">

영어 이외 사용자에게는 모든 문자열이 두 번 전송됨.

</Accordion>
<Accordion header="18,000번의 수동 호출">

18,000번의 수동 호출.

</Accordion>
<Accordion header="오타 하나에 사라지는 번역">

오타 하나에 사라지는 번역.

</Accordion>
<Accordion header="벗어나기 어려움">

GT의 해시에 용접된 떠나기 어려운 코드베이스.

</Accordion>
<Accordion header="모바일 비용">

모바일에서는 더 작은 비용: 읽지 않는 언어를 위한 바이트코드 +3.6 MB, 그리고 Intl 폴리필.

</Accordion>
</AccordionGroup>

GT가 쓸모없다는 뜻은 아닙니다. 키 이름을 건너뛰면 시간을 아낄 수 있고, ICU는 진짜 표준이며, 호스팅 번역은 구매한다면 편리합니다. 하지만 GT는 키를 없애는 대신 수작업은 남겨 둡니다. 컴파일러라면 빌드 시점에 그 텍스트를 추출해서, 각 페이지에 자기 콘텐츠만 자기 언어로 실어 보낼 수 있습니다. 물론 빌드 시간이 듭니다. 저는 모든 사용자의 브라우저가 아니라 빌드 머신에서 비용을 치르겠습니다.

참고로 원문 텍스트를 키로 쓰는 것은 새로운 방식이 아닙니다. Lingui도 그렇게 하지만, 해싱과 컴파일을 빌드 시점에 해서 런타임은 3.4 KB입니다. GT는 그 작업을 브라우저에서, 렌더링할 때 합니다.

세 가지 접근 방식을 나란히 놓으면:

|                            | i18next (+ react-i18next)                     | GT (gt-react)                            | Intlayer (react-intlayer)                                                                           |
| -------------------------- | --------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 문자열 표시 방식           | 각각을 `t("key")`로 교체하고 JSON을 직접 작성 | 각각을 `<T>`, `gt()`, `msg()`로 감싸기   | 컴파일러를 쓰면 필요 없음. 컴파일러가 빌드 시점에 순수 JSX 텍스트를 추출. 또는 `useIntlayer("key")` |
| 키                         | 직접 정하는 이름: `t("thread.scrollHint")`    | 영어 텍스트의 해시                       | 컴파일러가 첫 단어들로 생성하며, 컴파일러가 소스에 기록하면 수정 가능                               |
| 카탈로그 구조              | 네임스페이스, 라우트별로 로드 가능            | 로케일당 파일 하나, CLI가 생성           | 컴포넌트·로케일별 딕셔너리 하나. 공유되는 것은 사용하는 페이지별로 묶임                             |
| 메시지 형식                | 자체 `{{var}}` 문법, 플러그인으로 ICU         | ICU MessageFormat, 런타임에 파싱         | 타입이 있는 콘텐츠 함수(`insert`, `enu`, `cond`…), ICU는 선택 사항                                  |
| 런타임 비용 (gzip)         | 18.3 KB                                       | 38.0 KB                                  | 4.8 KB                                                                                              |
| 렌더링 시 작업             | 키 읽기                                       | JSX를 순회, 직렬화, 해시                 | 키 읽기                                                                                             |
| 자동 번역                  | 내장 없음: 아무 도구나 TMS 사용               | GT의 서비스                              | 자신의 AI 프로바이더 키를 쓰는 CLI. 로컬이나 CI에서 실행                                            |
| 성숙도                     | 2012년부터                                    | 젊음, 번역 업체가 후원                   | 2024년부터                                                                                          |
| 커밋 수 (2026년 11월 30일) | 2,804 + 2,085 (저장소 두 개)                  | 4,053 (`generaltranslation/gt` 모노레포) | 8,040 (`aymericzip/intlayer` 모노레포)                                                              |

T3 Code는 GT를 측정하긴 했습니다. 설정 페이지 하나, 3.6 kB 카탈로그로 딱 한 번요. 앱 전체가 번역된 뒤에는 아무도 다시 측정하지 않았습니다. 그 두 번째 측정이 바로 "measure twice"의 몫입니다.

## 이제 누가 코드를 쓰는가?

T3 Code의 자체 가이드는 이제 대부분의 기여가 T3 Code 자신에게서 나온다고 말합니다.

> "참고: 대부분의 T3 Code 기여는 T3 Code 자체에서 나오며, 종종 원격으로 제어됩니다."
>
> T3 Code의 `AGENTS.md`, "A note from Theo"

즉 코딩 에이전트입니다. 팀은 여전히 예전만큼 코드에 신경을 쓰고 있을까요, 아니면 AI가 생성한 코드와 VC 자금이 소프트웨어를 나쁘게 만들고 있을까요?

2026년에, 여러분의 번역을 VC가 후원하는 회사에 맡기고 싶으신가요?

## 같은 앱, Intlayer로 (첫 결과)

그래서 T3 Code의 웹 앱을 같은 커밋 위에서 Intlayer로 마이그레이션했습니다: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Intlayer 9.9.4로, 영어 기준으로 측정했습니다(다른 로케일은 아직 채우지 않았습니다). 요약하면:

<AccordionGroup>
<Accordion header="런타임 크기">

Intlayer의 런타임은 6배 가볍습니다.

</Accordion>
<Accordion header="첫 프레임 전의 i18n">

첫 프레임 전에 영어 사용자는 Intlayer로 44 KB의 i18n을 내려받고, GT로는 78 KB를 내려받습니다. 프랑스어 사용자: Intlayer는 여전히 44 KB, GT는 409 KB입니다.

</Accordion>
<Accordion header="페이지 무게와 렌더 시간">

모든 페이지가 더 적은 JavaScript를 내려받습니다(2.2 MB 대비 2.0~2.1 MB). 하지만 영어에서는 여전히 GT가 먼저 렌더링합니다. 홈 화면은 GT가 578 ms, Intlayer가 948 ms에 준비되고, 설정 페이지는 GT가 4~17% 더 빠릅니다. 제 추측으로는, Intlayer가 시작 시 불러오는 딕셔너리는 19개의 개별 파일인 반면 GT의 영어는 컴포넌트 안에 들어 있기 때문입니다.

</Accordion>
<Accordion header="빌드 시간">

빌드는 Intlayer의 컴파일러로 33초, GT로 19초 걸립니다. 그것이 추가 단계입니다. 빌드할 때마다 컴파일러가 각 컴포넌트를 파싱하고, 텍스트를 추출하고, `useIntlayer()` 호출을 메모리 안에서 주입합니다. (`compiler.saveComponents` 옵션은 대신 그 변환 결과를 소스 파일에 다시 기록합니다. 한 번, 또는 새 텍스트가 들어올 때마다 가끔 실행하면 컴포넌트가 영구적으로 변환되고, 추가 단계는 사라집니다.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![첫 페인트 이전 i18n 바이트, 웹 앱 (gzip): General Translation vs. Intlayer, 영어 및 프랑스어 사용자](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_첫 페인트 이전 i18n 바이트, 웹 앱 (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![시작 시 로드되는 딕셔너리 청크를 표시한 Intlayer 기반 T3 Code 웹 빌드의 트리맵](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: 시작 시 로드되는 딕셔너리 청크_

  </Column>
</Columns>

> **참고:** Intlayer의 프랑스어 수치는 영어 측정값을 그대로 재사용했습니다. Intlayer에서 영어는 여러 딕셔너리 중 하나이고 그 위에 번역 레이어를 덧씌우지 않으므로, 프랑스어 사용자도 영어 사용자가 영어 딕셔너리를 로드하는 것과 똑같이 프랑스어 딕셔너리를 로드합니다.

## 결론

Intlayer도 완벽하지 않습니다. 이 문제를 몇 년간 엔지니어로서 붙잡고 있으면서, 2026년 12월 현재 웹에서 i18n을 하는 완벽한 방법은 없다고 확신하게 됐습니다. 비용은 어딘가에서 반드시 치릅니다. 런타임의 추가 요청과 작업으로 치르거나, 모든 것을 후처리하는 추가 빌드 시간으로 치릅니다. Intlayer는 주로 빌드 머신에서 비용을 치릅니다.

하지만 GT는 제가 본 최악의 구현 중 하나입니다. [Lingo.dev](https://github.com/lingodotdev/lingo.dev)가 떠오릅니다. AI가 생성한 SDK를 진입로로 삼는 또 다른 번역 벤더입니다. Lingo.dev는 아직 수정 사항을 내보내고 있지만, 점점 정리되는 분위기입니다. `lingo.dev` package는 이제 실행할 때마다 다른 패키지로 대체된다는 것과 지원이 2026년 말에 끝난다는 경고를 띄웁니다.

공정하게 말하면, GT는 아직 젊습니다. 새 자금과 AI가 가져오는 변화 덕분에 SDK가 나아질 수도 있습니다. 비즈니스 측면에서 2,700만 달러는 인상적이며, 로컬라이제이션 도구 분야에서 손꼽히는 규모의 투자입니다:

![로컬라이제이션 도구 분야의 투자 라운드: Smartling 1억 6,000만 달러, Lokalise 5,000만 달러, Weglot 4,500만 유로, Smartcat 4,300만 달러, General Translation 2,700만 달러, Lingo.dev 420만 달러](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

제 생각에 GT는 SDK보다 돈을 앞세웠습니다. 게다가 어떤 AI 모델이든 여러분의 문자열을 번역할 수 있는 지금, 번역을 판매하는 것은 이상한 비즈니스 모델입니다(다시 말하지만, Intlayer CLI는 여러분 자신의 AI 제공자 키로 동작합니다).

네, 이 글의 일부는 과제를 잘못 이해한 라이브러리에 답답함을 느낀 경쟁자의 비판입니다.

나머지 일부는 Theo를 향하고 있고, 그 부분이 쓰기 더 어렵습니다. 그는 몇 년 동안 제게 기준이 되어 준 사람입니다. 지금 우리는 서로 다른 것을 중요하게 여깁니다. 그는 점점 더 많은 영상을 올리고 더 많은 조회수와 수익을 좇으며, 출시하는 것의 품질에는 덜 신경 씁니다. T3 Code의 i18n은 제가 찾은 가장 분명한 사례입니다.

**면책 조항:** 저는 번역 관리를 위한 GT의 웹 앱을 써 본 적이 없습니다. 밖에서 보기에는 잘 만들어진 것 같습니다.

## 출처

- T3 Code PR: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (웹 i18n), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (모바일 i18n), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (GT 패치)
- T3 Code 문서: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- 텔레메트리: [Sulat 요약](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [General Translation SDK 소스](https://github.com/generaltranslation/gt)
- GT에 관한 Theo의 스레드와 답글, 2026년 1월 5~7일 (X)
- 후원 영상: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- GT 투자 유치: GT 블로그, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- npm 다운로드: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [npm의 gt-react](https://www.npmjs.com/package/gt-react)
- Lingo.dev: [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)의 대체 안내
- [i18n 라이브러리 벤치마크](https://github.com/intlayer-org/benchmark-i18n)
- [T3 Code에 대한 Intlayer 측정](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
