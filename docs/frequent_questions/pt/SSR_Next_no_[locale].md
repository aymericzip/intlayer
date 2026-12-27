---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: "Usar o Intlayer no Next.js sem [locale] no caminho"
description: Aprenda como usar o Intlayer com Next.js sem `[locale]` no caminho da página.
keywords:
  - locale
  - caminho
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuração
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - next-no-locale-path
author: aymericzip
---

# É possível usar o Intlayer com Next.js sem `[locale]` no caminho da página?

Sim, é possível usar o Intlayer com Next.js sem `[locale]` no caminho da página. No entanto, não é recomendado fazer isso, pois dividir sua página permite ativar mais palavras-chave nos motores de busca. Seu SSR também pode ser impactado.

Se você quiser fazer isso, siga os mesmos passos descritos no guia [Intlayer com Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md),

- sem `src/proxy.ts` / `src/middleware.ts`
- sem `generateStaticParams`

```tsx fileName="src/app/layout.tsx"
import type { FC, PropsWithChildren } from "react";

const LocaleLayout: FC<PropsWithChildren> = ({ children }) => (
  <html lang={undefined} dir={undefined}>
    <body className={inter.className}>{children}</body>
  </html>
);

export default LocaleLayout;
```

```tsx fileName="src/app/page.tsx"
import type { FC } from "react";
import { ClientComponentExample } from "@components/ClientComponentExample";
import { ServerComponentExample } from "@components/ServerComponentExample";
import { PageContent } from "@components/pageContent";
import { type NextPageIntlayer, IntlayerClientProvider } from "next-intlayer";
import { IntlayerServerProvider } from "next-intlayer/server";

const Page: FC = () => {
  return (
    <IntlayerServerProvider>
      <PageContent />
      <ServerComponentExample />

      <IntlayerClientProvider>
        <ClientComponentExample />
      </IntlayerClientProvider>
    </IntlayerServerProvider>
  );
};

export default Page;
```

```tsx fileName="src/components/pageContent.tsx"
"use client";

import { type FC } from "react";
import { useIntlayer } from "next-intlayer";
import { useHTMLLanguage } from "@hooks/htmlTextDir";

export const PageContent: FC = () => {
  useHTMLLanguage();
  const content = useIntlayer("page");

  return (
    <>
      <p>{content.getStarted.main}</p>
      <code>{content.getStarted.pageLink}</code>
    </>
  );
};
```

```tsx fileName="src/hooks/htmlTextDir.ts"
"use client";

import { useEffect } from "react";
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "next-intlayer";

export const useHTMLLanguage = () => {
  const { locale } = useLocale();

  useEffect(() => {
    if (!document) return;

    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```
