'use strict';

/* ============================================================
   MAIN LAWAN BOT — SPOONS / REBUTAN BENDA
============================================================ */
/*SPENGINE*/
const SPW = 'SPOONS';
let SP = null, spTimer = null, spArm = false, spCfg = { n: 4, fmt: 'elim' }, SPME = 0;
GAMES.find(g => g.id === 'spoons-rebutan').play = true;
const spClear = () => { clearTimeout(spTimer); spTimer = null; };
const spName = i => SP.names[i];
const spLog = m => { casinoLog(SP.names, m); SP.log.push(m); if (SP.log.length > 40) SP.log.shift(); };
const spKind = h => { const c = {}; h.forEach(x => c[x.r] = (c[x.r] || 0) + 1); return Object.values(c).some(v => v >= 4); };
const spRnd = (a, b) => a + Math.random() * (b - a);
const spSort = h => h.sort((a, b) => RK.indexOf(a.r) - RK.indexOf(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
const spOut = p => { const k = SP.ord.indexOf(p); return k < 0 ? null : k === SP.ord.length - 1 ? 'disc' : SP.ord[k + 1]; };
const spPrev = p => { const k = SP.ord.indexOf(p); return k <= 0 ? null : SP.ord[k - 1]; };
function spNew(n, fmt, humans, nm) { SP = { n, fmt, humans: humans || new Set([0]), names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], alive: [...Array(n).keys()], letters: Array(n).fill(0), round: 0, dealer: Math.floor(Math.random() * n), log: [], over: null }; if (nm) Object.entries(nm).forEach(([k, v]) => { SP.names[+k] = v; }); spDeal(); }
function spDeal() {
  SP.round++; const dk = SP.n >= 9 ? 2 : 1, d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < dk; k++) for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  mmShuffle(d);
  while (!SP.alive.includes(SP.dealer)) SP.dealer = (SP.dealer + 1) % SP.n;
  const a = SP.alive, st = a.indexOf(SP.dealer); SP.ord = a.map((_, i) => a[(st + i) % a.length]);
  SP.hands = Array.from({ length: SP.n }, () => []); SP.alive.forEach(p => { SP.hands[p] = spSort(d.splice(0, 4)); });
  SP.stock = d; SP.disc = []; SP.slot = Array(SP.n).fill(null); SP.items = a.length - 1; SP.first = null; SP.taken = []; SP.grabAt = {}; SP.wait = {}; SP.blips = []; SP.loser = null; SP.valid = null; SP.phase = 'play';
  const now = Date.now(); SP.alive.forEach(p => { if (!SP.humans.has(p)) { SP.wait[p] = now + spRnd(900, 2000); if (spKind(SP.hands[p])) spPlan(p, now); } });
  spLog(`🃏 Ronde ${SP.round}: ${spName(SP.ord[0])} jadi penarik Stock. Kartu dioper searah jarum jam. Kumpulkan 4 kartu kembar!`);
}
function spPlan(p, now) {
  if (SP.grabAt[p] != null || SP.phase !== 'play') return;
  SP.grabAt[p] = now + (Math.random() < .65 ? spRnd(250, 700) : spRnd(1200, 3000));
}
function spCanMove(p) {
  const k = SP.ord.indexOf(p); if (k < 0 || SP.hands[p].length !== 4) return false;
  const o = spOut(p); if (o !== 'disc' && SP.slot[o] != null) return false;
  return k === 0 ? SP.stock.length + SP.disc.length > 0 : SP.slot[p] != null;
}
function spDrawIn(p) {
  const k = SP.ord.indexOf(p);
  if (k === 0) { if (!SP.stock.length) { SP.stock = mmShuffle(SP.disc.splice(0)); spLog('🔀 Discard dikocok ulang jadi Stock baru.'); } SP.hands[p].push(SP.stock.pop()); }
  else { SP.hands[p].push(SP.slot[p]); SP.slot[p] = null; }
}
function spPass(p, card) {
  SP.hands[p].splice(SP.hands[p].indexOf(card), 1); spSort(SP.hands[p]);
  const o = spOut(p); if (o === 'disc') SP.disc.push(card); else SP.slot[o] = card;
  SP.blips.push(p);
}
function spBotMove(p) {
  spDrawIn(p); const h = SP.hands[p], c = {}; h.forEach(x => c[x.r] = (c[x.r] || 0) + 1);
  const mn = Math.min(...h.map(x => c[x.r])), cand = h.filter(x => c[x.r] === mn);
  spPass(p, cand[Math.floor(Math.random() * cand.length)]);
  if (spKind(SP.hands[p])) spPlan(p, Date.now());
}
function spGrab(p, now) {
  if (SP.phase === 'result' || SP.phase === 'over' || SP.taken.includes(p) || SP.items <= 0 || !SP.alive.includes(p)) return;
  SP.items--; SP.taken.push(p);
  if (SP.phase === 'play') {
    SP.first = p; SP.phase = 'grab'; spLog(`🥄 ${spName(p)} menyambar benda pertama!`);
    SP.alive.forEach(q => { if (q !== p && !SP.humans.has(q)) SP.grabAt[q] = now + spRnd(500, 2600); });
  } else spLog(`🥄 ${spName(p)} mengambil benda (${SP.taken.length}).`);
  if (SP.items === 0) spResolve();
}
function spResolve() {
  const f = SP.first, h = SP.hands[f]; SP.valid = spKind(h);
  SP.loser = SP.valid ? SP.alive.find(p => !SP.taken.includes(p)) : f;
  const lbl = h.map(c => c.r + c.s).join(' ');
  spLog(`🔎 ${spName(f)} membuka kartu: ${lbl} — ${SP.valid ? 'sah (4 kembar)' : 'BOHONG / salah sambar'}`);
  spLog(`💥 ${spName(SP.loser)} ${SP.valid ? 'tidak kebagian benda' : 'salah sambar'} dan KALAH ronde ini!`);
  SP.letters[SP.loser]++; statRound('spoons-rebutan', SP.loser !== 0);
  if (SP.fmt === 'elim') { SP.alive = SP.alive.filter(p => p !== SP.loser); if (!SP.alive.some(q => SP.humans.has(q))) SP.over = -1; else if (SP.alive.length === 1) SP.over = SP.alive[0]; }
  else if (SP.letters[SP.loser] >= 6) SP.over = SP.loser;
  SP.phase = SP.over != null ? 'over' : 'result';
  SP.dealer = (SP.dealer + 1) % SP.n;
}
function spStep(now) {
  if (SP.phase === 'play') {
    for (const p of SP.alive) if (!SP.humans.has(p) && SP.grabAt[p] != null && now >= SP.grabAt[p] && SP.phase === 'play') spGrab(p, now);
    if (SP.phase !== 'play') return;
    for (let k = SP.ord.length - 1; k >= 0; k--) { const p = SP.ord[k]; if (SP.humans.has(p) || (SP.wait[p] || 0) > now || !spCanMove(p)) continue; spBotMove(p); SP.wait[p] = now + spRnd(650, 1450); }
  } else if (SP.phase === 'grab') {
    for (const p of SP.alive) if (!SP.humans.has(p) && !SP.taken.includes(p) && SP.grabAt[p] != null && now >= SP.grabAt[p] && SP.phase === 'grab') spGrab(p, now);
  }
}
/*ENDSPENGINE*/

const spInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'spoons-rebutan';
const spSig = () => SP ? [SP.phase, SP.items, SP.alive.length, SP.taken.join(','), SP.slot.map(x => x != null ? 1 : 0).join(''), SP.hands.map(h => h.length).join(','), SP.stock.length, SP.disc.length, SP.log.length].join('|') : '';
function spTick() {
  if (spTimer) return; // jangan direset tiap ada aksi pemain, supaya Bot tidak tertahan saat banyak ketukan
  if (!SP || cur.id !== 'spoons-rebutan' || (!spInView() && !mpHere('spoons-rebutan')) || (SP.phase !== 'play' && SP.phase !== 'grab')) return;
  spTimer = setTimeout(() => {
    spTimer = null;
    if (!SP || cur.id !== 'spoons-rebutan' || (!spInView() && !mpHere('spoons-rebutan'))) return;
    const sig = spSig(); spStep(Date.now());
    SP.blips.splice(0).forEach(p => { const a = document.querySelector(`.seat[data-seat="${p}"] .av`); if (a) { a.classList.remove('blip'); void a.offsetWidth; a.classList.add('blip'); } });
    if (spSig() !== sig) spRefresh(); else spTick();
  }, 170);
}
function spRefresh() { if (spInView()) renderPlay(); spTick(); netPush(); }
const spAs = seat => { const o = SPME; SPME = seat; try { return spView(); } finally { SPME = o; } };
const spCard = c => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}" data-act="sp-card" data-id="${c.id}" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const spResetBtn = () => SPME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="sp-reset">${spArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
const spLt = p => SP.fmt === 'huruf' ? `<span class="sp-lt">${SPW.slice(0, SP.letters[p]) || '—'}</span>` : '';
function spView() { if (!SP) return mpHere('spoons-rebutan') ? mpLobbyHtml(SPME) : spSetupView(); if (SP.phase === 'result' || SP.phase === 'over') return spEndView(); return spTableView(); }
function spSetupView() {
  const n = spCfg.n;
  return `<div class="card hero"><p class="goal">Main Spoons / Rebutan Benda lawan Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0">${[3, 4, 5, 6, 7, 8, 9, 10].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="sp-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n - 1} benda di tengah meja · ${n >= 9 ? '2 dek' : '1 dek'} · 4 kartu per pemain</p>
    <span class="lbl" style="margin-top:14px">Format tamat permainan</span>
    <div class="chips-row" style="padding-top:0"><button class="fchip ${spCfg.fmt === 'elim' ? 'on' : ''}" data-act="sp-fmt" data-v="elim">Eliminasi</button><button class="fchip ${spCfg.fmt === 'huruf' ? 'on' : ''}" data-act="sp-fmt" data-v="huruf">Huruf S-P-O-O-N-S</button></div></div>
    ${mpCard('spoons-rebutan')}
    <div class="dock"><button class="btn primary lg" data-act="sp-go">🎮 Mulai Game</button></div>`;
}
function spTableView() {
  const M = SPME;
  const me = SP.alive.includes(M), k0 = SP.ord.indexOf(M), o = spOut(M), prev = spPrev(M), my = SP.hands[M], hot = spKind(my), grabPh = SP.phase === 'grab';
  const role = p => { const k = SP.ord.indexOf(p); return k === 0 ? 'Penarik Stock' : k === SP.ord.length - 1 ? 'Pemain terakhir' : 'Operan'; };
  const seats = Array.from({ length: SP.n - 1 }, (_, k) => (M + k + 1) % SP.n).map(i => {
    const alive = SP.alive.includes(i), t = SP.taken.indexOf(i);
    return `<div class="seat ${t >= 0 ? 'turn' : ''} ${alive ? '' : 'done'}"><b>${esc(spName(i))}</b><span class="num">${alive ? (t >= 0 ? '🥄 dapat benda #' + (t + 1) : role(i)) : '❌ gugur'}</span>${spLt(i)}</div>`;
  }).join('');
  const total = SP.alive.length - 1, spoons = Array.from({ length: total }, (_, i) => i < SP.items ? `<button class="sp-spoon" data-act="sp-grab" aria-label="Sambar benda">🥄</button>` : `<span class="sp-spoon sp-gone">🥄</span>`).join('');
  const outFree = o === 'disc' || (o != null && SP.slot[o] == null);
  let inHtml = '';
  if (me) {
    if (k0 === 0) inHtml = `<button class="btn" style="min-height:44px" data-act="sp-take" ${my.length === 4 && !grabPh && SP.stock.length + SP.disc.length ? '' : 'disabled'}>🂠 Tarik dari Stock (${SP.stock.length})</button>`;
    else inHtml = SP.slot[M] ? `<button type="button" class="pc back pick" data-act="sp-take" aria-label="Ambil operan"></button><span>Operan dari <b>${esc(spName(prev))}</b>, ketuk untuk ambil</span>` : `<span class="sp-slot"></span><span>Menunggu operan dari ${esc(spName(prev))}…</span>`;
  }
  const hint = !me ? 'Kamu sudah gugur. Menunggu ronde selesai…' : grabPh ? `⚡ **${spName(SP.first)}** sudah mengambil benda! **Sambar sekarang** sebelum kehabisan!` : my.length === 5 ? (outFree ? `🎯 Pilih **1 kartu** untuk dioper ${o === 'disc' ? 'ke tumpukan buang' : 'ke ' + spName(o)}. Simpan kartu yang angkanya sama.` : `⏳ Operanmu sebelumnya belum diambil ${spName(o)}. Tunggu sebentar…`) : hot ? '🔥 **4 kartu kembar!** Sambar benda sekarang!' : k0 === 0 ? 'Tarik 1 kartu dari Stock, lalu oper 1 kartu ke pemain sebelahmu.' : 'Ambil kartu operan, lalu oper 1 kartu ke pemain berikutnya. Kumpulkan 4 kartu kembar!';
  const dock = me && SP.items > 0 && !SP.taken.includes(M) ? `<div class="dock"><button class="btn grab lg" data-act="sp-grab">🥄 SAMBAR BENDA!</button></div>` : '';
  return `<div class="strip"><span class="pill">Ronde ${SP.round}</span><span class="pill gold">Benda tersisa ${SP.items}/${total}</span><span class="pill">Stock ${SP.stock.length} · Buang ${SP.disc.length}</span></div>
  <div class="seats">${seats}</div>
  <div class="card tbl ${hot || grabPh ? 'sp-hot' : ''}"><div class="tbl-h">Meja · ${role(M).length && me ? 'kamu: ' + role(M).toLowerCase() : 'penonton'}</div><div class="sp-spoons">${spoons}</div><div class="sp-in">${inHtml}</div></div>
  <div class="hint"><div>${md(hint)}</div></div>
  ${me ? `<div class="sh-sec">Kartu di tangan (${my.length}) ${SP.fmt === 'huruf' ? ' · ' + SP.letters[M] + ' huruf' : ''}</div><div class="hand" style="padding-top:12px">${my.map(spCard).join('')}</div>` : ''}
  <div class="plog">${SP.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('')}</div>${dock}${spResetBtn()}`;
}
function spEndView() {
  const M = SPME;
  const f = SP.first, order = SP.taken.concat(SP.alive.concat(SP.loser != null && !SP.alive.includes(SP.loser) ? [SP.loser] : []).filter(p => !SP.taken.includes(p)));
  const ov = SP.over != null, win = SP.fmt === 'elim' ? (SP.over >= 0 ? spName(SP.over) : null) : null;
  const banner = ov ? (SP.fmt === 'elim' ? (SP.over === -1 ? (SP.humans.size > 1 ? '😵 Semua pemain manusia gugur dari game!' : '😵 Kamu gugur dari game!') : SP.over === M ? '🏆 KAMU MENANG, pemain terakhir!' : `🏁 ${esc(spName(SP.over))} pemain terakhir yang bertahan`) : `😂 ${esc(spName(SP.over))} melengkapi S-P-O-O-N-S: KALAH TOTAL!`) : `💥 ${esc(spName(SP.loser))} kalah ronde ${SP.round}`;
  const rows = order.map((p, k) => `<article class="row ${p === SP.loser ? '' : k === 0 ? 'lead' : ''}"><div class="row-main"><span class="rk">${p === SP.loser ? '💥' : k + 1}</span><div class="who"><b>${esc(spName(p))}</b><div class="chips">${p === SP.loser ? chip(SP.valid ? 'Tidak kebagian benda' : 'Salah sambar (bohong)', 'neg') : (SP.taken.includes(p) ? chip('Dapat benda #' + (SP.taken.indexOf(p) + 1), 'pos') : chip('Tidak kebagian, tapi selamat (penyambar pertama bohong)', 'pos'))}${p === f ? chip('Penyambar pertama', 'pos') : ''}</div></div><div class="val ${SP.letters[p] ? 'neg' : ''}"><span class="v num">${SP.fmt === 'huruf' ? SPW.slice(0, SP.letters[p]) || '—' : SP.alive.includes(p) ? 'main' : 'gugur'}</span><span class="u">${SP.fmt === 'huruf' ? 'huruf' : 'status'}</span></div></div></article>`).join('');
  return `<div class="banner"><span>${banner}</span></div>
  <div class="card" style="padding:14px 16px;margin-bottom:10px"><div class="tbl-h">Bukti ${esc(spName(f))}${SP.valid ? ' ✅ sah' : ' ❌ bohong'}</div>${cardsHtml(SP.hands[f].map(c => c.r + c.s).join(' '))}</div>
  <section class="lb">${rows}</section>
  ${M === 0 ? `<div class="dock"><button class="btn primary lg" data-act="${ov ? 'sp-reset2' : 'sp-next'}">${ov ? '🔁 Main lagi' : '▶ Mulai Ronde ' + (SP.round + 1)}</button></div>${spResetBtn()}` : '<div class="hint"><div>⏳ Menunggu tuan rumah…</div></div>'}`;
}

