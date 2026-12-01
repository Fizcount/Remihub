'use strict';

/* ============================================================
   MAIN LAWAN BOT — HEARTS (HATI)
============================================================ */
/*HTENGINE*/
const HTV = r => r === 'A' ? 14 : r === 'K' ? 13 : r === 'Q' ? 12 : r === 'J' ? 11 : +r;
const HTP = c => c.s === '♥' ? 1 : (c.s === '♠' && c.r === 'Q') ? 13 : 0;
const HTSO = ['♣', '♦', '♠', '♥'], HTDIR = ['kiri', 'kanan', 'seberang', 'tahan (tanpa oper)'];
let HT = null, htTimer = null, htArm = false, htCfg = { target: 100 }, HTME = 0;
GAMES.find(g => g.id === 'hearts-hati').play = true;
const htClear = () => { clearTimeout(htTimer); htTimer = null; };
const htName = i => HT.names[i];
const htLog = m => { casinoLog(HT.names, m); HT.log.push(m); if (HT.log.length > 40) HT.log.shift(); };
const htRnd = (a, b) => a + Math.random() * (b - a);
const htSort = (h, mode) => h.sort(mode === 'rank' ? (a, b) => HTV(a.r) - HTV(b.r) || HTSO.indexOf(a.s) - HTSO.indexOf(b.s) : (a, b) => HTSO.indexOf(a.s) - HTSO.indexOf(b.s) || HTV(a.r) - HTV(b.r));
const htRP = i => HT.taken[i].reduce((a, c) => a + HTP(c), 0);
function htNew(humans, nm, target) {
  HT = { names: ['Kamu', ...BOTN.slice(0, 3).map(x => 'Bot ' + x)], humans: humans || new Set([0]), sorts: Array(4).fill('suit'), target: target || 100, scores: [0, 0, 0, 0], round: 0, log: [], winner: null };
  if (nm) Object.entries(nm).forEach(([k, v]) => { HT.names[+k] = v; });
  htDeal();
}
function htDeal() {
  const now = Date.now(); HT.round++; const d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  mmShuffle(d); HT.hands = [[], [], [], []]; d.forEach((c, i) => HT.hands[i % 4].push(c)); HT.hands.forEach(h => htSort(h, 'suit'));
  HT.dir = (HT.round - 1) % 4; HT.sels = [[], [], [], []]; HT.ready = [false, false, false, false]; HT.passAt = [0, 1, 2, 3].map(() => now + htRnd(1600, 3600));
  HT.taken = [[], [], [], []]; HT.trick = []; HT.tn = 0; HT.broken = false; HT.recv = [null, null, null, null]; HT.rp = [0, 0, 0, 0]; HT.moon = -1; HT.win = null; HT.winner = null; HT.turn = 0;
  htLog(`🃏 Ronde ${HT.round}: oper ke ${HTDIR[HT.dir]}.`);
  if (HT.dir === 3) htStartPlay(now); else HT.phase = 'pass';
}
function htStartPlay(now) {
  HT.phase = 'play'; HT.turn = HT.hands.findIndex(h => h.some(c => c.r === '2' && c.s === '♣')); HT.wake = now + htRnd(1000, 1600);
  htLog(`${htName(HT.turn)} memegang 2♣ dan wajib membuka trik pertama.`);
}
function htDoPass(now) {
  const d = HT.dir, give = i => d === 0 ? (i + 1) % 4 : d === 1 ? (i + 3) % 4 : (i + 2) % 4;
  const out = HT.sels.map((ids, i) => ids.map(x => HT.hands[i].find(c => c.id === x)));
  out.forEach((cs, i) => cs.forEach(c => HT.hands[i].splice(HT.hands[i].indexOf(c), 1)));
  out.forEach((cs, i) => { const t = give(i); HT.hands[t].push(...cs); HT.recv[t] = cs.slice(); });
  HT.hands.forEach(h => htSort(h, 'suit')); HT.sels = [[], [], [], []];
  htLog('🔀 Semua pemain sudah mengoper 3 kartu.'); htStartPlay(now);
}
function htLegal(p) {
  const h = HT.hands[p], tr = HT.trick;
  if (HT.tn === 0 && !tr.length) { const c = h.find(x => x.r === '2' && x.s === '♣'); return c ? [c] : h.slice(); }
  if (!tr.length) { if (HT.broken) return h.slice(); const nh = h.filter(c => c.s !== '♥'); return nh.length ? nh : h.slice(); }
  const ls = tr[0].c.s, f = h.filter(c => c.s === ls); if (f.length) return f;
  if (HT.tn === 0) { const ok = h.filter(c => !HTP(c)); return ok.length ? ok : h.slice(); }
  return h.slice();
}
function htWhy(p, c) {
  const h = HT.hands[p], tr = HT.trick;
  if (HT.tn === 0 && !tr.length) return 'Trik pertama: wajib buka dengan 2♣';
  if (!tr.length) return 'Hati belum pecah: belum boleh membuka dengan ♥';
  const ls = tr[0].c.s; if (h.some(x => x.s === ls)) return 'Wajib ikut jenis ' + ls;
  return 'Trik pertama: dilarang membuang ♥ atau Q♠';
}
function htPlay(p, c, now) {
  const h = HT.hands[p]; h.splice(h.findIndex(x => x.id === c.id), 1); HT.sels[p] = []; HT.trick.push({ p, c });
  if (c.s === '♥' && !HT.broken) { HT.broken = true; htLog('💔 Hati sudah pecah! Sekarang boleh membuka trik dengan ♥.'); }
  htLog(`${htName(p)} menaruh ${c.r}${c.s}`);
  if (HT.trick.length < 4) { HT.turn = (p + 1) % 4; HT.wake = now + htRnd(900, 1600); return; }
  const ls = HT.trick[0].c.s; let w = HT.trick[0]; HT.trick.forEach(t => { if (t.c.s === ls && HTV(t.c.r) > HTV(w.c.r)) w = t; });
  HT.win = w.p; HT.phase = 'trickend'; HT.wake = now + 1700; const pts = HT.trick.reduce((a, t) => a + HTP(t.c), 0);
  htLog(`${htName(w.p)} memenangkan trik${pts ? ` (+${pts} poin)` : ''}.`);
}
function htAfterTrick(now) {
  const w = HT.win; HT.trick.forEach(t => HT.taken[w].push(t.c)); HT.trick = []; HT.tn++; HT.win = null;
  if (HT.tn === 13) return htRoundEnd();
  HT.turn = w; HT.phase = 'play'; HT.wake = now + htRnd(900, 1500);
}
function htRoundEnd() {
  const pts = [0, 1, 2, 3].map(htRP), moon = pts.findIndex(x => x === 26); HT.moon = moon;
  HT.rp = moon >= 0 ? pts.map((_, i) => i === moon ? 0 : 26) : pts; HT.rp.forEach((v, i) => { HT.scores[i] += v; });
  if (moon >= 0) htLog(`🌙 ${htName(moon)} berhasil SHOOT THE MOON! Ketiga lawan +26 poin.`);
  htLog(`Ronde ${HT.round} selesai. ` + HT.scores.map((v, i) => `${htName(i)} ${v}`).join(', '));
  const mx = Math.max(...HT.scores), mn = Math.min(...HT.scores);
  if (mx >= HT.target && HT.scores.filter(x => x === mn).length === 1) { HT.phase = 'over'; HT.winner = HT.scores.indexOf(mn); htLog(`🏆 ${htName(HT.winner)} menang dengan poin terendah (${mn})!`); statRound('hearts-hati', HT.winner === 0); }
  else { HT.phase = 'roundend'; if (mx >= HT.target) htLog('Skor terendah seri, lanjut satu ronde lagi.'); }
}
function htBotPass(p) {
  const h = HT.hands[p], sp = h.filter(c => c.s === '♠').length;
  const sc = c => c.s === '♠' && c.r === 'Q' ? (sp <= 5 ? 200 : 60) : c.s === '♠' && (c.r === 'A' || c.r === 'K') ? (sp <= 5 ? 120 : 8) : c.s === '♥' ? (HTV(c.r) >= 10 ? 25 + HTV(c.r) : HTV(c.r)) : HTV(c.r);
  return h.slice().sort((a, b) => sc(b) - sc(a) || a.id - b.id).slice(0, 3).map(c => c.id);
}
function htBotPlay(p, now) {
  const lg = htLegal(p), tr = HT.trick, v = c => HTV(c.r); let pick;
  const asc = lg.slice().sort((a, b) => v(a) - v(b)), desc = asc.slice().reverse(), isQ = c => c.s === '♠' && c.r === 'Q';
  if (lg.length === 1) pick = lg[0];
  else if (!tr.length) { const safe = asc.filter(c => !isQ(c) && c.s !== '♥'); pick = (safe.length ? safe : asc)[0]; }
  else {
    const ls = tr[0].c.s, follow = lg[0].s === ls, pts = tr.reduce((a, t) => a + HTP(t.c), 0), last = tr.length === 3;
    if (follow) {
      const hi = Math.max(...tr.filter(t => t.c.s === ls).map(t => v(t.c))), lower = desc.filter(c => v(c) < hi), nq = desc.filter(c => !isQ(c));
      if (last) pick = pts === 0 ? (nq[0] || desc[0]) : (lower[0] || nq[0] || desc[0]);
      else if (lower.length) pick = lower.find(isQ) || lower[0];
      else pick = (nq.length ? nq : desc).slice(-1)[0];
    } else pick = desc.find(isQ) || desc.find(c => c.s === '♥') || desc[0];
  }
  htPlay(p, pick, now);
}
function htStep(now) {
  if (HT.phase === 'pass') {
    for (let b = 0; b < 4; b++) if (!HT.humans.has(b) && !HT.ready[b] && now >= HT.passAt[b]) { HT.sels[b] = htBotPass(b); HT.ready[b] = true; }
    if (HT.ready.every(Boolean)) htDoPass(now);
  } else if (HT.phase === 'play') { if (!HT.humans.has(HT.turn) && now >= HT.wake) htBotPlay(HT.turn, now); }
  else if (HT.phase === 'trickend' && now >= HT.wake) htAfterTrick(now);
}
/*ENDHTENGINE*/

const htInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'hearts-hati';
const htSig = () => HT ? [HT.phase, HT.turn, HT.tn, HT.trick.length, HT.hands.map(h => h.length).join(','), HT.round, HT.log.length, HT.ready.join(), HT.win].join('|') : '';
function htTick() {
  if (htTimer) return;
  if (!HT || cur.id !== 'hearts-hati' || (!htInView() && !mpHere('hearts-hati')) || HT.phase === 'roundend' || HT.phase === 'over') return;
  htTimer = setTimeout(() => {
    htTimer = null; if (!HT || cur.id !== 'hearts-hati' || (!htInView() && !mpHere('hearts-hati'))) return;
    const sig = htSig(); htStep(Date.now()); if (htSig() !== sig) htRefresh(); else htTick();
  }, 200);
}
function htRefresh() { if (htInView()) renderPlay(); htTick(); netPush(); }
const htAs = seat => { const o = HTME; HTME = seat; try { return htView(); } finally { HTME = o; } };
const htCardB = (c, sel, dis) => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}${sel ? ' sel' : ''}${dis ? ' dim' : ''}" data-act="ht-card" data-id="${c.id}" aria-label="${c.r} ${c.s}" aria-pressed="${!!sel}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const htCardP = c => `<span class="pc${isRed(c.s) ? ' red' : ''}" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></span>`;
const htResetBtn = () => HTME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="ht-reset">${htArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
function htView() { if (!HT) return mpHere('hearts-hati') ? mpLobbyHtml(HTME) : htSetupView(); if (HT.phase === 'roundend' || HT.phase === 'over') return htEndView(); return htTableView(); }
function htSetupView() {
  return `<div class="card hero"><p class="goal">Main Hearts (Hati) lawan 3 Bot dengan aturan resmi yang sama dengan tab Aturan. Hindari ♥ dan Q♠, poin terendah menang.</p>
    <span class="lbl" style="margin-top:16px">Target poin (game selesai)</span>
    <div class="chips-row" style="padding-top:0;flex-wrap:wrap">${[50, 100, 150].map(v => `<button class="fchip ${v === htCfg.target ? 'on' : ''}" data-act="ht-t" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">4 pemain · 13 kartu · oper 3 kartu (kiri, kanan, seberang, tahan)</p></div>
    ${mpCard('hearts-hati')}
    <div class="dock"><button class="btn primary lg" data-act="ht-go">🎮 Mulai lawan Bot</button></div>`;
}
function htTableView() {
  const me = HTME, my = HT.hands[me], pass = HT.phase === 'pass', myTurn = HT.phase === 'play' && HT.turn === me, tr = HT.trick;
  const legal = myTurn ? htLegal(me) : [], sels = HT.sels[me] = (HT.sels[me] || []).filter(id => my.some(c => c.id === id)), ready = HT.ready[me];
  const seats = [1, 2, 3].map(k => (me + k) % 4).map(i => { const rp = htRP(i); return `<div class="seat ${HT.turn === i && HT.phase === 'play' ? 'turn' : ''}"><b>${esc(htName(i))}</b><span class="num">🂠 × ${HT.hands[i].length}</span><span class="num" style="color:var(--muted)">${pass ? (HT.ready[i] ? '✓ siap' : 'memilih…') : HT.turn === i && HT.phase === 'play' ? 'giliran' : ' '}</span></div>`; }).join('');
  const slots = tr.length ? tr.map(t => `<div class="ht-sl ${HT.phase === 'trickend' && HT.win === t.p ? 'w' : ''}"><span>${esc(htName(t.p))}</span>${htCardP(t.c)}</div>`).join('') : `<span style="color:var(--muted);font-size:13px">${pass ? 'Pilih 3 kartu untuk dioper ke ' + HTDIR[HT.dir] : 'Meja kosong'}</span>`;
  const scoreRow = [0, 1, 2, 3].map(i => `<span class="${i === me ? 'me' : ''}">${esc(htName(i))}: <b>${HT.scores[i]}</b>${htRP(i) ? ` <i>(+${htRP(i)})</i>` : ''}</span>`).join('');
  let hint;
  if (pass) hint = ready ? '⏳ Menunggu pemain lain memilih kartu operan…' : `🔀 Pilih **3 kartu** untuk dioper ke **${HTDIR[HT.dir]}**. Buang yang berbahaya: Q♠, A♠/K♠ (kalau sekopmu sedikit), atau Hati tinggi.`;
  else if (HT.phase === 'trickend') hint = `${esc(htName(HT.win))} memenangkan trik ini…`;
  else if (myTurn) { const ls = tr.length ? tr[0].c.s : null; hint = !tr.length ? (HT.tn === 0 ? '🎯 **Giliranmu:** kamu memegang 2♣, buka trik dengan 2♣.' : '🎯 **Giliranmu membuka trik.** Pilih satu kartu.') : legal.every(c => c.s === ls) ? `🎯 **Giliranmu:** wajib ikut jenis **${ls}**.` : `🎯 **Giliranmu:** tidak punya ${ls}, buang kartu bebas${HT.tn === 0 ? ' (bukan ♥ / Q♠)' : ''}!`; }
  else hint = `⏳ Giliran **${esc(htName(HT.turn))}**…`;
  const rc = HT.recv[me] && HT.tn < 2 && HT.dir !== 3 ? `<div class="hint"><div>📥 Kartu yang kamu terima: <b>${HT.recv[me].map(c => c.r + c.s).join(' ')}</b></div></div>` : '';
  const hs = my.slice(); htSort(hs, HT.sorts[me]);
  const cardsH = hs.map(c => { const dis = myTurn && !legal.includes(c); return htCardB(c, sels.includes(c.id), dis || (pass && ready)); }).join('');
  const dock = pass ? (ready ? '' : `<div class="dock"><button class="btn primary lg" data-act="ht-pass" ${sels.length === 3 ? '' : 'disabled'}>➔ Oper ${sels.length}/3 kartu ke ${HTDIR[HT.dir]}</button></div>`)
    : myTurn ? `<div class="dock"><button class="btn primary lg" data-act="ht-play" ${sels.length === 1 ? '' : 'disabled'}>⬇ Taruh kartu</button></div>` : '';
  return `<div class="strip"><span class="pill">Ronde ${HT.round}</span><span class="pill gold">Oper: ${HTDIR[HT.dir]}</span><span class="pill">🎯 Target ${HT.target}</span>${HT.broken ? '<span class="pill">💔 Hati pecah</span>' : ''}</div>
  <div class="seats">${seats}</div>
  <div class="card tbl"><div class="tbl-h">Meja · trik ${Math.min(13, HT.tn + (pass ? 0 : 1))}/13</div><div class="ht-t">${slots}</div><div class="ht-sc">${scoreRow}</div></div>
  <div class="hint"><div>${md(hint)}</div></div>${rc}
  <div class="hand-h"><span>Kartumu (${my.length})</span><button class="btn" style="min-height:34px;padding:4px 10px;font-size:12px" data-act="ht-sort">Urut: ${HT.sorts[me] === 'rank' ? 'angka' : 'kembang'}</button></div>
  <div class="hand">${cardsH}</div>
  <div class="plog">${HT.log.slice(-6).map(l => `<div>${esc(l)}</div>`).join('')}</div>${dock}${htResetBtn()}`;
}
function htEndView() {
  const me = HTME, over = HT.phase === 'over', rows = [0, 1, 2, 3].map(p => ({ p, rp: HT.rp[p], t: HT.scores[p], h: HT.taken[p].filter(c => c.s === '♥').length, q: HT.taken[p].some(c => c.s === '♠' && c.r === 'Q') })).sort((a, b) => a.t - b.t);
  const banner = over ? (HT.winner === me ? '🏆 KAMU MENANG!' : '🏁 ' + esc(htName(HT.winner)) + ' menang') : 'Ronde ' + HT.round + ' selesai';
  return `<div class="banner"><span>${banner}</span></div>${HT.moon >= 0 ? `<div class="hint"><div>🌙 <b>${esc(htName(HT.moon))}</b> berhasil Shoot the Moon! Ketiga lawan +26 poin.</div></div>` : ''}
  <section class="lb">${rows.map((x, i) => `<article class="row ${i === 0 ? 'lead' : ''}"><div class="row-main"><span class="rk">${i === 0 && over ? '🏆' : i + 1}</span><div class="who"><b>${esc(htName(x.p))}${x.p === me ? ' (kamu)' : ''}</b><div class="chips">${chip('Ronde ini +' + x.rp, x.rp === 0 ? 'pos' : x.rp >= 13 ? 'neg' : '')}${chip('♥ ' + x.h)}${x.q ? chip('Q♠ 13', 'neg') : ''}</div></div><div class="val"><span class="v num">${x.t}</span><span class="u">poin</span></div></div></article>`).join('')}</section>
  ${me === 0 ? `<div class="dock"><button class="btn primary lg" data-act="${over ? 'ht-again' : 'ht-next'}">${over ? '🔁 Main lagi' : '▶ Ronde berikutnya'}</button></div>${htResetBtn()}` : '<div class="hint"><div>⏳ Menunggu tuan rumah…</div></div>'}`;
}

Object.assign(ACT, {
  'ht-t': t => { htCfg.target = +t.dataset.v; renderPlay(); },
  'ht-go': () => { htNew(new Set([0]), null, htCfg.target); htArm = false; htRefresh(); },
  'ht-again': () => { if (!HT) return; const nm = {}; HT.names.forEach((x, i) => { nm[i] = x; }); const hm = HT.humans, tg = HT.target; htClear(); htNew(hm, nm, tg); htRefresh(); },
  'ht-next': () => { if (!HT || HT.phase !== 'roundend') return; htDeal(); htRefresh(); },
  'ht-reset': () => { if (!htArm) { htArm = true; renderPlay(); return; } htArm = false; htClear(); HT = null; mpBackToLobby('hearts-hati'); renderPlay(); netPush(); },
  'ht-reset2': () => { htClear(); HT = null; mpBackToLobby('hearts-hati'); renderPlay(); netPush(); },
  'ht-sort': () => { const me = HTME; HT.sorts[me] = HT.sorts[me] === 'suit' ? 'rank' : 'suit'; renderPlay(); },
  'ht-card': t => {
    const me = HTME; if (!HT) return; const id = +t.dataset.id, c = HT.hands[me].find(x => x.id === id); if (!c) return;
    if (HT.phase === 'pass') { if (HT.ready[me]) return; const a = HT.sels[me]; if (a.includes(id)) HT.sels[me] = a.filter(x => x !== id); else if (a.length < 3) a.push(id); else toast('Maksimal 3 kartu'); renderPlay(); }
    else if (HT.phase === 'play' && HT.turn === me) { if (!htLegal(me).includes(c)) return toast(htWhy(me, c)); HT.sels[me] = HT.sels[me][0] === id ? [] : [id]; renderPlay(); }
  },
  'ht-pass': () => { const me = HTME; if (!HT || HT.phase !== 'pass' || HT.ready[me]) return; if (HT.sels[me].length !== 3) return toast('Pilih tepat 3 kartu'); HT.ready[me] = true; if (HT.ready.every(Boolean)) htDoPass(Date.now()); htRefresh(); },
  'ht-play': () => {
    const me = HTME; if (!HT || HT.phase !== 'play' || HT.turn !== me) return; const c = HT.hands[me].find(x => x.id === HT.sels[me][0]); if (!c) return toast('Pilih 1 kartu');
    if (!htLegal(me).includes(c)) return toast(htWhy(me, c)); htPlay(me, c, Date.now()); htRefresh();
  }
});

window.RD.register('hearts-hati', {
  get: () => HT,
  set: v => { HT = v; },
  setMe: s => { HTME = s; },
  refresh: () => htRefresh(),
  start: (n, humans, names) => { htNew(humans, names, htCfg.target); htRefresh(); }
});
