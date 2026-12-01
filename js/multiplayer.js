/* ============================================================
   multiplayer.js — Supabase Realtime Engine (Sync Pilihan Kartu Tamu)
============================================================ */
(() => {
  const SB_URL = 'https://wxyzjaiubznerqjfzjzx.supabase.co';
  const SB_KEY = 'sb_publishable_6biug8IRxguW4iH8ubcSZQ_tHMVPRo_';

  if (!window.supabase) {
    console.error('Supabase SDK belum termuat.');
    return;
  }

  function showMsg(msg) {
    const t = document.getElementById('toast');
    if (t) {
      t.innerHTML = `<span>${String(msg).replace(/[<>&]/g, '')}</span>`;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 4000);
    }
  }

  function mountCleanBridge() {
    return !!window.RD;
  }

  mountCleanBridge();

  const sb = window.supabase.createClient(SB_URL, SB_KEY);

  const MP_META = {
    'rummy-500':       { min: 2, max: 6, def: 4 },
    'rummy-klasik':    { min: 2, max: 6, def: 4 },
    'hearts-hati':     { min: 4, max: 4, def: 4 },
    'capsa-banting':   { min: 4, max: 4, def: 4 },
    'shithead-palace': { min: 2, max: 5, def: 4 },
    'spoons-rebutan':  { min: 3, max: 8, def: 4 },
    'cheat-bohong':    { min: 3, max: 6, def: 4 }
  };

  const getUid = () => {
    let id = sessionStorage.getItem('rd_mp_tab_uid');
    if (!id) {
      id = 'u_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem('rd_mp_tab_uid', id);
    }
    return id;
  };

  const myNick = () => (localStorage.getItem('rd_name') || '').trim().slice(0, 18) || ('Pemain ' + getUid().slice(-3).toUpperCase());
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let NET = { active: false, role: null, code: '', gid: '', seat: 0, n: 4, players: [], ch: null, uid: getUid(), lastHash: '' };
  window.NET = NET;

  function getGameState(gid) {
    return window.RD ? window.RD.get(gid) : null;
  }

  // Ambil snapshot pilihan kartu tamu di kursinya untuk dikirim bersama aksi
  function grabLocalSelection(gid, seat) {
    const st = getGameState(gid);
    if (!st) return null;
    return {
      sels: st.sels ? [...(st.sels[seat] || [])] : undefined,
      selDisc: st.selDisc ? st.selDisc[seat] : undefined,
      sws: st.sws ? st.sws[seat] : undefined,
      sel: Array.isArray(st.sel) ? [...st.sel] : undefined,
      claim: st.claim
    };
  }

  // Suntikkan pilihan kartu tamu ke state Host sebelum aksi dijalankan
  function applyGuestSelection(gid, seat, selData) {
    const st = getGameState(gid);
    if (!st || !selData) return;
    if (st.sels && Array.isArray(selData.sels)) st.sels[seat] = [...selData.sels];
    if (st.selDisc && selData.selDisc !== undefined) st.selDisc[seat] = selData.selDisc;
    if (st.sws && selData.sws !== undefined) st.sws[seat] = selData.sws;
    if (Array.isArray(selData.sel) && Array.isArray(st.sel)) st.sel = [...selData.sel];
    if (selData.claim !== undefined) st.claim = selData.claim;
  }

  function renderLobbyOverlay() {
    let box = document.getElementById('sb-lobby-overlay');
    const activeGame = NET.gid ? getGameState(NET.gid) : null;

    if (!NET.active || activeGame) {
      if (box) box.remove();
      return;
    }

    if (!box) {
      box = document.createElement('div');
      box.id = 'sb-lobby-overlay';
      box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:var(--bg,#0f172a);overflow-y:auto;padding:16px;display:flex;align-items:center;justify-content:center;';
      document.body.appendChild(box);
    }

    const meta = MP_META[NET.gid] || { min: 2, max: 4, def: 4 };
    const isHost = NET.role === 'host';
    const opts = [];
    for (let k = meta.min; k <= meta.max; k++) {
      opts.push(`<button class="fchip ${NET.n === k ? 'on' : ''}" data-sb-act="mp-n" data-v="${k}">${k} Pemain</button>`);
    }

    box.innerHTML = `<div class="card hero" style="width:100%;max-width:480px;margin:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <span class="lbl">Kode Room</span>
          <h2 style="margin:2px 0;letter-spacing:3px;font-size:28px">${esc(NET.code)}</h2>
        </div>
        <button class="btn soft" data-sb-act="mp-copy">🔗 Salin Link</button>
      </div>
      ${isHost && meta.min !== meta.max ? `<span class="lbl" style="margin-top:14px">Kapasitas Meja (sisa kursi diisi Bot)</span><div class="chips-row" style="padding-top:0">${opts.join('')}</div>` : ''}
      <span class="lbl" style="margin-top:14px">Pemain di Lobby (${NET.players.length}/${NET.n})</span>
      <div class="seats" style="margin-top:6px">
        ${NET.players.map((p, idx) => `<div class="seat ${idx === NET.seat ? 'turn' : ''}"><b>${esc(p.name)}${idx === 0 ? ' 👑' : ''}</b><span class="num">Kursi ${idx + 1}</span></div>`).join('')}
      </div>
      <div class="dock" style="margin-top:16px">
        ${isHost
          ? `<button class="btn primary lg" data-sb-act="mp-start" ${NET.players.length >= 2 ? '' : 'disabled'}>▶ Mulai Game (${NET.players.length} Orang + ${Math.max(0, NET.n - NET.players.length)} Bot)</button>`
          : `<div class="hint"><div>⏳ Menunggu tuan rumah memulai permainan…</div></div>`}
        <button class="btn" style="margin-top:8px;width:100%" data-sb-act="mp-close">Keluar Room</button>
      </div>
    </div>`;
  }

  function serializeState() {
    const raw = getGameState(NET.gid);
    if (!raw) return null;
    const copy = { ...raw };
    if (copy.humans instanceof Set) copy.humans = [...copy.humans];
    if (copy.ready instanceof Set) copy.ready = [...copy.ready];
    return copy;
  }

  function restoreState(st, gid) {
    if (!st) return null;
    if (st.humans) st.humans = new Set(st.humans);
    if (st.ready && Array.isArray(st.ready) && gid === 'shithead-palace') st.ready = new Set(st.ready);
    return st;
  }

  function stateFingerprint(st) {
    if (!st) return 'null';
    const { sels, selDisc, sel, sws, ...core } = st;
    return JSON.stringify(core);
  }

  async function syncLobbyFromDB() {
    if (!NET.active || !NET.code) return;
    const { data: row } = await sb.from('rd_rooms').select('*').eq('code', NET.code).single();
    if (!row) return;

    const oldSig = JSON.stringify(NET.players) + '|' + NET.n;
    const newSig = JSON.stringify(row.players || []) + '|' + row.max_players;
    NET.players = row.players || [];
    NET.n = row.max_players || NET.n;

    const idx = NET.players.findIndex(p => p.uid === NET.uid);
    if (idx >= 0) { NET.seat = idx; if (window.RD) window.RD.setMe(NET.gid, idx); }

    if (oldSig !== newSig) {
      renderLobbyOverlay();
      if (NET.role === 'host' && NET.ch) {
        NET.ch.send({ type: 'broadcast', event: 'state', payload: { players: NET.players, n: NET.n, state: serializeState() } });
      }
    }

    if (NET.role === 'guest' && row.status === 'playing' && row.state && !getGameState(NET.gid) && window.RD) {
      const incoming = restoreState(row.state, NET.gid);
      NET.lastHash = stateFingerprint(incoming);
      window.RD.setMe(NET.gid, NET.seat);
      window.RD.set(NET.gid, incoming);
      renderLobbyOverlay();
      window.RD.refresh(NET.gid);
    }
  }

  async function subscribeRoom(code) {
    if (NET.ch) await sb.removeChannel(NET.ch);
    const ch = sb.channel('room:' + code, { config: { broadcast: { self: false } } });

    ch.on('broadcast', { event: 'lobby_ping' }, () => {
      syncLobbyFromDB();
    });

    ch.on('broadcast', { event: 'act' }, ({ payload }) => {
      if (NET.role !== 'host' || !payload || !window.RD) return;
      if (!getGameState(NET.gid)) return;

      // 1. Suntikkan pilihan kartu tamu ke state Host
      applyGuestSelection(NET.gid, payload.seat, payload.selData);

      // 2. Jalankan aksi seolah-olah duduk di kursi tamu
      window.RD.setMe(NET.gid, payload.seat);
      try {
        window.RD.act(payload.act, { dataset: payload.dataset || {} });
      } finally {
        window.RD.setMe(NET.gid, 0);
      }

      // 3. Paksa kirim state terbaru kembali ke tamu (termasuk jika terjadi invalid move / pesan error)
      pushState(true);
    });

    ch.on('broadcast', { event: 'state' }, ({ payload }) => {
      if (NET.role !== 'guest' || !payload || !window.RD) return;
      if (payload.players) NET.players = payload.players;
      if (payload.n) NET.n = payload.n;
      const idx = NET.players.findIndex(p => p.uid === NET.uid);
      if (idx >= 0) { NET.seat = idx; window.RD.setMe(NET.gid, idx); }

      const incoming = restoreState(payload.state, NET.gid);
      const fp = stateFingerprint(incoming);
      if (fp === NET.lastHash) {
        renderLobbyOverlay();
        return;
      }
      NET.lastHash = fp;

      // Pertahankan pilihan kartu lokal tamu hanya jika jumlah kartu di tangannya belum berubah
      const curLocal = getGameState(NET.gid);
      if (incoming && curLocal && curLocal.hands && incoming.hands) {
        const sameHandSize = (curLocal.hands[NET.seat]?.length || 0) === (incoming.hands[NET.seat]?.length || 0);
        if (sameHandSize) {
          if (incoming.sels && curLocal.sels) incoming.sels[NET.seat] = curLocal.sels[NET.seat] || [];
          if (incoming.selDisc && curLocal.selDisc) incoming.selDisc[NET.seat] = curLocal.selDisc[NET.seat] ?? null;
          if (incoming.sws && curLocal.sws) incoming.sws[NET.seat] = curLocal.sws[NET.seat] ?? null;
        }
      }

      window.RD.setMe(NET.gid, NET.seat);
      window.RD.set(NET.gid, incoming);
      renderLobbyOverlay();
      if (incoming) window.RD.refresh(NET.gid);
    });

    ch.on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rd_rooms', filter: `code=eq.${code}` }, () => {
      syncLobbyFromDB();
    });

    await new Promise(resolve => {
      ch.subscribe(status => {
        if (status === 'SUBSCRIBED') resolve();
      });
    });
    NET.ch = ch;
  }

  function pushState(force = false) {
    if (!NET.active || NET.role !== 'host' || !NET.ch) return;
    const st = serializeState();
    const fp = stateFingerprint(st);
    if (!force && fp === NET.lastHash) return;
    NET.lastHash = fp;
    NET.ch.send({ type: 'broadcast', event: 'state', payload: { players: NET.players, n: NET.n, state: st } });
    sb.from('rd_rooms').update({ state: st, max_players: NET.n, updated_at: new Date().toISOString() }).eq('code', NET.code).then(() => {});
  }

  async function hostRoom(gid) {
    if (!mountCleanBridge()) return showMsg('Engine game belum siap, coba refresh halaman.');
    const meta = MP_META[gid];
    if (!meta) return showMsg('Game belum didukung multiplayer');
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    const players = [{ uid: NET.uid, name: myNick() }];
    NET = { active: true, role: 'host', code, gid, seat: 0, n: meta.def, players, ch: null, uid: NET.uid, lastHash: '' };
    window.NET = NET;

    window.RD.set(gid, null);
    window.RD.setMe(gid, 0);

    const { error } = await sb.from('rd_rooms').insert({ code, game_id: gid, host_id: NET.uid, max_players: meta.def, players });
    if (error) { NET.active = false; return showMsg('Gagal buat room: ' + error.message); }
    await subscribeRoom(code);
    renderLobbyOverlay();
    showMsg('Room ' + code + ' dibuat!');
  }

  async function joinRoom(rawCode) {
    if (!mountCleanBridge()) return showMsg('Engine game belum siap, coba refresh halaman.');
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) return showMsg('Masukkan kode room dulu');
    const { data: row, error } = await sb.from('rd_rooms').select('*').eq('code', code).single();
    if (error || !row) return showMsg('Room tidak ditemukan');
    const meta = MP_META[row.game_id];
    if (!meta) return showMsg('Game tidak didukung');

    let players = Array.isArray(row.players) ? [...row.players] : [];
    let seat = players.findIndex(p => p.uid === NET.uid);
    if (seat < 0) {
      if (players.length >= row.max_players) return showMsg('Room sudah penuh');
      if (row.status === 'playing') return showMsg('Game sudah dimulai');
      players.push({ uid: NET.uid, name: myNick() });
      seat = players.length - 1;
      const { error: upErr } = await sb.from('rd_rooms').update({ players }).eq('code', code);
      if (upErr) return showMsg('Gagal masuk room: ' + upErr.message);
    }

    const restored = restoreState(row.state, row.game_id);
    NET = { active: true, role: row.host_id === NET.uid ? 'host' : 'guest', code, gid: row.game_id, seat, n: row.max_players, players, ch: null, uid: NET.uid, lastHash: stateFingerprint(restored) };
    window.NET = NET;
    location.hash = `g-${row.game_id}-play`;

    window.RD.setMe(row.game_id, seat);
    window.RD.set(row.game_id, restored);

    await subscribeRoom(code);
    NET.ch.send({ type: 'broadcast', event: 'lobby_ping', payload: { uid: NET.uid } });
    renderLobbyOverlay();
    if (restored) window.RD.refresh(row.game_id);
    showMsg('Masuk room ' + code);
  }

  async function startRoom() {
    if (!NET.active || NET.role !== 'host') return;
    if (!mountCleanBridge()) return showMsg('Gagal memuat engine game (bridge error).');

    try {
      const n = Math.max(NET.players.length, NET.n);
      const humans = new Set(NET.players.map((_, i) => i));
      const names = Array.from({ length: n }, (_, i) => NET.players[i] ? NET.players[i].name : 'Bot ' + (i + 1));

      window.RD.setMe(NET.gid, 0);
      window.RD.start(NET.gid, n, humans, names);
      renderLobbyOverlay();

      await sb.from('rd_rooms').update({ status: 'playing', max_players: n }).eq('code', NET.code);
      pushState(true);
    } catch (err) {
      console.error('Error startRoom:', err);
      showMsg('Error memulai game: ' + err.message);
    }
  }

  async function closeRoom() {
    const ch = NET.ch;
    if (NET.active && NET.role === 'host') {
      await sb.from('rd_rooms').delete().eq('code', NET.code);
    } else if (NET.active && NET.role === 'guest') {
      const left = NET.players.filter(p => p.uid !== NET.uid);
      await sb.from('rd_rooms').update({ players: left }).eq('code', NET.code);
      if (ch) ch.send({ type: 'broadcast', event: 'lobby_ping', payload: {} });
    }
    if (ch) await sb.removeChannel(ch);
    if (window.RD && NET.gid) {
      window.RD.set(NET.gid, null);
      window.RD.setMe(NET.gid, 0);
    }
    NET = { active: false, role: null, code: '', gid: '', seat: 0, n: 4, players: [], ch: null, uid: NET.uid, lastHash: '' };
    window.NET = NET;
    renderLobbyOverlay();
  }

  document.addEventListener('click', e => {
    const sbBtn = e.target.closest('[data-sb-act]');
    if (sbBtn) {
      e.preventDefault(); e.stopImmediatePropagation();
      const a = sbBtn.dataset.sbAct;
      if (a === 'mp-n') {
        NET.n = +sbBtn.dataset.v;
        renderLobbyOverlay();
        sb.from('rd_rooms').update({ max_players: NET.n }).eq('code', NET.code).then(() => {
          NET.ch?.send({ type: 'broadcast', event: 'state', payload: { players: NET.players, n: NET.n, state: null } });
        });
      }
      if (a === 'mp-start') startRoom();
      if (a === 'mp-close') closeRoom();
      if (a === 'mp-copy') {
        const url = `${location.origin}${location.pathname}#join=${NET.code}`;
        navigator.clipboard?.writeText(url).then(() => showMsg('Link disalin: ' + url));
      }
      return;
    }

    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;

    if (act === 'mp-host') {
      e.preventDefault(); e.stopImmediatePropagation();
      hostRoom(t.dataset.g);
    } else if (act === 'mp-join') {
      e.preventDefault(); e.stopImmediatePropagation();
      const inp = document.getElementById('mpcode');
      joinRoom(inp ? inp.value : '');
    } else if (NET.active && /^(rm|kl|ht|cb|sh|sp|ch)-reset2?$/.test(act)) {
      if (NET.role === 'host') {
        setTimeout(async () => {
          NET.lastHash = '';
          await sb.from('rd_rooms').update({ status: 'lobby', state: null }).eq('code', NET.code);
          renderLobbyOverlay();
          NET.ch?.send({ type: 'broadcast', event: 'state', payload: { players: NET.players, n: NET.n, state: null } });
        }, 120);
      }
    } else if (NET.active && NET.role === 'guest' && /^(rm|kl|ht|cb|sh|sp|ch)-/.test(act)) {
      // Pemilihan kartu (-card, -disc, -sort) & claim rank di Cheat (-rank) dijalankan lokal
      if (/(?:-card|-disc|-sort|-rank)$/.test(act)) return;

      // Sertakan pilihan kartu lokal tamu (sels, selDisc, sws, claim) saat menekan tombol jalan!
      e.preventDefault(); e.stopImmediatePropagation();
      const selData = grabLocalSelection(NET.gid, NET.seat);
      NET.ch?.send({
        type: 'broadcast',
        event: 'act',
        payload: { seat: NET.seat, act, dataset: { ...t.dataset }, selData }
      });
    } else if (NET.active && NET.role === 'host' && /^(rm|kl|ht|cb|sh|sp|ch)-/.test(act)) {
      if (!/(?:-card|-disc|-sort|-rank)$/.test(act)) setTimeout(() => pushState(false), 80);
    }
  }, true);

  setInterval(() => {
    if (!NET.active) return;
    if (!getGameState(NET.gid)) {
      syncLobbyFromDB();
    } else if (NET.role === 'host' && NET.ch) {
      pushState(false);
    }
  }, 1500);

  const jm = (location.hash || '').match(/^#join=([A-Za-z0-9]{4,8})$/);
  if (jm) {
    history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => joinRoom(jm[1]), 300);
  }
})();