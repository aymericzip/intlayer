---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "メンバーとロール：チームを Intlayer Studio に招待する"
description: "Intlayer Studio の組織にメンバーを招待してプロジェクトに追加し、ロールを選んで、一部の環境や言語へのアクセスを制限する方法を説明します。"
keywords:
  - メンバー
  - ロール
  - 権限
  - チーム
  - 招待
  - レビュアー
  - 翻訳者のアクセス
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Intlayer Studio のメンバーとロール

まず相手を **組織** に招待し、次に作業する各 **プロジェクト** に追加します。

| レベル       | 場所                                                                      |
| ------------ | ------------------------------------------------------------------------- |
| 組織         | [/organization#members](https://studio.intlayer.org/organization#members) |
| プロジェクト | [/projects#members](https://studio.intlayer.org/projects#members)         |

## 目次

<TOC/>

## 招待する

<Steps>
<Step number={1} title="組織に招待する">

[組織 > メンバー](https://studio.intlayer.org/organization#members) を開き、**メンバーを招待** にメールアドレスを入力してロールを選び、**招待** をクリックします。相手にメールが届きます。アカウントがまだない場合は、そのアドレスで作成されます。

招待できるのは組織の管理者だけです。メンバー数は[プラン](https://studio.intlayer.org/pricing)によって異なります。

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="プロジェクトに追加する">

プロジェクトを選択して [プロジェクト > メンバー](https://studio.intlayer.org/projects#members) を開き、**メンバーを追加** で相手とロールを選んで **追加** をクリックします。

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## 組織のロール

| ロール       | できること                                              |
| ------------ | ------------------------------------------------------- |
| **管理者**   | メンバー、ロール、請求、SSO、すべてのプロジェクトの管理 |
| **メンバー** | 組織に所属し、追加されたプロジェクトで作業する          |

## プロジェクトのロール

| ロール         | できること                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| **管理者**     | 設定、メンバー、アクセスキー、および辞書を含むプロジェクトの全コンテンツの管理                               |
| **メンバー**   | 辞書、タグ、データベースレコードの作成と編集、アナリティクスの閲覧、フィーチャーフラグの切り替え、実験の実行 |
| **レビュアー** | コンテンツとアナリティクスの閲覧、辞書とデータベースレコードの翻訳の編集（ソース言語は不可）                 |

組織の管理者は、すべてのプロジェクトでプロジェクト管理者の権限を持ちます。ただしデータベースレコードには、プロジェクトのロールが必要です。

> 辞書とタグを削除できるのは管理者だけです。

## ロールを変更する

組織またはプロジェクトのメンバー一覧を開き、**ロール** 列で別のロールを選びます。変更はすぐに保存されます。

組織ページやプロジェクトページのヘッダーでメンバーのアバターをクリックすることもできます。プロフィールが開き、管理者はそこでロールの変更やメンバーの削除ができます。

組織とプロジェクトには常に少なくとも 1 人の管理者が残ります。最後の管理者が退く場合は、先に別の人を昇格させてください。

<StudioView page="projects#members" highlight="role" />

## メンバーを一部の環境や言語に制限する

たとえば、コンテンツのフランス語版だけを担当する人や、本番環境に触れてはならない外部委託者です。

1. [プロジェクト > メンバー](https://studio.intlayer.org/projects#members) を開きます。
2. メンバーの行で **アクセスを設定** をクリックします。プロジェクトの管理者は常にフルアクセスのため、このボタンは表示されません。
3. **特定の環境に制限** または **特定の言語に制限** を選び、使用できるものにチェックを入れます。
4. **保存** をクリックします。

一部の言語に制限されたメンバーは、辞書のその言語の翻訳だけを編集できます。辞書の作成、フィールドの追加や削除、全言語で共有される値の変更はできません。そのメンバーの[アクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md#権限を選ぶ)は辞書を書き込めません。

本番環境を使えないメンバーが Studio を開くと、アクセスできる最初の環境が表示されます。

## メンバーを削除する

- **プロジェクトから**：[プロジェクト > メンバー](https://studio.intlayer.org/projects#members) で **メンバーを削除** をクリックします。メンバーは組織に残ります。
- **組織から**：[組織 > メンバー](https://studio.intlayer.org/organization#members) で **メンバーを削除** をクリックし、ボタンを長押しして確定します。
- **プロフィールから**：ページのヘッダーでメンバーのアバターをクリックし、**メンバーを削除** を長押しします。表示中のプロジェクトまたは組織から削除されます。

アクセスキーは個人ではなくプロジェクトに属します。メンバーが client secret を知っていた場合は、[キーを更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md#キーを更新する)してください。

## 関連リンク

- [Studio の各機能の場所](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md)
- [アクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)
- [SSO を設定する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/organization.md#sso-を設定する)
