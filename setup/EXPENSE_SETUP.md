# 旅行支出管理の初期セットアップ

対象のGoogleスプレッドシート（非公開）:
https://docs.google.com/spreadsheets/d/1K-5Z9inAUsJZ1N8FbL9IglMuMpHAqZwi6GIG96RS-fI/edit

## A. Google Apps Script（GAS）

1. 上記シート → 拡張機能 → Apps Script
2. コード.gs の内容を削除し、setup/expense-gas.gs の全文を貼り付けて保存
3. 関数選択欄で setupExpenseSecret を選択して実行し、アクセスを承認
4. 実行ログに表示される64桁の鍵を記録（絶対にGitHubへ記載しない）
5. デプロイ → 新しいデプロイ → 種類：ウェブアプリ。実行ユーザー：自分、アクセス：全員（Anyone）
6. デプロイで発行された /exec で終わるウェブアプリURLを記録
7. コード更新時は「デプロイを管理」から新しいバージョンとして再デプロイする

## B. Cloudflare（AI Workerとは別の新規Workerを作成）

1. ダッシュボードからWorker作成 → Start with Hello World
2. Worker名：morocco-expenses-api
3. Edit code → setup/expense-worker.js 全文を貼り付けてDeploy
4. Settings → Variables and Secrets → 次の3件を Secret に設定する
   * GAS_EXPENSE_URL：上記GASの/exec URL
   * EXPENSE_GAS_SECRET：GASで発行した64桁の鍵
   * EXPENSE_ACCESS_KEY：自分で決める16文字以上のランダムなアクセスキー（GASの鍵とは別）
5. 保存・Deploy。https://morocco-expenses-api.（サブドメイン）.workers.dev のURLを控える

!! 上記3件の値をGitHubやチャットへ貼らないこと。
!! 既存の morocco-travel-ai Workerには上書きしないこと。

## C. 旅行のしおりで利用

1. https://seiyat0322.github.io/travel-2026-morocco/ を開く
2. 上部の「支出を登録」または「支出を確認」を押す
3. 接続設定からWorker URLと EXPENSE_ACCESS_KEY を入力、「接続して一覧を読み込む」
4. 支出登録・一覧・修正・削除を実行。登録データはGoogleスプレッドシートへ保存
5. 支出サマリーの合計・支払者別・費目別を確認

### 機能

- 支払日はモロッコ現地の当日が初期値
- 支払者名は人数固定なし、自由入力
- 費目は食事、交通、お土産、チケット、その他、宿泊
- 支払額はMADとJPYに対応
- MADは最新の参考レートを登録時に取得・固定。JPYは円でそのまま計上
- 日付・支払者・費目・額・メモの編集可能
- 削除はソフトデリート方式：シートに履歴を残し、合計から除外
- 今後別の旅行で使うには旅行名・通貨・現地タイムゾーンなどを変更する

### 注意

- GASとCloudflareの設定が終わるまでは、画面の登録機能は未接続
- GASのWebアプリURLは公開されますが、書き込みは秘密鍵で検証します
- CloudflareはGithub Pages以外のブラウザ起点の通信を制限し、支出専用アクセスキーも必要
- コード内に秘密鍵や個人情報を記載しないこと
- 為替は参考値でありカード利用明細の請求金額と一致するとは限らない
