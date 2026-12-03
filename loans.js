/* ===== السجل الكامل والقروض (قرض حسن) — طبقة إضافية فوق التطبيق ===== */
(function () {
  if (window.__lzLoaded) return;
  window.__lzLoaded = 1;

  const F = (n) => (Math.round((+n || 0) * 100) / 100).toLocaleString('en-US');
  const MON = (k) => (k ? k.slice(5) + '/' + k.slice(2, 4) : '');

  /* ---------- بيانات القروض ---------- */
  function loans() {
    const map = {};
    const get = (n) => {
      n = String(n || '').trim();
      if (!n) return null;
      if (!map[n]) map[n] = { name: n, given: 0, paid: 0, items: [], pays: [] };
      return map[n];
    };
    (S.exp || []).forEach((x) => {
      if (x.cat !== 'قروض حسن') return;
      const who = String(x.who || '').trim();
      if (!who) return;
      const o = get(who);
      o.given += +x.amt || 0;
      o.items.push(x);
      if (x.settled) o.paid += +x.amt || 0;
    });
    (S.inc || []).forEach((x) => {
      if (!x.loan) return;
      const o = get(x.name);
      if (!o) return;
      o.paid += +x.amt || 0;
      o.pays.push(x);
    });
    return Object.values(map).map((o) => ({ ...o, left: Math.round((o.given - o.paid) * 100) / 100 }));
  }
  function unassigned() {
    const l = (S.exp || []).filter((x) => x.cat === 'قروض حسن' && !String(x.who || '').trim() && !x.settled);
    return { n: l.length, total: l.reduce((t, x) => t + (+x.amt || 0), 0), items: l };
  }
  const HIDE_NAMES = ['هاني الحلو', 'عمر حمدان', 'شيخ شعبان'];
  const SHOWALL = () => { try { return localStorage.getItem('lz_showall') === '1' } catch (e) { return false } };
  const setShowAll = (v) => { try { v ? localStorage.setItem('lz_showall', '1') : localStorage.removeItem('lz_showall') } catch (e) { } draw(); decorate(); };
  const visible = (o) => SHOWALL() || HIDE_NAMES.indexOf(o.name) < 0;
  const owing = () => loans().filter((o) => o.left > 0.005 && visible(o));

  /* ---------- السجل ---------- */
  function entries() {
    const out = [];
    (S.inc || []).forEach((x) =>
      out.push({
        t: 'in', id: x.id, m: x.m || '', who: x.name || '', title: x.name || '',
        amt: +x.amt || 0, cat: x.loan ? 'سداد قرض' : (x.pay || 'وارد'),
        note: x.note || '', date: x.date || '', loan: !!x.loan, raw: x,
      })
    );
    (S.exp || []).forEach((x) =>
      out.push({
        t: 'out', id: x.id, m: x.m || '', who: x.who || '', title: x.item || '',
        amt: +x.amt || 0, cat: x.cat || '', note: x.note || '', date: x.date || '',
        loan: x.cat === 'قروض حسن', raw: x,
      })
    );
    return out;
  }

  const st = { open: false, view: 'log', type: 'all', m: '', who: '', cat: '' };

  /* ---------- ستايل ---------- */
  const CSS = `
#lzbell{position:absolute;top:14px;right:14px;z-index:2;width:46px;height:46px;border-radius:50%;border:0;background:#ffffff33;color:#fff;font-size:22px}
#lzbell b{position:absolute;top:-2px;left:-2px;min-width:20px;height:20px;border-radius:10px;background:#f59e0b;color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center;padding:0 5px}
.lzcard{background:var(--card);border-radius:26px;padding:16px;margin-bottom:12px;box-shadow:var(--sh)}
.lzbanner{border:2px solid #f59e0b33;background:linear-gradient(135deg,#f59e0b1f,var(--card) 60%)}
.lzbanner .hd{display:flex;align-items:center;gap:10px}
.lzbanner .hd b{flex:1;font-size:18px}
.lzbanner .tot{font-size:26px;font-weight:800;color:#b45309;margin-top:6px}
[data-theme="dark"] .lzbanner .tot{color:#fbbf24}
.lzchip{display:inline-flex;align-items:center;gap:6px;background:#f59e0b1f;color:#b45309;border-radius:999px;padding:5px 12px;font-size:14px;font-weight:700;margin:6px 4px 0 0}
[data-theme="dark"] .lzchip{color:#fbbf24}
.lzbtn{border:0;border-radius:16px;padding:10px 16px;font:inherit;font-weight:800;font-size:15px;background:var(--soft);color:var(--tx)}
.lzbtn.p{background:linear-gradient(135deg,var(--bl2),var(--bl));color:#fff}
.lzbtn.g{background:linear-gradient(135deg,#34c47c,var(--gr));color:#fff}
.lzbtn.sm{padding:7px 12px;font-size:14px;border-radius:12px}
.lzov{position:fixed;inset:0;background:var(--bg);z-index:30;display:flex;flex-direction:column}
.lzov .top{display:flex;align-items:center;gap:10px;padding:16px 18px;background:linear-gradient(135deg,var(--bl),var(--bl2));color:#fff}
.lzov .top b{flex:1;font-size:20px;font-weight:800}
.lzov .top button{border:0;background:#ffffff2e;color:#fff;border-radius:50%;width:40px;height:40px;font-size:20px}
.lzov .body{flex:1;overflow-y:auto;padding:14px 14px calc(24px + env(safe-area-inset-bottom,0px))}
.lzf{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.lzf select{flex:1 1 calc(50% - 4px);padding:12px;border-radius:14px;border:2px solid var(--ln);background:var(--card);color:var(--tx);font:inherit;font-size:15px}
.lzseg{display:flex;gap:6px;background:var(--soft);border-radius:16px;padding:5px;margin-bottom:12px}
.lzseg button{flex:1;border:0;background:none;color:var(--mut);font:inherit;font-weight:800;font-size:15px;padding:10px 4px;border-radius:12px}
.lzseg button.on{background:var(--card);color:var(--bl2);box-shadow:0 2px 8px #0a3d911a}
.lzrow{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:var(--card);box-shadow:var(--sh);margin-bottom:8px}
.lzrow .ic{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font-size:18px;flex:none;color:#fff}
.lzrow .tx{flex:1;min-width:0}
.lzrow .tx b{display:block;font-size:16px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lzrow .tx small{color:var(--mut);font-size:13px}
.lzrow .am{font-weight:800;font-size:17px;white-space:nowrap}
.lztot{display:flex;gap:10px;margin-bottom:12px}
.lztot div{flex:1;background:var(--card);border-radius:20px;padding:12px;text-align:center;box-shadow:var(--sh)}
.lztot span{display:block;font-size:20px;font-weight:800}
.lztot small{color:var(--mut);font-size:13px}
.lzln{border-inline-start:6px solid #f59e0b;border-radius:20px;background:var(--card);padding:12px 14px;margin-bottom:8px;box-shadow:var(--sh)}
.lzln .r1{display:flex;align-items:center;gap:8px}
.lzln .r1 b{flex:1;font-size:17px}
.lzln small{color:var(--mut);font-size:13px;display:block;margin-top:4px}
`;

  function style() {
    if (document.getElementById('lzcss')) return;
    const s = document.createElement('style');
    s.id = 'lzcss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- شاشة السجل ---------- */
  function overlay() {
    let el = document.getElementById('lzov');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lzov';
      el.className = 'lzov';
      el.style.display = 'none';
      document.body.appendChild(el);
    }
    return el;
  }
  function closeAll() {
    st.open = false;
    const el = document.getElementById('lzov');
    if (el) el.style.display = 'none';
  }
  function openLog(view) {
    st.view = view || 'log';
    st.open = true;
    draw();
  }

  function opts(list, cur, all) {
    const pairs = list.map((v) => (Array.isArray(v) ? v : [v, v]));
    return `<option value="">${all}</option>` + pairs.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('');
  }

  function draw() {
    const el = overlay();
    if (!st.open) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    const isLog = st.view === 'log';
    el.innerHTML =
      `<div class="top"><b>${isLog ? '📋 السجل الكامل' : '🤝 القروض (قرض حسن)'}</b><span style="flex:1"></span>${isLog ? '<button onclick="LZ.img()" title="حفظ كصورة">🖼</button>' : ''}<button onclick="LZ.close()">✕</button></div>
       <div class="body">${isLog ? logBody() : loansBody()}</div>`;
  }

  function filteredList() {
    const all = entries();
    const l = all.filter((e) => {
      if (st.type === 'in' && e.t !== 'in') return false;
      if (st.type === 'out' && e.t !== 'out') return false;
      if (st.type === 'loan' && !e.loan) return false;
      if (st.m && e.m !== st.m) return false;
      if (st.who && e.who !== st.who) return false;
      if (st.cat && e.cat !== st.cat) return false;
      return true;
    });
    l.sort((a, b) => (a.m < b.m ? 1 : a.m > b.m ? -1 : 0));
    return { l: l, tin: l.filter((e) => e.t === 'in').reduce((t, e) => t + e.amt, 0), tout: l.filter((e) => e.t === 'out').reduce((t, e) => t + e.amt, 0) };
  }
  function saveCanvas(c, name) {
    c.toBlob(async (b) => {
      try {
        const f = new File([b], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return }
      } catch (e) { }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 3000);
    }, 'image/png');
  }
  function img() {
    const q = filteredList(), l = q.l, shown = l.slice(0, 60), F0 = 'Cairo,Tahoma,Arial';
    const W = 1240, rowH = 96, H = 470 + shown.length * rowH + (l.length > shown.length ? 80 : 40);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.direction = 'rtl'; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, 300); g.addColorStop(0, '#0a3d91'); g.addColorStop(1, '#1565d8');
    x.fillStyle = g; x.fillRect(0, 0, W, 300);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 64px ' + F0;
    x.fillText('السجل الكامل', W / 2, 130, W - 80);
    x.font = '36px ' + F0;
    x.fillText(((S.set && S.set.title) ? S.set.title + ' • ' : '') + new Date().toLocaleDateString('ar-EG-u-nu-latn'), W / 2, 210, W - 80);
    x.textAlign = 'right'; x.font = 'bold 42px ' + F0;
    x.fillStyle = '#1e9e5a'; x.fillText('وارد ' + F(q.tin) + ' ج', W - 60, 390);
    x.fillStyle = '#d92d2d'; x.fillText('صادر ' + F(q.tout) + ' ج', W - 470, 390);
    x.fillStyle = '#14213d'; x.fillText(l.length + ' بند', W - 880, 390);
    let y = 460;
    shown.forEach((e, i) => {
      if (i % 2 === 0) { x.fillStyle = '#f4f7fd'; x.fillRect(40, y - 34, W - 80, rowH - 10) }
      x.textAlign = 'right'; x.fillStyle = '#14213d'; x.font = 'bold 36px ' + F0;
      x.fillText(String(e.title).slice(0, 32), W - 60, y + 6, W - 460);
      x.fillStyle = '#6b7794'; x.font = '28px ' + F0;
      const sub = [MON(e.m), e.who, e.cat].filter(Boolean).join(' • ');
      x.fillText(sub.slice(0, 44), W - 60, y + 48, W - 460);
      x.textAlign = 'left'; x.fillStyle = e.t === 'in' ? '#1e9e5a' : '#d92d2d'; x.font = 'bold 36px ' + F0;
      x.fillText((e.t === 'in' ? '+' : '-') + F(e.amt) + ' ج', 60, y + 26);
      y += rowH;
    });
    if (l.length > shown.length) { x.textAlign = 'center'; x.fillStyle = '#6b7794'; x.font = '30px ' + F0; x.fillText('معروض ' + shown.length + ' من ' + l.length + ' بند', W / 2, y + 20) }
    saveCanvas(c, 'السجل-' + new Date().toLocaleDateString('ar-EG-u-nu-latn').replace(/\//g, '-') + '.png');
  }
  function logBody() {
    const all = entries();
    const people = [...new Set(all.map((e) => e.who).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
    const cats = [...new Set(all.map((e) => e.cat).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
    const mons = [...new Set(all.map((e) => e.m).filter(Boolean))].sort().reverse();
    let l = all.filter((e) => {
      if (st.type === 'in' && e.t !== 'in') return false;
      if (st.type === 'out' && e.t !== 'out') return false;
      if (st.type === 'loan' && !e.loan) return false;
      if (st.m && e.m !== st.m) return false;
      if (st.who && e.who !== st.who) return false;
      if (st.cat && e.cat !== st.cat) return false;
      return true;
    });
    l.sort((a, b) => (a.m < b.m ? 1 : a.m > b.m ? -1 : 0));
    const tin = l.filter((e) => e.t === 'in').reduce((t, e) => t + e.amt, 0);
    const tout = l.filter((e) => e.t === 'out').reduce((t, e) => t + e.amt, 0);
    const shown = l.slice(0, 400);
    return `
      <div class="lzseg">
        ${[['all', 'الكل'], ['in', 'وارد'], ['out', 'صادر'], ['loan', 'قروض']]
          .map(([k, t]) => `<button class="${st.type === k ? 'on' : ''}" onclick="LZ.type('${k}')">${t}</button>`)
          .join('')}
      </div>
      <div class="lzf">
        <select onchange="LZ.f('m',this.value)">${opts(mons.map((k) => [k, ml(k)]), st.m, 'كل الشهور')}</select>
        <select onchange="LZ.f('who',this.value)">${opts(people, st.who, 'كل الأشخاص')}</select>
        <select onchange="LZ.f('cat',this.value)">${opts(cats, st.cat, 'كل الأنواع')}</select>
        <button class="lzbtn sm" onclick="LZ.clear()">مسح الفلاتر</button>
      </div>
      <div class="lztot">
        <div><span style="color:var(--gr)">${F(tin)}</span><small>وارد (ج)</small></div>
        <div><span style="color:var(--rd)">${F(tout)}</span><small>صادر (ج)</small></div>
        <div><span>${l.length}</span><small>بند</small></div>
      </div>
      ${shown.map(rowHTML).join('')}
      ${l.length > shown.length ? `<p style="text-align:center;color:var(--mut)">معروض ${shown.length} من ${l.length} — ضيّق الفلتر</p>` : ''}`;
  }
  function rowHTML(e) {
    const inc = e.t === 'in';
    const col = inc ? 'var(--gr)' : e.loan ? '#f59e0b' : 'var(--rd)';
    const icon = inc ? (e.loan ? '↩️' : '📥') : e.loan ? '🤝' : '📤';
    const sub = [MON(e.m), e.date, inc ? e.cat : e.cat, e.who && !inc ? e.who : '', e.note].filter(Boolean).join(' • ');
    return `<div class="lzrow"><div class="ic" style="background:${col}">${icon}</div>
      <div class="tx"><b>${esc(e.title)}</b><small>${esc(sub)}</small></div>
      <div class="am" style="color:${col}">${F(e.amt)} ج</div></div>`;
  }

  function loansBody() {
    const l = loans().sort((a, b) => b.left - a.left).filter(visible);
    const un = unassigned();
    const tot = owing().reduce((t, o) => t + o.left, 0);
    return `
      <div class="lztot">
        <div><span style="color:#b45309">${F(tot)}</span><small>إجمالي المستحق (ج)</small></div>
        <div><span>${owing().length}</span><small>عليه قرض</small></div>
      </div>
      ${l.length ? l.map(loanHTML).join('') : '<div class="lzcard" style="text-align:center;color:var(--mut)">لا توجد قروض مسجّلة</div>'}
      ${(un.n && SHOWALL()) ? `<div class="lzcard"><b>بدون اسم مقترض</b><small style="color:var(--mut);display:block;margin-top:4px">${F(un.total)} ج في ${un.n} بند — حدد المقترض علشان يظهر في التنبيه</small>
        ${un.items.map((x) => `<div class="lzrow" style="box-shadow:none;background:var(--soft);margin-top:8px"><div class="tx"><b>${esc(x.item)}</b><small>${MON(x.m)} • ${F(x.amt)} ج</small></div><button class="lzbtn sm" onclick="LZ.assign('${x.id}')">تحديد</button></div>`).join('')}
      </div>` : ''}
      ${(loans().filter((o) => o.left > 0.005 && !visible(o)).length || un.n) ? `<div style="text-align:center;margin-top:12px"><button class="lzbtn sm" onclick="LZ.showall()">${SHOWALL() ? 'إخفاء الآخرين من التنبيه' : 'إظهار كل المقترضين'}</button></div>` : ''}
      <p style="color:var(--mut);text-align:center;font-size:14px;margin-top:14px">القرض = مصروف بفئة «قروض حسن» مع اسم المقترض. السداد = مبلغ وارد معلَّم «سداد قرض».</p>`;
  }
  function loanHTML(o) {
    const done = o.left <= 0.005;
    return `<div class="lzln">
      <div class="r1"><b>${esc(o.name)}</b>
        <span class="lzchip" style="background:${done ? 'var(--gr)' : '#f59e0b'}22;color:${done ? 'var(--gr)' : '#b45309'}">${done ? 'مسدد' : F(o.left) + ' ج'}</span></div>
      <small>أُقرض ${F(o.given)} ج • سُدد ${F(o.paid)} ج${o.items.length ? ' • ' + MON(o.items[0].m) : ''}</small>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
        <button class="lzbtn g sm" onclick="LZ.repay('${esc(o.name)}')">تسجيل سداد</button>
        <button class="lzbtn sm" onclick="LZ.see('${esc(o.name)}')">بنوده</button>
      </div>
    </div>`;
  }

  /* ---------- التنبيه ---------- */
  function decorate() {
    style();
    if (typeof S === 'undefined' || !S) return;
    // الجرس
    const hd = document.querySelector('header');
    if (hd && !document.getElementById('lzbell')) {
      const b = document.createElement('button');
      b.id = 'lzbell';
      b.onclick = () => openLog('loans');
      hd.appendChild(b);
    }
    const bell = document.getElementById('lzbell');
    if (bell) {
      const n = owing().length;
      bell.innerHTML = '🔔' + (n ? `<b>${n}</b>` : '');
    }
    const main = document.getElementById('main');
    if (!main) return;
    // بانر الرئيسية
    if (tab === 'dash' && !document.getElementById('lzbanner')) {
      const o = owing();
      const tot = o.reduce((t, x) => t + x.left, 0);
      if (tot > 0.005) {
        const d = document.createElement('div');
        d.id = 'lzbanner';
        d.className = 'lzcard lzbanner';
        d.innerHTML = `<div class="hd"><span style="font-size:22px">🔔</span><b>قروض مستحقة</b><button class="lzbtn sm" onclick="LZ.open('loans')">الكل</button></div>
          <div class="tot">${F(tot)} ج</div>
          <div>${o.slice(0, 4).map((x) => `<span class="lzchip">${esc(x.name)} ${F(x.left)}</span>`).join('')}</div>
          ${(unassigned().n && SHOWALL()) ? `<small style="display:block;margin-top:8px;color:var(--mut)">+ ${F(unassigned().total)} ج قروض بدون اسم مقترض</small>` : ''}`;
        main.insertBefore(d, main.firstChild);
      }
    }
    // زر السجل الكامل في التقارير
    if (tab === 'rep' && !document.getElementById('lzlogbtn')) {
      const d = document.createElement('button');
      d.id = 'lzlogbtn';
      d.className = 'lzbtn p';
      d.style.cssText = 'width:100%;margin-bottom:12px';
      d.textContent = '📋 السجل الكامل — كل البنود والفلاتر';
      d.onclick = () => openLog('log');
      main.insertBefore(d, main.firstChild);
    }
    // تلميح حقل المقترض في نموذج المصروف
    const ec = document.getElementById('ec'), ew = document.getElementById('ew');
    if (ec && ew) {
      const setPh = () => { ew.placeholder = ec.value === 'قروض حسن' ? 'المقترض (اسم من عليه القرض)' : 'المستفيد (اختياري)'; };
      setPh();
      ec.addEventListener('change', setPh);
    }
    // خانة «سداد قرض» في نموذج الوارد
    const it = document.getElementById('it');
    if (it && !document.getElementById('lzrep')) {
      const w = document.createElement('label');
      w.id = 'lzrep';
      w.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px;font-size:15px;color:var(--mut)';
      w.innerHTML = '<input type="checkbox" id="lzrepchk" style="width:22px;height:22px;flex:none"> ده سداد قرض (يخصم من اللي عليه)';
      it.parentNode.insertBefore(w, it.nextSibling);
    }
  }

  /* ---------- عمليات ---------- */
  function repay(name) {
    const o = loans().find((x) => x.name === name);
    const left = o ? Math.max(0, o.left) : 0;
    const v = prompt('مبلغ السداد من ' + name + (left ? ' (المتبقي ' + F(left) + ')' : ''), left || '');
    if (v === null) return;
    const a = +v;
    if (!(a > 0)) { alert('اكتب مبلغ صحيح'); return; }
    S.inc.push({ id: uid(), date: today(), name: name, amt: a, pay: 'كاش', m: mnow(), note: 'سداد قرض', loan: 1 });
    save();
    render();
    toast('تم تسجيل سداد ' + F(a) + ' ج من ' + name);
  }
  function assign(id) {
    const x = S.exp.find((e) => e.id === id);
    if (!x) return;
    const n = prompt('اسم المقترض', x.who || '');
    if (n === null) return;
    x.who = n.trim();
    save();
    render();
  }
  function see(name) {
    st.view = 'log'; st.type = 'loan'; st.who = name; st.m = ''; st.cat = '';
    draw();
  }

  window.LZ = {
    open: openLog, close: closeAll,
    type: (t) => { st.type = t; draw(); },
    f: (k, v) => { st[k] = v; draw(); },
    clear: () => { st.type = 'all'; st.m = ''; st.who = ''; st.cat = ''; draw(); },
    repay, assign, see, loans, owing,
    showall: () => setShowAll(!SHOWALL()),
    img,
  };

  /* ---------- ربط مع التطبيق ---------- */
  const _render = window.render;
  window.render = function () {
    const r = _render.apply(this, arguments);
    try { decorate(); } catch (e) { console.warn('LZ', e); }
    if (st.open) { try { draw(); } catch (e) {} }
    return r;
  };
  // تعليم الدفعة كسداد عند الإضافة من نموذج الوارد
  const _addInc = window.addInc;
  window.addInc = function () {
    const before = (S.inc || []).length;
    const r = _addInc.apply(this, arguments);
    const chk = document.getElementById('lzrepchk');
    if (chk && chk.checked && S.inc.length > before) {
      S.inc[S.inc.length - 1].loan = 1;
      if (!S.inc[S.inc.length - 1].note) S.inc[S.inc.length - 1].note = 'سداد قرض';
      save(); render();
    }
    return r;
  };
  try { decorate(); } catch (e) {}
})();
