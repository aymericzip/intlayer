---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: ESLint プラグイン | Intlayer 用 Lint ルール
description: "eslint-plugin-intlayer で、ハードコードされた文字列、Intlayer コンパイラが最適化できない動的呼び出し、未使用のコンテンツを検出。ESLint と oxlint に対応。"
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - リント
  - i18n
  - 国際化
  - no-raw-text
  - ハードコードされた文字列
  - 未使用の翻訳
  - デッドコンテンツ
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access がネストされたフィールドも報告し、select() を提案。no-direct-database-import ルールを追加"
  - version: 9.8.5
    date: 2026-11-22
    changes: "no-node-as-string ルールを追加"
  - version: 9.3.1
    date: 2026-08-12
    changes: "初期履歴"
author: aymericzip
---

# ESLint x OXLint プラグイン

`eslint-plugin-intlayer` は、TypeScript では捕捉できない i18n の間違いを検出します:

1. 辞書に登録されていない**ハードコードされたテキスト**。
2. 型チェックを通過して実行できるものの、Intlayer コンパイラが最適化できない**動的な呼び出し**。
3. **文字列として使われるコンテンツ**: `.value` がないと、ビジュアルエディターを有効にした時点で型が壊れます。
4. **デッドコンテンツ**：プロジェクト内のどこからも読み取られていない辞書やフィールド（オプトイン）。

不明な辞書キー、不明なフィールドパス、欠落しているロケールは既にコンパイルエラーとなるため、プラグインはそれらを重複して指摘しません。

## インストール

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

ESLint 9 以降（Flat Config）が必要です。ESLint 10 に対応しています。 `bun lint` には Bun 1.5 以降が必要です。

## 使い方

