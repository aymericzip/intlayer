---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "コンテンツルール：Intlayer が翻訳を読み書きする場所"
description: "コンテンツルールでコンテンツの場所を設定します：.content ファイル、next-intl、i18next、vue-i18n、react-intl、Lingui のメッセージファイル、抽出先、AI fill の書き込み先。"
keywords:
  - コンテンツルール
  - 設定
  - メッセージファイル
  - next-intl
  - i18next
  - Lingui
  - コンパイラー
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "ルールの `content` で、`.content` 拡張子を `.i18n.ts` などに変更できます。`system.excludedPath` を置き換える `exclude` をルールに追加し、最も限定的なルールが除外対象を決める。`code` でプロジェクト外やパッケージ内のコードを指定でき、`system.codeDir` を置き換え。`content.contentDir`、`compiler.output`、`dictionary.fill`、sync プラグインを置き換えるコンテンツルールを追加"
author: aymericzip
---

# コンテンツルール

`intlayer.config.ts` の `content` フィールドは、コンテンツの場所を Intlayer に伝えます。v9 の `content.contentDir`、`compiler.output`、`dictionary.fill`、`syncJSON` / `syncPO` プラグインを置き換えます。

各ルールは最大 3 つの問いに答えます：

- **`code`**：[コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)や `intlayer extract` が文字列を抽出するとき、どのコンポーネントに適用されるか？
- **`content`**：それらのコンポーネントのコンテンツはどこにあるか、またはどのファイルを読み込むか？
- **`fill`**：AI 翻訳はどこに書き込まれるか？

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="i18nのJSONファイルをAIがチェックして補完" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 目次

<TOC/>

## ルールは不要かもしれません

`content` がない場合、Intlayer はプロジェクト内のすべての `.content.*` ファイル（`.ts`、`.tsx`、`.js`、`.json`、`.jsonc`、`.json5`、`.md`、`.mdx`、`.yaml`…）を読み込み、コンパイラーは各コンポーネントの隣に `./{{fileName}}.content.ts` を書き込みます（TypeScript を使わないプロジェクトでは `.content.js`）。

