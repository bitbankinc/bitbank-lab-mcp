# Changelog

本プロジェクトの主な変更履歴です。
形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に準拠しています。

---

## [Unreleased]

## [0.9.2] - 2026-12-23

番号は fork（tjackiet/bitbank-lab-mcp）の PR。

### Fixed

- `create_order`：5xx・タイムアウト・切断や、bitbank のタイムアウト（10005）・システムエラーなどで発注の結果が分からないとき、注文が受理されている可能性があることと、出し直す前に注文一覧・約定履歴で確かめることを案内する。`errorType` は変えていない（#502）。
- 確認ダイアログを経た発注・取消が失敗したとき、`Error: ` が 2 回付いていたのを直す（#502）。
- 注文エラー 7 件（60003〜60006 / 70004〜70006）の日本語文が、公式のエラーコード一覧と食い違っていたのを直す。数量・価格の上限と下限、取引停止・買い停止・売り停止が入れ替わっていた。`errorType` は変えていない。`docs/private-api.md` の事前バリデーションの表のエラーコードも公式に合わせる（#503）。
- 番号だけが表示されていた注文エラー 18 件（50075 / 50076 / 50081〜50084 / 60018 / 70010 / 70011 / 70013 / 70017 / 70018 / 70021〜70026）に、公式のエラーコード一覧に沿った日本語文を足す。60016 の文は「トリガー価格が不正です」から「トリガー価格が上限を超えています」に直す。`errorType` は変えていない（#504）。

### Internal

- 監査ログ（`trade_action`）の `confirmed` を、`createOrder()` の呼び出し元から渡せるようにする。既定は `true` で、今の記録は変わらない。確認トークンの検証は省かれない（#502）。

### Security

- `hono` を 4.13.17 から 4.13.27 に（`@modelcontextprotocol/sdk` 経由。AWS Lambda アダプターの `Host` ヘッダーの扱いの脆弱性、low）、`semver` を 7.8.5 から 7.8.6 に（`sharp` 経由。ReDoS の脆弱性、moderate）更新（#505）。

## [0.9.1] - 2026-12-11

番号は fork（tjackiet/bitbank-lab-mcp）の PR。

### Changed

- plugin manifest と marketplace の author / owner を、`package.json` と LICENSE と同じ `Bitbank, Inc.` にそろえる（#499）。
- docs・スキーマの説明文・コードコメント・テストの記述を見直す（表現の一般化、不要な記述の削除、テストデータの合成値化）。ツールの動作と入出力は変えていない（#497 / #499）。

### Security

- `cross-spawn` を 7.0.6 から 7.1.2 に更新（`@modelcontextprotocol/sdk` 経由。Windows でのコマンド注入の critical / high 脆弱性）（#498）。

## [0.9.0] - 2026-11-30

番号は fork（tjackiet/bitbank-lab-mcp）の PR。

### Added

- plugin に Agent Skill を 8 種追加（既存の `investment-onboarding` と合わせて 9 種）。MCP の Prompt 9 本と同じ判断ルールを持ち、メニューから Prompt を選ばなくても、普通の会話（「ETH はどこで止まりそう？」など）で読み込まれる。Prompt は BTC（ETH 版は ETH）固定だが、Skill はユーザーが言った JPY 建てペアで動く（指定がなければ BTC/JPY）。追加したのは `support-resistance-analysis`（サポレジ）/ `chart-pattern-analysis`（パターン）/ `indicator-analysis`（主要指標）/ `order-flow-analysis`（フロー）/ `beginner-price-analysis`（🔰 価格分析。BTC 版と ETH 版を 1 本にまとめた）/ `trending-coins`（🔰 注目コイン）/ `morning-report`（おはようレポート）/ `portfolio-report`（ポートフォリオ）（#491 / #493 / #495 / #496）。
- `portfolio-report`：API キーが無く `analyze_my_portfolio` が見えないときは、口座の情報を取得できない旨と設定方法を伝えて止まる。公開データのツールで代用したり、残高を推測したりしない（#496）。

### Changed

- MCP Prompt 9 本の本文を、同梱 Skill の `SKILL.md`（`<!-- prompt:start -->`〜`<!-- prompt:end -->`）から生成する（`scripts/gen_skill_prompts.ts` で `src/prompts/skill-sections.generated.ts` に埋め込む。`plugins/` は npm に入らないため実行時には読まない）。Prompt の名前・説明・出力の見出しは変えない。本文の書式は「【ツール】」などから Markdown の見出しに変わる（#491 / #493 / #495 / #496）。
- サポレジの Prompt / Skill：板の範囲を「通常 ±5〜6%」と決め打ちせず、`get_orderbook`（raw）の最も遠い買い・売り価格から確かめる。板の範囲はペアと板の厚みで変わり、ETH/JPY では −9.8%〜+22.2% のこともあった。板の数量は base 通貨の単位で書く（#491）。
- パターンの Prompt / Skill：`analyze_candle_patterns` の引数を `type=1day` から `timeframe=1day` に直す。`type` はスキーマに無く無視されていた。既定値も `1day` なので挙動は変わらない（#491）。
- フローの Prompt / Skill：約定 300 件が何時間分になるかはペアの出来高で変わるので、実取得範囲を読んで、見た時間幅を結論に添える（#493）。
- README・docs：Claude Desktop のチャットで plugin を入れる手順を書く。チャットは plugin の MCP サーバーを起動しないのでツールは別に登録すること、設定のサーバー名が plugin と同じ `bitbank-lab-mcp` だと「＋」が出ないことも書く。プロンプト集に対応する Skill を載せ、「自然な質問でもプロンプトが選ばれる」としていた説明を、普通の質問で使われるのは plugin の Skill だと直す。注目コインの使用ツールを `get_tickers_jpy` から `analyze_currency_strength` に直す（#494 ほか）。
- 開発：`tests/skills-contract.test.ts` を足す（生成物と `SKILL.md` のずれ、Skill の命名規則、INDEX と `.claude/skills` のリンク、残すべきルールの文言）。`tests/prompts_contract.test.ts` の `view` の検査を Skill の markdown にも効かせる。`.claude/skills/` のリンク検査は、リンク先のパスを書いた普通のファイルを、git が symlink（mode 120000）として持つときだけたどる（`core.symlinks=false` の checkout 向け）（#491 / #492）。

### Fixed

- おはようレポートの Prompt / Skill：直近 24 時間の close が 1 点だけのとき、スパークラインの x の計算が 0 ÷ 0 になっていた。線を描かず、その 1 点の値を示す。`get_candles` は日をまたぐ取得で片方の日が無くても成功を返すので、UTC の日付が変わった直後（JST 9 時ごろ）に起こりうる（#496）。

## [0.8.2] - 2026-11-26

番号は fork（tjackiet/bitbank-lab-mcp）の PR。

### Added

- `analyze_rsi_snapshot`：RSI 単体のスナップショットを返すツールを追加（全 50 ツール：Public 34 + Private 16）。スナップショット系（BB / 一目 / SMA / EMA / Stochastic）のうち RSI だけが無かった。最新値と前バーの値、ゾーン（売られすぎ 30 以下 / 中立 50 未満 / 中立 50 以上 / 買われすぎ 70 以上）、50 ラインのクロス、直近 14 本のダイバージェンス、直近 30 本のクロス履歴を返す。`period` は 2〜50（既定 14）。既定の 14 は `analyze_indicators` と計算・キャッシュを共有し、それ以外は取得したローソク足から計算する。取得本数が `period + 1` に届かないときは warning を出す（#485）。

### Changed

- 役割が重なりやすいツールの説明文に「使い分け:」を足す。`detect_whale_events` と `get_orderbook`（`mode=statistics`）、`detect_patterns` と `analyze_candle_patterns`、`analyze_currency_strength` と `get_tickers_jpy` の 3 組。あわせて `analyze_currency_strength` の説明が「全JPYペアを複合スコアで判定」となっていたのを、出来高（JPY 換算）上位 `topN` 銘柄だけをスコアの対象にするという実装どおりの説明に直す（#485）。
- `detect_patterns`（`view=debug`）：候補（`data.candidates`）の `status` とブレイクの向き（`breakoutDirection`）を、すべての検出器で候補の最上位に置く。triangles / pennants だけが `details.status` / `details.breakout.direction` に置いていて、構造化データを読むクライアントは検出器ごとに 2 か所を見分ける必要があった。`details` 側は互換のため同じ値で残す。`breakoutDirection` の `null` は「判定したが未ブレイク」。本文の候補行、検出結果、候補の件数は変わらない（issue #414、#487 / #488）。
- 開発：指標系列の定義（移動平均の期間・キー・描画色、単一指標の確定に要る本数・取得バッファ）を `lib/indicator-series.ts` にまとめ、`analyze_indicators`・取得バッファ・チャートの色をここから導出する。指標を 1 本足すのに 8 か所を手で直す必要があった。公開スキーマとの一致はテスト（`tests/indicator-series-parity.test.ts`）で固定する。挙動は変わらない（#484）。

### Fixed

- `analyze_stoch_snapshot`：ダイバージェンスの判定で、価格の傾きは直近 14 本の先頭の足から、%K の傾きは %K が出ている最初の足から取っていた。14 本の中に %K がまだ出ない足（計算に必要な本数に届く前）があると、別々の区間を比べていた。%K が出ている最初と最後の足にそろえて、価格と %K を同じ 2 本で比べる（#486）。

## [0.8.1] - 2026-11-19

番号は fork（tjackiet/bitbank-lab-mcp）の PR。

### Fixed

- 板の取得（`get_orderbook` / `prepare_depth_data` / `render_depth_svg` / `detect_whale_events` が使う内部 `get_depth`）：数値に変換できない・string でない・2 要素の配列でない板レベルを入口で除外し、除外した件数を本文の warning と `meta.droppedRows` に出す。除外で片側が全滅したときは失敗にする。これまで `get_depth` だけが素通しで、本文に `NaN` が出たり、壁ゾーン推定に入った NaN がスキーマ検証で落ちて network エラーに化けたりしていた（#476）。
- `get_transactions`：日付（`date`）が YYYYMMDD でないとき、黙って直近（latest）に切り替えたうえ `meta.source` を `by_date` のまま返していた。入力エラーとして返す。約定時刻が 0 以下の行は欠損と同じく除外して warning に件数を出す（これまで 1970 年ごろの約定が当日の時刻として本文に出ていた）（#476）。
- `get_ticker`：`timestamp` が 0 以下のとき「📸 1970/01/01 09:00 時点」と出ていた。欠損と同じ扱い（時点行なし・`isoTime` は null）にする（#476）。
- 指標計算：入力に NaN があるときの扱いを揃えた。RSI は最初の窓に NaN があると以降すべて NaN のまま戻らず、途中の NaN は「変化なし」として黙って通していたので、EMA・ATR と同じ「リセット後、期間ぶん連続して有効なら再開」にする（StochRSI にも効く）。OBV は出来高の NaN 1 本で以降すべて NaN になっていたので「変化なし」として前の値を引き継ぐ。MACD のシグナル線は NaN の区間を詰めて計算していたので、区間ごとに再シードする。あわせて StochRSI は 32 本で %D が確定するのに 34 本未満を無効にしていたので 32 本に揃える（データ不足の警告も同じ閾値に）。通常の取得経路では NaN の行は届かない（取得側で失敗にする）ため、既存の値は変わらない（#478）。
- `detect_whale_events`：取得側の warning（板レベルの除外・ローソク足の部分取得）を本文の先頭と `meta.warning` に通し、板スナップショットの時点を本文（📸）と `meta.snapshotAt` に出す。60 秒キャッシュに当たったときは `meta.cache` で分かるようにする。これまで warning が消え、古いスナップショットが最新のように見えた（#479）。
- JPY 換算出来高の表示（`get_tickers_jpy` / `analyze_currency_strength`）：1 万円未満が「0万円」と出ていた。円のまま出す（#479）。
- チャートの一目均衡表：雲の色が入れ替わる位置が、スパンの交点ではなく足の境界に寄っていた（交点計算の符号誤り）（#480）。

### Changed

- 開発：Security Audit（npm audit）を 2 段にする。本番依存は従来どおり即失敗、開発依存は期限付きの許容リスト（`scripts/audit_gate.ts`）を通す。修正版が未リリースの picomatch の advisory で全 PR の CI が止まっていた。あわせて開発依存を更新（#477）。
- 開発：テストのカバレッジ閾値を実測に合わせて引き上げ（statements/branches/functions/lines = 80/70/80/80 → 94/84/95/95）。テストの追加（UI の金額表示・チャート描画ヘルパー・異常系ほか約 50 件）、挙動を変えないリファクタリング（schema→tools の依存解消・約定履歴の正規化の共通化）、docs の索引と開発者ガイドの拡充を含む（#480 / #481 / #482）。

## [0.8.0] - 2026-11-17

番号は fork（tjackiet/bitbank-lab-mcp）の issue。

### Changed

