---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/Bテスト：feature flagsで行うコンテンツ実験"
description: "IntlayerでコンテンツのA/Bテストを実行できます。intlayer.config.tsで実験を宣言し、React、Next.js、Vue、Svelte、Solid、Preact、Angular、Lit、vanilla JSでアームごとに辞書のバリアントを配信します。ちらつきやhydrationの不一致はありません。"
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "ルールの`experiment`はデフォルトで実験のキーになります。結果は各訪問者を1回だけ数えます"
author: aymericzip
---

# IntlayerでのA/Bテスト

Intlayerでは、実験は[feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md)のルールです。フラグが訪問者をアームに振り分け、各アームは辞書の専用バリアントを配信できます。コンポーネントはこれまでどおりコンテンツを読み取ります。

> A/Bテストはプレビュー段階です。APIは今後変わる可能性があります。

## 目次

<TOC />

## 仕組み

<AccordionGroup>
<Accordion header="リクエストなしでブラウザ内で割り当て">

各訪問者には匿名のidが割り当てられ、`INTLAYER_VISITOR` cookieに保存されます。アームはこのidと実験名から計算されます。サーバー呼び出しも実験ごとの保存も不要で、訪問のたびに同じアームになります。 Analyticsはこのidを露出とゴールとともに送信するため、各訪問者は一度だけカウントされます。バックエンドはそのSHA-256ハッシュのみを保存します。

</Accordion>
<Accordion header="型付きで翻訳済み">

アームは型付きフラグの値なので、綴りを間違えるとコードの型チェックでエラーになり、設定の検証は`values`にないルールの値を報告します。各アームは辞書のバリアントにでき、他のコンテンツと同じようにすべてのロケールに翻訳されます。

</Accordion>
<Accordion header="使わなければコストなし">

実験のないプロジェクトには、このコードは一切bundleされません。実験を1つ使うと、約2 KB（gzip）増えます。

</Accordion>
</AccordionGroup>

## セットアップ

<Steps>
<Step number={1} title="実験を宣言する">

アームを値に持つ文字列フラグを宣言し、その上に実験を宣言します。`dictionaries`と`database`には、バリアントがフラグに従う辞書とテーブルを列挙します。

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... その他の設定
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // フラグに従う辞書
      database: ["blog"], // フラグに従うデータベーステーブル
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

最初のアームがコントロールです。`weight`がない場合、訪問者はアーム間で均等に分けられます。

結果は実験のキー（`cta-copy`）で記録されます。別の名前を使うには、ルールに`experiment`を設定します。たとえば、複数のフラグで同じ振り分けを共有する場合です。

</Step>
<Step number={2} title="アームごとにバリアントを書く">

デフォルトのエントリが`"default"`アームを配信します。他のアームは、その値と同じ名前のバリアントを読み取ります。

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      ja: "無料トライアルを始める",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      ja: "残り3枠、今すぐ始める",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

バリアントの宣言方法は[バリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)を参照してください。

`database`に列挙したテーブルも同じように動作します。`db.<table>.get()`と`list()`は、アームと同じ名前のレコードバリアントを返し、`"default"`の場合はベースのレコードを返します。呼び出しに渡した`variant`が常に優先されます。

</Step>
<Step number={3} title="コンテンツを読み取る">

コンポーネントの変更は不要です。各訪問者は自分のアームのバリアントを受け取ります。

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Next.js、Solid、Preact、Angular、Lit、vanilla JSを含む、すべてのフレームワークパッケージで同じです。

</Step>
</Steps>

## コンテンツではなくコードをテストする

アームがテキストではなく動作を変える場合は、`dictionaries`を省略してフラグを読み取ります。

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