Object.assign(ACT, {
  'sp-n': t => { spCfg.n = +t.dataset.v; renderPlay(); },
  'sp-fmt': t => { spCfg.fmt = t.dataset.v; renderPlay(); },
  'sp-go': () => { spNew(spCfg.n, spCfg.fmt); spArm = false; spRefresh(); },
  'sp-reset': () => { if (!spArm) { spArm = true; renderPlay(); return; } spArm = false; spClear(); SP = null; mpBackToLobby('spoons-rebutan'); renderPlay(); netPush(); },
  'sp-reset2': () => { spClear(); SP = null; spArm = false; mpBackToLobby('spoons-rebutan'); renderPlay(); netPush(); },
  'sp-next': () => { spClear(); spDeal(); spRefresh(); },
  'sp-take': () => {
    const M = SPME; if (!SP || SP.phase !== 'play' || !SP.alive.includes(M)) return;
    if (SP.hands[M].length !== 4) return toast('Oper dulu 1 kartu sebelum mengambil lagi');
    const k = SP.ord.indexOf(M); if (k > 0 && !SP.slot[M]) return toast('Belum ada operan masuk');
    if (k === 0 && !(SP.stock.length + SP.disc.length)) return;
    spDrawIn(M); spSort(SP.hands[M]); spRefresh();
  },
  'sp-card': t => {
    const M = SPME; if (!SP || SP.phase !== 'play' || !SP.alive.includes(M)) return;
    if (SP.hands[M].length !== 5) return toast('Ambil kartu operan dulu, baru pilih 1 kartu untuk dioper');
    const o = spOut(M); if (o !== 'disc' && SP.slot[o] != null) return toast(`Tunggu ${spName(o)} mengambil operan sebelumnya`);
    const c = SP.hands[M].find(x => x.id === +t.dataset.id); if (!c) return; spPass(M, c); SP.blips.length = 0; spRefresh();
  },
  'sp-grab': () => { const M = SPME; if (!SP || (SP.phase !== 'play' && SP.phase !== 'grab') || !SP.alive.includes(M)) return; spGrab(M, Date.now()); spRefresh(); }
});

window.RD.register('spoons-rebutan', {
  get: () => SP,
  set: v => { SP = v; },
  setMe: s => { SPME = s; },
  refresh: () => spRefresh(),
  start: (n, humans, names) => { spNew(n, spCfg.fmt); SP.humans = humans; SP.names = names; spRefresh(); }
});
