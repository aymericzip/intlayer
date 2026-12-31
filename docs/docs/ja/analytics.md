---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics：コンテンツ表示と A/B テスト"
description: "@intlayer/analyticsがページ/ロケールビューとコンテンツ露出をどのように追跡するか、そしてそれを活用してIntlayerコンテンツでA/Bテストを実行する方法について説明します。"
keywords:
  - Analytics (アナリティクス)
  - A/B Testing (A/Bテスト)
  - Audience (オーディエンス)
  - Internationalization (国際化)
  - Documentation (ドキュメント)
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "`identify()` によるログイン中のユーザーとその属性、Studio での言語・ユーザーの種類・属性によるフィルター、レポートからのチームの訪問の除外、`analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` が `useConversion()` と `useExperiment()` を置き換えます。実験はフラグから決まり、ゴールは自動で紐づけられます。Analytics のエクスポートを `/analytics` エントリーポイントに移動（例: `react-intlayer/analytics`）し、パッケージのルートから削除"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics` がインストールされている場合、アナリティクスをデフォルトで有効化"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc、@intlayer/analytics パッケージ、プロバイダ/ノードレベルのトラッキング、A/Bテスト、ダッシュボード"
author: aymericzip
---

# Intlayer Analytics ドキュメント

`@intlayer/analytics`はオプションのコンパニオンパッケージであり、**実際にどのコンテンツが訪問者に表示されたか**（どのページで、どのロケールで、翻訳されたコンテンツのどの特定の部分か）を把握できるようにします。これにより、オーディエンスを理解し、**コンテンツ上でA/Bテスト**を実行することができます。

## 目次

<TOC/>

## トラッキング対象

`@intlayer/analytics`は、3種類の匿名イベントをバッチ処理します：

| イベント           | どこでキャプチャされるか                                | 何がわかるか                                                                                                           |
| ------------------ | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | プロバイダレベル (`IntlayerProvider`)                   | 初回ロード、ルート変更、またはロケール切り替え時に、セッションがどのページとロケールを表示したか。                     |
| `content_exposure` | ノードレベル (`useIntlayer` / インタープリタプラグイン) | どの辞書キー（dictionary key）/ キーパスが実際に解決されて表示されたか。実験の一部である場合は、どの**バリアント**か。 |
| `conversion`       | `track()` を呼び出すすべての場所                        | 達成されたゴール（登録、クリック、購入など）。実行中の各実験のアームにも計上されます。                                 |

イベントはメモリに収集され、**約20秒に1回のバッチリクエスト**として送信されます。キー入力やレンダリングごとに送信されることはないため、アナリティクスが初回レンダリング時間に影響を与えたりすることはありません。ただし `track()` のゴールは例外で、すぐに送信されます。

## コンテンツA/Bテストをどのように強化するか

[実験](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)は、各訪問者がフラグのどの値、つまりコンテンツのどの[バリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)を受け取るかを決めます。Analytics は追加コードなしでループを完結させます。

1. ページビューごとに、訪問者が参加している各実験のアームを記録します。
2. `track()`のゴールに到達した訪問者は、ページに関係なく、それらのアームに1回ずつ計上されます。
3. ダッシュボードの実験ページがアームを比較し、勝者が決まると知らせます。

- [A/B テスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)

## Google Analytics ではなく Intlayer Analytics を使う理由

Google Analytics が数えるのはトラフィックです。Intlayer Analytics は、各訪問者がどのコンテンツとどの翻訳を見たかまで、そのコンテンツを編集するのと同じプラットフォーム上で示します。

<AccordionGroup>
<Accordion header="軽量">

クライアントは **gzip 後で約 4 KB**。自分のバンドルから lazy ロードされ、**約 20 秒ごとに 1 回のバッチリクエスト**だけを送信します。Google Analytics はサードパーティのドメインから `gtag.js` を読み込みます。圧縮後で約 150 KB、パースが必要な JavaScript は 450 KB です（2026 年 12 月時点の計測）。

</Accordion>
<Accordion header="オールインワンのプラットフォーム">

コンテンツ、翻訳、バリアント、A/B テスト、コンバージョン、アナリティクスが **1 つのダッシュボードと 1 つの API** にまとまっています。Google Analytics には、2023 年 9 月に Google Optimize が終了して以来 A/B テスト機能がないため、別のツールと、両者をつなぐコードが必要になります。

</Accordion>
<Accordion header="多言語アプリのための設計">

Intlayer は**アプリが実際に配信したロケール**を記録します。一方、Google Analytics の「言語」ディメンションはブラウザの設定を反映したものです。フランス語話者が全員フランスに住んでいるわけではないため、ロケールと国は別々のレポートになっています。各露出には辞書キー、ロケール、表示されたバリアントが含まれるため、どの翻訳が成果を上げているかがわかります。

</Accordion>
<Accordion header="プライバシー">

**Cookie は使いません**。Google Analytics は有効期間 2 年の `_ga` Cookie を設定します。セッション ID はタブごとに発行され、ローテーションされます。バックエンドはその SHA-256 ハッシュのみを保存し、IP アドレスは一切保存しません。日次統計に残るのは国だけで、ライブビューは都市と約 1 km に丸めた座標も 1 時間保持します。Google と共有されるデータはなく、バックエンドを[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)すればデータを自社のインフラに置いておけます。 flag のロールアウトと実験は、各訪問者を同じアームに保つための匿名 Cookie `INTLAYER_VISITOR` を 1 つだけ追加します。デフォルトで無効の [`crossDomain`](#サブドメインをまたぐ訪問) オプションは、`INTLAYER_SESSION` Cookie を追加します。

</Accordion>
<Accordion header="プラグアンドプレイ">

script タグも、タグマネージャーも、イベント用のコードも不要です。`@intlayer/analytics` をインストールするだけで、すでにマウントしている Intlayer プロバイダーが、既存の `auth` と `studio` の設定を使ってページビュー、ロケールの切り替え、コンテンツの露出を記録します。

</Accordion>
<Accordion header="長期の履歴">

ページビュー、コンテンツ露出、コンバージョンの日次合計は**期限切れになりません**。前年との比較が可能です。アクティブユーザーは直近 400 日分をカバーします。標準の Google Analytics 4 プロパティでは、探索レポートで使うイベント単位のデータの保持期間は最長 14 か月です。

</Accordion>
<Accordion header="AI エージェント">

アクセスキーがあれば、[Intlayer MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)が AI エージェントにアナリティクスと辞書の両方を提供します。エージェントは伸び悩んでいるロケールを見つけ、その翻訳や CTA（call to action）を書き直し、A/B テストの結果を読み取れます。

</Accordion>
</AccordionGroup>

## インストール

`@intlayer/analytics` は各フレームワークパッケージ（`react-intlayer`、`next-intlayer`、`vue-intlayer` など）の**オプショナル依存関係**であるため、ほとんどのプロジェクトにはすでに含まれています。オプショナル依存関係をスキップする構成（`npm install --no-optional`、一部のパッケージマネージャーの `NODE_ENV=production` インストール など）の場合は、明示的にインストールしてください:

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

`auth.clientId` を設定していれば、パッケージをインストールするだけでアナリティクスが有効になります。`analytics.enabled` のデフォルトは `true` で、パッケージがプロジェクト内に見つからない場合は `@intlayer/config` が `false` に解決します。インストールしない場合、すべての統合ポイントはNo-Op（何もしない処理）として解決されます。以下の[未インストール時のゼロコスト](#未インストール時のゼロコスト)を参照してください。

## 設定

アナリティクスは設定なしで動作します。**デフォルトで有効**であり、送信先とプロジェクトキーには**既存の `auth` と `studio` の設定ブロックをそのまま再利用**します。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // プロジェクトのドメインだけがイベントを送信できます
    clientId: "your-client-id", // アナリティクスプロジェクトキーとしても使用されます
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // アナリティクスデータ収集エンドポイントとしても使用されます
  },
};

export default config;
```

