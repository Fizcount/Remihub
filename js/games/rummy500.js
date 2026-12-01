'use strict';

/* ============================================================
   MAIN LAWAN BOT — RUMMY 500
============================================================ */
/*RMENGINE*/
let RM = null, rmTimer = null, rmArm = false, rmCfg = { n: 3, target: 500 }, RMME = 0;
GAMES.find(g => g.id === 'rummy-500').play = true;
const rkv = r => RK.indexOf(r) + 1;
const rmHandVal = c => c.r === 'A' ? 15 : rkv(c.r) >= 10 ? 10 : rkv(c.r);
const rmRunPts = v => v === 14 ? 15 : v === 1 ? 1 : v >= 10 ? 10 : v;
const rmClear = () => { clearTimeout(rmTimer); rmTimer = null; };
const rmName = i => RM.names[i];
const rmLog = m => { casinoLog(RM.names, m); RM.log.push(m); if (RM.log.length > 40) RM.log.shift(); };
const rmSum = cs => cs.reduce((a, c) => a + rmHandVal(c), 0);
const rmVl = v => v === 14 ? 'A' : RK[v - 1];
const rmMeldLbl = m => m.type === 'set' ? 'Set ' + m.rank : 'Run ' + m.suit + ' ' + rmVl(m.lo) + '–' + rmVl(m.hi);
const rmTablePts = p => RM.melds.reduce((a, m) => a + m.cards.filter(c => c.by === p).reduce((x, c) => x + c.pts, 0), 0);
function rmDeck(n) {
  const dk = n >= 5 ? 2 : 1, d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < dk; k++) for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