- `run_backtest`：確定トレードの手数料を、建てた時点で片道ぶん、決済時に残りの片道ぶん引く。保有中のエクイティが手数料ぶん高く、決済バーで往復 2 回ぶんの段差が出ていたので、`max_drawdown_pct` / `sharpe_ratio` が最大 0.24%（既定の 12 bp）ずれていた。未決済ポジションと同じ扱いになる。確定トレードの損益（`net_return`）と `total_pnl_pct` は変わらない（issue #445）。
- `run_backtest`：Buy & Hold に買いの片道手数料を入れる。起点（ウォームアップ直後の t+1 始値）で引き、最終バーは終値で評価して売りの手数料は引かない（未決済ポジションと同じ扱い）。`buy_hold_pnl_pct` は手数料ぶん下がり、`excess_return_pct` は手数料込みどうしの比較になる。本文の Buy & Hold 行に「buy fee included」と書く（issue #445）。
- `analyze_my_portfolio`：期間別の純入出金で、ステーキング報酬に換算できない分があると報酬の額（`staking_reward_jpy`）を出していなかった。通常の入出庫（`net_flow_jpy`）と同じく、換算できた分の部分合計を出し、換算できない資産名を `staking_reward_unpriced_assets` に併記する（issue #448）。
- `analyze_my_portfolio`：同じ時刻の約定と入出庫は、入庫 → 約定 → 出庫の順で処理する。入庫と同時刻の売りが、原価ゼロの売りとして実現損益を過大に出していた（issue #448）。
- `preview_order`：指値（`post_only` なし）が現在の板を跨ぐとき（買いは best ask 以上、売りは best bid 以下）は、即時約定するので taker の率で手数料を見積る。maker が -0.02% のペアで 0.01 BTC を 1,500 万円で買うと「推定手数料 -30 円（リベート）」と出ていたが、即時約定すれば実際は taker の +180 円だった。`/ticker` を取得できないとき、該当する側の best ask / bid が無いときは従来どおり maker 想定（issue #449）。
- `preview_order`：円建ての推定手数料は円未満を四捨五入した概算であることを備考に書く。約定履歴の手数料は円未満まで計上される（issue #449）。
- `get_orderbook` / `prepare_depth_data` / `detect_whale_events` / `get_depth`（内部）：板の最良売りが最良買い以下（交差）のときは、中値・スプレッド（`get_orderbook` の pressure は中値を基準にした帯域、`detect_whale_events` は中値からの距離）を出さず、「板が交差しています。サーキットブレイク中など連続取引ではない可能性」という warning を本文の先頭と `meta.warning` に出す。ドキュメント（public-api.md の Depth）は、サーキットブレイク中で予想価格があるときは買いと売りの価格が交差しうるとしている。`preview_order`：ticker の `sell <= buy` のとき（Ticker のドキュメント: 連続取引以外では起こりうる）は、指値が板を跨ぐかを判定せず maker 想定で見積もり、その旨を本文に出す（issue #458 項目 5）。
- `get_margin_trade_history` / `analyze_my_portfolio`：約定履歴の取得で、ドキュメントのパラメータ表に無い `type=margin` を送るのをやめる。`get_margin_positions`：`GET /user/margin/positions` は Parameters: None なので、`pair` を API に送るのをやめ、全建玉を取ってから絞る。どちらも従来からクライアント側で絞り直していたので結果は変わらない。API が未知のパラメータを拒否するようになったときに取得が失敗するのを防ぐ（issue #458 項目 3）。
- `get_my_orders`：`count` を既定値（100）でも API に送る。`active_orders` の `count` の既定値はドキュメントに無い（issue #458 項目 2）。
- `get_my_trade_history` / `get_margin_trade_history`：取得が全件でないときの注記を「全件ではなく一部のみ取得されています。API件数上限に達した可能性があります」から、止めた理由ごとの文面に変える。指定した `count` に届いて止めたときは「指定した件数（N件）に達したので取得を止めました。これより古い（`asc` なら新しい）約定もある可能性があります」と書き、続きを取るときに `end`（`asc` なら `since`）に渡す時刻（取得した最後の約定の時刻）と、境界の時刻は含まれるので `count` を増やして `trade_id` で重複を除くことを書く。ページの上限などで打ち切ったときは、これまでの「取得した約定 N件のうち…」の行に同じ前置きと打ち切った理由（ページ数の上限 / 同じ時刻の約定が 1 ページ分を超えて先へ進めない / 約定時刻の無い行がある）を付けて 1 行にまとめる。同じ時刻で先へ進めないときは、渡しても同じ結果が返る続きの時刻を本文にも `meta.scanBoundary` にも出さない。原因が API の上限であるかのように読め、指定した件数に届いただけでも出ていた（issue #458 の確認で見つかった）。
- `get_my_trade_history` / `get_margin_trade_history`：本文に出す明細を 10 件から、新しいほうから 100 件までに増やす。超えた分は件数と、明細を取るときに `end` に渡す時刻（本文に出した中でいちばん古い約定の時刻）を書く。これまでは 10 件を超えた明細が「他 N件」としか出ず、LLM が読めなかった。
- `get_my_deposit_withdrawal`：取得が全件でないときの注記を「全件ではなく一部のみ取得されています。API件数上限に達した可能性があります」から、止まった履歴ごとに理由を書く形に変える。理由は、取得の失敗 / 指定した `count` に達した / ページ数の上限（10 ページ）/ 同じ時刻の履歴が 1 ページ分を超えて先へ進めない / 時刻の無い履歴がある、のいずれか。続きを取れるときは `end` に渡す時刻（取得したいちばん古い時刻）と、境界の時刻を含むので `uuid` で重複を除くことを書く。指定した `count` に達したときは、同じ時刻の行だけを取り直して先へ進まないことがあるので、`count` が上限（100）未満なら増やすよう書く。原因が API の上限であるかのように読め、指定した件数に届いただけでも出ていた。
- `analyze_my_portfolio`：約定履歴を現物用と信用用に 2 回取得していたのを、1 回の取得で `position_side` の有無により振り分けるようにする。約定履歴 API は現物と信用を混ぜて返し、分けるパラメータが無いので、2 回とも同じページを取っていた。約定履歴 API の呼び出しが半分になる（最大 10 回減る）。現物と信用は同じ一覧から振り分けるので、`meta.marginTradesTruncated` は `meta.tradesTruncated` と同じ値になり、取得に失敗したときは現物も欠ける（`meta.marginTradesTruncated` / `meta.marginFetchFailed` の説明をこれに合わせた）。
- `get_my_deposit_withdrawal`：本文に出す明細を、種類（JPY 入金・暗号資産入庫・JPY 出金・暗号資産出庫）ごとに先頭 5 件から新しいほうの 100 件までに増やす。超えた分は件数と、明細を取るときに `end` に渡す時刻（本文に出した中でいちばん古い時刻）を書く。これまでは、取得が全件でないときの続きの案内（取得したいちばん古い時刻）に従うと、本文に出なかった明細を飛ばしていた。
- `get_margin_status`：建玉の金額の見出しを「建玉総評価額 / 保有建玉 / 注文中建玉」から「建玉合計（時価ではない）/ 保有分（建値ベース）/ 新規注文中」に変える。保有分は建玉ごとの `product`（建値ベース）の合計と一致することを実口座で確認しており、時価で評価した額ではないのに「評価額」と書いていた。ドキュメントの呼び方（建玉合計・建玉の保有分・建玉の新規発注中）に合わせた。新規注文中の分の基準は確認できていないので書かない。
- `get_tickers_jpy` / `get_my_assets` / `analyze_my_portfolio`：価格一覧（`tickers_jpy`）の取得先を、環境変数 `TICKERS_JPY_URL` で差し替えられないようにする。起動したフォルダの `.env` にこの変数があると、評価額や損益が別の価格で計算され、本物の数字として表示されていた。使っていたのはテストだけ（`file://` でローカルの JSON を読む、`about:timeout` で応答が返らない状態をまねる）で、テストは fetch のモックに置き換えた。
- 確認トークンのリソース（`bitbank-confirmation://{app}`）：渡さなかったときの理由（`reason`：`unknown_app` / `apps_execute_disabled` / `no_app_ui` / `elicitation` / `no_snapshot` / `no_token`）をログ（`confirmation_resource_read`）に残す。preview 側でもトークンを載せたかをログ（`confirmation_meta`）に残す。どちらも、判定に使った宣言の出どころ（per-request envelope / initialize）、セッション ID のハッシュの先頭 8 桁、接続時のクライアント名、プロセス ID を添える（トークンとセッション ID そのものは残さない）。Claude Desktop でリソースが `delivered: false` を返し、理由が分からなかったため

### Added

- `run_backtest`：期間の終わりに残った未決済のロングを `data.open_position`（建値・建てた時刻・評価に使った最終バーの終値・含み損益）に出す。本文にも `--- Open Position ---` の節を出し、Total P&L が含み損益込みで、Trades / Win Rate / Avg P&L/Trade / Profit Factor は決済済みトレードだけであることを書く。含み損 30% の未決済 1 件だけのとき「Trades: 0、Total P&L: -30.00%」と出て、差の理由が分からなかった（issue #444）。
- `analyze_my_portfolio`：期間の入出金サマリー（`yearly_dw_summary` / `monthly_dw_summary`）に、ステーキング報酬の `staking_reward_count` / `staking_reward_estimated_jpy` / `staking_reward_valuation` を追加。期間サマリーだけを読むと報酬を元本の入庫として数えていた（issue #448）。
- `analyze_my_portfolio`：期初の保有を巻き戻して残高が負になった資産を `*_performance.negative_start_assets` に出し、本文にも注記する。履歴の欠落の証拠なのに、黙って 0 にして期初評価額から外していた（issue #448）。
- `analyze_my_portfolio`：ステーキング報酬の受取時の評価額は実現損益・評価損益に含めず `staking_reward_*` に別建てで出していること（所得として数えるときは足して読む）と、取得原価・実現損益は移動平均法で、総平均法（届出が無い場合の既定）で申告するとこの値と一致しないことを、本文とスキーマに注記する（issue #448）。

### Fixed

