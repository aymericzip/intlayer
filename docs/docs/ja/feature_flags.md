---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags：Studioからrebuildなしで切り替える型付きフラグ"
description: "intlayer.config.tsでbooleanと型付きstringのfeature flagsを宣言し、React、Next.js、Vue、Svelte、Solid、Preact、Angular、Lit、vanilla JSでuseFlagを使って読み取り、Intlayer Studioからrebuildなしで切り替えます。"
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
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
    date: 2026-12-19
    changes: "ルールの`experiment`はデフォルトで実験のキーになります。アクセスキーがある場合、`intlayer build`はCMSの値とルールを含めます"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`experiments`を追加：フラグに対するターゲティングルール、段階的ロールアウト、A/Bテスト、およびバリアントがフラグに従う辞書とテーブル"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Next.js、Vue、Svelte、Solid、Preact、Angular、Lit、vanilla JS向けのuseFlagを追加。値はJSモジュールに書き込まれ、flags.jsonには設定した値のみを保持"
  - version: 10.0.0
    date: 2026-12-16
    changes: "初期履歴"
author: aymericzip
---

# Intlayer Feature Flags

Feature flagsを使うと、コードを変更せずに機能のオン・オフやバリアントの選択ができます。各フラグを`intlayer.config.ts`で宣言し、`useFlag`で読み取り、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)から切り替えます。実行中のアプリは、[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)を通じて数秒以内に新しい値を受け取ります。

> Feature flagsはプレビュー版です。APIは今後変更される可能性があります。

## 目次

<TOC />

## Intlayerのfeature flagsを使う理由

<AccordionGroup>
<Accordion header="設定から型付けされる">

booleanのフラグは`boolean`を返します。stringのフラグは宣言した値のunionを返すため、`useFlag("pricing-layout")`の型は`"grid" | "list"`になります。キーや値のタイプミスはコンパイル時にエラーになります。

</Accordion>
<Accordion header="rebuildなしで切り替え">

Studioで値を変更すると、`intlayer live`で動作しているすべてのアプリが数秒以内に反映します。機能の段階的な公開や、本番で不具合のある機能のオフに使えます。

</Accordion>
<Accordion header="Studioなしでも動作">

値はプロジェクト内のJSONファイルにあります。アクセスキーがない場合は、そのファイルを編集すればアプリが読み取ります。Studioが追加するのは、リモート編集とライブ更新だけです。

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
<Step number={3} title="フラグをStudioにpushする">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys)でアクセスキーを作成し（新しいキーはデフォルトでフラグの読み取りと書き込みができます）、`.env`に追加してから、設定をpushします。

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

フラグは、Studioの**Feature flags**ページにデフォルト値とともに表示されます。Studioの環境ごとに値が異なります。

</Step>
<Step number={4} title="変更をライブで反映する">

Live Contentを有効にしてから、アプリを`intlayer live`と一緒に起動します。

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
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

Studioでフラグを切り替えると、ページはリロードなしで更新されます。

`intlayer live 3000:4143`は、アプリをポート`3000`で、liveルートを`/_intlayer`以下で提供します。Next.jsやその他のサーバーについては、[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)を参照してください。

</Step>
</Steps>

## フラグの宣言

`flags`の各キーが1つのフラグです。キーには英字、数字、`.`、`_`、`-`が使え、最大100文字です。

| フィールド    | 型                      | 説明                                                                          |
| ------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | 必須。                                                                        |
| `values`      | `string[]`              | `string`フラグでは必須。取りうる値で、1つ以上、重複なし。                     |
| `default`     | `boolean \| string`     | 誰かが変更するまで使われる値。デフォルトは`false`、または`values`の最初の値。 |
| `description` | `string`                | Studioに表示されます。                                                        |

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

## ターゲティングと実験

