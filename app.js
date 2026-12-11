(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => s.split(/[\s/]/)[0].replace(/[^a-z0-9_]/gi, "");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------ tab routing ------------------------------ */
  const TABS = ["home", "models", "talks", "games", "contact"];

  function show(tab, { focusId, scroll = true } = {}) {
    if (!TABS.includes(tab)) tab = "home";
    $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab));
    $$(".train a").forEach((a) => {
      if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const active = $(`.train a[data-tab="${tab}"]`);
    const train = $(".train");
    train.scrollTo({ left: active.offsetLeft - (train.clientWidth - active.offsetWidth) / 2, behavior: "auto" });
    const label = active.lastChild.textContent.trim();
    document.title = (tab === "home" ? "" : label + " · ") + "tidywater";
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) {
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        el.classList.add("flash");
        setTimeout(() => el.classList.remove("flash"), 1800);
        return;
      }
    }
    if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-tab]");
    if (!a) return;
    e.preventDefault();
    history.pushState(null, "", "#" + a.dataset.tab);
    show(a.dataset.tab);
  });
  window.addEventListener("popstate", () => show(location.hash.slice(1)));

  /* -------------------------------- bubbles -------------------------------- */
  const bubbles = $(".bubbles");
  if (bubbles && !reduceMotion) {
    for (let i = 0; i < 22; i++) {
      const b = document.createElement("span");
      const size = 6 + Math.random() * 26;
      Object.assign(b.style, {
        width: size + "px", height: size + "px",
        left: Math.random() * 100 + "%",
        animationDuration: 9 + Math.random() * 12 + "s",
        animationDelay: -Math.random() * 20 + "s",
      });
      bubbles.appendChild(b);
    }
  }

  /* --------------------------- business-card hello -------------------------- */
  // Put  ?card  (or ?ref=card) on the URL printed on the business card / QR code.
  const params = new URLSearchParams(location.search);
  if (params.has("card") || params.get("ref") === "card") $("#cardHello").hidden = false;

  /* ---------------------------------- copy --------------------------------- */
  const toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 1800);
  };
  $$("[data-copy]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); toast("Copied! Paste it into R."); }
      catch { toast(btn.dataset.copy); }
    })
  );

  /* --------------------------------- models -------------------------------- */
  const byFn = Object.fromEntries(MODELS.map((m) => [slug(m.fn), m]));
  const grid = $("#modelGrid");
  grid.innerHTML = MODELS.map((m) => {
    const g = GROUPS[m.group];
    const doc = `${LINKS.docs}reference/${slug(m.fn)}.html`;
    return `
      <article class="model" id="m-${slug(m.fn)}" data-group="${m.group}" style="--c:${g.color}"
        data-text="${esc([m.fn, m.what, m.use, ...m.sources, g.label].join(" ").toLowerCase())}">
        <span class="tag">${esc(g.label)}</span>
        <h3>${esc(m.fn)}()</h3>
        <p class="what">${esc(m.what)}</p>
        <dl>
          <dt>Sources</dt>
          <dd class="srcs">${m.sources.map((s) => `<span>${esc(s)}</span>`).join("")}</dd>
          <dt>How tidywater uses it</dt>
          <dd>${esc(m.use)}</dd>
        </dl>
        <a class="doc" href="${doc}" target="_blank" rel="noopener">Function docs ↗</a>
      </article>`;
  }).join("");

  let activeGroup = "all";
  const chips = $("#groupChips");
  chips.innerHTML =
    `<button class="chip" type="button" data-g="all" aria-pressed="true">All ${MODELS.length}</button>` +
    Object.entries(GROUPS).map(([k, g]) =>
      `<button class="chip" type="button" data-g="${k}" aria-pressed="false" style="--c:${g.color}"><i></i>${esc(g.label)}</button>`
    ).join("");
  const search = $("#modelSearch");
  function filterModels() {
    const q = search.value.trim().toLowerCase();
    let n = 0;
    $$(".model", grid).forEach((el) => {
      const ok = (activeGroup === "all" || el.dataset.group === activeGroup) && (!q || el.dataset.text.includes(q));
      el.hidden = !ok;
      n += ok;
    });
    $("#modelEmpty").hidden = n > 0;
  }
  chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    activeGroup = c.dataset.g;
    $$(".chip", chips).forEach((x) => x.setAttribute("aria-pressed", x === c));
    filterModels();
  });
  search.addEventListener("input", filterModels);

  /* ----------------------- code snippet → model cards ----------------------- */
  const tip = $("#fnTip");
  const defaultTip = tip.innerHTML;
  $$(".code-card .fn").forEach((el) => {
    const m = byFn[el.dataset.fn];
    if (!m) return;
    el.tabIndex = 0;
    el.setAttribute("role", "link");
    const showTip = () => (tip.innerHTML = `<b>${esc(m.fn)}()</b> ${esc(m.what)} <em>Source: ${esc(m.sources[0])}.</em>`);
    el.addEventListener("mouseenter", showTip);
    el.addEventListener("focus", showTip);
    el.addEventListener("mouseleave", () => (tip.innerHTML = defaultTip));
    const go = () => {
      activeGroup = "all"; search.value = "";
      $$(".chip", chips).forEach((x) => x.setAttribute("aria-pressed", x.dataset.g === "all"));
      filterModels();
      history.pushState(null, "", "#models");
      show("models", { focusId: "m-" + slug(m.fn) });
    };
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  });

  /* ---------------------------------- talks -------------------------------- */
  const WHO = { all: "Everyone", sierra: "Sierra", libby: "Libby", both: "Together", team: "BC team" };
  let activeWho = "all";
  const talkChips = $("#talkChips");
  const whoColor = { sierra: "var(--sky-deep)", libby: "var(--orange)", both: "var(--green)", team: "#9aa3c7" };
  talkChips.innerHTML = Object.entries(WHO).map(([k, v]) =>
    `<button class="chip" type="button" data-w="${k}" aria-pressed="${k === "all"}" ${k !== "all" ? `style="--c:${whoColor[k]}"` : ""}>${k !== "all" ? "<i></i>" : ""}${v}</button>`
  ).join("");
  function renderTalks() {
    const list = TALKS.filter((t) => activeWho === "all" || t.who === activeWho || (t.who === "both" && (activeWho === "sierra" || activeWho === "libby")));
    const years = [...new Set(list.map((t) => t.year))].sort((a, b) => b - a);
    $("#timeline").innerHTML = years.map((y) => `
      <div class="year"><h2>${y}</h2><ol>
        ${list.filter((t) => t.year === y).map((t) => `
          <li class="talk ${t.who}">
            <div class="meta"><span class="event">${esc(t.event)}</span><span>${esc(t.date)}</span></div>
            <h3>${esc(t.title)}</h3>
            <p class="who">${esc(t.speakers)}</p>
          </li>`).join("")}
      </ol></div>`).join("");
    $("#talkCount").textContent = `${list.length} talk${list.length === 1 ? "" : "s"}`;
  }
  talkChips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    activeWho = c.dataset.w;
    $$(".chip", talkChips).forEach((x) => x.setAttribute("aria-pressed", x === c));
    renderTalks();
  });
  renderTalks();

  /* ---------------------------------- games -------------------------------- */
  $("#gameGrid").innerHTML = GAMES.map((g) => `
    <article class="game">
      <a class="shot" href="${g.url}" target="_blank" rel="noopener" aria-label="Play ${esc(g.title)}">
        <img src="${g.img}" alt="Title screen of ${esc(g.title)}" loading="lazy" width="1440" height="900">
        <span class="by"><img src="assets/${g.who}-sq.jpg" alt="">by ${esc(g.by)}</span>
      </a>
      <div class="body">
        <h2>${esc(g.title)}</h2>
        <ul class="tags">${g.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <p>${esc(g.blurb)}</p>
        <div class="actions">
          <a class="btn primary" href="${g.url}" target="_blank" rel="noopener">Play ↗</a>
          ${g.code ? `<a class="btn" href="${g.code}" target="_blank" rel="noopener">Source</a>` : ""}
          <span class="host">on ${esc(g.host)}</span>
        </div>
      </div>
    </article>`).join("");

  /* ------------------------ dashboard live preview -------------------------- */
  const liveBtn = $("#loadLive");
  liveBtn.addEventListener("click", () => {
    const frame = $("#dashFrame");
    if (frame.querySelector("iframe")) return;
    frame.querySelector(".dash-preview").remove();
    const f = document.createElement("iframe");
    f.src = LINKS.dashboardEmbed;
    f.title = "BC:OpenWTP dashboard (live)";
    frame.appendChild(f);
    liveBtn.textContent = "Waking it up…";
    f.addEventListener("load", () => (liveBtn.textContent = "Running live ✓"));
  });
  $(".dash-preview").addEventListener("click", (e) => {
    // On wide screens, clicking the screenshot loads it in place; on phones, open the full app.
    if (innerWidth > 900) { e.preventDefault(); $("#loadLive").click(); }
  });

  /* ------------------------- current CRAN version --------------------------- */
  // The HTML already says 0.11.0; this keeps it current after future releases.
  // cran.r-universe.dev mirrors CRAN and allows cross-site requests.
  fetch("https://cran.r-universe.dev/api/packages/tidywater")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((p) => {
      if (!p.Version) return;
      $$("[data-cran-version]").forEach((el) => (el.textContent = p.Version));
      const d = new Date(String(p["Date/Publication"] || "").replace(" UTC", "Z").replace(" ", "T"));
      if (!isNaN(d)) {
        const txt = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
        $$("[data-cran-date]").forEach((el) => (el.textContent = txt));
      }
    })
    .catch(() => {});

  /* --------------------------------- start --------------------------------- */
  show(location.hash.slice(1));
})();