- 確認カード（注文と取消）：一部のホストで「注文を確定する」などのボタンが出なくなっていた。カードはトークン無しで内容を受け取ったら `get_ui_snapshot` を呼び、その結果の `_meta` からトークンを取り直す。その `_meta` も届かないホスト向けに、一覧に出さないリソース `bitbank-confirmation://{app}` を足し、本文でトークンを渡す（モデルが MCP リソースを自分で読めないことを前提にする。ADR-0007 判断事項 C）。どの経路も、トークンを渡す条件（`BITBANK_MCP_APPS_EXECUTE=1`、MCP Apps UI の宣言、elicitation 非対応、同じセッション、期限内）は変わらない。
- 確認カード（注文と取消）：同じ件のもう 1 つの原因。チャットのツール実行（preview）とカードの要求（控えの取得・確認トークンのリソース・ボタンの発注）が別々のサーバープロセスに届くと、preview の控え・署名鍵に混ぜる乱数・使用済みトークンの記録がプロセスの中にしか無いので、カード側のプロセスはトークンを渡せず、渡せても発注の検証に通らなかった。オプトイン（`BITBANK_MCP_APPS_EXECUTE=1`）時だけ、この 3 つを `~/.bitbank-lab-mcp/confirm`（本人だけが読み書きできるフォルダ）で共有する。使用済みの印は排他作成で置き、同じトークンは 2 つのプロセスでも 1 回しか通らない。トークンが通る範囲は「同じ OS ユーザーで、このフォルダを使うプロセス」に広がる。Windows では共有しないので、preview とカードの要求が別々のプロセスに届くホストではボタンが出ない（ADR-0007 判断事項 D）。
- 確認カード（注文と取消）：共有フォルダに置いたトークンは、カードが受け取ったと知らせたら消す（カードは受け取ったトークンを添えて `get_ui_snapshot` を呼ぶ）。30 秒ごとの掃除で、TTL（5 分）を過ぎた控えも消す。本人の権限でファイルを読める AI エージェントがトークンを読んで使える時間を、カードが知らせるまで（数秒）に縮める。知らせが無ければ、トークンは期限（既定 60 秒）まで使える（ADR-0007 判断事項 D）。
- `preview_order` / `preview_cancel_order` / `preview_cancel_orders`：確認カードの案内の最後に「カードが表示されない場合は、もう一度プレビューを頼むと表示されます。」を添える。
- 確認カード（注文）：発注完了の表示で、注文 ID が 2 回出ていた。`create_order` の完了メッセージに入っているので、入っていないとき（既定の文言のとき）だけカードが足す。
- MCP Apps の実行経路（`BITBANK_MCP_APPS_EXECUTE=1`）と elicitation の判定が、2026-07-28 版のクライアントが送るリクエストごとの capability（per-request envelope）を読めていなかった。SDK は envelope を `_meta` のキー名（`io.modelcontextprotocol/clientCapabilities`）のまま渡すのに、`clientCapabilities` という名前で読んでいたため、そのクライアントでは確認カード（MCP Apps UI）も elicitation も常に「非対応」と判定されていた。2025 系のクライアント（`initialize` で宣言する。現行の Claude Desktop）は影響を受けない。
- `run_backtest`：戦略が持たない `params` のキー（例: `sma_cross` の `short_period`）が検証を通り、既定値で実行されていた。未知のキーはエラーにする。期間系のパラメータ（`short` / `long` / `period` / `fast` / `slow` / `signal` / `sma_filter_period` / `rsi_filter_period`）に小数を渡すと、指標が全 NaN になって「0 トレード」を返すか、内部の例外がエラーとして返っていた。整数だけを通す（issue #443）。
- `run_backtest`：`rsi` と `macd_cross` のウォームアップが「指標が NaN でなくなる本数」ぎりぎりで、Wilder 平滑・EMA の初期値の影響が評価区間の先頭に残っていた。同じ評価区間でも、取得開始位置（`period` の長さなど）で売買と損益が変わっていた。初期値の重みが 0.1% を切るまでをウォームアップに含める（既定パラメータで rsi は 20 → 109 本、macd_cross は 35 → 156 本）。sma_cross / macd_cross の RSI フィルタ（`rsi_filter_period`）も同じ。取得本数の上限や履歴の長さに届かず、評価区間が `period` の本数より短くなったときは warning を出す（issue #442）。
- `run_backtest`：Profit Factor が null のとき、トレード 0 件でも本文に `N/A (no losses)` と出て、全勝と区別できなかった。0 件は `N/A (no trades)` と出す。値は従来どおり null（issue #445）。
- `run_backtest`：`start_date` / `end_date` を指定しても、本文の `Period:` 行と `data.input.period` に `period` の既定値 `3M` が出ていた。指定した日付範囲（`2024-01-01 ~ 2024-03-31` の形）を出す（issue #445）。
- `run_backtest`：`/spot/pairs` にペアはあるが `taker_fee_rate_quote` が無いとき、公称の 12 bp に落ちても手数料の出所を `dynamic` と表示していた。`fallback` にして、理由を warning に出す。`fallback` の文言を「pairs 取得失敗」固定から「/spot/pairs から taker レートを取得できず」に直した（取得失敗・ペア未発見・率の欠落の理由は warning 側に出る）（issue #445）。
- `run_backtest`：出力スキーマの説明を実装に合わせた。`sharpe_ratio` は日次リターン × √365 ではなく、バーごとのリターンを時間足に合わせて年率化している。`evaluation_start` はシグナルを出す最初のバーで、最初の約定と Buy & Hold の起点はその次のバーの始値（issue #445）。
- `analyze_my_portfolio`：期間成績（`yearly` / `monthly` / `daily`）と資産推移シリーズの期初の保有の巻き戻しに、信用取引が入っていなかった。信用の決済損益・利息・手数料は JPY 残高に反映されるので、期間中の信用の実現益が期初評価額に乗ったまま増減から消えていた（月初の JPY 100 万円・今月の実現益 +10 万円で「増減 0」）。決済行の `profit_loss`（手数料控除後）から `interest` を引いた額を JPY から巻き戻す（口座損益の合計と同じ扱い。利息が `profit_loss` に含まれるかは未確認）。信用建玉の含み損益は期初・現在の評価額のどちらにも含めない。信用の約定履歴を取得しきれなかったとき（`marginTradesTruncated` / `marginFetchFailed`）は `change_pct_unavailable_reason=margin_trades_incomplete` を付けて率を出さない（issue #446）。
- `analyze_my_portfolio`：口座損益の合計（`account_pnl.total`、`yearly_account_pnl` / `monthly_account_pnl` の `total`）で、信用の手数料を二重に引いていた。API の `profit_loss` は手数料控除後の値だった（実口座の BTC/JPY 信用決済で、`profit_loss` が値動きだけの損益から発生手数料を引いた額と一致した）。`total` から `margin_fee_cost` を引かない。`margin_fee_cost` は内訳として残し、本文の Account PnL 行は「Margin: …（手数料控除後。発生手数料 … は控除済み）」と出す。`margin_realized_pnl` の説明の「グロス: 利息・手数料控除前」も直した。利息が `profit_loss` に含まれるかは未確認なので、利息の扱いは変えない（issue #450）。
- `get_margin_trade_history` / `get_my_trade_history`：約定履歴 API は現物と信用の約定を混ぜて返すのに、`count` 件だけ取得して絞り、絞った後の件数が `count` に届かなくても続きを取りに行かなかった。直近 20 件がすべて現物だと、それより古い信用約定があっても「信用約定履歴: 0件」と出ていた（`get_my_trade_history` は逆向き）。絞った後の件数が `count` に届くまで、2 ページ目以降は 1,000 件ずつ取り直す（上限 10 ページ）。上限で打ち切ったときは、取得した件数と反対側の約定の件数（「取得した約定 N 件はすべて現物で、信用約定はありませんでした」）と、続きを取るときに `end`（desc）/ `since`（asc）に渡す時刻（最後に調べた約定の時刻。`meta.scanBoundary` にも出す）を本文に書く。2 ページ目以降の API エラーは途中までの結果を返さず fail にする。`count` と `order` は既定値でも API に送る（issue #455）。
- `get_margin_positions` / `analyze_my_portfolio`：建玉ごとの `product` を「評価額」と表示していた。API の `product` は建玉の quote 量（`average_price` × `open_amount`）で、建値ベースの金額であり現在の時価ではない。LLM が時価として説明し、建値と比べると含み損益が常に 0 になる。ラベルを「建玉金額（建値ベース）」に変え、`get_margin_positions` の本文に建玉ごとの未実現手数料（`unrealized_fee_amount`）・未実現利息（`unrealized_interest_amount`）と、含み損益は `get_margin_status`（口座全体）を見るよう案内する行を出す。建玉ごとの時価は API に無い（issue #456）。
- `get_margin_trade_history`：約定ごとの手数料と利息が LLM の読む本文に出ず、損益は円の整数に丸めていた（-12.8929 円が「-13円」）。決済行に手数料控除後の損益（丸めない）・発生手数料（`fee_occurred_amount_quote`、新規側と決済側の合計）・利息（`interest`）を、新規行に手数料（`fee_amount_quote`）を出し、損益が手数料控除後であることを注記する。`get_my_trade_history`（現物）も手数料を本文に出していなかったので、約定行に手数料を出す（JPY 以外の建てのペアは、その通貨で出す）（issue #452）。
- `preview_order` / `create_order`：`amount` / `price` / `trigger_price` に指数表記（`1e-3`）・16 進（`0x1`）・前後の空白を含む文字列が通り、確認カードと bitbank に生の文字列のまま渡っていた（`1e-3` は小数 0 桁と数えて桁数の検証もすり抜けていた）。通常の 10 進表記だけを通す（issue #449）。
- `analyze_my_portfolio`：コメントの「現物の手数料は買いが base で発生する」が実態と違っていた。現物の手数料は売買とも quote（JPY）で引かれる（実約定で確認）。計算は base / quote の両方に対応していたので結果は変わらない。`.claude/rules/fees.md` にもこの前提を書いた（issue #449）。
- `analyze_my_portfolio`：全期間の入出金サマリーで、入出庫日の価格でも現在価格でも換算できない暗号資産の入出庫を、純投入額から黙って落としていた（JPY 入金 10 万円と換算できない入庫 1 件、評価額 30 万円で `account_return_pct` +200%）。資産名を `deposit_withdrawal_summary.unpriced_flow_assets` に出し、その場合は `account_return_pct` / `account_return_jpy` を出さない。ステーキング報酬は換算できなくても純投入額はずれないので数えない（issue #448）。
- `analyze_my_portfolio`：現物の約定履歴の取得が打ち切られると（件数上限・途中の API エラー）、欠けるのは直近の約定なのに、期間成績（`yearly` / `monthly` / `daily`）は欠けた約定を巻き戻さないまま確定値を出していた。期間中の売買が無かったことになり、`start_value_jpy` / `change_jpy` / `change_pct` がずれる（期間中に 800 万円で 1 BTC を買った月が「+0 円 / 0%」になる）。打ち切り時は `change_pct_unavailable_reason=trades_truncated` を付けて率を出さず、増減額も成績として読まないよう本文とスキーマに書く。どの期間も現在で終わるので、取得済みの最後の約定が期間開始より前でも同じ扱いにする。資産推移シリーズにも同じ申告を出す（issue #447）。
- `get_orders_info`：返ってこなかった注文を「3ヶ月以上前の注文のため取得できませんでした」と断定していた。ドキュメントが返らないと書いているのは 3ヶ月以上前に約定・キャンセルされた注文だけで、存在しない ID でも同じ形になりうる。返ってこなかった注文 ID を挙げ、3ヶ月以上前の注文は API がエラーにせず結果から除くこと、それ以外なら ID とペアを確認することを書く。同じ ID を重ねて指定したときに、欠けたと数えていたのも直した（issue #458）。
- `analyze_my_portfolio` / `get_my_deposit_withdrawal`：入出金履歴のページ送りが、API は古い順に返すという前提で、ページの最後の行の時刻を次の `since` にして進んでいた。実口座では、API は期間の中で新しい順に `count` 件を返していた（`since` に古い日付を渡しても、返るのはいちばん新しい分）。そのため 2 ページ目も同じ新しい分が返り、入金または出金が 100 件を超える口座では、履歴が常に不完全（`dw_history_incomplete`）になって期間成績を未計測にしていた。`since` を下限に残し、各ページのいちばん古い時刻を次の `end` にしてさかのぼる（`end` は境界の時刻を含むので 1ms 引かず、同じ時刻の行は取り直して `uuid` で重複を除く）（issue #458 項目 1）。

### Internal

- テストの約定履歴のフィクスチャを実 API の形に直した。現物の買いの手数料を base 建て（`fee_amount_base` に値、`fee_amount_quote` は 0）にしていたが、実口座では現物の手数料は売買とも quote（JPY）建てだった。テストがコードのコメントに合わせたデータで通り、実 API との食い違いを検知できなかった。共有フィクスチャ（`tests/fixtures/private-api.ts`）と各テストの約定の生成関数を、`fee_amount_base: '0'`・`fee_amount_quote` / `fee_occurred_amount_quote` に約定代金の 0.12%（taker）の形にし、残高のフィクスチャと期待値を合わせた。信用の新規約定の `fee_amount_base` も 0 にした（信用の手数料は決済時に円でまとめて計上される）。base 建ての手数料を扱う分岐のテストは、実 API では現状起きない防御的な分岐の確認であることを明記して残した。計算コードは変えていない（issue #457）。

## [0.7.0] - 2026-11-10

番号は fork（tjackiet/bitbank-lab-mcp）の issue。互換性を壊す変更は「Schema (breaking)」にまとめている（`detect_patterns` の `scoreComponents`、`analyze_bb_snapshot` の `zScore` の単位・`bandwidth_state` の基準・extended の項目、`get_tickers_jpy` の `view` など）。

### Changed

- `analyze_my_portfolio`：ステーキング報酬（入金履歴の `category` が `STAKING` の入庫）を、元本の入金ではなく成果として扱う。`*_performance.net_flow_jpy`、資産推移の `flow_jpy`、`deposit_withdrawal_summary.net_jpy_invested` から外す。そのためステーキング報酬のある口座では、`adjusted_change_jpy` と `account_return_*` が報酬の分だけ大きくなる。数量の復元と取得原価（入庫日の価格）は変わらない。`category` を返さない入庫は従来どおり元本として扱う（issue #177）。
- `analyze_my_portfolio`：本文の入出金調整後の率に「期初評価額比」と添えた（issue #111）。
- `detect_patterns`：H&S（三尊）にも、逆 H&S と同じ肩の深さの判定を入れた。左右の肩がそれぞれ、隣の谷から頭の深さの 20% 以上離れていない候補は `shoulder_depth_insufficient` で落とす。肩がネックラインのすぐ上にしか無い V 字の途中を三尊と読まないため。手元の実データ（1hour）では、落ちた 97 件のうち 96 件がブレイク前の `near_completion`、1 件が `invalid` で、ネックラインを抜けた `completed` の H&S は落ちなかった（issue #412）。
- `detect_patterns`：整合度 `confidence` の計算を見直した（issue #422）。種別ごとの補正（H&S ×1.1、triple ×1.05、triangle・flag・pennant ×0.95）と、relaxed で拾った候補の割引（double ×0.85、triple・H&S ×0.95）をやめた。反転パターン（double / triple / H&S）は、構成点の水準の揃い方 `levelMargin` を strict の許容幅を物差しにして測り（relaxed で拾った候補は、緩めた分だけ低くなる）、測れた軸の単純平均を整合度にする。期間の軸は、完成済みのパターンに期間のゲートが無く物差しが決まらないので外した。そのため triangle・flag・pennant は 1/0.95 倍ほど上がり、H&S は下がり、double は水準の差が許容幅に近いほど下がる。wedge は変わらない。完成済み triple の整合度の下限 0.6（`confidence_below_min`）も外した。手元の実データでは、外しても出力は 1 件も変わらなかった。丸めで同点だった隣接窓の triangle が 0.01 差になり、重複統合で残る候補が替わることがある。
- `detect_patterns`：triangle・flag・pennant の整合度も、測れた軸の単純平均にした（issue #422）。軸の重み（triangle は 0.25 / 0.25 / 0.3 / 0.2、flag・pennant は 0.3 / 0.25 / 0.2 / 0.25）をやめ、各軸の物差しを検出のゲートから取る。トレンドラインの当てはまりは R² のゲートからの余裕、収束はゲートの収束比、点数はゲートの点数、ポールはゲートの ATR 倍率を基準にする。上昇・下降三角の対称性に置いていた固定値 0.5 は、水平側のラインの平らさに置き換えた。2 点しかない線の R²（常に 1）は当てはまりに数えない。手元の実データでは、triangle が平均 0.85〜0.91 → 0.69〜0.70、flag が 0.94 → 0.71、pennant が 0.89 → 0.63 に下がる。double より下に並ぶことが増え、重複統合で残る窓も替わる。
- `detect_patterns`：wedge の整合度も、測れた軸の単純平均にした（issue #422）。6 軸の重み（0.25 / 0.25 / 0.35 / 0.07 / 0.05 / 0.03）、収束の点数の中の手置きの係数（頂点 0.35・加速 0.25 など）、期間の軸、ライン内に収まる足の割合（ゲートの無い高安版）をやめた。軸は、収束・タッチ数・タッチの交互さ・終値の包含率の 4 本で、どれも strict の基準（収束比 0.7、6 点、交互率 0.25、包含率 0.85）を物差しにする。検出のゲート（収束比 0.8 未満、5 点）はこれより緩いので、緩いゲートで拾った分だけ低くなる。上限 0.9 は外した。点数での足切り（0.5）も外した。手元の実データでは、この足切りで落ちた候補は 0 件だった。手元の実データでは、wedge が平均 0.70〜0.72 → 0.42〜0.45 に下がる。出力に残った wedge の 44% は収束比が strict のゲート（0.7）を超えていて、収束の軸が 0 になる。
- `detect_patterns`：形成中の H&S と triple の整合度も、完成済みと同じ軸の単純平均にした（issue #422）。まだブレイクしていないので `breakoutQuality` は出ない。H&S は「0.6 × 肩の近さ + 0.4 × 進み具合」（進み具合は肩の近さと同じ値なので、実際は肩の近さそのもの）に、暫定の右肩なら × 0.9 を掛けていた。triple は「(1 − 確定 2 点の差 ÷ 許容幅の 1.2 倍) × 0.8」に上限 0.59 を掛けていた。どちらも外した。構成点が暫定であることは、整合度ではなく `status: 'forming'` で示す。整合度の下限 0.5（H&S の `confidence_below_min_forming`、triple の `forming_confidence_below_min`）も外した。triple の下限は、実際には「確定 2 点の差が許容幅の 45% 以内」という明示されないゲートとして効いていた。手元の実データでは、H&S の下限を外しても出力は変わらず、triple は 600 回のうち 30 回で形成中の候補が増えた（増えた候補の整合度は多くが 0.2〜0.5）。整合度は、形成中の H&S が平均 0.56〜0.60 → 0.23〜0.24（右肩が strict の肩の許容幅を超え、`levelMargin` が 0 になる）、形成中の triple が 0.50〜0.59 → 0.18〜0.89 に変わる。
- `detect_patterns`：本文の整合度の帯（0.8 以上 = 理想的 / 0.7〜0.8 = 標準的 / 0.6〜0.7 = やや不明瞭 / 0.6 未満 = 形状不十分）と、0.6 未満・0.3 未満で付けていた「⚠️ 信頼度: 低い / 非常に低い」のラベルをやめた（issue #422）。帯の境目は旧い計算に合わせた手置きの値で、過去の実績で較正するまで決められないため。代わりに、各パターンに「整合度の内訳」行（軸ごとの点数。`view=detailed` は上位 5 件、`view=full` は全件）を出し、0 点の軸（strict の基準ちょうどか、届かない）があるときだけ「⚠️ 余裕が無い軸」として名前を挙げる。プロンプト「中級：BTCのパターン分析をして」の重要度も、整合度の点数ではなくこの警告の有無で分ける。
- `detect_patterns`：整合度を過去の実績と突き合わせた結果を、本文の説明と `docs/tools.md` に書いた（issue #422 Phase B）。7 ペアの日足・4 時間足（2017〜2026 年）の完成済みパターン 3.8 万件（検出した足から 60 本以内の到達）では、整合度が高いほど目標に届きやすいという関係は無く（全種別をまとめた AUC 0.50。flag・pennant・wedge はむしろ逆向き、反転系は件数不足で未検証）、種別ごとに較正しても予測は良くならなかった。到達を左右したのは目標までの距離だった。整合度は確率に置き換えず、形の良さの比較値のまま扱う。
- `detect_patterns`：wedge の回帰経路（完成済みの走査）を削除した（issue #429）。実データ（7 ペアの日足・4 時間足）でブレイクした wedge 11,039 件のうち 2 件しか出ていなかった。上下のラインをピボットの終値に最小二乗で引くため、包含率の判定（終値の 85% 以上がライン内）に構造上ほぼ通らなかった（実測の最大 0.83）。wedge はすべて形成中の経路から出る。これに伴い、wedge の構造図（`structureDiagram`）は出なくなり、debug の棄却理由から回帰経路のもの（`r2_below_threshold` / `type_classification_failed` / `containment_violated` など）が消える。`limit` の実効下限の表から「完成済み wedge」の列を外した。形成中の経路の検出と、整合度の物差し（strict の基準）は変えていない。

