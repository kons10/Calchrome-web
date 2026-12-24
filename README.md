# Fluent Material Calc

Material Design 3（`@material/web`）と Windows 電卓風レイアウト（Fluent Design）を組み合わせた、ビルド不要の静的 Web 電卓アプリケーションです。

- **デモサイト**: [https://gcalc.pages.dev](https://gcalc.pages.dev)
- **最新リリース**: [v1.0](https://github.com/kons10/Fluent-Material-Calc/releases/tag/v1.0)

## 主な機能

- **標準電卓**: 四則演算、`%`（パーセント）、`±`（符号反転）、`1/x`（逆数）、`x²`（2乗）、`√`（平方根）、`C` / `CE` / `Backspace`、小数点入力、最大 15 桁の入力制限
- **高精度計算**: `mathjs` の 64 桁精度 `BigNumber` を使用
- **履歴・メモリ機能**: 計算履歴（最大 50 件の保存・復元）とメモリ（`MC` / `MR` / `M+` / `M-` / `MS`、一覧表示および個別削除）
- **13 種類の単位・通貨換算**:
  - 通貨、体積、長さ、質量、温度、エネルギー、面積、速度、時間、仕事率、データ量、圧力、角度
  - 温度と角度は負数入力に対応
  - データ量は 10 進（`kB` / `MB` / `GB` / `TB`）と 2 進（`KiB` / `MiB` / `GiB` / `TiB`）の換算およびヒント表示に対応
- **為替レート換算**: [Frankfurter v2 API](https://api.frankfurter.dev/v2) からレートを取得し、主要 27 通貨（`USD`, `JPY`, `EUR`, `GBP`, `CNY`, `TWD`, `KRW` など）を優先表示（API 応答に含まれる追加通貨も利用可能）。レートは `localStorage` に 1 時間キャッシュし、取得失敗時は古いキャッシュへフォールバック
- **テーマ・多言語対応**:
  - テーマ: `system` / `light` / `dark`（初期描画時のチラつき防止のため `<head>` で即時適用）
  - 言語: `system` / `en` / `ja` / `zh-CN` / `zh-TW` / `ko`
- **オフライン利用（任意切替）**: 設定画面から Service Worker（`sw.js`）によるオフラインキャッシュを有効・無効化可能
- **キーボード操作対応**: 数字・演算子・`Enter` / `=`・`Backspace`・`C`・`%`・`Escape` などの入力に対応
- **親ウィンドウ連携**: iframe 埋め込み時、`postMessage`（`type: 'calculator'`, `action: 'update'`）で計算状態を通知

## 技術構成

`package.json` やバンドラーを使わず、ブラウザの ES Modules と `importmap` で直接動作する静的構成です。

- **UI コンポーネント**: `@material/web`（`https://esm.run/@material/web/all.js`）
- **計算エンジン**: `mathjs`（`https://esm.sh/mathjs`）
- **フォント・アイコン**: Google Fonts（`Roboto`、`Material Symbols Outlined`）
- **為替レート API**: Frankfurter v2 API（`https://api.frankfurter.dev/v2`）
- **永続化**: `localStorage`
- **オフラインキャッシュ**: Service Worker + Cache API（`calchrome-offline-v1`）

### `localStorage` 保存キー

| キー名 | 用途 |
| --- | --- |
| `calchrome_history_v1` | 計算履歴（最大 50 件） |
| `calchrome_memory_v1` | メモリ保存値 |
| `calchrome_theme_v1` | テーマ設定（`system` / `light` / `dark`） |
| `calchrome_lang_v1` | 言語設定（`system` / `en` / `ja` / `zh-CN` / `zh-TW` / `ko`） |
| `calchrome_offline_v1` | オフライン利用の有効/無効設定 |
| `calchrome_fx_v2` | 為替レートのキャッシュ（有効期限 1 時間） |

## 使い方・ローカル実行

ES Modules や Service Worker を使用しているため、`file://` で直接開くのではなくローカル HTTP サーバー経由で配信してください。

```bash
git clone https://github.com/kons10/Fluent-Material-Calc.git
cd Fluent-Material-Calc
python3 -m http.server 8000
```

起動後、ブラウザで `http://localhost:8000` にアクセスします。ビルド手順は不要です。

## キーボードショートカット

| キー | 動作（標準電卓） | 動作（単位・通貨換算） |
| --- | --- | --- |
| `0`–`9` | 数字入力 | 数字入力 |
| `.` | 小数点入力 | 小数点入力 |
| `+`, `-`, `*`, `/`（または `x`） | 演算子入力 | `-` は負数許可カテゴリで符号反転 |
| `Enter` / `=` | 計算実行 | — |
| `Backspace` | 1 文字削除 | 1 文字削除 |
| `c` / `C` | オールクリア（`C`） | — |
| `%` | パーセント計算 | — |
| `Escape` | メニュー・パネルを閉じる / クリア | メニュー・パネルを閉じる / `CE` |

## オフラインキャッシュの対象

`sw.js` では、自前の 19 ファイル（HTML / CSS / JS モジュール / 5 言語ファイル）をプリキャッシュし、外部リソースのうち以下のみキャッシュします。

- **キャッシュ対象ホスト**: `fonts.googleapis.com`, `fonts.gstatic.com`, `esm.run`, `cdn.jsdelivr.net`, `esm.sh`
- **ネットワーク専用ホスト**: `api.frankfurter.dev`

## ファイル構成

| パス | 役割 |
| --- | --- |
| `index.html` | メイン HTML |
| `sw.js` | Service Worker（オフラインキャッシュ） |
| `mwc.js` | Material Web 関連ファイル |
| `styles/tokens.css`, `styles/app.css` | デザイントークン定義・アプリ全体のスタイル |
| `src/main.js` | アプリのエントリーポイント |
| `src/core/math.js` | `mathjs`（`BigNumber`）初期化・数値整形 |
| `src/core/storage.js` | `localStorage` 読み書き・キー定義 |
| `src/core/currency.js` | Frankfurter v2 レート取得・キャッシュ |
| `src/core/offline.js` | オフライン利用の制御 |
| `src/core/i18n.js` | 多言語解決・翻訳取得 |
| `src/core/i18n/` | 言語別ファイル（`en.js`, `ja.js`, `ko.js`, `zh-CN.js`, `zh-TW.js`） |
| `src/modes/standard.js` | 標準電卓ロジック |
| `src/modes/converter.js` | 13 カテゴリの単位・通貨換算ロジック |
| `src/modes/settings.js` | 設定画面（テーマ・言語・オフライン） |
| `src/ui/history-panel.js` | 履歴・メモリパネル UI |
| `.docs/material/` | 関連資料 |

## ライセンス

現在、リポジトリルートに独立した `LICENSE` ファイルは配置されていません。公開・再利用にあたってライセンスを明示したい場合は、`LICENSE` ファイルの追加を検討してください。
