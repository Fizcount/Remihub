'use strict';

/* ============================================================
   MAIN LAWAN BOT — BOHONG (CHEAT)
============================================================ */
/*CHENGINE*/
let CH = null, chTimer = null, chArm = false, chCfg = { n: 4 }, CHME = 0;
GAMES.find(g => g.id === 'cheat-bohong').play = true;
const chClear = () => { clearTimeout(chTimer); chTimer = null; };
const chName = i => CH.names[i];
const chLog = m => { casinoLog(CH.names, m); CH.log.push(m); if (CH.log.length > 40) CH.log.shift(); };
const chRnd = (a, b) => a + Math.random() * (b - a);
const chDecks = n => n >= 6 ? 2 : 1;
const chMax = () => 4 * chDecks(CH.n);
const chSort = h => h.sort((a, b) => RK.indexOf(a.r) - RK.indexOf(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
const chNext = p => (p + 1) % CH.n;
const CHWIN = 2600;
function chNew(n, humans, nm) {
  CH = { n, names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], humans: humans || new Set([0]), sorts: Array(n).fill('rank'), game: 0, log: [] };
  if (nm) Object.entries(nm).forEach(([k, v]) => { CH.names[+k] = v; });
  chDeal();
}
function chDeal() {
  CH.game++; const dk = chDecks(CH.n), d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < dk; k++) for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  mmShuffle(d); CH.hands = Array.from({ length: CH.n }, () => []); d.forEach((c, i) => CH.hands[i % CH.n].push(c)); CH.hands.forEach(chSort);
  CH.sels = Array.from({ length: CH.n }, () => []); CH.pile = []; CH.last = null; CH.rev = null; CH.winner = null; CH.callAt = {}; CH.callEnd = 0;
  let st = CH.hands.findIndex(h => h.some(c => c.r === 'A' && c.s === '♠')); if (st < 0) st = 0;
  CH.turn = st; CH.rank = 0; CH.phase = 'play'; CH.wake = Date.now() + chRnd(1200, 2000);
  chLog(`🃏 Game ${CH.game}: ${chName(st)} memegang A♠ dan jalan duluan, wajib menyebut "As".`);
}
function chPlay(p, cards, now) {
  cards.forEach(c => CH.hands[p].splice(CH.hands[p].findIndex(x => x.id === c.id), 1));
  CH.pile.push(...cards); CH.last = { p, cards, rank: CH.rank, n: cards.length }; CH.rev = null; CH.phase = 'call'; CH.callEnd = now + CHWIN; CH.sels[p] = []; CH.callAt = {};
  chLog(`${chName(p)} menaruh ${cards.length} kartu tertutup, mengaku ${cards.length}× "${RK[CH.rank]}".`);
  chPlanCalls(now);
}
function chPlanCalls(now) {
  const L = CH.last, r = RK[L.rank], T = 4 * chDecks(CH.n);
  for (let q = 0; q < CH.n; q++) {
    if (q === L.p || CH.humans.has(q)) continue;
    const held = CH.hands[q].filter(c => c.r === r).length; let pr;
    if (held + L.n > T) pr = .96;
    else { pr = .05 + (L.n - 1) * .07 + held * .03; if (CH.hands[L.p].length === 0) pr = Math.max(pr, .6); if (CH.hands[L.p].length === 1) pr += .08; pr = Math.min(pr, .65); }
    if (Math.random() < pr) CH.callAt[q] = now + chRnd(500, 2100);
  }
}
function chAdvance(now, from) { CH.turn = chNext(from); CH.rank = (CH.rank + 1) % 13; CH.last = null; CH.callAt = {}; CH.phase = 'play'; CH.wake = now + chRnd(1100, 2000); }
function chEnd(w) { CH.winner = w; CH.phase = 'over'; CH.last = null; chLog(`🏆 ${chName(w)} menghabiskan kartu dan MENANG!`); statRound('cheat-bohong', w === 0); }
function chCall(q, now) {
  const L = CH.last; if (!L || CH.phase !== 'call' || q === L.p) return;
  const r = RK[L.rank], liar = L.cards.some(c => c.r !== r), taker = liar ? L.p : q, cnt = CH.pile.length;
  CH.hands[taker].push(...CH.pile); CH.pile = []; chSort(CH.hands[taker]);
  CH.rev = { p: L.p, caller: q, cards: L.cards, liar, taker, cnt, rank: r };
  chLog(`🚨 ${chName(q)} teriak BOHONG! Dibuka: ${L.cards.map(c => c.r + c.s).join(' ')} — ${liar ? 'BOHONG' : 'JUJUR'}. ${chName(taker)} mengangkat ${cnt} kartu.`);
  if (!liar && CH.hands[L.p].length === 0) return chEnd(L.p);
  chAdvance(now, L.p);
}
function chPassWindow(now) { const L = CH.last; CH.rev = null; if (CH.hands[L.p].length === 0) return chEnd(L.p); chAdvance(now, L.p); }
function chJunk(p, excl) {
  const h = CH.hands[p].filter(c => !excl.includes(c)); if (!h.length) return null; const cnt = {}; CH.hands[p].forEach(c => { cnt[c.r] = (cnt[c.r] || 0) + 1; });
  const mn = Math.min(...h.map(c => cnt[c.r])), cand = h.filter(c => cnt[c.r] === mn); return cand[Math.floor(Math.random() * cand.length)];
}
function chBotPlay(p, now) {
  const r = RK[CH.rank], h = CH.hands[p], mine = h.filter(c => c.r === r), max = chMax(); let pick;
  if (mine.length) { pick = mine.slice(0, max); if (pick.length < max && h.length > pick.length && Math.random() < .18) pick.push(chJunk(p, pick)); }
  else { pick = [chJunk(p, [])]; if (h.length > 4 && Math.random() < .25) { const j = chJunk(p, pick); if (j) pick.push(j); } }
  chPlay(p, pick, now);
}
function chStep(now) {
  if (CH.phase === 'play') { if (!CH.humans.has(CH.turn) && now >= CH.wake) chBotPlay(CH.turn, now); }
  else if (CH.phase === 'call') {
    const q = Object.keys(CH.callAt).map(Number).filter(k => !CH.humans.has(k) && now >= CH.callAt[k]).sort((a, b) => CH.callAt[a] - CH.callAt[b])[0];
    if (q != null) return chCall(q, now);
    if (now >= CH.callEnd) chPassWindow(now);
  }
}
/*ENDCHENGINE*/

const chInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'cheat-bohong';
const chSig = () => CH ? [CH.phase, CH.turn, CH.rank, CH.pile.length, CH.hands.map(h => h.length).join(','), CH.game, CH.log.length].join('|') : '';
function chTick() {
  if (chTimer) return;
  if (!CH || cur.id !== 'cheat-bohong' || (!chInView() && !mpHere('cheat-bohong')) || CH.phase === 'over') return;
  chTimer = setTimeout(() => {
    chTimer = null; if (!CH || cur.id !== 'cheat-bohong' || (!chInView() && !mpHere('cheat-bohong'))) return;
    const sig = chSig(); chStep(Date.now()); if (chSig() !== sig) chRefresh(); else chTick();
  }, 200);
}
function chRefresh() { if (chInView()) renderPlay(); chTick(); netPush(); }
const chAs = seat => { const o = CHME; CHME = seat; try { return chView(); } finally { CHME = o; } };
const chCard = (c, sel) => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}${sel ? ' sel' : ''}" data-act="ch-card" data-id="${c.id}" aria-label="${c.r} ${c.s}" aria-pressed="${!!sel}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const chResetBtn = () => CHME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="ch-reset">${chArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
function chView() { if (!CH) return mpHere('cheat-bohong') ? mpLobbyHtml(CHME) : chSetupView(); if (CH.phase === 'over') return chEndView(); return chTableView(); }
function chSetupView() {
  const n = chCfg.n;
  return `<div class="card hero"><p class="goal">Main Bohong (Cheat) lawan Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0;flex-wrap:wrap">${[3, 4, 5, 6, 7, 8, 9, 10].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="ch-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n >= 6 ? '2 dek (104 kartu)' : '1 dek (52 kartu)'} · kartu dibagi habis · taruh 1–${4 * chDecks(n)} kartu tertutup per giliran</p></div>
    ${mpCard('cheat-bohong')}
    <div class="dock"><button class="btn primary lg" data-act="ch-go">🎮 Mulai lawan Bot</button></div>`;
}
function chTableView() {
  const me = CHME, my = CH.hands[me], myTurn = CH.phase === 'play' && CH.turn === me, L = CH.last, call = CH.phase === 'call', r = RK[CH.rank];
  const selIds = CH.sels[me] = (CH.sels[me] || []).filter(id => my.some(c => c.id === id)), nsel = selIds.length, max = chMax();
  const seats = Array.from({ length: CH.n - 1 }, (_, k) => (me + k + 1) % CH.n).map(i => `<div class="seat ${CH.turn === i && CH.phase === 'play' ? 'turn' : ''}"><b>${esc(chName(i))}</b><span class="num">🂠 × ${CH.hands[i].length}</span><span class="num" style="color:var(--muted)">${L && L.p === i ? `mengaku ${L.n}× ${RK[L.rank]}` : CH.turn === i && CH.phase === 'play' ? 'giliran' : ' '}</span></div>`).join('');
  const stack = Array.from({ length: Math.min(5, CH.pile.length) }, (_, i) => `<span class="pc sm back" style="margin-left:${i ? -22 : 0}px"></span>`).join('') || '<span style="color:var(--muted);font-size:13px">Meja kosong</span>';
  const rev = CH.rev ? `<div class="ch-rev ${CH.rev.liar ? 'liar' : 'honest'}"><b>${CH.rev.liar ? '🤥 BOHONG!' : '😇 JUJUR!'}</b> ${esc(chName(CH.rev.caller))} menuduh ${esc(chName(CH.rev.p))}: <span class="mini" style="display:inline-flex;gap:3px;vertical-align:middle">${CH.rev.cards.map(shSm).join('')}</span><br>${esc(chName(CH.rev.taker))} mengangkat ${CH.rev.cnt} kartu.</div>` : '';
  const claim = call ? `<b>${esc(chName(L.p))}</b> menaruh ${L.n} kartu, mengaku <b>${L.n}× ${r}</b>` : `Giliran <b>${esc(chName(CH.turn))}</b> · wajib menyebut <b>${r === 'A' ? 'As' : r}</b>`;
  const hint = call ? (L.p === me ? '⏳ Kartumu sudah di meja. Menunggu apakah ada yang menuduh…' : `🚨 Curiga ${chName(L.p)} bohong? Tekan **BOHONG!** sebelum waktu habis. Salah menuduh = kamu angkat semua tumpukan!`)
    : myTurn ? `🎯 **Giliranmu:** pilih 1–${max} kartu dan taruh tertutup, mengaku sebagai **${r === 'A' ? 'As' : r}**. Tidak punya? Boleh bohong!` : `⏳ Giliran **${chName(CH.turn)}**…`;
  const hs = my.slice().sort(CH.sorts[me] === 'suit' ? (a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || RK.indexOf(a.r) - RK.indexOf(b.r) : (a, b) => RK.indexOf(a.r) - RK.indexOf(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
  const el = call ? Math.max(0, Date.now() - (CH.callEnd - CHWIN)) : 0;
  const dock = call && L.p !== me ? `<div class="dock"><button class="btn grab lg" data-act="ch-call">🚨 BOHONG!</button><div class="ch-bar"><i style="animation-duration:${CHWIN}ms;animation-delay:-${el}ms"></i></div></div>`
    : myTurn ? `<div class="dock"><button class="btn primary lg" data-act="ch-play" ${nsel && nsel <= max ? '' : 'disabled'}>⬇ Taruh ${nsel || ''} kartu sebagai "${r === 'A' ? 'As' : r}"</button></div>` : '';
  return `<div class="strip"><span class="pill">Game ${CH.game}</span><span class="pill gold">Urutan: ${r === 'A' ? 'As' : r}</span><span class="pill">Tumpukan ${CH.pile.length}</span></div>
  <div class="seats">${seats}</div>
  <div class="card tbl"><div class="tbl-h">Meja</div><div style="display:flex;align-items:center;gap:10px;padding:6px 0">${stack}<span style="margin-left:6px">${CH.pile.length} kartu</span></div><div style="font-size:13.5px">${claim}</div>${rev}</div>
  <div class="hint"><div>${md(hint)}</div></div>
  <div class="hand-h"><span>Kartumu (${my.length})</span><button class="btn" style="min-height:34px;padding:4px 10px;font-size:12px" data-act="ch-sort">Urut: ${CH.sorts[me] === 'suit' ? 'kembang' : 'angka'}</button></div>
  <div class="hand">${hs.map(c => chCard(c, selIds.includes(c.id))).join('')}</div>
  <div class="plog">${CH.log.slice(-6).map(l => `<div>${esc(l)}</div>`).join('')}</div>${dock}${chResetBtn()}`;
}
function chEndView() {
  const me = CHME, w = CH.winner, rows = CH.hands.map((h, p) => ({ p, n: h.length })).sort((a, b) => a.n - b.n);
  return `<div class="banner"><span>${w === me ? '🏆 KAMU MENANG!' : '🏁 ' + esc(chName(w)) + ' menang'}</span></div>
  <section class="lb">${rows.map((x, i) => `<article class="row ${x.p === w ? 'lead' : ''}"><div class="row-main"><span class="rk">${x.p === w ? '🏆' : i + 1}</span><div class="who"><b>${esc(chName(x.p))}${x.p === me ? ' (kamu)' : ''}</b><div class="chips">${x.p === w ? chip('Kartu habis', 'pos') : chip('Sisa ' + x.n + ' kartu', 'neg')}</div></div><div class="val"><span class="v num">${x.n}</span><span class="u">kartu</span></div></div></article>`).join('')}</section>
  ${me === 0 ? `<div class="dock"><button class="btn primary lg" data-act="ch-again">🔁 Main lagi</button></div>${chResetBtn()}` : '<div class="hint"><div>⏳ Menunggu tuan rumah…</div></div>'}`;
}

Object.assign(ACT, {
  'ch-n': t => { chCfg.n = +t.dataset.v; renderPlay(); },
  'ch-go': () => { chNew(chCfg.n); chArm = false; chRefresh(); },
  'ch-again': () => { if (!CH) return; const nm = {}; CH.names.forEach((x, i) => { nm[i] = x; }); const hm = CH.humans, n = CH.n; chClear(); chNew(n, hm, nm); chRefresh(); },
  'ch-reset': () => { if (!chArm) { chArm = true; renderPlay(); return; } chArm = false; chClear(); CH = null; mpBackToLobby('cheat-bohong'); renderPlay(); netPush(); },
  'ch-reset2': () => { chClear(); CH = null; mpBackToLobby('cheat-bohong'); renderPlay(); netPush(); },
  'ch-sort': () => { const me = CHME; CH.sorts[me] = CH.sorts[me] === 'suit' ? 'rank' : 'suit'; renderPlay(); },
  'ch-card': t => {
    const me = CHME; if (!CH || CH.phase !== 'play' || CH.turn !== me) return; const id = +t.dataset.id; if (!CH.hands[me].some(c => c.id === id)) return;
    const a = CH.sels[me]; if (a.includes(id)) CH.sels[me] = a.filter(x => x !== id); else if (a.length < chMax()) a.push(id); else toast('Maksimal ' + chMax() + ' kartu per giliran'); renderPlay();
  },
  'ch-play': () => {
    const me = CHME; if (!CH || CH.phase !== 'play' || CH.turn !== me) return;
    const cs = CH.sels[me].map(id => CH.hands[me].find(c => c.id === id)).filter(Boolean); if (!cs.length) return toast('Pilih minimal 1 kartu');
    if (cs.length > chMax()) return toast('Maksimal ' + chMax() + ' kartu'); chPlay(me, cs, Date.now()); chRefresh();
  },
  'ch-call': () => { const me = CHME; if (!CH || CH.phase !== 'call' || !CH.last || CH.last.p === me) return; chCall(me, Date.now()); chRefresh(); }
});

window.RD.register('cheat-bohong', {
  get: () => CH,
  set: v => { CH = v; },
  setMe: s => { CHME = s; },
  refresh: () => chRefresh(),
  start: (n, humans, names) => { chNew(n, humans, names); chRefresh(); }
});
