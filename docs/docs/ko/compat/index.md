---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "기존 i18n 라이브러리를 위한 Intlayer 호환 어댑터"
description: "compat adapter를 사용하여 기존 i18n 솔루션을 Intlayer로 마이그레이션하세요."
keywords:
  - compat
  - 마이그레이션
  - 국제화
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Intlayer Compat Adapters

Intlayer는 가장 널리 쓰이는 i18n 라이브러리용 **호환 어댑터**를 제공하므로, 큰 애플리케이션을 다시 작성하지 않고 마이그레이션할 수 있습니다.

이 adapter package들은 기존 i18n 라이브러리와 **동일한 공개 API**를 노출하지만, 런타임에 모든 번역 작업을 Intlayer에 위임합니다.

## 작동 방식

compat adapter를 사용할 때, 애플리케이션의 import를 다시 작성하거나 번역 hook 및 component 사용 방법을 변경할 필요가 없습니다. 대신 Intlayer의 bundler plugin이 기존 import를 자동으로 Intlayer compat package로 별칭 지정합니다.

예를 들어, 개발자가 `import { useTranslation } from 'react-i18next'`를 `import { useTranslation } from '@intlayer/react-i18next'`로 대체하면(bundler plugin을 통해 자동으로 수행됨), 앱은 Intlayer 사전에서 제공되는 번역과 함께 계속 작동합니다. `@intlayer/*` 패키지에서 import하면 키도 Intlayer 사전을 기준으로 타입이 지정됩니다. TypeScript는 번들러 alias를 따라가지 않습니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 사용 가능한 Compat Adapters

아래에서 기존 라이브러리를 선택하여 원활하게 마이그레이션하는 방법을 확인하세요:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/lingui.md)

단계별 가이드는 [마이그레이션 개요](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration.md)에 정리되어 있습니다.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer compat 어댑터는 Vite에서만 동작하나요?">

아니요. `next-intl`과 `next-i18next`는 Next.js 플러그인을 제공하고, `@nuxtjs/i18n`은 Nuxt 모듈로 대체되며, `ngx-translate`는 Vite 플러그인과 함께 Angular CLI용 esbuild 플러그인을 제공합니다. 그 외 환경에서는 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration.md)에 설명된 대로 import를 `@intlayer/*` 패키지로 바꾸고 번들러의 Intlayer 플러그인을 추가하면 됩니다. Astro에서는 `astro-intlayer/compat`가 어댑터마다 하나의 통합을 내보냅니다.

</Question>

<Question title="compat 어댑터와 Intlayer로의 전체 마이그레이션은 어떻게 다른가요?">

compat 어댑터는 `t()`나 `<FormattedMessage>` 같은 기존 호출을 유지한 채 Intlayer dictionary에서 값을 제공합니다. 전체 마이그레이션은 이러한 호출을 `useIntlayer`로 바꾸고 콘텐츠를 컴포넌트 옆의 `.content.ts` 파일로 옮깁니다. 어댑터로 시작해 컴포넌트를 하나씩 전환할 수 있습니다.

</Question>

<Question title="compat 어댑터를 사용하려면 JSON 번역 파일을 변환해야 하나요?">

아니요. [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)은 Intlayer가 기존 메시지 파일을 가리키게 하고 그 `format`을 선언합니다. `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui`, `po`를 지원합니다. Intlayer는 빌드 타임에 이를 dictionary로 컴파일하므로, 번역가는 계속 같은 파일에서 작업할 수 있습니다.

</Question>

</FAQ>
