---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio のアカウント管理：パスワード、2FA、削除"
description: "Intlayer Studio の名前、アバター、パスワードの変更、二要素認証の有効化、パスキーの追加、GitHub の接続、アカウントの削除方法を説明します。"
keywords:
  - アカウント
  - プロフィール
  - パスワード
  - 二要素認証
  - パスキー
  - アカウント削除
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Intlayer Studio のアカウントを管理する

個人設定はすべて 1 つのページにまとまっています。

**場所：** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile)、またはサイドバー下部のメールアドレスをクリックし、**プロフィールを表示** を選びます。

## 目次

<TOC/>

## 名前やアバターを変更する

- **名前**：**プロフィールを編集** をクリックします。
- **アバター**：現在の画像をクリックし、JPEG、PNG、WebP、GIF のいずれかのファイルを選びます。

<StudioView page="profile" highlight="rename" />

## パスワードを変更またはリセットする

- **パスワードがわかる場合**：プロフィールで **パスワードを変更** をクリックするか、[/auth/password/change](https://studio.intlayer.org/auth/password/change) を開きます。**他のデバイスからログアウトする** にチェックを入れると、他のセッションが終了します。
- **まだパスワードがない場合**（GitHub、Google などのプロバイダーで登録した場合）：同じページから、パスワード設定用のリンクがメールで送られます。
- **パスワードを忘れた場合**：[/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) を開き、メールアドレスを入力します。リンクの有効期限が切れた場合は、ページで新しいリンクを取得できます。

## 二要素認証を有効にする

1. **二要素認証** で **二要素認証を有効にする** をクリックし、パスワードを入力します。
2. 認証アプリで QR コードをスキャンするか、キーをアプリにコピーして、6 桁のコードを入力します。
3. バックアップコードを安全な場所に保管してください。デバイスを紛失した場合は、ログイン時に **バックアップコードを使う** をクリックします。

<StudioView page="profile" highlight="two-factor" />

## パスキーを追加する

**パスキー** でパスキーを追加すると、パスワードの代わりに指紋、顔、セキュリティキーでログインできます。

## GitHub、GitLab などのアカウントを接続する

**連携アカウント** で、Google、GitHub、GitLab、Atlassian、Codeberg、Gitee、LinkedIn、Microsoft のいずれかの横にある **接続** をクリックします。

リポジトリをプロジェクトに紐付けるには、[Git リポジトリを接続する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md#git-リポジトリを接続する)を参照してください。

## 複数のアカウントを使う

サイドバー下部のメールアドレスをクリックし、**別のアカウントを追加** を選びます。同じメニューでアカウントの切り替えや、各アカウントからのログアウトができます。

## アカウントを削除する

> [!WARNING]
> この操作は元に戻せません。すべての組織とプロジェクトからも削除されます。

アカウントを削除しても、組織とプロジェクトは削除されません。あなたが組織の唯一の管理者である場合は、先に[別のメンバーを昇格](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md#ロールを変更する)させるか、[組織を削除](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/organization.md#組織を削除する)してください。そうしないと、その組織を管理できる人がいなくなります。

1. [プロフィール](https://studio.intlayer.org/profile)を開き、下部の危険ゾーンまでスクロールします。
2. **アカウントを削除** をクリックします。
3. メールアドレスを入力し、ボタンを長押しして確定します。

<StudioView page="profile" highlight="delete" />

## 関連リンク

- [Studio の各機能の場所](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md)
- [メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md)
