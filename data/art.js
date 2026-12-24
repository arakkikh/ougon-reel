// 絵の差し替え。images フォルダの画像を使う。読み込めないとき、または null のときは js/figures*.js と js/heroes*.js の絵を使う。
// 仲間の画像は 48×48 の透過PNG(足の裏は下から2マス目、体は横の真ん中)。作り方は tools/pixellab/ を参照。
// ここに書いた画像は、オフライン用にも自動で保存される(sw.js がこのファイルを読む)
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.art = {
  // 仲間47職
  senshi: 'images/units/senshi.png', heishi: 'images/units/heishi.png', kishi: 'images/units/kishi.png', kaizoku: 'images/units/kaizoku.png',
  kaizokuou: 'images/units/kaizokuou.png', yumi: 'images/units/yumi.png', crossbow: 'images/units/crossbow.png', longbow: 'images/units/longbow.png',
  ranger: 'images/units/ranger.png', marksman: 'images/units/marksman.png', yari: 'images/units/yari.png', halberd: 'images/units/halberd.png',
  konoe: 'images/units/konoe.png', raider: 'images/units/raider.png', muhou: 'images/units/muhou.png', mahou: 'images/units/mahou.png',
  hexer: 'images/units/hexer.png', archhexer: 'images/units/archhexer.png', healer: 'images/units/healer.png', bishop: 'images/units/bishop.png',
  kihei: 'images/units/kihei.png', charger: 'images/units/charger.png', heavycav: 'images/units/heavycav.png', axecav: 'images/units/axecav.png',
  outlawcav: 'images/units/outlawcav.png', kettou: 'images/units/kettou.png', koutei: 'images/units/koutei.png', kenseitei: 'images/units/kenseitei.png',
  veteran: 'images/units/veteran.png', shogun: 'images/units/shogun.png', gravekeep: 'images/units/gravekeep.png', deathknight: 'images/units/deathknight.png',
  gunner: 'images/units/gunner.png', cannoneer: 'images/units/cannoneer.png', abysspear: 'images/units/abysspear.png', abysslord: 'images/units/abysslord.png',
  arcanist: 'images/units/arcanist.png', archsage: 'images/units/archsage.png', ghostcav: 'images/units/ghostcav.png', hadesrider: 'images/units/hadesrider.png',
  wingblade: 'images/units/wingblade.png', seraph: 'images/units/seraph.png', doukeshi: 'images/units/doukeshi.png', ferret: 'images/units/ferret.png',
  ringmaster: 'images/units/ringmaster.png', trickster: 'images/units/trickster.png', illusionist: 'images/units/illusionist.png',
  // リールの絵柄
  sy_senshi: 'images/icons/senshi.png',
  sy_yumi: 'images/icons/yumi.png',
  sy_yari: 'images/icons/yari.png',
  sy_mahou: 'images/icons/mahou.png',
  sy_kihei: 'images/icons/kihei.png',
  sy_kettou: 'images/icons/kettou.png',
  sy_wild: 'images/icons/wild.png',
  // 敵
  goblin: null, wolf: null, orc: null, thief: null, slinger: null, shaman: null, sapling: null, boar: null, treant: null,
  // ライフの印
  life: null
};
