'use strict';

/* ============================================================
   MAIN LAWAN BOT — SHITHEAD / PALACE
============================================================ */
/*SHENGINE*/
const SORD = ['3','4','5','6','7','8','9','J','Q','K','A'], SSUIT = ['♠','♥','♣','♦'];
let SH = null, shTimer = null, shArm = false, shCfg = { n: 3 }, SHME = 0;
GAMES.find(g => g.id === 'shithead-palace').play = true;
const shClear = () => { clearTimeout(shTimer); shTimer = null; };
const shName = i => SH.names[i];
const shLog = m => { casinoLog(SH.names, m); SH.log.push(m); if (SH.log.length > 40) SH.log.shift(); };
const shKey = r => r === '2' ? 11 : r === '10' ? 12 : SORD.indexOf(r);
const shQ = c => c.r === '2' ? 14 : c.r === '10' ? 13 : SORD.indexOf(c.r) + 1;
const shSort = h => h.sort((a, b) => shKey(a.r) - shKey(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
const shDone = p => !SH.hands[p].length && !SH.up[p].length && !SH.down[p].length;
const shActive = () => SH.names.map((_, i) => i).filter(p => !shDone(p));
const shNext = p => { for (let k = 1; k <= SH.n; k++) { const i = (p + k) % SH.n; if (!shDone(i)) return i; } return p; };
const shSrc = p => SH.hands[p].length ? 'hand' : SH.up[p].length ? 'up' : SH.down[p].length ? 'down' : null;
const shTopIdx = () => { if (!SH.pile.length) return -1; const t = SH.pile[SH.pile.length - 1].r; return t === '2' ? -1 : SORD.indexOf(t); };
const shCanRank = r => r === '2' || r === '10' || SORD.indexOf(r) >= shTopIdx();
const shLbl = cs => cs.map(c => c.r + c.s).join(' ');
function shNew(n, humans) { SH = { n, names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], shit: Array(n).fill(0), round: 0, log: [], humans: humans || new Set([0]) }; shDeal(); }
function shDeal() {
  SH.round++; const dk = SH.n > 5 ? 2 : 1, d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < dk; k++) for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  mmShuffle(d);
  SH.down = Array.from({ length: SH.n }, () => d.splice(0, 3)); SH.up = Array.from({ length: SH.n }, () => d.splice(0, 3)); SH.hands = Array.from({ length: SH.n }, () => d.splice(0, 3));
  SH.stock = d; SH.pile = []; SH.out = []; SH.sels = Array.from({ length: SH.n }, () => []); SH.sws = Array(SH.n).fill(null); SH.ready = new Set(); SH.must = null; SH.first = null; SH.burned = 0; SH.loser = null;
  for (let p = 1; p < SH.n; p++) if (!SH.humans.has(p)) { const all = SH.hands[p].concat(SH.up[p]).sort((a, b) => shQ(b) - shQ(a)); SH.up[p] = all.slice(0, 3); SH.hands[p] = all.slice(3); }
  SH.hands.forEach(shSort); SH.up.forEach(shSort);
  SH.phase = 'swap'; SH.turn = 0; shLog(`🃏 Ronde ${SH.round}: kartu dibagi. Tukar kartu tangan dengan kartu terbukamu, lalu mulai.`);
}
function shFirst() {
  for (const r of SORD) {
    const hs = SH.hands.map((h, p) => ({ p, cs: h.filter(c => c.r === r) })).filter(x => x.cs.length); if (!hs.length) continue;
    const mx = Math.max(...hs.map(x => x.cs.length)); let best = hs.filter(x => x.cs.length === mx);
    if (best.length > 1) best = best.slice().sort((a, b) => Math.min(...a.cs.map(c => SSUIT.indexOf(c.s))) - Math.min(...b.cs.map(c => SSUIT.indexOf(c.s))));
    return { p: best[0].p, rank: r };
  }
  return { p: 0, rank: null };
}
function shMaybeStart() { if (SH.phase === 'swap' && [...SH.humans].every(h => SH.ready.has(h))) shStart(); }
function shStart() {
  SH.first = shFirst(); SH.turn = SH.first.p; SH.must = SH.first.rank; SH.phase = 'play';
  shLog(SH.must ? `▶️ ${shName(SH.turn)} pegang angka ${SH.must} terkecil di tangan dan jalan duluan dengan angka itu.` : `▶️ ${shName(SH.turn)} jalan duluan (bebas).`);
}
const shFour = () => { const n = SH.pile.length; if (n < 4) return false; const r = SH.pile[n - 1].r; return SH.pile.slice(-4).every(c => c.r === r); };
function shBurn(msg) { SH.burned += SH.pile.length; SH.pile = []; shLog(msg); }
function shRefill(p) { while (SH.stock.length && SH.hands[p].length < 3) SH.hands[p].push(SH.stock.pop()); shSort(SH.hands[p]); }
function shPickup(p) { SH.hands[p].push(...SH.pile); SH.pile = []; shSort(SH.hands[p]); SH.must = null; SH.sels[p] = []; shLog(`📥 ${shName(p)} mengangkat seluruh tumpukan.`); SH.turn = shNext(p); }
function shEnd(last) { statRound('shithead-palace', last !== 0); SH.phase = 'roundend'; SH.loser = last; SH.shit[last]++; SH.out.push(last); shLog(`💩 ${shName(last)} jadi SHITHEAD!`); }
function shPut(p, cards, valid) {
  SH.must = null; SH.sels[p] = [];
  SH.pile.push(...cards);
  if (!valid) { shLog(`${shName(p)} membuka ${shLbl(cards)} dari kartu tertutup: terlalu kecil!`); return shPickup(p); }
  shLog(`${shName(p)} main ${shLbl(cards)}`);
  let again = false; const r = cards[0].r;
  if (r === '10') { shBurn(`🔥 ${shName(p)} membakar tumpukan dengan 10 dan jalan lagi.`); again = true; }
  else if (shFour()) { shBurn(`🔥 4 kartu kembar beruntun: tumpukan terbakar, ${shName(p)} jalan lagi.`); again = true; }
  else if (r === '2') shLog('🔄 Reset: nilai tumpukan jadi 2, pemain berikutnya bebas.');
  shRefill(p);
  if (shDone(p)) { SH.out.push(p); shLog(`🏁 ${shName(p)} habis kartu dan keluar dari game (urutan ${SH.out.length}).`); again = false; }
  const act = shActive(); if (act.length <= 1) return shEnd(act[0]);
  SH.turn = again ? p : shNext(p);
}
function shPlay(p, cards) { const list = shSrc(p) === 'hand' ? SH.hands[p] : SH.up[p]; cards.forEach(c => list.splice(list.indexOf(c), 1)); shPut(p, cards, true); }
function shFlip(p, c) { SH.down[p].splice(SH.down[p].indexOf(c), 1); shPut(p, [c], shCanRank(c.r)); }
function shLegal(p) { const src = shSrc(p); if (src === 'down') return []; return (src === 'hand' ? SH.hands[p] : SH.up[p]).filter(c => shCanRank(c.r) && (!SH.must || c.r === SH.must)); }
function shBotTurn(p) {
  const src = shSrc(p);
  if (src === 'down') return shFlip(p, SH.down[p][Math.floor(Math.random() * SH.down[p].length)]);
  const legal = shLegal(p); if (!legal.length) return shPickup(p);
  const byR = {}; legal.forEach(c => (byR[c.r] = byR[c.r] || []).push(c));
  const ranks = Object.keys(byR), normals = ranks.filter(r => r !== '2' && r !== '10').sort((a, b) => SORD.indexOf(a) - SORD.indexOf(b));
  let pick, cards;
  const tp = SH.pile.length ? SH.pile[SH.pile.length - 1] : null; let run = 0; for (let i = SH.pile.length - 1; i >= 0 && SH.pile[i].r === tp.r; i--) run++;
  const comp = tp && normals.find(r => r === tp.r && run + byR[r].length >= 4);
  if (comp) { pick = comp; cards = byR[pick].slice(0, 4 - run); }
  else {
    if (ranks.includes('10') && SH.pile.length >= 7) pick = '10';
    else if (normals.length) pick = normals[0];
    else pick = ranks.includes('10') && SH.pile.length >= 3 ? '10' : ranks.includes('2') ? '2' : '10';
    cards = (pick === '2' || pick === '10') ? [byR[pick][0]] : byR[pick].slice(0, 4);
  }
  shPlay(p, cards);
}
/*ENDSHENGINE*/

