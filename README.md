# art-lines

画家の作品と歴史を、展覧会のように流し見するサイト。いまの画家はフェルメール（36点）とウジェーヌ・ブーダン（54点）。

公開先：https://kame-aki.github.io/art-lines/

## はじめに（GitHubで1回だけ）

1. Settings → Pages → Source を「GitHub Actions」にする
2. Actions → 「画像を取得」 → Run workflow を押す。画像が追加され、続けてサイトも公開される

## 手元で動かす

Node.js 22.23.4 以上が必要。

```sh
npm install
npm run images   # 画像を取得（まだない分だけ）
npm run dev      # http://localhost:4321/art-lines/
```

## 構成

| 場所 | 内容 |
|---|---|
| `src/pages/index.astro` | エントランス |
| `src/pages/artists.astro` | 画家一覧 |
| `src/pages/vermeer/` | フェルメールの展示室。演出は画家ごとに自由に作る |
| `src/pages/boudin/` | ブーダンの展示室（濃紺のテーマ） |
| `src/pages/works/` | 作品ページ（全画家共通）。直接開いたり共有したりするとき用 |
| `src/components/WorkDialog.astro` | 作品のダイアログ（全画家共通）。展示室で作品をクリックすると開く |
| `src/components/WorkDetail.astro` | 作品の画像とキャプション。作品ページとダイアログで共通 |
| `src/pages/credits.astro` | 画像クレジット |
| `src/content/artists/` | 画家のデータ。章の名前と順番もここ |
| `src/content/works/<画家>/` | 作品のデータ。1作品1ファイル |
| `src/assets/works/<画家>/` | 作品の画像（`npm run images` が保存する） |
| `src/styles/themes.css` | 色のテーマ。ページの色はここの変数だけを使う |
| `src/lib/theme.ts` | サイト共通のテーマ（`siteTheme`）とテーマの一覧 |

## 色のテーマ

- サイト全体の色を変える：`src/lib/theme.ts` の `siteTheme` を書き換える（いまは `sumi`）
- 画家の展示室だけ変える：`<Base theme="navy">` のように指定する
- 使える名前：`sumi`（墨）、`charcoal`（チャコール）、`cool`（冷たい黒）、`green`（深緑）、`navy`（濃紺）、`bordeaux`（ボルドー）

## 画家を増やす

1. `src/content/artists/<画家>.json` を作る
2. `src/content/works/<画家>/` に作品のデータを作る
3. `npm run images` で画像を取得する
4. `src/pages/<画家>/index.astro` に展示室を作る。色を変えたければ `<Base theme="...">` を指定する。作品へのリンクに `data-work={work.id}` を付け、`<WorkDialog works={works} />` を1つ置くとダイアログで開く

## 画像の利用条件

作品データの `rights.level` で区別している。

| 値 | 点数 | 意味 |
|---|---|---|
| `free` | 13 | CC0やパブリックドメイン。自由に使える |
| `noncommercial` | 9 | 非営利のみ。**広告や販売を始めるなら外す** |
| `commons` | 14 | 所蔵館は自由利用を認めていないか、条件を確認できていない。Wikimedia Commonsの「パブリックドメイン」の表記による |

- `rights.confirmed` が `false` の作品は、所蔵館の公式ページで条件をまだ確認していない
- ロンドンの2点（`young-woman-standing-at-a-virginal`、`young-woman-seated-at-a-virginal`）は改変禁止（CC BY-NC-ND）とされているので、切り抜きや加工をしない
- 画像はこのリポジトリのコードとは別の扱い。再利用するときは作品ごとの条件に従う
