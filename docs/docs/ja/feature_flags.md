---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flags：CMSからrebuildなしで切り替える型付きフラグ"
description: "intlayer.config.tsでbooleanと型付きstringのfeature flagsを宣言し、React、Next.js、Vue、Svelte、Solid、Preact、Angular、Lit、vanilla JSでuseFlagを使って読み取り、Intlayer CMSからrebuildなしで切り替えます。"
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-17
    changes: "Next.js、Vue、Svelte、Solid、Preact、Angular、Lit、vanilla JS向けのuseFlagを追加。値はJSモジュールに書き込まれ、flags.jsonには設定した値のみを保持"
  - version: 10.0.0
    date: 2026-12-16
    changes: "初期履歴"
author: aymericzip
---

# Intlayer Feature Flags

Feature flagsを使うと、コードを変更せずに機能のオン・オフやバリアントの選択ができます。各フラグを`intlayer.config.ts`で宣言し、`useFlag`で読み取り、[Intlayer CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_CMS.md)から切り替えます。実行中のアプリは、[Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)を通じて数秒以内に新しい値を受け取ります。

> Feature flagsはプレビュー版です。APIは今後変更される可能性があります。

## 目次

<TOC />

## Intlayerのfeature flagsを使う理由

<AccordionGroup>
<Accordion header="設定から型付けされる">

booleanのフラグは`boolean`を返します。stringのフラグは宣言した値のunionを返すため、`useFlag("pricing-layout")`の型は`"grid" | "list"`になります。キーや値のタイプミスはコンパイル時にエラーになります。

</Accordion>
<Accordion header="rebuildなしで切り替え">

CMSで値を変更すると、`intlayer live`で動作しているすべてのアプリが数秒以内に反映します。機能の段階的な公開や、本番で不具合のある機能のオフに使えます。

</Accordion>
<Accordion header="CMSなしでも動作">

値はプロジェクト内のJSONファイルにあります。アクセスキーがない場合は、そのファイルを編集すればアプリが読み取ります。CMSが追加するのは、リモート編集とライブ更新だけです。

</Accordion>
</AccordionGroup>

## セットアップ

<Steps>
<Step number={1} title="フラグを宣言する">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

開発サーバーを再起動するか、`npx intlayer build`を実行します。Intlayerはフラグの型を生成し、値をローカルで上書きできる空の`.intlayer/flag/flags.json`を作成します。

</Step>
<Step number={2} title="フラグを読み取る">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

`useFlag`はインジェクションコンテキスト（フィールドの初期化子またはコンストラクター）で呼び出します。

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

islandでは、そのフレームワークの`useFlag`を使います。

  </Tab>
</Tabs>

`useFlag`を使うコンポーネントは、値が変わると再レンダリングされます。

</Step>
<Step number={3} title="フラグをCMSにpushする">

