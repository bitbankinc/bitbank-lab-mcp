# docs/ 索引

初めて読む人向けの地図。まず [リポジトリ直下の README](../README.md)（利用者向け）→ [development.md](development.md)（ソースから起動）の順で読めば足りる。

## 利用者向け

| ファイル | 内容 |
|---|---|
| [tools.md](tools.md) | 全 MCP ツールのカタログ |
| [prompts-table.md](prompts-table.md) | プロンプト集（何を聞けばよいか） |
| [private-api.md](private-api.md) | 口座系ツールのガイド（API キー・発注確認） |

## 開発・運用向け

| ファイル | 内容 |
|---|---|
| [development.md](development.md) | ソースから起動・よくある変更の手順 |
| [adr/](adr/) | 設計判断の記録（Result パターン、Zod 単一ソース、確認トークン等） |
| [internal/](internal/) | 実測ベースの内部仕様（candle の TZ、約定アーカイブ、view 語彙） |
| [prompts-design.md](prompts-design.md) | MCP Prompts と同梱 Skill の設計方針 |
| [ops.md](ops.md) | ログ・統計・リリース（CD） |
| [rollback-guide.md](rollback-guide.md) | リリースのロールバック手順 |
| [gitbook/](gitbook/) | 公開ドキュメントサイトの原稿（.gitbook.yaml から参照） |

`*.local.md` / `*.local.bak` はローカル専用（git 対象外）。
