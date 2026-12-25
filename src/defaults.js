// Ayar yokken evden varsayılan düzen üretir: ilk kurulumda tek satırla dolu bir pano gelsin diye.
// Kurallar:
// - İlk sekme "Ev": bütün evin özeti, odalardan sırayla (en fazla 20 ışık, 6 senaryo, 6 iklim cihazı, süpürgeler, 2 medya).
// - İklim cihazına aynı alandaki sıcaklık/nem sensörü eşlenir (cihazın kendi sensörü değilse); kart konforu ondan hesaplar.
// - Her alan bir sekme (kat sırasına göre, sonra HA'daki alan sırası). Klima/medya yoksa ve 3'ten az ışık varsa küçük oda sayılır,
//   ayrı sekme açılmaz (koridor, banyo gibi yerler üst şeridi kalabalıklaştırmasın).
// - Küçük odaların ve alana atanmamış cihazların hepsi sondaki "Diğer" sekmesinde (en az bir oda sekmesi açıldıysa).
// - Hiçbir cihaz kaybolmaz: oda ve "Diğer" sekmelerinde adet sınırı yok (bölüm sığmazsa kutusunda kayar); "Ev" özettir ama
//   oda sekmesi hiç açılmadıysa (alanı olmayan ev) evin bütün cihazlarını gösterir; başka sekmeye girmeyen her şey "Diğer"de.
// - Küçük ışık grubunun üyeleri ayrıca gösterilmez; odanın tamamını kapsayan büyük grupta üyeler de görünür.
// - Şerit/lamba segmentleri, ışığı olan cihazın güç anahtarı ve tarayıcı eklentisi (browser_mod) varlıkları alınmaz.
// - Parametre isteyen betikler senaryo düğmesi olmaz.
// - Lemur Light Effect Card kuruluysa efekt ekranı üst şeritteki "Efektler" düğmesinden açılır (kart çizer, burada bir şey eklenmez).
// - Tek odalı ev (bütün cihazlar o odada): oda sekmesi Ev'in aynısı olacağından açılmaz, Ev evin tamamını gösterir.
// - En fazla 6 oda sekmesi; fazlası ve küçük odalar "Diğer"de (sekme sayısı 8'i geçmesin, oda kaybolmasın).
// - Anahtarlardan (switch) sadece priz ve aydınlatma gibi görünenler alınır; ayar anahtarları ve gizli varlıklar alınmaz.
// Eski Safari için ?. ve ?? yok.
const LP_SCENE_COLORS = ['#5B8DEF', '#8E7CFF', '#F5A623', '#4CD964', '#FF6B6B', '#2EC4B6', '#FFB86B', '#E879F9'];
const LP_AREA_ICONS = [
  [/salon|oturma|living|lounge/i, 'mdi:sofa-outline'],
  [/yatak|bedroom|\bbed/i, 'mdi:bed-king-outline'],
  [/çocuk|cocuk|kid|child|nursery|bebek/i, 'mdi:teddy-bear'],
  [/mutfak|kitchen/i, 'mdi:silverware-fork-knife'],
  [/banyo|bath|wc|tuvalet|toilet/i, 'mdi:shower'],
  [/ofis|çalışma|calisma|office|study|lemur/i, 'mdi:desk'],
  [/yemek|dining/i, 'mdi:table-chair'],
  [/koridor|hol|antre|giriş|giris|hall|entry/i, 'mdi:door-open'],
  [/bahçe|bahce|garden|yard|teras|terrace|balkon|balcony/i, 'mdi:flower-outline'],
  [/garaj|garage/i, 'mdi:garage'],
  [/çamaşır|camasir|laundry/i, 'mdi:washing-machine'],
  [/stüdyo|studyo|studio/i, 'mdi:home-variant-outline']
];

