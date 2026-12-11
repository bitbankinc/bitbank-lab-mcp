## Operations (Logging, Stats & Release)

---

### Release (CD)

#### 概要

`v*` タグの push で自動リリースパイプラインが起動します。

```
git tag v0.5.0 && git push origin v0.5.0
```

> **`package.json` の `version` は手で更新しないこと。**
> publish 時にワークフローが `npm version "$VERSION" --no-git-tag-version` でタグから設定します。
> リポジトリ上の値は `0.0.0-dev` のプレースホルダで、公開バージョンとは一致しません。
> 手で更新すると「変更なし」エラーでリリースが失敗します。

> **plugin manifest の `version` は、タグを打つ前のリリース PR で手で更新すること。**
> `package.json` と違ってワークフローは書き換えないため、上げ忘れるとリポジトリの値のまま残ります。
>
> - 対象: `plugins/bitbank-lab-mcp/.claude-plugin/plugin.json` / `.cursor-plugin/plugin.json` / `.codex-plugin/plugin.json` / `gemini-extension.json`
> - 値: タグから `v` を除いたもの（`v0.5.1` なら `0.5.1`）。CHANGELOG で切ったバージョンと同じにする
> - 理由: Claude Code は `plugin.json` の `version` でインストール済み plugin の更新を判定する。
>   据え置くと、新しいコミットを push しても既存の利用者はキャッシュのまま更新されない
>   （0.1.1 のまま 0.4.0 / 0.5.0 を出して実際に起きた）
> - `.claude-plugin/marketplace.json` の plugin エントリには `version` を書かない（`plugin.json` と二重になると食い違いの元になる）
> - ずれは `tests/plugin-manifest-version.test.ts` が検出する（すべての manifest の `version` が一致し、CHANGELOG の最新リリースと同じであること）

| ステップ | 内容 |
|---|---|
| 1. CI gate | lint / typecheck / test をタグ時点のコードで再実行 |
| 2. npm publish | [`bitbank-lab-mcp`](https://www.npmjs.com/package/bitbank-lab-mcp) を npm に公開 |
| 3. Docker push | `ghcr.io/bitbankinc/bitbank-lab-mcp` に push |
| 4. GitHub Release | changelog 自動生成でリリース作成 |

#### Pre-release

`v0.5.0-beta.1` のようなタグは pre-release として扱われます。

- npm: `beta` dist-tag で publish（`npm install bitbank-lab-mcp@beta`）
- Docker: `beta` タグ付与
- GitHub Release: `prerelease: true`

#### 手動実行

GitHub Actions の **Run workflow** から `workflow_dispatch` でタグを指定して手動実行も可能です。

#### 認証（npm publish は OIDC / Trusted Publishing）

npm への publish は **OIDC（Trusted Publishing）** で認証します。`NPM_TOKEN` のような長期シークレットは使いません。`npm-publish` job が `id-token: write` 権限で発行する短命の OIDC トークンを npm が検証し、`npm publish --provenance` で provenance（来歴）付きの公開を行います。

そのため事前準備は npmjs.com 側の **1 回だけの設定** です（GitHub Secrets への登録は不要）:

- npmjs.com の `bitbank-lab-mcp` パッケージ → Settings → **Trusted Publisher** に、このリポジトリの `release.yml`（job: `npm-publish`、environment: `production`）を登録する。

| 認証 | 用途 | 設定方法 |
|---|---|---|
| OIDC（Trusted Publishing） | npm publish 認証 | npmjs.com のパッケージ設定で Trusted Publisher を登録（GitHub Secrets 不要）。ワークフロー側は `id-token: write` + `npm publish --provenance` で対応済み |
| `GITHUB_TOKEN` | GHCR push / Release 作成 | 自動付与（設定不要） |

---

### JSONL Logs
- 実行ログは `./logs/YYYY-MM-DD.jsonl` に出力されます（`lib/logger.ts`）。

### 集計
```bash
npm run stat           # 全期間
npm run stat -- --last 24h
```

### CI / Cron 例
```cron
0 9 * * * cd /path/to/bitbank-lab-mcp && /usr/bin/npm run stat --silent -- --last 24h >> reports/$(date +\%F).log 2>&1
```


### Docker起動（開発・検証用）

最小の検証用途で Docker を使う場合の例です。Node 18+ があれば Docker は必須ではありません。

```bash
# ビルド
docker build -t bitbank-mcp .

# MCP Inspector からSTDIOで起動（推奨: 余計な出力を抑制）
npx @modelcontextprotocol/inspector docker run -i --rm \
  -e NO_COLOR=1 -e LOG_LEVEL=info \
  bitbank-mcp
```

ログ永続化（任意）:

```bash
docker run -it --rm \
  -v $(pwd)/logs:/app/logs \
  -e NO_COLOR=1 -e LOG_LEVEL=info \
  bitbank-mcp
```


