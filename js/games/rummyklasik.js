'use strict';

/* ============================================================
   MAIN LAWAN BOT — RUMMY KLASIK
============================================================ */
/*KLENGINE*/
const KLV = r => r === 'A' ? 1 : r === 'J' ? 11 : r === 'Q' ? 12 : r === 'K' ? 13 : +r;
const KLP = c => c.r === 'A' ? 1 : KLV(c.r) >= 10 ? 10 : KLV(c.r);
let KL = null, klTimer = null, klArm = false, klCfg = { n: 3, target: 100 }, KLME = 0;
GAMES.find(g => g.id === 'rummy-klasik').play = true;
const klClear = () => { clearTimeout(klTimer); klTimer = null; };
const klName = i => KL.names[i];
const klLog = m => { casinoLog(KL.names, m); KL.log.push(m); if (KL.log.length > 40) KL.log.shift(); };
const klSum = cs => cs.reduce((a, c) => a + KLP(c), 0);
const klLbl = cs => cs.map(c => c.r + c.s).join(' ');
const klVl = v => v === 1 ? 'A' : v === 11 ? 'J' : v === 12 ? 'Q' : v === 13 ? 'K' : String(v);
const klMeldLbl = m => m.type === 'set' ? 'Set ' + m.rank : 'Run ' + m.suit + ' ' + klVl(m.lo) + '–' + klVl(m.hi);
function klDeck(n) {
  const d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < (n >= 5 ? 2 : 1); k++) for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  return mmShuffle(d);
}
function klNew(n, target) { KL = { n, target, names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], score: Array(n).fill(0), round: 0, log: [], sorts: Array(n).fill('suit'), humans: new Set([0]), sels: Array.from({ length: n }, () => []), res: null, champ: null }; klDeal(); }
function klDeal() {
  KL.round++; const d = klDeck(KL.n), k = KL.n === 2 ? 10 : KL.n <= 4 ? 7 : 6;
  KL.hands = Array.from({ length: KL.n }, () => d.splice(0, k)); KL.stock = d; KL.disc = [KL.stock.pop()]; KL.melds = []; KL.mseq = 0;
  KL.turn = (KL.round - 1) % KL.n; KL.phase = 'draw'; KL.sels = Array.from({ length: KL.n }, () => []); KL.snap = null; KL.res = null; KL.laid = Array(KL.n).fill(false); KL.tl = false; KL.idle = 0;
  klLog(`🃏 Ronde ${KL.round}: ${klName(KL.turn)} jalan duluan.`);
}
function klShape(cards) {
  const n = cards.length; if (n < 3) return null;
  if (cards.every(c => c.r === cards[0].r)) return n <= 4 ? { type: 'set', rank: cards[0].r, ordered: cards.slice() } : null;
  if (!cards.every(c => c.s === cards[0].s)) return null;
  const it = cards.map(c => ({ c, v: KLV(c.r) })).sort((a, b) => a.v - b.v);
  for (let i = 1; i < n; i++) if (it[i].v !== it[i - 1].v + 1) return null;
  return { type: 'run', suit: cards[0].s, lo: it[0].v, hi: it[n - 1].v, ordered: it.map(x => x.c) };
}
function klMake(p, sh, id) {
  const m = { id, owner: p, type: sh.type, cards: sh.ordered.map(c => ({ ...c, by: p })) };
  if (sh.type === 'set') m.rank = sh.rank; else { m.suit = sh.suit; m.lo = sh.lo; m.hi = sh.hi; }
  return m;
}
function klSide(m, c) {
  if (m.type === 'set') return c.r === m.rank && m.cards.length < 4 ? 'set' : null;
  if (c.s !== m.suit) return null; const v = KLV(c.r);
  if (v === m.lo - 1) return 'lo'; if (v === m.hi + 1 && v <= 13) return 'hi'; return null;
}
function klApply(m, c, side) {
  if (side === 'lo') { m.cards.unshift(c); m.lo = KLV(c.r); } else { m.cards.push(c); if (side === 'hi') m.hi = KLV(c.r); }
}
function klAttachOrder(m, cards) {
  const m2 = { ...m, cards: m.cards.slice() }, left = cards.slice(), order = [];
  while (left.length) {
    let ok = false;
    for (let i = 0; i < left.length; i++) { const sd = klSide(m2, left[i]); if (sd) { klApply(m2, left[i], sd); order.push(left[i]); left.splice(i, 1); ok = true; break; } }
    if (!ok) return null;
  }
  return order;
}
function klLay(p, cs) {
  const sh = klShape(cs), m = klMake(p, sh, 'm' + (++KL.mseq));
  cs.forEach(c => KL.hands[p].splice(KL.hands[p].findIndex(x => x.id === c.id), 1));
  KL.melds.push(m); KL.tl = true; klLog(`${klName(p)} menurunkan ${klMeldLbl(m)}: ${klLbl(sh.ordered)}`); return m;
}
function klAttach(p, m, c) {
  const i = KL.hands[p].findIndex(x => x.id === c.id); if (i >= 0) KL.hands[p].splice(i, 1);
  klApply(m, { ...c, by: p }, klSide(m, c)); KL.tl = true; klLog(`${klName(p)} menempel ${c.r}${c.s} ke ${klMeldLbl(m)}`);
}
function klCands(h) {
  const out = [], byR = {}, byS = {};
  h.forEach(c => { (byR[c.r] = byR[c.r] || []).push(c); (byS[c.s] = byS[c.s] || []).push(c); });
  Object.values(byR).forEach(g => { if (g.length >= 3) out.push(g.slice(0, 4)); });
  Object.values(byS).forEach(g => {
    const m = {}; g.forEach(c => { const v = KLV(c.r); if (!m[v]) m[v] = c; });
    let seg = []; for (let v = 1; v <= 14; v++) { if (v <= 13 && m[v]) seg.push(m[v]); else { if (seg.length >= 3) out.push(seg); seg = []; } }
  });
  return out;
}
function klPlan(p, hand) {
  const h = hand.slice(), tm = KL.melds.map(m => ({ ...m, cards: m.cards.slice() })), acts = []; let laid = 0, k = 0;
  for (let g = 0; g < 40; g++) {
    let best = null;
    klCands(h).forEach(cs => { const sh = klShape(cs); if (!sh) return; const sc = cs.length * 10 + klSum(cs) / 100; if (!best || sc > best.sc) best = { sc, k: 'meld', cs, sh }; });
    h.forEach(c => tm.forEach(m => { const sd = klSide(m, c); if (!sd) return; const sc = 10 + KLP(c) / 100 - 0.001; if (!best || sc > best.sc) best = { sc, k: 'att', c, m, sd }; }));
    if (!best) break;
    if (best.k === 'meld') { best.cs.forEach(c => h.splice(h.indexOf(c), 1)); const m = klMake(p, best.sh, 'plan' + k); m.plan = k; tm.push(m); acts.push({ k: 'meld', ids: best.cs.map(c => c.id) }); k++; laid += best.cs.length; }
    else { h.splice(h.indexOf(best.c), 1); klApply(best.m, { ...best.c, by: p }, best.sd); acts.push({ k: 'att', cid: best.c.id, mid: best.m.plan == null ? best.m.id : null, plan: best.m.plan == null ? null : best.m.plan }); laid++; }
  }
  return { acts, laid, rest: h };
}
function klExec(p, plan) {
  const made = [];
  plan.acts.forEach(a => {
    if (a.k === 'meld') made.push(klLay(p, a.ids.map(id => KL.hands[p].find(c => c.id === id))));
    else klAttach(p, a.plan != null ? made[a.plan] : KL.melds.find(x => x.id === a.mid), KL.hands[p].find(x => x.id === a.cid));
  });
}
function klDiscardPick(p) {
  const h = KL.hands[p]; let best = null;
  h.forEach(c => {
    const same = h.filter(x => x !== c && x.r === c.r).length; let nb = 0;
    h.forEach(x => { if (x !== c && x.s === c.s) { const d = Math.abs(KLV(x.r) - KLV(c.r)); if (d === 1) nb += 4; else if (d === 2) nb += 2; } });
    const keep = same * 4 + nb - KLP(c) * 0.3;
    if (!best || keep < best.keep) best = { c, keep };
  });
  return best.c;
}
function klRestock() { if (!KL.stock.length && KL.disc.length > 1) { const top = KL.disc.pop(); KL.stock = mmShuffle(KL.disc.splice(0)); KL.disc = [top]; klLog('🔀 Stock habis: tumpukan buang (kecuali kartu teratas) dikocok jadi Stock baru.'); } }
function klEnd(w, rummy) {
  const rows = KL.hands.map((h, p) => ({ p, left: klSum(h), n: h.length }));
  let pts = 0, mult = 1;
  if (w >= 0) { pts = rows.reduce((a, r) => a + (r.p === w ? 0 : r.left), 0); mult = rummy ? 2 : 1; KL.score[w] += pts * mult; }
  statRound('rummy-klasik', w === 0);
  KL.res = { w, rows, pts, mult, rummy: !!rummy }; KL.phase = 'roundend'; KL.sels = Array.from({ length: KL.n }, () => []);
  if (w >= 0 && KL.score[w] >= KL.target) { KL.phase = 'over'; KL.champ = w; }
  klLog(w >= 0 ? `🏁 ${klName(w)} menghabiskan kartu${rummy ? ' sekaligus: RUMMY ×2!' : ''} (+${pts * mult})` : '⛔ Ronde buntu: tidak ada yang bisa menghabiskan kartu. Ronde berhenti tanpa pemenang.');
}
function klFinishTurn(p) {
  if (KL.tl) { KL.laid[p] = true; KL.idle = 0; } else KL.idle++;
  KL.tl = false; KL.sels[p] = []; KL.snap = null;
  if (KL.idle > KL.n * 40) return klEnd(-1, false);
  KL.turn = (p + 1) % KL.n; KL.phase = 'draw';
}
function klBotTurn(p) {
  const me = KL.hands[p], top = KL.disc[KL.disc.length - 1];
  const base = klPlan(p, me), wt = klPlan(p, me.concat(top));
  if (wt.laid > base.laid) { KL.disc.pop(); me.push(top); klLog(`${klName(p)} mengambil ${top.r}${top.s} dari tumpukan buang.`); }
  else { klRestock(); if (KL.stock.length) { me.push(KL.stock.pop()); klLog(`${klName(p)} ambil 1 kartu dari Stock.`); } else { KL.disc.pop(); me.push(top); klLog(`${klName(p)} mengambil ${top.r}${top.s} dari tumpukan buang.`); } }
  klExec(p, klPlan(p, me));
  if (!me.length) return klEnd(p, !KL.laid[p]);
  const d = klDiscardPick(p); me.splice(me.indexOf(d), 1); KL.disc.push(d); klLog(`${klName(p)} membuang ${d.r}${d.s}.`);
  if (!me.length) return klEnd(p, !KL.laid[p]);
  klFinishTurn(p);
}
/*ENDKLENGINE*/