function rmNew(n, target) {
  RM = { n, target, names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], score: Array(n).fill(0), round: 0, log: [], sorts: Array(n).fill('suit'), humans: new Set([0]), res: null, champ: null };
  rmDeal();
}
function rmDeal() {
  RM.round++; const d = rmDeck(RM.n);
  RM.hands = Array.from({ length: RM.n }, () => d.splice(0, 7));
  RM.stock = d; RM.discard = [RM.stock.pop()]; RM.melds = []; RM.mseq = 0;
  RM.turn = (RM.round - 1) % RM.n; RM.phase = 'draw'; RM.req = null; RM.sels = Array.from({ length: RM.n }, () => []); RM.selDisc = Array(RM.n).fill(null); RM.snap = null; RM.res = null;
  rmLog(`🃏 Ronde ${RM.round}: ${rmName(RM.turn)} jalan duluan.`);
}
function rmShape(cards) {
  if (cards.length < 3) return null;
  if (cards.every(c => c.r === cards[0].r)) return cards.length <= 4 ? { type: 'set', rank: cards[0].r, ordered: cards.slice() } : null;
  if (!cards.every(c => c.s === cards[0].s)) return null;
  const aces = cards.filter(c => c.r === 'A'); if (aces.length > 1) return null;
  const tryRun = hi => {
    const it = cards.map(c => ({ c, v: c.r === 'A' ? (hi ? 14 : 1) : rkv(c.r) })).sort((a, b) => a.v - b.v);
    for (let i = 1; i < it.length; i++) if (it[i].v !== it[i - 1].v + 1) return null;
    return { type: 'run', suit: cards[0].s, lo: it[0].v, hi: it[it.length - 1].v, ordered: it.map(x => x.c) };
  };
  return tryRun(false) || (aces.length ? tryRun(true) : null);
}
function rmShapePts(sh) {
  return sh.ordered.reduce((a, c) => a + (sh.type === 'set' ? (c.r === 'A' ? 15 : rmHandVal(c)) : rmRunPts(c.r === 'A' ? (sh.lo === 1 ? 1 : 14) : rkv(c.r))), 0);
}
function rmMake(p, cs, sh, id) {
  const m = { id, owner: p, type: sh.type, cards: [] };
  if (sh.type === 'set') m.rank = sh.rank; else { m.suit = sh.suit; m.lo = sh.lo; m.hi = sh.hi; }
  sh.ordered.forEach(c => m.cards.push({ ...c, by: p, pts: sh.type === 'set' ? (c.r === 'A' ? 15 : rmHandVal(c)) : rmRunPts(c.r === 'A' ? (sh.lo === 1 ? 1 : 14) : rkv(c.r)) }));
  return m;
}
function rmAttachInfo(m, c) {
  if (m.type === 'set') return c.r === m.rank && m.cards.length < 4 ? { pts: c.r === 'A' ? 15 : rmHandVal(c), side: 'set' } : null;
  if (c.s !== m.suit) return null;
  if (c.r === 'A') { if (m.hi === 13) return { pts: 15, side: 'hi', v: 14 }; if (m.lo === 2) return { pts: 1, side: 'lo', v: 1 }; return null; }
  const v = rkv(c.r);
  if (v === m.lo - 1) return { pts: rmRunPts(v), side: 'lo', v };
  if (v === m.hi + 1 && v <= 13) return { pts: rmRunPts(v), side: 'hi', v };
  return null;
}
function rmApply(m, c, inf) {
  if (m.type === 'set') m.cards.push(c);
  else if (inf.side === 'lo') { m.cards.unshift(c); m.lo = inf.v; }
  else { m.cards.push(c); m.hi = inf.v; }
}
function rmAttachOrder(m, cards) {
  const m2 = { ...m, cards: m.cards.slice() }, left = cards.slice(), order = [];
  while (left.length) {
    let ok = false;
    for (let i = 0; i < left.length; i++) { const inf = rmAttachInfo(m2, left[i]); if (inf) { rmApply(m2, left[i], inf); order.push(left[i]); left.splice(i, 1); ok = true; break; } }
    if (!ok) return null;
  }
  return order;
}
function rmLay(p, cs) {
  const sh = rmShape(cs), m = rmMake(p, cs, sh, 'm' + (++RM.mseq));
  cs.forEach(c => { RM.hands[p].splice(RM.hands[p].findIndex(x => x.id === c.id), 1); if (RM.req === c.id) RM.req = null; });
  RM.melds.push(m); rmLog(`${rmName(p)} menurunkan ${rmMeldLbl(m)}: ${plLbl(cs)} (+${m.cards.reduce((a, c) => a + c.pts, 0)})`);
  return m;
}
function rmAttach(p, m, c) {
  const i = RM.hands[p].findIndex(x => x.id === c.id); if (i >= 0) RM.hands[p].splice(i, 1);
  const inf = rmAttachInfo(m, c); rmApply(m, { ...c, by: p, pts: inf.pts }, inf);
  if (RM.req === c.id) RM.req = null;
  rmLog(`${rmName(p)} menempel ${c.r}${c.s} ke ${rmMeldLbl(m)} (+${inf.pts})`);
}
function rmCanUse(X, hand2) {
  if (RM.melds.some(m => rmAttachInfo(m, X))) return true;
  const rest = hand2.filter(c => c.id !== X.id);
  if (rest.filter(c => c.r === X.r).length >= 2) return true;
  const has = new Set(); rest.filter(c => c.s === X.s).forEach(c => { has.add(rkv(c.r)); if (c.r === 'A') has.add(14); });
  const xs = X.r === 'A' ? [1, 14] : [rkv(X.r)];
  return xs.some(xv => { let n = 1, v = xv - 1; while (v >= 1 && has.has(v)) { n++; v--; } v = xv + 1; while (v <= 14 && has.has(v)) { n++; v++; } return n >= 3; });
}
const rmFeasible = (p, i) => rmCanUse(RM.discard[i], RM.hands[p].concat(RM.discard.slice(i)));
const rmCanDraw = p => RM.stock.length > 0 || RM.discard.some((_, i) => rmFeasible(p, i));
function rmCands(h) {
  const out = [], byR = {}, byS = {};
  h.forEach(c => { (byR[c.r] = byR[c.r] || []).push(c); (byS[c.s] = byS[c.s] || []).push(c); });
  Object.values(byR).forEach(g => { if (g.length >= 3) out.push(g.slice(0, 4)); });
  Object.values(byS).forEach(g => {
    const m = {}; g.forEach(c => { const v = rkv(c.r); (m[v] = m[v] || []).push(c); });
    const segs = []; let seg = [];
    for (let v = 1; v <= 14; v++) {
      const c = v === 14 ? (m[1] && m[1][m[1].length - 1]) : (m[v] && m[v][0]);
      if (c) seg.push({ v, c }); else { if (seg.length) segs.push(seg); seg = []; }
    }
    if (seg.length) segs.push(seg);
    segs.forEach(sg => {
      if (sg[0].v === 1 && sg[sg.length - 1].v === 14 && sg[0].c === sg[sg.length - 1].c) sg = sg.slice(0, -1);
      if (sg.length >= 3) out.push(sg.map(x => x.c));
    });
  });
  return out;
}
function rmPlan(p, hand, req) {
  const h = hand.slice(), tm = RM.melds.map(m => ({ ...m, cards: m.cards.slice() })), acts = [];
  let laid = 0, used = req == null, k = 0;
  for (let g = 0; g < 40; g++) {
    let best = null;
    rmCands(h).forEach(cs => { const sh = rmShape(cs); if (!sh) return; const pts = rmShapePts(sh), sc = pts + (!used && cs.some(c => c.id === req) ? 1000 : 0); if (!best || sc > best.sc) best = { sc, k: 'meld', cs, sh, pts }; });
    h.forEach(c => tm.forEach(m => { const inf = rmAttachInfo(m, c); if (!inf) return; const sc = inf.pts - 0.1 + (!used && c.id === req ? 1000 : 0); if (!best || sc > best.sc) best = { sc, k: 'att', c, m, inf, pts: inf.pts }; }));
    if (!best) break;
    if (best.k === 'meld') {
      best.cs.forEach(c => h.splice(h.indexOf(c), 1));
      const m = rmMake(p, best.cs, best.sh, 'plan' + k); m.plan = k; tm.push(m);
      acts.push({ k: 'meld', ids: best.cs.map(c => c.id) }); k++;
      if (best.cs.some(c => c.id === req)) used = true;
    } else {
      h.splice(h.indexOf(best.c), 1); rmApply(best.m, { ...best.c, by: p, pts: best.pts }, best.inf);
      acts.push({ k: 'att', cid: best.c.id, mid: best.m.plan == null ? best.m.id : null, plan: best.m.plan == null ? null : best.m.plan });
      if (best.c.id === req) used = true;
    }
    laid += best.pts;
  }
  return { acts, laid, rest: h, usedReq: used };
}
function rmExec(p, plan) {
  const made = [];
  plan.acts.forEach(a => {
    if (a.k === 'meld') made.push(rmLay(p, a.ids.map(id => RM.hands[p].find(c => c.id === id))));
    else rmAttach(p, a.plan != null ? made[a.plan] : RM.melds.find(x => x.id === a.mid), RM.hands[p].find(x => x.id === a.cid));
  });
}
function rmDiscardPick(p) {
  const h = RM.hands[p]; let best = null;
  h.forEach(c => {
    const same = h.filter(x => x !== c && x.r === c.r).length; let nb = 0;
    h.forEach(x => { if (x !== c && x.s === c.s) { const d = Math.abs(rkv(x.r) - rkv(c.r)); if (d === 1 || d === 12) nb += 4; else if (d === 2) nb += 2; } });
    const keep = same * 4 + nb - rmHandVal(c) * 0.3;
    if (!best || keep < best.keep) best = { c, keep };
  });
  return best.c;
}
function rmEnd(w) {
  const rows = RM.hands.map((h, p) => { const laid = rmTablePts(p), left = rmSum(h); return { p, laid, left, net: laid - left }; });
  rows.forEach(r => { RM.score[r.p] += r.net; });
  statRound('rummy-500', w === 0);
  RM.res = { w, rows }; RM.phase = 'roundend'; RM.sels = Array.from({ length: RM.n }, () => []); RM.selDisc = Array(RM.n).fill(null);
  const mx = Math.max(...RM.score);
  if (mx >= RM.target) { RM.phase = 'over'; RM.champ = RM.score.map((s, i) => s === mx ? i : -1).filter(i => i >= 0); }
  rmLog(w >= 0 ? `🏁 ${rmName(w)} menghabiskan kartu. Ronde berhenti.` : '⛔ Stock habis dan tidak ada yang bisa diserok. Ronde berhenti.');
}
function rmBotTurn(p) {
  const me = RM.hands[p], stockEmpty = !RM.stock.length;
  const base = rmPlan(p, me, null), baseSc = base.laid - rmSum(base.rest);
  let pick = null;
  RM.discard.forEach((_, i) => {
    const taken = RM.discard.slice(i), pl = rmPlan(p, me.concat(taken), taken[0].id);
    if (!pl.usedReq) return;
    const sc = pl.laid - rmSum(pl.rest);
    if ((stockEmpty || sc > baseSc + 4) && (!pick || sc > pick.sc)) pick = { i, sc };
  });
  let req = null;
  if (pick) { const taken = RM.discard.splice(pick.i); me.push(...taken); req = taken[0].id; RM.req = req; rmLog(`${rmName(p)} serok ${plLbl(taken)} dari tumpukan buang.`); }
  else if (!stockEmpty) { me.push(RM.stock.pop()); rmLog(`${rmName(p)} ambil 1 kartu dari Stock.`); }
  else return rmEnd(-1);
  rmExec(p, rmPlan(p, me, req)); RM.req = null;
  if (!me.length) return rmEnd(p);
  const d = rmDiscardPick(p); me.splice(me.indexOf(d), 1); RM.discard.push(d); rmLog(`${rmName(p)} membuang ${d.r}${d.s}.`);
  if (!me.length) return rmEnd(p);
  RM.turn = (p + 1) % RM.n;
}
/*ENDRMENGINE*/