- `auth.backendURL`：アナリティクスイベントが送信されるベースURL（`POST {backendURL}/api/public/events`）。
- `auth.clientId`：**公開**プロジェクトキー。SDK が ingest token をリクエストするときにプロジェクトを識別し、**有効化スイッチ**としても機能します。`clientId` を設定するまで、アナリティクスは完全に無効のままです（後述のとおりツリーシェイキングで削除されます）。
- `auth.clientSecret`：**アナリティクスでは一切使用されず、ブラウザに送られることもありません。** サーバー専用の認証情報です。

イベントの送信にアクセスキーの特別な権限は必要ありません。`analytics:read` 権限は、MCP サーバーなどからレポートを読み取る場合にのみ必要です。

`auth.applicationURL` は必須で、`npx intlayer config push` でプロジェクトに送信されます。記録されるのは、そのドメインとサブドメイン、または[プロジェクトの他のドメイン](#複数のドメインにまたがるサイト)から送信されたイベントだけです。`https://example.com` の場合、`www.example.com` と `fr.example.com` も受け付けます。`localhost`、別ドメインのプレビューデプロイからのイベント、ネイティブアプリのように `Origin` ヘッダーのないリクエストは無視されます。ステージングが別ドメインの場合は、[環境](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md#use-environments)を作成し、`npx intlayer config push --env staging` でその URL を送信してください。そのイベントは受け付けられ、同じレポートに集計されます。

アプリごとに 1 つのプロジェクトを使用してください。プロジェクトのレポートが単一のオーディエンスを表し、フラグとアクセスキーもそのアプリだけに影響します。プロジェクト間で[辞書を共有](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#projectids-string)できるため、複数のアプリで同じコンテンツを使えます。

アクセスキーが拒否されると、SDK はブラウザコンソールにエラーを出力します。キーが存在しない（`auth.clientId` を確認してください）か、ページが[プロジェクトのドメイン](#複数のドメインにまたがるサイト)上にないかのいずれかです。

Intlayerをセルフホスト（self-host）している場合、`auth.backendURL`を共有しているため、アナリティクスは自動的にご自身のインスタンスを指します。

### オプトアウトする

任意の `analytics` ブロックで収集を調整、または停止できます:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // デフォルト: true, 統合全体をバンドルから除外します
    flushInterval: 20_000, // 2 回のバッチ送信の間隔（ミリ秒）
    sampleRate: 1, // 記録するセッションの割合。0（なし）から 1（すべて）
  },
};

export default config;
```

`@intlayer/analytics` をアンインストールすることは `enabled: false` と同じ効果があります。全フィールドの一覧は[設定リファレンス](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md#アナリティクス設定-(analytics)>)を参照してください。

- [設定リファレンス](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md#アナリティクス設定-(analytics)>)

## 使用方法

### 自動プロバイダレベルのトラッキング

コードの変更は必要ありません。`@intlayer/analytics`がインストールされ、`auth.clientId`が設定されると、`IntlayerProvider`は自動的に以下を実行します：

- マウント時にアナリティクスクライアントを初期化します。
- 初回ロード時に`page_view`を記録します。
- ルートやロケールが変わるたびに`page_view`を記録します。
- 約20秒間のフラッシュ（送信）ループを開始し、アンマウント時またはタブを閉じた時に残りのイベントを送信します（`fetch(..., { keepalive: true })`経由、`navigator.sendBeacon`にフォールバック）。

エントリーポイントはフレームワークごとに異なりますが、いずれの場合もIntlayerのセットアップにすでに使用しているものと同じであるため、追加で行うことは何もありません:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider`は内部でアナリティクスプロバイダをマウントします。

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer`はReactの`IntlayerProvider`を再エクスポートしているため、アナリティクスも同じ方法で組み込まれます。

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    `intlayer`プラグインは、ルートコンポーネントのライフサイクルにアナリティクスのフックを登録します。

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Nuxtの場合、`nuxt-intlayer`がプラグインを代わりにインストールするため、特に何もする必要はありません。

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()`は、Intlayerをセットアップするコンポーネントからアナリティクスを開始します。

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // ロケール間を移動するときにロケールを同期
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider`は内部でアナリティクスプロバイダをマウントします。

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider`はアナリティクスプロバイダを遅延（lazy）マウントするため、そのチャンクはクリティカルパスの外にとどまります。

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()`にはすでに`provideIntlayerAnalytics()`が含まれています。

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > プロバイダを個別に管理する場合のみ、`provideIntlayerAnalytics()` (`angular-intlayer/analytics`)を単独で使用してください。

  </Tab>
</Tabs>

### 自動ノードレベルのトラッキング

`useIntlayer`が表示用のコンテンツを解決するたびに、インタープリタは正確な`dictionaryKey` + キーパス + ロケールに対して`content_exposure`イベントを報告します。これについてもコードの変更は必要ありません。各ノードはページビューごとに 1 回だけカウントされるため、50 回再レンダリングされるリストが送るイベントは 50 件ではなく 1 件です。

### ゴールのトラッキング

訪問者がゴールに到達する箇所で `track()` を呼び出します。登録、call to action のクリック、購入などです。`useTracker()` は、次の各フレームワークパッケージで同じシグネチャを持ちます。

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

売上など、ゴールごとに合計したい値を渡します: `track("purchase", { value: 49 })`。

各ゴールは Analytics ページの **シグナル** セクションに表示されます。訪問者が[実験](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)に参加している場合、ゴールは受け取ったアームにも計上されます。渡すものはありません。

- [A/B テスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)

### ログイン中のユーザー

`identify()` は、アプリがすでにユーザーに発行している JWT を使って、どのユーザーが訪問しているかを Intlayer に伝えます。これにより、複数のデバイスを使っていても、ユーザーは 1 日に 1 回だけ集計されます。ユーザーの情報を付け加えて、レポートでグループを比較することもできます。

トークンに署名する発行者を宣言し、`npx intlayer config push` を実行します。[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md) 用に `database.auth.jwt` を設定済みの場合、この手順は不要です。analytics はデフォルトで同じ発行者を使います。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

ユーザーがログインしたら `identify()` を、ログアウトしたら `identify(null)` を呼び出します。

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // お使いの認証ライブラリ

  const token: string = getToken(); // ユーザーの JWT

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // 任意: ユーザーについてわかっていること
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` は、どのフレームワークのパッケージでも `identify` を返します。上の effect のように、認証ライブラリがトークンを更新したら再度呼び出してください。トークンの期限が切れていると、以降のイベントはユーザーなしで集計されます。

- Intlayer サーバーがトークンの署名を検証します。トークンが拒否されても何もブロックされず、訪問は匿名として集計されます。
- `session` には、`plan` や `company_size` など、アプリが把握している任意の属性を渡せます。必須の属性はありません。一部のユーザーだけでも、わからない属性は省略してください。
- 保持される属性は最大 20 個、合計 2 KB です。名前は英字で始まり、英字、数字、`_`、`-` を使えます。値はテキスト、数値、真偽値です。名前と値はそれぞれ最大 64 文字です。それ以外は無視されます。
- サーバーは `age` を `25-34` のような年齢層に変換し、正確な年齢は保持しません。
- 数値で渡した `company_size` も `11-50` のような区分に変換されます。`country` は `FR` のような ISO コードで渡してください。Studio に国名が表示されます。
- 属性は、オーディエンスの**ログイン中のユーザー**、[ファネル](#ファネル)の**比較**セクション、[フィルター](#訪問者を絞り込む)に表示されます。
- 属性は新しい訪問にのみ適用されます。過去の統計は変わりません。

> メールアドレスや名前など、個人を特定する属性は決して送信しないでください。年齢と性別は個人データです。収集していることを訪問者に知らせてください。

### 自分のチーム

プロジェクトのメンバーの訪問には `team` プロファイルが付き、選択しない限りレポートから除外されます。実験の結果からも除外されます。次のいずれかの場合、訪問はチームのものとみなされます。

- **Studio と同じデバイス**: メンバーが過去 30 日以内に、同じネットワークと同じブラウザで Studio を開いた場合。
- **同じメールアドレス**: `identify()` に渡された JWT にメンバーのメールアドレスが含まれ、`email_verified` クレームが `true` の場合。

Studio を開いたことのないネットワークからサイトを訪れたメンバーは、訪問者として集計されます。逆に、同じオフィスにいる場合など、ネットワークとブラウザの正確なバージョンがメンバーと同じ訪問者は、チームとみなされます。区別するには `deviceSignature` を有効にします。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // デフォルト: false
  },
};