// --- Serbest bölümler ---
// Bir bölüme her türden öğe eklenebilir; her öğe kendi türüne göre çizilir (ışık karosu, senaryo düğmesi, iklim kartı...).
// Bölümün türü (lights, scenes, climate...) sadece başlangıç başlığı ve simgesi için.
// Öğe biçimleri: "light.x" ya da { entity, name, icon, ... } (cihaz), { name, icon, color, action } (düğme), { name, icon } (boş karo).
// Değer gösteren varlıklar (sensör, zamanlayıcı, sayaç, seçim...): kendi karosu var (simge, ad, değer + birim), dokununca cihaz penceresi.
const LHD_VALUE_DOMAINS = ['sensor', 'binary_sensor', 'timer', 'counter', 'input_number', 'input_select', 'input_text', 'input_datetime', 'number', 'select', 'text',
  'date', 'time', 'datetime', 'weather', 'sun', 'person', 'device_tracker', 'zone', 'update', 'event', 'calendar', 'todo', 'image'];
function lhdKind(it) {
  if (!it) return null;
  if (typeof it === 'string') it = { entity: it };
  if (it.card && typeof it.card === 'object') return 'card';   // gömülü HA kartı
  if (typeof it.pet === 'string') return 'pet';
  if (typeof it.energy === 'string') return 'energy';       // enerji kartı (src/energy.js)
  if (typeof it.subtitle === 'string') return 'sub';           // bölüm içinde alt başlık (yalnız yazı, tam satır)       // besleme kartı (evcil hayvan)
  if (!it.entity) return Object.prototype.hasOwnProperty.call(it, 'action') ? 'scene' : 'ph';
  const d = it.entity.split('.')[0];
  if (d === 'script' || d === 'scene' || d === 'automation' || d === 'button' || d === 'input_button') return 'scene';
  if (d === 'climate') return it.look === 'tile' ? 'tile' : 'climate';   // karo istenirse sahnesiyle; dokununca kendi kartımız pencerede açılır
  if (d === 'vacuum') return it.look === 'tile' ? 'tile' : 'vacuum';
  if (d === 'camera') return 'camera';
  if (d === 'media_player') return it.look === 'tile' ? 'tile' : 'media';   // oynatıcı istenirse karo (konsol, hoparlör sahneleri)
  if (LHD_VALUE_DOMAINS.indexOf(d) >= 0) return 'value';
  return 'tile';
}
// Koşullu görünürlük: öğenin visible alanı { entity, state | states: [...] | not: [...] }. Alan yoksa ya da eksikse öğe hep görünür.
// Koşul varlığı HA'da yoksa öğe gizli kalır (koşul sağlanamaz).
function lpVisible(v, S) {
  if (!v || typeof v !== 'object' || !v.entity) return true;
  const st = S && S[v.entity], s = st ? String(st.state) : null;
  if (s === null) return false;
  const list = (x) => (Array.isArray(x) ? x : [x]).map(String);
  const want = v.states !== undefined ? list(v.states) : (v.state !== undefined ? list(v.state) : null);
  if (want && want.indexOf(s) < 0) return false;
  const not = v.not !== undefined ? list(v.not) : null;
  if (not && not.indexOf(s) >= 0) return false;
  return true;
}
// Eski kayıtları yeni biçime getirir (v: 2): senaryo öğeleri `items`ten `entities`e geçer; aynı kolon/sütunda başlıksız bölüm,
// eskiden olduğu gibi önceki bölümün kutusuna girdiği için onunla birleşir (ekranda değişen bir şey olmaz, yönetim panelinde tek bölüm görünür).
function lhdNormTab(tab) {
  if (!tab || tab.v === 2) return tab;
  const out = [];
  (tab.sections || []).forEach((s0) => {
    const s = Object.assign({}, s0);
    s.entities = (s.entities || []).concat(s.items || []);
    delete s.items;
    let prev = null;
    for (let i = out.length - 1; i >= 0; i--) if ((out[i].col || 0) === (s.col || 0) && (out[i].sub || 0) === (s.sub || 0)) { prev = out[i]; break; }
    if (prev && !s.title) {
      prev.entities = prev.entities.concat(s.entities);
      Object.keys(s).forEach((k) => { if (prev[k] === undefined && k !== 'id' && k !== 'title') prev[k] = s[k]; });
      return;
    }
    out.push(s);
  });
  return Object.assign({}, tab, { v: 2, sections: out });
}
// Bölümdeki öğe türleri (yönetim panelindeki özet için): { tile: 7, scene: 2, ... }
// Telefona özel ayarlar (v0.22) için öğenin kalıcı anahtarı: cihaz kimliği, yoksa türüne göre ad/simge.
// Öğe listede yer değiştirse de anahtar aynı kalır (sıra numarası kullanılmaz).
// v0.36: bölümde aynı anahtarlı iki öğe (adsız iki boş karo, başlıksız iki markdown kartı ...) telefonda ayrı ayarlanınca yönetim paneli
// ikisine kalıcı bir pk verir (admin.js _phSplit); anahtar o zaman eski anahtar + '#' + pk. pk'siz öğenin anahtarı eskisi gibi.
function lhdItemKey(x) {
  const k = lhdItemBase(x);
  return k && x && typeof x === 'object' && typeof x.pk === 'string' && x.pk ? k + '#' + x.pk : k;
}
function lhdItemBase(x) {
  if (typeof x === 'string') return x;
  if (!x || typeof x !== 'object') return '';
  if (x.entity) return String(x.entity);
  if (x.pet) return 'pet:' + x.pet;
  if (x.energy) return 'energy:' + x.energy;
  if (x.card && typeof x.card === 'object') return 'card:' + (x.card.type || '') + ':' + (x.card.title || x.card.entity || '');
  if (x.subtitle) return 'sub:' + x.subtitle;
  return 'n:' + (x.name || '') + '|' + (x.icon || '');
}
// Telefondaki bölüm sırası: bugünkü telefon düzeni kolon kolon (kolon, alt sütun, listedeki yer) dizer.
// ord verilirse (settings.phone.order[sekme]) o sıra; listede olmayan bölümler varsayılan yerlerine göre sona.
function lhdPhoneOrder(T, ord) {
  const secs = (T && T.sections) || [];
  const cols = (T && T.columns && T.columns.length) ? T.columns.length : 3, sp = (T && T.splits) || [];
  const grid = T && T.layout === 'grid';   // serbest ızgara: okuma sırası (yukarıdan aşağı, soldan sağa)
  const key = (s, i) => { if (grid) { const g = s.g || {}; return [g.y === undefined ? 999 : +g.y || 0, +g.x || 0, i]; } const c = Math.max(0, Math.min(cols - 1, +s.col || 0)), n = parseInt(sp[c], 10) >= 1 && parseInt(sp[c], 10) <= 3 ? parseInt(sp[c], 10) : 1; return [c, Math.max(0, Math.min(n - 1, +s.sub || 0)), i]; };
  const base = secs.map((s, i) => ({ s: s, k: key(s, i) })).sort((a, b) => (a.k[0] - b.k[0]) || (a.k[1] - b.k[1]) || (a.k[2] - b.k[2])).map((x) => x.s);
  return lhdOrderBy(base, ord, (s) => s.id);
}
// listeyi kayıtlı sıraya göre diz: sırada olanlar o sırayla, olmayanlar kendi yerleri korunarak sona (anahtar: key(x))
function lhdOrderBy(list, ord, key) {
  key = key || ((x) => x.id);
  if (!Array.isArray(ord) || !ord.length) return list.slice();
  const pos = {}; ord.forEach((id, i) => { if (typeof id === 'string' && pos[id] === undefined) pos[id] = i; });
  return list.map((x, i) => ({ x: x, i: i, p: pos[key(x)] })).sort((a, b) => {
    if (a.p !== undefined && b.p !== undefined) return (a.p - b.p) || (a.i - b.i);
    if (a.p !== undefined) return -1; if (b.p !== undefined) return 1; return a.i - b.i;
  }).map((y) => y.x);
}

