// Меню с подстрочником: общий вывод для вкладки путеводителя и отдельной страницы
const MENUVIEW = (function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plain = h => String(h || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").toLowerCase();
  const ALIAS = { stelletta: "spizzica", mit: "cafes", caffettiere: "cafes", regoli: "cafes", tazza: "cafes", eustachio: "cafes" };
  const HAS = new Set();
  MENU.secs.forEach((s, si) => s.venues.forEach(v => { if (v.id) HAS.add(v.id); }));
  const hasMenu = id => HAS.has(id) || !!ALIAS[id];
  const target = id => ALIAS[id] || id;
  const lil = t => { const p = plain(t); return /^да/.test(p) && !/печень|розов/.test(p) ? "ok" : /печень|субпродукт/.test(p) ? "no" : "mid"; };

  function table(b) {
    const h = b.rows[0], rows = b.rows.slice(1);
    const iP = h.indexOf("€"), iL = h.indexOf("Лилии");
    const iN = h.findIndex(x => x === "Заметка");
    return rows.map(r => {
      const note = iN > 0 && r[iN] ? `<div class="mnote">${r[iN]}</div>` : "";
      const price = iP > 0 && r[iP] ? `<span class="mp">€${esc(r[iP])}</span>` : "";
      const l = iL > 0 && r[iL] ? `<span class="ml ${lil(r[iL])}" data-l="${lil(r[iL])}">${r[iL]}</span>` : "";
      const right = price || l ? `<div class="mx">${price}${l}</div>` : "";
      return `<div class="mrow" data-s="${esc(plain(r.join(" ")))}"${iL > 0 ? ` data-lil="${lil(r[iL])}"` : ""}><div class="mt0"><div class="mo">${r[0]}</div><div class="mt">${r[1] || ""}</div>${note}</div>${right}</div>`;
    }).join("");
  }
  const blocks = bl => bl.map(b => b.t === "p" ? `<p class="mpar" data-s="${esc(plain(b.x))}">${b.x}</p>` : b.t === "ul" ? b.items.map(i => `<p class="mpar" data-s="${esc(plain(i))}">• ${i}</p>`).join("") : b.t === "table" ? table(b) : "").join("");

  function html() {
    const jump = MENU.secs.map((s, i) => `<a href="#ms-${i}" data-j="ms-${i}">${esc(s.title.replace(/, 27–30.12/, "").replace(" и даты", ""))}</a>`).join("");
    let h = `<div class="mtools"><input type="search" id="mq" placeholder="Поиск: scampi, agnello, торт…" autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="mrow2"><button class="mtog" id="mlil">Только для Лилии (Futura)</button><button class="mtog" id="mopen">Раскрыть всё</button></div></div><div class="mjump">${jump}</div>
      <div class="mempty" id="mem">Ничего не найдено</div><div class="ms-all">`;
    MENU.secs.forEach((s, si) => {
      h += `<section class="ms" id="ms-${si}"${s.title.startsWith("Кафе") ? ' data-cafes="1"' : ""}><h2>${esc(s.title)}</h2>${blocks(s.intro)}`;
      s.venues.forEach(v => {
        const id = v.id ? ` id="m-${v.id}"` : "";
        h += `<details class="mv"${id}><summary>${esc(v.title)}</summary><div class="mb">${blocks(v.blocks)}</div></details>`;
      });
      h += `</section>`;
    });
    return h + `</div><div class="foot">Меню сезонные: если блюда нет, спросите «Che cosa ci consiglia?» (что посоветуете?)</div>`;
  }

  function bind(root) {
    const q = root.querySelector("#mq"), lilb = root.querySelector("#mlil"), openb = root.querySelector("#mopen"), em = root.querySelector("#mem");
    const vens = [...root.querySelectorAll("details.mv")];
    let onlyL = false; try { onlyL = localStorage.getItem("mLil") === "1"; } catch (e) {}
    let openAll = false;
    function apply() {
      const t = q.value.trim().toLowerCase();
      let any = false;
      lilb.classList.toggle("on", onlyL);
      vens.forEach(v => {
        const rows = [...v.querySelectorAll(".mrow")], pars = [...v.querySelectorAll(".mpar")];
        const titleHit = !t || plain(v.querySelector("summary").textContent).includes(t);
        let rowHit = 0;
        rows.forEach(r => {
          const m = !t || r.dataset.s.includes(t);
          const lilOk = !onlyL || !r.hasAttribute("data-lil") || r.dataset.lil === "ok";
          const keep = (m || titleHit) && lilOk;
          r.classList.toggle("hide", !keep);
          if (m && t && lilOk) rowHit++;
        });
        const parHit = t && pars.some(p => p.dataset.s.includes(t));
        const show = !t || titleHit || rowHit > 0 || parHit;
        v.classList.toggle("hide", !show);
        if (show) any = true;
        if (t.length >= 2) v.open = show; else if (!openAll && !v.dataset.keep) v.open = false;
      });
      em.style.display = any ? "none" : "block";
    }
    q.addEventListener("input", apply);
    lilb.addEventListener("click", () => { onlyL = !onlyL; try { localStorage.setItem("mLil", onlyL ? "1" : "0"); } catch (e) {} apply(); const f = root.querySelector("#m-futura"); if (onlyL && f) { f.open = true; f.dataset.keep = "1"; } });
    openb.addEventListener("click", () => { openAll = !openAll; vens.forEach(v => { v.open = openAll; if (openAll) v.dataset.keep = "1"; else delete v.dataset.keep; }); openb.textContent = openAll ? "Свернуть всё" : "Раскрыть всё"; });
    root.querySelectorAll(".mjump a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const el = root.querySelector("#" + a.dataset.j); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    apply();
  }
  function jump(root, id) {
    const t = target(id);
    let el = root.querySelector("#m-" + t);
    if (el) { el.open = true; el.dataset.keep = "1"; }
    else if (t === "cafes") el = root.querySelector("[data-cafes]");
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }
  return { html, bind, jump, hasMenu };
})();
