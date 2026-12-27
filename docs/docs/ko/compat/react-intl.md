---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "React Intl에서 Intlayer로 마이그레이션"
description: "compat adapter를 사용하여 React 애플리케이션을 react-intl에서 Intlayer로 마이그레이션하는 방법을 알아보세요."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `reactIntl()`로 변경"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# React Intl에서 Intlayer로 마이그레이션

호환 어댑터는 ICU MessageFormat과 `react-intl`(FormatJS)의 모든 `Formatted*` 컴포넌트를 처리하므로 React 앱을 Intlayer로 옮길 수 있습니다.

## 해야 할 일

프로젝트에서 initialization 명령을 실행하여 시작하세요:

```bash
npx intlayer init --interactive
```

Vite에서는 `reactIntl()`을 추가하세요. 빌드 시점에 `react-intl`을 `@intlayer/react-intl`로 alias합니다. Next.js 같은 다른 번들러에서는 import를 직접 바꾸고 해당 번들러용 Intlayer 플러그인(`next-intlayer/server`의 `withIntlayer`)을 추가하세요.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Astro에서는 `astro-intlayer/compat`의 통합을 사용하세요. `intlayer()`와 Vite 플러그인을 대체하며, `react-intl` import는 그대로 유지됩니다:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## 내부적으로 어떻게 작동하는지

`IntlProvider`는 `messages` prop 없이 그대로 사용합니다. 빌드가 키를 추출하고 메시지는 런타임에 Intlayer 사전에서 가져옵니다. `react-intl`로 남겨 둔 import는 원래 타입을 유지합니다. 메시지 id 타입을 지정하려면 `@intlayer/react-intl`에서 import하세요.

- **ICU MessageFormat:** Intlayer는 ICU pluralization, selection, date/number formatting, rich text tags를 네이티브로 완벽하게 지원하는 `resolveMessage(..., 'icu')` resolver를 사용합니다.
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })`와 `<FormattedMessage id="a.b">`는 Intlayer compiler plugins (`@intlayer/babel` / `@intlayer/swc`)로 식별되어 flat dotted keys를 변환하므로 첫 번째 segment가 올바른 Intlayer dictionary key로 resolve됩니다.
- **Formatters:** `<FormattedNumber>`, `<FormattedDate>` 등은 `Intl`을 사용하는 native `core/formatters`로 연결됩니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

단계별 설정은 [react-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-intl_to_intlayer.md)를 참고하세요.

## 자주 묻는 질문

<FAQ>

<Question title="react-intl의 `lang/en.json` 파일을 그대로 유지할 수 있나요?">

네. `format: "react-intl"`을 지정하고 `./src/lang/${locale}.json` 같은 파일을 가리키는 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. 각 id의 첫 번째 segment가 Intlayer dictionary가 되므로 `home.title`은 `home` dictionary에 속합니다. Intlayer가 번역을 다시 기록해도 파일은 flat한 구조를 유지합니다.

</Question>

<Question title="Intlayer에서 React 컴포넌트 밖에서도 `createIntl`이 동작하나요?">

네. `@intlayer/react-intl`의 `createIntl`은 컴파일된 dictionary를 기반으로 하는 `IntlShape`을 반환하며, 서버 라우트나 유틸리티에서 사용할 수 있습니다. `messages`와 `cache` 인자는 받지만 사용하지 않습니다.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="`formats`, `defaultRichTextElements`, `onError`는 여전히 적용되나요?">

네. `timeZone`과 함께 `IntlProvider`나 `createIntl`에 계속 전달하세요. 모든 메시지와 formatter에 적용됩니다. `messages`와 `onWarn`은 API 호환성을 위해 받지만 아무 동작도 하지 않습니다. Intlayer는 자체 dictionary에서 메시지를 로드하기 때문입니다. `messages`에 전달하던 JSON import는 제거해 번들에 포함되지 않게 하세요.

</Question>

</FAQ>
