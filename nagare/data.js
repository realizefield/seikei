/* =========================================================
   流れで覚える政治・経済（高認・共通テスト対策） ― 共通データ
   単元は units/seNN.js に1ファイルずつ。node build.js で index.html ができます。
   書き方：[[語句]]=赤シート語句 / [[表示=見出し語]] / {漢字:よみ} / **太字**
   各カード：h 見出し / viz 図 / lines [[読み上げる文, 図の状態], …] / point / exam / talk
   （1文ごとに図が動き、その文の重要語句がポップで出ます）
   4択：c の最初が正解（表示時にシャッフル）。t:"k" は共通テスト類題。組合せなど順番固定は fixed:1 と a:正解番号(0から)
   ========================================================= */
const UNITS = [];
const TERMS = {};
const GROUPS = [
  ["市場と物価", u => u.no === 23 || u.no === 24],
  ["金融・財政", u => u.no === 25 || u.no === 26],
  ["国民所得", u => u.no === 27],
  ["国際経済", u => u.no === 34 || u.no === 35]
];
/* 用語を短く書くための道具：[見出し, よみ, 種類, 説明] */
const T = list => list.forEach(([k, r, c, d, tip]) => { TERMS[k] = { r, c, d }; if (tip) TERMS[k].tip = tip; });
/* 読み上げ用の文（ページと tools/gen-audio.js で共通） */
const VOICE = {
  say(x) {
    const st = s => s.replace(/\{([^:{}]+):[^{}]+\}/g, "$1").replace(/\*\*/g, "");
    const rd = a => { const [t, k] = a.split("="); return !k && TERMS[st(t)] ? TERMS[st(t)].r : t; };
    return x.replace(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g, (m, a, b) => rd(a || b))
      .replace(/\{([^:{}]+):([^{}]+)\}/g, "$2").replace(/\*\*/g, "")
      .replace(/GDP/g, "ジーディーピー").replace(/GNI/g, "ジーエヌアイ").replace(/GNP/g, "ジーエヌピー").replace(/NNP/g, "エヌエヌピー").replace(/NI/g, "エヌアイ")
      .replace(/×/g, "かける").replace(/÷/g, "わる").replace(/[＝=]/g, "は、").replace(/＋/g, "たす").replace(/[－−]/g, "ひく").replace(/→/g, "、")
      .replace(/[「」『』（）()【】]/g, " ").replace(/[〜～]/g, "から");
  }
};
