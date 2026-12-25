---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "スキーマで辞書を検証する (Zod)"
description: "intlayer.config.ts で Zod スキーマを宣言して辞書に紐づけ、ビルド時にすべてのロケールを検証し、エディタでコンテンツに型を付けます。"
keywords:
  - スキーマ
  - Zod
  - バリデーション
  - 辞書
  - コンテンツ宣言
  - 型安全
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "ドキュメントの初版"
author: aymericzip
---

# スキーマで辞書を検証する

スキーマは、辞書コンテンツの期待される構造を記述します。`intlayer.config.ts` で一度だけ宣言して名前を付け、その名前を `schema` フィールドで任意の辞書に紐づけます。

すると Intlayer は次のことを行います。

- 辞書のビルド時に、すべてのロケールについて辞書を**検証**し、各エラーをロケールとフィールドパス付きで報告します。
- エディタで辞書のコンテンツに**型を付け**、フィールドの欠落や型の誤りをビルド前に検出します。

複数の辞書が同じ構造を持つ場合（SEO メタデータ、商品カード、Studio 風のエントリなど）や、各翻訳の最大長のように TypeScript では表現できない制約を課す場合にスキーマを使います。

<AccordionGroup>
<Accordion header="Markdown のフロントマター">

Markdown をレンダリングする前に、`title`、`description`、`date`、`tags` などの frontmatter フィールドを検査します。不正なメタデータはビルド時にロケールとフィールドパス付きで報告されます。

</Accordion>
<Accordion header="SEO メタデータ">

ページタイトル、説明、canonical URL、ソーシャル画像、インデックス指示を検証します。たとえばタイトルを 1～60 文字、説明を 160 文字以内にし、URL を確認できます。不正なロケールの内容は、ページの描画を壊す前に拒否されます。

</Accordion>
<Accordion header="共通の構造化コンテンツ">

商品エントリ、ナビゲーション項目、メールテンプレートに同じスキーマを適用します。フィールドの欠落や型の誤りはビルド時に辞書を無効にするため、不整合なコンテンツがアプリに入りません。

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="設定でスキーマを宣言する">

[Zod](https://zod.dev) をインストールします。

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

次に、`schemas` キーの下にスキーマを宣言します。各キーが、辞書から参照する名前になります。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="辞書にスキーマを紐づける">

辞書の `schema` フィールドに、設定で宣言した名前のいずれかを指定します。

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

同じスキーマを必要なだけ多くの辞書に紐づけられます。

</Step>
<Step number={3} title="ビルドしてレポートを確認する">

検証は Intlayer が辞書をビルドするたびに実行されます（`npx intlayer build`、または開発・ビルド時のバンドラープラグイン）。違反した翻訳はロケール、フィールドパス、Zod のメッセージとともに出力されます。

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

`intlayer build` を一度だけ実行すると、スキーマ名が未登録の場合や検証に失敗した場合にビルドが失敗します。監視モードでは、内容が修正されるまで無効な辞書はビルドから除外されます。

</Step>
</Steps>

## スキーマからコンテンツに型を付ける

`Dictionary` のジェネリクスパラメータによって、TypeScript が辞書をどれだけ厳密にチェックするかが決まります。

| 宣言                                                    | `schema` フィールド               | `content` フィールド            |
| ------------------------------------------------------- | --------------------------------- | ------------------------------- |
| `satisfies Dictionary`                                  | 補完される、未知の名前はエラー    | TypeScript ではチェックされない |
| `satisfies Dictionary<undefined, "seo-metadata">`       | `"seo-metadata"` である必要がある | スキーマから型付け              |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | `"seo-metadata"` である必要がある | スキーマと独自の型から型付け    |

型付きスキーマでは、各フィールドはプレーンな値か、その値を生成するコンテンツノードのどちらも受け付けるため、`t()` は引き続き使えます。

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> Intlayer は辞書をビルドするたびに、Zod スキーマからこれらの型を `.intlayer/types` に生成します。型付けされるのは構造のみで、`.min()`、`.max()`、`.regex()` などの制約はビルド時にチェックされます。

## 検証される内容

Intlayer は `internationalization.locales` の各ロケールのコンテンツを解決してから検証します。そのためスキーマは `t()` ノードではなく、フィールドの最終的な値（`title: string`）を記述します。

- **欠落している翻訳**: デフォルトの `strictMode` では、欠落した翻訳は検証前にデフォルトロケールへフォールバックします。`strictMode: "strict"` では、欠落した翻訳により必須フィールドが失敗します。
- **その他のコンテンツノード**: `enu()`、`plural()`、`cond()`、`gender()`、`select()`、`insert()` は関数に解決され、`md()` や `html()` はノードに解決されます。これらのフィールドは `z.any()` で宣言し、制約はプレーンな値に解決されるフィールドに設定してください。
- **検証されないもの**: 関数や Promise で提供されるコンテンツ（[function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/function_fetching.md)）と、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) から取得される辞書。

## 別のバリデーションライブラリを使う

Zod 互換の `safeParse(data)` メソッドを持ち、`{ success: true }` または `{ success: false, error: { issues } }`（各 issue は `path` 配列と `message` を持つ）を返すオブジェクトなら使えます。型は Zod からのみ生成され、他のライブラリではコンテンツは `any` になります。

## よくある質問

<FAQ>

<Question title="スキーマエラーでビルドは止まりますか？">

単発の `intlayer build` は失敗します。watch モードでは問題を出力し、修正して保存するまで辞書を除外します。

</Question>
<Question title="複数の辞書で同じスキーマを共有できますか？">

はい。スキーマは名前で参照するため、1 つですべてのページメタデータ、商品エントリ、メールテンプレートに同じ構造を強制できます。

</Question>
<Question title="スキーマ名が存在しない場合はどうなりますか？">

少なくとも 1 つのスキーマが宣言されていれば、`schema` フィールドは宣言済みの名前しか受け付けないため、TypeScript がエラーを報告します。JSON ファイルで未登録のスキーマ名を指定すると、Intlayer はビルド時にエラーを報告し、その辞書を除外します。

</Question>
<Question title="すべてのロケールが検証されますか？それともデフォルトのみですか？">

`internationalization.locales` のすべてのロケールです。レポートに失敗したロケールが示されるので、ドイツ語だけ長すぎる翻訳もすぐ分かります。

</Question>

</FAQ>

## 関連ドキュメント

- [コンテンツ宣言ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)
- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [翻訳](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/translation.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
