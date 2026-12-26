// Besleme kartı: evcil hayvan (kedi, köpek, balık...) için besleme hatırlatıcısı.
// Hayvanın ayarı STORE.data.pets[id], beslemeler STORE.data.feed[id] = { last, due, log } (entegrasyon tutar, bütün ekranlar aynı görür).
// Durum: never (hiç beslenmedi), ok (zamanında), soon (yaklaşıyor), due (zamanı geldi), late (gecikti). Renkler Halo kartlarıyla aynı aile.
// Dokun: "Besledim" (10 sn içinde yeniden dokununca geri alınır). Basılı tut: son besleme, sıradaki saat ve geçmiş.
// Kartta iki satır: kalan süre ve hayvanın adı. Öğede height: 2 uzun kart, label: altta yazan.
const LP_PET_KINDS = { cat: 'mdi:cat', dog: 'mdi:dog', fish: 'mdi:fish', bird: 'mdi:bird', rabbit: 'mdi:rabbit', hamster: 'mdi:rodent', guineapig: 'mdi:rodent', chinchilla: 'mdi:rodent', hedgehog: 'mdi:paw', turtle: 'mdi:turtle', lizard: 'mdi:paw', snake: 'mdi:snake', chicken: 'mdi:bird', other: 'mdi:paw' };
// türün çizgi çizimleri (64x48). Kıpırdayan parçalar ayrı grupta: kart .mv alınca bir kez oynar (base.css q-*)
const LP_PET_DR = {
  cat: '<g class="q-k1"><path class="q-f" d="M16 24L14 7L25 13C29 11.5 35 11.5 39 13L50 7L48 24C50 34 43 43 32 43S14 34 16 24Z"/><g class="q-gz"><circle class="q-d q-ey" cx="25" cy="25" r="2.2"/><circle class="q-d q-ey" cx="39" cy="25" r="2.2"/></g><path class="q-d" d="M30 31H34L32 33.5Z"/><path d="M32 33.5C32 36.5 28 37.5 26.5 35.5M32 33.5C32 36.5 36 37.5 37.5 35.5"/><g class="q-by"><path d="M18.5 31L8 29M18.5 34.5L9 36.5M45.5 31L56 29M45.5 34.5L55 36.5"/></g></g>',
  dog: '<path class="q-f" d="M20 14C24 8 40 8 44 14C46 20 46 26 44 31C42 38 38 43 32 43S22 38 20 31C18 26 18 20 20 14Z"/><g class="q-ksl"><path class="q-f" d="M20 14C14 9 7 14 7 22C7 29 10 34 14.5 33C18 32 19 27 19 22"/></g><g class="q-ksr"><path class="q-f" d="M44 14C50 9 57 14 57 22C57 29 54 34 49.5 33C46 32 45 27 45 22"/></g><g class="q-gz"><circle class="q-d q-ey" cx="26.5" cy="21.5" r="2.2"/><circle class="q-d q-ey" cx="37.5" cy="21.5" r="2.2"/></g><path class="q-d" d="M27.5 29C27.5 26.8 36.5 26.8 36.5 29C36.5 31.5 33.5 33 32 33S27.5 31.5 27.5 29Z"/><path d="M32 33V35.5M27 36.5C29 38.5 31.5 38 32 35.5C32.5 38 35 38.5 37 36.5"/>',
  fish: '<g class="q-blk"><g transform="translate(0 4)"><path class="q-f" d="M4 20C12 7 28 4 39 10C44 13 47 17 49 20C47 23 44 27 39 30C28 36 12 33 4 20Z"/></g><path class="q-f q-tl" d="M48.5 24L60 13C57 20 57 28 60 35Z"/><path d="M23 15.5C27 21 27 27.5 23 32.5M24 10.6C28 6 34 5.8 37.5 7L36 12.4"/><circle class="q-d q-ey" cx="14.5" cy="21.5" r="2.2"/></g>',
  bird: '<g class="q-zp"><path class="q-f" d="M19 15C19 8 24 4 30 4C37 4 41 9 42 15C43 24 48 29 57 36L43 35.5C39 38 34 38 30 37C22 35 18.5 28 19 20L11 17.5Z"/><g class="q-kn"><path d="M28 21C29 29 36 32.5 44 31C42 24 36 19.5 28 21Z"/></g><path d="M29 37V43M35 37.7V43"/><circle class="q-d q-ey" cx="27.5" cy="12.5" r="2.2"/></g><path d="M19 43H46"/>',
  rabbit: '<g class="q-kvl"><path class="q-f" d="M25 20C20 13 18.5 2.5 23.5 2.5C28 2.5 29.5 11 29.5 18.2"/></g><g class="q-kvr"><path class="q-f" d="M39 20C44 13 45.5 2.5 40.5 2.5C36 2.5 34.5 11 34.5 18.2"/></g><path class="q-f" d="M32 18C42 18 47 25 47 32C47 40 40 45 32 45S17 40 17 32C17 25 22 18 32 18Z"/><g class="q-gz"><circle class="q-d q-ey" cx="25.5" cy="29" r="2.2"/><circle class="q-d q-ey" cx="38.5" cy="29" r="2.2"/></g><g class="q-brn"><path class="q-d" d="M30 34H34L32 36.3Z"/><path d="M32 36.3V39M28 40C29.5 41.5 31.5 41 32 39C32.5 41 34.5 41.5 36 40"/></g>',
  hamster: '<path class="q-f" d="M20 14.5C14 14 12 7 17 5C21 3.5 25 6.5 25.5 11.7M44 14.5C50 14 52 7 47 5C43 3.5 39 6.5 38.5 11.7"/><path class="q-f" d="M32 11C43 11 53 19 53 29.5C53 39 44 44 32 44S11 39 11 29.5C11 19 21 11 32 11Z"/><g class="q-gz"><circle class="q-d q-ey" cx="24" cy="23.5" r="2.2"/><circle class="q-d q-ey" cx="40" cy="23.5" r="2.2"/></g><g class="q-cgn"><path class="q-d" d="M30 28.5H34L32 30.8Z"/><path d="M32 30.8C32 34 28 35 26 33M32 30.8C32 34 36 35 38 33M30.2 34.5V38.5H33.8V34.5"/></g><path d="M17 31L12.5 30.5M47 31L51.5 30.5"/>',
  guineapig: '<g class="q-yur"><path class="q-f" d="M7 30C7 21 15 15 24 16C32 11 46 12 53 20C58 26 57 36 51 38H14C10 38 7 35 7 30Z"/><g class="q-klk"><path class="q-f" d="M20 17C16 12 21 7.5 26 11C29 14 26 19.5 20 17Z"/></g><path d="M34 12.8C31 20 34 28 41 28C47 28 50 21 48 15.5M16 38V41.5H22M42 38V41.5H48M7.5 29H11"/><circle class="q-d q-ey" cx="15.5" cy="24" r="2.2"/></g>',
  chinchilla: '<g class="q-kyr"><path class="q-f" d="M44 32C52 35 60 28 57 18C55 12 48 13 49 19C50 24 47 26 43 25"/></g><path class="q-f" d="M10 21C11 15 18 11 25 14C36 14 45 21 45 32C45 39 42 43 37 43H22C18 43 18 39 21 37C17 34 15 31 15 27C11 26 9 24 10 21Z"/><g class="q-klc"><path class="q-f" d="M20 12.8C14 6 18 1 23.5 3C28 5 28.5 10 26 14Z"/><path d="M28 14C28 7 34 4 37 7.5C39.5 11 37 15.5 33 16.3"/></g><path d="M36 43C29 39 30 29 38 29M22 30C24 33 27 33 29 31M10 22L3 20M10.8 24L4 26"/><g class="q-gz"><circle class="q-d q-ey" cx="17.5" cy="20" r="2.2"/></g>',
  hedgehog: '<g class="q-kbr"><path class="q-f" d="M13 35C12 31 8 32 6 30C9 25 13 22 18 21L18 14L23.5 15.5L26 8.5L31 12L36 7L39.5 12.5L46 10L46.5 16L53 16.5L51.5 22.5L57 26L53.5 30L56 35.5L50 37.5H17C15 37.5 13.5 37 13 35Z"/><path d="M23.5 15.5C29 22 28 31 22.5 37.5M34 19L37 22.5M43 20L45.5 24M35 28L38.5 31M46 30L48 33"/><circle class="q-d q-ey" cx="17" cy="27" r="2.2"/><circle class="q-d" cx="6.5" cy="30" r="2"/></g><path d="M24 38V41.5M44 38V41.5"/>',
  turtle: '<g class="q-bas"><path class="q-f" d="M14.5 30C9 32 3 30 3 24.5C3 19.5 8 17.5 12 20C14 21.5 14 24 15.8 24.5"/><circle class="q-d q-ey" cx="8.3" cy="23.3" r="2.2"/></g><path d="M14 32C14 19 23 10 33 10S52 19 52 32Z" style="fill:var(--pib,#242426)" stroke="none"/><path class="q-f" d="M14 32C14 19 23 10 33 10S52 19 52 32Z"/><path d="M24 32L27.5 21.5H38.5L42 32M27.5 21.5L23 13.5M38.5 21.5L43 13.5M19 32V39.5H27V32M39 32V39.5H47V32M52 31L58 34"/>',
  lizard: '<path d="M40 17C48 17 58 22 58 31C58 40 47 41 46 34.5C45.5 30 51 28.5 52 32.5"/><path d="M40 27C46 25 51 27 52 32.5"/><path class="q-f" d="M4 23C6 15 14 11 20 15C26 10 37 11 42 18C44 21 43 25 40 27C35 31 24 31 18 26C14 27 8 27 4 23Z"/><path d="M22 28.5L19 35L23 42M35 29.3L38 35L34 42M8 42H48"/><circle cx="13" cy="20" r="3.7"/><g class="q-bak"><circle class="q-d q-ey" cx="13" cy="20" r="1.7"/></g>',
  snake: '<g fill="none"><path stroke-width="9" d="M18 11C27 11 45 8 50 16C54 24 42 26 32 25C22 24 11 25 11 32C11 40 26 40 36 40C46 40 52 39 57 35"/><path style="stroke:var(--pib,#242426)" stroke-width="4.6" d="M18 11C27 11 45 8 50 16C54 24 42 26 32 25C22 24 11 25 11 32C11 40 26 40 36 40C46 40 52 39 56.5 35.3"/></g><ellipse cx="15" cy="11" rx="8" ry="6" style="fill:var(--pib,#242426)"/><ellipse class="q-f" cx="15" cy="11" rx="8" ry="6"/><g class="q-dil"><path d="M7 12H2.5L.5 10M2.5 12L.5 14"/></g><circle class="q-d q-ey" cx="13" cy="9.5" r="1.9"/>',
  chicken: '<g class="q-gag"><path class="q-f" d="M15 8.5C12.5 4 17 2 18.2 5C19.5 1.5 23.5 2.5 23 6.2C26.5 4.5 28 8.5 25.5 11"/><path class="q-f" d="M12 16L5 19L12 22C12 32 19 40 31 40C44 40 54 32 57 16C50 17 47 24 41 24C33 24 27.5 23 26.5 16C25.5 10 21 7 17.5 8C14 9 12 12 12 16Z"/><path d="M11 21.7C8.5 25 12 29 14 25.5M29 29C32 35.5 41 35 44 28"/><circle class="q-d q-ey" cx="18" cy="14" r="2.2"/></g><path d="M27 40V45H22.5M36 39.5V45H31.5"/>',
  other: '<g class="q-pat"><path class="q-f" d="M32 24C38 24 45 32 45 37.5C45 43 39 43 32 41C25 43 19 43 19 37.5C19 32 26 24 32 24Z"/><ellipse class="q-f" cx="16.5" cy="23" rx="4.3" ry="6"/><ellipse class="q-f" cx="25.5" cy="12.5" rx="4.3" ry="6"/><ellipse class="q-f" cx="38.5" cy="12.5" rx="4.3" ry="6"/><ellipse class="q-f" cx="47.5" cy="23" rx="4.3" ry="6"/></g>',
};
const LP_PET_CLR = { cat: '#F1CDA6', dog: '#E6C6A0', fish: '#9FDCEC', bird: '#F4E08F', rabbit: '#EBDDE8', hamster: '#F2D1A4', guineapig: '#EAC7AC', chinchilla: '#CBD1DE', hedgehog: '#DCC7AD', turtle: '#ADDFB8', lizard: '#BBE396', snake: '#ABDEC5', chicken: '#F4DCAD', other: '#CBD4E2' };
// kartta yazan ad: m mama, y yem, b besleme
const LP_PET_FOOD = { cat: 'm', dog: 'm', hedgehog: 'm', fish: 'y', bird: 'y', rabbit: 'y', hamster: 'y', guineapig: 'y', chinchilla: 'y', turtle: 'y', chicken: 'y' };
const lpPetKind = (pet) => (pet && LP_PET_DR[pet.kind] ? pet.kind : 'other'), lpPetFood = (pet) => LP_PET_FOOD[lpPetKind(pet)] || 'b';
const lpPetSvg = (k) => '<svg class="pti" aria-hidden="true" viewBox="0 0 64 48">' + (LP_PET_DR[k] || LP_PET_DR.other) + '</svg>';
// hayvanın simgesi: seçilmiş simge varsa o, yoksa türün çizimi
const lpPetIc = (pet) => (pet && pet.icon && pet.icon !== LP_PET_KINDS[pet.kind] ? lpIcon(pet.icon) : lpPetSvg(lpPetKind(pet)));
const LP_PET_RGB = { ok: '40,190,100', soon: '255,205,40', due: '255,140,30', late: '255,55,55', never: '150,150,150' };
const LP_PET_TXT = {
  tr: { ok: 'Zamanında', soon: 'Yaklaşıyor', due: 'Zamanı geldi', late: 'Gecikti', never: 'Hiç beslenmedi', ago: '{t} önce', last: 'Son', next: 'Sıradaki {t}', tomorrow: 'yarın {t}',
    lateBy: '{t} gecikti', at: 'Zamanı {t}', fed: 'Beslendi', undo: 'Geri almak için dokun', now: 'az önce', min: 'dk', hour: 'sa', day: 'g', hist: 'Son beslemeler', none: 'Henüz besleme yok', missing: 'Hayvan bulunamadı',
    lastL: 'Son besleme', nextL: 'Sıradaki', days: 'gün', nv: 'Henüz beslenmedi', n_m: 'Mama Saati', n_y: 'Yem Saati', n_b: 'Besleme Saati', z_m: 'Mama zamanı', z_y: 'Yem zamanı', z_b: 'Besleme zamanı' },
  en: { ok: 'On time', soon: 'Soon', due: 'Due', late: 'Late', never: 'Never fed', ago: '{t} ago', last: 'Last', next: 'Next {t}', tomorrow: 'tomorrow {t}',
    lateBy: '{t} late', at: 'Due {t}', fed: 'Fed', undo: 'Tap to undo', now: 'just now', min: 'min', hour: 'h', day: 'd', hist: 'Recent feedings', none: 'No feedings yet', missing: 'Pet not found',
    lastL: 'Last feeding', nextL: 'Next', days: 'd', nv: 'Not fed yet', n_m: 'Feeding time', n_y: 'Feeding time', n_b: 'Feeding time', z_m: 'Time to feed', z_y: 'Time to feed', z_b: 'Time to feed' }
};
const lpPetT = (lang, k, v) => { let s = (LP_PET_TXT[lang] || LP_PET_TXT.en)[k] || k; if (v) Object.keys(v).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
function lpPetNum(v, d) { const f = parseFloat(v); return f > 0 ? f : d; }
// durum: entegrasyondaki pets.status ile aynı hesap (sıradaki besleme "due" sunucudan gelir)
function lpPetStatus(pet, rec, now) {
  rec = rec || {};
  if (!rec.last) return 'never';
  const due = Date.parse(rec.due || '');
  if (isNaN(due)) return 'never';
  const soon = lpPetNum(pet.soon_min, 60) * 60000, grace = lpPetNum(pet.grace_min, 30) * 60000;
  if (now < due - soon) return 'ok';
  if (now < due) return 'soon';
  if (now < due + grace) return 'due';
  return 'late';
}
function lpPetDur(lang, ms, dayK) {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 1) return lpPetT(lang, 'now');
  if (m < 60) return m + ' ' + lpPetT(lang, 'min');
  const h = Math.floor(m / 60), r = m % 60;
  if (h < 24) return h + ' ' + lpPetT(lang, 'hour') + (r ? ' ' + r + ' ' + lpPetT(lang, 'min') : '');
  const d = Math.floor(h / 24);
  return d + ' ' + lpPetT(lang, dayK || 'day') + (h % 24 ? ' ' + (h % 24) + ' ' + lpPetT(lang, 'hour') : '');
}
function lpPetClock(lang, ts, now) {
  const d = new Date(ts), p = (n) => (n < 10 ? '0' : '') + n, hm = p(d.getHours()) + ':' + p(d.getMinutes());
  const n = new Date(now), tm = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  return d.getDate() === tm.getDate() && d.getMonth() === tm.getMonth() ? lpPetT(lang, 'tomorrow', { t: hm }) : hm;
}
// kartın iki satırı: büyük yazı kalan süre ya da durum, altında hayvanın adı (öğede label: '*' Mama / Yem Saati, başka yazı olduğu gibi)
function lpPetLines(lang, pet, rec, now, just, label) {
  if (!pet) return ['?', lpPetT(lang, 'missing')];
  rec = rec || {}; const st = lpPetStatus(pet, rec, now), due = Date.parse(rec.due || ''), fd = lpPetFood(pet), lb = String(label || '').trim();
  if (just) return [lpPetT(lang, 'fed'), lpPetT(lang, 'undo')];
  return [st === 'never' ? lpPetT(lang, 'nv') : st === 'due' ? lpPetT(lang, 'z_' + fd) : st === 'late' ? lpPetT(lang, 'lateBy', { t: lpPetDur(lang, Math.max(60000, now - due), 'days') }) : lpPetDur(lang, Math.max(60000, due - now), 'days'),
    lb === '*' ? lpPetT(lang, 'n_' + fd) : lb || pet.name || ''];
}
// yay: sıradaki öğüne kalan sürenin payı
function lpPetPart(pet, rec, now, just) {
  const last = Date.parse((rec && rec.last) || ''), due = Date.parse((rec && rec.due) || '');
  return !pet || isNaN(last) || isNaN(due) ? 0 : just ? 1 : due <= now ? 0 : Math.max(0, Math.min(1, (due - now) / Math.max(1, due - last)));
}
const lpPetSoft = (rgb) => 'rgb(' + rgb.split(',').map((x) => Math.round(+x * 0.78 + 52)).join(',') + ')';
// ayar panelindeki örnek kartların hayvanları: { id: [hayvan, besleme] }
const LP_PET_DEMO = {};
function lpPetPaint(el, lang, now) {
  const D = STORE.data || {}, id = el.getAttribute('data-pet'), dm = LP_PET_DEMO[id], pet = dm ? dm[0] : (D.pets || {})[id], rec = dm ? dm[1] : (D.feed || {})[id];
  const just = !!(el._fedAt && now - el._fedAt < 10000);
  const st = pet ? (just ? 'ok' : lpPetStatus(pet, rec, now)) : 'never';
  const key = st + '|' + (just ? 1 : 0) + '|' + lang + '|' + JSON.stringify([pet, rec]) + '|' + Math.floor(now / 30000);
  if (el._pk === key) return;
  el._pk = key;
  if (!el._pw) {   // iskelet bir kez kurulur: yay yumuşak kayar, süren hareket yarıda kesilmez
    el.innerHTML = '<i class="pbg"></i><div class="cvar"><svg width="92" height="92" aria-hidden="true"><path d="' + LP_CVA[0] + '"/><path class="v" d="' + LP_CVA[0] + '"/></svg></div><div class="pi"></div>' +
      '<svg class="pkp" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C4 15 1 11 1 7A6 6 0 0 1 12 4A6 6 0 0 1 23 7C23 11 20 15 12 21Z"/></svg><div class="pt"><b></b><span></span></div>';
    el._pw = { v: el.querySelector('.v'), i: el.querySelector('.pi'), b: el.querySelector('.pt b'), s: el.querySelector('.pt span') };
  }
  const W = el._pw, L = lpPetLines(lang, pet, rec, now, just, el.getAttribute('data-plb')), v = lpPetPart(pet, rec, now, just), soft = lpPetSoft(LP_PET_RGB[st]), ic = lpPetIc(pet);
  ['never', 'ok', 'soon', 'due', 'late'].forEach((x) => el.classList.toggle('st-' + x, x === st)); el.classList.toggle('just', just);
  el.style.setProperty('--clc', 'rgb(' + LP_PET_RGB[st] + ')'); el.style.setProperty('--cva', soft); el.style.setProperty('--pic', st === 'due' || st === 'late' ? soft : LP_PET_CLR[lpPetKind(pet)]);
  if (W.ic !== ic) { W.i.innerHTML = ic; W.ic = ic; }
  if (W.b.textContent !== L[0]) W.b.textContent = L[0]; if (W.s.textContent !== L[1]) W.s.textContent = L[1];
  W.v.style.strokeDasharray = LP_CVA[1]; W.v.style.strokeDashoffset = (LP_CVA[1] * (1 - v)).toFixed(1); W.v.style.opacity = v ? 1 : 0;
}
// minik hareketler: hayvan çoğu zaman durur, arada bir kısacık kıpırdar; panoda aynı anda yalnız biri. Geciken kart zaten yanıp söndüğü için oynamaz.
// Arkadaki pencerede, zayıf ekranda ve "hareketi azalt" açıkken çalışmaz.
const lpMvOff = () => !!lpLvScreen() || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function lpMvOnce(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }
function lpMvStart(card, wait) {
  if (card._mvT) return;
  card._mvT = setTimeout(() => {
    card._mvT = 0; if (!card.isConnected) return;
    const all = (card._pets || []).concat(card._cvs || []).filter((e) => e.isConnected && e.querySelector('.pti')); if (!all.length) return;   // hayvan yok: sayaç durur (_tick yeniden bakar)
    let n = 0;
    if (!document.hidden && !lpMvOff()) {
      const L = all.filter((e) => { if (/\b(?:st-late|cvbl|just)\b/.test(e.className)) return false; const b = e.getBoundingClientRect(); return b.height > 0 && b.bottom > 0 && b.top < window.innerHeight; });
      n = L.length; let q = (card._mvQ || []).filter((e) => L.indexOf(e) >= 0); if (!q.length) q = L.slice().sort(() => Math.random() - 0.5);
      if (q.length) lpMvOnce(q.shift(), 'mv', 1650); card._mvQ = q;
    }
    lpMvStart(card, Math.max(2600, 9000 / Math.max(1, n)));
  }, wait || 3000);
}
function lpPetHistory(h, lang, id) {
  const D = STORE.data || {}, pet = (D.pets || {})[id] || {}, rec = (D.feed || {})[id] || {}, log = (rec.log || []).slice(0, 15), now = Date.now();
  const fmt = (ts) => { const d = new Date(ts), p = (n) => (n < 10 ? '0' : '') + n; return p(d.getDate()) + '.' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const when = (ts) => { const T = Date.parse(ts || ''); if (isNaN(T)) return ''; const d = new Date(T), n = new Date(now), k = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); return k === 0 || k === 1 ? lpPetClock(lang, T, now) : fmt(T); };
  const top = [['lastL', rec.last], ['nextL', rec.last ? rec.due : '']].map((x) => { const w = when(x[1]); return w ? '<div class="phr pht"><span>' + esc(lpPetT(lang, x[0])) + '</span><b>' + esc(w) + '</b></div>' : ''; }).join('');
  const html = '<div class="phist">' + top + (log.length ? log.map((x) => '<div class="phr"><b>' + esc(fmt(x.t)) + '</b><span>' + esc(lpPetDur(lang, Date.now() - Date.parse(x.t))) + '</span><i>' + esc(x.by || '') + '</i></div>').join('')
    : '<div class="phr"><span>' + esc(lpPetT(lang, 'none')) + '</span></div>') + '</div>';
  LemurCardPopup._openHtml(h, (pet.name || '') + ' · ' + lpPetT(lang, 'hist'), html, lang);
}
