---
createdAt: 2026-11-03
updatedAt: 2026-12-26
priority: 6
title: Prettier x Oxfmt プラグイン | Intlayer の翻訳を並べ替え、.value を補完
description: "コンテンツ宣言内の t()、plural()、enu()、select() のロケールを並べ替え、コンテンツが文字列として使われる箇所に .value を追加して、ビジュアルエディターでも型を維持します。Prettier と oxfmt に対応。"
keywords:
  - Intlayer
  - Prettier
  - oxfmt
  - bun fmt
  - フォーマット
  - 翻訳の並べ替え
  - ロケールの並べ替え
  - i18n
  - 国際化
  - plural
  - enumeration
  - select
  - ビジュアルエディター
  - IntlayerNode
slugs:
  - doc
  - prettier
history:
  - version: 9.8.5
    date: 2026-11-22
    changes: "文字列として使われるコンテンツへの .value 付与を追加"
  - version: 9.7.1
    date: 2026-11-03
    changes: "oxfmt での使い方を追加"
author: aymericzip
---

# Prettier x Oxfmt プラグイン

`prettier-plugin-intlayer` は、Prettier がファイルを整形するたびに次の 2 つを行います。

1. **翻訳を一定の順序に並べ替えます。** 差分が小さく保たれ、マージ競合が減り、欠けているロケールにすぐ気づけます。
2. **コンテンツが文字列として使われる箇所に `.value` を追加します。** ビジュアルエディターを有効にしても型が維持されます。 詳しくは[文字列として使われるコンテンツ](#文字列として使われるコンテンツ)を参照してください。

```ts
// 前
t({ en: "Hello", ru: "Привет", fr: "Bonjour", "en-GB": "Hello", ar: "مرحبا" });

// 後
t({ en: "Hello", ar: "مرحبا", "en-GB": "Hello", fr: "Bonjour", ru: "Привет" });
```

## インストール

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

```bash packageManager="npm"
npm install --save-dev prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier-plugin-intlayer
```

Prettier 3 以降が必要です。

プロジェクトで既に Prettier を使用している場合、`intlayer init prettier` を実行するとプラグインのインストールと設定ファイルへの追加が自動的に行われます。

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

oxfmt はサードパーティのプラグインを読み込めないため、ソートは Prettier で行います。oxfmt と併せて Prettier をインストールしてください。Prettier はコンテンツ宣言のソートにのみ使われ、プロジェクトのフォーマットは引き続き oxfmt が担当します。

```bash packageManager="npm"
npm install --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier prettier-plugin-intlayer
```

Prettier 3 以降が必要です。 `intlayer init` は既に Prettier を使用しているプロジェクトでのみプラグインを設定します。以下のように手動で設定してください。

  </Tab>
  <Tab label="bun fmt" value="bun">

`bun fmt` も Prettier プラグインを読み込めないため、ソートは Prettier 経由で実行されます。Bun と一緒に Prettier をインストールしてください。Prettier はコンテンツ宣言のソートにのみ使われ、プロジェクトのフォーマットは引き続き `bun fmt` が担当します。

```bash
bun add --dev prettier prettier-plugin-intlayer
```

`bun fmt` には Bun 1.5 以降が必要です。

  </Tab>
</Tabs>

## 使い方

このプラグインは Prettier、[oxfmt](https://oxc.rs/docs/guide/usage/formatter) と [`bun fmt`](https://bun.com/docs/format) のいずれでも動作します。

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

Prettier の設定ファイルにプラグインを追加します:

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

コンテンツ宣言だけを並べ替えるには override を使います。この場合、`.value` の付与はコンポーネントに適用されません。

```json fileName=".prettierrc.json"
{
  "overrides": [
    {
      "files": "*.content.{ts,tsx,js,jsx,mjs,cjs,json}",
      "options": {
        "plugins": ["prettier-plugin-intlayer"],
        "intlayerSortContentKeys": true
      }
    }
  ]
}
```

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

format スクリプトは 2 つのツールを実行し、それぞれが 1 つの役割を担います。

1. **Prettier** がプラグインを実行します。1 つ目の glob はコンテンツ宣言を並べ替え、2 つ目の glob はコンポーネントに `.value` を追加します。並べ替えだけが必要な場合は 2 つ目の glob を削除してください。
2. **oxfmt** はコンテンツ宣言を含むプロジェクト全体をフォーマットします。

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && oxfmt"
  }
}
```

この順序を守ってください。oxfmt は Prettier が書いたレイアウトを独自のものに置き換えますが、オブジェクトのキーを並べ替えることはないため、ソート順は維持されます。

この構成にはいくつかの制限があります。

- **保存時の整形。** oxfmt で整形するエディターはプラグインを実行しません。代わりに `format` スクリプトを実行してください。
- **check モード。** oxfmt でフォーマットしたファイルに `prettier --check` を使わないでください。レイアウトが異なるため、すべてのファイルが報告されます。CI で順序を確認するには、`format` スクリプトを実行し、変更があれば job を失敗させます。

```bash
npm run format && git diff --exit-code
```

  </Tab>
  <Tab label="bun fmt" value="bun">

format スクリプトは、プラグイン付きの Prettier を実行し、続けてプロジェクト全体に `bun fmt` を実行します：

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --plugin=prettier-plugin-intlayer --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && bun fmt"
  }
}
```