各フレームワークの例は[フラグの読み取り](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md#フラグの読み取り)を参照してください。

## 参加者を選ぶ

| フィールド   | 効果                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `allocation` | 参加する訪問者の割合（デフォルトは100）。それ以外の訪問者は環境の値を受け取ります。                               |
| `arms`       | 比較する値。それぞれに任意で`weight`を指定できます。`[{ weight: 1 }, { weight: 3 }]`なら25 % / 75 %に分かれます。 |
| `when`       | 実験を特定の`locales`、`countries`、`urlPatterns`、`devices`に限定します。                                        |

これらのフィールドは、実験の`rules`内にある`experiment`タイプのルールに属します。

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // フランスのモバイル訪問者の20 %
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

ルールは順番に適用されます。前に置かれた`target`や`rollout`ルールは、該当する訪問者をテストから外します。すべてのルールは[ターゲティングと実験](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md#ターゲティングと実験)を参照してください。

## 各アームを確認する

URLでアームを強制できます。その訪問が終わるまで強制されたままになります。

```
https://example.com/?intlayer_force=cta-copy:urgent
```

複数のフラグはカンマで区切ります：`?intlayer_force=cta-copy:urgent,new-checkout:true`。

[Intlayer ブラウザ拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/chrome_extension.md#a/b-テスト)では、実験のアームが一覧表示され、ワンクリックで強制できます。

## 結果を測定する

[Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)を使えば、ページビューごとに、訪問者に配信されたアームが記録されます。訪問者がゴールに到達する場所で`track()`を呼び出します。

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

結果はページビューではなく訪問者を数えます。5ページを見た訪問者も、2回クリックした訪問者も1回と数えます。ゴールは、訪問者がそれに到達する前に参加したすべての実験に、どのページでも計上されます。強制されたアームと実験外の訪問者は除外されます。結果はダッシュボードの実験ページに表示されます。

<StudioView page="experiments" />

別のアナリティクスツールを使うには、`getFlagDecision`でアームを読み取り、イベントと一緒に送信します。

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

実験外の訪問者には`experiment`フィールドがなく、強制されたアームには`isForced: true`が付きます。どちらも結果から除外してください。

## 実行中の実験を変更する

実験の名前、アーム、重みが変わらない限り、訪問者は同じアームにとどまります。

- **`allocation`を上げる**と、すでに実験に参加している訪問者を維持したまま、新しい訪問者が加わります。
- **重みを変える**と、一部の訪問者が別のアームに移ります。
- **`experiment`の名前を変える**と、すべてのアームが振り直されます。最初からやり直すときだけにしてください。
- **同じ`experiment`名**と同じアームを持つ2つのフラグでは、訪問者は両方で同じアームに入ります。複数のフラグにまたがる変更のテストに使えます。

`intlayer.config.ts`で宣言した実験は、rebuildで変更されます。ダッシュボードから実行した実験は、[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)を通じてrebuildなしでアプリに届き、アクセスキーを持つ次の`intlayer build`にも含まれます。

ゼロから集計し直すには、プロジェクト管理者が **設定** タブの下部にある **データを削除** をクリックします。実験のキーを使うすべての環境で参加者とコンバージョンが削除され、元に戻せません。

## 実験を終了する

1. フラグの`default`を勝った値に設定します（Studioや`flags.json`に設定した値が優先されるため、そちらも更新してください）。テスト外のすべての訪問者がその値を受け取ります。
2. `experiments`から実験を削除します。これですべての訪問者が勝った値を受け取ります。
3. デプロイ後、勝ったコンテンツを辞書のデフォルトのエントリに移し、他のバリアントを削除してから、フラグを削除します。

## サーバーサイドレンダリング

サーバーはまだ訪問者を知りません。サーバーは環境の値をレンダリングし、ブラウザは同じ出力でhydrationを行い、その直後に訪問者のアームが適用されます。シングルページアプリでは、最初のレンダリングから正しいアームが表示されます。

サーバーで訪問者のアームを読み取るには（`getFlag`、server components）、リクエストの送信者をIntlayerに伝えます。client componentsはhydrationまで環境の値をレンダリングします。[サーバーサイドレンダリング](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md#サーバーサイドレンダリング)を参照してください。

## FAQ

<FAQ>

<Question title="訪問者は自分のアームの前にコントロールを見ますか？">

シングルページアプリでは見ません。アームは最初のレンダリング前に決まっています。サーバーサイドレンダリングでは、client componentsはhydrationまで環境の値をレンダリングします。`setFlagContextResolver`で訪問者を渡すと、サーバー側の読み取りは訪問者のアームを取得します。

</Question>
<Question title="cookieが削除されるとどうなりますか？">

訪問者は新しいidを受け取るため、別のアームに入る可能性があります。ブラウザやデバイスが異なる場合も同じです。

</Question>
<Question title="複数の実験を同時に実行できますか？">

はい。各実験は独立して訪問者を振り分けるため、ある実験のアームから別の実験のアームは分かりません。

</Question>
<Question title="Studioから実験を開始または停止できますか？">

はい、ダッシュボードの**A/B テスト**ページからできます。アプリは[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)（`intlayer live`）を通じて、rebuildなしで変更を受け取ります。ダッシュボードの実験は`intlayer.config.ts`のルールより先に適用されます。`intlayer live`がない場合は、アクセスキーを持つ次の`intlayer build`で反映されます。

</Question>
<Question title="クリックではなくページをゴールにできますか？">

はい。ダッシュボードで**page**ゴールを選び、`/thank-you`や`/checkout/*`のようなパスを指定します。一致するページの表示はすべて訪問者のアームに計上され、`track()`の呼び出しは不要です。

</Question>
<Question title="ゴールを測定するには？">

`useTracker()`の`track("goal")`を呼び出します。Intlayerは、訪問者が参加している実行中の各実験のアームにゴールを計上します。[ゴールのトラッキング](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md#ゴールのトラッキング)を参照してください。

</Question>

</FAQ>
