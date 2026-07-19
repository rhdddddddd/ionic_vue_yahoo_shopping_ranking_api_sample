# Yahoo!ショッピング ランキングギャラリー

[![Ionic](https://img.shields.io/badge/Ionic-8.x-blue?logo=ionic)](https://ionicframework.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-8.4.x-003A76?logo=capacitor)](https://capacitorjs.com/)
[![Vue.js](https://img.shields.io/badge/Vue-3.3.x-42b883?logo=vuedotjs)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.1.x-FDCA40?logo=vite)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)

## 概要

Ionic / Vue / Capacitor 環境での Yahoo!ショッピングのランキングAPI実装サンプルです。<br>
`npm run dev` でも起動できますが、Webブラウザ上では API レスポンスを取得できない場合があります。<br>
実際の挙動を確認するには、Android / iOS 環境用にビルドし、IDEのエミュレーターもしくは実機で起動してください。

## 特徴

- Yahoo!ショッピングのランキング一覧表示
- 商品詳細モーダル
- 商品ページへのリンクボタン
- キーワード検索
- カテゴリ絞り込み
- 価格帯フィルター
- 並び替え
- ページネーション
- オフキャンバス形式の検索パネル
- Ionic / Vue / Capacitor ベースの UI

## 技術スタック

| レイヤー | 技術 |
|-----------|------|
| フロントエンド | Vue.js 3 |
| UIフレームワーク | Ionic 8 |
| ネイティブ連携 | Capacitor 8 |
| ビルドツール | Vite |
| 使用言語 | TypeScript / HTML / SCSS |
| 対応プラットフォーム | Android / iOS |

## 必要環境

- Node.js 20 以上
- npm 10 以上
- Ionic / Vue の動作環境
- Yahoo!ショッピング API のアクセスキー


## 使い方

1. git からクローンする

2. モジュールのインストール及びプラットフォームディレクトリの作成

```bash
npm install

# android
npx cap add android
# ios
npx cap add ios
```

3. ビルド及び各プラットフォーム用IDEで起動

```bash
npm run build
npx cap sync

# android
npx cap open android
# ios
npx cap open ios
```


## ノート

- このプロジェクトでは `VITE_YAHOO_APP_ID` をリポジトリ外から与える前提です。
  - 必要に応じて、利用環境に合わせて環境変数の参照方法を調整してください。
- API キーはこの公開プロジェクト内には保存していません。
- Android / iOS のネイティブディレクトリは公開用ソースから除外しています。

## 参考リンク

- [Ionic Framework 公式ドキュメント](https://ionicframework.com/docs)
- [Capacitor 公式ドキュメント](https://capacitorjs.com/docs)
- [Vue.js ガイド](https://vuejs.org/guide/introduction.html)
- [Vite ガイド](https://vitejs.dev/guide/)
- [Ionic Vue Integration Guide](https://ionicframework.com/docs/vue/overview)
- [高評価トレンドランキング - Yahoo!デベロッパーネットワーク](https://developer.yahoo.co.jp/webapi/shopping/shopping/v1/highRatingTrendRanking.html)

## ライセンス

このプロジェクトは MIT License の下で公開されています。 詳細は LICENSE を参照してください。

## 開発者

* rhdddddddd
* https://github.com/rhdddddddd

==========================================================================

# Yahoo! Shopping Ranking Gallery

## Overview

This is a sample implementation of the Yahoo! Shopping ranking API in an Ionic / Vue / Capacitor environment.<br>
`npm run dev` can be used to start the app, but API responses may not be available in a web browser.<br>
To verify the actual behavior, build the app for Android / iOS and launch it in an IDE emulator or on a physical device.

## Features

- Yahoo! Shopping ranking list view
- Product detail modal
- Product page link button
- Keyword search
- Category filtering
- Price range filtering
- Sorting
- Pagination
- Off-canvas search panel
- UI based on Ionic / Vue / Capacitor

## Tech Stack

| Layer | Technology |
|-----------|------|
| Frontend | Vue.js 3 |
| UI Framework | Ionic 8 |
| Native Integration | Capacitor 8 |
| Build Tool | Vite |
| Languages | TypeScript / HTML / SCSS |
| Supported Platforms | Android / iOS |

## Requirements

- Node.js 20 or later
- npm 10 or later
- An environment that supports Ionic / Vue
- A Yahoo! Shopping API access key

## Usage

1. Clone the repository

2. Install dependencies and create the platform directories

```bash
npm install

# android
npx cap add android
# ios
npx cap add ios
```

3. Build and launch the app in each platform IDE

```bash
npm run build
npx cap sync

# android
npx cap open android
# ios
npx cap open ios
```

## Note

- This project expects `VITE_YAHOO_APP_ID` to be provided from outside the repository.
  - Adjust the environment variable reference method as needed to match your runtime environment.
- The API key is not stored in this public project.
- Android / iOS native directories are excluded from the public source bundle.

## References

- [Ionic Framework Documentation](https://ionicframework.com/docs)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Vue.js Guide](https://vuejs.org/guide/introduction.html)
- [Vite Guide](https://vitejs.dev/guide/)
- [Ionic Vue Integration Guide](https://ionicframework.com/docs/vue/overview)
- [High Rating Trend Ranking - Yahoo! Developer Network](https://developer.yahoo.co.jp/webapi/shopping/shopping/v1/highRatingTrendRanking.html)

## License

This project is released under the MIT License. See LICENSE for details.

## Author

* rhdddddddd
* https://github.com/rhdddddddd
