// ============================================================================
//  Lemur Home Dashboard - öğe girdiği kutunun şeklini alır
//  Her kutunun bir şekli var (karo, düğme, kart, satır): içindekilerin çoğu nasılsa o.
//  Eklenen ya da başka kutudan taşınan öğe o şekle girer; büyük kartlar karoların
//  arasında ızgaranın tam gözlerine oturur. Var olan panolar değişmez: şekil yalnız
//  ekleme ve taşıma anında öğenin kendisine yazılır (look, size).
// ============================================================================
// öğenin şu anki şekli
function lhdSekil(raw) {
  const it = typeof raw === 'string' ? { entity: raw } : raw || {}, k = lhdKind(it), l = it.look; if (!k || k === 'sub') return '';
  if (k === 'energy' || k === 'pet' || k === 'card') return it.size ? 'karo' : 'kart';
  if (k === 'camera') return it.size ? 'karo' : 'kamera';
  if (l === 'button') return 'dugme'; if (l === 'row') return 'satir';
  if (k === 'scene') return l === 'tile' ? 'karo' : 'dugme';
  if (k === 'value') return l === 'halo' ? 'kart' : 'karo';
  if (k === 'climate' || k === 'vacuum' || k === 'media') return it.size ? 'karo' : 'kart';
  return 'karo';
}
const LHD_KUTU_TIP = { lights: 'karo', free: 'karo', scenes: 'dugme', climate: 'kart', vacuum: 'kart', media: 'kart', energy: 'kart', camera: 'kamera' };
// kutunun şekli: içindekilerin çoğu; boşsa kutunun türü
function lhdKutuTip(s, haric) {
  const c = {}, own = LHD_KUTU_TIP[(s && s.type) || 'free'] || 'karo'; let b = '', n = 0;
  ((s && s.entities) || []).forEach((x, i) => { const q = i === haric ? '' : lhdSekil(x); if (q) c[q] = (c[q] || 0) + 1; });
  Object.keys(c).forEach((q) => { if (c[q] > n || (c[q] === n && q === own)) { b = q; n = c[q]; } });
  return b || own;
}
// büyük kartın karoların arasında alabileceği boylar: ince kartlar (iklim, süpürge, besleme...) bir göz yüksekliğinde, ötekiler iki göze çıkar
const lhdGozler = (it) => (it && (/^(climate|vacuum|media_player)\./.test(it.entity || '') || Object.prototype.hasOwnProperty.call(it, 'pet') || (it.card && /^custom:lemur-/.test(it.card.type || ''))) ? ['2x1', 'row'] : ['2x1', '2x2', '3x2', 'row']);
// ızgarada gerçek boy: kart dar kalıp kesilmesin (en az 215 px), yanında tek göz boş kalmasın. gw: bir gözün genişliği
function lhdGozBoy(it, c, gw) {
  const sp = lpSpan(it, c), h = lhdGozler(it).length > 2 ? sp[1] : 1; let w = Math.min(c, Math.max(sp[0], Math.ceil(215 / Math.max(40, gw)))); if (w > c / 2 && c - w < 2 && c < 5) w = c;
  return w >= c && h === 1 ? 'row' : w + 'x' + h;
}
const LHD_INCE = /^(tile|entity|button|heading|glance|statistic|custom:(mushroom|button-card|mini-))/;   // tek satırlık HA kartları
// öğeyi kutunun şekline sok; şekli zaten uyuyorsa olduğu gibi kalır
function lhdUydur(raw, s, haric, w) {
  const tip0 = lhdKutuTip(s, haric), k = lhdKind(raw), ince = k === 'climate' || k === 'vacuum' || k === 'media' || k === 'value'; if (!k || k === 'sub') return raw;
  // kamera kutusunda ve dar sütunda denetimli kart kesilirdi: düğme olur
  const tip = ince && (tip0 === 'kamera' || (tip0 === 'kart' && w && w < 230)) ? 'dugme' : tip0; if (lhdSekil(raw) === tip) return raw;
  const it = typeof raw === 'string' ? { entity: raw } : JSON.parse(JSON.stringify(raw)), d = it.entity ? it.entity.split('.')[0] : '';
  const son = () => (Object.keys(it).length === 1 && it.entity ? it.entity : it);
  if (k === 'energy' || k === 'pet' || k === 'card' || k === 'camera') { if (tip === 'karo') it.size = k === 'camera' || (k === 'card' && LHD_INCE.test(it.card.type || '')) ? '2x1' : lhdGozler(it).indexOf('2x2') >= 0 ? '2x2' : '2x1'; else delete it.size; return son(); }
  delete it.look; delete it.size; delete it.height; delete it.natural;
  const eylem = lhdKind(it) === 'scene', deger = lhdKind(it) === 'value';
  if (k === 'ph' && tip !== 'karo') { it.action = null; return it; }   // boş karo, düğme kutusunda boş düğme olur
  if (tip === 'karo') { if (eylem || /^(climate|vacuum|media_player)$/.test(d)) it.look = 'tile'; }
  else if (tip === 'satir') it.look = 'row';
  else if (/^(climate|vacuum|media_player)$/.test(d)) { if (tip === 'dugme') it.look = 'button'; }
  else if (!eylem) it.look = deger && tip !== 'dugme' && /^(sensor|number|input_number)$/.test(d) ? 'halo' : 'button';
  return son();
}
// öğenin sığması için kutunun en az iç genişliği (kanvas pikseli); karo, düğme ve satır her yere sığar
function lhdEnAz(raw) {
  const k = lhdKind(raw); if (k === 'energy') return raw.energy === 'cats' ? 150 : raw.energy === 'nav' ? 215 : 190; if (k === 'card') return /^custom:lemur-/.test(raw.card.type || '') ? 250 : 150;
  return k === 'pet' ? 150 : k === 'camera' ? 110 : k !== 'value' && lhdSekil(raw) === 'kart' ? 200 : 0;
}
const lpKutuEl = (C, sid) => Array.prototype.filter.call(C.querySelectorAll('.box[data-secs]'), (b) => b.getAttribute('data-secs').split(',').indexOf(sid) >= 0)[0] || null;
const lpKutuW = (b) => (b ? b.offsetWidth - 42 : 0);
// karoların arasında duran büyük kart: ilk etikete ızgaradaki yeri yazılır (ayrı bir kap eklenmez, sürükleme aynı kalır)
function lpGoz(html, st) {
  const i = html.indexOf('>'); let t = html.slice(0, i); t = t.replace(/^<div class="/, '<div class="gcel ');
  return (/ style="/.test(t) ? t.replace(/ style="/, ' style="' + st) : t + ' style="' + st + '"') + html.slice(i);
}
// ---- gideceği yer: çizgili karo. C: kartın gölge kökü, p: { sec, idx }, o: { ad, ikon, size } ----
const lpYan = (it) => getComputedStyle(it.parentNode).display === 'grid' && it.offsetWidth < it.parentNode.offsetWidth * .75;
function lpSlotSil(C) {
  const e = C.querySelector('.yslot'); if (!e) return; const g = e.parentNode; e.remove();
  if (g && g.dataset && g.dataset.yr !== undefined) { g.style.gridAutoRows = g.dataset.yr; g.style.gridAutoFlow = g.dataset.yf || ''; delete g.dataset.yr; delete g.dataset.yf; }
}
function lpSlotEl(o, key) {
  const s = document.createElement('div'); s.className = 'yslot'; s.dataset.k = key || '';
  s.innerHTML = (o.ikon ? '<span class="ysi">' + o.ikon + '</span>' : '') + '<span class="ysa">' + esc(o.ad || '') + '</span>'; return s;
}
function lpSlotKoy(C, p, o, key) {
  const bx = lpKutuEl(C, p.sec); if (!bx) return null;
  const s = lpSlotEl(o, key), dar = o.it && lhdEnAz(o.it) > lpKutuW(bx), not = (t, c) => { s.classList.add(c); const m = document.createElement('small'); m.textContent = t; s.appendChild(m); }, son = () => {
    if (dar) { s._red = true; not(o.darT || '', 'yok'); return s; }
    const u = bx.closest('.sub') || bx; if (o.doluT && (u.scrollHeight > u.clientHeight + 6 || bx.scrollHeight > bx.clientHeight + 6)) not(o.doluT, 'dolu'); return s;
  }, I = Array.prototype.filter.call(bx.querySelectorAll('[data-idx][data-sec]'), (e) => e.getAttribute('data-sec') === p.sec && !e.classList.contains('dragging'));
  const sonra = I.filter((e) => +e.getAttribute('data-idx') >= p.idx)[0]; let it = sonra || I[I.length - 1], once = !!sonra;
  // karo olarak gelen öğe, yanında karo varsa karoların ızgarasına girer
  if (o.karo && it && getComputedStyle(it.parentNode).display !== 'grid') { const b = I[I.indexOf(it) - 1]; if (once && b && b.parentNode.classList.contains('grid')) { it = b; once = false; } }
  if (!it) { const q = bx.querySelector('.eph[data-sec="' + p.sec + '"]'); if (q) q.parentNode.insertBefore(s, q); else bx.appendChild(s); return son(); }
  const g = it.parentNode, iz = getComputedStyle(g).display === 'grid';
  if (iz) {
    const c = getComputedStyle(g).gridTemplateColumns.split(' ').length, sp = lpSpan({ size: o.karo ? o.size : g.classList.contains('grid') ? 'row' : '' }, c);
    if (o.size === 'row' || !o.karo && g.classList.contains('grid')) s.style.gridColumn = '1/-1'; else if (sp[0] > 1) s.style.gridColumn = 'span ' + sp[0]; if (sp[1] > 1) s.style.gridRow = 'span ' + sp[1];
    g.dataset.yr = g.style.gridAutoRows; g.dataset.yf = g.style.gridAutoFlow; if (/1fr/.test(g.style.gridTemplateRows)) g.style.gridAutoRows = 'minmax(0,1fr)'; else s.style.minHeight = Math.min(it.offsetHeight, 150) + 'px';
    if (sp[0] > 1 || sp[1] > 1) g.style.gridAutoFlow = 'row dense';
  } else { s.classList.add('yat'); s.style.minHeight = Math.min(it.offsetHeight, 84) + 'px'; }
  g.insertBefore(s, once ? it : it.nextSibling); return son();
}