デフォルトでは、すべての訪問者が環境の値を受け取ります。`experiments`は一部の訪問者に別の値を配信し、フラグに従うコンテンツを選ぶこともできます。フラグが宣言するのは値だけで、それ以外はすべて実験に記述します。

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // フランス語を話すすべての訪問者
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // 次にモバイル訪問者の10 %
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 訪問者の20 %が参加
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| フィールド     | 説明                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------- |
| `flag`         | 必須。実験が配信するフラグのキー。                                                                  |
| `rules`        | どの訪問者がどの値を受け取るかを決めるルール。                                                      |
| `dictionaries` | バリアントがフラグに従う辞書。[コンテンツを選ぶフラグ](#コンテンツを選ぶフラグ)を参照してください。 |
| `database`     | バリアントがフラグに従うデータベーステーブル。                                                      |
| `description`  | 実験の目的。                                                                                        |

Intlayerはルールを順番に読み取ります。フラグの最初の実験のルールが、次の実験のルールより先です。最初に当てはまったルールで決まり、どのルールにも当てはまらない訪問者は環境の値を受け取ります。

| ルール       | 適用対象                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `target`     | `when`に一致するすべての訪問者。                                                                                                     |
| `rollout`    | `when`に一致する訪問者の`percentage` %。割合を上げても、すでに含まれている訪問者は維持されます。                                     |
| `experiment` | `when`に一致する訪問者の`allocation` %（デフォルトは全員）を、`weight`に応じて`arms`に振り分けます。最初のアームがコントロールです。 |

`when`はルールの対象を絞り込みます。設定したすべてのフィールドが一致する必要があります。

| フィールド    | 一致する対象                                                 |
| ------------- | ------------------------------------------------------------ |
| `locales`     | 訪問者のロケール。`"fr"`は`"fr-CA"`にも一致します。          |
| `countries`   | 訪問者の国（ISOコード）。サーバーが提供する場合に限ります。  |
| `urlPatterns` | ページのpathname。`*`は任意の文字に一致します：`"/blog/*"`。 |
| `devices`     | `"mobile"`、`"tablet"`、`"desktop"`のいずれか。              |

訪問者は訪問のたびに同じ値を受け取ります。Intlayerは匿名のidを`INTLAYER_VISITOR` cookieに保存し、そこから値を導き出します。リクエストもフラグごとの保存も不要です。ロールアウトと実験にはこのidが必要なため、訪問者のいない読み取り（buildやスクリプト）では`target`ルールだけが適用されます。

値を確認するには、URLで強制します。その訪問が終わるまで強制されたままになります。

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag`と`getFlag`は、訪問者に配信された値を返します。`getFlagDecision`は、どのルールまたは実験がその値を選んだかも教えてくれます。

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

宣言から結果までのA/Bテストの手順は、[A/Bテスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)を参照してください。

> Studioで設定したルールは、`intlayer.config.ts`のルールより先に適用されます。`intlayer live`を通じて、またはアクセスキーを持つ次の`intlayer build`でアプリに反映されます。

## コンテンツを選ぶフラグ

実験によって、辞書をフラグに従わせることができます。コンポーネントはこれまでどおり辞書を読み取り、フラグを読み取ることはありません。

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      ja: "残り3枠",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // 訪問者のアームのバリアント
```

- 文字列フラグは、その値と同じ名前のバリアントを配信します。`"default"`はデフォルトのエントリを配信するため、コンテンツを選ぶフラグは`values`に`"default"`を宣言する必要があります。
- 真偽値フラグは、`true`のときはフラグと同じ名前のバリアントを、`false`のときはデフォルトのエントリを配信します。
- 辞書が宣言していないバリアントの場合は、プロバイダーのバリアント、次にデフォルトのエントリが使われます。
- 呼び出しに渡したバリアント（`useIntlayer("cta", { variant: "urgent" })`）が常に優先されます。
- 辞書が従えるフラグは1つだけです。
- 辞書にフラグの値に対応するバリアントがない場合、`intlayer build`が警告します。その値を割り当てられた訪問者にはデフォルトのエントリーが表示されます。

### サーバーサイドレンダリング

サーバーはまだ訪問者を知りません。idのない訪問者が受け取る値をレンダリングし、ブラウザは同じ出力でhydrationを行います。訪問者の値はhydrationの直後に適用されます。シングルページアプリでは、最初のレンダリングから表示されます。

サーバーで訪問者の値をレンダリングするには、リクエストの訪問者が誰かをIntlayerに伝えます。

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

これらの機能のコストは、使ったときにだけかかります。`experiments`のないプロジェクトには、このコードは一切bundleされません。

## 値の取得元

Intlayerは、次の順序で最初の有効な値を選びます。

1. `intlayer live`がアクセスキーで動作している間、またはアクセスキーを持つ`intlayer build`が取得した、環境のStudioの値。
2. `.intlayer/flag/flags.json`。手動で編集できます。
3. 宣言の`default`。

`flags.json`には、設定した値だけが入ります。Intlayerが値を書き込むことはないため、`intlayer.config.ts`で変更した`default`は、ファイルで設定されていないすべてのフラグに適用されます。デフォルトに戻すには、ファイルからキーを削除します。

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

アクセスキーがない場合、`intlayer build`はファイルとデフォルト値だけを読み取ります。アクセスキーがある場合は、Studioで設定した値とルールも取得してbuildに書き込みます。`flags.json`には書き込みません。宣言に一致しない値（JSONのタイプミス、削除されたstring値）は、ターミナルに警告を出して無視され、デフォルトが適用されます。ファイル自体は書いたままです。

チームで同じローカルの値を共有する場合は`flags.json`をcommitし、各開発者が独自の値を持つ場合は無視してください。`npx intlayer build --clean`では保持されます。

## 本番環境では

build時に、Intlayerは値を`.intlayer/main/flags.mjs`に書き込みます。これはアプリにバンドルされる単純なJavaScriptモジュールです。`flags.json`がimportされることはなく、デプロイしたアプリに`.intlayer`フォルダーは不要です。

> アプリのbuildが完了するまで、`.intlayer`はそのままにしておいてください。bundlerはこれを通じてフラグを解決します。`intlayer build`からアプリのbuildまでの間に、削除したり、buildコンテキスト（`.dockerignore`、CIキャッシュ）から除外したりしないでください。

バンドルされたアプリは、buildの値を保持します。rebuildなしでフラグを切り替えるには、`intlayer live`でLive Contentを有効にして実行します（[ステップ4](#セットアップ)）。

- **ブラウザー**は`intlayer live`をリッスンし、開いているページを更新します。
- **サーバー**（サーバーレンダリング、APIルート）は、バックグラウンドで値を更新します。頻度は最大で1秒に1回です。
- **単純なNodeサーバー**（bundlerなし）は、`.intlayer/main`に生成された値を読み取ります。このフォルダーも一緒にデプロイしてください。

プロキシモード（`intlayer live 3000:4143`）では、アプリとLive Contentが1つのポートを共有します。サブドメインや追加のルートは不要です。[Live Contentをデプロイする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md#live-contentをデプロイする)を参照してください。

## Studioからフラグを切り替える

Studioの**Feature flags**ページには、選択した環境のフラグが一覧表示されます。環境は上部のバーで切り替えます。

- スイッチでbooleanフラグを、リストでstringフラグを切り替えます。
- 本番での変更では、最初に確認が求められます。
- **デフォルトにリセット**は、値がデフォルトと異なるときに表示されます。
- `intlayer.config.ts`から削除されたフラグは、**宣言されなくなったフラグ**に移動します。アプリはこれを無視します。どのブランチでも使われなくなったら削除してください。

プロジェクトの管理者とメンバーはフラグを切り替えられます。レビュアーは閲覧のみ可能です。

## FAQ

<FAQ>

<Question title="Intlayer Studioは必要ですか？">

いいえ。アクセスキーがない場合は、`.intlayer/flag/flags.json`を編集すれば、アプリが読み取ります。Live Contentが有効で`npx intlayer live`が実行中であれば、ファイルを編集すると開いているページも更新されます。

</Question>
<Question title="ユーザー、ロケール、訪問者の一定割合をターゲットにできますか？">

はい、`experiments`を使えば、ロケール、国、URL、デバイス、訪問者の割合、A/Bテストで対象を絞れます。[ターゲティングと実験](#ターゲティングと実験)を参照してください。StudioからA/Bテストを開始することもできます。[A/Bテスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)を参照してください。

</Question>
<Question title="フラグの変更は、すでにデプロイ済みのアプリにも適用されますか？">

はい。アプリが`intlayer live`で動作しLive Contentが有効であれば、開いているページとサーバーレンダリングの両方が変更に追従します。そうでない場合、アプリは次のbuildまでbuild時の値を保持します。[本番環境では](#本番環境では)を参照してください。

</Question>
<Question title="フラグでバンドルは重くなりますか？">

ほとんど変わりません。値は、生成されたモジュールに書かれた小さなオブジェクトです。ライブ接続が開くのは、コンポーネントがフラグを読み取り、Live Contentが有効なときだけです。

</Question>
<Question title="サーバーサイドレンダリングではどうなりますか？">

コンポーネントはhydrationの不一致なしにレンダリングされます。Next.jsでは、サーバーがライブの値をレンダリングしてHTMLと一緒に送信します。他のフレームワークでは、コンポーネントはサーバー上とhydration中にbuild時の値をレンダリングし、その後ライブの値を表示します。コンポーネントの外の`getFlag`は、常にライブの値を返します。

</Question>

</FAQ>