### Added

- `get_my_deposit_withdrawal`：入金種別 `category` を出力に追加。本文の明細には `NORMAL` 以外の種別を出す（issue #177）。
- `analyze_my_portfolio`：期間ごとのステーキング報酬の円換算額 `staking_reward_jpy`（換算できない報酬があるときは `staking_reward_unpriced_assets`）と、`deposit_withdrawal_summary` の `staking_reward_count` / `staking_reward_estimated_jpy` / `staking_reward_valuation` を追加（issue #177）。
- `get_margin_positions`：建玉の `locked_amount`（決済注文に充てている数量）を出力に追加し、正のときは本文にも出す（issue #177）。

### Fixed

- Codex の plugin で、同梱の Skill（`investment-onboarding`）が読み込まれていなかった。Codex は manifest に `skills` が無いと plugin 直下の `skills/` だけを探すが、0.5.2 で plugin 本体を `plugins/bitbank-lab-mcp/` に移していた。Codex と Cursor の manifest に `skills` を足した（issue #408）。
- `get_margin_positions`：追証などの通知の種別を、API の値（`margin_call` / `debt` / `settled`）のまま出していた。日本語の種別を添える。完了した精算の `settled` には `⚠` を付けず、常に空の金額・期日の代わりに発生日時を出す（issue #177）。
- `get_margin_status` / `get_margin_positions` / `get_margin_trade_history` と `analyze_my_portfolio` の建玉の行で、金額が「¥100,000 円」のように通貨記号を重ねて出ていた。金額は `formatYenAmount` で「100,000円」の形に揃えた（マイナスの損益も「-5,000円」になる。円未満は四捨五入）。
- `analyze_indicators` / `analyze_market_signal` / `analyze_ichimoku_snapshot` / `get_candles`：週足・月足・時間足でも「5日前」「26日後の雲」「直近7日間の平均 … /日」のように日で数えていた。日足は「日」、週足は「週」、月足は「か月」、それ以外の足は「本」で数える。移動平均線は「25日線」ではなく「SMA25」と書く。前の足との比較は、時間足・分足では「前足比」にした（4 時間足でも「前時間比」と出ていた）。`get_candles` の「今日」は「最新」に、一目均衡表の「今日の雲」は「現在の雲」にした。`get_candles` で本数が 90 本に満たないとき「90日前」と書いていた最古の足には、実際の本数を付ける。`volumeStats.judgment` の「前週比較不可（前7日間の出来高ゼロ）」は「比較不可（その前7日の出来高ゼロ）」（単位は足の種類による）に変わる（issue #431）。
- RSI の判定の区切りが、ツールや欄ごとに違っていた。`analyze_indicators` は同じ出力の中で、RSI 37 を総合判定では「中立圏」、モメンタム欄では「弱め（反発余地）」と書いていた。`analyze_market_signal` は 30・70 ちょうどを中立圏にしていた。どちらも、30 以下 = 売られすぎ圏、50 未満 = 中立圏（50未満）、50 以上 = 中立圏（50以上）、70 以上 = 買われすぎ圏 に揃えた。「反発の可能性」「反落の可能性」「反発余地」のような先の値動きを示す言葉は外した。ストキャスティクスは、`analyze_stoch_snapshot` が 80 以上・20 以下で判定しながら「(>80)」「(<20)」と出していたので「買われすぎ圏（80以上）」「売られすぎ圏（20以下）」に直し、`analyze_indicators` にだけあった 10 以下・90 以上の「強い」段を外した（issue #431）。
- `analyze_indicators`：ボリンジャーバンドの見出しは「±2σ」なのに、±1σ で「売られすぎ / 買われすぎ」と判定していた。±2σ（上下のバンド）に届いたら売られすぎ圏 / 買われすぎ圏、±1σ〜±2σ は中心より上 / 下、±1σ 以内は中心付近と出す。BB 幅の状態の区切り（8% 未満スクイーズ / 20% 超エクスパンション）が `analyze_bb_snapshot`（8 / 18 / 30%）と違っていたので、同じ判定（下の Schema (breaking) の `analyze_bb_snapshot` の項）を使い、本文も「標準（直近120本の幅の中で下から70%）」のように出す（issue #431 / #437）。
- `analyze_market_signal`：RSI のタグ `oversold_bias` / `overbought_risk` を 35 未満 / 65 超で付けていた。本文の判定と同じ 30 以下 / 70 以上で付ける（issue #431）。
- `analyze_sma_snapshot` / `analyze_mtf_sma`：`periods` に 5 / 20 / 25 / 50 / 75 / 200 以外の周期（例：6・12）を指定すると、足が足りていても値が `null`（n/a）になっていた。`analyze_indicators` が計算する SMA がこの 6 つだけで、それ以外は黙って捨てていた。どの周期も取得した足から計算する。足が周期より少ない周期は、従来どおり `null` にしたうえで `meta.warnings` に「SMA_N: データ不足」と出す（issue #431）。
- `analyze_ema_snapshot`：独自の周期（12 / 26 / 50 / 200 以外）で足が周期より少ないとき、値が `null` になるだけで警告が出なかった。`meta.warnings` に「EMA_N: データ不足」と出す（`analyze_sma_snapshot` と同じ。issue #440）。
- `get_candles`：年単位で取る足（4hour〜1month）で、`limit` に合わせて上流に足の無い 2010 年以前の暦年まで並列に取りに行っていた（月足で `limit` 420 なら 19 年分の空振り）。上流で最も古い足（btc_jpy の 2011 年）より前は取得しない。切り詰めたときは `meta.warning` に「UTC 暦年 2010 以前は bitbank に足が無いため取得していません」と 1 行で出す（これまでは空の年を全部並べていた。issue #439）。
- `analyze_bb_snapshot`：extended モードは説明で「±1σ/±2σ/±3σ の詳細分析」としていたのに、±1σ・±3σ のバンドと幅、`extreme_events`、`interpretation` が常に `null` で、本文も 1 行の要約とフッターだけだった。±1σ・±3σ のバンドと幅（`analyze_indicators` が計算済みの値）、直近 30 本の終値が ±2σ・±3σ に届いた本数、幅の順位（`squeeze_percentile`）、幅の状態（`volatility_state`）を出し、本文にもバンド・位置・幅・本数・タグを出す（issue #438）。

### Schema (breaking)

- `get_tickers_jpy`：`view`（`ranked` / `items`）を `includeRanked`（真偽値、既定 `true`）に置き換えた。`view=items` と同じ出力は `includeRanked=false` で得られる。`view` は受け付けなくなり、渡しても無視されて既定の `includeRanked=true` になる（issue #415）。
- 移行期間を置いていた旧い `view` の値を削除した。渡すと入力エラーになる。`get_candles` の `items`（→ `view=full` + `format=json`）、`get_transactions` の `summary`（→ `view=full`）と `items`（→ `view=full` + `format=json`）、`get_flow_metrics` の `compact`（→ `view=full` + `nonZeroOnly=true`）と `buckets`（→ `view=detailed`）。削除予定は 0.4.0 だったが、期日を過ぎても残っていた。
- `analyze_my_portfolio`：出力から別名フィールドを削除した。`account_pnl` / `yearly_account_pnl` / `monthly_account_pnl` の `margin_interest` / `margin_fee`（→ `margin_interest_cost` / `margin_fee_cost`）と、`yearly_realized_pnl` / `monthly_realized_pnl` の `priced_deposit_count` / `unpriced_deposit_count`（→ `priced_deposit_count_all_time` / `unpriced_deposit_count_all_time`）。`holdings[]` の `priced_deposit_count` / `unpriced_deposit_count` は別名ではないので残している。
- `detect_patterns`：`scoreComponents` から `symmetry` と `duration` を削除した。double と H&S の水準の揃い方は、triple と同じ `levelMargin`（`1 − 平均 relDev ÷ strict の許容幅`）で出す。`symmetry`（`1 − relDev`）とは物差しが違い、値は小さくなる（issue #422）。
- `analyze_bb_snapshot`：`zScore`（`data.bb.zScore`、本文と時系列の z）を σ 単位にした。これまではバンドの半幅（= 2σ）を 1 とする単位で、同じ価格でも `analyze_indicators` の σ の半分の値になっていた（+2σ のバンド上で 1.0 → 2.0）。`interpretation.position` の区切りも σ にした。`at_upper` / `at_lower` は ±1.8（約 ±3.6σ。ほぼ出なかった）から ±2σ（バンドに届いたら）に、`near_middle` は ±0.3（約 ±0.6σ）から ±1σ 以内にした。extended の `position_analysis.current_zone` は値を σ と見なして区切っていたので、`within_1σ` が実際には ±2σ 以内を指していた。タグ `above_upper_band_risk` / `below_lower_band_risk`（バンドの外）は意味を変えず、σ 単位の ±2 で付ける。`bandwidth_state` は、幅が取れないときに `squeeze` になっていたので `null` にした（issue #431）。
- `analyze_bb_snapshot`：`interpretation.bandwidth_state`（`squeeze` / `normal` / `expanding` / `wide`）を、幅の固定の区切り（8 / 18 / 30%）ではなく、直近 120 本の幅の中での順位で決める。下から 20% 未満 = `squeeze`、80% 未満 = `normal`、95% 未満 = `expanding`、それ以上 = `wide`（同じ値は半分ずつ数えるので、幅がずっと一定なら 50% で `normal`）。BB の幅は足の長さで水準が大きく違い（4 時間足は数 %、週足は数十 %）、固定の区切りでは 4 時間足が常にスクイーズ寄り、週足が常に「大きく拡大」寄りになっていた。`context.bandWidthPct_percentile` も同じ 120 本の順位にした（これまでは直近 30 本）。幅の圧縮 / 拡大のシグナルも状態から出す（issue #437）。
- `analyze_bb_snapshot`（extended）：常に `null` だった `extreme_events.band_walk_detected` と、`interpretation.extreme_risk` / `mean_reversion_potential` を削除した。どれも判定の基準が無く、値を入れていなかった（issue #438）。

### Schema

- `DepositItemSchema` に `category`、`MarginPositionSchema` に `locked_amount`（いずれも optional）を追加。
- `*_performance` に `staking_reward_jpy` / `staking_reward_unpriced_assets`、`DepositWithdrawalSummarySchema` に `staking_reward_count` / `staking_reward_estimated_jpy` / `staking_reward_valuation`（いずれも optional）を追加。
- `adjusted_change_pct` の description に、分母が期初評価額でフロー加重の収益率ではないことを明記した（issue #111）。
- `detect_patterns`：`confidence` に description を付けた（確率ではないこと、過去の実績では整合度が高いほど目標に届きやすいという関係は無かったこと。issue #422）。
- `detect_patterns`：triangle・flag・pennant にも `scoreComponents` を出す。`lineFit` / `convergence` / `touches` / `slopeSymmetry` / `flatness` / `pole` / `parallelism` を追加（いずれも optional。issue #422）。
- `detect_patterns`：wedge にも `scoreComponents` を出す。`alternation` / `containment` を追加し、`convergence` / `touches` を wedge でも使う（いずれも optional。issue #422）。
- `detect_patterns`：形成中の H&S と triple にも `scoreComponents` を出す（既存の軸。issue #422）。
- `analyze_bb_snapshot`：`zScore` に description を付けた（σ 単位で、±2 が上下のバンド。issue #431）。
- `analyze_sma_snapshot` / `analyze_mtf_sma`：`periods` を 1〜365 の整数に限った。0 や負の値はこれまで値が `null` になるだけで、`limit` の上限（365）を超える周期は取得本数が `get_candles` の上限を超えて失敗することがあった。どちらも入力エラーになる（issue #431）。
- `analyze_ema_snapshot`：`periods` を `analyze_sma_snapshot` と同じ 1〜365 の整数に限った。0 や負の周期は終値をそのまま `EMA_N` として返し、大きな周期は取得本数が `get_candles` の上限を超えて失敗していた。どちらも入力エラーになる（issue #440）。
- `analyze_indicators`：`data.zones`（`rsi` / `stochRsi` / `bbPosition` / `bbWidth`）を追加。本文のラベルと同じ判定を列挙値で出す（optional。値が取れない指標は `null`。issue #436）。

### Internal