このプラグインは ESLint、[oxlint](https://oxc.rs)、[`bun lint`](https://bun.com/docs/lint) のいずれでも動作します。同じルール、同じオプションです。

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

または設定を展開し、重大度を自分で指定します:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

注意点が2つあります: oxlint の JS プラグインサポートはまだアルファ版であり、カスタムパーサーをサポートしていません。そのため、`.vue`、`.svelte`、`.astro` および Angular テンプレートはそこではリントされません。JS/TS/JSX ファイルには oxlint を実行し、それ以外には ESLint を維持してください。

`no-unused-content` は上記で意図的に除外されています: ルールコンテキストから作業ディレクトリとリント対象ファイルのパスが必要ですが、アルファ版の JS プラグインブリッジではこれが保証されません。ESLint または `bun lint` 配下で実行してください。

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` は oxlint と同じ `.oxlintrc.json` を読み込みます。`no-unused-content` を含め、すべてのルールが動作します：

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

プロジェクトにすでに `eslint.config.mjs` がある場合、`bun lint` はパーサーも含めてそのまま実行します。そのため、カスタムパーサーで読み込まれるファイル（`vue-eslint-parser` を使う `.vue` など）もリントされます。[フレームワーク](#フレームワーク)を参照してください。両方のファイルがある場合は、`--flavor=eslint` または `--flavor=oxlint` で選択します。

`package.json` に `lint` スクリプトがある場合、`bun lint` は代わりにそのスクリプトを実行します。スクリプトを `bun lint` に変更するか、`--no-script` を渡してください。

  </Tab>
</Tabs>

### プリセット設定

| 設定            | `no-raw-text`           | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ----------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                    | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ 非JSXリテラル) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                     | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` では意図的に `no-raw-text` を `warn` に設定しています: 既存のコードベースに適用した際にすべての未翻訳文字列が一斉に検出され、初日からビルドが失敗するのを防ぐためです。

`enforce-adapter-import` はデフォルトでオフになっています。必要な場合は明示的に有効にしてください。

`no-unused-content` は `strict` を含むすべての設定でオフになっています。これは Intlayer 設定を読み込んでディスクからソースファイルを走査する唯一のルールであるため、プリセットによって自動で有効化されるのではなく、意図的な選択として有効化するべきです。

## ルール

### `no-raw-text`

辞書で宣言されていないユーザー向けテキストを報告します。`intlayer extract` と同じ検出ロジックを使用するため、ブランド名、CSS クラス、技術的識別子は無視されます。

```jsx
// ✗ 報告される
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ 正常
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

コンテンツ宣言ファイル（`*.content.ts` など）はスキップされます。

ファイル全体を一度に修正するには、`npx intlayer extract` を実行して、コンパイラに文字列を辞書へ移動させてください。

**オプション**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // 値がユーザー向けテキストである属性
      // デフォルト: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // コンテンツがユーザー向けテキストではない要素
      // デフォルト: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // 報告対象外とするテキストの正規表現
      ignorePatterns: ["^Powered by"],

      // マークアップ外の文字列リテラルも報告するかどうか。デフォルト: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

辞書キーが文字列リテラルであることを要求します。

コンパイラは呼び出し箇所でキーを直接読み取れる場合にのみ辞書を事前読み込みできます。計算されたキーを使用すると最適化が暗黙的にスキップされ、代わりにすべての辞書がバンドルされます。

```typescript
// ✗ 報告される
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ 変数はリテラルではありません
const key = "home";
useIntlayer(key);

// ✓ 正常
useIntlayer("home");
getTranslations({ namespace: "home" });
```

これは `useIntlayer`、`getIntlayer` およびすべての互換アダプター（`useTranslation`、`useTranslations`、`formatMessage`、`<FormattedMessage id>`、`<Trans i18nKey>` など）に適用されます。

### `no-dynamic-field-access`

辞書から読み取るフィールドが静的に判明していることを要求します。

コンパイラは動的なアクセスがどのキーを読み取るか判断できないため、ブランチ全体をバンドルに残し、そのキーも minify しません。このアクセスは、どの深さにあっても報告されます。

```typescript
// ✗ 報告される
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ 正常
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` は select() で宣言
t("hero.title");
```

実行時の値に応じてコンテンツを読み取るには、フィールドを [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/select.md) で宣言して呼び出します。

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

コンテンツを文字列として使う場合に `.value` を要求します。自動修正に対応しています。

`editor.enabled: true` では、`useIntlayer` / `getIntlayer` が返す各フィールドは文字列ではなく描画可能なノード (`ReactNode`、`JSX.Element`、`VNode` など) になるため、以下の書き方は型チェックを通らなくなります。`.value` はどちらのモードでも文字列を保持します。

```tsx
const content = useIntlayer("home");

// ✗ 報告される
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ 正常
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // ノードとして描画
<Card title={content.title} />; // コンポーネントの props はノードを受け取れる
html`<h1>${content.title}</h1>`; // タグ付きテンプレート (Lit) はノードを受け取る
```

JSX の子要素からは `.value` を取り除きます。`<h1>{content.title.value}</h1>` は `<h1>{content.title}</h1>` になり、ビジュアルエディターでテキストを選択できるようになります。React、Next.js、Preact、Solid、React Native が対象です。

React、Next.js、Preact、Solid、React Native、Vue (script と `:attr` バインディング)、Svelte (script とマークアップ内の `$content`)、Angular (`content().title`)、Lit、vanilla、Astro に対応します。`intlayer` の `getIntlayer` とサーバーアダプターはプレーンな文字列を返すため、チェック対象外です。

### `no-direct-database-import`

query や mutation を `.db` ファイルから直接インポートすると報告します。クライアントバンドルではこのインポートは `SERVER_ONLY` で失敗し、サーバーのコードが含まれる可能性があります。サーバー側でも `@intlayer/db` からインポートした `key` 経由で関数を呼び出してください。型のインポートは許可されます。

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

元のパッケージよりも `@intlayer/*` 互換アダプターを優先します。元のパッケージはバンドラーのエイリアスが設定されている場合にのみ Intlayer に解決されますが、アダプターは常に解決されます。`--fix` で自動修正可能です。

```typescript
// ✗ 報告される
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ 正常
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**デフォルトではオフです。** プロジェクト内のどこからも読み取られていないコンテンツ、および複数箇所で宣言されている辞書キーを報告します。

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ プロジェクト内の呼び出し元がどこからも "home" を要求していない場合に報告
  content: {
    title: t({ ja: "タイトル", en: "Title" }),

    // ✗ `hero` を読み取るものが存在しない場合に報告
    hero: {
      subtitle: t({ ja: "サブタイトル", en: "Subtitle" }),
    },
  },
};
```

他のルールと違い、このルールは目の前のファイルだけでは判断できません。フィールドが未使用かどうかはプロジェクト全体との関係で決まるからです。lint 実行中の最初のコンテンツ宣言で Intlayer の設定を読み込み、その設定が宣言するソースファイル（`build.traversePattern`、コンテンツルールの `code` の glob）を glob で集め、`@intlayer/lsp` と VS Code 拡張機能の「unused」取り消し線を支えるのと同じ使用状況アナライザーを実行します。結果は `cacheTtl` ミリ秒キャッシュされるため、スキャンはファイルごとではなく実行ごとに 1 回です。

**オプション**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // どこからも参照されていない辞書キーを報告。デフォルト: true
      reportUnusedDictionaries: true,

      // 何からも読み取られていないコンテンツフィールドを報告。デフォルト: true
      reportUnusedFields: true,

      // 複数箇所で宣言されている重複キーを報告。デフォルト: true
      reportDuplicateKeys: true,

      // 報告対象外とするフィールドパスの正規表現
      ignoreFields: ["^meta"],

      // スキャンを開始するプロジェクトルート。デフォルト: ESLint の作業ディレクトリ
      baseDir: process.cwd(),

      // プロジェクトスキャンの再利用期間 (ミリ秒)。デフォルト: 30000
      cacheTtl: 30000,
    },
  ],
}
```

長時間実行されるエディタサーバーからリントを実行し、編集をすばやく反映させたい場合は `cacheTtl` を低く設定します。モノレポで1回のリント実行が複数の Intlayer プロジェクトにまたがる場合は `baseDir` を設定します。

> **誤検知を防ぐため静かに動作します。** ここでの誤検知は翻訳の削除につながる可能性があるため、解析が追跡できない方法で辞書が使用されている場合は何も報告されません: コンテンツオブジェクト全体をそのまま渡す、そこからバインドされた翻訳関数（`const t = useTranslations("home")`）、直接インポートによって到達した宣言（`useDictionary(myDictionary)`）、他の辞書からの `nest()`、またはスプレッド構文によって網羅的でなくなったフィールドリストなどです。単一ファイルコンポーネント（`.vue`、`.svelte`、`.astro`）は、ここではスクリプトブロックが解析されないため、言及されている辞書のすべてのフィールドを使用しているものとしてカウントされます。

`reportDuplicateKeys` はビルドによって `.intlayer/` 配下に書き出された未マージの辞書を読み取るため、プロジェクトが少なくとも1回ビルドされるまでは動作しません。同じキーを共有する2つの宣言はマージされますが、これは正当なパターンです。両側で定義されたフィールドが暗黙的にどちらか一方の値のみを保持してしまうため、この報告が存在します。

アナライザーは ESM として提供されている `@intlayer/lsp` から読み込まれます。そのため、このルールには ES モジュールを `require()` できる Node バージョン（Node 20.19+ または 22.12+）が必要です。それより古い環境では、リント実行を失敗させるのではなく何も報告しません。

## フレームワーク

すべてのルールは、Vue、Svelte、Angular テンプレート内を含め、すべての Intlayer 統合で動作します。各ファイルタイプをどのパーサーが読み取るかを ESLint に指定するだけです。

| フレームワーク            | ファイル          | パーサー                          |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Angular テンプレート      | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

プロジェクトに必要なパーサーのみをインストールしてください。

> **既知の制限事項。** Vue および Angular テンプレートでは、`{{ content[key] }}` のような式は `no-dynamic-field-access` によってチェックされません。スクリプトブロック内に書かれた動的アクセスは通常どおり検出されます。

## よくある質問

<FAQ>

<Question title="ESLint で React や Vue のハードコードされた文字列を検出するにはどうすればよいですか？">

`eslint-plugin-intlayer` をインストールし、推奨の flat config を展開します。すると `intlayer/no-raw-text` ルールが、マークアップ内や `placeholder`、`alt` などの属性に直接書かれたテキストを報告します：

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

`.vue` ファイルでは、[フレームワーク](#フレームワーク) に示すように `vue-eslint-parser` も設定してください。

</Question>

<Question title="ESLint で未使用の翻訳キーを見つけるにはどうすればよいですか？">

`intlayer/no-unused-content` を有効にします。このルールはどの preset でも有効になりません：

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

プロジェクト内のどのファイルも読み取らない辞書とフィールドを報告します。特にコードがキーを組み立てたり、静的スキャンで追跡できない方法でコンテンツを読み取る場合は、削除する前に各報告を確認してください。

</Question>

<Question title="`intlayer/no-unused-content` が何も報告しないのはなぜですか？">

まず Node.js のバージョンを確認してください。このルールには 20.19 以上または 22.12 以上が必要で、古いバージョンでは何も表示しません。また、コンテンツオブジェクト全体を別の関数に渡すなど、使用状況を追跡できない辞書はスキップします。重複キーはプロジェクトを一度ビルドした後にのみ表示されます。

</Question>

</FAQ>
