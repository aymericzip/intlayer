---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Vite에서는 `reactIntlVitePlugin()`을 추가하세요. 빌드 시점에 `react-intl`을 `@intlayer/react-intl`로 alias합니다. Next.js 같은 다른 번들러에서는 import를 직접 바꾸고 해당 번들러용 Intlayer 플러그인(`next-intlayer/server`의 `withIntlayer`)을 추가하세요.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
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