- 公式 API docs のミラー（`docs/internal/bitbank-api-fields.md`）と lock を upstream の最新に更新した（issue #177）。
- `.github/workflows/` のコメントを `.claude/rules/comments.md` の基準で整理した（issue #416）。コメントだけの変更で、動きは変えていない。
- `tools/patterns/detect_hs.ts`：H&S の上下 × strict / relaxed で 4 つあった判定を、側を引数に取る形にまとめた（issue #412）。検出結果と debug の候補は変えていない。
- 足の種類から本数の単位を付ける関数を `lib/formatter.ts` に、RSI とストキャスティクスの判定の区切りを `lib/indicator-zones.ts` に置き、各ツールから使う（issue #431）。
- Security Audit の gitleaks ジョブで、本体のダウンロードが 5xx を返すと、エラーページを保存してチェックサム不一致で落ちていた。`curl` に `-f` と `--retry 5 --retry-all-errors` を付け、一時的な 5xx は再試行し、それでも取れなければ HTTP エラーとして落ちるようにした。
- BB の σ への換算（`bbZScore`）と、位置・幅の区切りを `lib/indicator-zones.ts` に置き、`analyze_indicators` と `analyze_bb_snapshot` から使う（issue #431）。

## [0.6.0] - 2026-11-04

番号は fork（tjackiet/bitbank-lab-mcp）の PR。BTC・ETH のように 10 万円以上の価格では、価格の丸めの変更で出力は変わらない。

### Added

- `detect_patterns` に `date` を追加した。指定日を終端に過去の窓を走査し、`meta.anchorDate` に終端を返す。`analyze_indicators` も `date` 指定時は本文に「〜時点」と明示する（#314）。
- 研究用の起動口（`lab/`）から、private API の接続先をループバックのモックへ差し替えられるようにした。npm の配布物には含まれない（ADR-0008、#315）。

### Changed

- 反転パターン（double / triple / H&S）は、先行トレンドに方向があることを求める（#306・#307・#308）。横ばいとみなす閾値は時間足に合わせて伸縮する（#310）。
- 窓の手前に履歴が無い反転候補、単調に進む完成済み triple、肩の浅い逆 H&S を検出しない（#311・#312・#313）。
- wedge の構造判定とブレイク判定を厳しくした（#305）。
- 形成中の triple_top の完成度と信頼度を、triple_bottom と同じ式で出す（#393）。
- 数円〜数十円のペアで、価格を円の整数や小数 2 桁に丸めない。価格の水準に合わせた桁（有効数字 6 桁）で出し、取引所の値（気配・板・ローソク足）は丸めない。
  - パターン検出の目標価格など（#398）、板・深さ・チャート用データ（#399）、分析ツールの本文と計算した水準（#400）、指標の系列（#401）。
  - 価格の割合の分母に掛けていた 1 円の下限を外し、1 円未満の価格でも同じ判定にした（#397）。
- 板の SVG の数量軸の目盛りを、最大の数量に合わせて 5 本前後にした（#402）。
- `detect_patterns` の debug view：
  - 判定を飛ばした反転候補を出す（#309）。
  - double_bottom の採用候補にブレイク足を含め、forming triple_bottom の判定順を top にそろえた（#391）。
  - ウェッジの走査で上下の傾きの向きがそろわない窓の棄却は `wedge` のラベルで積む（#403・#404）。

### Fixed

- `get_my_deposit_withdrawal`：取得がすべて失敗したときに「0 件」の成功ではなく失敗を返す。途中のページの失敗で取得状態が `complete` になっていた誤りと、ページの境目と同じ時刻の入出金の取りこぼしも直した（#389）。
- 確認 UI に、ホストの CSS 変数とフォントが当たっていなかった（#388）。
- `detect_patterns`：同じ日に始まる同種のパターンで、構造図の identifier がぶつかっていた（#390）。
- `get_volatility_metrics` の「MT4 標準と一致」の誤り、preview の確認期限「60 秒」の固定文言を直した（#395）。
- `render_chart_svg` の `style=depth`：価格の幅の 1 円の下限で安いペアの板が縮んでいた。片側だけの板は描かずに失敗を返す（#402）。
- 板の SVG のヘッダーで時刻に `JST` が 2 回付いていた（#405）。
- Windows（`core.symlinks=false`）で、plugin の置き場所のテストが落ちていた（#406）。

### Schema

- `DetectPatternsInputSchema` に `date`（optional）、出力の meta に `anchorDate`（optional）を追加（#314）。
- debug の `candidates[].type` に `wedge` を追加（`PatternCandidateTypeEnum`。入力の `patterns` には無い。#403）。

### Internal

- コメントを `.claude/rules/comments.md` の基準で整理した（#322〜#345）。重複した判定や部品をまとめ、長い関数を分けた（#346〜#387 の refactor、#392・#394・#396）。どちらも挙動は変えていない。
- tests の lint の警告を 0 件にし、条件によっては何も確かめていなかったテストを直した（#377）。lint の対象に `scripts/` と `lab/` を足した（#347）。

### Security
- `@modelcontextprotocol/server` を 2.0.0 から 2.4.0 に更新（HTTP トランスポートの high 脆弱性。本サーバーは stdio だけなので該当しないが、依存の監査を通すために上げる）。依存する `@modelcontextprotocol/core` も 2.4.0 になる。ツール・プロンプト・リソースの一覧とサーバーの capabilities は変わらない。
- `body-parser` を 2.3.0 から 2.4.0 に更新（`@modelcontextprotocol/sdk` → `express` 経由の high 脆弱性。HTTP 経路だけ）。
- `@hono/node-server` を 2.0.12 から 2.1.5 に更新（`@modelcontextprotocol/sdk` 経由の moderate 脆弱性。HTTP 経路だけ）。
- `qs` を 6.16.0 から 6.16.1 に更新（`@modelcontextprotocol/sdk` → `express` 経由の moderate 脆弱性。HTTP 経路だけ）。
- `fast-uri` を 3.1.8 から 3.1.9 に更新（`@modelcontextprotocol/sdk` → `ajv` 経由の high / moderate 脆弱性）。
- `ip-address` を 10.7.2 から 10.7.4 に更新（`@modelcontextprotocol/sdk` → `express-rate-limit` 経由）。
- `@modelcontextprotocol/sdk` を 1.30.0 から 1.32.1 に更新（OAuth クライアントの high 脆弱性）。
- `proxy-addr` を 2.0.7 から 2.0.8 に更新（`@modelcontextprotocol/sdk` → `express` 経由の critical 脆弱性）。
- `hono` を 4.13.5 から 4.13.13 に更新（`@modelcontextprotocol/sdk` 経由の moderate 脆弱性）。
- `sharp` を 0.35.4 から 0.35.5 に更新（同梱 libvips の librsvg に起因する high 脆弱性）。
- `source-map-js` を 1.2.1 から 1.2.2 に更新（devDependency の `vite` / `@vitest/coverage-v8` 経由の high 脆弱性）。
- `vite` を 8.1.0 から 8.3.4 に更新（devDependency。開発サーバーと同梱の `launch-editor` の high 脆弱性）。確認 UI の `ui/*/dist` は作り直していない。
- `vitest` / `@vitest/coverage-v8` を 4.1.11 から 4.1.12 に更新（devDependency。`@vitest/mocker` の moderate 脆弱性）。
- `zod` を 4.4.3 から 4.6.7 に更新（大きすぎる配列などを検証するときのメモリ枯渇の high 脆弱性）。配列の件数の上限を要素より先に確かめるようになり、上限を超えた配列を弾くときは要素ごとのエラーを出さなくなった（変更前後で全ツールの入力 974 通りを比べた範囲では、受け付ける入力・弾く入力は変わらなかった）。`render_candle_pattern_diagram` の `involvedIndices`（2 要素のタプル）は、ツール定義の JSON Schema に `items: false` / `minItems: 2` / `maxItems: 2` が付く。

## [0.5.2] - 2026-09-29

### Fixed

- Claude Code / claude.ai 向け plugin の本体を `plugins/bitbank-lab-mcp/`（`.claude-plugin/plugin.json` と `skills/`）に移し、`.claude-plugin/marketplace.json` の `source` を `./plugins/bitbank-lab-mcp` に変更した。`source: "./"` ではリポジトリ直下の npm 用 `bin/bitbank-lab-mcp.js` が plugin に含まれ、claude.ai の組織同期（Claude Desktop / claude.ai への配布）が `marketplace_sync_bin_directory_not_allowed` で拒否していた。`.claude/skills/` の symlink と README / docs の参照先も新しい場所に合わせ、置き場所を `tests/plugin-marketplace-layout.test.ts` で固定した。

### Security

- `fast-uri` を 3.1.6 → 3.1.8 に上げた（`@modelcontextprotocol/sdk` → `ajv` 経由。high: GHSA-qw65-cvwx-89v3 / GHSA-58mr-gqgx-xq4g）。
- `ip-address` を 10.4.0 → 10.7.2 に上げた（`@modelcontextprotocol/sdk` → `express-rate-limit` 経由。moderate: GHSA-rpw4-54j3-4h4q / GHSA-2vr4-cq9g-pvrc）。

## [0.5.1] - 2026-09-28

### Fixed

- plugin manifest（`.claude-plugin/plugin.json` / `.cursor-plugin/plugin.json` / `.codex-plugin/plugin.json` / `gemini-extension.json`）の `version` が 0.1.1 のまま据え置かれていた。Claude Code は `plugin.json` の `version` でインストール済み plugin の更新を判定するため、0.4.0 / 0.5.0 の plugin 側の変更（skill 等）が既存の利用者に届いていなかった。0.5.1 に揃え、以後はリリースごとにタグと揃える（手順は `docs/ops.md`、ずれは `tests/plugin-manifest-version.test.ts` が検出する）。MCP サーバー本体は `npx -y bitbank-lab-mcp` で起動時に最新版を取得するため影響を受けていない。
- Windows 上で `npm test` が 15 件失敗していたテスト側の POSIX 前提を解消した（@aobathree さんの #25 が原型）。あわせて jq ゲートの漏れと CI でのサイレント skip を塞ぎ、`checklist-verify` テストの bash 起動を `execFileSync` に統一した。
- `.claude-plugin/marketplace.json` の plugin `source` を fork 固定の `{ "source": "github", "repo": "tjackiet/bitbank-lab-mcp" }` から相対パス `"./"` に変更。`bitbankinc/bitbank-lab-mcp` を marketplace として登録した場合も、plugin が fork ではなく登録元リポジトリ自身から解決されるようになった。あわせて同エントリと Claude Code / Cursor / Codex 向け plugin manifest の `homepage` / `repository`（Codex は `interface.websiteURL` も）を、README と npm（`package.json`）が案内する `bitbankinc/bitbank-lab-mcp` に揃えた。
- `tests/patterns/no-forming-double-268.test.ts` の実データ B のトリップワイヤを組み合わせごとの `it` に分割し、遅い CI ランナーでグローバルの `testTimeout`（10 秒）を超えて落ちることがあった問題を解消した。

### Docs

- README / gitbook（クイックスタート・セットアップ・取引の安全設計）: Claude Desktop 向けの「取引注文・注文キャンセル実行」の設定例に `BITBANK_MCP_APPS_EXECUTE=1` を追加し、参照のみの設定例と区別できるようにした。確認トークンが `_meta` に載る条件（オプトインがあり、かつクライアントが elicitation 非対応で MCP Apps UI を宣言している場合）と、その場合の安全性がホストの挙動に依存することを明記した。撤去済みの `BITBANK_TRUST_HOST_APPROVAL` への言及を削除し、セットアップのオプション環境変数の表を `BITBANK_MCP_APPS_EXECUTE` に差し替えた。

## [0.5.0] - 2026-09-14

`detect_patterns` 系の変更は #114 を起点とする一連の作業で、下の表に時系列で載せる（番号が大きいほど新しい）。各行の判断根拠と計測の記録は fork（tjackiet/bitbank-lab-mcp）の各 issue と PR に残る。

### `detect_patterns`（#114 以降）

