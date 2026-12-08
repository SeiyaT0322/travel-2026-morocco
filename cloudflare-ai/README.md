# モロッコ旅行AIのGitHub→Cloudflare自動デプロイ

このフォルダは既存のCloudflare Worker morocco-travel-ai の管理用です。既存のGitHub Pages旅行サイト、支出管理用Workerとは別のものです。

## 初回だけ：Cloudflareの既存WorkerへGitHub連携

1. https://dash.cloudflare.com/ → Workers & Pages → morocco-travel-ai
2. Settings → Builds → Connect
3. GitHubを選択し、必要に応じてCloudflareのGitHub Appを承認。アクセス対象は SeiyaT0322/travel-2026-morocco のみを選ぶ
4. リポジトリ：SeiyaT0322/travel-2026-morocco
5. Production branch：main
6. Root directory：cloudflare-ai
7. Build command：空欄（指定が必要な場合は npm install をしない構成なので echo ready など）
8. Deploy command：npx wrangler deploy
9. 接続して設定を保存。既存Workerの名前 morocco-travel-ai と wrangler.jsonc の name は一致している
10. 初回のGitHub更新後、Deployments → Build history で成功を確認

**重要**：Cloudflareのダッシュボードから編集したコードは、GitHubリポジトリに自動で戻るわけではありません。連携後は cloudflare-ai/src/worker.js を正本として更新すること。

## 更新方法

「旅行AIの応答をもっと短くして」のようにChatGPTへ頼むだけで、このリポジトリの cloudflare-ai/src/worker.js にコミットし、CloudflareのGit連携が自動デプロイする。
初回の接続が終わるまでは、GitHubを更新してもCloudflareには反映されない。

## 実装の特徴

- 旅行日程と宿泊・滞在期間の違いを構造化して説明
- 問いかけの文脈保持：最大12メッセージ
- GLM-4.7-Flash / disable thinking
- 個人情報、航空券の座席・予約番号などはAIに渡さない
- GitHub PagesからのCORSを許可（利用者認証ではない）
- WorkerのGET / に独立動作確認用チャット画面
- WorkerのPOST /chat に質問と会話履歴を送る
- ログへ質問本文・AI回答本文を出力しない

## 注意事項

- ChatGPTがGitHubのコードを編集できるのはユーザーのGitHub連携が有効な場合です。GitHub更新がCloudflareへ反映されるのはCloudflare側のGit連携設定完了後です。
- Cloudflareの無料枠がある場合でも、公開Workerの利用状況をCloudflareダッシュボードで監視してください。
- 公開APIの不正利用に対するレート制限は別途検討してください。Origin検証だけではアクセス制限になりません。
- 既存のGitHub Pagesの質問欄はまだオフラインFAQです。Workerが自動デプロイされ動作確認できた後、AI APIへ切り替えます。

## 初回自動ビルド確認

Cloudflare Workers BuildsとGitHubの接続後、mainブランチの更新で本Workerが自動デプロイされることを確認するためのコミットです。