/* ---- tampilan & alur interaktif Rummy Klasik ---- */
const klInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'rummy-klasik';
function klTick() {
  clearTimeout(klTimer); klTimer = null;
  if (!KL || cur.id !== 'rummy-klasik' || KL.phase !== 'draw' || (!klInView() && !mpHere('rummy-klasik')) || KL.humans.has(KL.turn)) return;
  const p = KL.turn;
  klTimer = setTimeout(() => { if (KL && KL.phase === 'draw' && KL.turn === p && !KL.humans.has(p)) { klBotTurn(p); klRefresh(); } }, 1000 + Math.random() * 500);
}
function klRefresh() { if (klInView()) renderPlay(); klTick(); netPush(); }
const klAs = seat => { const o = KLME; KLME = seat; try { return klView(); } finally { KLME = o; } };
const klResetBtn = () => KLME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="kl-reset">${klArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
const klCard = (c, sel) => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}${sel ? ' sel' : ''}" data-act="kl-card" data-id="${c.id}" aria-label="${c.r} ${c.s}" aria-pressed="${!!sel}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
function klView() { if (!KL) return mpHere('rummy-klasik') ? mpLobbyHtml(KLME) : klSetupView(); if (KL.phase === 'roundend' || KL.phase === 'over') return klEndView(); return klTableView(); }
function klSetupView() {
  const n = klCfg.n, k = n === 2 ? 10 : n <= 4 ? 7 : 6;
  return `<div class="card hero"><p class="goal">Main Rummy Klasik lawan Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0">${[2, 3, 4, 5, 6].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="kl-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n >= 5 ? '2 dek (104 kartu)' : '1 dek (52 kartu)'} · ${k} kartu per pemain · tanpa Joker · As hanya rendah (A-2-3)</p>
    <span class="lbl" style="margin-top:16px">Target poin</span>
    <div class="chips-row" style="padding-top:0">${[50, 100, 200].map(v => `<button class="fchip ${v === klCfg.target ? 'on' : ''}" data-act="kl-t" data-v="${v}">${v}</button>`).join('')}</div></div>
    ${mpCard('rummy-klasik')}
    <div class="dock"><button class="btn primary lg" data-act="kl-go">🎮 Mulai lawan Bot</button></div>`;
}
function klHint(me, myTurn) {
  if (!myTurn) return `⏳ Giliran **${klName(KL.turn)}**…`;
  if (KL.phase === 'draw') return `🎯 **Giliranmu:** ambil 1 kartu dari Stock **atau** 1 kartu teratas tumpukan buang (tidak bisa serok banyak).`;
  return `🃏 Pilih kartu lalu **Turunkan** (Set/Run baru), atau pilih kartu lalu ketuk susunan di meja untuk **menempel**. Akhiri dengan **Buang** 1 kartu (kecuali kartumu habis).${KL.laid[me] ? '' : ' ✨ Kamu belum pernah turun: kalau semua kartumu habis dalam giliran ini, poinmu **×2 (Rummy)**!'}`;
}
function klTableView() {
  const me = KLME, my = KL.hands[me], myTurn = KL.turn === me, drawP = myTurn && KL.phase === 'draw', meldP = myTurn && KL.phase === 'meld';
  const selCards = KL.sels[me].map(id => my.find(c => c.id === id)).filter(Boolean), top = KL.disc[KL.disc.length - 1];
  const seats = Array.from({ length: KL.n - 1 }, (_, k) => (me + k + 1) % KL.n).map(i => `<div class="seat ${KL.turn === i ? 'turn' : ''}"><b>${esc(klName(i))}</b><span class="num">🂠 × ${KL.hands[i].length}</span><span class="num" style="color:var(--muted)">${KL.laid[i] ? 'sudah turun' : 'belum turun'}</span></div>`).join('');
  const meldHtml = m => { const can = meldP && selCards.length && klAttachOrder(m, selCards); const inner = `<span class="ml">${esc(klMeldLbl(m))}</span>${m.cards.map(c => rmSmall(c)).join('')}`; return can ? `<button type="button" class="meld ok" data-act="kl-attach" data-id="${m.id}">${inner}</button>` : `<div class="meld">${inner}</div>`; };
  const areas = KL.names.map((x, p) => { const ms = KL.melds.filter(m => m.owner === p); return ms.length ? `<div><div class="area-h"><i class="dotc" style="background:var(--c${p % 8 + 1})"></i>${esc(klName(p))}</div><div class="melds">${ms.map(meldHtml).join('')}</div></div>` : ''; }).join('') || '<p style="font-size:13.5px;color:var(--muted)">Belum ada susunan di meja.</p>';
  const disc = KL.disc.slice(-6).map(c => rmSmall(c)).join('') || '<span style="font-size:13px;color:var(--muted)">kosong</span>';
  const sort = KL.sorts[me], hs = my.slice().sort(sort === 'suit' ? (a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || KLV(a.r) - KLV(b.r) : (a, b) => KLV(a.r) - KLV(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
  const canLay = meldP && selCards.length >= 3 && klShape(selCards);
  const acts = drawP ? `<div class="dock"><div class="rm-act2"><button class="btn" data-act="kl-stock" ${KL.stock.length || KL.disc.length > 1 ? '' : 'disabled'}>🂠 Ambil Stock (${KL.stock.length})</button><button class="btn primary" style="box-shadow:none" data-act="kl-disc">Ambil buangan ${top.r}${top.s}</button></div></div>`
    : meldP ? `<div class="dock"><div class="rm-act"><button class="btn" data-act="kl-undo">↩ Ulang</button><button class="btn soft" data-act="kl-lay" ${canLay ? '' : 'disabled'}>⬇ Turunkan</button><button class="btn primary" style="box-shadow:none" data-act="kl-discard" ${selCards.length === 1 ? '' : 'disabled'}>🗑 Buang</button></div></div>` : '';
  return `<div class="strip"><span class="pill">Ronde ${KL.round}</span><span class="pill gold">🎯 Target ${KL.target}</span><span class="pill">Stock ${KL.stock.length}</span></div>
  <div class="seats">${seats}</div>
  <div class="sec-t">Susunan di meja <span style="text-transform:none;letter-spacing:0;font-weight:600">· garis warna di bawah kartu = yang menurunkan</span></div>
  <div class="areas">${areas}</div>
  <div class="sec-t">Tumpukan buang (kanan = kartu teratas)</div><div class="dsc">${disc}</div>
  <div class="hint" style="margin-top:12px"><div>${md(klHint(me, myTurn))}</div></div>
  <div class="hand-h"><span>Kartumu (${my.length})</span><span style="display:flex;gap:8px;align-items:center"><span class="num" style="color:var(--muted);font-weight:600">total ${KL.score[me]}</span><button class="btn" style="min-height:34px;padding:4px 10px;font-size:12px" data-act="kl-sort">Urut: ${sort === 'suit' ? 'kembang' : 'angka'}</button></span></div>
  <div class="hand">${hs.map(c => klCard(c, KL.sels[me].includes(c.id))).join('')}</div>
  <div class="plog">${KL.log.slice(-6).map(l => `<div>${esc(l)}</div>`).join('')}</div>${acts}${klResetBtn()}`;
}
function klEndView() {
  const me = KLME, r = KL.res, over = KL.phase === 'over', rows = r.rows.slice().sort((a, b) => KL.score[b.p] - KL.score[a.p]);
  const banner = over ? '🏆 ' + esc(klName(KL.champ)) + ' juara (tembus ' + KL.target + ')!' : r.w >= 0 ? `🏁 ${esc(klName(r.w))} menang ronde ${KL.round}${r.rummy ? ' · RUMMY ×2 ✨' : ''}` : '⛔ Ronde buntu, tanpa pemenang';
  return `<div class="banner"><span>${banner}</span></div>
  <section class="lb">${rows.map((x, i) => `<article class="row ${r.w === x.p ? 'lead' : ''}"><div class="row-main"><span class="rk">${r.w === x.p ? '🏆' : i + 1}</span><div class="who"><b>${esc(klName(x.p))}${x.p === me ? ' (kamu)' : ''}</b><div class="chips">${r.w === x.p ? chip('+' + r.pts * r.mult + (r.rummy ? ' (Rummy ×2)' : ''), 'pos') : chip('Sisa ' + x.n + ' kartu = ' + x.left + ' poin', r.w >= 0 ? 'neg' : '')}</div></div><div class="val"><span class="v num">${KL.score[x.p]}</span><span class="u">total</span></div></div></article>`).join('')}</section>
  <p style="margin-top:10px;font-size:13px;color:var(--muted)">Poin pemenang = jumlah poin sisa kartu lawan (K/Q/J 10, angka 2–10 sesuai angka, As 1). Target ${KL.target} poin.</p>
  ${me === 0 ? `<div class="dock"><button class="btn primary lg" data-act="${over ? 'kl-reset2' : 'kl-next'}">${over ? '🔄 Game baru' : '▶ Mulai Ronde ' + (KL.round + 1)}</button></div>${over ? '' : klResetBtn()}` : '<div class="hint"><div>⏳ Menunggu tuan rumah…</div></div>'}`;
}

Object.assign(ACT, {
  'kl-n': t => { klCfg.n = +t.dataset.v; renderPlay(); },
  'kl-t': t => { klCfg.target = +t.dataset.v; renderPlay(); },
  'kl-go': () => { klNew(klCfg.n, klCfg.target); klArm = false; klRefresh(); },
  'kl-reset': () => { if (!klArm) { klArm = true; renderPlay(); return; } klArm = false; klClear(); KL = null; mpBackToLobby('rummy-klasik'); renderPlay(); netPush(); },
  'kl-reset2': () => { klClear(); KL = null; mpBackToLobby('rummy-klasik'); renderPlay(); netPush(); },
  'kl-next': () => { klDeal(); klRefresh(); },
  'kl-sort': () => { const me = KLME; KL.sorts[me] = KL.sorts[me] === 'suit' ? 'rank' : 'suit'; renderPlay(); },
  'kl-stock': () => {
    const me = KLME; if (!KL || KL.phase !== 'draw' || KL.turn !== me) return; klRestock(); if (!KL.stock.length) return toast('Stock kosong, ambil kartu buangan');
    KL.snap = JSON.stringify({ hands: KL.hands, stock: KL.stock, disc: KL.disc, melds: KL.melds });
    const c = KL.stock.pop(); KL.hands[me].push(c); KL.phase = 'meld'; KL.sels[me] = []; klLog(`${klName(me)} ambil 1 kartu dari Stock.`); klRefresh();
  },
  'kl-disc': () => {
    const me = KLME; if (!KL || KL.phase !== 'draw' || KL.turn !== me) return;
    KL.snap = JSON.stringify({ hands: KL.hands, stock: KL.stock, disc: KL.disc, melds: KL.melds });
    const c = KL.disc.pop(); KL.hands[me].push(c); KL.phase = 'meld'; KL.sels[me] = []; klLog(`${klName(me)} mengambil ${c.r}${c.s} dari tumpukan buang.`); klRefresh();
  },
  'kl-undo': () => {
    const me = KLME; if (!KL || KL.phase !== 'meld' || KL.turn !== me || !KL.snap) return; const d = JSON.parse(KL.snap);
    KL.hands = d.hands; KL.stock = d.stock; KL.disc = d.disc; KL.melds = d.melds; KL.phase = 'draw'; KL.sels[me] = []; KL.snap = null; KL.tl = false; klLog(`${klName(me)} mengulang giliran.`); klRefresh();
  },
  'kl-card': t => { const me = KLME; if (!KL || KL.phase !== 'meld' || KL.turn !== me) return; const id = +t.dataset.id; if (!KL.hands[me].some(c => c.id === id)) return; KL.sels[me] = KL.sels[me].includes(id) ? KL.sels[me].filter(x => x !== id) : KL.sels[me].concat(id); renderPlay(); },
  'kl-lay': () => {
    const me = KLME; if (!KL || KL.phase !== 'meld' || KL.turn !== me) return;
    const cs = KL.sels[me].map(id => KL.hands[me].find(c => c.id === id)).filter(Boolean);
    if (!klShape(cs)) return toast('Bukan Set atau Run yang sah (minimal 3 kartu; As hanya rendah A-2-3)');
    klLay(me, cs); KL.sels[me] = []; if (!KL.hands[me].length) klEnd(me, !KL.laid[me]); klRefresh();
  },
  'kl-attach': t => {
    const me = KLME; if (!KL || KL.phase !== 'meld' || KL.turn !== me) return;
    const m = KL.melds.find(x => x.id === t.dataset.id), cs = KL.sels[me].map(id => KL.hands[me].find(c => c.id === id)).filter(Boolean);
    const order = m && cs.length ? klAttachOrder(m, cs) : null; if (!order) return toast('Kartu itu tidak bisa ditempel ke susunan ini');
    order.forEach(c => klAttach(me, m, c)); KL.sels[me] = []; if (!KL.hands[me].length) klEnd(me, !KL.laid[me]); klRefresh();
  },
  'kl-discard': () => {
    const me = KLME; if (!KL || KL.phase !== 'meld' || KL.turn !== me) return;
    if (KL.sels[me].length !== 1) return toast('Pilih tepat 1 kartu untuk dibuang');
    const c = KL.hands[me].find(x => x.id === KL.sels[me][0]); if (!c) return;
    KL.hands[me].splice(KL.hands[me].indexOf(c), 1); KL.disc.push(c); KL.sels[me] = []; klLog(`${klName(me)} membuang ${c.r}${c.s}.`);
    if (!KL.hands[me].length) klEnd(me, !KL.laid[me]); else klFinishTurn(me);
    klRefresh();
  }
});

window.RD.register('rummy-klasik', {
  get: () => KL,
  set: v => { KL = v; },
  setMe: s => { KLME = s; },
  refresh: () => klRefresh(),
  start: (n, humans, names) => { klNew(n, klCfg.target); KL.humans = humans; KL.names = names; klRefresh(); }
});
