'use strict';

/* ============================================================
   MAIN LAWAN BOT — CAPSA BANTING / BIG TWO
============================================================ */
/*CBENGINE*/
const CORD = ['3','4','5','6','7','8','9','10','J','Q','K','A','2'], CSUIT = ['♦','♣','♥','♠'];
let CB = null, cbTimer = null, cbArm = false, CBME = 0;
GAMES.find(g => g.id === 'capsa-banting').play = true;
const cbClear = () => { clearTimeout(cbTimer); cbTimer = null; };
const cbName = i => CB.names[i];
const cbLog = m => { casinoLog(CB.names, m); CB.log.push(m); if (CB.log.length > 40) CB.log.shift(); };
const cbV = c => CORD.indexOf(c.r) * 4 + CSUIT.indexOf(c.s);
const cbN = r => r === 'A' ? 1 : r === 'J' ? 11 : r === 'Q' ? 12 : r === 'K' ? 13 : +r;
const cbSort = h => h.sort((a, b) => cbV(a) - cbV(b));
const cbLbl = cs => cs.map(c => c.r + c.s).join(' ');
const cbPts = n => n === 0 ? 0 : n <= 7 ? n : n <= 9 ? n * 2 : n <= 12 ? n * 3 : 52;
function cbClass(cs) {
  const n = cs.length; if (![1, 2, 3, 5].includes(n)) return null;
  const rs = cs.map(c => c.r);
  if (n < 5) { if (!rs.every(r => r === rs[0])) return null; return { n, cat: 0, score: Math.max(...cs.map(cbV)), name: ['', 'Satuan', 'Pair', 'Tris'][n] }; }
  const fl = cs.every(c => c.s === cs[0].s), cnt = {}; rs.forEach(r => cnt[r] = (cnt[r] || 0) + 1);
  const grp = Object.entries(cnt).sort((a, b) => b[1] - a[1]); let top = null;
  if (grp.length === 5) {
    const ns = cs.map(c => cbN(c.r)), tryS = a => { const q = a.slice().sort((x, y) => x - y); return q.every((v, i) => !i || v === q[i - 1] + 1) ? q[4] : null; };
    const t2 = tryS(ns.map(v => v === 1 ? 14 : v)), t1 = tryS(ns); top = t2 !== null ? t2 : t1;
  }
  const tc = top === null ? null : cs.find(c => top === 14 ? c.r === 'A' : cbN(c.r) === top);
  let cat, key, name;
  if (top !== null && fl) { cat = 5; key = top * 4 + CSUIT.indexOf(tc.s); name = 'Straight Flush'; }
  else if (grp[0][1] === 4) { cat = 4; key = CORD.indexOf(grp[0][0]); name = 'Four of a Kind'; }
  else if (grp[0][1] === 3 && grp[1][1] === 2) { cat = 3; key = CORD.indexOf(grp[0][0]); name = 'Full House'; }
  else if (fl) { cat = 2; key = CSUIT.indexOf(cs[0].s) * 371293 + cs.map(c => CORD.indexOf(c.r)).sort((a, b) => b - a).reduce((a, v) => a * 13 + v, 0); name = 'Flush'; }
  else if (top !== null) { cat = 1; key = top * 4 + CSUIT.indexOf(tc.s); name = 'Straight'; }
  else return null;
  return { n, cat, score: cat * 1e7 + key, name };
}
const cbBeats = (a, b) => a.n === b.n && b.score > a.score;
function cbCombos(h) {
  const out = [], add = cs => { const cls = cbClass(cs); if (cls) out.push({ cards: cs, cls }); };
  h.forEach(c => add([c]));
  const by = {}; h.forEach(c => (by[c.r] = by[c.r] || []).push(c));
  for (const g of Object.values(by)) {
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { add([g[i], g[j]]); for (let k = j + 1; k < g.length; k++) add([g[i], g[j], g[k]]); }
  }
  const n = h.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) add([h[a], h[b], h[c], h[d], h[e]]);
  return out;
}
function cbNew() { CB = { names: ['Kamu', ...BOTN.slice(0, 3).map(x => 'Bot ' + x)], tot: [0, 0, 0, 0], round: 0, log: [], sels: [[], [], [], []], humans: new Set([0]) }; cbDeal(); }
function cbDeal() {
  CB.round++; const d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  mmShuffle(d); CB.hands = [0, 1, 2, 3].map(i => cbSort(d.slice(i * 13, i * 13 + 13)));
  CB.table = null; CB.passes = 0; CB.last = null; CB.first = true; CB.sels = [[], [], [], []]; CB.winner = null; CB.pts = [0, 0, 0, 0]; CB.act = ['', '', '', ''];
  CB.turn = CB.hands.findIndex(h => h.some(c => c.r === '3' && c.s === '♦')); CB.phase = 'play';
  cbLog(`🃏 Ronde ${CB.round}: ${cbName(CB.turn)} memegang 3♦ dan wajib membuka dengan menyertakannya.`);
}
function cbValid(cards) {
  const cls = cbClass(cards); if (!cls) return 'Kombinasi tidak sah (boleh: satuan, pair, tris, atau 5 kartu poker)';
  if (CB.first && !cards.some(c => c.r === '3' && c.s === '♦')) return 'Langkah pertama wajib menyertakan 3♦';
  if (CB.table) { if (cls.n !== CB.table.cls.n) return `Harus ${CB.table.cls.n} kartu, sama seperti di meja`; if (!cbBeats(CB.table.cls, cls)) return 'Kombinasimu harus lebih tinggi dari yang di meja'; }
  return null;
}
function cbEnd(w) {
  CB.phase = 'roundend'; CB.winner = w; statRound('capsa-banting', w === 0);
  CB.pts = CB.hands.map((h, i) => i === w ? 0 : cbPts(h.length)); CB.pts.forEach((v, i) => CB.tot[i] += v);
  cbLog(`🏆 ${cbName(w)} menghabiskan kartu dan MENANG ronde ini!`);
}
function cbPlay(p, cards) {
  cards.forEach(c => CB.hands[p].splice(CB.hands[p].indexOf(c), 1));
  const cls = cbClass(cards); CB.table = { p, cards: cbSort(cards.slice()), cls }; CB.passes = 0; CB.last = p; CB.first = false; CB.sels[p] = [];
  CB.act = ['', '', '', ''];
  cbLog(`${cbName(p)} main ${cls.name}: ${cbLbl(CB.table.cards)}`);
  if (!CB.hands[p].length) return cbEnd(p);
  CB.turn = (p + 1) % 4;
}
function cbPass(p) {
  CB.passes++; CB.act[p] = 'PASS'; cbLog(`${cbName(p)} PASS`);
  if (CB.passes >= 3) { CB.table = null; CB.passes = 0; CB.turn = CB.last; CB.act = ['', '', '', '']; cbLog(`✨ ${cbName(CB.last)} menang putaran dan boleh membuka kombinasi apa saja.`); }
  else CB.turn = (p + 1) % 4;
}
const cbOptions = p => cbCombos(CB.hands[p]).filter(o => !cbValid(o.cards));
function cbBot(p) {
  const h = CB.hands[p], opts = cbOptions(p); if (!opts.length) return cbPass(p);
  const minOpp = Math.min(...CB.hands.filter((_, i) => i !== p).map(x => x.length));
  if (CB.table) {
    opts.sort((a, b) => a.cls.score - b.cls.score); const o = opts[0];
    if (o.cards.some(c => c.r === '2') && minOpp > 3 && h.length > 3) return cbPass(p);
    return cbPlay(p, o.cards);
  }
  let c = opts;
  if (minOpp === 1 && opts.some(o => o.cls.n > 1)) c = opts.filter(o => o.cls.n > 1);
  if (minOpp === 1 && c.every(o => o.cls.n === 1)) { c.sort((a, b) => b.cls.score - a.cls.score); return cbPlay(p, c[0].cards); }
  c.sort((a, b) => Math.min(...a.cards.map(cbV)) - Math.min(...b.cards.map(cbV)) || b.cls.n - a.cls.n);
  cbPlay(p, c[0].cards);
}
/*ENDCBENGINE*/

const cbInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'capsa-banting';
function cbTick() {
  clearTimeout(cbTimer); cbTimer = null;
  if (!CB || cur.id !== 'capsa-banting' || CB.phase !== 'play' || (!cbInView() && !mpHere('capsa-banting'))) return;
  const p = CB.turn;
  if (CB.humans.has(p)) return;
  cbTimer = setTimeout(() => { if (CB && CB.phase === 'play' && CB.turn === p && !CB.humans.has(p)) { cbBot(p); cbRefresh(); } }, 900 + Math.random() * 600);
}
function cbRefresh() { if (cbInView()) renderPlay(); cbTick(); netPush(); }
const cbAs = seat => { const o = CBME; CBME = seat; try { return cbView(); } finally { CBME = o; } };
const cbCard = (c, sel) => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}${sel ? ' sel' : ''}" data-act="cb-card" data-id="${c.id}" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const cbResetBtn = () => CBME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="cb-reset">${cbArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Mulai ulang dari awal'}</button>`;
function cbView() {
  if (!CB) {
    if (mpHere('capsa-banting')) return mpLobbyHtml(CBME);
    return `<div class="card hero"><p class="goal">Main Capsa Banting / Big Two lawan 3 Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p><p style="margin-top:8px;font-size:13px;color:var(--muted)">1 dek (52 kartu) · 13 kartu per pemain · skor penalti dihitung antar ronde, terendah unggul</p></div>
    ${mpCard('capsa-banting')}
    <div class="dock"><button class="btn primary lg" data-act="cb-go">🎮 Mulai lawan Bot</button></div>`;
  }
  return CB.phase === 'roundend' ? cbEndView() : cbTableView();
}
function cbTableView() {
  const me = CBME, hand = CB.hands[me], myTurn = CB.turn === me, mySel = CB.sels[me], sel = hand.filter(c => mySel.includes(c.id)), cls = sel.length ? cbClass(sel) : null, err = sel.length ? cbValid(sel) : null;
  const seats = [1, 2, 3].map(k => (me + k) % 4).map(i => `<div class="seat ${CB.turn === i ? 'turn' : ''}"><b>${esc(cbName(i))}</b><span class="num">🂠 ×${CB.hands[i].length}</span><span style="font-size:12px;color:var(--muted)">${CB.act[i] || '&nbsp;'}</span></div>`).join('');
  const tbl = CB.table ? `<p style="margin:0 0 4px;font-size:13px;color:var(--muted)">${esc(cbName(CB.table.p))} · ${CB.table.cls.name}</p>${cardsHtml(cbLbl(CB.table.cards))}` : '<p>Meja kosong.</p>';
  const need = CB.table ? `Harus ${CB.table.cls.n} kartu & lebih tinggi` : CB.first ? 'Wajib sertakan 3♦' : 'Bebas';
  const hint = !myTurn ? `⏳ Giliran **${cbName(CB.turn)}**…` : CB.table ? `🎯 **Giliranmu:** timpa dengan ${CB.table.cls.n} kartu yang lebih tinggi, atau tekan **PASS**.` : CB.first ? '🎯 **Kamu pegang 3♦!** Buka dengan kombinasi apa pun yang menyertakan 3♦.' : '🎯 **Kamu menang putaran:** buka kombinasi baru apa saja.';
  const can = myTurn && cls && !err, canPass = myTurn && CB.table;
  const dock = myTurn ? `<div class="dock" style="display:flex;gap:8px">${canPass ? '<button class="btn lg" style="flex:1" data-act="cb-pass">PASS</button>' : ''}<button class="btn primary lg" style="flex:2" data-act="cb-play" ${can ? '' : 'disabled'}>▶ ${cls ? esc(cls.name) : 'Mainkan'}${sel.length ? ' (' + sel.length + ')' : ''}</button></div>` : '';
  return `<div class="strip"><span class="pill">Ronde ${CB.round}</span><span class="pill">Total penalti: ${CB.tot.map((v, i) => (i === me ? 'Kamu' : cbName(i).replace('Bot ', '')) + ' ' + v).join(' · ')}</span></div>
  <div class="seats">${seats}</div>
  <div class="card tbl"><div class="tbl-h">Meja<span class="pill gold">${esc(need)}</span></div>${tbl}</div>
  <div class="hint"><div>${md(hint)}${myTurn && sel.length && err ? `<br><small>${esc(err)}</small>` : ''}</div></div>
  <div class="sh-sec">Kartu di tangan (${hand.length})</div><div class="hand" style="padding-top:12px">${hand.map(c => cbCard(c, mySel.includes(c.id))).join('')}</div>
  <div class="plog">${CB.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('')}</div>${dock}${cbResetBtn()}`;
}
function cbEndView() {
  const me = CBME, order = [0, 1, 2, 3].sort((a, b) => (a === CB.winner ? -1 : b === CB.winner ? 1 : 0) || CB.pts[a] - CB.pts[b]);
  return `<div class="banner"><span>🏆 ${esc(cbName(CB.winner))} menang ronde ${CB.round}!</span></div>
  <section class="lb">${order.map((p, k) => `<article class="row ${p === CB.winner ? 'lead' : ''}"><div class="row-main"><span class="rk">${p === CB.winner ? '🏆' : k + 1}</span><div class="who"><b>${esc(cbName(p))}${p === me ? ' (kamu)' : ''}</b><div class="chips">${p === CB.winner ? chip('Kartu habis', 'pos') : chip('Sisa ' + CB.hands[p].length + ' kartu = +' + CB.pts[p], 'neg')}</div></div><div class="val ${CB.tot[p] ? 'neg' : ''}"><span class="v num">${CB.tot[p]}</span><span class="u">total penalti</span></div></div></article>`).join('')}</section>
  <p style="margin-top:10px;font-size:13px;color:var(--muted)">Penalti terendah unggul. Sisa 1–7 kartu ×1, 8–9 ×2, 10–12 ×3, 13 kartu ×4 (52).</p>
  ${me === 0 ? `<div class="dock"><button class="btn primary lg" data-act="cb-next">▶ Mulai Ronde ${CB.round + 1}</button></div>` : '<div class="hint"><div>⏳ Menunggu tuan rumah memulai ronde berikutnya…</div></div>'}${cbResetBtn()}`;
}