export default config;
```

すると SDK は、デバイスの画面サイズ、プロセッサのコア数、プラットフォーム、タッチポイント、タイムゾーン、言語も比較します。レポートでは訪問者の画面サイズも集計され、iPad と Mac も区別されます。

> これらの特徴を読み取ることはフィンガープリントの一種で、欧州連合では訪問者の同意が必要です。Intlayer プロバイダーの `isCookieEnabled` オプションが `false` の間、SDK は読み取りません。このオプションのデフォルトは `true` です。サイトに同意バナーがある場合は、訪問者が同意するまで `false` を渡してください。

## 複数のドメインにまたがるサイト

アプリは、サブドメイン（`fr.example.com`）や別のドメイン（`example.cn`）から各言語を配信できます。すべてで同じアクセスキーを使えば、訪問は同じレポートに集計されます。

- `auth.applicationURL` の**サブドメイン**は常に受け付けられます。
- [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md#ルーティング設定-(routing)>) で設定した**ロケールのドメイン**も受け付けられます。
- サイトのミラーなど、**その他のドメイン**は `auth.applicationURL` に指定します。リストも指定できます。Studio とビジュアルエディタは既定で最初の URL を開きます。別の URL には上部バーから切り替えます。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

これらのドメインを変更したら `npx intlayer config push` を実行してください。バックエンドはプロジェクトから読み込みます。各ドメインのサブドメインも受け付けられます。それ以外のドメインの訪問は、アクセスキーを使っていても拒否されます。

1 つのドメインの訪問だけを見るには、[レポートをフィルター](#訪問者を絞り込む)でドメインを選択します。ドメインは新しい訪問にのみ記録されます。

## サブドメインをまたぐ訪問

デフォルトでは、`example.com` から `app.example.com` に移動した訪問者は新しい訪問を開始します。同じ訪問 ID を維持するには、各アプリケーションの設定で `crossDomain` を有効にします。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // デフォルト: false
  },
};

export default config;
```