`.content.*` ファイルは、どのルールを追加しても読み込まれます。ただし、ルールが[拡張子を変更する](#拡張子を変更する)場合や、[検索場所を制限する](#レシピ)場合は除きます。`node_modules`、ビルド出力（`dist`、`build`、`.next`…）、テストファイルは、デフォルトで除外されます。

## デザインシステムを追加する

プロジェクト外にあるデザインシステムのコンポーネントを使うには、そのコードを指定するルールを追加します。プロジェクトの残りの部分はデフォルトの動作のままです。

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

デザインシステムのコンポーネントの隣にある `.content` ファイルも読み込まれ、コンパイラーはそのコンテンツをその隣に抽出します。インストール済みのパッケージも同じように動作します：`{ code: "@my-org/design-system/dist/**" }`。`dist` や `node_modules` にコンパイルされた `.content` ファイルは読み込まれないため、辞書が二重に宣言されることはありません。

## 拡張子を変更する

プロジェクト全体を対象とするルールを使うと、コンテンツファイルを `.content.ts` ではなく `.i18n.ts` という名前にできます。

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

このルールはデフォルトの動作を置き換えます。すべての `.i18n.*` ファイル（`.i18n.ts`、`.i18n.json`、`.i18n.md`…）が読み込まれ、コンパイラーは `.i18n.ts` ファイルを書き出し、`.content.*` ファイルは読み込まれなくなります。ルールを追加するときは、既存のファイルの名前を変更してください。

`src/shop/**` のようにより狭い `code` を指定した場合、そのフォルダーの `.i18n.*` ファイルは、プロジェクトの `.content.*` ファイルに加えて読み込まれます。

パスが `.json` または `.po` で終わるルールは、拡張子の前に何があってもメッセージファイルを表します。ただし `.content.json` はコンテンツファイルのままです。`./{{key}}.i18n.json` はメッセージのみを保持します。形式を限定しない場合は `./{{fileName}}.i18n.{{format}}` と記述します。

## ファイルを除外する

`exclude` は、ルールのコードとコンテンツから除外するパスを指定します。指定しない場合は、デフォルトのリストが適用されます。

```ts fileName="intlayer.config.ts"
content: [
  // プロジェクトの残りの部分
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // デザインシステムはデフォルトのリストを使う
  { code: "../../packages/design-system/src/**" },
],
```

- `exclude` を設定すると、そのルールのデフォルトのリストを置き換えます。
- `code` のないルールは、プロジェクトの残りの部分で除外するものを設定します。
- `.gitignore` と同様に、名前（`generated`）はどの階層にも適用され、パス（`src/legacy/**`）はプロジェクトのルートから適用されます。
- `code` や `content` の glob の起点となるフォルダーは、除外されたフォルダー内にあっても読み込まれます（`node_modules/@my-org/ui`）。除外はその下に適用されます。
- 複数のルールがファイルに一致する場合は、最も限定的なルールが適用され、その `exclude` が決定します。より広いルールやプロジェクトの残りの部分が、除外されたファイルを元に戻すことはありません。
- フォルダーを別扱いにするには、専用のルールを与えます。`{ code: "src/**", exclude: ["src/admin"] }` に `{ code: "src/admin/public/**" }` を追加すると、そのフォルダーが戻ります。
- `code` は `!` パターンを受け付けません：それらのパスは `exclude` に指定してください。

## 受け付ける形

| 書く内容                  | Intlayer が読み込むもの   |
| ------------------------- | ------------------------- |
| なし                      | デフォルトの動作          |
| `{ format: 'next-intl' }` | 1 つのルール              |
| `[{ … }, { … }]`          | 複数のルール              |
| `[]`                      | `.content.*` ファイルのみ |

プロジェクトの `content` は、その [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md) のものを置き換えます。拡張するには、preset を import してその配列を spread してください。

## ルールのフィールド

| フィールド  | 説明                                                                                                                              | デフォルト                     |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `code`      | 抽出したコンテンツがこのルールに従うコンポーネントの glob（または glob のリスト）。プロジェクト外やパッケージ内でも指定できます。 | なし：ルールは読み込みのみ     |
| `content`   | コンテンツのパスまたは glob。                                                                                                     | `format` の規約                |
| `fill`      | AI 翻訳の書き込み先。`false` で、ルールまたは 1 つのロケールの fill を無効にします。                                              | `content`、または同じファイル  |
| `key`       | 辞書キー。たとえば `` ({ key }) => `shop-${key}` `` や `'common'`。                                                               | コンポーネント名に基づく       |
| `format`    | ファイルを書き込む対象のライブラリ：`next-intl`、`react-intl`、`i18next`、`vue-i18n`、`lingui`、`icu`、`po`、`intlayer`。         | `intlayer`                     |
| `locale`    | パスに `{{locale}}` がないファイルのロケール。                                                                                    | `defaultLocale`                |
| `readOnly`  | これらのファイルを決して書き換えない。その場合、翻訳には `fill` のパスが必要です。                                                | `false`                        |
| `priority`  | 複数のソースが同じキーを宣言したときのマージ順序。                                                                                | `0`                            |
| `name`      | ログと Studio でのソース名。                                                                                                      | `content source 1`：その位置   |
| `splitKeys` | ファイルの各トップレベルキーを個別の辞書にするかどうか。`'key-prefix'` は Lingui の id を最初のセグメントで分割します。           | `format` の規約                |
| `exclude`   | ルールのコードとコンテンツから除外するパス。設定するとデフォルトのリストを置き換えます。                                          | `node_modules`、ビルド、テスト |

## パスと変数

パスは関数または `{{variable}}` テンプレートです。どちらも同等です。TypeScript では関数を推奨します：変数に型が付きます。

<Tabs>
  <Tab label="関数（TypeScript）">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="テンプレート（JSON、JavaScript）">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

`src/pages/home/HeroBanner.tsx` の場合の値：

| 変数                 | 値               | `key` 内 |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | はい     |
| `fileName`           | `heroBanner`     | はい     |
| `key`                | `hero-banner`    | はい     |
| `componentDirPath`   | `src/pages/home` | はい     |
| `componentFileName`  | `HeroBanner`     | はい     |
| `componentExtension` | `.tsx`           | はい     |
| `componentFormat`    | `ts`             | はい     |
| `locale`             | `fr`             | いいえ   |
| `extension`          | `.content.ts`    | いいえ   |
| `format`             | `ts`             | いいえ   |

`format: 'i18next'` では、テンプレートで `{{lng}}` と `{{ns}}` も使えます。

パスの起点：

| パスの先頭         | `code` ありのルール        | `code` なしのルール  |
| ------------------ | -------------------------- | -------------------- |
| `./`, `../`        | コンポーネントのフォルダー | プロジェクトのルート |
| `/` または何もなし | プロジェクトのルート       | プロジェクトのルート |

メッセージファイルのパス関数は、変数を補間するだけにしてください：Intlayer はファイルパスからキーを読み戻します。

## ルールが重なる場合

ルールの順序は関係ありません：最も精度の高いものが適用されます。Intlayer は、リテラルのセグメント数、リテラルの文字数、`**` とワイルドカードの少なさの順に比較します。

| ファイル                  | ルール                                                | 適用                      |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

2 つのルールの精度がまったく同じ場合は最後のものが適用され、Intlayer が警告します。ファイルにどのルールが適用されるかとその理由を確認するには：

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## 形式

`format` は、メッセージの構文、ファイルを辞書に分割する方法、デフォルトのパスを決めます：

| `format`                       | 構文               | 1 つの辞書の単位                                                                         | `content` のデフォルト                 |
| ------------------------------ | ------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------- |
| なし、`.content.*`             | intlayer           | 1 ファイル                                                                               | `./{{fileName}}.content.ts`            |
| `next-intl`（および use-intl） | ICU                | トップレベルのキー                                                                       | `/messages/{{locale}}.json`            |
| `react-intl`                   | ICU                | id の最初のセグメント                                                                    | `/src/i18n/{{locale}}.json`            |
| `i18next`（react-、next-）     | i18next            | 1 ファイル（namespace）                                                                  | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n`（および Nuxt）      | vue-i18n           | `{{key}}` があれば 1 ファイル、なければトップレベルのキー                                | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                       | ICU または gettext | カタログ全体                                                                             | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`                    | ICU, gettext       | `{{key}}` があれば 1 ファイル、なければトップレベルのキー（`icu`）またはファイル（`po`） | なし：`content` を設定                 |

ライブラリ名の形式は契約です：Intlayer が書き込んだファイルを、ライブラリは Intlayer なしで読み込めます。欠けている翻訳は欠けたままにし、ライブラリのフォールバックが適用されるようにします。Intlayer のメタデータは追加されません。

メッセージファイルは TypeScript や JavaScript でも記述できます。デフォルトエクスポート、またはエクスポートされた単一のオブジェクトを使います：

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer はファイルに書かれたメッセージを編集し、import、型、`as const`、コメントなど残りのコードはそのまま保持します。パスにロケールを含めるか、ルールに `locale` を設定する必要があります。ファイルが import または計算するメッセージは読み込まれますが、変更するとエラーになります。`/messages/${locale}/${key}.ts` のように、メッセージが書かれているファイルをルールで指定してください。その場合、各 `index.ts` は除外されます。

ライブラリが読めないコンテンツは、近似的に書き込まれることはなく、エラーになります。Intlayer は辞書、フィールド、代替案を示します。各ライブラリ自体で検証済み：

| コンテンツ                          | ICU (next-intl, react-intl) | Lingui                    | vue-i18n | i18next |
| ----------------------------------- | --------------------------- | ------------------------- | -------- | ------- |
| テキスト、`insert()`、`md()`        | はい                        | はい                      | はい     | はい    |
| タグ付きの `html()`                 | はい（rich text）           | はい（raw、`<Trans>` 用） | はい     | はい    |
| 属性付きの `html()`                 | いいえ                      | はい                      | はい     | はい    |
| `count` に対する `plural()`         | はい                        | はい                      | はい     | はい    |
| リテラルの `#` を含む `plural()`    | はい                        | いいえ                    | はい     | はい    |
| 別の変数に対する `plural()`         | はい                        | はい                      | はい     | いいえ  |
| 正確な数値の `enu()`                | はい                        | はい                      | はい     | いいえ  |
| 範囲（`<=3`）の `enu()`、`cond()`   | いいえ                      | いいえ                    | いいえ   | いいえ  |
| `gender()`, `select()`              | はい                        | はい                      | いいえ   | はい    |
| フィールドの `nest()`               | いいえ                      | いいえ                    | いいえ   | はい    |
| `plural()` の前後のテキスト（配列） | はい                        | はい                      | いいえ   | いいえ  |
| 数値、真偽値                        | いいえ                      | いいえ                    | いいえ   | はい    |

抽出したテキストは出力先の構文に合わせてエスケープされます（ICU では `{`、`}`、`'`、`<`、vue-i18n では `{`、`}`、`@`、`|`）。i18next には `{{` と `$t(` のエスケープがないため、抽出はそこで止まり、`intlayer-ignore-next-line` コメントを提案します。

## レシピ

<Tabs>
  <Tab label="既存のライブラリ">

ライブラリのメッセージファイルはそのままにします。形式のデフォルトのパスが適用されます：

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="カスタムパス">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

i18next の `loadPath` は URL です：`/locales/…` は多くの場合ファイル `/public/locales/…` です。

  </Tab>
  <Tab label="段階的な移行">

既存のファイルは残し、新しいコードは `.content` ファイルに移します：

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="next-intl に抽出">

コンパイラーは各コンポーネントを `messages/{{locale}}.json` のキーとして書き込みます：

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

その他のケース：

```ts
// 領域ごとに 1 つの JSON、bundle ではコンポーネントごとに 1 つの辞書のまま
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// 抽出ありの Lingui、id の最初のセグメントで分割
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// 各コンポーネントの隣にロケールごとの JSON
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// 読み取り専用のソース、翻訳は別の場所に書き込む
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// .content ファイルを検索する場所を制限（v9 の `contentDir`）
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## コンテンツが書き込まれる場所

書き込みを行うすべてのツール（コンパイラー、`intlayer extract`、`intlayer fill`、`intlayer pull`、ビジュアルエディター、VS Code 拡張機能）は同じルールに従います：

- 既存のキーは、それを宣言しているファイルに書き戻される。
- コンポーネントから抽出した新しいキーは、最も精度の高いルールの `content` に書き込まれる。
- 翻訳は、`.content` ファイルの `fill`、次にルールの `fill`、`{{locale}}` に依存する場合は `content`、それ以外は同じファイルに書き込まれる。

ファイルはキーの順序、フラットまたはネストした形、インデント、`$schema`、コメントを保ちます。共有ファイルでは、変更されたキーだけが書き換えられます。

## v9 からの移行

パッケージを更新し、TypeScript、JavaScript、JSON の設定を 1 つのコマンドで移行します：

```bash
npx intlayer@latest upgrade
```

パッケージがすでに v10 の場合、`npx intlayer config migrate` は設定だけを移行します。`content` のない設定にルールは不要です：デフォルトですべての `.content.*` ファイルが読み込まれます。

| v9                               | v10                                                     |
| -------------------------------- | ------------------------------------------------------- |
| `content.contentDir`             | `code` なし、glob ありのルール                          |
| `content.fileExtensions`         | 削除：すべての拡張子が読み込まれる                      |
| `content.codeDir`                | `code` を指定したルール。例：`{ code: '../ui/src/**' }` |
| `content.excludedPath`           | ルールの `exclude`                                      |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                    |
| `compiler.output`                | `{ code: '**/*', content }`                             |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                 |
| `compiler.noMetadata`            | 削除：メッセージファイルはメタデータを持たない          |
| `dictionary.fill`                | ルールの `fill`                                         |
| `syncJSON({ source, format })`   | `{ content, format }`                                   |
| `syncPO({ source })`             | `.po` パスを指定した `{ content }`                      |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                           |
| プラグインの `location`          | `name`                                                  |

sync プラグインは v10 でも警告付きで動作し、今後のバージョンで削除されます。[v10 のリリースノート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v10.md)を参照してください。

## よくある質問

<FAQ>

<Question title="Intlayer compiler は抽出した文字列を next-intl や i18next の JSON ファイルに書き込めますか？">

はい。`content: { code: "src/**/*.tsx", format: "next-intl" }` のように、`code` glob とライブラリの `format` を指定した content rule を追加します。compiler と `intlayer extract` は、対象コンポーネントの文字列をそのライブラリのメッセージファイルに書き込みます。ライブラリは Intlayer なしでもそれを読み込めます。`code` glob がなければ、何も抽出されません。

</Question>

<Question title="Intlayer が stories やレガシーフォルダをスキャンしないようにするにはどうすればよいですか？">

ルールの `exclude` フィールドに列挙してください。`exclude` を設定するとデフォルトのリストが置き換わるので、`node_modules`、ビルドフォルダ、テストファイルなど、引き続き必要なデフォルトは改めて指定します：

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="content rule を追加した後、.content.ts ファイルが無視されるのはなぜですか？">

`code: "**/*"` を指定した `./${componentName}.i18n.ts` のように、プロジェクト全体を対象にして別の拡張子を指定するルールは、デフォルトの動作を置き換えるため、`.content.*` ファイルは読み込まれなくなります。ファイル名を変更するか、`code` glob を 1 つのフォルダに絞ってください。ルールの `exclude` も確認し、`npx intlayer config explain <file>` でどのルールが適用されるかを確認してください。

</Question>

</FAQ>

## 関連

- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [自動 fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/autoFill.md)
- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat)