Object.assign(ACT, {
  'cb-go': () => { cbNew(); cbArm = false; cbRefresh(); },
  'cb-reset': () => { if (!cbArm) { cbArm = true; renderPlay(); return; } cbArm = false; cbClear(); CB = null; mpBackToLobby('capsa-banting'); renderPlay(); netPush(); },
  'cb-next': () => { cbClear(); cbDeal(); cbRefresh(); },
  'cb-card': t => { if (!CB || CB.phase !== 'play') return; const id = +t.dataset.id, me = CBME, a = CB.sels[me]; if (!CB.hands[me].some(c => c.id === id)) return; if (a.includes(id)) CB.sels[me] = a.filter(x => x !== id); else if (a.length < 5) a.push(id); else toast('Maksimal 5 kartu'); renderPlay(); },
  'cb-pass': () => { const me = CBME; if (!CB || CB.phase !== 'play' || CB.turn !== me) return; if (!CB.table) return toast('Kamu harus membuka, tidak boleh PASS'); CB.sels[me] = []; cbPass(me); cbRefresh(); },
  'cb-play': () => {
    const me = CBME; if (!CB || CB.phase !== 'play' || CB.turn !== me) return;
    const cards = CB.hands[me].filter(c => CB.sels[me].includes(c.id)); if (!cards.length) return toast('Pilih kartu dulu');
    const e = cbValid(cards); if (e) return toast(e);
    cbPlay(me, cards); cbRefresh();
  }
});

window.RD.register('capsa-banting', {
  get: () => CB,
  set: v => { CB = v; },
  setMe: s => { CBME = s; },
  refresh: () => cbRefresh(),
  start: (n, humans, names) => { cbNew(); CB.humans = humans; CB.names = names; cbRefresh(); }
});
