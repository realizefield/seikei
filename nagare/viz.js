/* 図の部品：VIZ[種類] = { html(viz), draw(el, 状態, viz), init?(el, viz) }  解説の1文ごとに draw が呼ばれます */
const VIZ = (() => {
  const Q = (e, s) => e.querySelector(s);
  const msg = (e, t) => { Q(e, ".simmsg").innerHTML = t; };
  const svg = (h, inner) => `<svg viewBox="0 0 360 ${h}" role="img">${inner}</svg>`;
  const tx = (x, y, s, o = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" ${o}>${s}</text>`;
  const box = (x, y, w, h, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${on ? "#d6ecff" : "#fff"}" stroke="${on ? "#0b84e0" : "#c9ddf0"}" stroke-width="${on ? 3 : 1.5}"/>`;
  const range = (label, min, max, step, val) => `<label class="rng">${label}<input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  const bar = (x, base, v, k, w, col) => `<rect x="${x}" y="${v >= 0 ? base - v * k : base}" width="${w}" height="${Math.abs(v * k)}" rx="4" fill="${col}"/>`;

  /* 需要・供給曲線 */
  const X = q => 40 + q * 2.6, Y = p => 225 - p * 2;
  function sdDraw(el, s) {
    const d = s.d || 0, sh = s.s || 0;
    const line = (f, col, name, w, dash) => { let pts = []; for (let q = 0; q <= 110; q += 2) { const p = f(q); if (p >= 0 && p <= 105) pts.push(`${X(q)},${Y(p)}`); }
      const e = pts[pts.length - 1].split(",");
      return `<polyline points="${pts.join(" ")}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? 'stroke-dasharray="5 5"' : ""}/>` + (name ? tx(+e[0] + 6, +e[1] - 4, name, `style="fill:${col}"`) : ""); };
    let g = `<path d="M40,8V225H350" fill="none" stroke="#567" stroke-width="1.5"/>` + tx(22, 16, "価格") + tx(336, 242, "数量");
    if (d) g += line(q => 100 - q, "#f4a3a3", "", 2, 1);
    if (sh) g += line(q => q, "#9cc7f0", "", 2, 1);
    if (!s.only || s.only === "d") g += line(q => 100 + d - q, "#d6333f", d ? "D′" : "D", s.hl === "d" ? 5 : 3);
    if (!s.only || s.only === "s") g += line(q => q - sh, "#0b6fc4", sh ? "S′" : "S", s.hl === "s" ? 5 : 3);
    let m = "D＝需要曲線（赤）、S＝供給曲線（青）";
    const qe = (100 + d + sh) / 2, pe = qe - sh;
    if (s.eq) { g += `<path d="M40,${Y(pe)}H${X(qe)}V225" fill="none" stroke="#2f7d5b" stroke-dasharray="3 4"/><circle cx="${X(qe)}" cy="${Y(pe)}" r="6" fill="#2f7d5b"/>` + tx(20, Y(pe) + 4, Math.round(pe)) + tx(X(qe), 239, Math.round(qe));
      m = `均衡価格 <b>${Math.round(pe)}</b>　均衡数量 <b>${Math.round(qe)}</b>`; }
    if (s.price != null) {
      const p = s.price, qd = 100 + d - p, qs = p + sh;
      g += `<line x1="40" x2="345" y1="${Y(p)}" y2="${Y(p)}" stroke="#e69500" stroke-width="2.5"/>` + tx(20, Y(p) - 6, p, 'style="fill:#b36b00"');
      if (!s.only || s.only === "d") g += `<circle cx="${X(qd)}" cy="${Y(p)}" r="5" fill="#d6333f"/>`;
      if (!s.only || s.only === "s") g += `<circle cx="${X(qs)}" cy="${Y(p)}" r="5" fill="#0b6fc4"/>`;
      m = s.only === "d" ? `価格 ${p} → 需要量 <b>${qd}</b>` : s.only === "s" ? `価格 ${p} → 供給量 <b>${qs}</b>` :
        `価格 ${p}：需要量 ${qd} ／ 供給量 ${qs}<br><b>${qd === qs ? "一致（均衡価格）" : qd < qs ? `売れ残り ${qs - qd} → 値下がりへ ↓` : `品不足 ${qd - qs} → 値上がりへ ↑`}</b>`;
    }
    Q(el, "svg").innerHTML = g; msg(el, m);
  }
  const sd = {
    html: v => svg(248, "") + (v.slider ? range("価格を動かす", 20, 80, 5, 50) : "") +
      (v.shift ? `<div class="simctl">${[["0,0", "もとに戻す"], ["30,0", "需要 →"], ["-30,0", "← 需要"], ["0,30", "供給 →"], ["0,-30", "← 供給"]].map(([k, n]) => `<button data-sh="${k}">${n}</button>`).join("")}</div>` : ""),
    draw: (el, s) => { sdDraw(el, s); const r = Q(el, "input"); if (r && s.price != null) r.value = s.price; },
    init: el => { const r = Q(el, "input"); if (r) r.oninput = () => sdDraw(el, { eq: 1, price: +r.value });
      el.querySelectorAll("[data-sh]").forEach(b => b.onclick = () => { const [d, s] = b.dataset.sh.split(",").map(Number); sdDraw(el, { d, s, eq: 1 }); }); }
  };
  const elas = {
    html: () => svg(230, "") + `<div class="simctl"><button data-k2="1">生活必需品</button><button data-k2="2">ぜいたく品</button></div>`,
    draw: (el, s) => { const k = s.k || 0;
      const g = (x, title, on, x1, x2, q1, q2) => box(x, 8, 165, 196, on) + tx(x + 82, 28, title, 'font-weight="900"') + `<path d="M${x + 25},40V175H${x + 155}" fill="none" stroke="#567"/>` +
        `<line x1="${x + x1}" y1="50" x2="${x + x2}" y2="165" stroke="#d6333f" stroke-width="4"/><path d="M${x + 25},80H${x + q1}M${x + 25},135H${x + q2}" stroke="#e69500" stroke-dasharray="4 3" fill="none"/>` +
        `<rect x="${x + q1}" y="177" width="${q2 - q1}" height="8" fill="#2f7d5b"/>` + tx(x + 82, 199, "数量の変化");
      const at = (x1, x2, y) => x1 + (x2 - x1) * (y - 50) / 115;
      Q(el, "svg").innerHTML = g(8, "生活必需品", k === 1, 70, 100, at(70, 100, 80), at(70, 100, 135)) + g(187, "ぜいたく品", k === 2, 35, 150, at(35, 150, 80), at(35, 150, 135));
      msg(el, ["同じだけ値下がりしても、数量の変わり方がちがいます。", "<b>弾力性が小さい</b>：線は急で、数量はあまり変わりません。", "<b>弾力性が大きい</b>：線は緩やかで、数量が大きく変わります。"][k]); },
    init: el => el.querySelectorAll("[data-k2]").forEach(b => b.onclick = () => elas.draw(el, { k: +b.dataset.k2 }))
  };
  /* 箱の図（タップしても光ります） */
  const boxes = {
    html: v => `<div class="bx ${v.arrow ? "arrow" : ""}">${v.items.map(([a, b], i) => `<button data-bx="${i}"><b>${a}</b><small>${b}</small></button>`).join(v.arrow ? "<i>↓</i>" : "")}</div>${v.loop ? '<p class="loop">↺ いちばん上にもどって、くり返す</p>' : ""}`,
    draw: (el, s) => el.querySelectorAll("[data-bx]").forEach(b => b.classList.toggle("on", (s.on || []).includes(+b.dataset.bx))),
    init: (el, v, lines) => el.querySelectorAll("[data-bx]").forEach(b => b.onclick = () => { const i = lines.findIndex(l => (l[1].on || [])[0] === +b.dataset.bx); el.dispatchEvent(new CustomEvent("pick", { bubbles: true, detail: i >= 0 ? i : lines.findIndex(l => (l[1].on || []).includes(+b.dataset.bx)) })); })
  };
  const index = {
    html: () => svg(190, "") + range("今の価格を動かす（基準年は200円）", 140, 300, 10, 200),
    draw: (el, s) => { const v = s.v || 100, p = v * 2;
      Q(el, "svg").innerHTML = bar(80, 160, 200, .45, 70, "#9cc7f0") + bar(210, 160, p, .45, 70, "#0b84e0") + `<line x1="50" x2="310" y1="160" y2="160" stroke="#567"/>` + tx(115, 178, "基準年 200円") + tx(245, 178, `今 ${p}円`) + tx(115, 62, "指数100", 'font-weight="900"') + tx(245, 152 - p * .45, `指数${v}`, 'font-weight="900"');
      Q(el, "input").value = p; msg(el, `${p} ÷ 200 × 100 ＝ <b>${v}</b>`); },
    init: el => Q(el, "input").oninput = e => index.draw(el, { v: +e.target.value / 2 })
  };
  const credit = {
    html: () => svg(232, "") + range("支払準備率を動かす", 5, 50, 5, 10),
    draw: (el, s) => { const r = (s.r || 10) / 100, n = s.n || 0; let amt = 100, g = "";
      for (let i = 0; i < 6; i++) { const on = i < n, y = 8 + i * 37, w = Math.max(8, amt * 2.3);
        g += `<rect x="70" y="${y}" width="${w}" height="28" rx="6" fill="${on ? "#0b84e0" : "#e3eef9"}"/>` + tx(34, y + 19, `${"ABCDEF"[i]}銀行`) + (on ? tx(Math.min(70 + w + 34, 325), y + 19, `${+amt.toFixed(1)}万円`) : "");
        amt *= 1 - r; }
      Q(el, "svg").innerHTML = g; Q(el, "input").value = Math.round(r * 100);
      msg(el, `準備率${Math.round(r * 100)}％：預金総額は最大 <b>${Math.round(100 / r)}万円</b><br>信用創造額は <b>${Math.round(100 / r) - 100}万円</b>`); },
    init: el => Q(el, "input").oninput = e => credit.draw(el, { n: 6, r: +e.target.value })
  };
  const money = {
    html: () => svg(230, "") + `<div class="simctl"><button data-op="1">買いオペ</button><button data-op="-1">売りオペ</button></div>`,
    draw: (el, s) => { const o = s.op || 0;
      const arrow = (y, dir, col, label) => `<path d="M${dir > 0 ? "115," + y + "H240l-10,-7m10,7l-10,7" : "245," + y + "H120l10,-7m-10,7l10,7"}" fill="none" stroke="${col}" stroke-width="4"/>` + tx(180, y - 10, label, `style="fill:${col}" font-weight="900"`);
      let g = box(10, 40, 100, 110, o) + tx(60, 100, "日本銀行", 'font-weight="900"') + box(250, 40, 100, 110, o) + tx(300, 100, "市中銀行", 'font-weight="900"');
      if (o === 1) g += arrow(65, 1, "#0b84e0", "お金") + arrow(130, -1, "#777", "国債");
      else if (o === -1) g += arrow(65, -1, "#0b84e0", "お金") + arrow(130, 1, "#777", "国債");
      else g += tx(180, 100, "⇄ 国債を売買");
      if (o) g += tx(180, 190, o > 0 ? "金利 ↓　借りやすい　→　景気を支える" : "金利 ↑　借りにくい　→　過熱をおさえる", 'font-weight="900" font-size="14"');
      Q(el, "svg").innerHTML = g;
      msg(el, o === 1 ? "<b>金融緩和</b>：銀行のお金が増えます。" : o === -1 ? "<b>金融引き締め</b>：銀行のお金が減ります。" : "ボタンで、お金の流れる向きを確かめましょう。"); },
    init: el => el.querySelectorAll("[data-op]").forEach(b => b.onclick = () => money.draw(el, { op: +b.dataset.op }))
  };
  const tax = {
    html: () => svg(200, "") + `<div class="simctl"><button data-m2="1">累進課税</button><button data-m2="2">消費税の負担割合</button></div>`,
    draw: (el, s) => { const m = s.m || 0, vals = m === 2 ? [9, 7, 5] : [5, 12, 25];
      let g = `<line x1="30" x2="340" y1="165" y2="165" stroke="#567"/>`;
      ["所得が少ない", "中くらい", "所得が多い"].forEach((n, i) => { const x = 55 + i * 100; g += tx(x + 30, 184, n); if (m) g += bar(x, 165, vals[i], 5, 60, m === 2 ? "#e69500" : "#0b84e0") + tx(x + 30, 157 - vals[i] * 5, `約${vals[i]}％`, 'font-weight="900"'); });
      Q(el, "svg").innerHTML = g; msg(el, m === 1 ? "所得が多いほど、負担の割合が<b>高い</b>（模式図）" : m === 2 ? "所得が少ないほど、負担の割合が<b>高い</b>＝逆進性（模式図）" : "ボタンで2つのグラフを比べましょう。"); },
    init: el => el.querySelectorAll("[data-m2]").forEach(b => b.onclick = () => tax.draw(el, { m: +b.dataset.m2 }))
  };
  const budget = {
    html: () => svg(215, ""),
    draw: (el, s) => { const pb = s.s === 1;
      const stack = (x, parts) => { let y = 180; return parts.map(([n, v, col]) => { y -= v * 1.6; return `<rect x="${x}" y="${y}" width="110" height="${v * 1.6}" fill="${col}" stroke="#fff"/>` + tx(x + 55, y + v * .8 + 4, `${n} ${v}`); }).join(""); };
      let g = stack(50, [["税収など", 70, "#9cc7f0"], ["国債発行", 30, "#ffd08a"]]) + stack(200, [["政策経費", 75, "#bfe3c8"], ["国債費", 25, "#f4b4b4"]]) + tx(105, 202, "歳入") + tx(255, 202, "歳出");
      if (pb) g += `<rect x="46" y="66" width="118" height="116" fill="none" stroke="#0b6fc4" stroke-width="4"/><rect x="196" y="58" width="118" height="124" fill="none" stroke="#0b6fc4" stroke-width="4"/>`;
      Q(el, "svg").innerHTML = g; msg(el, pb ? "青い枠を比べます：70－75＝<b>5の赤字</b>" : "歳入100＝歳出100。足りない分を国債でまかなっています。"); }
  };
  const cycle = {
    html: () => svg(190, ""),
    draw: (el, s) => { const p = s.p || 0;
      let pts = []; for (let x = 0; x <= 320; x += 5) pts.push(`${20 + x},${95 - Math.sin(x / 320 * Math.PI * 4) * 55}`);
      let g = `<line x1="20" x2="340" y1="95" y2="95" stroke="#aac" stroke-dasharray="4 4"/><polyline points="${pts.join(" ")}" fill="none" stroke="#0b84e0" stroke-width="3"/>` + tx(60, 28, "好況") + tx(140, 174, "不況");
      const mark = (x, y, t, col) => `<circle cx="${x}" cy="${y}" r="8" fill="${col}"/>` + tx(x, y < 95 ? y - 18 : y - 20, t, `style="fill:${col}" font-weight="900"`);
      if (p === 1 || p === 3) g += mark(140, 150, "押し上げる ↑", "#2f7d5b"); if (p === 2 || p === 3) g += mark(220, 40, "おさえる ↓", "#d6333f");
      Q(el, "svg").innerHTML = g; msg(el, ["景気の波（模式図）", "不況：<b>公共投資を増やす・減税</b>", "好況：<b>公共投資を減らす・増税</b>", "<b>自動で</b>：好況では税が増え、不況では給付が増えます。"][p]); }
  };
  const fall = {
    html: () => svg(230, "") + `<div class="simctl"><button data-n="-1">◀ もどる</button><button data-n="1" class="on">次へ ▶</button></div>`,
    draw: (el, s) => { const n = s.n || 1; el.dataset.n = n;
      const rows = [["GDP", 500, "国内総生産"], ["GNI", 530, "＋海外からの純所得30"], ["NNP", 410, "－固定資本減耗120"], ["NI", 370, "－間接税45＋補助金5"]];
      Q(el, "svg").innerHTML = rows.slice(0, n).map(([k, v, t], i) => { const y = 8 + i * 55; return `<rect x="55" y="${y}" width="${v * .5}" height="30" rx="5" fill="${i === n - 1 ? "#0b84e0" : "#9cc7f0"}"/>` + tx(28, y + 20, k, 'font-weight="900"') + tx(55 + v * .5 + 24, y + 20, v) + tx(180, y + 45, t); }).join("");
      msg(el, `<b>${rows[n - 1][0]} ＝ ${rows[n - 1][1]}兆円</b>`); },
    init: el => el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => fall.draw(el, { n: Math.max(1, Math.min(4, +el.dataset.n + +b.dataset.n)) }))
  };
  const bars = {
    html: () => svg(210, ""),
    draw: (el, s, v) => { const vals = s.v || v.labels.map(() => 0), mx = Math.max(...vals.map(Math.abs));
      const k = mx > 100 ? .3 : 3.4, base = mx > 100 ? 170 : 135, w = 320 / v.labels.length;
      let g = `<line x1="20" x2="340" y1="${base}" y2="${base}" stroke="#567"/>`;
      v.labels.forEach((n, i) => { const x = 20 + i * w + 12, val = vals[i]; g += bar(x, base, val, k, w - 24, val < 0 ? "#d6333f" : s.on === i ? "#0b84e0" : "#7dbbed") + tx(x + w / 2 - 12, 202, n) + (val ? tx(x + w / 2 - 12, val > 0 ? base - val * k - 6 : base - val * k + 14, (val > 0 && mx <= 100 ? "+" : "") + val, 'font-weight="900"') : ""); });
      Q(el, "svg").innerHTML = g; const sum = vals.reduce((a, b) => a + b, 0);
      msg(el, mx > 100 ? "3つの面の大きさは等しくなります（単位：兆円・模式例）" : `合計（経常収支）＝ <b>${sum > 0 ? "+" : ""}${sum}</b>（模式例・赤は赤字）`); }
  };
  const growth = {
    html: () => svg(180, "") + range("物価上昇率を動かす（名目は5％）", -3, 8, 1, 0),
    draw: (el, s) => { const a = s.a ?? 5, b = s.b || 0, r = a - b;
      Q(el, "svg").innerHTML = `<line x1="20" x2="340" y1="115" y2="115" stroke="#567"/>` + [["名目", a, "#7dbbed"], ["物価", b, "#e69500"], ["実質", r, "#0b84e0"]].map(([n, v, c], i) => bar(50 + i * 100, 115, v, 11, 60, v < 0 ? "#d6333f" : c) + tx(80 + i * 100, 170, `${n} ${v}％`, 'font-weight="900"')).join("");
      Q(el, "input").value = b; msg(el, `実質 ≒ ${a} － (${b}) ＝ <b>${r}％</b>`); },
    init: el => Q(el, "input").oninput = e => growth.draw(el, { a: 5, b: +e.target.value })
  };
  const fx = {
    html: () => svg(175, "") + range("1ドル何円かを動かす（左ほど円高）", 70, 170, 10, 100),
    draw: (el, s) => { const r = s.r || 100;
      Q(el, "svg").innerHTML = box(10, 8, 340, 40, 1) + tx(180, 34, `1ドル ＝ ${r}円　${r < 100 ? "（100円より円高）" : r > 100 ? "（100円より円安）" : "（基準）"}`, 'font-size="16" font-weight="900"') +
        box(10, 62, 165, 100) + tx(92, 84, "🚢 200万円の車を輸出") + tx(92, 114, `${Math.round(2000000 / r).toLocaleString()}ドル`, 'font-size="20" font-weight="900"') + tx(92, 146, r < 100 ? "高くなる → 不利" : r > 100 ? "安くなる → 有利" : "アメリカでの価格") +
        box(185, 62, 165, 100) + tx(267, 84, "🛒 100ドルの品を輸入") + tx(267, 114, `${(100 * r).toLocaleString()}円`, 'font-size="20" font-weight="900"') + tx(267, 146, r < 100 ? "安くなる → 有利" : r > 100 ? "高くなる → 不利" : "日本での価格");
      Q(el, "input").value = r; msg(el, r < 100 ? "<b>円高</b>：輸入に有利・輸出に不利" : r > 100 ? "<b>円安</b>：輸出に有利・輸入に不利" : "つまみを左右に動かしましょう。"); },
    init: el => Q(el, "input").oninput = e => fx.draw(el, { r: +e.target.value })
  };
  const ricardo = {
    html: () => svg(200, ""),
    draw: (el, s) => { const n = s.s || 0, after = n >= 5;
      const cell = (x, y, t, on) => box(x, y, 118, 46, on) + tx(x + 59, y + 28, t, 'font-size="14" font-weight="900"');
      let g = tx(149, 20, "毛織物", 'font-weight="900"') + tx(279, 20, "ぶどう酒", 'font-weight="900"') + tx(40, 60, "A国", 'font-weight="900"') + tx(40, 114, "B国", 'font-weight="900"');
      g += cell(90, 30, after ? (n >= 5 ? "2.2単位" : "") : "100人", n === 1 || n === 3 || n >= 5) + cell(220, 30, after ? "0" : "120人", n === 1);
      g += cell(90, 84, after ? "0" : "90人", n === 2) + cell(220, 84, after ? (n >= 6 ? "約2.13単位" : "…") : "80人", n === 2 || n >= 6);
      if (n >= 4) g += tx(40, 165, "合計", 'font-weight="900"') + cell(90, 138, n >= 7 ? "2 → 2.2 ↑" : n >= 5 ? "2.2単位" : "2単位", n === 4 || n >= 7) + cell(220, 138, n >= 7 ? "2 → 2.13 ↑" : n >= 6 ? "約2.13" : "2単位", n === 4 || n >= 7);
      Q(el, "svg").innerHTML = g;
      msg(el, ["1単位つくるのに必要な労働者の数を比べます。", "A国の必要人数", "B国の必要人数（両方とも少ない＝絶対優位）", "A国は毛織物、B国はぶどう酒が<b>比較優位</b>", "特化する前の合計：毛織物2・ぶどう酒2", "A国：220人 ÷ 100人 ＝ 2.2", "B国：170人 ÷ 80人 ≒ 2.13", "<b>両方とも生産量が増えました！</b>"][n]); }
  };
  return { sd, elas, boxes, index, credit, money, tax, budget, cycle, fall, bars, growth, fx, ricardo };
})();
