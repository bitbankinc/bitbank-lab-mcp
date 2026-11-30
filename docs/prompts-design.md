# MCP Prompts 設計方針

## 役割

- **Prompts**: ユーザーが選ぶ固定ワークフロー（ツール順・出力骨格・品質ガードレール）
- **Tools**: API・計算・`content` へのデータ充足
- **Visualizer**: おはよう / ポートフォリオは「取得 → Visualizer で可視化」。UI 詳細は Prompt に書かない

## 初級（🔰）

- やさしい言葉 + 初出指標の 1 行説明は維持
- 冗長な ASCII テンプレ・穴埋め表は削る

## 中級

- サポレジ: 「試され/崩壊」表現ルールを維持。板の範囲はペアで変わるので、`get_orderbook`（raw）の最遠の価格から確かめる
- 主要指標: `analyze_indicators` 1 本。出力例・MACD パターン表は持たない

## 実装

- 本文の正は同梱 Skill（`plugins/bitbank-lab-mcp/skills/*/SKILL.md`）の `<!-- prompt:start -->`〜`<!-- prompt:end -->`。Skill は会話の流れでも読み込まれ、どの JPY 建てペアでも動く
- `npx tsx scripts/gen_skill_prompts.ts` で `src/prompts/skill-sections.generated.ts` に埋め込む（`plugins/` は npm に入らないため）。ずれは `tests/skills-contract.test.ts` が検出
- `src/prompts/*.ts` は名前・説明・メタデータと依頼文だけを持ち、`skillPromptText()` で `<pair>` / `<PAIR>` / `<ASSET>` を BTC（ETH 版は ETH）に置き換える
- `src/prompts.ts` は re-export のみ

## 変更時

Desktop で回帰: サポレジ（表現）、おはよう・ポートフォリオ（Visualizer）、初級 BTC（トーン）
