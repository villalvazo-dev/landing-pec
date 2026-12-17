(function () {
  const D = window.LPD, T = D.tok, lp = document.getElementById('lp');
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  // fotos incrustadas (maqueta en un solo archivo): cada foto se decodifica al acercarse a la pantalla, no todas al abrir
  // v55: las fotos viajan al final del archivo (window.LPI); el texto y la portada se pintan antes
  const PHS = $$('img[data-ph]');
  const IMG = () => window.LPI || D.img;
  const setPh = i => { const s = IMG() && IMG()[i.dataset.ph]; if (i.dataset.on || !s) return; i.decoding = 'async'; i.src = s; i.dataset.on = '1'; };
  function initPh() {
    if (!IMG()) return;
    const rest = PHS.filter(i => !i.dataset.on);
    if (!('IntersectionObserver' in window)) { rest.forEach(setPh); return; }
    const po = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setPh(e.target); po.unobserve(e.target); } }), { rootMargin: '1600px 0px' });
    rest.forEach(i => po.observe(i));
    // en segundo plano, una foto a la vez, para que ya estén listas al bajar
    const idle = window.requestIdleCallback || (f => setTimeout(f, 120));
    const q = rest.slice(); const next = () => { let i; while ((i = q.shift()) && i.dataset.on); if (i) { setPh(i); idle(next); } };
    window.addEventListener('load', () => setTimeout(() => idle(next), 600));
  }
  if (IMG()) initPh(); else window.__lpi = initPh;
  const STATIC = /static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PANEL = !!document.getElementById('rv');
  let S = { id: 'HZ', pal: { HZ: '6B', CE: '1A', LI: '2A' }, v: 'landing', dev: 'auto', min: false };
  if (PANEL) { try { const o = JSON.parse(localStorage.getItem('lp-plutarco') || 'null'); if (o) S = Object.assign(S, { id: o.id || S.id, dev: o.dev || S.dev, min: !!o.min, pal: Object.assign(S.pal, o.pal || {}) }); } catch (e) { } }
  function save() { if (!PANEL) return; try { localStorage.setItem('lp-plutarco', JSON.stringify({ id: S.id, pal: S.pal, dev: S.dev, min: S.min })); } catch (e) { } }

  // ---------- código de origen (M1 Meta · G1 Google · L1 LinkedIn · B1 brochure · W1 directo) ----------
  const REF = (() => {
    const q = new URLSearchParams(location.search), r = (q.get('ref') || '').toUpperCase();
    if (/^[A-Z]\d$/.test(r)) return r;
    const src = (q.get('utm_source') || '').toLowerCase();
    const m = [[/facebook|instagram|^fb$|^ig$|meta/, 'M1'], [/google/, 'G1'], [/linkedin/, 'L1'], [/brochure/, 'B1']].find(([re]) => re.test(src));
    if (m) { try { sessionStorage.setItem('lp-ref', m[1]); } catch (e) { } return m[1]; }
    // v59: sin utm_source, el identificador de clic de la plataforma también marca el origen (gclid Google · fbclid Meta · li_fat_id LinkedIn)
    const c = q.has('gclid') || q.has('gbraid') || q.has('wbraid') ? 'G1' : q.has('fbclid') ? 'M1' : q.has('li_fat_id') ? 'L1' : '';
    if (c) { try { sessionStorage.setItem('lp-ref', c); } catch (e) { } return c; }
    try { return sessionStorage.getItem('lp-ref') || 'W1'; } catch (e) { return 'W1'; }
  })();
  $$('[data-wa]').forEach(a => { const t = D.watxt[a.dataset.wa]; a.href = `https://wa.me/${D.wa}?text=` + encodeURIComponent(`${t} (ref. ${REF})`); });
  $$('[data-mail]').forEach(a => { a.href = `mailto:${D.mail}?subject=` + encodeURIComponent(`${D.subj} (ref. ${REF})`); });

  // ---------- eventos de medición ----------
  function track(n, p) {
    const d = Object.assign({ ref: REF }, p || {});
    try { if (window.fbq) { fbq('trackCustom', n, d); if (n === 'ClicWhatsApp' || n === 'ClicCorreo' || n === 'SolicitaVisita') fbq('track', 'Contact'); } if (window.gtag) gtag('event', n, d); else if (window.dataLayer) dataLayer.push(Object.assign({ event: n }, d)); if (window.lintrk && window.LI_CONV && LI_CONV[n]) lintrk('track', { conversion_id: LI_CONV[n] }); } catch (e) { }
  }
  lp.addEventListener('click', e => {
    const a = e.target.closest('a[data-wa], a[data-mail], a[data-dl]'); if (!a) return;
    const pos = a.dataset.pos || '';
    if (a.hasAttribute('data-dl')) { track('DescargaBrochure', { pos }); if (!D.bro) { e.preventDefault(); toast('El brochure en PDF se descarga desde el sitio publicado.'); } return; }
    if (a.hasAttribute('data-mail')) { track('ClicCorreo', { pos }); return; }
    track(a.dataset.wa === 'visita' ? 'SolicitaVisita' : 'ClicWhatsApp', { pos });
  }, true);
  let tt; function toast(m) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); lp.appendChild(t); }
    t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
  }

  // ---------- identidad y panel (solo maqueta) ----------
  function lamas(sz) {
    let r = ''; const ys = [82.25, 71.8, 62.3, 53.75, 45.7, 38.6, 32.45, 27.25], hs = [7.5, 6.4, 5.4, 4.5, 3.6, 2.8, 2.1, 1.5];
    ys.forEach((y, i) => { r += `<rect x="20" y="${y}" width="60" height="${hs[i]}" fill="currentColor"/>`; });
    return `<svg class="sym" viewBox="0 0 100 100" width="${sz}" height="${sz}" aria-hidden="true"><rect x="12" y="12" width="76" height="80" fill="none" stroke="var(--acc)" stroke-width="3"/>${r}</svg>`;
  }
  const DS = '<span class="rl"></span><span class="ds">Edificio en venta<br>para clínica propia</span>';
  const AVR = { '#253449': 'dark', '#F4F2ED': 'light', '#D8A77A': 'acc' };
  function avatar(id, pc, p) {
    let code = D.av[pc] ? pc : ({ HZ: '6B', CE: '1A', LI: '2A' })[id];
    let s = D.av[code].replace(/width="\d+" height="\d+"/, 'width="40" height="40"').replace('style="display:block;border-radius:50%"', 'style="display:block;border-radius:50%" aria-hidden="true"');
    if (!D.av[pc]) Object.keys(AVR).forEach(h => { s = s.split(h).join(p[AVR[h]]); });
    return `<span class="bav">${s}</span>`;
  }
  const BR = {
    HZ: `<span class="bhz" style="display:flex;align-items:center;gap:12px">@AV@<span class="nm">Plutarco 1418</span>${DS}</span>`,
    CE: `<span class="bce" style="display:flex;align-items:center;gap:10px">@AV@<span class="nm">Plutarco</span><span class="yr">1418</span>${DS}</span>`,
    LI: `<span class="bli" style="display:flex;align-items:center;gap:10px">@AV@<span class="nm">P<span class="sc">lutarco</span></span><span class="yr">1418</span>${DS}</span>`
  };
  function apply() {
    const I = T[S.id], p = I.pal[S.pal[S.id]];
    ['dark', 'ink', 'mid', 'light', 'acc', 'acct', 'mute', 'gris', 'sub', 'rule', 'ruled', 'emL', 'emD', 'tc'].forEach(k => lp.style.setProperty('--' + k, p[k]));
    lp.style.setProperty('--fd', I.fd); lp.style.setProperty('--fb', I.fb); lp.style.setProperty('--fl', I.fl);
    lp.style.setProperty('--rp', I.rp + 'px'); lp.style.setProperty('--rb', I.rb + 'px'); lp.style.setProperty('--rc', I.rc + 'px'); lp.style.setProperty('--lls', I.lab_ls);
    lp.style.setProperty('--hs', I.hs || 1); lp.style.setProperty('--hw', S.id === 'LI' ? 500 : 400); lp.style.setProperty('--emw', S.id === 'LI' ? 600 : 400);
    const vchg = lp.dataset.v !== S.v;
    lp.className = 'lp id-' + S.id + (STATIC ? ' noanim' : ''); lp.dataset.v = S.v;
    if (vchg) reveal();
    $('[data-brand]').innerHTML = BR[S.id].replace('@AV@', avatar(S.id, S.pal[S.id], p));
    const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)).join(',');
    lp.style.setProperty('--lrgb', rgb(p.light)); lp.style.setProperty('--drgb', rgb(p.dark)); lp.style.setProperty('--argb', rgb(p.acc));
    if (PANEL) {
      $('#stage').classList.toggle('m', S.dev === 'm');
      $('#rv-id').innerHTML = Object.keys(T).map(k => `<button type="button" data-id="${k}" aria-pressed="${k === S.id}">${T[k].nm}</button>`).join('');
      $('#rv-pal').innerHTML = Object.keys(I.pal).map(c => { const q = I.pal[c]; return `<button type="button" data-p="${c}" aria-pressed="${c === S.pal[S.id]}">${['dark', 'mid', 'light', 'acc'].map(k => `<i style="background:${q[k]}"></i>`).join('')}<span>${q.nm}</span><span class="c">${c}</span></button>`; }).join('');
      $$('#rv-v button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === S.v)));
      $$('#rv-dev button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === S.dev)));
      $('#rv').classList.toggle('min', S.min); $('#rv-t').setAttribute('aria-expanded', String(!S.min));
    }
    save();
  }
  if (PANEL) $('#rv').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'rv-t') S.min = !S.min;
    else if (b.dataset.id) S.id = b.dataset.id;
    else if (b.dataset.p) S.pal[S.id] = b.dataset.p;
    else if (b.dataset.v) { go(b.dataset.v); return; }
    else if (b.dataset.d) S.dev = b.dataset.d;
    else return;
    apply();
  });
  // menú celular
  const bg = $('.burger'), menu = $('#menu');
  bg.addEventListener('click', () => { const o = menu.classList.toggle('open'); bg.setAttribute('aria-expanded', String(o)); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); } });

  // ---------- pantallas con historial: el botón «Atrás» regresa a la landing ----------
  let backY = 0;
  function go(v, push = true) {
    if (v === S.v) return;
    if (S.v === 'landing') backY = window.scrollY;
    S.v = v; apply();
    if (push) { try { history.pushState({ v }, '', v === 'landing' ? location.pathname + location.search : '#' + v); } catch (e) { } }
    window.scrollTo(0, v === 'landing' ? backY : 0);
  }
  window.addEventListener('popstate', e => { const v = (e.state && e.state.v) || (['galeria', 'aviso'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'landing'); if (v !== S.v) go(v, false); });
  const H0 = decodeURIComponent(location.hash.slice(1));
  try { history.replaceState({ v: 'landing' }, '', location.pathname + location.search); } catch (e) { }
  lp.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    if (id === 'galeria' || id === 'aviso') { go(id); return; }
    if (a.hasAttribute('data-back')) { if (history.state && history.state.v && history.state.v !== 'landing') history.back(); else go('landing'); return; }
    const t = id === 'top' ? lp : document.getElementById(id), cur = $(`[data-view~="${S.v}"]`, lp);
    if (S.v !== 'landing' && (id === 'top' || !(t && cur && cur.contains(t)))) { S.v = 'landing'; apply(); try { history.pushState({ v: 'landing' }, '', location.pathname + location.search); } catch (e2) { } }
    if (t) { const y = t.getBoundingClientRect().top + window.scrollY - (id === 'top' ? 0 : 70); window.scrollTo({ top: y, behavior: STATIC ? 'auto' : 'smooth' }); }
  });
  function reveal() {
    if (STATIC || !('IntersectionObserver' in window)) return;
    const v = $(`[data-view~="${S.v}"]`, lp); if (!v) return;
    const SEL = '.eyb, .h, .lead, .price, .hero .acts, .hero .fine, .hero .photo, .stat, .qstat, .qline, .qp, .gal4 .photo, .sede .sv, .sede .chap, .sede .more, .etag, .e3c, #adecuacion > .w > .fine, .pvA .row, .rutas2 .mcard, .aport, .hook, .cc, .cxvs, .money .mcard, .gi, .faq details, .ministats, .map, .pasos li, .ct2, .band .w, .sep, .notes';
    let els = $$(SEL, v);
    const set = new Set(els);
    els = els.filter(e => { for (let p = e.parentElement; p && p !== v; p = p.parentElement) if (set.has(p)) return false; return true; });
    // v55: al abrir, lo que ya está en pantalla se queda visible (entra con el fundido suave de la vista); solo se anima lo de más abajo
    if (!window.__rv0) { window.__rv0 = 1; const H = window.innerHeight; els = els.filter(e => e.getBoundingClientRect().top > H * .92); }
    els.forEach(e => { e.classList.remove('on'); e.classList.add('rv-x'); e.style.transitionDelay = ''; });
    if (window.__io) window.__io.disconnect();
    let last = 0, k = 0;
    const io = window.__io = new IntersectionObserver(es => {
      const vis = es.filter(en => en.isIntersecting).map(en => en.target)
        .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
      const now = performance.now(); if (now - last > 400) k = 0; last = now;
      vis.forEach(e => { e.style.transitionDelay = Math.min(k++, 7) * 80 + 'ms'; e.classList.add('on'); io.unobserve(e); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(e => io.observe(e));
  }
  // ---------- video: el evento se registra cuando de verdad se reproduce ----------
  const vid = $('#vrec'), vcov = $('#vcov'), vend = $('#vend'), chs = [...document.querySelectorAll('.chl button')];
  let vp = false, v50 = false, vblob = null, vbusy = false, vwant = null, vlast = 0;
  // v65 · atajos del video. Algunos alojamientos entregan el video completo y no por partes (respuesta 200 en lugar de 206).
  // Ahí el navegador no puede saltar a un punto que aún no cargó y regresa al inicio. En ese caso el video se descarga
  // completo una sola vez y se reproduce desde la memoria del navegador, donde sí se puede saltar a cualquier segundo.
  const vfr = vid.parentElement, vweb = /^https?:$/.test(location.protocol);
  const vcan = t => { if (vblob || !vweb) return true; for (let i = 0; i < vid.seekable.length; i++) if (t >= vid.seekable.start(i) - .3 && t <= vid.seekable.end(i) + .3) return true; return false; };
  function vfull(t) {
    if (t != null) { vwant = t; vfr.classList.add('vwait'); vid.pause(); chs.forEach(b => b.classList.toggle('on', +b.dataset.t === t)); }
    if (vbusy || vblob) return; vbusy = true;
    fetch(vid.dataset.src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => {
      const at = vwant != null ? vwant : vid.currentTime, go = vwant != null || !vid.paused; vblob = URL.createObjectURL(b);
      vid.addEventListener('loadedmetadata', () => { const w = vwant; vid.currentTime = w != null ? w : at; vwant = null; vfr.classList.remove('vwait'); if (go || w != null) vid.play().catch(() => { }); }, { once: true });
      vid.src = vblob; vid.load();
    }).catch(() => { vbusy = false; vwant = null; vfr.classList.remove('vwait'); vid.play().catch(() => { }); });
  }
  function vplay(t) {
    if (!vid.getAttribute('src')) vid.src = vid.dataset.src;
    vcov.hidden = true; vend.hidden = true;
    if (t != null && vwant != null) { vwant = t; chs.forEach(b => b.classList.toggle('on', +b.dataset.t === t)); return; }
    if (t != null) { const g = () => { if (vcan(t)) { vid.currentTime = t; } else { vfull(t); } }; vid.readyState >= 1 ? g() : vid.addEventListener('loadedmetadata', g, { once: true }); }
    if (vwant == null) vid.play().catch(() => { if (vid.error || vid.networkState === 3) verr(); });
  }
  // si el visitante arrastra la barra del propio video y el navegador lo regresa al inicio, se prepara la copia completa para el siguiente intento
  vid.addEventListener('seeked', () => { if (vweb && !vblob && !vbusy && vlast > 1.5 && vid.currentTime < .3 && !vcan(vlast)) vfull(); });
  vid.addEventListener('playing', () => { if (!vp) { vp = true; track('RecorridoPlay'); } });
  function verr() {
    if ($('.verr', lp)) return; const m = document.createElement('div'); m.className = 'verr'; m.setAttribute('role', 'status');
    m.innerHTML = '<p>No se pudo cargar el video.</p><span>Intenta de nuevo en unos minutos.</span>';
    vid.parentElement.appendChild(m); vcov.hidden = true;
  }
  vid.addEventListener('error', verr);

  vcov.addEventListener('click', () => vplay());
  chs.forEach(b => b.addEventListener('click', () => vplay(+b.dataset.t)));
  $('#vrep').addEventListener('click', () => vplay(0));
  document.querySelectorAll('[data-vplay]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('#recorrido').scrollIntoView({ behavior: STATIC ? 'auto' : 'smooth', block: 'center' }); vplay(0); }));
  vid.addEventListener('timeupdate', () => {
    if (vwant != null) return;
    const t = vid.currentTime; vlast = t; let k = 0; chs.forEach((b, i) => { if (t >= +b.dataset.t) k = i; }); chs.forEach((b, i) => b.classList.toggle('on', i === k));
    if (!v50 && vid.duration && t / vid.duration >= .5) { v50 = true; track('Recorrido50'); }
  });
  vid.addEventListener('ended', () => { vend.hidden = false; track('RecorridoFin'); });
  // ---------- galería ampliada ----------
  const lbx = $('#lbx'), figs = $$('.gi', lp); let li = 0, lbFrom = null;
  function lbClose() { lbx.hidden = true; if (lbFrom) { try { lbFrom.focus({ preventScroll: true }); } catch (e) { } lbFrom = null; } }
  // en celular, las flechas siguen el orden en que se ven las fotos en pantalla (arriba → abajo, izquierda → derecha)
  let seq = figs;
  function lbSeq() {
    if (lp.clientWidth > 760) { seq = figs; return; }
    seq = figs.filter(f => f.offsetParent).map(f => [f, f.getBoundingClientRect()]).sort((x, y) => (Math.abs(x[1].top - y[1].top) > 8 ? x[1].top - y[1].top : x[1].left - y[1].left)).map(x => x[0]);
  }
  // v62: la foto ampliada pide el tamaño que corresponde a la pantalla (en celular, la de 1200 px) y deja listas la siguiente y la anterior
  const lbi = $('img', lbx), LBS = '(max-width:760px) 100vw, min(1200px, 86vw)';
  function lbSet(el, im) {
    setPh(im); const ss = im.getAttribute('srcset');
    if (ss) { el.sizes = LBS; el.srcset = ss; } else { el.removeAttribute('srcset'); el.removeAttribute('sizes'); }
    el.src = im.dataset.full || im.currentSrc || im.src;
  }
  lbi.addEventListener('load', () => lbx.classList.remove('ld')); lbi.addEventListener('error', () => lbx.classList.remove('ld'));
  function lbShow(i) {
    li = (i + seq.length) % seq.length; const f = seq[li], im = f.querySelector('img');
    lbx.classList.add('ld'); lbSet(lbi, im); if (lbi.complete && lbi.naturalWidth) lbx.classList.remove('ld');
    lbi.alt = im.alt; $('figcaption', lbx).innerHTML = f.querySelector('figcaption').innerHTML;
    [li + 1, li - 1].forEach(k => lbSet(new Image(), seq[(k + seq.length) % seq.length].querySelector('img')));
  }
  // en pantallas táctiles, deslizar a la izquierda o a la derecha cambia de foto
  let tx = null, ty = 0;
  lbx.addEventListener('touchstart', e => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } else tx = null; }, { passive: true });
  lbx.addEventListener('touchend', e => {
    if (tx === null) return; const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) lbShow(li + (dx < 0 ? 1 : -1));
  }, { passive: true });
  lp.addEventListener('click', e => { const g = e.target.closest('.gb'); if (!g) return; lbFrom = g; lbSeq(); lbShow(seq.indexOf(g.closest('.gi'))); lbx.hidden = false; $('.lbx-x', lbx).focus(); });
  lbx.addEventListener('click', e => { if (e.target.closest('.lbx-n')) lbShow(li + 1); else if (e.target.closest('.lbx-p')) lbShow(li - 1); else if (e.target.closest('.lbx-x') || e.target === lbx) lbClose(); });
  document.addEventListener('keydown', e => { if (lbx.hidden) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') lbShow(li + 1); if (e.key === 'ArrowLeft') lbShow(li - 1); });
  const nav = $('.nav', lp); window.addEventListener('scroll', () => nav.classList.toggle('sc', scrollY > 60), { passive: true });
  // barra fija en celular: oculta mientras se ven los botones de la portada o el cierre
  const mcta = $('#mcta'), seen = new Set();
  if ('IntersectionObserver' in window) {
    const mo = new IntersectionObserver(es => { es.forEach(en => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)); mcta.classList.toggle('off', seen.size > 0); }, { threshold: 0 });
    [$('.hero .acts', lp), $('#siguiente .pasos', lp), $('#contacto', lp), document.getElementById('pie'), $('.band', lp)].forEach(e => e && mo.observe(e));
  } else mcta.classList.remove('off');
  apply(); reveal();
  // enlace directo al abrir la página: #aviso y #galeria abren su pantalla; una sección hace scroll a ella
  if (H0 === 'aviso' || H0 === 'galeria') go(H0);
  else if (H0) { const t0 = document.getElementById(H0); if (t0) window.addEventListener('load', () => { const y = t0.getBoundingClientRect().top + window.scrollY - (H0 === 'top' ? 0 : 70); window.scrollTo(0, y); }); }
})();
