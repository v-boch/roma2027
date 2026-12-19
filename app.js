(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const IMGS = new Set(Object.keys(CREDITS));
  const img = (k, cls) => k && IMGS.has(k) ? `<img class="${cls || "ph"}" src="img/${k}.jpg" alt="" loading="lazy">` : "";
  const cred = k => k && IMGS.has(k) ? `<div class="cred">Фото: ${esc(CREDITS[k].a)}, ${esc(CREDITS[k].l)} · <a href="${esc(CREDITS[k].u)}" target="_blank" rel="noopener">Wikimedia Commons</a></div>` : "";
  const mapLink = (name, addr) => `<a href="${gm(name + ", " + addr + (/(Tivoli|Roma)/.test(addr) ? "" : ", Roma"))}" target="_blank" rel="noopener">📍 ${esc(addr)}</a>`;
  const tel = p => p ? ` · <a href="tel:${p.replace(/\s/g, "")}">📞 ${esc(p)}</a>` : "";

  function placeCard(k, open) {
    const p = P[k]; if (!p) return "";
    const head = `${img(p.img)}${cred(p.img)}<div class="cb"><h4>${esc(p.name)}</h4>
      ${p.booked ? `<div class="meta"><span class="badge ok">бронь</span>${esc(p.booked)}</div>` : ""}
      ${p.price ? `<div class="meta"><span class="badge">${esc(p.price)}</span>${esc(p.note || "")}</div>` : (p.note ? `<div class="meta">${esc(p.note)}</div>` : "")}
      <div class="meta">${mapLink(p.name, p.addr)}${tel(p.phone)}</div>
      ${p.hours ? `<div class="meta">🕘 ${esc(p.hours)}</div>` : ""}</div>`;
    const body = `<div class="cb" style="padding-top:0"><p class="txt">${esc(p.text)}</p>${p.see ? `<ul class="see">${p.see.map(s =>
      `<li>${s[0] && IMGS.has(s[0]) ? `<img src="img/${s[0]}.jpg" alt="" loading="lazy">` : `<span class="dot">◆</span>`}<div>${esc(s[1])}${s[0] && IMGS.has(s[0]) ? `<div class="cred" style="padding:2px 0 0">${esc(CREDITS[s[0]].a)}, ${esc(CREDITS[s[0]].l)}</div>` : ""}</div></li>`).join("")}</ul>` : ""}</div>`;
    if (p.kind === "food" || p.kind === "cafe") {
      return `<div class="card small">${head.replace('<div class="cb">', '<div class="cb">')}<div class="cb" style="padding-top:0"><p class="txt" style="margin:0">${esc(p.text)}</p></div></div>`;
    }
    return `<details class="card"${open ? " open" : ""}><summary>${head}</summary>${body}</details>`;
  }

  function chipList(keys) {
    return `<div class="chips">${keys.map(k => `<a class="chip" href="#p-${k}" data-k="${k}">${esc(P[k] ? P[k].name : k)}${P[k] && P[k].price ? " · " + P[k].price : ""}</a>`).join("")}</div>`;
  }

  function points(keys) {
    return `<ol class="pts">${keys.map(k => {
      const q = POI[k]; const p = P[k];
      const title = q ? q[0] : p ? p.name : k; const text = q ? q[1] : p ? p.text.split(". ")[0] + "." : "";
      const im = q ? q[2] : p ? p.img : null;
      return `<li>${im && IMGS.has(im) ? `<img src="img/${im}.jpg" alt="" loading="lazy">` : ""}<div><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`;
    }).join("")}</ol>`;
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
    // карточки мест дня (музеи/церкви/брони)
    const seen = new Set(); const cards = [];
    d.plan.forEach(it => { const r = it[2]; (Array.isArray(r) ? r : r ? [r] : []).forEach(k => { if (P[k] && !seen.has(k)) { seen.add(k); cards.push(k); } }); });
    if (d.route) [...(d.route.points || []), ...(d.route.points2 || [])].forEach(k => { if (P[k] && !seen.has(k) && P[k].kind !== "food") { seen.add(k); cards.push(k); } });
    const sights = cards.filter(k => !["food", "cafe"].includes(P[k].kind));
    const eats = cards.filter(k => ["food", "cafe"].includes(P[k].kind));
    if (sights.length) h += `<h3>Что смотрим</h3>${sights.map(k => `<div id="p-${k}">${placeCard(k)}</div>`).join("")}`;
    if (d.meals || eats.length) {
      h += `<h3>Еда</h3>`;
      if (d.meals) d.meals.forEach(([lab, keys]) => {
        h += `<div class="meal"><div class="lab">${esc(lab)}${keys.length > 1 ? " — на выбор" : ""}</div>${keys.map(k => { seen.add(k); return `<div id="p-${k}">${placeCard(k)}</div>`; }).join("")}</div>`;
      });
      const rest = eats.filter(k => !(d.meals || []).some(m => m[1].includes(k)));
      if (rest.length) h += `<div class="meal"><div class="lab">${d.meals ? "Ещё в этот день" : "Где едим"}</div>${rest.map(k => `<div id="p-${k}">${placeCard(k)}</div>`).join("")}</div>`;
    }
    if (d.route) {
      h += `<h3>Маршрут</h3><a class="btn" href="${d.route.url}" target="_blank" rel="noopener">Открыть маршрут в Google Maps</a><div class="meta">${esc(d.route.km || "")}</div>${points(d.route.points)}`;
      if (d.route.url2) h += `<a class="btn alt" href="${d.route.url2}" target="_blank" rel="noopener">${esc(d.route.label2)} — в Google Maps</a>${points(d.route.points2)}`;
    }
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
    return `<h2>Полезное</h2>${INFO.map(c => `<div class="card small"><div class="cb"><h4>${esc(c[0])}</h4><p class="txt" style="margin:0">${esc(c[1])}</p></div></div>`).join("")}`;
  }

  const tabs = [...DAYS.map(d => ({ id: d.id, b: d.d, s: d.wd + " " + d.m })), { id: "fly", b: "✈", s: "перелёты" }, { id: "info", b: "i", s: "полезное" }];
  const todayId = (() => {
    const n = new Date(), y = n.getFullYear(), m = n.getMonth() + 1, d = n.getDate();
    if (m === 12 && d >= 27 && d <= 31) return String(d);
    if (m === 1 && d >= 1 && d <= 4) return "0" + d;
    return null;
  })();
  function show(id) {
    const d = DAYS.find(x => x.id === id);
    $("#main").innerHTML = (id === "fly" ? renderFlights() : id === "info" ? renderInfo() : renderDay(d || DAYS[0])) +
      `<div class="foot">Обновлено 20.12.2026 · ⏳ — уточняется</div>`;
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.id === id));
    const on = document.querySelector("nav button.on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
    try { localStorage.setItem("tab", id); } catch (e) {}
  }
  $("#nav").innerHTML = tabs.map(t => `<button data-id="${t.id}" class="${t.id === todayId ? "today" : ""}"><b>${t.b}</b><small>${t.s}</small></button>`).join("");
  $("#nav").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { show(b.dataset.id); window.scrollTo(0, 0); history.replaceState(null, "", "#" + b.dataset.id); } });
  $("#main").addEventListener("click", e => {
    const a = e.target.closest("a.chip"); if (!a) return; e.preventDefault();
    const el = document.getElementById(a.getAttribute("href").slice(1)); if (!el) return;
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
