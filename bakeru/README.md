# 化けるLP。｜HYOGEN LANDING PAGE

表現科学研究所 HYOGEN LAB 408 の戦略型ランディングページ制作サービスのサイトです。
GitHub Pages でそのまま公開できる静的サイトで、外部ライブラリは使っていません。

- `CONTENT_MAP.md`：参照サイトの営業構造と、各セクションの対応表
- `QA_REPORT.md`：3専門家の審査、テスト結果、未確認の項目

## ファイル構成

```
index.html
assets/css/style.css
assets/js/config.js     ← 価格・連絡先・運営情報・制作実績の設定
assets/js/main.js
assets/images/          ← WebP画像・OGP画像・favicon
assets/media/           ← 実績動画（クリックしたときだけ読み込み）
assets/fonts/           ← Zen Kaku Gothic New／Archivo のサブセット（SIL OFL、ライセンス同梱）
CONTENT_MAP.md / QA_REPORT.md
```

すべて相対パスで書いているため、GitHub Pages のサブディレクトリ（`/リポジトリ名/` や `/bakeru/`）でも動作します。

## 手元で確認する

```bash
python3 -m http.server 8000
# http://localhost:8000 を開く
```

## 公開前に確認・設定すること（未承認・仮設定の一覧）

| 項目 | 現在の状態 | 対応 |
|---|---|---|
| **料金** | 未承認。公開版は「個別お見積もり」と表示 | 承認後、`config.js` の `pricing.approved` を `true` にする。社内プレビューで仮価格（550,000円〜）を見るときだけ `showProvisional: true` |
| **フォームの送信先** | 未接続。送信ボタンでメール作成画面が開く方式（画面にも明記） | Formspree などのPOST先を `contact.formEndpoint` に設定 |
| **所在地** | 「福岡県北九州市」までを表示 | 正式な住所が決まったら `company.address` を変更 |
| **公式Webサイト** | 非表示 | `company.website` にURLを入れると表示 |
| **canonical / OGP** | GitHub Pages のURL（…/hyogen-lab-lp/bakeru/）で設定済み | 独自ドメインに移す場合は `index.html` 冒頭のURLを書き換える |
| **制作実績** | ひびきのカイロ様の事例（掲載了承済み）3件と、自社制作物2件 | 新しい実績は `config.js` の `works` に追加。`approved: true` のものだけ表示される |
| **方法論の名称** | HYOGEN BLUEPRINT／C.O.R.E. Writing Method／HYOGEN EVAL／MULTIMODAL EXPRESSION／EXPRESSION TEST | 名称と説明文が実態と合っているか確認。HYOGEN EVAL は「研究開発中」と明記している |
| **集客戦略の対応区分** | 「制作対応／設計・提案／外部連携」に分けて表示 | 実際の提供体制と合っているか確認（`index.html` の SECTION 03） |
| **FAQ** | 制作期間・修正範囲などは断定せず「ご相談時にご案内」と記載 | 条件が確定したら具体的に書き換え |
| **記事一覧** | なし | 参照サイトにあるコラム・記事の枠は、記事ができてから追加を推奨 |

## 権利

- フォント：SIL Open Font License 1.1（`assets/fonts/OFL-*.txt`）
- イラスト（assets/images/illust/）：ご提供いただいた素材10点。権利・利用条件はご提供元の規約に従ってください。
- ピクトグラム：Lucide Icons（ISC License、`assets/LICENSE-lucide.txt`）
- 映像・画像：ひびきのカイロプラクティック フォレオ店様の制作事例（掲載了承済み）と自社制作物。無断での転載・二次利用はできません。
- 参照サイト（x-buzz.co.jp/lp/）からは構成と役割だけを参考にしました。文章・画像・ロゴ・コードは使っていません。
