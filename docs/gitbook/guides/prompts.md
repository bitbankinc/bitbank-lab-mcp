---
description: 何を聞けばいいかわからないときの、用意されたプロンプト集
---

# 何を聞けばいい？（プロンプト集）

このMCPサーバーでは、よく使う分析を **プロンプト** として用意しています。クライアントのメニューから選んで使います。同じ内容を plugin の **Skill** としても同梱しており、plugin を入れると、普通の質問でも使われます（どの JPY 建てペアでも可）。

全 **9 種**（Public 8 + Private 1）です。Private プロンプトは API キーを設定した場合のみ表示されます。

{% hint style="info" %}
**初めての方へ**: まずは初級（🔰）の「BTCの価格を分析して」から試すのがおすすめです。専門用語を避けて、ゲージや絵文字でわかりやすく説明します。
{% endhint %}

## 初級（3 種）

専門用語を避け、わかりやすい言葉で説明します。視覚的なゲージや絵文字を活用します。

| プロンプト名 | Skill | 主な使用ツール | 概要 |
| --- | --- | --- | --- |
| 🔰 BTCの価格を分析して | `beginner-price-analysis` | `get_candles`, `analyze_market_signal`, `analyze_indicators` | 価格動向とトレンドを RSI・移動平均・一目で初心者向けに説明 |
| 🔰 ETHの価格を分析して | `beginner-price-analysis` | `get_candles`, `analyze_market_signal`, `analyze_indicators` | ETH 版。構成は BTC 版と同じ |
| 🔰 今注目のコインは？ | `trending-coins` | `analyze_currency_strength` | 強弱スコア・24h変化率・出来高の上位をランキング表示 |

**出力構成（BTC/ETH 分析）**: 1. 市場の動き → 2. 3つの主要指標 → 3. 関係性 → 4. 今後の注目点 → 5. まとめ

## 中級（5 種）

専門用語を適切に使用し、数値と根拠を明確に提示します。複数ツールを組み合わせた総合分析です。

| プロンプト名 | Skill | 主な使用ツール | 概要 |
| --- | --- | --- | --- |
| 中級：主要指標でBTCを分析して | `indicator-analysis` | `analyze_indicators` | RSI / MACD / BB / 一目 / SMA を一括取得し総合分析 |
| 中級：BTCのフロー分析をして | `order-flow-analysis` | `get_flow_metrics`, `get_transactions` | CVD・Aggressor Ratio・スパイクから短期モメンタムを分析（デイトレ〜短期スイングの地合い確認用） |
| 中級：BTCのパターン分析をして | `chart-pattern-analysis` | `detect_patterns`, `analyze_candle_patterns` | 完成済み＆形成中チャートパターン＋ローソク足パターンを統合検出 |
| 中級：BTCのサポレジを分析して | `support-resistance-analysis` | `analyze_support_resistance`, `get_orderbook`, `analyze_sma_snapshot` | 過去90日の反応と現在の板・圧力を統合してサポレジ強度を評価 |
| 🌅 おはようレポート | `morning-report` | `get_ticker`, `get_candles`, `analyze_market_signal` | 価格＋前日比(24h)・ミニスパークライン・地合い1行をサッと把握する軽量レポート（Visualizer / HTML） |

## Private（1 種）

`BITBANK_API_KEY` + `BITBANK_API_SECRET` 設定時のみ表示されます。Skill（`portfolio-report`）は常に表示され、キーが無いときは設定方法を案内します。

| プロンプト名 | Skill | 主な使用ツール | 概要 |
| --- | --- | --- | --- |
| 💼 ポートフォリオ分析レポート | `portfolio-report` | `analyze_my_portfolio` | 保有資産・月初比/年初比パフォーマンス・構成比・テクニカル分析を視覚化（Visualizer / HTML） |

## 使い方

Claude Desktop などのクライアントのプロンプトのメニューから、プロンプト名を選びます。

plugin を入れている場合は、普通に質問するだけで対応する Skill が使われます（導入は [Plugin 導入](../getting-started/plugin-clients.md)）。

```text
ETH はどこで止まりそう？
```

{% hint style="warning" %}
全てのプロンプトは参考情報です。投資判断はご自身の責任で行ってください。
{% endhint %}
