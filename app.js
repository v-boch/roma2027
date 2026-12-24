(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const IMGS = new Set(Object.keys(CREDITS));
  const has = k => k && IMGS.has(k);
  const img = (k, cls) => has(k) ? `<img class="${cls || "ph"} lb" data-k="${k}" src="img/${k}.jpg" alt="" loading="lazy">` : "";
  const cred = k => has(k) ? `<div class="cred">Фото: ${esc(CREDITS[k].a)}, ${esc(CREDITS[k].l)} · <a href="${esc(CREDITS[k].u)}" target="_blank" rel="noopener">Wikimedia Commons</a></div>` : "";
  const mapLink = (name, addr) => `<a href="${gm(name + ", " + addr + (/(Tivoli|Roma)/.test(addr) ? "" : ", Roma"))}" target="_blank" rel="noopener">📍 ${esc(addr)}</a>`;
  const tel = p => p ? ` · <a href="tel:${p.replace(/\s/g, "")}">📞 ${esc(p)}</a>` : "";
  const nameOf = k => POI[k] ? POI[k][0] : P[k] ? P[k].name : k;
  const textOf = k => POI[k] ? POI[k][1] : P[k] ? P[k].text.split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".") : "";
  const imgOf = k => POI[k] ? POI[k][2] : P[k] ? P[k].img : null;
  const isFood = k => !!(P[k] && (P[k].kind === "food" || P[k].kind === "cafe"));

  // ——— Карточки мест ———
  function placeCard(k) {
    const p = P[k]; if (!p) return "";
    const head = `${img(p.img)}${cred(p.img)}<div class="cb"><h4>${esc(p.name)}</h4>
      ${p.booked ? `<div class="meta"><span class="badge ok">бронь</span>${esc(p.booked)}</div>` : ""}
      ${p.price ? `<div class="meta"><span class="badge">${esc(p.price)}</span>${esc(p.note || "")}</div>` : (p.note ? `<div class="meta">${esc(p.note)}</div>` : "")}
      <div class="meta">${mapLink(p.name, p.addr)}${tel(p.phone)}</div>
      ${p.hours ? `<div class="meta">🕘 ${esc(p.hours)}</div>` : ""}
      ${p.wine ? `<div class="meta">🍷 ${esc(p.wine)}</div>` : ""}</div>`;
    if (isFood(k)) return `<div class="card small">${head}<div class="cb" style="padding-top:0"><p class="txt" style="margin:0">${esc(p.text)}</p>${MENUVIEW.hasMenu(k) ? `<div class="mlinkrow"><a class="mlink" href="#menu" data-m="${k}">🍽 Меню с переводом →</a></div>` : ""}</div></div>`;
    const body = `<div class="cb" style="padding-top:0"><p class="txt">${esc(p.text)}</p>${p.see ? `<ul class="see">${p.see.map(s =>
      `<li>${has(s[0]) ? `<img class="lb" data-k="${s[0]}" src="img/${s[0]}.jpg" alt="" loading="lazy">` : `<span class="dot">◆</span>`}<div>${esc(s[1])}${has(s[0]) ? `<div class="cred" style="padding:2px 0 0">${esc(CREDITS[s[0]].a)}, ${esc(CREDITS[s[0]].l)}</div>` : ""}</div></li>`).join("")}</ul>` : ""}</div>`;
    return `<details class="card"><summary>${head}</summary>${body}</details>`;
  }
  const chipList = keys => `<div class="chips">${keys.map(k => `<a class="chip" href="#p-${k}">${esc(nameOf(k))}${P[k] && P[k].price ? " · " + P[k].price : ""}</a>`).join("")}</div>`;

  // ——— Маршруты ———
  function points(stops) {
    return `<ol class="pts">${stops.map(k => {
      const im = imgOf(k);
      return `<li>${has(im) ? `<img class="lb" data-k="${im}" src="img/${im}.jpg" alt="" loading="lazy">` : ""}<div><b>${esc(nameOf(k))}</b><span>${esc(textOf(k))}</span></div></li>`;
    }).join("")}</ol>`;
  }
  function routeBlock(seg) {
    let h = `<div class="seg${seg.opt ? " opt" : ""}"><div class="seglab">${seg.opt ? `<span class="badge alt">вариант</span>` : ""}${esc(seg.label)}</div>`;
    if (seg.id === "02d") {
      h += `<div class="meta">Около 1 км по террасам и лестницам сада; обратно к выходу — крутой подъём. Точки на карте — приблизительно, ориентируйтесь по указателям.</div>`;
    } else if (seg.id === "02a") {
      h += `<div class="meta">~${String(seg.km).replace(".", ",")} км по территории, около часа чистой ходьбы (оценка). Google Maps не знает дорожек внутри виллы — идите по карте выше и указателям.</div>`;
    } else {
      h += `<div class="meta">${seg.gmin} мин ходу по Google Maps · ${String(seg.km).replace(".", ",")} км · плюс время на остановки</div>`;
      h += seg.chunks.map((c, i) => `<a class="btn${seg.opt ? " alt" : ""}" href="${c.url}" target="_blank" rel="noopener">${seg.chunks.length > 1 ? `Часть ${i + 1}: ` : ""}${esc(nameOf(c.a))} → ${esc(nameOf(c.b))} · ${c.gmin} мин</a>`).join("");
    }
    const stops = seg.stops.filter((k, i) => !(i > 0 && k === seg.stops[i - 1]));
    return h + points(stops) + `</div>`;
  }

  function renderDay(d) {
    let h = `<h2>${d.d} ${d.m} · ${d.title}</h2><span class="who">${d.wd} · ${esc(d.who)}</span>`;
    h += `<h3>План</h3><ul class="plan">${d.plan.map(it => {
      const [t, txt, ref] = it;
      let extra = "";
      if (Array.isArray(ref)) extra = chipList(ref);
      else if (ref && P[ref]) extra = `<div class="chips"><a class="chip" href="#p-${ref}">${esc(P[ref].name)}</a></div>`;
      return `<li>${t ? `<span class="t">${esc(t)}</span>` : ""}${esc(txt)}${extra}</li>`;
    }).join("")}</ul>`;
    const R = ROUTES[d.id] || [];
    if (R.length) h += `<h3>Карта дня</h3><div class="map" id="map"></div>${d.id === "02" ? `<div class="zoomb"><button data-z="02a">Вилла Адриана</button><button data-z="02d">Вилла д'Эсте</button><button data-z="02c">Аудиториум</button></div>` : ""}<div class="mapbar"><button class="mbtn" id="locate">📍 Где я — и что рядом поесть</button></div><div id="near"></div>
      <div class="legend"><span><i class="ln"></i>маршрут</span><span><i class="ln dash"></i>вариант</span><span><i class="dot" style="background:#2f7d4f"></i>наши брони</span><span><i class="dot" style="background:#d9822b"></i>поесть на выбор</span><span><i class="dot" style="background:#8a5a3c"></i>кафе</span></div>`;
    const seen = new Set(); const cards = [];
    d.plan.forEach(it => { const r = it[2]; (Array.isArray(r) ? r : r ? [r] : []).forEach(k => { if (P[k] && !seen.has(k)) { seen.add(k); cards.push(k); } }); });
    R.forEach(s => s.stops.forEach(k => { if (P[k] && !seen.has(k) && !isFood(k)) { seen.add(k); cards.push(k); } }));
    const sights = cards.filter(k => !isFood(k));
    const eats = cards.filter(k => isFood(k));
    if (sights.length) h += `<h3>Что смотрим</h3>${sights.map(k => `<div id="p-${k}">${placeCard(k)}</div>`).join("")}`;
    if (d.meals || eats.length) {
      h += `<h3>Еда</h3>`;
      if (d.meals) d.meals.forEach(([lab, keys]) => {
        h += `<div class="meal"><div class="lab">${esc(lab)}${keys.length > 1 ? " — на выбор" : ""}</div>${keys.map(k => `<div id="p-${k}">${placeCard(k)}</div>`).join("")}</div>`;
      });
      const rest = eats.filter(k => !(d.meals || []).some(m => m[1].includes(k)));
      if (rest.length) h += `<div class="meal"><div class="lab">${d.meals ? "Ещё в этот день" : "Где едим"}</div>${rest.map(k => `<div id="p-${k}">${placeCard(k)}</div>`).join("")}</div>`;
    }
    if (R.length) h += `<h3>Маршруты</h3><div class="meta" style="margin-bottom:8px">Время — по Google Maps, чистая ходьба. Длинные маршруты разбиты на части: на iPhone Google Maps принимает не больше трёх промежуточных точек.</div>${R.map(routeBlock).join("")}`;
    return h;
  }

  function renderFlights() {
    const rows = a => a.map(r => `<div class="row"><div class="d">${esc(r[0])}</div><div class="x"><b>${esc(r[1])}</b><span>${esc(r[2])}</span></div></div>`).join("");
    return `<h2>Перелёты и отели</h2><span class="who">Владимир и Лилия</span>
      <div class="meta">Коды бронирований — в приложениях авиакомпаний и в письмах.</div>
      <h3>Туда</h3>${rows(FLIGHTS.there)}<h3>Обратно</h3>${rows(FLIGHTS.back)}
      <h3>Памятка по аэропорту Шарль-де-Голль</h3>${FLIGHTS.cdg.map(c => `<div class="card small"><div class="cb"><h4>${esc(c[0])}</h4><p class="txt" style="margin:0">${esc(c[1])}</p></div></div>`).join("")}`;
  }
  function renderInfo() {
    return `<h2>Полезное</h2>${INFO.map(c => `<div class="card small"><div class="cb"><h4>${esc(c[0])}</h4><p class="txt" style="margin:0;white-space:pre-line">${esc(c[1])}</p></div></div>`).join("")}`;
  }
  function renderMapTab() {
    return `<h2>Карта</h2><span class="who">все места поездки</span>
      <div class="meta">Нажмите «Где я» — карта покажет, где вы, и ближайшие места поесть из нашего списка. Нужен интернет; просмотренные куски карты сохраняются в телефоне.</div>
      <div class="map big" id="map"></div><div class="mapbar"><button class="mbtn" id="locate">📍 Где я — и что рядом поесть</button></div><div id="near"></div>
      <div class="legend"><span><i class="dot" style="background:#7a2e1e"></i>смотрим</span><span><i class="dot" style="background:#2f7d4f"></i>наши брони</span><span><i class="dot" style="background:#d9822b"></i>поесть на выбор</span><span><i class="dot" style="background:#8a5a3c"></i>кафе</span></div>`;
  }

  // ——— Карта ———
  const dayMeals = {};
  DAYS.forEach(d => (d.meals || []).forEach(m => m[1].forEach(k => { (dayMeals[k] = dayMeals[k] || []); if (!dayMeals[k].includes(d.d + " " + d.m)) dayMeals[k].push(d.d + " " + d.m); })));
  const foodColor = k => P[k].booked ? "#2f7d4f" : P[k].kind === "cafe" ? "#8a5a3c" : "#d9822b";
  const gdir = ll => `https://www.google.com/maps/dir/?api=1&destination=${ll[0]},${ll[1]}&travelmode=walking`;
  function popup(k) {
    const p = P[k], ll = GEO[k];
    return `<b>${esc(nameOf(k))}</b>${p.price ? ` · ${esc(p.price)}` : ""}<br>${p.booked ? `<span style="color:#2f7d4f">бронь: ${esc(p.booked)}</span><br>` : ""}${p.note ? esc(p.note) + "<br>" : ""}${dayMeals[k] ? `в списке: ${dayMeals[k].join(", ")}<br>` : ""}<a href="${gdir(ll)}" target="_blank" rel="noopener">как дойти →</a>`;
  }
  let MAP = null, meMarker = null;
  const hotelIcon = () => L.divIcon({ className: "hm", html: "🏨", iconSize: [26, 26], iconAnchor: [13, 13] });
  function initMap(dayId) {
    const el = $("#map"); if (!el) return;
    if (!window.L) { el.innerHTML = '<div class="nomap">Карта появится, когда будет интернет.</div>'; return; }
    MAP = L.map(el, { zoomControl: true });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(MAP);
    const bounds = [];
    const R = dayId ? (ROUTES[dayId] || []) : [];
    const day = dayId ? DAYS.find(d => d.id === dayId) : null;
    R.forEach(seg => {
      L.polyline(seg.geom, { color: seg.opt ? "#3a6ea5" : "#7a2e1e", weight: 4, opacity: .85, dashArray: seg.opt ? "7 7" : seg.straight ? "2 6" : null }).addTo(MAP);
      seg.geom.forEach(p => bounds.push(p));
    });
    const stopSet = new Set(); R.forEach(s => s.stops.forEach(k => stopSet.add(k)));
    if (dayId === "02") R.filter(s => s.id === "02a" || s.id === "02d").forEach(seg => seg.stops.slice(0, seg.id === "02a" ? -1 : undefined).forEach((k, i) => GEO[k] && L.marker(GEO[k], { icon: L.divIcon({ className: "num", html: String(i + 1), iconSize: [22, 22], iconAnchor: [11, 11] }), zIndexOffset: 500 }).addTo(MAP).bindPopup(`<b>${i + 1}. ${esc(nameOf(k))}</b><br>${esc(textOf(k))}`)));
    const sights = dayId ? [...new Set([...stopSet, ...day.plan.flatMap(it => it[2] || []).filter(k => P[k])])] : Object.keys(GEO).filter(k => !k.startsWith("va_") && (POI[k] || P[k]) && !isFood(k) && k !== "hotel");
    sights.filter(k => !isFood(k) && k !== "hotel").forEach(k => {
      const ll = GEO[k]; if (!ll) return;
      L.circleMarker(ll, { radius: 6, color: "#fff", weight: 2, fillColor: "#7a2e1e", fillOpacity: 1 }).addTo(MAP).bindPopup(`<b>${esc(nameOf(k))}</b><br>${esc(textOf(k))}`);
      if (!dayId || dayId === "01") bounds.push(ll);
    });
    L.marker(GEO.hotel, { icon: hotelIcon() }).addTo(MAP).bindPopup("<b>Наш отель</b><br>Via di Santa Prassede 25");
    const todayFood = new Set();
    if (day) { (day.meals || []).forEach(m => m[1].forEach(k => todayFood.add(k))); day.plan.forEach(it => (Array.isArray(it[2]) ? it[2] : [it[2]]).forEach(k => k && isFood(k) && todayFood.add(k))); stopSet.forEach(k => isFood(k) && todayFood.add(k)); }
    Object.keys(P).filter(isFood).forEach(k => {
      const ll = GEO[k]; if (!ll) return;
      const t = todayFood.has(k);
      L.circleMarker(ll, { radius: t ? 9 : 6, color: t ? "#2a211c" : "#fff", weight: t ? 2.5 : 2, fillColor: foodColor(k), fillOpacity: t ? 1 : .8 }).addTo(MAP).bindPopup(popup(k));
      if (t && dayId !== "02") bounds.push(ll);
    });
    if (dayId === "02") { MAP.fitBounds(R.find(s => s.id === "02a").geom, { padding: [22, 22] });
      document.querySelectorAll(".zoomb button").forEach(b => b.onclick = () => { const sg = R.find(s => s.id === b.dataset.z); MAP.fitBounds(sg.geom, { padding: [28, 28], maxZoom: 18 }); }); }
    else if (bounds.length) MAP.fitBounds(bounds, { padding: [22, 22], maxZoom: 16 }); else MAP.setView([41.897, 12.483], 14);
    $("#locate").onclick = locate;
  }
  function dist(a, b) { const R = 6371000, r = Math.PI / 180; const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r; const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
  function locate() {
    const box = $("#near");
    if (!navigator.geolocation) { box.innerHTML = '<div class="meta">Телефон не даёт определить место.</div>'; return; }
    box.innerHTML = '<div class="meta">Определяю место…</div>';
    navigator.geolocation.getCurrentPosition(pos => {
      const me = [pos.coords.latitude, pos.coords.longitude];
      if (MAP) { if (meMarker) meMarker.remove(); meMarker = L.circleMarker(me, { radius: 9, color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1 }).addTo(MAP).bindPopup("Вы здесь"); MAP.setView(me, 16); }
      const list = Object.keys(P).filter(isFood).filter(k => GEO[k]).map(k => [k, dist(me, GEO[k])]).sort((a, b) => a[1] - b[1]).slice(0, 6);
      box.innerHTML = `<div class="near"><div class="lab">Ближе всего из нашего списка</div>${list.map(([k, m]) => `<a class="nrow" href="${gdir(GEO[k])}" target="_blank" rel="noopener"><i class="dot" style="background:${foodColor(k)}"></i><b>${esc(P[k].name)}</b> <span>${P[k].price ? P[k].price + " · " : ""}${m < 1000 ? Math.round(m / 10) * 10 + " м" : (m / 1000).toFixed(1).replace(".", ",") + " км"} · ~${Math.max(1, Math.round(m * 1.3 / 75))} мин</span></a>`).join("")}<div class="meta">Нажмите на место — Google Maps проложит путь пешком.</div></div>`;
    }, err => { box.innerHTML = `<div class="meta">Не удалось определить место${err.code === 1 ? " — разрешите геопозицию: Настройки → Конфиденциальность → Службы геолокации → Safari (или «Roma 2027»)" : ""}.</div>`; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }

  // ——— Фото на весь экран ———
  const lb = document.createElement("div"); lb.className = "lbx"; lb.innerHTML = '<img alt=""><div class="lbc"></div><button aria-label="Закрыть">✕</button>'; document.body.appendChild(lb);
  lb.onclick = () => lb.classList.remove("on");
  function openLb(k) {
    lb.querySelector("img").src = "img/" + k + ".jpg";
    lb.querySelector(".lbc").textContent = has(k) ? `Фото: ${CREDITS[k].a}, ${CREDITS[k].l} · Wikimedia Commons` : "";
    lb.classList.add("on");
  }

  // ——— Вкладки ———
  const tabs = [...DAYS.map(d => ({ id: d.id, b: d.d, s: d.wd + " " + d.m })), { id: "map", b: "🗺", s: "карта" }, { id: "menu", b: "🍽", s: "меню" }, { id: "fly", b: "✈", s: "перелёты" }, { id: "info", b: "i", s: "полезное" }];
  const todayId = (() => {
    const n = new Date(), m = n.getMonth() + 1, d = n.getDate();
    if (m === 12 && d >= 27 && d <= 31) return String(d);
    if (m === 1 && d >= 1 && d <= 4) return "0" + d;
    return null;
  })();
  let pendingMenu = null;
  function show(id) {
    if (MAP) { MAP.remove(); MAP = null; meMarker = null; }
    const d = DAYS.find(x => x.id === id);
    $("#main").innerHTML = (id === "menu" ? `<h2>Меню с подстрочником</h2><span class="who">по заведениям программы</span><div id="menuroot">${MENUVIEW.html()}</div>` : id === "fly" ? renderFlights() : id === "info" ? renderInfo() : id === "map" ? renderMapTab() : renderDay(d || DAYS[0])) +
      `<div class="foot">Обновлено 25.12.2026 · ⏳ — уточняется</div>`;
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.id === id));
    const on = document.querySelector("nav button.on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
    try { localStorage.setItem("tab", id); } catch (e) {}
    if (id === "menu") { document.documentElement.style.setProperty("--navh", $("#nav").offsetHeight + "px"); MENUVIEW.bind($("#menuroot")); if (pendingMenu) { MENUVIEW.jump($("#menuroot"), pendingMenu); pendingMenu = null; } }
    try { if (id === "map") initMap(null); else if (d && ROUTES[d.id]) initMap(d.id); } catch (e) { const el = $("#map"); if (el) el.innerHTML = '<div class="nomap">Карта не загрузилась — проверьте интернет.</div>'; }
  }
  $("#nav").innerHTML = tabs.map(t => `<button data-id="${t.id}" class="${t.id === todayId ? "today" : ""}"><b>${t.b}</b><small>${t.s}</small></button>`).join("");
  $("#nav").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { show(b.dataset.id); window.scrollTo(0, 0); history.replaceState(null, "", "#" + b.dataset.id); } });
  $("#main").addEventListener("click", e => {
    const im = e.target.closest("img.lb");
    if (im) { e.preventDefault(); e.stopPropagation(); openLb(im.dataset.k); return; }
    const ml = e.target.closest("a.mlink"); if (ml) { e.preventDefault(); pendingMenu = ml.dataset.m; show("menu"); if (!document.querySelector("#m-" + pendingMenu)) window.scrollTo(0, 0); history.replaceState(null, "", "#menu"); return; }
    const a = e.target.closest("a.chip"); if (!a) return;
    const el = document.getElementById(a.getAttribute("href").slice(1)); if (!el) return;
    e.preventDefault();
    const det = el.querySelector("details"); if (det) det.open = true;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  let start = (location.hash || "").slice(1);
  if (!tabs.some(t => t.id === start)) { let saved = null; try { saved = localStorage.getItem("tab"); } catch (e) {} start = todayId || saved || "27"; }
  show(start);
  window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (tabs.some(t => t.id === h)) { show(h); window.scrollTo(0, 0); } });

  const standalone = window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  let hid = false; try { hid = localStorage.getItem("hintOff") === "1"; } catch (e) {}
  if (!standalone && !hid) {
    const d = document.createElement("div"); d.className = "hint";
    d.innerHTML = 'Чтобы путеводитель работал как приложение и без интернета: Safari → «Поделиться» → «На экран „Домой“». <button aria-label="Закрыть">✕</button>';
    d.querySelector("button").onclick = () => { d.remove(); try { localStorage.setItem("hintOff", "1"); } catch (e) {} };
    document.body.insertBefore(d, document.querySelector("header"));
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(reg => {
      reg.addEventListener("updatefound", () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) { $("#upd").style.display = "block"; setTimeout(() => location.reload(), 1500); } });
      });
    }).catch(() => {});
  }
})();
