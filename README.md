# art-lines

画家の作品と歴史を、展覧会のように流し見するサイト。いまの画家はレオナルド・ダ・ヴィンチ（19点）、フェルメール（36点）、ウジェーヌ・ブーダン（56点）。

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
| `src/pages/artists.astro` | 画家一覧。グループ（バロック、印象派など）ごとに、画家のバナーを並べる |
| `src/components/ArtistBanner.astro` | 画家一覧のバナー。絵を横長に切り抜き、出身の言語の名前を重ねる |
| `src/pages/leonardo/` | レオナルドの展示室（深緑のテーマ） |
| `src/pages/vermeer/` | フェルメールの展示室。演出は画家ごとに自由に作る |
| `src/pages/boudin/` | ブーダンの展示室（濃紺のテーマ） |
| `src/pages/works/` | 作品ページ（全画家共通）。直接開いたり共有したりするとき用 |
| `src/components/WorkDialog.astro` | 作品のダイアログ（全画家共通）。展示室で作品をクリックすると開く |
| `src/components/WorkDetail.astro` | 作品の画像とキャプション。作品ページとダイアログで共通 |
| `src/pages/credits.astro` | 画像クレジット |
| `src/content/movements/` | 画家のグループ。名前、時代、一行の解説、並び順、背景色、背景の演出 |
| `src/content/artists/` | 画家のデータ。章の名前と順番、グループ、バナーの設定もここ |
| `src/content/works/<画家>/` | 作品のデータ。1作品1ファイル |
| `src/assets/works/<画家>/` | 作品の画像（`npm run images` が保存する） |
| `src/styles/themes.css` | 色のテーマ。ページの色はここの変数だけを使う |
| `src/styles/fonts.css` | 画家の名前とグループの見出しに使うフォント |
| `src/lib/theme.ts` | サイト共通のテーマ（`siteTheme`）とテーマの一覧 |

## 色のテーマ

- サイト全体の色を変える：`src/lib/theme.ts` の `siteTheme` を書き換える（いまは `sumi`）
- 画家の展示室だけ変える：`<Base theme="navy">` のように指定する
- 使える名前：`sumi`（墨）、`charcoal`（チャコール）、`cool`（冷たい黒）、`green`（深緑）、`navy`（濃紺）、`bordeaux`（ボルドー）、`kuro`（黒）

## 画家を増やす

1. `src/content/artists/<画家>.json` を作る。グループ（`movement`）がまだなければ `src/content/movements/` に足す
2. `src/content/works/<画家>/` に作品のデータを作る
3. `npm run images` で画像を取得する
4. 画家一覧のバナーを決める（下の「画家一覧のバナー」）
5. `src/pages/<画家>/index.astro` に展示室を作る。色を変えたければ `<Base theme="...">` を指定する。作品へのリンクに `data-work={work.id}` を付け、`<WorkDialog works={works} />` を1つ置くとダイアログで開く

## 画家一覧のバナー

画家のデータに次を書く。

| 項目 | 内容 |
|---|---|
| `nameNative`、`lang` | 出身の言語での名前と、その言語（`nl`、`fr` など）。バナーに大きく出す |
| `font` | 名前のフォント。`src/styles/fonts.css` で読み込んだ名前を書く。足すときは `npm install @fontsource/<名前>` して、そこに `@import` を足す |
| `banner.work` | 使う作品（`vermeer/girl-with-a-pearl-earring` など）。切り抜くので、改変禁止の作品は使わない |
| `banner.layout` | `cover`（省略したとき）：絵を横幅いっぱいに敷く。`placed`：絵を縮めて置き、端をグループの背景へ溶かす。背景が暗い絵を暗いグループに置くと、闇から浮かび上がるように見える |
| `banner.position` | 絵のどこを見せるか。`横 縦` の割合で、縦は `0%` で上端、`100%` で下端。`placed` のときは、絵をバナーのどこに置くか（`100% 38%` なら右端） |
| `banner.zoom` | 拡大する倍率（省略すると1）。`position` の点を中心に拡大する。顔などに名前がかぶるとき、絵を寄せて空いたところを作る。`placed` のときは、絵の高さがバナーの高さの何倍か |
| `banner.width` | `placed` のときだけ。省略できる。絵の幅をバナーの幅の割合で決める（`50%` なら半分まで広がる）。書くと `zoom` の代わりにこちらを使う。スマホではバナーが細いので、同じ割合でも引いた構図になる |
| `banner.wide` | `placed` のときだけ。省略できる。PC幅（768px以上）でだけ使う `position` と `width`。スマホでは引き、PCではアップのように構図を変えるときに書く。`width` は `100%` を超えてもよい（はみ出した分は、バナーの左右の端で溶かす） |
| `banner.fade` | `placed` のときだけ。省略できる（1）。絵の上下をぼかす強さ。小さいほどぼかしが薄く、絵の上下まではっきり見える。左右のぼかしは変わらない |
| `banner.fill` | `placed` のときだけ。省略できる。書くと、絵のまわりをこの色で塗る |
| `banner.place` | 名前を置く場所。`top-left`、`top-right`、`bottom-left`、`bottom-right` |
| `banner.tone` | 名前の色。暗い絵の上は `light`、明るい絵の上は `dark` |

PCとスマホでは見える範囲が違うので、両方の幅で確かめる。

## 画家一覧のグループ

`src/content/movements/<グループ>.json` に書く。画家一覧には `order` の順に、展覧会の章のように I、II、III…と番号が振られて並ぶ。画家がいないグループは出ない。

| 項目 | 内容 |
|---|---|
| `name`、`nameEn` | 見出しの名前（バロック）と英語名（Baroque） |
| `period` | 時代（1600–1750） |
| `lead` | 見出しの下に添える一行の解説 |
| `theme` | 背景の色。色のテーマの名前 |
| `effect` | 省略できる。背景の演出。`spotlight`：上から光が差し、見出しの文字が右へ行くほど闇に沈む |

## 画像の利用条件

作品データの `rights.level` で区別している。

| 値 | 点数 | 意味 |
|---|---|---|
| `free` | 42 | CC0やパブリックドメイン、CC BY-SA。自由に使える（CC BY-SAはクレジットの表示が必要） |
| `noncommercial` | 13 | 非営利のみ。**広告や販売を始めるなら外す** |
| `commons` | 56 | 所蔵館は自由利用を認めていないか、条件を確認できていない。Wikimedia Commonsの「パブリックドメイン」の表記による |

- `rights.confirmed` が `false` の作品は、所蔵館の公式ページで条件をまだ確認していない
- ロンドンのナショナル・ギャラリーの3点（フェルメールの`young-woman-standing-at-a-virginal`、`young-woman-seated-at-a-virginal`、レオナルドの`virgin-of-the-rocks-london`）は改変禁止（CC BY-NC-ND）とされているので、切り抜きや加工をしない
- イタリアの美術館・教会にある作品（レオナルドのウフィツィ、アンブロジアーナ、パルマ、最後の晩餐など）は、パブリックドメインでも、イタリアの文化財法で営利目的の複製に所蔵館の許可が要るとされる。**広告や販売を始めるなら外すか、許可を取る**
- 画像はこのリポジトリのコードとは別の扱い。再利用するときは作品ごとの条件に従う
