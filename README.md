# 黄金リールの王国
スロットで兵士を召喚し、自動戦闘で城門を守るゲーム(第2段階:吸収・昇格・陣営・ショップ・コア、10ウェーブ)。

- 数値の調整:`data/` の中の数字を変える
- 絵の差し替え:`images/` に画像を入れ、`data/art.js` に場所を書く(絵の本体は `js/figures.js` と `js/figures2.js`)
- 確認:`node tests/rules.cjs`(ルール)、`node tools/sim.cjs 1000`(自動プレイ)、`python tests/ui.py 844 390 保存先`(画面)
- ファイルを直して公開するときは、`index.html` の `?v=` の番号を1つ上げる
- 横画面用。縦に持つと画面ごと90度回る。文字は DotGothic16(`fonts/OFL.txt`)
