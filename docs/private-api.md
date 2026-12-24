# Private API ガイド

bitbank の Private API を使って、自分の資産確認・注文操作・ポートフォリオ分析を行うためのガイドです。

## セットアップ

### 1. bitbank で API キーを発行

[bitbank 設定画面](https://app.bitbank.cc/account/api) で API キーを発行してください。**必要最小限の権限のみ付与する**ことを強く推奨します（最小権限の原則）。

| やりたいこと | 必要な権限 |
|---|---|
| 資産確認・ポートフォリオ分析（読み取り専用） | **「参照」のみ** ← 最も安全、迷ったらこちら |
| 上記 + AI に発注・キャンセル操作も任せたい | 「参照」+「取引」 |

- ⚠️ **「出金」権限は絶対に有効化しないでください**。本 MCP サーバーは出金系ツールを実装していないため、この権限を付ける必要は一切ありません。漏洩時の資産流出を避けるためです。
- **IP 制限**: bitbank 側で API キーに IP 制限を設定できる場合は、可能な限り設定を推奨します。

### 2. API キーの渡し方

クライアントによって渡し方が異なります。

#### Claude Code（Plugin install 推奨）

`/plugin install` で導入した場合は、`/plugin` の設定画面から `api_key` / `api_secret` を入力するだけで OK です。OS のキーチェーンに保管されます（手動で env を書く必要はありません）。

#### Antigravity CLI（旧 Gemini CLI・Plugin install 推奨）

`gemini-extension.json` の `settings` で対話的に入力すれば `.env` ファイルに保管されます（旧 Gemini CLI 拡張形式は Antigravity CLI が後方互換で読み込みます）。

#### Claude Desktop（手動設定）

`claude_desktop_config.json` の `env` ブロックに直接記入します:

```json
{
  "mcpServers": {
    "bitbank-lab": {
      "command": "npx",
      "args": ["-y", "bitbank-lab-mcp"],
      "env": {
        "BITBANK_API_KEY": "your_api_key",
        "BITBANK_API_SECRET": "your_api_secret"
      }
    }
  }
}
```

設定後、Claude Desktop を `Cmd+Q`（Windows は完全終了）で再起動してください。

#### Cursor / Codex（シェル環境変数）

シェルから環境変数を export してから起動します。`~/.zshrc` や `~/.bashrc` に書いておくと永続化されます。

```bash
export BITBANK_API_KEY="your_api_key"
export BITBANK_API_SECRET="your_api_secret"
```

#### 開発時（CLI から直接起動）

```bash
export BITBANK_API_KEY="your_api_key"
export BITBANK_API_SECRET="your_api_secret"
npx -y bitbank-lab-mcp
```

### 3. 確認

サーバー起動時のログに `Private API tools enabled` と表示されれば有効化されています。
キー未設定時は `Private API tools disabled` と表示され、Private ツールはスキップされます。

## キー管理の責任範囲

| 責任 | 範囲 |
|---|---|
| MCP サーバー | API キーはメモリ上のみで保持。ログ・エラーメッセージへの漏洩を防止（テスト済み） |
| ユーザー | 環境変数の安全な管理。`.env` ファイルを使う場合は `.gitignore` に追加すること |
| bitbank | API キーの発行・無効化・IP 制限 |

## 安全設計

### 入力バリデーション

- Zod スキーマによるパラメータの型・範囲チェック
- 注文タイプ別の必須パラメータ検証（limit → price 必須 等）
- stop 注文のトリガー価格妥当性チェック（即時発動の防止）
- `/spot/pairs` に照らした事前バリデーション（次節参照）

### ペア仕様の事前バリデーション（`/spot/pairs`）

`preview_order` は bitbank の公式エンドポイント `GET /spot/pairs` から取得したペア仕様に照らして、発注前に以下を検証する。bitbank 側で 60003 / 60004 / 70004 等のエラーになる前に分かりやすい日本語メッセージで止める。

| チェック項目 | 失敗条件 | bitbank で発生し得るエラー |
|---|---|---|
| ペア存在 | `/spot/pairs` に該当 `pair` が無い | 40017 |
| 取引可否 | `is_enabled=false` | 70004 |
| 注文停止フラグ | `stop_order` / `stop_order_and_cancel` | 70017 / 70018 |
| タイプ別停止 | `stop_market_order` / `stop_stop_order` / `stop_stop_limit_order` | 成行 70009・70020 / 逆指値成行 70023 / 逆指値指値 70022 |
| サイド別停止 | `stop_buy_order` / `stop_sell_order` | 70005 / 70006 |
| 信用新規建て停止 | `stop_margin_long_order`（buy+long） / `stop_margin_short_order`（sell+short） | 70024 / 70025 |
| 最小注文数量 | `amount < unit_amount` | 60004 |
| 最大注文数量 | `amount > limit_max_amount`（limit / stop_limit）/ `market_max_amount`（market / stop） | 60003（成行買いは 60002 の場合もある） |
| 数量精度 | `amount` の有効小数桁数 > `amount_digits` | 公式に記載なし |
| 価格精度 | `price` / `trigger_price` の有効小数桁数 > `price_digits` | 公式に記載なし |

エラーコードは[公式のエラーコード一覧](https://github.com/bitbankinc/bitbank-api-docs/blob/master/errors_JP.md)の説明文と突き合わせたもので、実際の API の応答で確かめたものではない。

**キャッシュ**:
- TTL はデフォルト 60 分。`BITBANK_SPOT_PAIRS_TTL_MS` 環境変数で上書き可能（ミリ秒）。
- ペア仕様は頻繁には変わらないため長めの TTL を採用している。

**API 取得失敗時の挙動（重要）**:
- `/spot/pairs` の取得が失敗した場合（HTTP 5xx / タイムアウト / ネットワークエラー / `success:0`）は、**プレビュー処理を完全停止せず warning に留めて発注を継続**する設計。
  - 理由: 仕様取得が一時的に落ちる度に全ユーザーが発注できなくなると UX が著しく悪化する。
  - 代替の保護: 数量の上下限と取引停止は、bitbank 本 API 側にも同等のエラーコード（60003 / 60004 / 70004 等）があるため（桁数超過のコードは公式に記載なし）、最終的な保護は失われない。HITL 確認も維持される。
  - 検出可能性: warning は `meta.warnings: string[]` と summary 末尾の `⚠️` ブロックに記録され、ユーザー・LLM の双方から確認できる。
- 一方で、`/spot/pairs` の取得が**成功**して仕様違反が検出された場合は、`validation_error` として確実にプレビューを停止する（warning ではない）。

### 確認フロー（HITL: Human-in-the-Loop）

取引操作（発注・キャンセル）は **2ステップ確認** が必須です:

```
1. preview_order      → 注文内容を表示 + 確認トークン発行
2. create_order       → 確認トークンを検証 → 実行
```

- 確認トークンは HMAC-SHA256 で生成（`BITBANK_API_SECRET` を鍵に使用）
- 有効期限: 60秒（`ORDER_CONFIRM_TTL_MS` で変更可能。最長 5 分）
- パラメータ改ざんを検知（トークン生成時と実行時のパラメータが一致しない場合は拒否）
- キャンセルにも同様の確認フローを適用（`preview_cancel_order` / `preview_cancel_orders`）

#### content / structuredContent / `_meta` の役割と HITL の境界

MCP 仕様（SEP-1624 の整理）では `CallToolResult.content` と `structuredContent` の役割が次のように分かれている:

- **`content`** — 会話 UX 向けの主要出力。多くのホスト（Claude Desktop など）で LLM のコンテキストに直接渡るのはここ。
- **`structuredContent`** — 機械処理・UI ウィジェット向けの構造化データ。型安全・スキーマ検証用途。
- **`_meta`** — クライアント／ホストが付随情報を渡すための領域（MCP Apps の UI ヒドレーション等）。

ただし「`structuredContent` は LLM に渡らない」というのは**ホスト依存の挙動であり、仕様上の保証ではない**。実例:

| ホスト | `content` | `structuredContent` の扱い |
|---|---|---|
| Claude Desktop | 主に LLM 入力 | 表示／補助。基本は LLM の主入力ではない（仕様保証ではない） |
| Claude Code | 主に LLM 入力 | バージョンによっては LLM 入力に流す挙動が観測されている（`anthropics/claude-code#15412`） |
| VS Code | 補助 | **`structuredContent` を優先的にモデルに渡す** |
| OpenAI Apps SDK | 会話に出る | ウィジェット用途。`structuredContent` と `content` は会話トランスクリプトに出る前提。`_meta` はコンポーネントへ転送 |

このため本プロジェクトでは次の原則を採る:

1. **LLM が判断すべき情報は `content[0].text` に厚く載せる。** 件数・主要フィールド・warning・打ち切り状態・ユーザー確認が必要な旨は、`content` を読んだだけで判断できるようにする。`.claude/rules/tools.md` の「content テキストにデータを含める」も参照。
2. **`structuredContent` は UI / 機械処理 / 将来クライアント向けの補助データ**として扱う。「LLM 非可視」を安全境界とは**みなさない**。設計上 `structuredContent` を読むのは UI ウィジェット・Inspector・スクリプトと想定する。
3. **CRITICAL 情報（`BITBANK_API_KEY` / `BITBANK_API_SECRET` / `ACCESS-SIGNATURE` 等）は `content` / `structuredContent` / `_meta` のどこにも載せない。** `.claude/rules/sensitive-data.md` の CRITICAL 区分に従う。
4. **`confirmation_token`** は CRITICAL 寄りの「実行鍵」。**`content` / `structuredContent` には決して載せない。** `_meta` にのみ載せる経路はオプトイン + MCP Apps UI 宣言の 2 段ゲート下でだけ開く（後述の「`confirmation_token` の受け渡し」節）。

#### `confirmation_token` の受け渡し

`confirmation_token` は本来「ユーザーの最終確認を経たことの証拠」であり、LLM が独断で引用して `create_order` を呼べる文字列にしてはならない。実装は次の階層で扱う（設計判断の背景は `docs/adr/0007-hitl-confirmation-token-delivery.md` を参照）:

1. **第一選択（elicitation / MRTR を扱えるホスト）** — MRTR（SEP-2322）スタイルで実装。round 1 で `preview_order` が `input_required`（confirm 要求 + 署名付き `requestState`）を返し、クライアントがユーザー確認を取って元の呼び出しを再試行（round 2）すると、`requestState` の検証（action / 引数 digest / one-time nonce。加えて SDK bind による呼び出し元セッションまたは認証 principal + 元の MCP method。`src/private/request-state.ts`）を経て同一ハンドラ内で `create_order` を呼び出して完結。**トークンはサーバープロセス内に閉じ、LLM/クライアントには返らない**（`requestState` は署名のみで暗号化されないため token を載せない）。2025 系クライアントには SDK v2 の legacy shim が `input_required` を従来の `elicitation/create` push に自動変換するため、elicitation 対応版はどちらの世代でもこの経路。
   
   **この経路に入るのは、elicitation の capability で form モードを宣言したホストに限る。** 2026-07-28（SEP-2322）では capability が対応モードの宣言（`{ form: {}, url: {} }`）になっており、本サーバーの確認フローは form 形式しか使わないため、判定は「`elicitation` があるか」ではなく「form モードを扱えるか」で行う（`declaresFormElicitation()`）。空オブジェクト `{}`（2025 系の宣言形）は後方互換のため form 対応とみなすが、**空でない宣言はモード宣言として扱い、`form` を宣言していなければ非対応**とする。`{ url: {} }` のように **url モードだけを宣言したホスト**、`{ voice: {} }` のように form 以外のモードだけを宣言したホスト、`form` の値が仕様の形（オブジェクト）でないホストは、いずれも非対応扱いで経路 2 以降へ倒れる。
2. **MCP Apps ホスト向けオプトイン経路（elicitation 非対応 + `BITBANK_MCP_APPS_EXECUTE=1`）** — `confirmation_token` / `expires_at` を**ツール結果の `_meta` にのみ**載せて iframe へ配送し、確認カードのボタンからの `create_order` / `cancel_order` / `cancel_orders` を通す。**`content` / `structuredContent` には載せない**（`stripConfirmationTokenFields` は多層防御として維持）。有効化には次の 2 つが**両方**必要:
   - 環境変数 `BITBANK_MCP_APPS_EXECUTE=1`（既定 off。`isAppUiExecuteEnabled()`）
   - クライアントが `extensions["io.modelcontextprotocol/ui"].mimeTypes` に `text/html;profile=mcp-app` を宣言していること（キーの存在だけでは不可。`clientSupportsAppUi()`）

   サーバーは iframe 起源と LLM 起源の `tools/call` を区別できないため、**トークン所持そのものが認可の実体**になる。この設計は「ホストが `_meta` をモデルコンテキストに入れない」という**観測された挙動**への依存であり、仕様上の保証ではない。だから既定 off。詳細と計測値は ADR-0007。
   `_meta` に載るのは **elicitation 非対応と判定した経路だけ**なので、elicitation 対応ホストには一切載らない（優先順位は逆転しない）。

   ホストが結果 `_meta` を iframe に渡さない場合、iframe は一覧に出さないリソース `bitbank-confirmation://{app}` を読み、本文でトークンを受け取る。渡す条件は `_meta` と同じで、満たさなければ本文は空（ADR-0007 判断事項 C）。
   チャットのツール実行とカードの要求を別々のサーバープロセスで受けるホストがあるので、オプトイン時は preview の控え・署名鍵に混ぜる乱数・使用済みトークンの印を `~/.bitbank-lab-mcp/confirm`（本人だけが読み書きできるフォルダ）で共有する。トークンが通る範囲は「同じ OS ユーザーで、このフォルダを使うプロセス」に広がる。Windows では共有しないので、そうしたホストではボタンが出ない（ADR-0007 判断事項 D）。
   ツール結果通知（`ui/notifications/tool-result`）を配信しないホストでは、iframe が接続成立後に `get_ui_snapshot` を呼んで確認カードを自力で復元する（pull 型 hydration）。この復元は**上限付きリトライ**（初回 2.5 秒待機 → 2 秒 → 4 秒の計 3 回）で行い、**すべて失敗したら「復元できませんでした。内容はチャット本文で確認できます」と明示する**（「復元中」の案内のまま固まらせない）。制御は `src/mcp-apps-hydration.ts` に一本化してあり、iframe のアンマウント時には実行中の取得も含めて停止する。
3. **フォールバック（どちらの経路も使えないホスト）** — `content` / `structuredContent` / `_meta` のいずれにも `confirmation_token` / `expires_at` を返さない。プレビュー内容だけを返し、「このホストでは取引実行に対応していない」旨を `content[0].text` に明記する。LLM が `create_order` / `cancel_order` / `cancel_orders` を直接呼んでも、MCP ハンドラが `direct_execute_forbidden` で拒否する（加えて token 検証でも拒否される）。

なお `content[0].text` には常に以下を載せる（LLM のハルシネーション防止）:

- 注文／キャンセル対象の主要フィールド（pair / side / type / amount / 価格 / トリガー価格 / `position_side`）
- 上流／事前バリデーションの warning
- ユーザーの最終確認が必要であること

これにより、LLM に `structuredContent` が渡らないクライアントでも、ユーザー確認の必要性と概要を理解した上で対話を継続できる。

#### 旧 `BITBANK_TRUST_HOST_APPROVAL=1` モード（撤去済み・復活しない）

かつて elicitation 非対応だが SEP-1865 iframe を持つホスト向けに、token を **`structuredContent` へ**載せるオプトインを用意していた。`structuredContent` をモデルコンテキストに入れるホスト（VS Code、OpenAI Apps SDK 慣習のホスト全般）では LLM が token を直接読めるため、token 漏洩 = HITL バイパスが成立する。**2026-08-10 以降このモードは無効**（環境変数を設定しても無視され、token は常に strip される）。

**2026-08-13 に再導入した MCP Apps 実行経路（`BITBANK_MCP_APPS_EXECUTE=1`）は別物**である。載せ先が `structuredContent` ではなく `_meta` に限定され、クライアントの MCP Apps UI 宣言（MIME 型込み）も要求する。`isHostApprovalTrusted()` は常に `false` を返すまま据え置きで、新経路の判定には一切関与しない。詳細は ADR-0007。

#### トークンが漏れた場合の被害範囲

`_meta` 経路を有効化した場合でも、既存の束縛はすべて維持される:

| 防御 | 効果 |
|---|---|
| HMAC パラメータ束縛 | プレビュー済みの内容以外は実行できない（金額・数量・ペア・方向を攻撃者が選べない） |
| TTL 60 秒（上限 5 分） | 期限切れは `token_expired` |
| ワンタイム | 2 回目は `token_already_used`（二重発注しない） |
| action 束縛 | `cancel_order` のトークンを `create_order` に流用できない |

したがって最悪ケースは **「ユーザーが直前にプレビューしたその注文 1 件、または `preview_cancel_orders` でプレビューした注文 ID 集合 1 セットが、期限（既定 60 秒、`ORDER_CONFIRM_TTL_MS` で最長 5 分）内に 1 回だけ実行される」** に限定される。

#### 将来の代替案 / 移行計画

- **SEP-2322 (Multi Round-Trip Requests)** — MCP 2026-07-28 仕様で正式導入（final）。**本リポジトリは SDK v2（`@modelcontextprotocol/server` 2.0.0）へ移行し、第一選択の経路として実装済み**（上記「`confirmation_token` の受け渡し」節を参照）。`requestState` は秘匿保証が無いため token を載せず、nonce + 引数 digest を署名して載せ、受信時に HMAC / 期限 / bind（セッションまたは認証 principal + MCP method）+ action / digest / one-time nonce（`withElicitedConfirmation`）で検証して replay / 別文脈再利用を防ぐ。詳細は `docs/adr/0007-hitl-confirmation-token-delivery.md`
- **サーバー側 pending action store + UI origin 認証** — SEP-1865 で UI 起源を安全に識別できる仕様が整った場合の再検討候補。現状の仕様では採用しない
- **`_meta` 経由の UI 専用チャネル** — 2026-08-13 にオプトインで採用済み（上記経路 2）。MCP 基本仕様としては「`_meta` は LLM 非可視」を保証しないため、**既定 off のオプトインとして**扱い、単体の安全境界とはみなさない（TTL / ワンタイム / パラメータ束縛と併用して初めて被害範囲が限定される）
- **elicitation 非対応ホストの明示的サポート縮退** — 「HITL 強制が必要なホストは elicitation か SEP-2322 のどちらかを要求する」とする現行方針

### 検証の責務分担（preview と create）

注文の事前検証は **`preview_order` を主責務** とする設計。`create_order` は HITL 確認 + bitbank 本 API の最終ガードを軸に、preview から create までの間に状態が変化し得る項目のみを軽量に再検証する。

| 検証項目 | `preview_order` | `create_order` |
|---|---|---|
| パラメータ型・必須項目（Zod・注文タイプ別必須項目） | ✓ | ✓（Zod のみ） |
| `/spot/pairs` ペア仕様（最小数量・桁数・停止フラグ） | ✓ | ✓（再検証） |
| トリガー価格 vs 現在価格（stop / stop_limit） | ✓ | ✓（再検証、ticker 1 回） |
| 確認トークン（HMAC + ワンショット + 有効期限） | —（発行） | ✓（検証） |
| bitbank 本 API の最終バリデーション | — | ✓（暗黙） |

- **preview**: 入力バリデーションをまとめて実施。違反があれば `validation_error` で即停止し、確認トークンを発行しない。LLM がトークンを使い回せないよう、ここで弾くのが第一線。
- **create**: 確認トークンの検証（HITL）が主目的。preview から発注までの間隔は確認トークンの期限（既定 60 秒、`ORDER_CONFIRM_TTL_MS` で最長 5 分）以内だが、その間に pair の状態（`stop_order` 等）や市場価格が変化する可能性があるため、`/spot/pairs` 仕様とトリガー価格のみ再検証する。トークンによってパラメータ改ざんは検出済みのため、純粋な入力依存の検証（正/負の数値チェック等）は再実施しない。
- `/spot/pairs` の取得が失敗した場合は preview と同じく warning に留めて発注を継続する（最終ガードは bitbank 本 API 側の同等のエラーで担保される）。
- 違反が検出された場合は `validation_error` で発注を停止する。このとき確認トークンは既にワンショット消費済みのため、ユーザーは preview からやり直す必要がある（再 preview で違反原因が表示される）。

### 監査ログ

- 取引操作は専用カテゴリ `trade_action` でログに記録
- チェーンハッシュ（SHA-256）でログの改ざんを検知可能
- `scripts/verify_log_integrity.ts` でチェーンハッシュの整合性を検証

### エラーハンドリング（クレデンシャル漏洩防止）

- 認証エラー（20001〜20005）は静的メッセージを返し、レスポンスボディをエコーしない
- Private API クライアント（`src/private/client.ts`）は `PrivateApiError` に分類し、bitbank の JSON 本文をそのままユーザー向けメッセージに載せない設計（認証・レート制限・HTTP 401/403 は固定文言）
- 予期しない例外のメッセージは `fail()` / `failFromError()` 経由で `Error.message` 等に依存するが、**現状コードベースでは「200 文字への一律切り詰め」は実装していない**（将来追加する場合は `lib/error.ts` または `failFromError` 側の集約が望ましい）
- HTTP 401/403 でも API キーを露出しない
- ログへのクレデンシャル混入防止テスト済み

## 対応ツール一覧

### 参照系（「参照」権限のみで使える、副作用なし）

| ツール | 説明 |
|---|---|
| `get_my_assets` | 保有資産一覧（JPY 評価額付き） |
| `get_my_trade_history` | 約定履歴（全ペア or 指定ペア） |
| `get_my_orders` | 注文一覧（アクティブ注文） |
| `get_order` | 注文照会（単一） |
| `get_orders_info` | 注文照会（複数） |
| `analyze_my_portfolio` | ポートフォリオ損益分析 |
| `get_my_deposit_withdrawal` | 入出金履歴 |
| `get_margin_status` | 信用取引ステータス（保証金・ロスカット率・新規建て可能額） |
| `get_margin_positions` | 信用建玉一覧（追証・不足金アラート付き） |
| `get_margin_trade_history` | 信用約定履歴（新規建て・決済、実現損益・利息を含む） |

### 取引系（「取引」権限が必要、2ステップ確認必須）

| ステップ 1 (Preview) | ステップ 2 (Execute) | 説明 |
|---|---|---|
| `preview_order` | `create_order` | 注文の発注（現物・信用） |
| `preview_cancel_order` | `cancel_order` | 注文キャンセル（単一） |
| `preview_cancel_orders` | `cancel_orders` | 注文キャンセル（一括、最大30件） |

`preview_cancel_order` は注文詳細を取得できた場合、**終端状態（全量約定 `FULLY_FILLED` / キャンセル済み `CANCELED_*` / 拒否 `REJECTED`）の注文を確認トークン発行前に拒否します。** 押しても bitbank 側で必ず失敗する確認ボタンを出さないためです。判定は拒否リスト方式で、`INACTIVE`（逆指値のトリガー前）と `TRIGGERED`（トリガー発動済み）は正当にキャンセル可能なため通します。注文詳細が取得できなかった場合（ネットワーク不調・3ヶ月超過の照会不可等）はプレビューを通します。

### 対応注文タイプ

`preview_order` / `create_order` で発注できる `type` は以下の 4 種類のみです。

| `type` | 説明 | 必須パラメータ |
|---|---|---|
| `limit` | 指値注文 | `price` |
| `market` | 成行注文 | （なし） |
| `stop` | 逆指値注文（トリガー到達で成行発注） | `trigger_price` |
| `stop_limit` | 逆指値指値注文（トリガー到達で指値発注） | `trigger_price`, `price` |

bitbank 公式 REST API spec の `POST /v1/user/spot/order` は上記に加え `take_profit` / `stop_loss` / `losscut` も `type` として列挙していますが、本 MCP サーバーでは **意図的に未対応** としています。

| 未対応 type | 理由 |
|---|---|
| `take_profit` / `stop_loss` | 公式 docs に動作仕様が記載されていない（発動方向、`amount` 省略時の決済範囲、現物 vs 信用の適用可否がすべて未定義）。`amount` を省略可能な注文タイプであるため建玉の全量決済を引き起こす可能性があり、誤実装による意図しない決済リスクを避けるため除外。bitbank が公式ドキュメントで仕様を明示した時点で対応を再検討します。 |
| `losscut` | システム発動の強制決済タイプ。ユーザーが入力する注文タイプではありません。 |

これらの `type` を指定すると Zod バリデーションエラー（`validation_error`）で拒否されます。発注された既存の `take_profit` / `stop_loss` / `losscut` 注文を **照会**することは `get_order` / `get_my_orders` / `get_orders_info` で可能です（レスポンスの `type` は文字列として受け入れる）。

### 信用取引について

`preview_order` / `create_order` に `position_side`（`long` / `short`）を指定すると信用注文として扱われます。

| 操作 | side | position_side |
|---|---|---|
| ロング新規建て | `buy` | `long` |
| ロング決済 | `sell` | `long` |
| ショート新規建て | `sell` | `short` |
| ショート決済 | `buy` | `short` |

**注意事項**:
- 信用取引には bitbank での申込・審査が必要です（未審査の場合はエラーコード 50058）
- 損失が保証金を超える可能性があります
- 利息・手数料は決済時に徴収されます
- 建玉管理は平均法（加重平均）で行われます

### 手数料の取り扱い（3 カテゴリ）

手数料は **見積り（estimate）** と **実績（actual）** でソースが異なります。混同するとハルシネーションや
誤った発注見積りの原因になるため、以下の taxonomy で厳密に分けています（開発ルール: `.claude/rules/fees.md`）。

| | カテゴリ | 見積り（estimate）のソース | 実績（actual）のソース |
|---|---|---|---|
| **A** | 取引手数料 maker/taker | `GET /v1/spot/pairs` の `taker_fee_rate_quote` / `maker_fee_rate_quote` | `trade_history` の実額（`fee_amount_*` / `fee_occurred_amount_quote`） |
| **B** | 信用 手数料 / 利息 | `/spot/pairs` の `margin_{open,close}_{maker,taker}_fee_rate_quote` | `trade_history` の実額（`fee` / `interest`） |
| **C** | 入出金 / 出金手数料 | API 値パススルー（`withdrawal_fee` 等） | 同左 |

- **見積り（A / B）**は `preview_order` が `/spot/pairs` のレート（`lib/fees.ts` 経由）で算出します。
  - 信用（B）は `position_side` から **新規(open) / 決済(close)** を判定し、対応する `margin_*` レートを使います。
  - 信用レートが API 未提供（`null`）の場合は公称 taker で概算し、「信用手数料率が API 未提供のため概算」と明示します。
  - **利息（interest）は見積りには含めません**（決済時に確定するため）。実績は `get_margin_trade_history` の `interest` を参照してください。
- **実績**は `get_my_trade_history` / `get_margin_trade_history` / `analyze_my_portfolio` が
  約定履歴の実額（手数料・利息を別建て）で計上します。見積りレートでは上書きしません。
- **入出金手数料（C）**は API の返す値をそのまま出力します（A/B の見積りロジックは通しません）。

## 制限事項

- bitbank API のレート制限に従う（429 エラー時は自動リトライ。発注・取消は二重実行を防ぐため再送しない）
- 発注の応答が 5xx・タイムアウト・切断や、bitbank のタイムアウト（10005）・システムエラー（10001 など）で結果が分からないときは、注文が受理されている可能性がある。`create_order` はその旨と、出し直す前に確かめるツール（注文一覧・約定履歴）を案内する
- 注文の最小/最大数量・価格刻みは `/spot/pairs` の仕様に準拠（`preview_order` で事前検証。失敗時の挙動は「ペア仕様の事前バリデーション」節を参照）
- 信用取引のリアルタイム通知（ストリーム）は未対応

## トラブルシューティング

**Q. Private ツールが表示されない**
→ `BITBANK_API_KEY` と `BITBANK_API_SECRET` の両方が設定されているか確認。片方だけでは有効化されません。

**Q. 認証エラーが出る**
→ bitbank 設定画面で以下を確認してください:
- API キーの**有効期限**が切れていないか
- **権限**が用途に足りているか — 参照系ツール（`get_my_assets` 等）には「参照」、取引系ツール（`create_order` 等）には「参照」+「取引」が必要
- **IP 制限**を設定している場合、現在の IP からアクセスできるか

**Q. 確認トークンの有効期限が切れる**
→ デフォルト 60 秒です。`ORDER_CONFIRM_TTL_MS` 環境変数で調整できます（ミリ秒単位）。