プラグインは `.prettierrc.json` に書かず、`--plugin` で渡してください。`.oxfmtrc.json` がない場合、`bun fmt` は Prettier の設定を読み込み、その設定に `bun fmt` が含んでいないプラグインが列挙されていると、ファイルのフォーマットを拒否します。

この順序を守ってください。`bun fmt` は Prettier が書いたレイアウトを独自のものに置き換えますが、オブジェクトのキーを並べ替えることはないため、ソート順は維持されます。

この構成にはいくつかの制限があります。

- **保存時の整形。** `bun fmt` で整形するエディターはプラグインを実行しません。代わりに `format` スクリプトを実行してください。
- **check モード。** `bun fmt` でフォーマットしたファイルに `prettier --check` を使わないでください。レイアウトが異なるため、すべてのファイルが報告されます。CI で順序を確認するには、`format` スクリプトを実行し、変更があれば job を失敗させます。

```bash
bun run format && git diff --exit-code
```

  </Tab>
</Tabs>

## ソート対象

### `t()`: ロケール

固定された（pinned）ロケールが先頭に来ます（デフォルトは `en`）。その他のロケールはアルファベット順に並べ替えられます。

```ts
t({
  en: "Invitation not found",
  ar: "الدعوة غير موجودة",
  de: "Einladung nicht gefunden",
  "en-GB": "Invitation not found",
  fr: "Invitation introuvable",
  "he-IL": "ההזמנה לא נמצאה",
});
```

### `plural()`: CLDR 順序

カテゴリは最小数量からフォールバックに向かって並べ替えられます: `zero`、`one`、`two`、`few`、`many`、`other`。

```ts
plural({
  zero: "No jobs",
  one: "{{count}} job",
  other: "{{count}} jobs",
});
```

### `enu()`: 昇順の閾値

条件は数値順、次いで演算子順（`<1`、`<=1`、`1`、`>=1`、`>1`）にソートされます。`fallback` は末尾に配置されます。

```ts
enu({
  "<-1": "Less than minus one car",
  "0": "No cars",
  "2": "Two cars",
  ">=3": "Many cars",
  fallback: "Some cars",
});
```

実行時には、最初に一致した条件が適用されます。プラグインは、すべての数量が同じコンテンツに解決される場合にのみ新しい順序を適用します。順序によって結果が変わる場合、オブジェクトは記述されたまま保持されます。例えば `{ '<1': …, '<=-2.3': … }` では、`'<1'` キーがすべての負の数値を捕捉するためです。

### `select()`: アルファベット順

各ケースはアルファベット順に並べ替えられ、`fallback` は末尾に配置されます。

```ts
select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

`fallback` や `other` キーがない場合、最後のケースがフォールバックとして使用されます。そのケースは末尾に残り、それより前のケースのみがソートされます。

### `.content.json` ファイル

JSON 形式も同様にソートされます: `{ "$t": { … } }`、ならびに `$plural`、`$enu`、`$select` ノード。

### 同一の翻訳

`*.content.*` ファイルでは、すべてのロケールが同じ文字列を持つ `t()` はその文字列に置き換えられます。単純な文字列はすべてのロケールに返されるため、出力は変わりません。

```ts
// 前
nextjs: t({ en: "Next.js", fr: "Next.js", es: "Next.js" }),

// 後
nextjs: "Next.js",
```

ロケールが 1 つだけの `t()`、型引数付き（`t<string>()`）、コメント付き、または文字列以外の値を含む `t()` はそのまま保持されます。無効にするには `intlayerCollapseIdenticalTranslations: false` を設定します。

### コンテンツキー（オプトイン）

`intlayerSortContentKeys: true` を指定すると、辞書の `content` のキーもすべてのネストレベルでアルファベット順にソートされます。これは `*.content.*` ファイルにのみ適用されます。

```ts fileName="app.content.ts"
export default {
  key: "app",
  content: {
    description: t({ en: "…", fr: "…" }),
    footer: {
      copyright: "© Intlayer",
      links: [{ href: "/doc", label: t({ en: "Docs", fr: "Docs" }) }],
    },
    title: t({ en: "Hello", fr: "Bonjour" }),
  },
} satisfies Dictionary;
```

ソートは各ヘルパー（`t`、`plural`、`enu`、`select`、`cond`、`gender`、`md`、`insert`、`nest`、`file`…）を通じて内部のオブジェクトに再帰的に適用されます。各ヘルパー自体のキー構成は独自の順序を維持します。`cond()` や `gender()` に渡されたキーは、最後のキーがフォールバックとなるため順序変更されません。`content` と同じ階層にあるフィールド（`key`、`title`、`locale`…）はそのまま維持されます。

## 文字列として使われるコンテンツ

[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md) を有効にすると (`editor.enabled: true`)、`useIntlayer` や `getIntlayer` が返すフィールドは文字列ではなく描画可能なノードになります。ネイティブ要素の属性に渡したり、文字列メソッドを呼び出したりすると型チェックを通りません。テンプレートリテラル、文字列連結、`String()` はどの型も受け付けるため、そのまま残ります。プラグインは、エディターの有効・無効にかかわらず文字列を保持する `.value` を追加します。

```tsx
// 前
const content = useIntlayer("home");
const upper = content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>;

