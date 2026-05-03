# 看護専門用語解説 LINEボット (Nurse Terminology Assistant)

## 1. プロジェクト概要
このプロジェクトは、新人・若手看護師が臨床現場で直面する専門用語や略語の疑問を、即座に解消するために開発されたLINEボットです。
看護師国家試験合格レベルの基礎知識があることを前提とし、単なる用語解説に留まらず、臨床での「観察項目」「アセスメントの視点」「具体的な看護アクション」を構造化して回答します。

## 2. システム構成
本システムは、サーバーレスアーキテクチャを採用し、高速かつメンテナンスフリーな運用を実現しています。

- **Frontend**: LINE Messaging API
- **Backend**: Cloudflare Workers (JavaScript / Node.js)
- **AI Platform**: Dify (LLM Orchestration)
- **LLM Model**: GPT-4o-mini (OpenAI)
- **Knowledge Base**: RAG (Retrieval-Augmented Generation) 構築済み

## 3. 技術的特徴と工夫した点

### ① LINEの「5秒ルール」を突破する非同期設計
LINE Messaging APIには「Webhookの受信から5秒以内に応答を返さなければならない」という制約があります。AIの生成やナレッジ検索には数秒〜10秒程度かかる場合があるため、以下の工夫を施しました。
- Cloudflare Workersの `ctx.waitUntil` を活用。
- LINEサーバーに対し即座に `200 OK` を返却して通信を確立させた後、バックグラウンドでDify APIとの通信を継続し、生成完了後にプッシュ通知で回答を送信する設計にしました。

### ② ターゲットに最適化したプロンプトエンジニアリング
若手看護師が求める「現場での即戦力情報」を提供するため、以下の出力構成を定義しました。
- **一言でいうと**: 専門的な定義を端的に。
- **臨床での重要性とアセスメント**: なぜ注意が必要か、何を観察すべきか。
- **具体的アクション・注意点**: ドクターコールの基準や手技のポイント。

### ③ セキュアな環境変数管理
APIキーやアクセストークンはコード内に直接記述せず、Cloudflare Workersの環境変数（Environment Variables）として管理。GitHub公開時のセキュリティを確保しています。

## 4. セットアップと使用方法

### 必要な環境変数
このボットを動かすには、以下の環境設定が必要です。
- `DIFY_API_URL`: DifyのAPIエンドポイント
- `DIFY_API_KEY`: Difyから発行されたAPIキー
- `LINE_CHANNEL_ACCESS_TOKEN`: LINE Developersより発行されたトークン

### インストール
1. 本リポジトリの `index.js` を Cloudflare Workers に配置。
2. 上記環境変数を設定。
3. LINE DevelopersのWebhook URLに、WorkersのURLを登録。

## 5. 免責事項
本ボットが提供する情報は一般的な看護知識に基づいたものであり、特定の医療機関の公式な見解や指示に代わるものではありません。実際の臨床現場では、必ず自施設のプロトコルと医師の指示に従ってください。# nurse-bot