/* ---- tampilan & alur interaktif Rummy 500 ---- */
const rmInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'rummy-500';
function rmTick() {
  rmClear();
  if (!RM || cur.id !== 'rummy-500' || RM.phase !== 'draw' || (!rmInView() && !mpHere('rummy-500'))) return;
  const p = RM.turn;
  if (RM.humans.has(p)) { if (!rmCanDraw(p)) rmTimer = setTimeout(() => { if (RM && RM.phase === 'draw' && RM.turn === p) { rmEnd(-1); rmRefresh(); } }, 1500); return; }
  rmTimer = setTimeout(() => { if (RM && RM.phase === 'draw' && RM.turn === p && !RM.humans.has(p)) { rmBotTurn(p); rmRefresh(); } }, 1000 + Math.random() * 500);
}
function rmRefresh() { if (rmInView()) renderPlay(); rmTick(); netPush(); }
const rmAs = seat => { const o = RMME; RMME = seat; try { return rmView(); } finally { RMME = o; } };
const rmRed = c => isRed(c.s) ? ' red' : '';
const rmCard = (c, o = {}) => `<button type="button" class="pc${rmRed(c)}${o.sel ? ' sel' : ''}" data-act="rm-card" data-id="${c.id}" aria-label="${c.r} ${c.s}" aria-pressed="${!!o.sel}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const rmSmall = (c, tag = 'span', extra = '') => `<${tag} ${tag === 'button' ? 'type="button"' : ''} class="pc sm${rmRed(c)}${extra}" style="--bc:var(--c${(c.by || 0) % 8 + 1})" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></${tag}>`;
const rmResetBtn = () => RMME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="rm-reset">${rmArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
function rmView() {
  if (!RM) return mpHere('rummy-500') ? mpLobbyHtml(RMME) : rmSetupView();
  if (RM.phase === 'roundend' || RM.phase === 'over') return rmEndView();
  return rmTableView();
}
function rmSetupView() {
  const n = rmCfg.n;
  return `<div class="card hero"><p class="goal">Main Rummy 500 lawan Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0">${[3, 4, 5, 6, 7, 8].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="rm-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n <= 4 ? '1 dek (52 kartu)' : '2 dek (104 kartu)'} · 7 kartu per pemain · tanpa Joker</p>
    <span class="lbl" style="margin-top:16px">Target poin</span>
    <div class="chips-row" style="padding-top:0">${[100, 250, 500].map(v => `<button class="fchip ${v === rmCfg.target ? 'on' : ''}" data-act="rm-t" data-v="${v}">${v}</button>`).join('')}</div></div>
    ${mpCard('rummy-500')}
    <div class="dock"><button class="btn primary lg" data-act="rm-go">🎮 Mulai Game</button></div>`;
}
function rmHint(me, myTurn) {
  if (!myTurn) return `⏳ Giliran **${rmName(RM.turn)}**…`;
  if (RM.phase === 'draw') return rmCanDraw(me) ? `🎯 **Giliranmu:** ambil 1 kartu dari Stock, atau pilih kartu di tumpukan buang untuk diserok (kartu itu wajib langsung kamu turunkan).` : `⛔ Stock habis dan tidak ada yang bisa diserok. Ronde berhenti…`;
  if (RM.req != null) { const c = RM.hands[me].find(x => x.id === RM.req); return `⚠️ Kartu hasil serok **${c ? c.r + c.s : ''}** wajib langsung diturunkan (susunan baru atau tempel) sebelum kamu buang kartu.`; }
  return `🃏 Pilih kartu lalu **Turunkan** (Set/Run baru), atau pilih kartu lalu ketuk susunan di meja untuk **menempel**. Akhiri dengan **Buang** 1 kartu.`;
}
function rmTableView() {
  const me = RMME, my = RM.hands[me], myTurn = RM.turn === me, drawP = myTurn && RM.phase === 'draw', meldP = myTurn && RM.phase === 'meld', sd = RM.selDisc[me], sort = RM.sorts[me];
  const selCards = RM.sels[me].map(id => my.find(c => c.id === id)).filter(Boolean);
  const seats = Array.from({ length: RM.n - 1 }, (_, k) => (me + k + 1) % RM.n).map(i => `<div class="seat ${RM.turn === i ? 'turn' : ''}"><b>${esc(rmName(i))}</b><span class="num">🂠 × ${RM.hands[i].length}</span><span class="num" style="color:var(--muted)">turun +${rmTablePts(i)}</span></div>`).join('');
  const meldHtml = m => { const can = meldP && selCards.length && rmAttachOrder(m, selCards); const inner = `<span class="ml">${esc(rmMeldLbl(m))}</span>${m.cards.map(c => rmSmall(c)).join('')}`; return can ? `<button type="button" class="meld ok" data-act="rm-attach" data-id="${m.id}">${inner}</button>` : `<div class="meld">${inner}</div>`; };
  const areas = RM.names.map((x, p) => { const ms = RM.melds.filter(m => m.owner === p); return ms.length ? `<div><div class="area-h"><i class="dotc" style="background:var(--c${p % 8 + 1})"></i>${esc(rmName(p))} · turun +${rmTablePts(p)}</div><div class="melds">${ms.map(meldHtml).join('')}</div></div>` : ''; }).join('') || '<p style="font-size:13.5px;color:var(--muted)">Belum ada susunan di meja.</p>';
  const feas = drawP ? RM.discard.map((_, i) => rmFeasible(me, i)) : [];
  const disc = RM.discard.map((c, i) => drawP ? rmSmall(c, 'button', `${sd != null && i >= sd ? ' pick' : ''}${feas[i] ? '' : ' dim'}`).replace('<button', `<button data-act="rm-disc" data-i="${i}"`) : rmSmall(c)).join('') || '<span style="font-size:13px;color:var(--muted)">kosong</span>';
  const hs = my.slice().sort(sort === 'suit' ? (a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || rkv(a.r) - rkv(b.r) : (a, b) => rkv(a.r) - rkv(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
  const nTake = sd != null ? RM.discard.length - sd : 0;
  const canLay = meldP && selCards.length >= 3 && rmShape(selCards);
  const acts = drawP
    ? `<div class="dock"><div class="rm-act2"><button class="btn" data-act="rm-stock" ${RM.stock.length ? '' : 'disabled'}>🂠 Ambil Stock (${RM.stock.length})</button><button class="btn primary" style="box-shadow:none" data-act="rm-serok" ${nTake ? '' : 'disabled'}>Serok ${nTake || ''} kartu</button></div></div>`
    : meldP ? `<div class="dock"><div class="rm-act"><button class="btn" data-act="rm-undo">↩ Ulang</button><button class="btn soft" data-act="rm-lay" ${canLay ? '' : 'disabled'}>⬇ Turunkan</button><button class="btn primary" style="box-shadow:none" data-act="rm-discard" ${selCards.length === 1 && RM.req == null ? '' : 'disabled'}>🗑 Buang</button></div></div>` : '';
  return `<div class="strip"><span class="pill">Ronde ${RM.round}</span><span class="pill gold">🎯 Target ${RM.target}</span><span class="pill">Stock ${RM.stock.length}</span></div>
  <div class="seats">${seats}</div>
  <div class="sec-t">Susunan di meja <span style="text-transform:none;letter-spacing:0;font-weight:600">· garis warna di bawah kartu = yang menurunkan</span></div>
  <div class="areas">${areas}</div>
  <div class="sec-t">Tumpukan buang (kiri = paling lama)</div><div class="dsc">${disc}</div>
  <div class="hint" style="margin-top:12px"><div>${md(rmHint(me, myTurn))}</div></div>
  <div class="hand-h"><span>Kartumu (${my.length})</span><span style="display:flex;gap:8px;align-items:center"><span class="num" style="color:var(--muted);font-weight:600">total ${RM.score[me]}</span><button class="btn" style="min-height:34px;padding:4px 10px;font-size:12px" data-act="rm-sort">Urut: ${sort === 'suit' ? 'kembang' : 'angka'}</button></span></div>
  <div class="hand">${hs.map(c => rmCard(c, { sel: RM.sels[me].includes(c.id) })).join('')}</div>
  <div class="plog">${RM.log.slice(-6).map(l => `<div>${esc(l)}</div>`).join('')}</div>
  ${acts}${rmResetBtn()}`;
}
function rmEndView() {
  const me = RMME, r = RM.res, over = RM.phase === 'over', rows = r.rows.slice().sort((a, b) => RM.score[b.p] - RM.score[a.p]);
  return `<div class="banner"><span>${over ? '🏆 ' + RM.champ.map(i => esc(rmName(i))).join(' & ') + ' juara!' : '🏁 Ronde ' + RM.round + ' selesai'}</span></div>
  <section class="lb">${rows.map((x, i) => `<article class="row ${over && RM.champ.includes(x.p) ? 'lead' : ''}"><div class="row-main"><span class="rk">${i + 1}</span><div class="who"><b>${esc(rmName(x.p))}${x.p === me ? ' (kamu)' : ''}</b><div class="chips">${chip('Turun ' + x.laid, 'pos')}${chip('Sisa −' + x.left, x.left ? 'neg' : '')}${x.p === r.w ? chip('Habis kartu 🏁', 'gold') : ''}</div></div><div class="val ${x.net > 0 ? 'pos' : x.net < 0 ? 'neg' : ''}"><span class="v num">${sg(x.net)}</span><span class="u">total ${RM.score[x.p]}</span></div></div><div class="bar"><i style="width:${Math.max(0, Math.min(100, Math.round(RM.score[x.p] / RM.target * 100)))}%"></i></div></article>`).join('')}</section>
  <p style="margin-top:10px;font-size:13px;color:var(--muted)">Skor ronde = poin kartu yang kamu turunkan − poin sisa kartu di tangan. Target ${RM.target} poin.</p>
  ${me === 0 ? `<div class="dock"><button class="btn primary lg" data-act="${over ? 'rm-reset2' : 'rm-next'}">${over ? '🔄 Game baru' : '▶ Mulai Ronde ' + (RM.round + 1)}</button></div>${over ? '' : rmResetBtn()}` : '<div class="hint"><div>⏳ Menunggu tuan rumah…</div></div>'}`;
}

Object.assign(ACT, {
  'rm-n': t => { rmCfg.n = +t.dataset.v; renderPlay(); },
  'rm-t': t => { rmCfg.target = +t.dataset.v; renderPlay(); },
  'rm-go': () => { rmNew(rmCfg.n, rmCfg.target); rmArm = false; rmRefresh(); },
  'rm-reset': () => { if (!rmArm) { rmArm = true; renderPlay(); return; } rmArm = false; rmClear(); RM = null; mpBackToLobby('rummy-500'); renderPlay(); netPush(); },
  'rm-reset2': () => { rmClear(); RM = null; mpBackToLobby('rummy-500'); renderPlay(); netPush(); },
  'rm-next': () => { rmDeal(); rmRefresh(); },
  'rm-sort': () => { const me = RMME; RM.sorts[me] = RM.sorts[me] === 'suit' ? 'rank' : 'suit'; renderPlay(); },
  'rm-disc': t => {
    const me = RMME; if (!RM || RM.phase !== 'draw' || RM.turn !== me) return; const i = +t.dataset.i;
    if (!rmFeasible(me, i)) return toast('Kartu ini belum bisa langsung kamu turunkan, jadi belum boleh diserok');
    RM.selDisc[me] = RM.selDisc[me] === i ? null : i; renderPlay();
  },
  'rm-stock': () => {
    const me = RMME; if (!RM || RM.phase !== 'draw' || RM.turn !== me || !RM.stock.length) return;
    RM.snap = JSON.stringify({ hands: RM.hands, stock: RM.stock, discard: RM.discard, melds: RM.melds });
    const c = RM.stock.pop(); RM.hands[me].push(c); RM.phase = 'meld'; RM.req = null; RM.sels[me] = []; RM.selDisc[me] = null;
    rmLog(`${rmName(me)} ambil 1 kartu dari Stock.`); rmRefresh();
  },
  'rm-serok': () => {
    const me = RMME; if (!RM || RM.phase !== 'draw' || RM.turn !== me || RM.selDisc[me] == null) return;
    RM.snap = JSON.stringify({ hands: RM.hands, stock: RM.stock, discard: RM.discard, melds: RM.melds });
    const taken = RM.discard.splice(RM.selDisc[me]); RM.hands[me].push(...taken); RM.req = taken[0].id; RM.phase = 'meld'; RM.sels[me] = []; RM.selDisc[me] = null;
    rmLog(`${rmName(me)} serok ${plLbl(taken)}.`); rmRefresh();
  },
  'rm-undo': () => {
    const me = RMME; if (!RM || RM.phase !== 'meld' || RM.turn !== me || !RM.snap) return; const d = JSON.parse(RM.snap);
    RM.hands = d.hands; RM.stock = d.stock; RM.discard = d.discard; RM.melds = d.melds; RM.phase = 'draw'; RM.req = null; RM.sels[me] = []; RM.selDisc[me] = null; RM.snap = null;
    rmLog(`${rmName(me)} mengulang giliran.`); rmRefresh();
  },
  'rm-card': t => {
    const me = RMME; if (!RM || RM.phase !== 'meld' || RM.turn !== me) return; const id = +t.dataset.id; if (!RM.hands[me].some(c => c.id === id)) return;
    RM.sels[me] = RM.sels[me].includes(id) ? RM.sels[me].filter(x => x !== id) : RM.sels[me].concat(id); renderPlay();
  },
  'rm-lay': () => {
    const me = RMME; if (!RM || RM.phase !== 'meld' || RM.turn !== me) return;
    const cs = RM.sels[me].map(id => RM.hands[me].find(c => c.id === id)).filter(Boolean);
    if (!rmShape(cs)) return toast('Bukan Set atau Run yang sah (minimal 3 kartu)');
    rmLay(me, cs); RM.sels[me] = []; if (!RM.hands[me].length) rmEnd(me); rmRefresh();
  },
  'rm-attach': t => {
    const me = RMME; if (!RM || RM.phase !== 'meld' || RM.turn !== me) return;
    const m = RM.melds.find(x => x.id === t.dataset.id), cs = RM.sels[me].map(id => RM.hands[me].find(c => c.id === id)).filter(Boolean);
    const order = m && cs.length ? rmAttachOrder(m, cs) : null; if (!order) return toast('Kartu itu tidak bisa ditempel ke susunan ini');
    order.forEach(c => rmAttach(me, m, c)); RM.sels[me] = []; if (!RM.hands[me].length) rmEnd(me); rmRefresh();
  },
  'rm-discard': () => {
    const me = RMME; if (!RM || RM.phase !== 'meld' || RM.turn !== me) return;
    if (RM.req != null) return toast('Kartu hasil serok wajib diturunkan dulu');
    if (RM.sels[me].length !== 1) return toast('Pilih tepat 1 kartu untuk dibuang');
    const c = RM.hands[me].find(x => x.id === RM.sels[me][0]); if (!c) return;
    RM.hands[me].splice(RM.hands[me].indexOf(c), 1); RM.discard.push(c); RM.sels[me] = []; RM.snap = null; rmLog(`${rmName(me)} membuang ${c.r}${c.s}.`);
    if (!RM.hands[me].length) rmEnd(me); else { RM.turn = (me + 1) % RM.n; RM.phase = 'draw'; }
    rmRefresh();
  }
});

window.RD.register('rummy-500', {
  get: () => RM,
  set: v => { RM = v; },
  setMe: s => { RMME = s; },
  refresh: () => rmRefresh(),
  start: (n, humans, names) => { rmNew(n, rmCfg.target); RM.humans = humans; RM.names = names; rmRefresh(); }
});
