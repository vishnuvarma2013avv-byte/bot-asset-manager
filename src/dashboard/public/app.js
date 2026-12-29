// Shared: live stats on the home page + command search + console terminal.
(function () {
  // ---- live stats (home) ----
  const stats = document.getElementById('stats');
  if (stats) {
    const set = (k, v) => { const el = stats.querySelector(`[data-k="${k}"]`); if (el) el.textContent = v; };
    const refresh = () => fetch('/api/stats').then((r) => r.json()).then((s) => {
      set('guilds', s.guilds); set('members', s.members); set('commands', s.commands);
      set('ping', s.ping == null ? '—' : s.ping + ' ms');
      set('uptimeSec', Math.floor(s.uptimeSec / 60) + ' min');
      const st = document.getElementById('status');
      if (st) { st.className = 'status ' + (s.online ? 'on' : 'off'); document.getElementById('statusText').textContent = s.online ? 'Online' : 'Offline'; }
    }).catch(() => {});
    setInterval(refresh, 10000);
  }

  // ---- command search ----
  const search = document.getElementById('search');
  if (search) {
    const cards = [...document.querySelectorAll('.cmd')];
    const empty = document.getElementById('empty');
    const count = document.getElementById('count');
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let n = 0;
      for (const c of cards) {
        const hit = !q || q.split(/\s+/).every((w) => c.dataset.search.includes(w));
        c.style.display = hit ? '' : 'none';
        if (hit) n++;
      }
      empty.hidden = n !== 0;
      count.textContent = n;
    });
  }

  // ---- console ----
  const term = document.getElementById('term');
  if (term && window.NOVA_CONSOLE) {
    const conn = document.getElementById('conn');
    const form = document.getElementById('form');
    const input = document.getElementById('input');
    const history = [];
    let hIdx = 0;
    let ws;
    let retry = 1000;

    function append(cls, text) {
      const d = document.createElement('div');
      d.className = cls;
      d.textContent = text;
      term.appendChild(d);
      while (term.childNodes.length > 1500) term.removeChild(term.firstChild);
      term.scrollTop = term.scrollHeight;
    }

    function connect() {
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      ws = new WebSocket(`${proto}://${location.host}/ws/console?token=${encodeURIComponent(window.NOVA_CONSOLE.token)}`);
      conn.textContent = 'connecting…'; conn.className = 'conn';
      ws.onopen = () => { conn.textContent = 'connected'; conn.className = 'conn ok'; retry = 1000; };
      ws.onclose = () => {
        conn.textContent = 'disconnected — retrying'; conn.className = 'conn bad';
        setTimeout(connect, retry); retry = Math.min(retry * 2, 15000);
      };
      ws.onmessage = (ev) => {
        let msg; try { msg = JSON.parse(ev.data); } catch { return; }
        if (msg.type === 'banner') append('l-banner', msg.text);
        else if (msg.type === 'line') append(msg.text.startsWith('> ') ? 'l-cmd' : 'l-line', msg.text);
        else if (msg.type === 'log' && msg.entry) append('log-' + msg.entry.level, `[${msg.entry.time.slice(11, 19)}] [${msg.entry.level}] ${msg.entry.message}`);
        else if (msg.type === 'restart') append('l-err', 'Bot is restarting — the page will reconnect when it is back.');
        else if (msg.type === 'shutdown') append('l-err', 'Bot has shut down.');
      };
    }

    function run(cmd) {
      if (!cmd) return;
      history.unshift(cmd); hIdx = 0;
      if (ws && ws.readyState === 1) ws.send(cmd);
      else append('l-err', 'Not connected.');
    }

    form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); input.value = ''; run(v); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { if (history[hIdx] !== undefined) { input.value = history[hIdx]; hIdx++; } e.preventDefault(); }
      if (e.key === 'ArrowDown') { hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx - 1] || ''; e.preventDefault(); }
    });
    document.querySelectorAll('.quick button').forEach((b) => b.addEventListener('click', () => {
      const msg = b.dataset.confirm;
      if (msg && !confirm(msg)) return;
      run(b.dataset.cmd);
    }));
    term.addEventListener('click', () => input.focus());
    connect();
  }
})();