| # | issue | 変更 | 検出への影響 |
|---|---|---|---|
| 1 | #114 | **起点。** スキャン窓を `limit + 199` 本から直近 `limit` 本に一致させた。以降の「窓が狭い」系の問題はすべてここから派生する | 減る |
| 2 | #117 | 窓が構造上狭すぎるとき `limit_too_small_for_timeframe` を申告 | 変わらない |
| 3 | #119 | ツール description に検出の意味論を明記 | 変わらない |
| 4 | #120 | 検出器ごとの最小要求バー数を単一ソース化し、到達性を機械的に固定 | 変わらない |
| 5 | #121 | 閾値のプリミティブを日数からバー数に統一し、上限クランプを入れた | 変わる |
| 6 | #122 | 形成中 double / H&S の手書き `daysPerBar` を廃止しバー基準に統一 | 変わる |
| 7 | #123 | `limit` を**上げる**方向の使い分けをツール表面に明記 | 変わらない |
| 8 | #128 | `view=debug` の可観測性（#124）と pivot の価格基準の透明化（#125 前半）、用語の陳腐化（#127 の一部） | 変わらない |
| 9 | #131 | ダブルトップ / ボトムの構造ゲート、`status='expired'`、`include*` の独立化、実データ回帰 fixture | 変わる |
| 10 | #132 | ダブルボトムの偽陰性を 3 つの原因ごとに解消 | 増える |
| 11 | #135 | dedup の勝者選択を `statusScore` 最優先に揃えた | 変わる |
| 12 | #136 | 構造的ピボット間隔の床（`= 5`）の妥当性を実測で判定し据え置きを確定 | 変わらない |
| 13 | #137 | 三角形の分類前 candidate ラベルを umbrella 化（#129）、`limit=180` の判定と CI ジョブ名の注記（#127 の残り） | 変わらない |
| 14 | #139 | triple / H&S にサイズ検査を横展開（#138 欠陥 2-2） | 減る |
| 15 | #140 | triple / H&S に構造ゲートを横展開（#138 欠陥 2-1） | 減る |
| 16 | #141 | 三角形の外れ値除去に除去率の上限を入れた | 実データで**減る**（合成 fixture は変わらない） |
| 17 | #148 | H&S の窓生成から交互列要求を外した（#146） | 実データで**増える**（合成 fixture は変わらない） |
| 18 | #153 | H&S の `tolerancePct` が頭の突出率としても使われ意味が反転していたのを `headProminencePct` に分離（#149） | **変わらない**（既定値のまま） |
| 19 | #156 | 形成中 H&S / 逆 H&S の頭を窓全体の極値 1 点に決め打ちしていたのを総当たりに変えた（#154） | 合成 fixture は**変わらない** / 実データは窓を広げたときだけ**増える**（＝狭い窓で出ていたものが戻る） |
| 20 | #159 | 形成中 H&S / 逆 H&S の成功候補を `debug.candidates` に積む（#155） | **変わらない** |
| 21 | #161 | candidates の `status` / `breakoutDirection` を content と出力スキーマに届ける（#160） | **変わらない** |
| 22 | #164 | 完成済みウェッジの `status` / `breakoutDirection` が候補行に出ていなかったのを修正（#162） | **変わらない** |
| 23 | #166 | 形成中 double top / bottom・triple top / bottom の成功候補を `debug.candidates` に積む（#158。 | **変わらない** |
| 24 | #168 | サイズ検査の 2 定数（`MIN_DEPTH_PCT` / `MIN_PATTERN_HEIGHT_PCT`）を時間足別のテーブルにした（#152） | 合成 fixture は**変わらない** / 実データは 1day 未満の時間足で**増える**（+8 / 800。 |
| 25 | #170 | 形成中 double top / bottom のサイズ検査を完成済みと揃えた（#169） | 回帰コーパス（合成 704 + 実データ 96）は**変わらない**（0 / 800）/ 新 fixture では**減る** |
| 26 | #142 | 検出器内 dedup の勝者選択を `globalDedup` と同じ confidence 優先に揃えた | 実データ・合成とも**変わる**（48 / 800。 |
| 27 | #172 | `shoulders_not_near` を 2 つの conjunct ごとに分け、`HS_SHOULDER_MAX_PCT` の役割を docstring に書いた | **変わらない**（理由コード文字列と docstring のみ） |
| 28 | #174 | #172 の docstring が relaxed 経路について誤っていたのを訂正し、relaxed の肩落ちを `debug.candidates` に積む | **変わらない**（0 / 800） |
| 29 | #138 | triple の「同水準」判定に**高さ相対の hard gate**（`MAX_LEVEL_SPREAD_RATIO`）を足し、無音だった 3 点同水準の棄却を可観測化した | 実データで**減る**（−20 / 800。 |
| 30 | #180 | cap で切られた `debug.candidates` / `debug.swings` の総数と省略件数を申告する（cap の値もトリム戦略も変えない） | **変わらない**（0 / 800） |
| 31 | #182 | `swingDepth` / `tolerancePct` / `minBarsBetweenSwings` の description に**時間軸オートとスキーマ既定値の sentinel 置換**を明記した（`resolveParams` も `.default()` も触っていない） | **変わらない**（description のみ） |
| 32 | #184 | `meta.effective_params` が**出力スキーマ未宣言で毎回 strip されていた**のを宣言し、実効パラメータ行を全 view の `content` に出した。 | **変わらない**（`meta` / `content` のみ） |
| 33 | #187 | `MAX_VALLEY_SPREAD`（1.5%）を削除した（#178 項目 2）。 | **変わらない**（0 / 896） |
| 34 | #186 | strict triple のネックライン水平性が**同じ式を 2 つの名前で 2 回**測っていたのを `NECKLINE_SLOPE_LIMIT` 1 本に畳んだ。 | **変わらない**（0 / 896。既定パス）/ `tolerancePct < 0.02` を明示したときだけ**緩む** |
| 35 | #189 | relaxed / strict の provenance `patterns[]._fallback` が**出力スキーマ未宣言で毎回 strip され、一度もクライアントに届いていなかった**のを宣言した（#155 / #160 / #184 に続く 4 回目）。 | **変わらない**（検出結果は不変。消えていたフィールドが `structuredContent` に残るだけ） |
| 36 | #191 | `view=debug` に**棄却理由の集計ブロック**を出し（LLM の手集計が実測で外れていた）、`_fallback` の provenance を `content` に届け（#189 の残り半分）、`view` description の並び順の食い違いを実装に合わせた | **変わらない**（表示層と description のみ） |
| 37 | #193 | #191 / PR #192 が `view` description に持ち込んだ**実在しない理由コードの例 2 箇所**を実装に合わせ、集計ブロックに **reason 単独の横断合計行**を足した（横断合計で LLM が実測 2 回外していた） | **変わらない**（表示層と description のみ） |
| 38 | #178 | double の「同水準」判定に**高さ相対の hard gate** を足した（項目 4）。 | **変わらない**（0 / 896。現行コーパスでは 1 件も発火しない**潜在ガード**） |
| 39 | #200 | 縮小段（globalDedup / requireCurrentInPattern / ライフサイクル絞り込み）の件数内訳を `meta.reduction` と content 行に申告。 | **変わらない**（表示層のみ。`structureDiagram.svg` / `.artifact.title` を除き完全一致を回帰テストで固定） |
| 40 | #198 | `headProminencePct`（H&S / 逆H&S の頭の最小突出率）が未指定時に `tolerancePct` の時間軸オート表を誤って流用していたのを、専用の時間軸オート表（`getHeadProminenceForTf`）に切り離した | 実データ 1hour で**増える**（+4 / 14。 |
| 41 | #199 | triple の整合度から `symmetry`（= 1 − 最大 relDev。 | 実データで**減る**（−20 / 896。 |
| 42 | #208 | H&S / 逆 H&S の `breakoutTarget` の**高さ**を「ブレイク足時点の（外挿した）ネックライン」から「**頭の真下のネックライン**」に戻した。 | **変わらない**（0 / 896。`confidence` も全件不変。動くのは `breakoutTarget` / `targetReached` / `targetReachedPct` 系のみ） |
| 43 | #210 | `targetReachedPct` の 3 つの欠陥（到達側に上限が無い / 分母が潰れる / 走査が系列末尾まで無制限）を同時に直した。 | **変わらない**（1,456 行を全フィールド突き合わせて target **進捗**系以外は 0 行。 |
| 44 | #204 | H&S / 逆 H&S の整合度から `tolMargin` を捨て（`symmetry` と**同じ `relDev(左肩, 右肩)` 由来**で実質 2 軸だった）、`headProminence` / `timeSymmetry` / `retracement` / `breakoutQuality` を足して 6 軸平均にした。 | type 別の件数はほぼ不変 |
| 45 | #206 | `MIN_CONFIDENCE` から**どの検出器も読んでいなかった 4 エントリ**（`double_top` / `double_bottom` / `head_and_shoulders` / `inverse_head_and_shoulders`）を削除した。 | **変わらない**（940 ケース全件で `data.patterns` が完全一致） |
| 46 | #199 候補 2 | triple の期間スコア `duration` を**暦日基準から バー数基準**に移した（`periodScoreBars`）。 | **変わらない**（940 ケース全件で件数・構造キーとも一致。 |
| 47 | #218 Phase 2 | `triple_*` と H&S 系が**主構成点を 2 点以上共有**していたら triple を落とす型間排他を入れた。 | **減る**（940 ケースで `triple_bottom` −25 / 1,968 → 1,943。 |
| 48 | #216 Phase 2 | `triple_*` / `double_*` の**主構成点がすべてネックラインの正しい側にある**ことを要求する構造ゲートを入れた。 | **減る**（940 ケースで −60 / 1,943 → 1,883。 |
| 49 | #224 症状 2 | target 進捗を出さなかった**全経路**に理由コードを付けた。 | **変わらない**（940 ケース全件で `data.patterns` が完全一致。 |
| 51 | #228 | triple の**完成済み 4 経路**（strict / relaxed × top / bottom）に `computeTargetReach` を配線した。 | **判定は変わらない**（940 ケースで `detectTriples()` の 200 パターンが target 進捗系 5 キーを除いてバイト単位で完全一致。 |
| 50 | #224 症状 3 | `triple_*` の `pivots` に**ネックライン定義点 v1 / v2 を含めた**（完成済み 4 経路は 3 → 5 点、形成中 2 経路は 2 → 4 点。 | **判定は変わらない**（940 ケース全件で件数・`confidence` / `status` / `neckline` / `breakoutTarget` / `aftermath` / … |
| 52 | #227 Phase 2 | relaxed フォールバックの `headProminence` 軸を、**緩めた側のゲート**（`headProminencePct × factors.head`）ではなく **strict のゲート**で採点するようにした。 | **件数は変わらない**（1,248 ケースで延べ 4,070 → 4,070。 |
| 53 | #242 PR 1/2 | `double_*` の**完成済み 4 経路**に「最終構成点（山2 / 谷2）とネックライン突破バーの**間**に同種のピボットがあれば `invalid`」という経路検証を足した。 | 実データ C / D で**減る**（1,088 ケースで `double_top` 延べ −16（C・1 構造）/ −24（D・2 構造）。 |
| 54 | #242 PR 2/2 | 同じ経路検証を `triple_*` / H&S 系の**完成済み 4 経路ずつ**へ配線し、あわせて double にしかなかった**谷（山）ゾーン再進入チェック**（`detectTroughZoneReentry`）を triple / H&S へ横展開した（#131 → #138 の構造ゲート横展開から漏れていた分の回収） | 実データ C / D で**減る**（どちらの窓でも `head_and_shoulders` 延べ −56 / `triple_top` −12。 |
| 55 | #244 Phase 2 | H&S / 逆 H&S の**肩の同水準判定**を時間足別にした（`getHsShoulderMaxPctForTf`。 | `1day` 未満で**減る**（1,344 ケースで `inverse_head_and_shoulders` **構造単位で −23**。 |
| 56 | #261 | `validateMainPointsNecklineSide`（#216 Phase 2）を**形成中**の triple / double 4 経路へ配線した。 | 実データ 1hour で**減る**（12,104 ケースで accepted な形成中 triple が延べ 7,581 → 5,818 / 実体 48 → 43）。 |
| 57 | #263 | 形成中 triple の**単調性ゲートを両向き**にした（`triple_top` の切り下がり / `triple_bottom` の切り上がりが素通りしていた）。 | 実データ 1hour で**わずかに減る**（12,104 ケースで accepted な形成中 triple が延べ 5,818 → 5,763 / 実体 43 のまま）。 |
| 58 | #178 項目 1 | 形成中 triple への高さ相対ゲートは案 C（不採用）で決着。文書化のみ | **変わらない**（docstring / docs / 内部メモのみ。 |
| 59 | #262 Phase 1 | 形成中 double の「形成中」の定義が top / bottom で違う件の計測。コード変更なし | **変わらない**（計測スクリプトと内部メモのみ。 |
| 60 | #262 Phase 2 | double の「構造完成・ブレイク待ち」を `near_completion` で出すようにし、誤ラベルだった `tryFormingDoubleBottom` を削除した | 既定（`includeForming: false`）は 544 ケース全件で完全一致 |
| 61 | #268 Phase 1 | 形成中 `double_top` の左の山の探索を「パターン長」基準に変える ablation の計測。コード変更なし | **変わらない**（計測スクリプトと内部メモのみ） |
| 62 | #268 案 C | `tryFormingDoubleTop` を削除し、double は `forming` を持たないパターンにした | 既定（`includeForming: false`）は変わらない |
| 63 | #252 | `wedge_*` に `pivots`（構成点）を出すようにした | **判定は変わらない**（実データ 1hour の回帰 fixture 10 件を全フィールド突き合わせて、**差分は `wedge_*` 4 件に `pivots` が増えたぶんだけ**。 |
| 64 | #245 Phase 1 | 「ヒゲだけの山2（谷2）」が accepted に混ざるかの計測。コード変更なし | **変わらない**（計測スクリプトと内部メモのみ。 |
| 65 | #245 案 B | double の `content` に「山2 / 谷2 の位置」行を常に出すようにした（表示層のみ） | **変わらない**（`structuredContent` / `data.patterns` が 1 バイトも動かない。 |
| 66 | #277 | 窓の終端 `swingDepth` 本の余白でゲートが発火しないことを仕様として明文化した。docs / docstring / テストのみで検出器は 1 行も変えていない | **変わらない**（`tools/` / `src/` の変更は `swing.ts` の JSDoc と `swingDepth` の description 1 文だけ） |
| 67 | #274 Phase 1 | `wedge_*` の `pivots` 点数を案 A 相当の絞り方ごとに計測。コード変更なし（`preparePivots` の `export` 追加のみ） | **変わらない**（計測スクリプトと内部メモのみ。 |
| 68 | #281 | `wedge_*` の `pivots` から | **判定は変わらない**（実データ 1hour の回帰 fixture 10 件を全フィールド突き合わせて**バイト単位で完全一致**——本 fixture の `wedge_*` 4 件はブレイク足より 3 〜 13 … |
| 69 | #28 | （`detect_patterns` 系ではない。読む順の連番だけ引き継ぐ） | **対象外**（`detect_patterns` は 1 行も触っていない） |
| 70 | #27 | （`detect_patterns` 系ではない。読む順の連番だけ引き継ぐ） | **対象外**（`detect_patterns` は 1 行も触っていない） |
| 71 | #29 | （`detect_patterns` 系ではない。読む順の連番だけ引き継ぐ） | **対象外**（`detect_patterns` は 1 行も触っていない） |
| 72 | #286 | `content` の状態行を `status` × 理由コードの表引きにした（表示層のみ） | **変わらない**（`tools/` / `src/schema/` は無変更。 |
| 73 | #288 Phase 1 | ターゲット到達の走査窓（`TARGET_REACH_MAX_BARS` = 60）の境界を実データで計測。コード変更なし | **変わらない**（計測スクリプトと内部メモのみ。 |
| 74 | #288 Phase 2 | ターゲット進捗の表示を「事実の記述」に改め、`content` から 100% 超の百分率を消した（`TARGET_REACH_MAX_BARS` = 60 と `targetReachedPct` の計算は据え置き） | **判定は変わらない**（実データ 1hour の回帰 fixture 10 件を全キー突き合わせて、**既存キーで値が変わったもの 0 / 消えたキー 0**。 |
| 75 | #291 | 継続系（`triangle_ascending` / `triangle_descending` / pennant / flag）の `status: 'invalid'` に `invalidReason: 'breakout_against_expectation'` を足した（additive） | **変わらない**（採否・`status`・`outcome` は無変更。 |
| 76 | 整理 | 計測メモ（`docs/internal/*.md` 29 本）と計測スクリプト（`scripts/measure_*.ts` 15 本）をリポジトリから外した | **変わらない**（検出器のコード変更は `detect_wedges.ts` の計測専用 `export` 2 つを非公開に戻しただけ） |

