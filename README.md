# 黄金リールの王国
スロットで兵士を召喚し、自動戦闘で城門を守るゲーム。6ステージ×イージー(10)/ノーマル(20)/ハード(30ウェーブ)とエンドレス。クリスタルで138項目のスキルツリーを解放する。

- 数値の調整:`data/` の中の数字を変える(敵の伸びは `config.js`、ステージと難易度は `waves.js`、スキルツリーは `tree.js`、攻撃範囲は `units.js` と `enemies.js`、覚醒は `growth.js`、刻印・宝具・願い石・扉・実績は `mystic.js`、上級の出る割合は `config.js` の `advOdds`、昇格するLvは `units.js` の `DATA.promote`)
- 刻印:通常・上級・道化師の13種は `mystic.js` の `DATA.marks`。強敵とボスへの効きは `DATA.markBig`(毒は 0.15)、ステージ別の難しさの微調整は `waves.js` の `tune`
- 絵の差し替え:`images/` に画像を入れ、`data/art.js` に場所を書く(ここに書いた画像はオフライン用にも保存される)。画像が読めないときは、敵などは `js/figures*.js`、仲間47職は `js/heroes*.js` の絵を使う
- 仲間の画像 `images/units/` と敵の画像 `images/foes/` は、PixelLab で作った絵から `python3 tools/pixellab/cut.py` と `cut_foes.py` で切り出す。リールの絵柄は `icons.py`、道具・宝具・コア・願い石・刻印は `items.py` で描く。6ステージの背景は `js/forest.js`
- 画面の見た目:タイトルの絵・ステージの小さな絵・勝敗の場面は `js/title.js`、枠と色は `css/theme.css`(`style.css` のあとに読む)、矢と魔法は `js/shots.js`(見た目だけで、ダメージの計算は `js/battle.js`)
- 攻撃と歩きの動き:絵は `tools/motion/` で作り、`python3 tools/motion/make.py` で `images/motion/` と `data/motion.js` に書き出す。ゲームでの見せ方は `js/motion.js`(見た目だけ)
- 確認:`node tests/rules.cjs` と `node tests/rules2.cjs`(ルール)、`node tests/marks.cjs`(刻印13種がIとVで説明どおりか)、`node tests/move.cjs`(仲間の動き方)、`node tests/place.cjs`(自由な配置と前後の順番)、`python tests/shots.py`(矢と魔法が必ず当たって見えるか、見た目で戦闘の結果が変わらないか)、`python tests/motion.py`(歩きの絵が全員に出るか、攻撃の絵とダメージの瞬間が1・2・4倍速で合うか、敵全員の攻撃とボスの登場・撃破が出るか)、`node tools/bosses.cjs - 100`(ボスへの刻印の効き)、`node tools/sim.cjs 1000 0 normal 15`(自動プレイ。回数・ステージ番号0〜5・難易度・解放した項目の数)、`node tools/sim.cjs 40 campaign`(最初から順に進める遊び方)、`python tests/ui.py 844 390 保存先`(画面)
- ファイルを直して公開するときは、`index.html` の `?v=` の番号を1つ上げる(オフライン用の保存も入れ替わる)
- 横画面用。縦に持つと画面ごと90度回る。文字は DotGothic16(`fonts/OFL.txt`)。新しい漢字を使うときは書体に字があるか確かめる
