// Canlı simgeler (v0.38): setteki simgenin parçaları cihaz çalışırken hareket eder. Çizim aynı kalır; kapalıyken görünüm
// bugünküyle birebir aynıdır. Hareketli her parça kendi <svg> katmanıdır: yalnız katmanın transform / opacity'si değişir, simge
// her karede yeniden çizilmez (eski tabletler). Ayar: live_icons = yok (sade) | 'icons' | 'scenes' (büyük karoda sahne) | 'all' (her karoda sahne); bölüm ve öğe
// kendi seçimini taşıyabilir (live: 'off' | 'icons' | 'all', lpLvOf). Sahneler: scenes.js.
function lpLiveMode() { const v = lpSettings().live_icons; return v === 'icons' || v === 'scenes' || v === 'all' ? v : ''; }
// Bu ekranın kendi sınırı (tarayıcıda saklanır, ortak ayarı değiştirmez): 'off' sade, 'icons' en çok canlı simge, '' ortak ayar.
// Seçilmemişse pano ölçer: sahneler çizilirken görüntü üst üste üç kez çok yavaşsa bu ekran canlı simgeye iner ('auto:icons').
const LP_LVS = { v: undefined };
function lpLvScreenRaw() { if (LP_LVS.v === undefined) { try { LP_LVS.v = localStorage.getItem('lhd-live') || ''; } catch (e) { LP_LVS.v = ''; } } return LP_LVS.v; }
function lpLvScreen() { const v = lpLvScreenRaw().replace('auto:', ''); return v === 'off' || v === 'icons' ? v : ''; }
function lpLvScreenSet(v) { LP_LVS.v = v || ''; try { if (v) localStorage.setItem('lhd-live', v); else localStorage.removeItem('lhd-live'); } catch (e) {} }
// ölçüm: 2 saniyelik kare sayısı; pencere görünürken, üç ölçümün üçü de saniyede 20 karenin altındaysa yavaş sayılır.
// Saniyede 3 karenin altı yavaşlık değil: tarayıcı arkada kalan pencereyi kısmıştır; o ölçüm sayılmaz, sonra yeniden bakılır
function lpLvProbe(done) {
  if (LP_LVS.p || lpLvScreenRaw() || typeof requestAnimationFrame !== 'function') return; LP_LVS.p = 1; let bad = 0, k = 0;
  const go = () => {
    if (document.hidden) { setTimeout(go, 15000); return; }
    let n = 0; const t0 = performance.now(), f = () => { n++; const dt = performance.now() - t0; if (dt < 2000) requestAnimationFrame(f); else { const hz = n / dt * 1000; if (document.hidden || hz < 3) { setTimeout(go, 60000); return; } k++; if (hz < 20) bad++; if (bad < k) return; if (k < 3) setTimeout(go, 12000); else { lpLvScreenSet('auto:icons'); done(); } } };
    requestAnimationFrame(f);
  };
  setTimeout(go, 8000);
}
// Cihaz simgeleri: "parça=hareket,ayar;…". Parça: simgedeki sıra (0'dan), "0-2" aralık, "*" hepsi.
//   S x,y,sn döner · H x yandan görünen pervane · U yükselir (buhar, ısı) · D aşağı akar · F damlar · L alev · Q ışır · P yanıp söner
//   W dalga · R yayılır (ses, sinyal) · T px sağa sola · V x,y nabız · G x,y sallanır · Y dipten salınır · C şimşek · M gezer · N hoplar
// "+ad,x,y": çalışırken eklenen parça (LP_LV_X); durunca görünmez.
const LP_LV_T = {
  'mdi:fan': '0=S,24,24', 'mdi:ceiling-fan': '1=H,24;3=D', 'mdi:ceiling-fan-light': '1=H,24', 'lhd:ceiling-fan-blades-4': '1=H,24', 'lhd:fan-ceiling-small': '1=H,24;3=D',
  'lhd:fan-bladeless': '2=U', 'lhd:fan-desk': '1=S,24,19', 'lhd:fan-floor-circulator': '2=S,24,21', 'lhd:fan-pedestal': '1=S,24,16.5', 'lhd:fan-tower': '4=U', 'lhd:fan-wall': '3=S,28,24',
  'lhd:bathroom-fan': '2=S,24,24', 'lhd:hrv-unit': '2=T,1.6;3=T,-1.6', 'lhd:heat-pump-outdoor': '2=S,18.5,23;3=U', 'lhd:ac-outdoor-unit': '2=S,18.5,23', 'mdi:hvac': '1=S,24,24', 'mdi:heat-pump': '2=S,18,27.5;4=U',
  'mdi:washing-machine': '6=W;+drum,24,28.5', 'lhd:washer-front': '5=W;+drum,24,28', 'lhd:washer-running': '5=S,24,28,2.4', 'lhd:washer-top': '5=W', 'lhd:washer-dryer': '5=W;3=L;+drum,24,28',
  'lhd:dryer-running': '5=U;6=S,24,28,2.4', 'mdi:tumble-dryer': '5=U;+drum,24,28', 'mdi:dishwasher': '4=N;5-7=P', 'lhd:dishwasher-running': '4=U',
  'mdi:robot-vacuum': '*=M', 'mdi:robot-vacuum-variant': '*=M', 'lhd:robot-vacuum-round': '*=M', 'lhd:robot-vacuum-square': '*=M', 'mdi:robot-mower': '*=M', 'lhd:robot-vacuum-cleaning': '0-2=T,2.5',
  'lhd:robot-vacuum-mop': '0-2=T,2.5;3=W;4=F', 'lhd:robot-vacuum-returning': '0-2=T,-1.5;4=P', 'lhd:robot-vacuum-charging': '3-4=P',
  'mdi:air-conditioner': '3=D', 'lhd:ac-split': '3=P', 'lhd:ac-split-cool': '3=D', 'lhd:ac-split-heat': '3=D', 'lhd:ac-floor': '2=D', 'lhd:ac-cassette': '1=Q', 'lhd:ac-swing': '2=T,2.5;3=Q',
  'mdi:radiator': '0=Q', 'lhd:radiator-smart-valve': '0=Q', 'lhd:electric-heater': '2=S,20,26.5;6=U', 'lhd:infrared-heater': '1=Q;2=D', 'lhd:oil-heater': '0=Q', 'lhd:heater-convector': '0=U', 'lhd:floor-heating': '0=U;2=Q',
  'mdi:heat-wave': '0=U', 'lhd:towel-radiator-on': '2=U', 'lhd:combi-boiler': '2=P', 'lhd:combi-boiler-flame': '5=L', 'mdi:water-boiler': '3=L', 'mdi:fire': '0=L;1=L', 'mdi:fireplace': '2=L', 'lhd:fireplace-wood': '2=L',
  'lhd:fireplace-electric': '1=Q;2=L', 'lhd:stove-wood': '2=Q;3=L', 'mdi:gas-burner': '0=L', 'lhd:cooktop-gas': '2=L', 'lhd:cooktop-induction': '2-3=Q', 'mdi:stove': '6-7=Q', 'lhd:oven': '5-6=Q', 'lhd:oven-steam': '5=U', 'mdi:microwave': '1=Q',
  'lhd:air-fryer': '1=Q;4=P', 'mdi:coffee-maker': '2-3=F', 'mdi:coffee': '2=U', 'lhd:coffee-machine-espresso': '3=F', 'lhd:coffee-bean-to-cup': '5=F', 'lhd:coffee-capsule': '2=F', 'lhd:coffee-filter': '3=W', 'lhd:turkish-coffee': '2=U',
  'mdi:kettle-steam': '4=U', 'lhd:tea-machine': '0-1=G,24,21', 'lhd:range-hood': '4=U', 'lhd:rice-cooker': '0=U', 'mdi:pot-steam': '2=U',
  'mdi:air-purifier': '3=U', 'lhd:air-purifier-round': '0=U', 'lhd:purifier-tower': '2=U', 'mdi:air-humidifier': '3=U', 'lhd:humidifier-ultrasonic': '2=V,24,20', 'lhd:dehumidifier': '3=F', 'lhd:aroma-diffuser': '2=U',
  'mdi:television': '1=Q', 'mdi:television-play': '1=Q;3=V,25,22', 'lhd:tv-playing': '1=Q;3=V,25,22', 'lhd:tv-wall': '2=Q', 'lhd:tv-stand': '1=Q', 'lhd:tv-unit': '1=Q', 'lhd:tv-with-soundbar': '1=Q;3=P', 'lhd:tv-on-blue': '1=Q', 'lhd:projector-ceiling': '4-5=Q', 'lhd:projector-on-screen': '2=Q', 'mdi:projector': '5=P',
  'mdi:speaker': '2-3=V,24,29', 'mdi:speaker-wireless': '1=V,24,32.8;3=R', 'lhd:speaker-playing': '1=V,16,30.3;3=R', 'lhd:smart-speaker': '1=Q', 'lhd:smart-speaker-mini': '0=Q;2=Q', 'lhd:speaker-floor': '2=V,24,26.5', 'lhd:subwoofer': '1-3=V,24,24', 'mdi:soundbar': '3=R',
  'mdi:music': '*=N', 'lhd:music-streaming': '2=N;3=R', 'mdi:record-player': '+disc,20,24', 'lhd:turntable-modern': '+disc,20,25', 'lhd:cassette': '+reel,17,20;+reel,31,20',
  'mdi:printer-3d': '1-2=T,4', 'lhd:printer-3d-printing': '2-3=T,5;7=Q', 'lhd:printer-3d-enclosed': '3-4=T,5', 'lhd:cam-recording': '2=P', 'mdi:cctv': '1=P', 'mdi:record-rec': '1=V,24,24', 'lhd:cam-ptz': '3=T,2;4=R',
  'mdi:motion-sensor': '2=R', 'lhd:presence-mmwave': '2=R', 'lhd:motion-wall': '3=R', 'lhd:motion-ceiling': '3=R', 'lhd:beam-sensor': '1=Q',
  'lhd:aquarium': '1=W;3=Y,24,37;4=T,-4', 'lhd:aquarium-filter': '1=W;4=U;5=T,3', 'lhd:aquarium-pump': '1=W;3=Y,24,37;6=U', 'lhd:aquarium-co2': '1=W;3=Y,24,37;5=U', 'lhd:aquarium-wavemaker': '1=W;3=R', 'mdi:fishbowl': '2=W;3=T,-3',
  'lhd:water-pump': '6=F', 'lhd:pool-pump': '1=V,15,26', 'lhd:fountain': '1=Q;2=W', 'lhd:pet-fountain': '1=Q;2=F;3=W', 'lhd:pond-pump': '2=Q;3=F', 'mdi:sprinkler-variant': '2=R;3=F', 'lhd:sprinkler-rotating': '2=Q;3=F', 'lhd:sprinkler-pop-up': '0-1=Q', 'lhd:drip-irrigation': '2=F',
  'mdi:valve-open': '3=R', 'mdi:faucet': '2=F;3=F', 'mdi:shower': '2=D', 'mdi:shower-head': '2=D', 'lhd:shower-rain': '2=D', 'lhd:bathtub-filling': '1=Q;3=W', 'lhd:pc-case-rgb-fans': '2=V,15,23.5;3=V,24,23.5;4=V,33,23.5', 'lhd:pc-gaming-rgb': '1=Q;4=Q;5=Q', 'mdi:desktop-tower-monitor': '1=Q;5=P',
  'mdi:nas': '3-4=P', 'mdi:server': '1=P', 'lhd:nas-2bay': '2=P', 'mdi:router-wireless': '2=R;4-6=P', 'lhd:mesh-wifi': '2=R', 'mdi:battery-charging': '1=C', 'lhd:ev-charging': '2-3=C', 'mdi:ev-station': '3=C', 'lhd:plug-energy': '4=Q',
  'mdi:bell-ring': '0-1=G,24,6;2=R', 'mdi:alarm-light': '3=R', 'lhd:siren': '1=V,24,24;2=R', 'lhd:pet-feeder': '2=F', 'mdi:fridge': '3=S,29.5,31,14', 'lhd:solar-producing': '3=Q', 'lhd:treadmill': '2=Q', 'mdi:party-popper': '2-4=R', 'lhd:energy-flow': '5=F;6=R;4=C'
};
// çalışırken eklenen parçalar (0,0 merkezli çizim)
const LP_LV_X = {
  drum: ['S', 1.7, '<path d="M-5 -1.5a5.2 5.2 0 0 1 6.5 -3.5M5 1.5a5.2 5.2 0 0 1 -6.5 3.5" stroke="#E6FBFF" stroke-width="2"/>'],
  disc: ['S', 2.2, '<path d="M-4.8 -1.2a5 5 0 0 1 4 -3.7M4.8 1.2a5 5 0 0 1 -4 3.7" stroke="#FFFFFF" stroke-width="1.4" stroke-opacity="0.8"/>'],
  reel: ['S', 2.6, '<path d="M0 -2.3V2.3M-2 -1.150L2 1.150M2 -1.150L-2 1.150" stroke="#E6ECF5" stroke-width="1"/>']
};
// boştayken de "açık" görünen makineler: prizi ölçülüyorsa bu güçten azı çalışmıyor sayılır (W)
const LP_LV_MACH = /washer|washing|dryer|dishwasher|oven|stove|cooktop|microwave|fryer|coffee|kettle|cooker|tea-|3d|treadmill|heater|boiler|towel|pump/;
const LP_LV_HEAD = '<svg class="dz" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">';
const LP_LV_AMB = /#(?:FFD24A|FFB13D|FFF1A8)/i, LP_LV_RGB = /rgb|rainbow|gradient|color|segment|pixel|fairy|christmas|party/;
// ışık ailesinden simge mi (priz ya da anahtarla yanan lamba da öyle davranır)
const LP_LV_LIGHT = /light|lamp|lantern|bulb|strip|led|spot(?!ify)|pendant|chandelier|ceiling|sconce|cove|candle|neon|halo|backlight|glow|panels|projector-ambient|downlight|recessed|wall-lines|studio-|niche|tree-|flood|bollard/;
let LP_LV_N = 0;
// SVG → { defs, parts: [öğe metni] }; beklenmeyen biçimde null (o zaman simge olduğu gibi kalır)
function lpLvParts(svg) {
  const m = /^\s*<svg[^>]*viewBox="0 0 48 48"[^>]*>([\s\S]*)<\/svg>\s*$/.exec(svg || ''); if (!m) return null;
  let defs = '';
  const body = m[1].replace(/<defs>[\s\S]*?<\/defs>/g, (x) => { defs += x; return ''; }), parts = body.match(/<g[\s>][\s\S]*?<\/g>|<(?:path|circle)[^>]*\/>/g) || [];
  return parts.length && parts.join('').length === body.replace(/>\s+</g, '><').trim().length ? { defs: defs, parts: parts } : null;
}
// "M…M…" yolunu en çok n parçaya böler (ışınlar, buhar çizgileri sırayla oynasın)
function lpLvSplit(p, n) {
  const m = /^(<path[^>]*? d=")([^"]+)("[^>]*\/>)$/.exec(p); if (!m || m[2].indexOf('m') >= 0) return [p];
  const s = m[2].match(/M[^M]+/g) || []; if (s.length < 2) return [p];
  const k = Math.min(n, s.length), out = []; for (let i = 0; i < k; i++) out.push(m[1] + s.filter((x, j) => j % k === i).join('') + m[3]);
  return out;
}
const lpLvLayer = (cls, inner, style) => LP_LV_HEAD.replace('class="dz"', 'class="dz lv ' + cls + '"' + (style ? ' style="' + style + '"' : '')) + inner + '</svg>';
const lpLvO = (x, y) => 'transform-origin:' + (x / 0.48).toFixed(1) + '% ' + (y / 0.48).toFixed(1) + '%;';
const lpLvD = (s) => { const v = '-' + s.toFixed(2) + 's;'; return '-webkit-animation-delay:' + v + 'animation-delay:' + v; };
// yolun kabaca ortası ve altı (alev ve nabız için; çizimdeki mutlak sayılardan)
function lpLvBox(p) {
  const c = / cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/.exec(p); if (c) return [+c[1], +c[2], +c[2] + +c[3]];
  const d = (/ d="([^"]+)"/.exec(p) || [])[1] || '', m = d.match(/M\s*-?[\d.]+[\s,]+-?[\d.]+/g) || []; let x = 0, y = 0;
  m.forEach((q) => { const n = q.slice(1).trim().split(/[\s,]+/); x += +n[0]; y = Math.max(y, +n[1]); });
  return m.length ? [x / m.length, y, y] : [24, 24, 40];
}
const LP_LV_DUR = { S: 1.5 };
function lpLvMove(code, a, parts, n0) {
  const t = parts.join('');
  if (code === 'S') return lpLvLayer('lv-S', t, lpLvO(+a[0], +a[1]) + (a[2] ? '--lvs:' + a[2] + 's;' : ''));
  if (code === 'H') return lpLvLayer('lv-H', t, lpLvO(+a[0], 24));
  if (code === 'T') return lpLvLayer('lv-T' + (+a[0] < 0 ? 'n' : ''), t, '--lvt:' + (Math.abs(+a[0]) / 0.48).toFixed(1) + '%;');
  if (code === 'V' || code === 'G' || code === 'Y') return lpLvLayer('lv-' + code, t, lpLvO(+a[0], +a[1]) + (n0 ? lpLvD(n0 * 0.25) : ''));
  if (code === 'L') return parts.map((p, i) => lpLvLayer('lv-L', p, lpLvO(lpLvBox(p)[0], Math.max(lpLvBox(p)[1], 30)) + lpLvD((n0 + i) * 0.37))).join('');
  if (code === 'U' || code === 'D' || code === 'F' || code === 'R') {
    let s = []; parts.forEach((p) => { s = s.concat(lpLvSplit(p, 3)); });
    return s.map((p, i) => lpLvLayer('lv-' + code, p, lpLvD((code === 'R' ? 0.9 - i * 0.25 : i * 0.62 + n0 * 0.3) + 0.01))).join('');
  }
  return lpLvLayer('lv-' + code, t, n0 ? lpLvD(n0 * 0.4) : '');   // Q, P, W, C, M, N
}
// cihaz simgesi: tablodaki parçalar katmana ayrılır, ötekiler sırası bozulmadan aynı kalır
function lpLvDevice(k, P) {
  const mv = {}, ext = [];
  LP_LV_T[k].split(';').forEach((r, gi) => {
    if (r[0] === '+') { ext.push(r.slice(1).split(',')); return; }
    const q = r.split('='), a = q[1].split(','), rg = q[0] === '*' ? [0, P.parts.length - 1] : q[0].split('-').map(Number);
    for (let i = rg[0]; i <= (rg.length > 1 ? rg[1] : rg[0]); i++) mv[i] = { g: gi, c: a[0], a: a.slice(1) };
  });
  let h = '', st = '', i = 0;
  const flush = () => { if (st) { h += lpLvLayer('lv-0', st); st = ''; } };
  while (i < P.parts.length) {
    const m = mv[i]; if (!m) { st += P.parts[i++]; continue; }
    const run = []; while (i < P.parts.length && mv[i] && mv[i].g === m.g) run.push(P.parts[i++]);
    flush(); h += lpLvMove(m.c, m.a, run, m.g);
  }
  flush();
  ext.forEach((e) => { const x = LP_LV_X[e[0]]; h += lpLvLayer('lv-S lv-x', '<g transform="translate(' + e[1] + ' ' + e[2] + ')">' + x[2] + '</g>', lpLvO(+e[1], +e[2]) + '--lvs:' + x[1] + 's;'); });
  return h;
}
// ışık simgesi: ışınlar ve hâle ayrı katman; sarı ailedeki renkler karonun --lv1/2/3 değişkenlerinden (renkli yanan lamba)
function lpLvLightIcon(k, P) {
  const grad = {}; P.defs.replace(/<linearGradient id="([^"]+)"[\s\S]*?<\/linearGradient>/g, (x, id) => { grad[id] = x; return x; });
  const at = (p, n) => { const m = new RegExp(' ' + n + '="([^"]+)"').exec(p); if (!m || m[1] === 'none') return ''; const u = /^url\(#([^)]+)\)$/.exec(m[1]); return u ? grad[u[1]] || '' : m[1]; };
  const amber = LP_LV_AMB.test(P.parts.join('') + P.defs), rainbow = LP_LV_RGB.test(k);
  let h = '', st = '', any = false;
  const flush = () => { if (st) { h += lpLvLayer('lv-0', st); st = ''; } };
  P.parts.forEach((p) => {
    const f = at(p, 'fill'), s = at(p, 'stroke'), op = +((/ fill-opacity="([\d.]+)"/.exec(p) || [])[1] || 1);
    const lit = (c) => (amber ? LP_LV_AMB.test(c) : /#(?:9FE6FF|A57BFF|7FE7FF|D6C2FF|FF7AB0|8C8CFF|C9F6FF)/i.test(c));
    if (!f && s && /#FFF1A8/i.test(s)) { flush(); h += lpLvLayer('lv-ray', p); any = true; }           // ışınlar
    else if (f && !s && op < 0.7 && lit(f)) { flush(); h += lpLvLayer('lv-glow', p); any = true; }       // hâle, huzme
    else st += p;
  });
  flush();
  if (!any && !amber) return null;
  // renk: yalnız sarı aile (ve tek renkli hâleler) karonun rengini alır; gökkuşağı simgeler kendi renginde kalır
  const u = '-l' + (++LP_LV_N); let defs = P.defs;
  h = h.replace(/url\(#([^)]+)\)/g, 'url(#$1' + u + ')'); defs = defs.replace(/ id="([^"]+)"/g, ' id="$1' + u + '"');
  if (!rainbow) {
    const V = amber ? { FFD24A: '--lv1', FFB13D: '--lv2', FFF1A8: '--lv3' } : { '9FE6FF': '--lv3', A57BFF: '--lv2' };
    const re = new RegExp('(stop-color|fill|stroke)="#(' + Object.keys(V).join('|') + ')"', 'gi');
    const rep = (x) => x.replace(re, (m, a, c) => 'style="' + a + ':var(' + V[c.toUpperCase()] + ',#' + c + ')"');
    // bir öğede hem fill hem stroke değişirse iki style özniteliği olur (ikincisi sayılmaz): birleştirilir
    const one = (x) => x.replace(/<[a-zA-Z][^>]*>/g, (tag) => { const r = []; const y = tag.replace(/ style="((?:stop-color|fill|stroke):var[^"]*)"/g, (m, v) => { r.push(v); return ''; }); return r.length ? y.replace(/(\/?>)$/, ' style="' + r.join(';') + '"$1') : tag; });
    h = one(rep(h)); defs = one(rep(defs));
  }
  return { html: h, defs: defs };
}
const lpLvIsLight = (k, dom) => dom === 'light' || (LP_LV_LIGHT.test(k) && !LP_LV_T[k]);
// simgenin canlı hali (HTML) ya da '' (canlandırılacak parçası yok: bugünkü çizim)
function lpLiveIcon(k, svg, dom) {
  if (!k || /-off(?:-|$)/.test(k)) return '';
  const P = lpLvParts(svg); if (!P) return '';
  let r = null;
  if (LP_LV_T[k] && dom !== 'light') r = { html: lpLvDevice(k, P), defs: P.defs };
  else if (lpLvIsLight(k, dom)) r = lpLvLightIcon(k, P);
  else if (LP_LV_T[k]) r = { html: lpLvDevice(k, P), defs: P.defs };
  return r ? r.html.replace(/^(<svg[^>]*>)/, (m) => m + r.defs) : '';
}
// açık ama çalışmıyor: hedefe ulaşmış klima, duraklatılmış oynatıcı, prizi açık boştaki makine, duraklamış süpürge
function lpLiveIdle(st) {
  const d = st.entity_id.split('.')[0], s = st.state;
  if (s === 'unavailable' || s === 'unknown') return false;
  if (lpCyIs(st)) return s === 'done';
  if (d === 'media_player') return s !== 'off' && s !== 'standby';
  if (d === 'vacuum' || d === 'lawn_mower') return s === 'paused' || s === 'error' || s === 'idle';
  return (d === 'climate' || d === 'water_heater') ? s !== 'off' : s === 'on' || s === 'open' || s === 'active';
}
// açık sayılan karo (çerçeve): ışık ve prizde durum yeter; bu alanlarda çalışıyor ya da hazır
const LP_LV_OWN = ['media_player', 'climate', 'vacuum'];
function lpLvOn(st) { return LP_LV_OWN.indexOf(st.entity_id.split('.')[0]) >= 0 && (lpLiveRun(st, '', null) || lpLiveIdle(st)); }
// cihaz şu an gerçekten çalışıyor mu. w: ölçülen güç (yoksa null)
function lpLiveRun(st, k, w) {
  if (!st) return false;
  const d = st.entity_id.split('.')[0], s = st.state, a = st.attributes || {};
  if (s === 'unavailable' || s === 'unknown') return false;
  if (lpCyIs(st)) return s === 'running';
  if (d === 'cover' || d === 'valve') return s === 'opening' || s === 'closing' || (d === 'valve' && s === 'open');
  if (d === 'climate') return a.hvac_action ? a.hvac_action !== 'idle' && a.hvac_action !== 'off' : s !== 'off';
  if (d === 'vacuum') return s === 'cleaning' || s === 'returning';
  if (d === 'lawn_mower') return s === 'mowing' || s === 'returning';
  if (d === 'media_player') return /^mdi:tel|tv|projector/.test(k || '') ? ['off', 'standby', 'idle'].indexOf(s) < 0 : s === 'playing';
  if (d === 'timer') return s === 'active';
  if (d === 'water_heater') return s !== 'off';
  if (d === 'light' || d === 'fan' || d === 'humidifier' || d === 'siren' || d === 'binary_sensor') return s === 'on';
  if (d === 'switch' || d === 'input_boolean') return s === 'on' && (typeof w !== 'number' || w >= (LP_LV_MACH.test(k || '') ? 8 : 0.8));
  return false;
}
// ışığın rengi: renk kipindeyse [koyu, açık, soluk] (#hex); beyazda null (simgenin kendi sarısı)
function lpLiveRgb(st) {
  const a = (st && st.attributes) || {}, m = a.color_mode, c = a.rgb_color;
  if (!Array.isArray(c) || c.length < 3 || m === 'color_temp' || m === 'white' || m === 'brightness' || m === 'onoff') return null;
  const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]); if (mx < 12 || (mx - mn) / mx < 0.12) return null;
  const v = c.map((x) => x * 255 / mx), mix = (q) => 'rgb(' + v.map((x) => Math.round(x + (255 - x) * q)).join(',') + ')';
  return [mix(0), mix(0.22), mix(0.62)];
}
// karoya durum yazılır: lvr (çalışıyor), renk, parlaklık, pervane hızı
function lpLivePaint(el, st, k, w) {
  const run = lpLiveRun(st, k, w), a = (st && st.attributes) || {}, S = el.style;
  if (el.classList.contains('lvr') !== run) el.classList.toggle('lvr', run);
  const c = run ? lpLiveRgb(st) : null;
  ['--lv2', '--lv1', '--lv3'].forEach((n, i) => { if (c) S.setProperty(n, c[i]); else S.removeProperty(n); });
  const b = run && typeof a.brightness === 'number' ? Math.max(0.05, a.brightness / 255) : 1;
  S.setProperty('--lvb', (0.5 + 0.5 * b).toFixed(2)); S.setProperty('--lvb2', (0.3 + 0.32 * b).toFixed(2));
  if (st && st.entity_id.indexOf('fan.') === 0 && typeof a.percentage === 'number' && a.percentage > 0) S.setProperty('--lvs', (2.6 - 2 * Math.min(100, a.percentage) / 100).toFixed(2) + 's'); else S.removeProperty('--lvs');
}
