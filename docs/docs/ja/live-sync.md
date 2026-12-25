---
createdAt: 2026-07-08
updatedAt: 2026-12-24
priority: 8
title: Live Content | 再ビルドなしで本番アプリのコンテンツを更新
description: 実行中のアプリケーションのコンテンツを、本番環境でも、Intlayer Studio やビジュアルエディターから再ビルドや再デプロイなしで更新します。
keywords:
  - ライブ同期
  - Live Content
  - Studio
  - ビジュアルエディタ
  - 国際化
  - ドキュメント
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`liveSync` 設定を `liveContent` に名前変更。プロキシモード（`intlayer live 3000:4143`）、`/_intlayer`以下のliveルート、任意になった`liveSyncURL`（originのみ）、すべてのimportモードでリロードなしにページが更新、`.intlayer`には何も書き込まない"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Intlayer CMS ドキュメントから独立したページに移動"
  - version: 6.0.1
    date: 2025-09-22
    changes: "ライブ同期のドキュメントを追加"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` フィールドを `liveSync` に置き換え"
author: aymericzip
---

# Intlayer Live Content

Live Content は、実行中のアプリのコンテンツを、本番環境でも rebuild や再デプロイなしで更新します。[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) やビジュアルエディターで行った変更が反映されます。開いているページはリロードなしで更新され、サーバーは新しいコンテンツをレンダリングします。

アプリはbuild時のコンテンツを保持します。`intlayer live`はその隣で動作し、Studioの変更をメモリに保持して、build以降に変更された辞書だけを提供します。`.intlayer`には書き込まないため、読み取り専用のコンテナでも動作します。

## 目次

<TOC/>

## Live Contentを有効にする

<Steps>
<Step number={1} title="設定で有効にする">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Studioの変更を受け取るための、プロジェクトのアクセスキー
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

この変更のあとでアプリをbuildしてください。各辞書がLive Contentの比較対象となるリビジョンを持ちます。Live Contentはすべての`importMode`で動作します。

liveルートは常に`/_intlayer`以下にあります。`liveContent.url`がない場合、ページはアプリのoriginでliveルートを探します。以下のプロキシモードがそこで提供するため、CORSやCSPを変更せずにどのドメインでも動作します。

</Step>
<Step number={2} title="intlayer liveの背後でアプリを起動する">

`intlayer live 3000:4143`はポート`3000`で待ち受け、アプリをポート`4143`で起動し、すべてのリクエストをアプリに転送して、liveルートを`/_intlayer`以下で提供します。アプリは環境変数`PORT`でポートを受け取ります。

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Viteは`PORT`を読みません。2つ目のポートを`--port`で渡してください。`--strictPort`を付けると、そのポートが使用中のとき、Viteは別のポートに移らず停止します。

  </Tab>
  <Tab label="Nodeサーバー" value="node">

TanStack Start、React Router、Nuxt、SvelteKit、SolidStart、Astroでbuildされ、`PORT`を読むサーバーの場合：

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

アプリはプロキシの背後ではなくデバイス上で動作します。`intlayer live`を単独で起動し、`liveContent.url`をコンピューターのIPに向けてください。

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // Androidエミュレーターでは10.0.2.2
},
```

  </Tab>
</Tabs>

ポートを指定しない場合、`intlayer live`は単独で動作し、アプリは提供しません。`liveContent.url`をパスなしでそのoriginに設定します。`intlayer live`はこのURLのポートで待ち受けます（ポートがない場合は`4000`）。

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

ローカルの`liveContent.url`が待ち受けポートを指していない場合（たとえば`intlayer live 3000:4143`に対して`http://localhost:4000`）、`intlayer live`は起動時に停止します。公開URLのポートが異なるリバースプロキシの背後では、`liveContent.port`を`intlayer live`が待ち受けるポートに設定してください。

</Step>
<Step number={3} title="Studioで辞書を編集する">

アプリを開き、Studioで変更を保存します。この辞書を表示しているコンポーネントが数秒以内に更新されます。

</Step>
</Steps>

## コンテンツが更新される仕組み

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **ブラウザー**は、コンポーネントがコンテンツを表示している間、イベントストリームを1つ開いたままにします。表示中の辞書が変更されると、表示中のロケールの分だけその辞書を読み込み、それを読み取るコンポーネントを再レンダリングします。
- **サーバー**は、レンダリング中に状態を最大で1秒に1回確認し、その間は以前のコンテンツを提供します。`intlayer live`で起動した場合は、変更をリアルタイムで受け取ります。
- **React Native**は、アプリがフォアグラウンドにある間、10秒ごとに状態を確認します。

