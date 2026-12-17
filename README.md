# VIVOBAREFOOT Thailand — Barefootinc LP

VIVOBAREFOOT のタイ取扱いランディングページ。
本番: https://vivobarefoot-lp.vercel.app/

- リポジトリ: `BFT-Share/vivobarefoot-lp`
- ホスティング: Vercel / チーム **SHIMA's projects** (`shima-s-projects2`)
- フレームワーク: Vite + React

## 編集して本番に出すまで

```bash
npm install          # 初回のみ
npm run dev          # http://localhost:5173 で確認しながら編集
npm run lint
npm run build        # 本番と同じビルドが通るか確認
```

問題なければ `main` に push します。

```bash
git add -A
git commit -m "変更理由を書く"
git push origin main
```

push で本番に出ない場合は CLI から手動で出します。

```bash
npx vercel --prod --yes --scope shima-s-projects2
```

> 初回は `npx vercel link --yes --scope shima-s-projects2 --project vivobarefoot-lp`
> でローカルをプロジェクトに紐付けてください。

## どこを直すと何が変わるか

| ファイル | 中身 |
|---|---|
| `src/data/lineup.js` | Lineup の商品名・**価格**・カラー・性別・商品コード・説明。全取扱いカラーのカタログ |
| `src/data/stock.js` | **店舗別の在庫**（商品コード → EUサイズ → 足数）。ここにある分だけが Lineup に出ます |
| `src/data/stores.js` | 2店舗（K Village / Central Ladprao）の住所・営業時間・電話・行き方・地図・フロアマップ、共通のLINE/SNS |
| `src/lib/nav.js` | ナビ項目と、旗艦店だけを指す箇所のための `STORE` / `HOURS` |
| `src/components/` | 各セクション（Hero / Lineup / Store / LineButton / FAQ / Footer など） |
| `src/App.css` | 全スタイル。デザイントークンは `src/index.css` |
| `public/img/` | ヒーロー、タイル、サイズチャート、フロアマップ（`store-map.jpg` = K Village / `store-map-clp.jpg` = Central Ladprao） |
| `public/lineup/` | Lineup の商品写真。`<商品コード>_side/pair/back/inside.jpg` |

## 在庫の更新

Lineup は「どちらかの店舗の棚にある分」だけを出します。各カラーの定価の横に
在庫のある店舗タグ（K Village / Central LP）が付き、その下に店舗ごとの残りサイズが並びます。
元データは Zort 連携の在庫ダッシュボード。

1. https://bft-stock.vercel.app/#vivo を開く（Vivo タブ）
2. **K Village** 列と **Central LP** 列を、モデル / カラー / サイズごとに読む
3. `src/data/stock.js` の `STOCK` を書き換え、`STOCK_AS_OF` を読んだ日付にする
   - キーは商品コード。`209xxx` = レディース、`309xxx` = メンズ
   - そのコードが `src/data/lineup.js` に無いカラーだったら、先に lineup.js へ追加する
     （写真は `public/lineup/<商品コード>_side|pair|back|inside.jpg`）
4. `npm run build` で通ることを確認

在庫 0 のカラーは自動的に Lineup から消えます（データを消す必要はありません）。

## 気をつけること

- **価格を直すときは `src/data/lineup.js` だけ**。Lineup の表示は全てここを参照しています。
- **在庫を直すときは `src/data/stock.js` だけ**。日付 `STOCK_AS_OF` も必ず一緒に直すこと
  （ページに「as of ...」と出ます）。
- 見出しは Oswald、本文は IBM Plex Sans Condensed。本家 vivobarefoot.com の Knockout に
  字幅を実測して合わせたものなので、フォントを変えると全体の印象が変わります。
- 写真は VIVOBAREFOOT のブランドハブ由来。**タイで取り扱っていないモデル**が写ったカットは
  原則使わない方針です（SELECT BY ACTIVITY の TRAIL のみ例外）。