function lhdKinds(s) {
  const c = {};
  ((s && s.entities) || []).forEach((it) => { const k = lhdKind(it); if (k) c[k === 'ph' ? 'tile' : k] = (c[k === 'ph' ? 'tile' : k] || 0) + 1; });
  return c;
}

// opts (Otomatik kur penceresi; verilmezse bugünkü otomatik düzen):
//   areas: sekme olacak alanlar, bu sırayla (verilirse küçük oda ve 7 sekme sınırı yok)
//   home: bütün evin özeti "Ev" sekmesi (varsayılan var), other: kalan cihazlar için "Diğer" sekmesi (varsayılan var)
//   types: { lights, climate, vacuum, media, scenes, camera, energy } hangi cihaz türleri girsin (varsayılan hepsi, kamera ve enerji hariç;
//          camera açıksa bütün kameralar en sonda ayrı "Kameralar" sekmesinde, energy açıksa en sonda "Enerji" sekmesi)
//   look: ışık bölümünün görünümü: 'tiles' (karo, varsayılan) | 'bar' (kaydırmalı çubuk) | 'phone' (telefonda çubuk)
function buildDefaultTabs(hass, lang, opts) {
  opts = opts || {};
  const TY = Object.assign({ lights: true, climate: true, vacuum: true, media: true, scenes: true, camera: false }, opts.types || {});
  const S = hass.states || {};
  const ents = hass.entities || {};   // varlık kaydı özeti (area_id, device_id, hidden, entity_category)
  const devs = hass.devices || {};
  const areas = hass.areas || {};
  const floors = hass.floors || {};
  const dom = (id) => id.split('.')[0];
  const attr = (id) => (S[id] && S[id].attributes) || {};
  const name = (id) => attr(id).friendly_name || id;

  const areaOf = (id) => {
    const e = ents[id]; if (!e) return null;
    if (e.area_id) return e.area_id;
    const d = e.device_id && devs[e.device_id];
    return d && d.area_id ? d.area_id : null;
  };
  const usable = (id) => {
    const e = ents[id];
    if (e && (e.hidden || e.hidden_by || e.entity_category || e.disabled_by)) return false;
    // tarayıcı/tablet eklentilerinin her ekran için açtığı "ışık" ve "oynatıcı"lar (browser_mod) ev cihazı değil
    if (e && e.platform === 'browser_mod') return false;
    // şu an ulaşılamayan cihaz otomatik düzene girmez (bozuk ya da kaldırılmış cihazlar panoyu doldurmasın)
    // sahnenin durumu son çalıştırıldığı an: hiç çalıştırılmamış sahne HA'da hep 'unknown' (bozuk değil)
    const st = S[id];
    return !(st && (st.state === 'unavailable' || (st.state === 'unknown' && dom(id) !== 'scene')));
  };
  const lightLikeSwitch = (id) => {
    const a = attr(id);
    if (a.device_class === 'outlet') return true;
    if (/^mdi:(lightbulb|lamp|ceiling-light|floor-lamp|desk-lamp|led-strip|string-lights|wall-sconce|outdoor-lamp|power-socket|power-plug)/.test(a.icon || '')) return true;
    // "Adaptive Lighting" gibi ayar anahtarları girmesin diye İngilizce kelimeler tam kelime olarak aranır
    const n = String(name(id));
    return /\b(lamp|lamps|light|lights|bulb|led|outlet|socket|plug)\b/i.test(n) || /lamba|ışık|ışığı|aydınlatma|avize|abajur|aplik|priz|şerit/i.test(n);
  };

  const scriptNeedsInput = (id) => {
    const sv = hass.services && hass.services.script && hass.services.script[id.split('.')[1]];
    return !!(sv && sv.fields && Object.keys(sv.fields).length);
  };

  // tüm varlıkları bir kez gez, türüne göre ayır
  const lights = [], controls = [], medias = [], scenes = [], vacuums = [], covers = [];
  Object.keys(S).forEach((id) => {
    if (!usable(id)) return;
    const d = dom(id);
    if (d === 'light') { if (TY.lights) lights.push(id); }
    else if (d === 'switch' && lightLikeSwitch(id)) { if (TY.lights) lights.push(id); }
    else if (d === 'climate') { if (TY.climate) controls.push(id); }
    else if (d === 'media_player') { if (TY.media) medias.push(id); }
    else if (d === 'scene') { if (TY.scenes) scenes.push(id); }
    else if (d === 'script' && !scriptNeedsInput(id)) { if (TY.scenes) scenes.push(id); }   // parametre isteyen yardımcı betikler düğme olamaz
    else if (d === 'vacuum') { if (TY.vacuum) vacuums.push(id); }
    else if (d === 'cover') { if (TY.lights) covers.push(id); }   // perdeler oda sekmesinde ışıkların arkasına (Ev sekmesine girmez)
  });
  const devOf = (id) => (ents[id] && ents[id].device_id) || null;
  const climateItem = (id) => lpClimateItem(hass, id);

  // ışık grubu: üyeleri listeden çıkar
  const members = {};
  // Küçük grup (ör. 3 ampullük "Tavan") tek karo olur, üyeleri gizlenir. Büyük grup (odanın bütün ışıkları, ör. Hue oda grubu)
  // ve Hue oda/bölge grupları "hepsi" karosu olarak kalır ama üyeleri de ayrı ayrı görünür; yoksa odanın tek tek lambaları kaybolur.
  lights.forEach((id) => { const m = attr(id).entity_id; if (dom(id) === 'light' && Array.isArray(m) && m.length <= 4 && !attr(id).is_hue_group) m.forEach((x) => { if (x !== id) members[x] = true; }); });
  // Aynı cihazın parçaları ayrı karo olmasın: şerit/lamba "segment"leri ve ışığı olan cihazın güç anahtarı (ana ışık zaten var)
  const devHasLight = {};
  lights.forEach((id) => { const dv = devOf(id); if (dom(id) === 'light' && dv && !/_segment_?\d+$/.test(id)) devHasLight[dv] = true; });
  const part = (id) => {
    const dv = devOf(id);
    if (/_segment_?\d+$/.test(id)) return !dv || devHasLight[dv] || lights.some((x) => x !== id && id.indexOf(x.replace(/_govee$/, '') + '_segment') === 0);
    return dom(id) === 'switch' && !!dv && !!devHasLight[dv];
  };
  const lightList = lights.filter((id) => !members[id] && !part(id));
  // sıra: ışık grupları önce, sonra normal ışıklar, en sonda durum ledi gibi görünenler (…_leds, …_switch_state)
  const lightRank = (id) => (Array.isArray(attr(id).entity_id) ? 0 : /_(leds|switch_state|status|status_led|indicator)$/.test(id) ? 2 : 1);

  const byName = (a, b) => String(name(a)).localeCompare(String(name(b)), lang, { numeric: true });   // "Işık 2", "Işık 10"den önce
  const inArea = (list, aid) => list.filter((id) => areaOf(id) === aid).sort(byName);
  const lightsIn = (aid) => inArea(lightList, aid).sort((a, b) => (lightRank(a) - lightRank(b)) || byName(a, b));

  // alan sırası: kat seviyesi (yoksa en sona), sonra kayıt sırası
  const areaIds = Object.keys(areas);
  const levelOf = (aid) => { const f = floors[areas[aid].floor_id]; return f && typeof f.level === 'number' ? f.level : 9999; };
  const pick = Array.isArray(opts.areas) ? opts.areas.filter((a) => areas[a]) : null;
  const order = pick || areaIds.map((aid, i) => ({ aid: aid, i: i })).sort((a, b) => (levelOf(a.aid) - levelOf(b.aid)) || (a.i - b.i)).map((x) => x.aid);
  const areaRank = {}; order.forEach((aid, i) => { areaRank[aid] = i; });
  const byArea = (a, b) => {
    const ra = areaRank[areaOf(a)], rb = areaRank[areaOf(b)];
    return ((ra === undefined ? 9999 : ra) - (rb === undefined ? 9999 : rb)) || byName(a, b);
  };

  let colorIdx = 0;
  const sceneItem = (id) => ({
    name: name(id),
    icon: attr(id).icon || (dom(id) === 'script' ? 'mdi:play-circle-outline' : 'mdi:palette-outline'),
    color: LP_SCENE_COLORS[(colorIdx++) % LP_SCENE_COLORS.length],
    action: { service: dom(id) + '.turn_on', target: id }
  });
  const globalScenes = scenes.filter((id) => !areaOf(id)).sort(byName);

  const tab = (o) => {
    colorIdx = 0;   // her sekmede renkler baştan: aynı sıradaki düğme aynı renkte
    // sağ kolon tek bölüm: iklim kartları, süpürgeler ve medya aynı kutuda
    const secs = [
      Object.assign({ id: o.id + '-l', type: 'lights', title: o.lightTitle, col: 0, entities: o.lights, tile_columns: 5 }, opts.look === 'bar' || opts.look === 'phone' ? { look: opts.look } : {}),
      { id: o.id + '-s', type: 'scenes', title: o.sceneTitle, col: 1, entities: o.scenes.map(sceneItem) },
      { id: o.id + '-c', type: 'climate', title: o.controlTitle, col: 2, entities: o.controls.map(climateItem).concat(o.vacuums || [], o.medias || []) }
    ];
    return { id: o.id, name: o.name, icon: o.icon, area: o.area || null, v: 2, columns: [56, 17, 25.5], sections: secs };
  };

  // Ev sekmesi bütün evin özeti: listeyi tek bir odanın cihazları doldurmasın, odalardan sırayla alınır
  const spread = (list, rank, max) => {
    const g = {}, keys = [];
    list.forEach((id) => { const a = areaOf(id) || ''; if (!g[a]) { g[a] = []; keys.push(a); } g[a].push(id); });
    keys.sort((a, b) => (areaRank[a] === undefined ? 9999 : areaRank[a]) - (areaRank[b] === undefined ? 9999 : areaRank[b]));
    keys.forEach((a) => g[a].sort((x, y) => ((rank ? rank(x) - rank(y) : 0)) || byName(x, y)));
    const out = [];
    for (let i = 0; out.length < max; i++) {
      let any = false;
      keys.forEach((a) => { if (out.length < max && g[a][i] !== undefined) { out.push(g[a][i]); any = true; } });
      if (!any) break;
    }
    return out;
  };

  const tabs = [];
  const usedIds = { home: true, other: true };
  // full: oda sekmesi yokken Ev evin tamamı (özet sınırları yok, perdeler ve bütün sahneler de girer)
  const homeTab = (full) => tab({
    id: 'home', name: t(lang, 'home'), icon: 'mdi:home-outline',
    lights: full ? spread(lightList, lightRank, Infinity).concat(covers.slice().sort(byArea)) : spread(lightList.filter((id) => lightRank(id) < 2), lightRank, 20),
    scenes: full ? globalScenes.concat(scenes.filter((id) => areaOf(id)).sort(byArea)) : (globalScenes.length ? globalScenes : scenes.slice().sort(byName)).slice(0, 6),
    controls: spread(controls, null, full ? Infinity : 6),
    vacuums: vacuums.slice().sort(byArea).slice(0, full ? undefined : 3),
    medias: medias.slice().sort(byArea).slice(0, full ? undefined : 2),
    lightTitle: t(lang, 'lights'), sceneTitle: t(lang, 'scenes'), controlTitle: t(lang, 'control')
  });
  if (opts.home !== false) tabs.push(homeTab(false));

  const small = {};
  order.forEach((aid) => {
    const L = lightsIn(aid), C = inArea(controls, aid), M = inArea(medias, aid), V = inArea(vacuums, aid), CV = inArea(covers, aid);
    if (!pick && !C.length && !M.length && !V.length && L.length + CV.length < 3) { small[aid] = true; return; }
    if (tabs.length >= (pick ? 12 : 7)) { small[aid] = true; return; }   // Ev + 6 oda dolu: kalan odalar "Diğer"e (elle seçilince 12)
    const sc = inArea(scenes, aid);
    const ar = areas[aid];
    const aname = ar.name || aid;
    let icon = ar.icon;
    if (!icon) { const hit = LP_AREA_ICONS.filter((p) => p[0].test(aname))[0]; icon = hit ? hit[1] : 'mdi:door'; }
    const id = usedIds[aid] ? 'a-' + aid : aid; usedIds[id] = true;
    tabs.push(tab({
      id: id, name: aname, icon: icon, area: aid,
      lights: L.concat(CV), scenes: sc.length ? sc : globalScenes.slice(0, 6), controls: C, vacuums: V, medias: M,
      lightTitle: t(lang, 'room_lights', { area: upper(lang, aname) }), sceneTitle: t(lang, 'shortcuts'), controlTitle: upper(lang, aname)
    }));
  });

  const rest = (id) => { const a = areaOf(id); return !a || small[a] || !areas[a] || (pick && pick.indexOf(a) < 0); };
  const rooms = tabs.length - (opts.home === false ? 0 : 1);
  // tek oda ve odasız/küçük odada cihaz yok: oda sekmesi Ev'in aynısı olurdu, açılmaz (elle seçilen alanlar hariç)
  const same = !pick && rooms === 1 && ![lightList, covers, controls, medias, vacuums].some((l) => l.some(rest)) && !scenes.some((id) => areaOf(id) && rest(id));
  if (opts.home !== false && (!rooms || same)) { tabs.length = 1; tabs[0] = homeTab(true); }   // oda sekmesi yok: Ev özet değil, evin tamamı
  // başka hiçbir sekmeye girmemiş cihazlar (hiçbiri kaybolmasın diye "Diğer"e)
  const placed = {};
  tabs.forEach((T) => T.sections.forEach((s) => s.entities.forEach((e) => { const x = typeof e === 'string' ? e : (e.entity || (e.action && e.action.target)); if (x) placed[x] = true; })));
  const left = (id) => rest(id) || !placed[id];
  const lost = [lightList, covers, controls, medias, vacuums, scenes].some((l) => l.some((id) => !placed[id]));
  if (opts.other !== false && (rooms || lost)) {
    const L = lightList.filter(left).sort(byArea).concat(covers.filter(left).sort(byArea));
    const C = controls.filter(left).sort(byArea);
    const M = medias.filter(left).sort(byArea);
    const V = vacuums.filter(left).sort(byArea);
    const SC = globalScenes.concat(scenes.filter((id) => areaOf(id) && left(id)).sort(byArea));
    if (L.length || C.length || M.length || V.length || lost) tabs.push(tab({
      id: 'other', name: t(lang, 'other'), icon: 'mdi:dots-horizontal-circle-outline',
      lights: L, scenes: SC, controls: C, vacuums: V, medias: M,
      lightTitle: t(lang, 'lights'), sceneTitle: t(lang, 'shortcuts'), controlTitle: t(lang, 'other_control')
    }));
  }
  const out = tabs.slice(0, pick ? 14 : 8);
  if (TY.camera) { const ct = lhdCameraTab(hass, lang, usedIds.cameras ? 'lhd-cameras' : 'cameras', usable, byArea); if (ct) out.push(ct); }
  if (TY.energy) { const eid = lang === 'tr' ? 'enerji' : 'energy'; out.push(lhdEnergyTab(lang, out.some((x) => x.id === eid) ? 'lhd-' + eid : eid)); }
  return out;
}