### Added

- `detect_patterns` の `status` に `expired`、整合度にサブスコア。
- `detect_patterns` の pivot に判定価格を併記した。
- 検出器ごとの最小要求バー数を単一ソース化し、到達性を機械的に固定した
- `detect_patterns` が時間足に対して `limit` が小さすぎる窓を申告する
- `analyze_my_portfolio` が販売所取引の不可視性を検出・申告する
- `analyze_my_portfolio` に売り切り銘柄の実現損益の銘柄別内訳を露出
- `analyze_my_portfolio` に数量不変条件の判定入力を露出
- `analyze_my_portfolio` に原価へ算入できなかった入庫の件数を露出
- `analyze_my_portfolio` の信用コスト項を `_cost` サフィックスへリネーム
- `analyze_my_portfolio` の資産推移に入出金フローマーカー
- `analyze_my_portfolio` の数量不変条件: 復元数量 vs 実残高の突き合わせ
- `lib/calendar.ts`: 暦日プリミティブの集約
- since / until による絶対時刻区間指定
- `get_flow_metrics` / `analyze_volume_profile` にカバレッジ申告を追加
- `getTransactions` に内部呼び出し用オプション `{ unlimited: true }` を追加
- `lib/tx-fetch.ts`
- `get_transactions` に切り捨て（truncation）メタデータを追加

### Changed

- `detect_patterns` の `view=debug` の配線 4 件。
- `detect_patterns` の三角形の分類前 candidate ラベルを umbrella 化した。
- #127 の残り: プロンプトの `limit` 判定と CI ジョブ名の注記。
- 構造的ピボット間隔の床（`STRUCTURAL_PIVOT_GAP_FLOOR_BARS = 5`）の妥当性を実測で判定し、据え置きを確定した。
- `detect_patterns` のダブルトップ / ボトムに構造ゲートを入れた。
- `detect_patterns` の `debug` 可観測性と価格基準を透明化した。
- `detect_patterns` の `limit` に「上げる」方向の使い分けを明記
- **挙動変更**: `detect_doubles` / `detect_hs` の手書き `daysPerBar` を廃止し、バー基準に統一した
- **挙動変更**: パターン閾値のプリミティブを日数からバー数に統一し、上限クランプを入れた
- `detect_patterns` の description に検出の意味論を明記
- `analyze_my_portfolio` の期間損益の入庫件数を `_all_time` で全履歴と明示
- **挙動変更**: `analyze_my_portfolio` が入庫日価格を取得できない銘柄の実現損益を出さない
- **挙動変更**: `analyze_my_portfolio` の暗号資産入庫を取得原価に算入する
- **挙動変更**: `analyze_my_portfolio` の暗号資産入出庫を「入出庫日の価格」で評価する
- **挙動変更**: `analyze_my_portfolio` の入出金履歴取得を `include_pnl` に紐づけた
- **挙動変更**: `get_flow_metrics` の `date` 指定で `limit` を適用しない
- `date` パラメータの暦基準を明記
- カバレッジのギャップ閾値
- `get_transactions` の `minAmount` / `maxAmount` / `minPrice` / `maxPrice` フィルタを `limit` 適用前に移動

### Fixed

- 形成中 H&S / 逆 H&S の頭が「窓全体の極値」1 点に決め打ちされ、`limit` を上げると検出が消えていた。
- `detect_hs` の `tolerancePct` が頭の判定でだけ意味が反転していたのを `headProminencePct` に分離。
- `detect_hs` の**窓生成**から交互列要求を外した。
- `detect_patterns` の dedup が status を見ず、形成中が完成済みを押し出していた。
- `detect_patterns` のダブルボトム偽陰性を潰した。
- 回帰テストを実データで固定した。#126
- 用語の陳腐化。#127 の一部
- **挙動変更**: `detect_patterns` のスキャン窓を直近 `limit` 本に一致させた
- **挙動変更**: `get_candles` が上場前 chunk の 404 に巻き込まれなくなった
- 要求窓に対するカバレッジ不足の申告
- limit による切り捨ての申告
- 欠損バケットの扱い
- `get_flow_metrics` / `analyze_volume_profile` の集計が全件ベースになった（内部取得の 1000 件キャップ解除）
- `get_flow_metrics` の `meta.actualRange.durationMinutes` が欠損区間をカバー済みとして申告していた問題を修正
- `hours` 指定時の「ℹ️ 取得できた約定は直近約N分間分です。…直近フローとして扱ってください」注記を削除
- `get_transactions` の「補完ツール: get_flow_metrics」の記述が誤誘導になっていた問題を修正
- `analyze_market_signal` が上流 `get_flow_metrics` の `meta.warnings`（計算層）を落としていた問題を修正
- `get_flow_metrics` / `analyze_volume_profile` の件数ベース取得で `limit` を全パスで明示適用
- `analyze_volume_profile` の価格レンジ算出を `Math.min(...prices)` からループに変更

### Removed

- 計測メモ・計測スクリプトをリポジトリから外した。

### Security

- `vitest` / `@vitest/coverage-v8` を 4.1.9 → 4.1.11 に揃えて上げた。
- `sharp` を 0.35.2 → 0.35.4 に上げた。
- `fast-uri` を 3.1.5 → 3.1.6 に上げた。

### Schema (breaking)

- `GetTransactionsDataSchemaOut` から `raw` を削除。
- `AnalyzeVolumeProfileDataSchemaOut` の `params.timeRange` に `coveredMin` / `gapMin` / `segments` を**必須**で追加（`requestedMin` は optional）。
- `GetFlowMetricsMetaSchemaOut` / `AnalyzeVolumeProfileMetaSchemaOut` に `totalAvailable`（number, optional）/ `truncated`（boolean, optional）を追加。
- `FlowBucketSchema` に `hasData`（boolean）を**必須**で追加。
- `GetFlowMetricsMetaSchemaOut.actualRange` を `TxCoverageRangeSchema` に差し替え（`coveredMinutes` / `gapMinutes` / `segments` が必須、`requestedMinutes` / `coveragePct` / `gaps` が …

### Docs

- CHANGELOG の `[Unreleased]` を要約形式に圧縮した（6,388 行 → 約 250 行）。`detect_patterns` の索引表は 1 セル 1 文に、それ以外のエントリは見出し 1 行に畳んだ。issue ごとの判断根拠と計測の全文は fork（tjackiet/bitbank-lab-mcp）の issue・PR・git 履歴（圧縮前の `main`）に残る

## [0.4.0] - 2026-08-21

### Added
- **MCP Apps 対応ホスト限定・オプトインで、確認カードのボタンからの発注・取消を再導入した**（`BITBANK_MCP_APPS_EXECUTE=1`、既定 off）。elicitation / MRTR 非対応のホスト（Claude Desktop 等）では実行経路が無く、プレビューまでしかできなかった。確認トークンをツール結果の `_meta` にのみ載せて iframe へ渡し、`structuredContent` には載せない。有効化はオプトインとクライアントの MCP Apps UI 宣言（MIME 型込み）の 2 段 AND で、elicitation 対応ホストでは従来経路を優先する。既存の束縛（HMAC パラメータ束縛 / TTL 60 秒 / ワンタイム / `requestState` の session bind）は 1 つも緩めておらず、署名鍵に per-process nonce を追加してプロセス再起動・複数プロセスでの replay も塞いだ。
  - **安全性はホストが `_meta` をモデルコンテキストに渡さないという前提に依存する。仕様上の保証ではない。**また UI 宣言はクライアントの自己申告で検証できないため、認可の実体はトークン所持のみである。有効化前に README の警告と ADR-0007 を必ず読むこと。

### Fixed
- **過去保有の復元（`reconstructHoldingsAtDate`）が期初の保有を過大に出す問題を修正。** 巻き戻しは「約定 → 入庫 → 出庫」の 3 相で同一時点の状態に加算を積むが、約定相と入庫相が途中経過ゼロ以下の資産をその場で削除していた。3 相は独立した加算なので本来は順序に依存しないが、途中でクランプすると負の繰り越しが失われて順序依存になる（現在 BTC 1 / ウィンドウ内に「BTC 2 買い → BTC 1 出庫」がある口座で、期初は BTC 0 であるべきところ BTC 1 になる）。途中のクランプをやめ、実質ゼロの掃除は全相を終えた後の既存 cleanup 1 回だけにした。`buildEquitySeries` の過去の点と、期初評価額を使う期間パフォーマンス（調整後増減）が同じ向きにずれていたが、系列は滑らかなままなので読み手からは見えなかった。
- **売り約定の巻き戻しが base 建て手数料を戻していなかった問題を修正**（`current + qty` → `current + qty + feeBase`）。base 手数料は売りでも base から引かれる。買い側の `qty - feeBase` と対称になる。実口座では売り行の `fee_amount_base` が全てゼロのため出力は変わらない。
- **重い `view` が軽い `view` の上位集合になっていなかった問題を修正（`content` は増える方向のみ変わる）。** `get_flow_metrics` の `view=buckets` / `view=full` は上流 `res.summary` を捨てて短いヘッダを組み直しており、`view=summary` / `view=compact` にあった**最終約定価格・スパイク上位 3 件の詳細・4 行フッタ**（含まれるもの / 含まれないもの / 補完ツール / 加工契約）が上位 `view` でだけ消えていた。同様に `get_volatility_metrics` の `view=detailed` / `view=full` では 4 行フッタ（含まれるもの / 含まれないもの / ATR の定義 / 補完ツール）が消えていた。`content[0].text` は LLM への唯一のチャネルなので、これは「表示が変わる」ではなく「LLM が情報を失う」に等しい。
- `get_flow_metrics(buckets/full)` を `res.summary` ベースに変更（バケット行の直前に置く `PAIR Flow Metrics (bucketMs=…)` / `Totals:` の 2 行ヘッダは従来どおり）。取得層の warning 行は `res.summary` が既に含むため、ヘッダ側には重ねない。`get_volatility_metrics(detailed/full)` はフッタ文言を `VOLATILITY_METRICS_FOOTER`（`tools/get_volatility_metrics.ts`）に単一ソース化して維持するようにした。**既定 `view` の応答が変わるツールは無い**（`get_flow_metrics` の既定は `summary`、`get_volatility_metrics` の既定は `summary`。どちらも元からフッタを持つ）。
- 併せて `tests/view-content-superset.test.ts` を新設。**文字列長の比較は使わない**（フッタが落ちても明細が増えれば通ってしまう）——定型要素（`📌` フッタ行 / `⚠️`・`ℹ️` 注記行 / ヘッダ主要フィールド）とバケット行の識別キーの**集合包含**で検証する。階梯外の `beginner` / `debug` は「出力の置換」なので対象外であることもテストで固定した。
- **`get_flow_metrics` の `view` が `structuredContent` の契約を変えていた問題を修正。`view` は `content` だけを変え、`structuredContent` からフィールドを削らないことを契約にした。** 従来 `view=summary` は `data.series.buckets` を**キーごと削除**しており、同フィールドを必須で宣言する `GetFlowMetricsDataSchemaOut` を満たさない `structuredContent` を返していた（ハンドラ加工後に再 parse していなかったため実行時に露見していなかった）。`view=compact` も同様に、宣言上は全バケットのはずが非ゼロだけの部分集合になっていた。**修正により `view=summary` / `view=compact` でも `series.buckets` に全バケットが入る。** `content` の絞り込み（`summary` はバケット行なし / `compact` は非ゼロのみ）は従来どおりで、**全 `view` について `content` は 1 バイトも変わらない**。
- 削除の動機はトークン削減だったが、LLM は `structuredContent` を参照しない（`.claude/rules/tools.md`）ため削減量はゼロで、非 LLM クライアントの契約だけが壊れていた。再発防止としてハンドラ出口で `GetFlowMetricsOutputSchema.parse()` を通し、以後 `view` 分岐が `structuredContent` を加工したら CI で落ちるようにした。併せて `tests/view-structured-content-invariance.test.ts` を新設し、`get_flow_metrics` / `get_transactions` / `get_volatility_metrics` は全 `view` で deep-equal、`detect_patterns` / `detect_macd_cross` は「足すだけ（削らない）」を横断的に固定した。
- MCP プロンプト「中級：BTCのフロー分析をして」が `get_flow_metrics` に存在しない `view=detailed` を指示していた問題を修正（`view=compact` に差し替え）。同ツールの enum は `summary` / `compact` / `buckets` / `full` で、SDK v2 はハンドラ実行前に `inputSchema` で入力を検証するため、指示どおり呼ぶと validation error になっていた。差し替え先を `compact` にした根拠は、当該プロンプトの用途（CVD 推移・スパイク・直近 1-3 時間重視、`limit=300` / `bucketMs=60000` ＝ 最大約 300 バケット）に対し `full` は 300 行で重く、`buckets`（既定 10 件）は CVD 推移を見るには短いため。
- 併せて `tests/prompts_contract.test.ts` に、全プロンプトのツール呼び出し例が指示する `view` が各ツールの Zod enum で受理されるかを静的に突き合わせる検査を追加。プロンプトはテストで実行されないため、この種の不整合は従来どのテストにも掛からなかった。
- MCP `initialize` が返す `serverInfo.version` を `package.json` の値に統一。`src/server.ts` が `'0.4.2'` をハードコードしており、`package.json` / 各プラグインマニフェスト（`.claude-plugin` / `.codex-plugin` / `.cursor-plugin` / `gemini-extension.json`）の `0.1.1` と乖離したまま、クライアントに誤ったバージョンを申告していた。`createRequire(import.meta.url)` で `package.json` を単一ソースとして読むようにし、以後リリース時に取り残されないようにした（`bin/bitbank-lab-mcp.js` と同じ解決方式）。併せて `tests/server_smoke.test.ts` の期待値をリテラルから `package.json` 参照に変更し、同種の drift をテストで検知できるようにした。