// 後
const upper = content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>;
```

書き換え対象:

- 文字列メソッド: `content.name.toUpperCase()`
- ネイティブ要素の属性: `<img alt={content.alt} />`

ノードを受け取れるため変更しないもの:

- JSX の子要素: `<h1>{content.title}</h1>`
- コンポーネントの props: `<Card title={content.title} />`
- タグ付きテンプレート: `` html`<h1>${content.title}</h1>` `` (Lit)

これはコンテンツ宣言ではなくコンポーネントが対象のため、プラグインをコンポーネントファイルに対して実行する必要があります。ファイル内の別の場所で同じ名前が再宣言されている変数はスキップされます。Vue と Svelte のテンプレートは書き換えられません。これらには自動修正にも対応した [ESLint ルール `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md) を使ってください。

JSX の子要素からは `.value` を取り除きます。`<h1>{content.title.value}</h1>` は `<h1>{content.title}</h1>` になり、ビジュアルエディターでテキストを選択できるようになります。React、Next.js、Preact、Solid、React Native が対象です。

`intlayerNodeValueAccess: false` で無効にできます。

## オプション

| オプション                              | デフォルト | 説明                                                                                                               |
| --------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `intlayerPinnedLocales`                 | `["en"]`   | `t()` 内で先頭に保持されるロケールとその順序。すべてのロケールをソートするには `[]` を指定します。                 |
| `intlayerSortContentKeys`               | `false`    | `*.content.*` ファイルにおいて、辞書のコンテンツキーおよびネストされたオブジェクトもソートします。                 |
| `intlayerCollapseIdenticalTranslations` | `true`     | `*.content.*` ファイルで、すべてのロケールが同じ文字列を持つ `t()` をその文字列に置き換えます。                    |
| `intlayerNodeValueAccess`               | `true`     | コンテンツが文字列として使われる箇所に `.value` を追加します (`alt={content.alt}`、`content.name.toUpperCase()`)。 |

## 変更されないもの

- スプレッド（`...base`）、計算されたキー（`[key]`）、メソッド、または重複キーを含むオブジェクト。
- CLDR カテゴリではないキーを持つ `plural()` マップ。
- 順序変更によって解決されるコンテンツが変わってしまう `enu()` マップ。
- ヘルパーと同じ名前であっても、オブジェクト以外の引数が渡された関数の呼び出し。

コメントは属しているキーと一緒に移動します。

## サポートされているパーサー

`babel`、`babel-flow`、`babel-ts`、`typescript`、`flow`、`acorn`、`espree`、`meriyah`、`json`、`json5`、`jsonc`。Vue、Svelte、Astro ファイルの `<script>` ブロックもこれらのパーサーでフォーマットされます。

> **既知の制限事項。** Prettier はパーサーごとに 1 つのプラグインのみを実行します。別のプラグインも JavaScript/TypeScript パーサーを置き換えている場合（例: `prettier-plugin-tailwindcss`）、最後に指定されたプラグインのみが適用されます。競合を回避するには、override を使用して `prettier-plugin-intlayer` の対象を `*.content.*` ファイルに限定してください。 oxfmt では Tailwind クラスは組み込みの `sortTailwindcss` オプションで並べ替えられるため、この競合は発生しません。 その場合、コンポーネントの `.value` には [ESLint ルール `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md) を利用してください。

## よくある質問

<FAQ>

<Question title="TypeScript で `IntlayerNode` を型 `string` に代入できないと表示されるのはなぜですか？">

[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)が有効な場合、`useIntlayer` はレンダリング可能なノードを返します。ネイティブ属性に渡したり文字列メソッドを呼び出したりするときは、`.value` で文字列を取得してください：

```tsx
<img alt={content.alt.value} />
```

`prettier-plugin-intlayer` はフォーマット時にこれを追加します。Vue と Svelte のテンプレートでは、代わりに ESLint の `no-node-as-string` ルールを使ってください。

</Question>

<Question title="Prettier で翻訳キーをソートすると、アプリの表示は変わりますか？">

変わらないはずです。`t()` 内のロケールの順序や `select()` 内のケースの順序は、Intlayer が選ぶ値に影響しません。`enu()` の条件は、各数量が同じコンテンツに解決される場合にのみ並べ替えられます。`.value` への書き換えはコンポーネントのコードを編集するので、最初の diff は確認してください。

</Question>

<Question title="CI で翻訳がソートされていることを確認するにはどうすればよいですか？">

Prettier のみを使う場合は、設定にプラグインを追加して `prettier --check` を実行します。ソートされていないロケールを含め、ファイルが書き換わる場合は失敗します：

```bash
npx prettier --check "**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}"
```

oxfmt や `bun fmt` の場合は、`format` スクリプトを実行してから `git diff --exit-code` を実行してください。

</Question>

</FAQ>