// Kameralar sekmesi: evdeki bütün kameralar tek sekmede, tek sütun bir kamera bölümünde (oda sırasıyla, sonra ada göre).
// "+ Sekme" menüsü ve Otomatik kur kullanır. Kamera yoksa null.
function lhdCameraTab(hass, lang, id, usable, sort) {
  const S = hass.states || {}, ents = hass.entities || {};
  const ok = usable || ((x) => { const e = ents[x]; return !(e && (e.hidden || e.hidden_by || e.entity_category || e.disabled_by)); });
  const nm = (x) => String((S[x].attributes && S[x].attributes.friendly_name) || x);
  const ids = Object.keys(S).filter((x) => x.split('.')[0] === 'camera' && ok(x)).sort(sort || ((a, b) => nm(a).localeCompare(nm(b), lang)));
  if (!ids.length) return null;
  return { id: id, name: t(lang, 'cameras'), icon: 'mdi:cctv', area: null, v: 2, columns: [100],
    sections: [{ id: id + '-k', type: 'camera', title: '', col: 0, entities: ids }] };
}


// İklim cihazına oda sensörü: aynı alandaki sıcaklık/nem sensörlerinden en uygunu. Puan: termostat/oda sensörü öne,
// iklim cihazlarının kendi sensörleri (petek/vana "local temperature") ve balkon/dış sensörleri arkaya, 3B yazıcı gibi
// cihazların iç sensörleri hiç. Nem, mümkünse seçilen sıcaklık sensörüyle aynı cihazdan.
const LP_CLI = { c: null };
function lpClimateItem(hass, id) {
  const S = hass.states || {}, ents = hass.entities || {}, devs = hass.devices || {};
  const o = { entity: id };
  const areaOf = (x) => { const e = ents[x]; if (!e) return null; if (e.area_id) return e.area_id; const d = e.device_id && devs[e.device_id]; return d && d.area_id ? d.area_id : null; };
  const devOf = (x) => (ents[x] && ents[x].device_id) || null;
  const a = areaOf(id); if (!a) return o;
  // evdeki iklim cihazları ve sıcaklık / nem sensörleri: aynı durum nesnesi için bir kez bulunur (her iklim cihazı için bütün ev geziliyordu)
  let X = LP_CLI.c;
  if (!X || X.S !== S || X.E !== ents) {
    X = LP_CLI.c = { S: S, E: ents, devs: {}, temperature: [], humidity: [] };
    Object.keys(S).forEach((x) => {
      const d = x.split('.')[0], dc = d === 'sensor' && S[x].attributes ? S[x].attributes.device_class : '';
      if (d === 'climate' && devOf(x)) X.devs[devOf(x)] = true; else if (dc === 'temperature' || dc === 'humidity') X[dc].push(x);
    });
  }
  const climateDevs = X.devs;
  const nm = (x) => String((S[x].attributes && S[x].attributes.friendly_name) || x);
  const cname = (nm(id) + ' ' + id).toLowerCase();
  const score = (x) => {
    const e = ents[x];
    if (e && (e.hidden || e.entity_category || e.disabled_by)) return -99;
    const t = (nm(x) + ' ' + x).toLowerCase();
    if (/nozzle|bed_|chamber|ams_|cpu|gpu|battery|pil|device_temperature|internal|dahili|soc|probe|water|su_|boiler|kombi/.test(t)) return -99;
    let p = 0;
    if (/termostat|thermostat/.test(t)) p += 4;
    else if (/temp_hmd|temperature_humidity|sicaklik_nem|hygro|thermometer|termometre/.test(t)) p += 2;
    if (/local_temperature|_local_|petek|radiator|valve|vana|trv/.test(t)) p -= 5;
    if (devOf(x) && climateDevs[devOf(x)]) p -= 4;
    if (/balkon|balcony|outdoor|outside|exterior|dis_|dış|bahce|bahçe|garden|teras|terrace/.test(t) && !/balkon|balcony|outdoor|dis_|dış/.test(cname)) p -= 6;
    if (/motion|hareket/.test(t)) p -= 1;
    // iklim cihazının adındaki oda adı sensörün adında da geçiyorsa (ör. "Salon Petek" → "Salon Termostat")
    cname.split(/[^a-zçğıöşü0-9]+/).filter((w) => w.length > 3 && ['climate', 'petek', 'klima', 'tarafi', 'device'].indexOf(w) < 0).forEach((w) => { if (t.indexOf(w) >= 0) p += 1; });
    return p;
  };
  const cand = (cls) => X[cls].filter((x) => areaOf(x) === a && devOf(x) !== devOf(id) && !isNaN(parseFloat(S[x].state)))
    .map((x) => ({ x: x, p: score(x) })).filter((c) => c.p > -50).sort((p, q) => (q.p - p.p) || nm(p.x).localeCompare(nm(q.x)));
  const ts = cand('temperature')[0];
  if (ts) o.temperature_sensor = ts.x;
  const hs = cand('humidity');
  const same = ts && hs.filter((c) => devOf(c.x) && devOf(c.x) === devOf(ts.x))[0];
  if (same || hs[0]) o.humidity_sensor = (same || hs[0]).x;
  return o;
}