### Changed
- **`calcPeriodNetFlow` が価格を解決できない資産を黙って落としていたのを、`unpriced_assets` として申告するようにした**（0 円計上と等価で `net_flow_jpy` が過小になり、`adjusted_change_jpy` も同じ向きにずれる）。`analyze_my_portfolio` は計算層の warning として `content` 先頭と `meta.warnings` に出す。該当なしのときはキーごと省くため、従来の出力と JSON 上で完全一致する。
- **bitbank API が返す `asset` / `pair` シンボルを取得境界で小文字に正規化するようにした**（`lib/asset-code.ts` / `lib/pair-code.ts`）。リポジトリ全体が「API は小文字を返す」前提の上に立っており、大文字が混ざると `BTC_JPY` に対して `replace('_jpy','')` が何も置換せず holdings のキーが割れる、`calcPnl` の pair 突き合わせが 0 件になり実現損益が静かに消える、といった壊れ方をする。防御的正規化で、現行 API の挙動は変わらない。消費側に `.toLowerCase()` を撒かず取得境界の 1 箇所に集約している。
- **`get_volatility_metrics` の実現ボラ `rv_std` / `rolling[].rv_std`（および年率換算 `rv_std_ann`）が母集団分散(n) から標本分散(n-1, Bessel 補正)ベースに変わったため出力数値が変化する。破壊的変更ではない**（型・フィールド・契約は不変、同一データで `rv_std` が僅かに大きくなるのみ）。上振れ幅は**小窓ほど大きく**、aggregate は標準 limit=200 で約 +0.25%、rolling は w=14 で約 +3.78%、w=20 で約 +2.60%、w=30 で約 +1.71%。
- 上記に伴い `volatile`(≥0.8) / `calm`(≤0.3) 判定閾値および下流参照（`getVolatilityMetricsHandler` の `high_vol`/`low_vol`/`expanding_vol`/`contracting_vol`/`high_short_term_vol`、`analyze_market_signal` の `volatilityFactor` / `recommendedTimeframes`）の閾値を**再評価のうえ据え置き**。根拠: 閾値は全て年率実現ボラを基準に判定しており、(a) aggregate ベースの閾値は標本数が大きく Bessel 補正が無視可能（最小 20 本でも +2.74%）、(b) `expanding/contracting_vol` の short/long 比は Bessel 係数が相殺し残差が ±5% 中立バンド内、(c) `high_short_term_vol` の最大上振れ（w=14, +3.78%）もヒューリスティックな許容範囲内のため、いずれも判定境界を実質的に跨がない。volatile/calm の閾値は `VOLATILE_RV_ANN_THRESHOLD` / `CALM_RV_ANN_THRESHOLD` 定数として明示し、判定を純粋関数 `classifyRealizedVolTags` に集約した（挙動は不変）。

### Security
- **使用済み confirmation token / requestState nonce の記録を有界化し、上限到達時を fail-closed にした。** 従来はどちらも上限のない `Map` に貯め続けており、確認フローを大量に作るクライアントが短時間でプロセスのメモリを増やせた（nonce 側は `consumeNonce` 内の全走査でしか purge されず、CPU も件数に比例して消費していた）。TTL + 件数上限つきの共通データ構造 `lib/bounded-expiring-set.ts` に載せ替え、上限に達したら **生存エントリを追い出さず** `add` を失敗させ、確認・実行を拒否する（`validateToken` は `token_store_full`、`consumeNonce` は `capacity_exceeded`）。**容量を空けるために未期限切れの記録を退避してはならない**——その token / nonce は「未使用」に巻き戻り replay が黙って通るため、メモリ上限のためにワンタイム性を犠牲にしない。件数上限は `DEFAULT_MAX_ENTRIES`（10,000 件 ≒ 2MB。環境変数 `REPLAY_GUARD_MAX_ENTRIES` で上書き可）に 1 箇所へ集約し、算出根拠（保持期間 最長 300 秒 × 想定ピーク 20 件/秒 = 6,000 件）をコメントに残した。purge はアクセス時に加えて定期タイマー（60 秒間隔・`unref` 済み）でも走り、無アクセス期間の記録が TTL 超過後に残り続けないようにした。
- **取引系 HITL の trust-host 経路を撤去した。** `BITBANK_TRUST_HOST_APPROVAL=1` でも `confirmation_token` を `structuredContent` に載せない。SEP-1865 iframe 起源の `tools/call` をサーバー側で識別できないため、token 露出は HITL バイパスになる。execute は elicitation / MRTR のユーザー明示 accept のみ。`create_order` / `cancel_order` / `cancel_orders` の MCP handler は常に `direct_execute_forbidden` で拒否する。環境変数は設定しても無視される（後方互換のため `isHostApprovalTrusted()` は常に `false` を返す）。
- `run_backtest` の `savePng: true` 時の `outputDir` を許可 root 配下のみに制限（`/mnt/user-data/outputs`・サーバー作業ディレクトリ配下、および環境変数 `BACKTEST_OUTPUT_DIR_ALLOWLIST` で運用側が追加した root）。許可外パスはバックテスト実行前にエラーを返す。判定は `..`・シンボリックリンクを解決した実パスで行うためトラバーサル・symlink では迂回できない。**既定設定の動作は不変**で、許可外ディレクトリへ出力していた場合のみ環境変数での明示許可が必要（#15）。
- チャートファイル名生成（`generateBacktestChartFilename`）に、パス区切り・ドット等を除去する防御的サニタイズを追加。ファイル名の安全性を上流の pair バリデーションに依存させないための多層防御（#15）。

### Documentation
- `docs/tools.md` に「`view` の共通語彙」節を新設（従来 `view` の記載はゼロだった）。階梯 / `full` が全件列挙とは限らない条件 / `structuredContent` を削らない契約 / `format`・`nonZeroOnly` の位置づけ / 階梯外の値 / 生データ系の既定が全件列挙である理由 / ツール別の値と既定 / **非推奨の値と写像先の表**を書いた。`get_tickers_jpy` の `view` は本語彙の対象外である旨も明記。
- `.claude/rules/tools.md` に「`view` の規約」節（規約 1〜7）を追記。`src/schema/base.ts` の共通文言と各共通テストへの導線を張り、handler チェックリストの `view=items` という例示を `format=json` に差し替えた（旧値を規約文書に残さないため）。
- `docs/internal/view-vocabulary-unification.md` を追加（設計の一次ソース）。`view` 語彙の調査結果・統一設計・移行方針・alias 写像表・実施状況。
- MCP プロンプトを新語彙へ追従: 「中級：BTCのフロー分析をして」の `get_flow_metrics(view=compact)` → `view=full, nonZeroOnly=true` / `get_transactions(view=summary)` → `view=full`、「🌅 おはようレポート」の `get_candles(view="items")` → `view="full"`。**おはようレポートに `format=json` は付けていない**——用途はスパークライン用に 24 本の close を得ることで、`view=full`（既定）のサマリ本文が 24 本すべてを 1 行 1 本の圧縮形式で含む。`format=json` にすると同じ 24 本が 10 行/本の pretty JSON になり、しかも `content` からサマリ本文・価格レンジ・キーポイント・出来高統計・フッタが消える（**JSON を要求する理由が無く、付けないほうが軽く、かつ LLM が受け取る情報は増える**）。

### Schema (breaking)
- **`view` の語彙をツール間で統一した。** `view` は**出力量の 1 軸**のみを表し、`summary` < `detailed` < `full` の順序で、**`full` は常にそのツールの最重量**を意味する。従来は同じ語が別の重さを指していた（`get_candles` の `full` は既定の通常表示、`get_flow_metrics` の `full` は全バケット列挙、`get_transactions` の `summary` は全件列挙）。LLM が `view` からトークン量を見積れず、`src/prompts/intermediate.ts` は `get_flow_metrics` に存在しない `view=detailed` を指示していた。
- **旧値は deprecated alias として受理する**（`get_candles.items` / `get_transactions.summary` / `get_transactions.items` / `get_flow_metrics.compact` / `get_flow_metrics.buckets`）。写像は次のとおりで、**旧値経由の `content` はバケット行・明細とも変わらない**。削除目標バージョンは `DEPRECATED_VIEW_REMOVAL_TARGET`（`src/schema/base.ts`）を単一ソースにした。

  | ツール | 旧値 | 新しい指定 | `content` | `structuredContent` |
  |---|---|---|---|---|
  | `get_candles` | `items` | `view=full` + `format=json` | 不変 | **変わる**（下記） |
  | `get_transactions` | `summary`（旧既定） | `view=full` | 不変 | 不変 |
  | `get_transactions` | `items` | `view=full` + `format=json` | 不変 | 不変 |
  | `get_flow_metrics` | `compact` | `view=full` + `nonZeroOnly=true` | **バケット行は不変。ヘッダ 2 行が増える** | 不変 |
  | `get_flow_metrics` | `buckets` | `view=detailed` | 不変 | 不変 |

- **量以外の軸を別パラメータへ切り出した**: `format`（`text` / `json`。`get_candles` / `get_transactions`）、`nonZeroOnly`（boolean。`get_flow_metrics`）。`debug`（`detect_patterns`）と `beginner`（`get_volatility_metrics`）は出力を**置換**する**階梯外の値**として `view` に残す。`get_tickers_jpy` の `view`（`items` / `ranked`）は量でも形式でもなく**射影**なので本統一の対象外（改名は別途）。
- **`get_candles(view=items)` の `structuredContent` shape が変わる。** 旧 `items` は `{ items, meta }` を返し `ok` / `summary` / `data.{raw,keyPoints,volumeStats}` を落としていたが、`view=full` + `format=json` では他ツールと同じ `Result` 封筒を返す。**旧 shape に依存するクライアントは `structuredContent.items` → `structuredContent.data.normalized` に読み替えが必要。**（`get_transactions(view=items)` は元から封筒を保持しており不変）
- **`get_transactions` の default が `summary` → `full` に変わる（挙動は不変）。** 従来の `summary` は「返却した全約定を 1 行 1 件で列挙」であり、実体は `full` だった。集計のみの軽量 `summary` は将来別リリースで **opt-in 専用**として新設予定で、**同じ語の意味を差し替えないため alias 期間の削除後にのみ再導入する**。
- **生データ系ツール（`get_candles` / `get_transactions`）の既定は今後も全件列挙のまま。** `content[0].text` が LLM への唯一のチャネルであり（`.claude/rules/tools.md`）、既定を軽くすることは「短くする」ではなく「LLM が明細を受け取らなくなる」を意味するため。同じ理由で `format=json` は**トークン削減オプションではない**（同じデータでも pretty JSON は散文の圧縮形式より必ず増える）。この位置づけを各 description に明記した。
- **既定の応答内容が変わるツールは無い。** 各ツールのハンドラ引数の `view` / `format` 型はリテラルを手書きせず Zod スキーマから導出してあるため、alias を enum から消した時点で残った alias 分岐は `TS2367` で必ず typecheck が落ちる（消し忘れを機械的に潰せる）。
- `GetOrderbookDataSchemaOut` を `{ raw, normalized }` 固定の object から `z.discriminatedUnion('mode', [Summary, Pressure, Statistics, Raw])` に変更。実装 (`tools/get_orderbook.ts`) は元々 mode 別に完全に異なる shape の `data` を返していたが、スキーマ側が追従していなかったため `z.infer<typeof GetOrderbookDataSchemaOut>` を消費する外部クライアントには契約不一致だった。これに合わせて `data.mode` を必須の discriminator として明示。`get_orderbook` 末尾で `GetOrderbookOutputSchema.parse()` 経由のリターンに切り替え、スキーマ drift が CI で検出されるようにした。
- 併せて `GetOrderbookMetaSchemaOut` の `count`（実装で一度もセットされていなかった）を削除し、実装で実際に常設している `mode` を必須フィールドに追加。
- `get_orderbook` statistics mode の `ranges[].ratio` を `number | null` に変更（旧: `number`、その後一時的に `number | Infinity`）。`askVolume === 0 && bidVolume > 0` のとき `Infinity` を返していたが `JSON.stringify(Infinity)` が `null` になり MCP wire format と乖離するため、実装側 (`tools/get_orderbook.ts` `buildStatistics`) で `null` に正規化。「買い優勢 / strong / 売り板=0 で算出不能」の意味は `interpretation` / `summary.overall` / `summary.strength` / `content` テキストで保持する。schema は `z.number().nullable()`。

## [0.1.1] - 2026-05-08

### Fixed
- bin スクリプトが `tsx` を resolve する際に CWD ではなく自身の場所を起点にするよう修正（`npx -y bitbank-lab-mcp` 経由で起動した際に `Cannot find package 'tsx'` エラーになっていた問題）。

## [0.1.0] - 2026-05-08

### Added
- 初の npm publish（[`bitbank-lab-mcp`](https://www.npmjs.com/package/bitbank-lab-mcp)）。インストールは `npx -y bitbank-lab-mcp` で完了。
- Claude Code / Cursor / Codex / Gemini CLI 向けの plugin manifest 4 種を同梱（`.claude-plugin/plugin.json` / `.cursor-plugin/plugin.json` / `.codex-plugin/plugin.json` / `gemini-extension.json`）。
- `.claude-plugin/marketplace.json` を追加して Claude Code の `/plugin install` に対応。`/plugin marketplace add tjackiet/bitbank-lab-mcp` → `/plugin install bitbank-lab-mcp@bitbank-lab` で利用可能。
- Claude Code / Gemini CLI では plugin install 時に API キー入力 UI が表示される（OS キーチェーン or `.env` に保管）。Cursor / Codex はシェル環境変数経由。

### Changed
- パッケージ名を `@tjackiet/bitbank-mcp` から `bitbank-lab-mcp` に変更（公式版 `bitbank-mcp-server` との衝突を避け、botters lab コミュニティ向け実験版である位置付けを明示）。
- README を全面再構成。Claude Desktop でのセットアップを最上段に置き、サンプルコードはすべて公開済み npm パッケージ経由（`npx -y bitbank-lab-mcp`）に統一。`git clone` ベースの手順は末尾の「開発者向け」セクションに分離。
- API キーの権限ガイドを最小権限の原則に基づいて整理。「参照のみ」「参照 + 取引」の 2 段階を明示し、「出金」権限は強い禁止表現に変更（本 MCP には出金系ツール未実装）。