[Intlayer CMS](https://app.intlayer.org/projects#access-keys)でアクセスキーを作成し（新しいキーはデフォルトでフラグの読み取りと書き込みができます）、`.env`に追加してから、設定をpushします。

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

フラグは、CMSの**Feature flags**ページにデフォルト値とともに表示されます。CMSの環境ごとに値が異なります。

</Step>
<Step number={4} title="変更をライブで反映する">

Live Syncを有効にしてから、アプリを`intlayer live`と一緒に起動します。

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

CMSでフラグを切り替えると、ページはリロードなしで更新されます。

`intlayer live 3000:4143`は、アプリをポート`3000`で、liveルートを`/_intlayer`以下で提供します。Next.jsやその他のサーバーについては、[Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)を参照してください。

</Step>
</Steps>

## フラグの宣言

`flags`の各キーが1つのフラグです。キーには英字、数字、`.`、`_`、`-`が使え、最大100文字です。

| フィールド    | 型                      | 説明                                                                          |
| ------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | 必須。                                                                        |
| `values`      | `string[]`              | `string`フラグでは必須。取りうる値で、1つ以上、重複なし。                     |
| `default`     | `boolean \| string`     | 誰かが変更するまで使われる値。デフォルトは`false`、または`values`の最初の値。 |
| `description` | `string`                | CMSに表示されます。                                                           |

stringフラグは宣言した値のみを受け付けます。自由入力のテキストはサポートされないため、コードが扱うすべての値が事前にわかります。

## フラグの読み取り

コンポーネントの外（server components、loader、middleware、APIルート、Astroのページ、Nodeスクリプト）では、`getFlag`で現在の値を読み取ります。

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

各フレームワークのパッケージは、`getFlag`、`getFlags`、`subscribeFlags`を再エクスポートします。`subscribeFlags`は、変更のたびにコールバックを呼び出します。

## 値の取得元

Intlayerは、次の順序で最初の有効な値を選びます。

1. `intlayer live`がアクセスキーで動作している間は、環境のCMSの値。メモリ上に保持されます。
2. `.intlayer/flag/flags.json`。手動で編集できます。
3. 宣言の`default`。

`flags.json`には、設定した値だけが入ります。Intlayerが値を書き込むことはないため、`intlayer.config.ts`で変更した`default`は、ファイルで設定されていないすべてのフラグに適用されます。デフォルトに戻すには、ファイルからキーを削除します。

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build`は、ファイルとデフォルト値だけを読み取ります。宣言に一致しない値（JSONのタイプミス、削除されたstring値）は、ターミナルに警告を出して無視され、デフォルトが適用されます。ファイル自体は書いたままです。

チームで同じローカルの値を共有する場合は`flags.json`をcommitし、各開発者が独自の値を持つ場合は無視してください。`npx intlayer build --clean`では保持されます。

## 本番環境では

build時に、Intlayerは値を`.intlayer/main/flags.mjs`に書き込みます。これはアプリにバンドルされる単純なJavaScriptモジュールです。`flags.json`がimportされることはなく、デプロイしたアプリに`.intlayer`フォルダーは不要です。

> アプリのbuildが完了するまで、`.intlayer`はそのままにしておいてください。bundlerはこれを通じてフラグを解決します。`intlayer build`からアプリのbuildまでの間に、削除したり、buildコンテキスト（`.dockerignore`、CIキャッシュ）から除外したりしないでください。

バンドルされたアプリは、buildの値を保持します。rebuildなしでフラグを切り替えるには、`intlayer live`でLive Syncを有効にして実行します（[ステップ4](#セットアップ)）。

- **ブラウザー**は`intlayer live`をリッスンし、開いているページを更新します。
- **サーバー**（サーバーレンダリング、APIルート）は、バックグラウンドで値を更新します。頻度は最大で1秒に1回です。
- **単純なNodeサーバー**（bundlerなし）は、`.intlayer/main`に生成された値を読み取ります。このフォルダーも一緒にデプロイしてください。

プロキシモード（`intlayer live 3000:4143`）では、アプリとLive Syncが1つのポートを共有します。サブドメインや追加のルートは不要です。[Live Syncをデプロイする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md#live-syncをデプロイする)を参照してください。

## CMSからフラグを切り替える

CMSの**Feature flags**ページには、選択した環境のフラグが一覧表示されます。環境は上部のバーで切り替えます。

- スイッチでbooleanフラグを、リストでstringフラグを切り替えます。
- 本番での変更では、最初に確認が求められます。
- **デフォルトにリセット**は、値がデフォルトと異なるときに表示されます。
- `intlayer.config.ts`から削除されたフラグは、**宣言されなくなったフラグ**に移動します。アプリはこれを無視します。どのブランチでも使われなくなったら削除してください。

プロジェクトの管理者とメンバーはフラグを切り替えられます。レビュアーは閲覧のみ可能です。

## FAQ

<FAQ>

<Question title="Intlayer CMSは必要ですか？">

いいえ。アクセスキーがない場合は、`.intlayer/flag/flags.json`を編集すれば、アプリが読み取ります。Live Syncが有効で`npx intlayer live`が実行中であれば、ファイルを編集すると開いているページも更新されます。

</Question>
<Question title="ユーザー、ロケール、訪問者の一定割合をターゲットにできますか？">

まだできません。フラグの値は環境ごとに1つです。ターゲティングルールと段階的なロールアウトは計画中です。

</Question>
<Question title="フラグの変更は、すでにデプロイ済みのアプリにも適用されますか？">

はい。アプリが`intlayer live`で動作しLive Syncが有効であれば、開いているページとサーバーレンダリングの両方が変更に追従します。そうでない場合、アプリは次のbuildまでbuild時の値を保持します。[本番環境では](#本番環境では)を参照してください。

</Question>
<Question title="フラグでバンドルは重くなりますか？">

ほとんど変わりません。値は、生成されたモジュールに書かれた小さなオブジェクトです。ライブ接続が開くのは、コンポーネントがフラグを読み取り、Live Syncが有効なときだけです。

</Question>
<Question title="サーバーサイドレンダリングではどうなりますか？">

コンポーネントはhydrationの不一致なしにレンダリングされます。Next.jsでは、サーバーがライブの値をレンダリングしてHTMLと一緒に送信します。他のフレームワークでは、コンポーネントはサーバー上とhydration中にbuild時の値をレンダリングし、その後ライブの値を表示します。コンポーネントの外の`getFlag`は、常にライブの値を返します。

</Question>

</FAQ>
