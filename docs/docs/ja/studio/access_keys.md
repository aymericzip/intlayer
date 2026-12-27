---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "アクセスキー：Intlayer Studio の認証情報を作成・管理する"
description: "Intlayer Studio のアクセスキーを作成し、client ID と client secret を取得して権限を選び、必要に応じて更新・削除する方法を説明します。"
keywords:
  - アクセスキー
  - Client ID
  - Client secret
  - API key
  - 権限
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer Studio のアクセスキー

アクセスキーは、アプリケーション、CLI、CI を Studio のプロジェクトに接続する **client ID** と **client secret** の組です。

**場所：** プロジェクトを選択した状態で [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys)

## 目次

<TOC/>

## アクセスキーを作成する

> 最も速い方法：[`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/login.md) を実行すると Studio が開き、認証情報を取得できます。

手動の場合：

<Steps>
<Step number={1} title="アクセスキーを開く">

プロジェクトを選択して [プロジェクト > アクセスキー](https://studio.intlayer.org/projects#access-keys) を開き、**アクセスキーを作成** をクリックします。

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="名前と制限を設定する">

- **名前**：用途ごとにキーを分けると（`local`、`ci`、`production`）、漏洩時に対処しやすくなります。
- **有効期限**：1 日から 3 年、任意の日付、または期限なし。
- **権利**：[権限を選ぶ](#権限を選ぶ)を参照してください。
- **環境スコープ**と**言語スコープ**：キーを一部の環境または言語に制限します。どちらも、プロジェクトに複数ある場合にのみ表示されます。一部の言語に制限されたキーは[辞書を書き込めません](#権限を選ぶ)。
- **許可する IP アドレス**（任意）：[IP アドレスを制限する](#ip-アドレスを制限する)を参照してください。

</Step>
<Step number={3} title="認証情報をコピーする">

client ID と client secret を `.env` ファイルにコピーします。

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="設定ファイルで参照する">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> client secret はコンテンツへの書き込みアクセスを与える場合があります。サーバー側で保管し、コミットしたりブラウザに公開したりしないでください。

## 権限を選ぶ

キーに付与できるのは、自分が持っている権限だけです。

一部の言語に制限されたキーは辞書を読み取れますが、書き込めません。`intlayer push` がすべての言語を一度に送信するためです。一部の言語に制限されたメンバーのキーも同様です。

| カテゴリ     | 権限                   | デフォルトで有効             | 用途                                                                                                                                    |
| ------------ | ---------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| コンテンツ   | **辞書**               | はい                         | 辞書の push と pull                                                                                                                     |
| データベース | **テーブル**           | いいえ                       | [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md) のテーブルの読み取りまたは push |
| データベース | **レコード**           | いいえ                       | レコードの読み取りまたは書き込み                                                                                                        |
| 開発         | **フィーチャーフラグ** | **読み取り** と **書き込み** | [フィーチャーフラグ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md)の読み取りと push                   |
| インサイト   | **分析**               | いいえ                       | アナリティクスの読み取り（[MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)など）             |
| 設定         | **プロジェクト**       | はい                         | 設定の push                                                                                                                             |

**データベース**、**開発**、**インサイト** の各カテゴリはサイドバーに連動します。サイドバーで非表示のセクションの権限は、**その他のオプションを表示** をクリックすると表示されます。非表示のカテゴリで有効になっている権限は、ボタンの下に一覧表示されます。

## IP アドレスを制限する

この制限は任意です。デフォルトでは、キーはどのアドレスからでも使用できます。制限するには、**許可する IP アドレス** に IPv4 / IPv6 アドレスまたは CIDR 範囲を 1 行に 1 つ入力します。

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

それ以外のアドレスからのリクエストは、secret が有効でもエラー `ACCESS_KEY_IP_NOT_ALLOWED` で拒否されます。

- 本番サーバーのように、送信元アドレスが固定されたクライアントに使用してください。ほとんどの CI ランナーや家庭用回線ではアドレスが変わります。
- サーバーに IPv6 アドレスもある場合は、それも追加してください。
- アドレスはキーの作成時に設定します。変更するには、新しいキーを作成してください。
- ホスト型 MCP サーバーは自身のアドレスから Studio を呼び出すため、制限付きのキーは使えません。

## キーを使用できる人

キーは、作成したメンバーとして動作します。client secret の表示、キーの更新、削除ができるのはそのメンバーだけです。管理者を含む他のプロジェクトメンバーには、名前、権限、マスクされた secret が表示されます。

## キーを更新する

キーの **更新** をクリックすると、新しい client secret が生成されます。古い secret と、それで開いたセッションはすぐに使えなくなるため、使用している箇所をすべて更新してください。client ID は変わりません。

<StudioView page="projects#access-keys" highlight="refresh" />

## キーを削除する

キーの **削除** をクリックし、ボタンを長押しして確定します。この操作は元に戻せません。キーを使用しているアプリケーションは Studio にアクセスできなくなります。

## よくある質問

<FAQ>

<Question title="client secret がアスタリスクで隠れているのはなぜですか？">

別のメンバーがキーを作成したか、プロジェクトへの書き込みアクセスがありません。完全な secret を見られるのはキーの作成者だけです。自分のキーを作成してください。

</Question>
<Question title="「アクセスキーを作成」が無効になっているのはなぜですか？">

プロジェクトへの書き込みアクセスが必要です。[プロジェクト > メンバー](https://studio.intlayer.org/projects#members) でロールを変更するよう、プロジェクトの管理者に依頼してください。

</Question>
<Question title="intlayer push が権限エラーで失敗するのはなぜですか？">

キーが一部の言語に制限されているか、制限されたメンバーのものである可能性があります。すべての言語にアクセスできるアカウントで、言語制限のないキーを作成してください。

</Question>
<Question title="ACCESS_KEY_IP_NOT_ALLOWED が返されるのはなぜですか？">

キーが一部の IP アドレスに制限されており、リクエストが別のアドレスから送信されています。サーバーの送信元アドレスを確認し、それを許可するキーを作成してください。

</Question>
<Question title="secret が漏洩しました。どうすればよいですか？">

キーを更新するか、もう使われていなければ削除し、環境変数を更新してください。

</Question>

</FAQ>

## 関連リンク

- [Studio の各機能の場所](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md)
- [メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/login.md)
- [認証設定](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md#認証設定-(auth)>)
