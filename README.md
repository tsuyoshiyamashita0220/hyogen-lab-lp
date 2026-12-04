# HYOGEN LAB 408｜縦型CM制作LP

「指が、止まる。」— メモ1枚から、お店の魅力を30秒の縦型CMに。
表現科学研究所 HYOGEN LAB 408 の縦型CM制作サービスのランディングページです。

- 外部ライブラリなしの静的サイト（HTML / CSS / JavaScript）
- そのまま GitHub Pages・Netlify・Vercel・Cloudflare Pages などで公開可能
- 詳しい設計・レビュー・テスト結果は [docs/REPORT.md](docs/REPORT.md)

## ファイル構成

```
index.html
assets/css/style.css
assets/js/main.js        ← 公開前の設定（CONFIG）
assets/fonts/            ← Zen Maru Gothic / Yomogi / Montserrat のサブセット（SIL OFL、ライセンス同梱）
assets/media/            ← CM動画・ポスター・比較画像・OGP画像・favicon
docs/REPORT.md           ← 実装報告（会議要約・変更点・レビュー・テスト・公開前設定）
```

## ローカルで確認する

```bash
python3 -m http.server 8000
# http://localhost:8000 を開く
```

## 公開前に設定すること

`assets/js/main.js` の先頭にある `CONFIG` を編集します。

| 項目 | 内容 |
|---|---|
| `formEndpoint` | フォームの送信先URL（例：Formspree）。空の間は、入力内容を入れたメール作成画面を開きます（`mail` 宛て） |
| `tel` / `mail` | 公開する電話番号・メールアドレス（設定済み：093-287-4979 ／ atoriegin@gmail.com） |
| `privacyUrl` | プライバシーポリシーのURL |
| `acceptFiles` | 送信先が添付ファイルを受け取れる場合だけ `true` |
| `showSetupNotes` | 公開時は `false`（黄色い「公開前に設定」の注意書きを消す） |

あわせて、次のことも行ってください。

- 独自ドメインに移す場合は、`index.html` の canonical / og:url / og:image を新しいURLに書き換える（現在は GitHub Pages のURL）
- 映像に映っている方の肖像の許諾を確認する
- 医療・健康関連の広告表現について、最終確認を専門家に依頼する

## GitHub Pages で公開する場合

Settings → Pages → Branch を `main`、フォルダを `/ (root)` にして保存します。

## ライセンス・権利

- フォント：SIL Open Font License 1.1（`assets/fonts/OFL-*.txt`）
- 映像・画像：ひびきのカイロプラクティック フォレオ店様の制作事例として掲載しています。無断での転載・二次利用はできません。
- コード：© HYOGEN LAB 408 表現科学研究所
