# 灯守りリール
スロットで仲間を呼び、自動戦闘で灯台を守るゲーム(第1段階:10ウェーブ)。

- 数値の調整:`data/` の中の数字を変える
- 絵の差し替え:`images/` に画像を入れ、`data/art.js` の `img` に場所を書く
- 確認:`node tests/rules.cjs`(ルール)、`node tools/sim.cjs 1000`(自動プレイ)、`python tests/ui.py 390 844 保存先`(画面)
- ファイルを直して公開するときは、`index.html` の `?v=` の番号を1つ上げる