/* ---- tampilan & alur interaktif Shithead ---- */
const shInView = () => route.n === 'game' && route.tab === 'play' && cur.id === 'shithead-palace';
function shTick() {
  clearTimeout(shTimer); shTimer = null;
  if (!SH || cur.id !== 'shithead-palace' || SH.phase !== 'play' || (!shInView() && !mpHere('shithead-palace'))) return;
  const p = SH.turn;
  if (SH.humans.has(p)) { if (shSrc(p) !== 'down' && !shLegal(p).length) shTimer = setTimeout(() => { if (SH && SH.phase === 'play' && SH.turn === p && SH.humans.has(p)) { shPickup(p); shRefresh(); } }, 1400); return; }
  shTimer = setTimeout(() => { if (SH && SH.phase === 'play' && SH.turn === p && !SH.humans.has(p)) { shBotTurn(p); shRefresh(); } }, 900 + Math.random() * 500);
}
function shRefresh() { if (shInView()) renderPlay(); shTick(); netPush(); }
const shAs = seat => { const o = SHME; SHME = seat; try { return shView(); } finally { SHME = o; } };
const shCard = (c, o = {}) => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}${o.sel ? ' sel' : ''}${o.dim ? ' dim' : ''}" data-act="sh-card" data-id="${c.id}" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const shSm = c => `<span class="pc sm${isRed(c.s) ? ' red' : ''}" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></span>`;
const shResetBtn = () => SHME !== 0 ? '' : `<button class="btn" style="width:100%;margin-top:14px" data-act="sh-reset">${shArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
function shView() { if (!SH) return mpHere('shithead-palace') ? mpLobbyHtml(SHME) : shSetupView(); if (SH.phase === 'roundend') return shEndView(); return shTableView(); }
function shSetupView() {
  const n = shCfg.n;
  return `<div class="card hero"><p class="goal">Main Shithead / Palace lawan Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0">${[2, 3, 4, 5, 6].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="sh-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n > 5 ? '2 dek (104 kartu)' : '1 dek (52 kartu)'} · 9 kartu per pemain (3 tertutup, 3 terbuka, 3 di tangan)</p></div>
    ${mpCard('shithead-palace')}
    <div class="dock"><button class="btn primary lg" data-act="sh-go">🎮 Mulai lawan Bot</button></div>`;
}
function shHint(me, myTurn, src, legal) {
  if (SH.phase === 'swap') return SH.ready.has(me) ? `⏳ Siap. Menunggu pemain lain menyelesaikan tukar kartu…` : `🔁 **Tukar kartu:** ketuk 1 kartu tangan lalu 1 kartu terbuka untuk menukar. Tips: taruh 2, 10, dan kartu besar di kartu terbuka. Lalu tekan **Siap**.`;
  if (!myTurn) return `⏳ Giliran **${shName(SH.turn)}**…`;
  if (src === 'down') return `🎲 **Adu hoki:** ketuk salah satu kartu tertutupmu untuk dibuka langsung ke meja.`;
  if (!legal.length) return `😅 Tidak ada kartu yang bisa dimainkan. Tumpukan akan kamu angkat…`;
  const need = SH.must ? `Langkah pertama: wajib angka **${SH.must}**.` : SH.pile.length && shTopIdx() >= 0 ? `Harus sama atau lebih tinggi dari **${SH.pile[SH.pile.length - 1].r}**, atau kartu 2 / 10.` : 'Meja kosong atau reset: bebas.';
  return `🎯 **Giliranmu** (${src === 'hand' ? 'kartu tangan' : 'kartu terbuka'}): pilih 1 atau beberapa kartu kembar. ${need}`;
}
function shTableView() {
  const me = SHME, swap = SH.phase === 'swap', myTurn = SH.phase === 'play' && SH.turn === me, src = shSrc(me), legal = myTurn ? shLegal(me) : [], mySel = SH.sels[me], mySw = SH.sws[me];
  const seats = Array.from({ length: SH.n - 1 }, (_, k) => (me + k + 1) % SH.n).map(i => `<div class="seat ${SH.phase === 'play' && SH.turn === i ? 'turn' : ''} ${shDone(i) ? 'done' : ''}"><b>${esc(shName(i))}</b><span class="num">${shDone(i) ? '🏁 selesai' : '🂠 ×' + SH.hands[i].length}</span><div class="mini">${SH.up[i].map(shSm).join('')}${SH.down[i].map(() => '<span class="pc sm back"></span>').join('')}</div></div>`).join('');
  const top = SH.pile.slice(-5);
  const pileHtml = top.length ? cardsHtml(shLbl(top)) : '<p>Meja kosong.</p>';
  const need = SH.must ? `Wajib angka ${SH.must}` : !SH.pile.length || shTopIdx() < 0 ? 'Bebas' : `Harus ≥ ${SH.pile[SH.pile.length - 1].r} (atau 2 / 10)`;
  const ok = c => !myTurn || src === 'down' ? true : legal.includes(c);
  const downHtml = SH.down[me].map(c => `<button type="button" class="pc back${myTurn && src === 'down' ? ' pick' : ''}" data-act="sh-down" data-id="${c.id}" aria-label="kartu tertutup"></button>`).join('');
  const upHtml = SH.up[me].map(c => shCard(c, { sel: mySel.includes(c.id) || mySw === c.id, dim: src !== 'up' && !swap ? false : (myTurn && src === 'up' && !ok(c)) })).join('');
  const handHtml = SH.hands[me].map(c => shCard(c, { sel: mySel.includes(c.id) || mySw === c.id, dim: myTurn && src === 'hand' && !ok(c) })).join('');
  const dock = swap ? (SH.ready.has(me) ? '' : `<div class="dock"><button class="btn primary lg" data-act="sh-ready">✅ Siap, mulai</button></div>`)
    : myTurn && src !== 'down' && legal.length ? `<div class="dock"><button class="btn primary lg" data-act="sh-play" ${mySel.length ? '' : 'disabled'}>▶ Mainkan${mySel.length ? ' ' + mySel.length + ' kartu' : ''}</button></div>` : '';
  return `<div class="strip"><span class="pill">Ronde ${SH.round}</span><span class="pill">Stock ${SH.stock.length}</span><span class="pill">Tumpukan ${SH.pile.length}</span></div>
  <div class="seats">${seats}</div>
  <div class="card tbl"><div class="tbl-h">Meja<span class="pill gold">${esc(need)}</span></div>${pileHtml}</div>
  <div class="hint"><div>${md(shHint(me, myTurn, src, legal))}</div></div>
  ${shDone(me) ? '<div class="hint"><div>🏁 Kamu sudah selesai dan keluar dari game. Menunggu yang lain…</div></div>' : `
  <div class="sh-sec">3 kartu tertutup</div><div class="row3">${downHtml || '<span style="color:var(--muted);font-size:13px">habis</span>'}</div>
  <div class="sh-sec">3 kartu terbuka</div><div class="row3">${upHtml || '<span style="color:var(--muted);font-size:13px">habis</span>'}</div>
  <div class="sh-sec">Kartu di tangan (${SH.hands[me].length})</div><div class="hand" style="padding-top:12px">${handHtml || '<span style="color:var(--muted);font-size:13px">kosong</span>'}</div>`}
  <div class="plog">${SH.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('')}</div>${dock}${shResetBtn()}`;
}
function shEndView() {
  const me = SHME;
  return `<div class="banner"><span>💩 ${esc(shName(SH.loser))} jadi SHITHEAD!</span></div>
  <section class="lb">${SH.out.map((p, k) => `<article class="row ${k === 0 ? 'lead' : ''}"><div class="row-main"><span class="rk">${k === SH.out.length - 1 ? '💩' : k + 1}</span><div class="who"><b>${esc(shName(p))}${p === me ? ' (kamu)' : ''}</b><div class="chips">${chip(k === SH.out.length - 1 ? 'Shithead' : 'Selamat, keluar urutan ' + (k + 1), k === SH.out.length - 1 ? 'neg' : 'pos')}</div></div><div class="val ${SH.shit[p] ? 'neg' : ''}"><span class="v num">${SH.shit[p]}</span><span class="u">jadi shithead</span></div></div></article>`).join('')}</section>
  <p style="margin-top:10px;font-size:13px;color:var(--muted)">Ronde berikutnya ${esc(shName(SH.loser))} yang mengocok kartu.</p>
  ${me === 0 ? `<div class="dock"><button class="btn primary lg" data-act="sh-next">▶ Mulai Ronde ${SH.round + 1}</button></div>${shResetBtn()}` : '<div class="hint"><div>⏳ Menunggu tuan rumah…</div></div>'}`;
}

Object.assign(ACT, {
  'sh-n': t => { shCfg.n = +t.dataset.v; renderPlay(); },
  'sh-go': () => { shNew(shCfg.n); shArm = false; shRefresh(); },
  'sh-reset': () => { if (!shArm) { shArm = true; renderPlay(); return; } shArm = false; shClear(); SH = null; mpBackToLobby('shithead-palace'); renderPlay(); netPush(); },
  'sh-next': () => { shClear(); shDeal(); shRefresh(); },
  'sh-ready': () => { const me = SHME; if (!SH || SH.phase !== 'swap') return; SH.sws[me] = null; SH.ready.add(me); shMaybeStart(); shRefresh(); },
  'sh-card': t => {
    const me = SHME; if (!SH) return; const id = +t.dataset.id, inHand = SH.hands[me].find(c => c.id === id), inUp = SH.up[me].find(c => c.id === id);
    if (SH.phase === 'swap') {
      if (SH.ready.has(me)) return;
      if (inHand) SH.sws[me] = SH.sws[me] === id ? null : id;
      else if (inUp && SH.sws[me] != null) { const h = SH.hands[me].find(c => c.id === SH.sws[me]); SH.hands[me].splice(SH.hands[me].indexOf(h), 1, inUp); SH.up[me].splice(SH.up[me].indexOf(inUp), 1, h); shSort(SH.hands[me]); shSort(SH.up[me]); SH.sws[me] = null; }
      return renderPlay();
    }
    if (SH.phase !== 'play' || SH.turn !== me) return;
    const src = shSrc(me), c = inHand || inUp; if (!c || (src === 'hand' && !inHand) || (src === 'up' && !inUp)) return toast(src === 'hand' ? 'Habiskan kartu tangan dulu sebelum memakai kartu terbuka' : 'Pakai kartu terbuka dulu');
    if (SH.must && c.r !== SH.must) return toast(`Langkah pertama wajib angka ${SH.must}`);
    if (!shCanRank(c.r)) return toast('Harus sama atau lebih tinggi dari kartu teratas (atau 2 / 10)');
    const sel = SH.sels[me], first = sel.length ? (inHand ? SH.hands[me] : SH.up[me]).find(x => x.id === sel[0]) : null;
    if (first && first.r !== c.r) SH.sels[me] = [id]; else if (sel.includes(id)) SH.sels[me] = sel.filter(x => x !== id); else sel.push(id);
    renderPlay();
  },
  'sh-down': t => {
    const me = SHME; if (!SH || SH.phase !== 'play' || SH.turn !== me || shSrc(me) !== 'down') return toast('Kartu tertutup baru dipakai setelah kartu tangan dan kartu terbuka habis');
    const c = SH.down[me].find(x => x.id === +t.dataset.id); if (!c) return; shFlip(me, c); shRefresh();
  },
  'sh-play': () => {
    const me = SHME; if (!SH || SH.phase !== 'play' || SH.turn !== me) return;
    const list = shSrc(me) === 'hand' ? SH.hands[me] : SH.up[me], cards = SH.sels[me].map(id => list.find(c => c.id === id)).filter(Boolean);
    if (!cards.length) return toast('Pilih kartu dulu');
    if (SH.must && cards[0].r !== SH.must) return toast(`Langkah pertama wajib angka ${SH.must}`);
    if (!shCanRank(cards[0].r)) return toast('Harus sama atau lebih tinggi dari kartu teratas (atau 2 / 10)');
    shPlay(me, cards); shRefresh();
  }
});

window.RD.register('shithead-palace', {
  get: () => SH,
  set: v => { SH = v; },
  setMe: s => { SHME = s; },
  refresh: () => shRefresh(),
  start: (n, humans, names) => { shNew(n); SH.humans = humans; SH.names = names; shRefresh(); }
});