各フレームワークは、変更を次のようにレンダリングします。

| フレームワーク                                            | サーバーレンダリング                                                                                        | ブラウザー                                                             |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Next.js                                                   | 新しいコンテンツをレンダリングし、HTMLと一緒に送信します。開いているページはServer Componentsを更新します。 | サーバーが送ったコンテンツでhydrateし、その後は変更に追従します。      |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | コンポーネントはbuild時のコンテンツをレンダリングします。                                                   | build時のコンテンツでhydrateし、その後に新しいコンテンツを表示します。 |
| Viteのシングルページアプリ                                | なし。                                                                                                      | 新しいコンテンツを表示します。                                         |
| Astroのページ、loader、APIルート（`getIntlayer`）         | 新しいコンテンツを読み取ります。                                                                            | islandは上記の各フレームワークに従います。                             |
| React Native                                              | なし。                                                                                                      | 新しいコンテンツを表示します。                                         |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md)も同じ接続を使います。 Live Contentを使わない場合でも、アクセスキーが設定されていれば`intlayer build`がStudioのflagの値と実験を取り込みます。

## Live Contentをデプロイする

<Steps>
<Step number={1} title="ポートを1つだけ公開する">

プロキシモードでは、アプリとliveルートが公開ポート（上記の`3000`）を共有します。Dockerでは、このポートだけを公開してください。ドメインの背後では、サイト全体をこのポートに転送します。サブドメインや追加のルートは不要です。

</Step>
<Step number={2} title="イベントストリームをバッファリングしない">

`intlayer live`は`/_intlayer/events`に`X-Accel-Buffering: no`を付けて応答し、nginxはこれに従います。ほかのリバースプロキシやロードバランサーでは、このパスのレスポンスバッファリングを無効にし、開いたままの接続を許可してください。

</Step>
<Step number={3} title="Intlayerのバックエンドに接続できるようにする">

`intlayer live`は、Studioの変更を受け取るために`studio.backendURL`（デフォルトは`https://back.intlayer.org`）へのHTTPS接続を開いたままにします。この外向きの接続を許可してください。

</Step>
</Steps>

## 注意事項と制約

- build時にレンダリングされる（静的な）Next.jsのページは、Server Componentsでbuild時のコンテンツを保持します。変更を表示するには動的にしてください。クライアントコンポーネントはすべてのページで更新されます。
- `liveContent.url` がサイトと別のオリジンにある場合、live ルートを読み取れるのは `auth.applicationURL` のドメインのページとローカルのページだけです。その他のオリジンには `403` が返ります。
- サイトとは別のoriginにある`liveContent.url`は、セキュリティポリシー（CSP）の`connect-src`で許可する必要があります。
- `intlayer live`に接続できない場合、開いているページは最後に受け取ったコンテンツを保持し、自動で再接続します。
- `/_intlayer`ルートは公開されており、読み取り専用です。コンテンツとフラグを変更できるのはStudioだけで、書き込み権限のあるアカウントまたはアクセスキーが必要です。`clientSecret`がブラウザに届くことはありません。
- 訪問者は、配信されているすべてのフラグと辞書を読み取れます。シークレットは決して入れず、権限の確認はフラグではなくサーバーで行ってください。

## FAQ

<FAQ>

<Question title="intlayer liveは.intlayerフォルダーに書き込みますか？">

いいえ。起動時に`.intlayer`を読み取り、Studioの変更をメモリに保持します。コンテナでは読み取り専用でマウントできます。

</Question>
<Question title="Live Contentでページは遅くなりますか？">

いいえ。コンポーネントはLive Contentを待ちません。変更された辞書が読み込まれるまでは、以前のコンテンツを表示します。読み込まれるのは、build以降に変更された辞書だけです。`liveContent`なしのbuildでは、Live Contentのコードがバンドルから取り除かれます。

</Question>
<Question title="importMode: 'fetch'は必要ですか？">

いいえ。すべてのimportモードがStudioの変更に追従します。

</Question>

</FAQ>

## 役立つリンク

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [セルフホスティングガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)