SDK は訪問 ID を `INTLAYER_SESSION` Cookie に保存します。ブラウザが受け入れる最も広いドメインに保存されるため、ドメインを指定する必要はありません。Cookie は、ページビューもゴールもないまま 30 分経過すると削除されます。サイトで開いた複数のタブは 1 回の訪問として数えられます。

- 異なるドメイン（`example.com` と `example.app`）の訪問は別々のままです。
- レポートとファネルが読み取るのは、これまでどおり一度に 1 つのプロジェクトです。

> この Cookie には、特に欧州連合において、訪問者の同意が必要な場合があります。Intlayer プロバイダーの `isCookieEnabled` オプションが `false` の間、SDK はこの Cookie を書き込まず、削除します。

## プライバシーとパフォーマンス

- **設計上の匿名性**: セッションは回転するIDによって識別されます。バックエンドはそのIDの**SHA-256ハッシュ**のみを保存し、生のIDやIPアドレスは決して保存しません。
- **ログイン中のユーザー**: [`identify()`](#ログイン中のユーザー) を使うと、データは仮名化されたデータになります。バックエンドは、プロジェクトごとに異なるユーザー ID の鍵付きハッシュと、`session` の属性を保存します。トークンやメールアドレスは決して保存しません。プライバシーポリシーに記載してください。
- **チームのデバイス**: Studio を開いたメンバーのデバイスだけが、鍵付きハッシュとして 30 日間保存されます。訪問者のハッシュは、それらと比較された後に破棄されます。
- **実験**: `INTLAYER_VISITOR` の id は実験の露出とゴールとともにのみ送信されるため、各訪問者は一度だけカウントされます。
- **訪問**: [ファネル](#ファネル)を計算するため、各セッションのページとゴールを順番どおりに 91 日間保持します。あわせて、ハッシュ化したセッション ID、ロケール、国コードも保存します。
- **位置情報**: 日次統計と訪問に残るのは国コードだけです。ライブビューは都市と約 1 km に丸めた座標も 1 時間保持します。どちらも CDN のジオロケーションヘッダー (`cf-ipcountry`, `x-vercel-ip-country`, …) から取得します。ヘッダーに座標がない場合、バックエンドはローカルデータベースで IP を検索し、その後破棄します（セルフホスト時は `GEOIP_DISABLED=true` で無効化できます）。
- **デバイス**: 日次統計には、デバイスの種類、オペレーティングシステム、ブラウザがバージョンなしで残ります。バックエンドはこれらを `User-Agent` ヘッダーから読み取り、ヘッダー自体は保存しません。画面サイズは `deviceSignature` を有効にした場合だけ追加されます。
- **デフォルトで検索パラメータを除外するURL**: そのため、クエリ文字列（query strings）がキャプチャされることはありません。
- **サンプリング**: `sampleRate` は、トラフィックの多いアプリで一部のセッションだけを記録します。ゴールと実験の露出は常に記録されます。値が `1` 未満の場合、ページとゴールを組み合わせたファネルには、除外された訪問が含まれません。
- **バッチ処理**: 約 20 秒ごと（`flushInterval`）に 1 回リクエストを送り、バッファが 500 件に達した場合はそれより早く送ります。すぐに送信されるのは `track()` のゴールだけです。

### 未インストール時のゼロコスト

`@intlayer/analytics` が未インストール、`analytics.enabled: false`、または `auth.clientId` がない場合、統合はビルド時にバンドルから削除されます。追加コード、リクエスト、エラーはありません。

Intlayer ビジュアルエディター内のセッションはカウントされません。

## 動作を確認する

新しいイベントが Studio に表示されるまでには少し時間がかかります。待たずにセットアップをテストするには、次のいずれかを使います。

- **Studio から**：**Analytics** ページにまだデータがない間は、セットアップをテストするボタンが表示されます。
- **サイトから**：[Intlayer 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/chrome_extension.md#サイトの-intlayer-機能をテストする)を開き、**Intlayer の機能をテスト** をクリックしてログインし、**アナリティクスを確認** をクリックします。

どちらもアプリ側のルートは不要です。Intlayer サーバーが訪問者と同じように `auth.applicationURL` にアクセスし、SDK が送信する内容を確認します。次の点をチェックします。

1. SDK がページにあること：`@intlayer/analytics` がインストールされ、ビルド時に `auth.clientId` が設定されている。
2. アクセスキーが存在し、あなたのプロジェクトに属していること。
3. ページが[プロジェクトのドメイン](#複数のドメインにまたがるサイト)上にあること。

このアクセスは統計に含まれません。サイトは公開されている必要があり、`localhost` はテストできません。

## ダッシュボード：アナリティクスページ

プロジェクトがイベントを収集すると、[Intlayer Studio](https://studio.intlayer.org/analytics)の**Analytics**ページ（プロジェクトを選択するとサイドバーに表示されます）に以下が表示されます：

- **アクティブユーザー**：選択した期間内のユニーク訪問者数。ライブビューと直近 1 時間から 3 年まで、または全期間を選べます。30 日を超える期間は、十分な履歴がたまると表示されます。
- **今日のユーザー** および **過去7日間のユーザー**。
- 選択したウィンドウ内の**ページビュー**。
- 日次ユニーク訪問者の**推移グラフ**。
- オーディエンスをロケール、国、ページ別にランク付けする**ロケール**、**ロケーション**、**ページ**の詳細タブ。
- **デバイス**: デバイスの種類（デスクトップ、モバイル、タブレット、テレビ）、オペレーティングシステム、ブラウザ、画面サイズ別の訪問者。画面サイズには `deviceSignature` が必要です。新しい訪問だけが集計されます。
- **シグナル**: `track()` で送られたゴールごとの日別グラフと、それを計上した実験。
- **ファネル**: あるステップから次のステップへ進んだ訪問の割合。ロケール別、国別に表示します。

デフォルトでは、[自分のチーム](#自分のチーム)を除くすべての訪問者が集計されます。

<StudioView page="analytics" />

### 訪問者を絞り込む

オーディエンス、シグナル、ファネルは 1 つのフィルターを共有します。どれか 1 つで選択した内容はほかの 2 つにも適用され、Studio がプロジェクトごとに記憶します。集計する訪問者を選びます。

- **言語**: プロジェクトの言語。ファネルには、最初のステップがそのいずれかの言語だった訪問が残ります。
- **ドメイン**: アプリが複数のドメインで訪問されると表示されます。ユーザーの種類と同じく、このフィルターの対象は最長で直近 90 日間です。
- **ユーザーの種類**: すべての訪問者、[ログイン中のユーザー](#ログイン中のユーザー)、または匿名の訪問者。
- **自分のチーム**: [自分のチーム](#自分のチーム)はデフォルトで除外されます。他の訪問者と合わせて含めるか、自分のチームだけを表示できます。
- **属性**: 過去 90 日間にアプリが `identify()` に送信した属性ごとに 1 つのセクションがあり、出現頻度の高い 50 個の値が表示されます。**未設定**は、その属性がないログイン中のユーザーを選択します。`age` と `company_size` は、下限と上限を指定して絞り込みます。

1 つの属性で複数の値を選ぶと、対象が加算されます。複数の属性を選ぶと、対象が絞り込まれます。`plan: pro` と `region: Brittany` では、両方に一致するユーザーが残ります。

言語だけで絞り込む場合はすべての期間を使えますが、ユーザーフローの対象は最長で過去 90 日間になります。ユーザーの種類や属性で絞り込んだレポートは、91 日間保存される訪問から計算されます。

- 90 日を超える期間は利用できません。
- `/fr/pricing` は `/pricing` として集計され、連続して再読み込みされたページは 1 回と数えられるため、ページビューはフィルターなしの場合より少なくなることがあります。
- シグナルには、それを集計した実験は表示されません。

### ファネル

ファネルは、ホームページ、料金、登録、購入のように順番に並んだステップのリストです。[「ファネル」セクション](https://studio.intlayer.org/analytics#funnels)を開くと、すべてのファネルがグリッドで表示されます。追加するには**作成**をクリックします。

- ファネルは、名前のほか、ステップに含まれるページやゴールでも検索できます。フィルターの**シグナル**と**ページ**では、選択した項目を使っているファネルだけが残ります。
- カードのハンドルをドラッグしてグリッドを並べ替えます。ハンドルにフォーカスして矢印キーを押しても移動できます。順序はブラウザに保存されます。
- カードの**拡大**をクリックすると詳細が表示されます。リストに切り替えると、各ファネルが全幅で表示されます。

開いたファネルは**結果**と**編集**を切り替えられます。名前は**編集**で変更します。名前のないファネルには、`/pricing → signup` のように最初と最後のステップの名前が付きます。

**編集**でステップを組み立てます。

- ページやゴールを 2 つのステップの間にドラッグすると挿入され、クリックすると末尾に追加されます。
- ステップの上にドロップすると、どちらか一方で条件を満たすようになります。`/pricing` と `/tarifs` のような翻訳されたパスに使います。
- ステップをドラッグして並べ替えます。ハンドルにフォーカスして上下の矢印キーを押しても移動できます。
- 検索欄に `/blog/*` のように `*` を含むパスを入力すると、複数のページに一致します。

**結果**はファネルを図で表示し、訪問が失われるほど細くなります。各ステップの下で、失われた訪問の数、その後の移動先、次のステップまでの時間の中央値を確認できます。**比較**を開くと、ロケール、国、または[ログイン中のユーザー](#ログイン中のユーザー)の属性を順位付けし、他より明らかに低いステップを確認できます。

訪問の数え方:

- 1 つの訪問は 1 つのブラウザタブです。訪問者は 2 つのステップの間に他のページを開いてもかまいません。
- ロケールのプレフィックスは無視されます。`/fr/pricing` は `/pricing` として数えます。
- 期間は 7 日、30 日、90 日です。ファネルの公開前の訪問は含まれません。

プロジェクトのメンバーはファネルを保存できます。レビュアーは作成と閲覧はできますが、保存はできません。

### データを削除する

プロジェクトの管理者は、[/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) で収集済みのデータを削除できます。たとえば、テスト期間中の訪問を取り除く場合に使います。

- **オーディエンスのデータを削除**：ページビュー、訪問者、地域、ナビゲーション。ファネルはゼロから再開します。
- **シグナルのデータを削除**：`track()` で送信された目標。
- **コンテンツの表示データを削除**：各コンテンツが表示された回数。
- **すべての実験の結果を削除**：A/B テストの参加者とコンバージョン。
- **すべての分析データを削除**：上記のすべて。

削除はプロジェクトのすべての環境に適用され、元に戻せません。保存済みのファネル、実験、コンテンツは残り、新しい訪問は引き続き記録されます。

## よくある質問

<FAQ>

<Question title="localhost で Intlayer Analytics にデータが表示されないのはなぜですか？">

イベントは、`auth.applicationURL` のドメイン、そのサブドメイン、または[プロジェクトの他のドメイン](#複数のドメインにまたがるサイト)から送信された場合にのみ記録されます。Intlayer は、`localhost` からのイベント、別ドメインのプレビューデプロイからのイベント、`Origin` ヘッダーのないリクエストを無視します。ステージングドメインの場合は environment を作成し、`npx intlayer config push --env staging` でその URL を push してください。公開サイトを確認するには、Studio または Intlayer ブラウザ拡張機能のセットアップテストを使用します。

</Question>

<Question title="React や Next.js アプリの訪問者がどの言語を使っているかを確認するにはどうすればよいですか？">

`@intlayer/analytics` をインストールし、`auth.clientId` を設定して、`IntlayerProvider` をマウントしたままにしてください。初回読み込み、ルート変更、ロケール切り替えのたびに、アプリが配信したロケールがページビューごとに記録されます。Intlayer Studio の Analytics ページを開き、**Locales** タブで言語別のオーディエンスの順位を確認してください。**Location** は別のタブなので、配信した言語と訪問者の国を比較できます。

</Question>

<Question title="イベントのコードを追加せずに、ユーザーに表示された翻訳を追跡できますか？">

はい。`useIntlayer` が表示用のコンテンツを解決すると、interpreter が辞書キー、キーパス、ロケールを含む `content_exposure` イベントを送信します。コンテンツが実験に属する場合は variant も追加されます。各ノードはページビューごとに 1 回だけカウントされるため、再レンダリングで数値が水増しされることはありません。`track()` を書く必要があるのは、サインアップや購入などのゴールだけです。

</Question>

</FAQ>

## 便利なリンク

- [ダイナミック辞書 - コレクションとバリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [セルフホスティングガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)
