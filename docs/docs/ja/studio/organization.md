---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio の組織管理：プラン、請求、SSO"
description: "Intlayer Studio のプラン変更、請求書の確認、AI クレジットとストレージの確認、SSO やカスタムメーラーの設定、組織の削除方法を説明します。"
keywords:
  - 組織
  - 請求
  - プラン
  - 請求書
  - AI クレジット
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Intlayer Studio の組織を管理する

組織は、メンバー、プロジェクト、プランをまとめます。設定を変更できるのは組織の管理者だけです。

**場所：** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization)。ページを開くと、各セクションがサイドバーに表示されます。

## 目次

<TOC/>

## 組織を作成または切り替える

トップバーの組織メニューを開きます。別の組織を選ぶか、**新しい組織を作成** をクリックします。`my-company` のような名前は **My Company** になります。

現在の組織の名前を変更するには、[/organization#general](https://studio.intlayer.org/organization#general) を開きます。

<StudioView page="organization#general" highlight="rename" />

## プランの変更と請求書の確認

**場所：** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **アップグレード**：[料金ページ](https://studio.intlayer.org/pricing)を開きます。
- **請求を表示**：請求書と支払い方法を表示します。登録後に表示されます。
- **プランをキャンセル**：サブスクリプションを終了します。

セルフホストのインスタンスにはプランがないため、このセクションには AI クレジットだけが表示されます。

<StudioView page="organization#plan" highlight="upgrade" />

## AI クレジットとストレージを確認する

- [/organization#plan](https://studio.intlayer.org/organization#plan)：今月使用したクレジットと組織のストレージ。
- [/projects#usage](https://studio.intlayer.org/projects#usage)：日ごとの AI 利用状況。組織の管理者は **プロジェクト** から **組織** に切り替えられます。[プロジェクトの使用状況を確認する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md#プロジェクトの使用状況を確認する)を参照してください。
- プロジェクトに独自の key がある場合、**個人利用** に現在のプロジェクトの AI プロバイダー、モデル、key が表示されます。プロジェクトの管理者は **モデル** の横の鉛筆アイコンをクリックして変更できます。
- トップバーのリングは残量を示します。

クレジットをすべて使い切ると、月次リセットまで AI 機能は停止します。続けて使うには、プランをアップグレードするか、[自分の AI key を使用](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md#ai-と自動補完を設定する)してください。

## SSO を設定する

**場所：** [/organization#security](https://studio.intlayer.org/organization#security)

1. **SSOを有効にする** をオンにし、プロバイダーの種類（OIDC または SAML）を選びます。
2. 会社のメールドメインを入力します。これらのドメインのユーザーは SSO でのログインが必須になります。
3. ID プロバイダーの情報を入力します。OIDC の場合は issuer URL、client ID、client secret、SAML の場合は entity ID、SSO URL、証明書です。
4. **SSO設定を保存** をクリックします。

## 独自のプロバイダーからメールを送る

**場所：** [/organization#email](https://studio.intlayer.org/organization#email)

**カスタムメーラーを使用する** をオンにすると、招待や通知をデフォルトの Intlayer メーラーではなく SMTP または Resend で送信します。

## 組織を削除する

> [!WARNING]
> この操作は元に戻せません。メンバーのアカウントは保持されます。

1. 先に[組織のすべてのプロジェクトを削除](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md#プロジェクトを削除する)してください。プロジェクトが残っている組織は削除できません。
2. [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) を開いて **組織を削除** をクリックし、ボタンを長押しして確定します。

<StudioView page="organization#danger-zone" highlight="delete" />

## 関連リンク

- [Studio の各機能の場所](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md)
- [メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md)
- [セルフホスティング](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)
