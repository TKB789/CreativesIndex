/* The page: shows ideas, saves them, and lists the crafts. */
{
  const GROUPS = {
    draw:    { name: "Drawing and painting", color: "#7b2436" },
    print:   { name: "Printmaking", color: "#1d2f4f" },
    sculpt:  { name: "Sculpture and land art", color: "#6a4230" },
    clay:    { name: "Ceramics and glass", color: "#1f5560", also: "pottery" },
    textile: { name: "Textiles and fibre", color: "#5a2a5c", also: "fiber yarn wool needlework" },
    paper:   { name: "Paper and lettering", color: "#34506a" },
    metal:   { name: "Metal and jewellery", color: "#3c3f46", also: "jewelry metalwork" },
    wood:    { name: "Wood, leather and baskets", color: "#5c3a21", also: "carpentry joinery" },
    home:    { name: "Home and surface crafts", color: "#7a4712", also: "diy" },
    grow:    { name: "Flowers and growing", color: "#2a4d32" },
    food:    { name: "Food and drink", color: "#7c2f1c" },
    write:   { name: "Writing", color: "#233a63" },
    comics:  { name: "Comics and illustration", color: "#12504f" },
    design:  { name: "Design and code", color: "#264a7a" },
    film:    { name: "Photography and film", color: "#262b38" },
    anim:    { name: "Animation", color: "#2f3a7c" },
    music:   { name: "Music and sound", color: "#3b2f6b" },
    stage:   { name: "Stage and movement", color: "#6e1f3f" },
    body:    { name: "Clothes, hair and make-up", color: "#6f2a5a", also: "makeup fashion clothing" },
    games:   { name: "Games, toys and miniatures", color: "#4a4716" }
  };
  const LEVELS = { 1: "no special equipment", 2: "a basic kit", 3: "a workshop or studio" };
  const TIMES = { hour: "about an hour", day: "an afternoon or a day", project: "several days or more" };
  const STORE = "creatives-index-wander-favs"; // unchanged, so ideas saved on the old site still load

  const $ = id => document.getElementById(id);
  const byName = new Map(CRAFTS.map(craft => [craft.name, craft]));

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  /* ---- What is remembered in this browser ---- */
  const TRIED_STORE = "creatives-index-tried";
  const memory = new Map(); // used when the browser refuses storage
  function recall(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return memory.get(key) ?? null; }
  }
  function store(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* kept in memory until the page closes */ }
  }
  /* Keep only well-formed entries, since backups are pasted in by hand. */
  const cleanSaved = list => (Array.isArray(list) ? list.filter(item => item && typeof item.text === "string" && typeof item.craft === "string") : []);
  const cleanTried = map => Object.fromEntries(Object.entries(map && typeof map === "object" ? map : {})
    .filter(([name, date]) => byName.has(name) && /^\d{4}-\d\d-\d\d$/.test(date)));

  let saved = cleanSaved(recall(STORE));
  let tried = cleanTried(recall(TRIED_STORE)); // craft name: the day it was tried

  /* ---- Filters ---- */
  const filters = ["group", "level", "time", "status"];
  const STATUS = { new: "that I haven’t tried", tried: "that I’ve tried" };
  const FILTER_STORE = "creatives-index-filters";

  function fillSelect(id, any, options) {
    $(id).append(new Option(any, ""), ...Object.entries(options).map(([value, label]) => new Option(label, value)));
  }
  fillSelect("group", "every craft", Object.fromEntries(Object.entries(GROUPS).map(([key, g]) => [key, g.name.toLowerCase()])));
  fillSelect("level", "any materials", LEVELS);
  fillSelect("time", "any length of time", TIMES);
  fillSelect("status", "tried or not", STATUS);
  fillSelect("indexLevel", "any materials", LEVELS);
  fillSelect("indexTime", "any length of time", TIMES);
  fillSelect("indexStatus", "tried or not", STATUS);

  const valueOf = (craft, key) => (key === "status" ? (tried[craft.name] ? "tried" : "new") : String(craft[key]));

  const chosen = () => Object.fromEntries(filters.map(key => [key, $(key).value]));
  const matching = want => CRAFTS.filter(craft => filters.every(key => !want[key] || valueOf(craft, key) === want[key]));

  /* Grey out choices that would leave no crafts, so a filter can never come up empty. */
  function updateOptions() {
    const now = chosen();
    for (const key of filters)
      for (const option of $(key).options)
        option.disabled = option.value !== "" && matching({ ...now, [key]: option.value }).length === 0;
  }

  /* ---- The idea on screen ---- */
  let idea = null;
  const past = [];

  function show(next, { remember = true, changed = null } = {}) {
    if (idea && remember) past.push(idea);
    if (past.length > 50) past.shift();
    idea = next;
    render(changed);
  }

  /* How each craft area letters its subject, and the shape its rule is cut from.
     The third value evens out how large the different typefaces look. The fourth,
     where present, is a lighter subject colour that stays readable on the background. */
  const STYLES = {
    draw: ["caveat-brush", "torn", 1.12],     print: ["londrina-solid", "block", 1.12],
    sculpt: ["modern-antiqua", "block", .92], clay: ["chonburi", "tag", .86, "#ffb88c"],
    textile: ["sansita-swashed", "stitched", 1], paper: ["grenze-gotisch", "torn", 1.15, "#ffb3a5"],
    metal: ["cinzel-decorative", "tag", .82], wood: ["rye", "tag", .8, "#f2c877"],
    home: ["federo", "tag", 1, "#ffd67e"],               grow: ["elsie-swash-caps", "tag", 1],
    food: ["oleo-script", "ticket", 1.08],    write: ["la-belle-aurore", "torn", 1.15],
    comics: ["bangers", "bubble", 1.12],      design: ["syne", "block", .82],
    film: ["poiret-one", "ticket", 1.04],     anim: ["bagel-fat-one", "bubble", .95],
    music: ["righteous", "block", .95],       stage: ["limelight", "ticket", .92],
    body: ["yeseva-one", "stitched", .95],    games: ["sniglet", "ticket", .92, "#ffdf70"]
  };

  /* Each mood word is set to act out its mood. The styles are in styles.css. */
  const MOOD_ACTS = {
    whisper: ["quiet", "gentle"], glow: ["tender", "warm", "hopeful"], ghost: ["eerie", "mysterious"],
    tight: ["tense", "uneasy", "suspenseful"], sink: ["wistful", "bittersweet"], apart: ["lonely"],
    drift: ["dreamlike", "restless"], bounce: ["playful", "joyful", "mischievous", "absurd"], lean: ["sly"], flat: ["deadpan"]
  };
  const actOf = mood => Object.keys(MOOD_ACTS).find(act => MOOD_ACTS[act].includes(mood)) || "flat";

  const PARTS = ["project", "theme", "mood", "limit"];

  function replay(node, name) {
    node.classList.remove(name);
    node.getBoundingClientRect(); // restarts the animation
    node.classList.add(name);
  }

  /* Shorter subjects are set larger; then shrink until the longest word fits on a line. */
  function fitSubject() {
    const node = $("theme"), length = node.textContent.length;
    let fit = length < 18 ? 1.18 : length < 32 ? 1 : length < 46 ? .84 : .72;
    do node.style.setProperty("--fit", fit);
    while (node.scrollWidth > node.clientWidth + 1 && (fit *= .93) > .3);
  }
  addEventListener("resize", () => idea && fitSubject());

  function setPieces(changed) {
    const { craft } = idea, [face, cut, scale, ink] = STYLES[craft.group], palette = PALETTES[craft.group];
    const root = document.documentElement.style;
    palette.forEach((color, i) => root.setProperty("--p" + i, color));
    root.setProperty("--face", `"${face}"`);
    root.setProperty("--face-scale", scale);
    root.setProperty("--subject", ink || palette[3]);

    /* The subject gets the big lettering. Projects that stand alone take its place. */
    const main = idea.theme || idea.project;
    $("theme").textContent = main;
    fitSubject();
    document.fonts.load(`40px "${face}"`).then(fitSubject, () => {});
    document.querySelector(".piece-lead").hidden = !idea.theme;
    $("project").textContent = idea.project;
    $("join").textContent = joinOf(idea).trim();

    $("moodLine").hidden = !idea.mood;
    if (idea.mood) {
      $("mood").className = "piece act-" + actOf(idea.mood);
      $("mood").setAttribute("aria-label", idea.mood);
      $("mood").replaceChildren(...[...idea.mood].map((letter, i) => {
        const node = el("span", {}, letter);
        node.style.setProperty("--i", i);
        node.setAttribute("aria-hidden", "true");
        return node;
      }));
    }
    $("limit").className = "piece rule cut-" + cut;
    $("limit").replaceChildren(el("span", {}, idea.limit));
    for (const part of PARTS) if (!changed || part === changed || (part === "theme" && changed === "project" && !idea.theme)) replay($(part), "swap");
  }

  function render(changed) {
    const { craft } = idea;
    document.documentElement.style.setProperty("--pigment", GROUPS[craft.group].color);
    document.querySelector("meta[name=theme-color]").content = GROUPS[craft.group].color;

    $("craftName").textContent = craft.name;
    setPieces(changed);

    $("aboutName").textContent = craft.name;
    $("aboutDesc").textContent = craft.desc;
    $("aboutNeeds").textContent = needs(craft);
    $("aboutCare").textContent = craft.care || "";
    $("aboutTutorials").href = tutorials(craft.name);
    $("aboutExamples").replaceChildren(...craft.examples.map(text => el("li", {}, text)));
    $("aboutHaiku").textContent = craft.haiku;

    $("back").disabled = past.length === 0;
    paint(!changed);
    updateSaveButton();
    updateTriedButton();
  }

  const needs = craft => `Needs ${LEVELS[craft.level]}. Takes ${TIMES[craft.time]}.`;
  const tutorials = name => "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " tutorial for beginners");

  function newIdea() {
    let pool = matching(chosen());
    if (!pool.length) { // for example, the last untried craft has just been ticked
      $("status").value = "";
      pool = matching(chosen());
      updateOptions();
      toast("That was the last one, so I’m showing every craft that fits");
    }
    show(makeIdea(pickOther(pool, idea && idea.craft)));
  }

  for (const name of PARTS)
    $(name).addEventListener("click", () => {
      const part = name === "theme" && !idea.theme ? "project" : name;
      show(changePart(idea, part), { changed: part });
    });

  $("newIdea").addEventListener("click", newIdea);
  $("sameCraft").addEventListener("click", () => show(makeIdea(idea.craft)));
  $("back").addEventListener("click", () => show(past.pop(), { remember: false }));
  $("copy").addEventListener("click", () => copy(`${idea.craft.name}: ${ideaText(idea)}`, "Idea copied"));
  $("filters").addEventListener("submit", event => event.preventDefault());
  $("filters").addEventListener("change", () => {
    store(FILTER_STORE, chosen());
    updateOptions();
    if (!matching(chosen()).includes(idea.craft)) newIdea();
  });

  /* ---- Artwork (see art.js) ---- */
  function paint(reveal) {
    const canvas = $("art"), box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * scale);
    canvas.height = Math.round(box.height * scale);
    drawArt(canvas, idea.craft.group, ideaText(idea));
    if (!reveal) return;
    replay(canvas, "reveal");
  }
  let artSize = "";
  new ResizeObserver(([entry]) => {
    const size = Math.round(entry.contentRect.width) + "x" + Math.round(entry.contentRect.height);
    if (idea && size !== artSize) paint(false);
    artSize = size;
  }).observe($("art"));

  /* One picture per craft area for the gallery, drawn once and reused. */
  const covers = new Map();
  function cover(group) {
    if (!covers.has(group)) {
      const canvas = el("canvas", { width: 640, height: 640 });
      canvas.setAttribute("aria-hidden", "true");
      drawArt(canvas, group, group, 1.25);
      covers.set(group, canvas);
    }
    return covers.get(group);
  }

  /* ---- Crafts tried ---- */
  const isTried = craft => Boolean(tried[craft.name]);
  const triedCrafts = () => CRAFTS.filter(isTried);

  function today() {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  }
  function readDate(text) {
    const [year, month, day] = text.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  }

  function setTried(next) {
    tried = next;
    store(TRIED_STORE, tried);
    updateOptions();
    updateTriedButton();
    renderProgress();
    renderIndex();
  }
  function markTried(craft, on) {
    const before = tried;
    const next = { ...tried };
    if (on) next[craft.name] = today();
    else delete next[craft.name];
    setTried(next);
    toast(on ? `${craft.name} marked as tried. That’s ${triedCrafts().length} of ${CRAFTS.length}.` : `${craft.name} unmarked`, () => setTried(before));
  }

  function updateTriedButton() {
    if (!idea) return;
    $("tried").textContent = isTried(idea.craft) ? "Tried" : "Mark as tried";
    $("tried").setAttribute("aria-pressed", isTried(idea.craft));
  }
  $("tried").addEventListener("click", () => markTried(idea.craft, !isTried(idea.craft)));

  function renderProgress() {
    const done = triedCrafts(), areas = new Set(done.map(craft => craft.group)).size, total = Object.keys(GROUPS).length;
    $("triedCount").textContent = done.length || "";
    $("progressTitle").textContent = done.length ? `${done.length} of ${CRAFTS.length} crafts tried` : "Your progress";
    $("progressText").textContent = !done.length
      ? `Each patch of this quilt is one of the ${CRAFTS.length} crafts. Mark a craft as tried and its patch is sewn in.`
      : done.length === CRAFTS.length ? "Every patch is sewn in. You have tried them all."
      : `You’ve explored ${areas} of ${total} areas. Each craft you try sews one more patch into the quilt.`;
    $("suggest").hidden = done.length === CRAFTS.length;
    const recent = [...done].sort((a, b) => tried[b.name].localeCompare(tried[a.name])).slice(0, 5);
    $("recent").hidden = !recent.length;
    $("recentList").replaceChildren(...recent.map(craft => {
      const open = el("button", { className: "quiet" }, craft.name);
      open.addEventListener("click", () => openCraft(craft));
      return el("li", {}, open, el("span", {}, readDate(tried[craft.name])));
    }));
    drawQuilt();
  }

  /* One patch per craft, in the order of the gallery: stitched outlines until tried. */
  function drawQuilt() {
    const canvas = $("quilt"), width = canvas.clientWidth;
    if (!width) return;
    const order = Object.keys(GROUPS).flatMap(key => CRAFTS.filter(craft => craft.group === key));
    const columns = Math.max(16, Math.min(40, Math.floor(width / 25))), rows = Math.ceil(order.length / columns);
    const scale = Math.min(window.devicePixelRatio || 1, 2), size = width / columns;
    canvas.style.height = rows * size + "px";
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(rows * size * scale);
    const c = canvas.getContext("2d");
    c.scale(scale, scale);
    order.forEach((craft, i) => {
      const s = size - 2, p = PALETTES[craft.group];
      c.save();
      c.translate((i % columns) * size + 1, Math.floor(i / columns) * size + 1);
      if (isTried(craft)) {
        c.beginPath(); c.rect(0, 0, s, s); c.clip();
        c.translate(s / 2, s / 2); c.rotate((i * 7 % 4) * Math.PI / 2); c.translate(-s / 2, -s / 2);
        c.fillStyle = p[0]; c.fillRect(0, 0, s, s);
        const kind = (i * 5 + 1) % 4;
        if (kind === 0) { shape(c, [[0, 0], [s, 0], [0, s]], p[3]); shape(c, [[0, 0], [s / 2, 0], [0, s / 2]], p[1]); }
        if (kind === 1) { disc(c, 0, 0, s, p[2]); disc(c, 0, 0, s * .66, p[1]); disc(c, 0, 0, s * .33, p[3]); }
        if (kind === 2) { shape(c, [[s / 2, 0], [s, s / 2], [s / 2, s], [0, s / 2]], p[1]); disc(c, s / 2, s / 2, s * .2, p[3]); }
        if (kind === 3) { shape(c, [[0, 0], [s / 2, s / 2], [0, s]], p[2]); shape(c, [[s, 0], [s / 2, s / 2], [s, s]], p[3]); }
      } else {
        c.globalAlpha = .6;
        c.strokeStyle = "#8b8695";
        c.lineWidth = 1;
        c.setLineDash([3, 3]);
        c.strokeRect(1.5, 1.5, s - 3, s - 3);
      }
      c.restore();
    });
  }
  let quiltWidth = 0;
  new ResizeObserver(([entry]) => {
    const width = Math.round(entry.contentRect.width);
    if (width !== quiltWidth) { quiltWidth = width; drawQuilt(); }
  }).observe($("quilt"));

  $("suggest").addEventListener("click", () => {
    $("status").value = "new";
    if (!matching(chosen()).length) for (const key of ["group", "level", "time"]) $(key).value = "";
    updateOptions();
    store(FILTER_STORE, chosen());
    newIdea();
    $("top").scrollIntoView();
  });

  /* ---- Backup ---- */
  $("backup").addEventListener("click", () => copy(JSON.stringify({ app: "creatives-index", tried, saved }), "Backup copied. Paste it somewhere safe."));
  $("restoreOpen").addEventListener("click", () => {
    const open = $("restoreForm").hidden;
    $("restoreForm").hidden = !open;
    $("restoreOpen").setAttribute("aria-expanded", open);
    if (open) $("restoreText").focus();
  });
  $("restoreForm").addEventListener("submit", event => {
    event.preventDefault();
    let data = null;
    try { data = JSON.parse($("restoreText").value.trim()); } catch { /* reported below */ }
    if (data?.app !== "creatives-index") {
      $("restoreError").textContent = "That isn’t a complete backup. Copy all of it, from the first { to the last }, and paste it again.";
      return;
    }
    /* Adds to what is here, so restoring never removes anything. */
    const before = { tried, saved };
    setSaved([...saved, ...cleanSaved(data.saved).filter(item => !saved.some(mine => mine.text === item.text))]);
    setTried({ ...cleanTried(data.tried), ...tried });
    $("restoreError").textContent = $("restoreText").value = "";
    $("restoreForm").hidden = true;
    $("restoreOpen").setAttribute("aria-expanded", false);
    toast("Backup restored", () => { setSaved(before.saved); setTried(before.tried); });
  });

  /* ---- Saved ideas ---- */

  const isSaved = () => saved.some(item => item.text === ideaText(idea));

  function updateSaveButton() {
    $("save").textContent = isSaved() ? "Saved" : "Save";
    $("save").setAttribute("aria-pressed", isSaved());
  }

  function setSaved(next) {
    saved = next;
    store(STORE, saved);
    renderSaved();
    updateSaveButton();
  }

  function renderSaved() {
    $("savedCount").textContent = saved.length || "";
    $("savedEmpty").hidden = saved.length > 0;
    $("copyAll").hidden = $("clear").hidden = saved.length === 0;
    $("savedList").replaceChildren(...saved.map(item => {
      const craft = byName.get(item.craft);
      const box = el("input", { type: "checkbox", checked: Boolean(item.made) });
      box.setAttribute("aria-label", "Made it: " + item.text);
      box.addEventListener("change", () => {
        const on = box.checked;
        setSaved(saved.map(s => (s === item ? { ...s, made: on } : s)));
        if (on && craft && !isTried(craft)) markTried(craft, true);
      });
      const remove = el("button", { className: "quiet" }, "Remove");
      remove.setAttribute("aria-label", "Remove: " + item.text);
      remove.addEventListener("click", () => {
        const before = saved;
        setSaved(saved.filter(s => s !== item));
        toast("Idea removed", () => setSaved(before));
      });
      const row = el("li", { className: item.made ? "made" : "" }, box,
        el("div", {},
          el("p", { className: "text" }, item.text),
          el("p", { className: "meta" }, item.craft + (item.made ? ", made. " : ". "),
            el("a", { href: tutorials(item.craft), target: "_blank", rel: "noopener" }, "Tutorials"))),
        remove);
      row.style.setProperty("--group", craft ? GROUPS[craft.group].color : "#3c3f46");
      return row;
    }));
  }

  $("save").addEventListener("click", () => {
    const text = ideaText(idea);
    if (isSaved()) setSaved(saved.filter(item => item.text !== text));
    else setSaved([{ id: text, craft: idea.craft.name, category: GROUPS[idea.craft.group].name, text }, ...saved]);
  });
  $("copyAll").addEventListener("click", () => copy(saved.map(item => `${item.craft}: ${item.text}`).join("\n\n"), "List copied"));
  $("clear").addEventListener("click", () => {
    const before = saved;
    setSaved([]);
    toast("Saved ideas cleared", () => setSaved(before));
  });

  /* ---- Index of crafts ---- */
  let wasSearching = false;
  function renderIndex() {
    const query = $("search").value.trim().toLowerCase();
    /* Every typed word must begin a word in the craft, ignoring accents. */
    const plain = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const words = plain(query).split(/[^a-z0-9]+/).filter(Boolean);
    const want = { level: $("indexLevel").value, time: $("indexTime").value, status: $("indexStatus").value };
    const open = new Set(wasSearching ? [] : [...$("groups").querySelectorAll("details[open]")].map(block => block.dataset.group));
    wasSearching = words.length > 0;
    const hits = matching(want).filter(craft => {
      const group = GROUPS[craft.group];
      const text = " " + plain(`${craft.name} ${craft.desc} ${group.name} ${group.also || ""}`).replace(/[^a-z0-9]+/g, " ");
      return words.every(word => text.includes(" " + word));
    });
    $("searchEmpty").hidden = hits.length > 0;
    $("groups").replaceChildren(...Object.entries(GROUPS).flatMap(([key, group]) => {
      const crafts = hits.filter(craft => craft.group === key).sort((a, b) => a.name.localeCompare(b.name));
      if (!crafts.length) return [];
      const list = el("ul", {}, ...crafts.map(craft => {
        const box = el("input", { type: "checkbox", className: "tick", checked: isTried(craft) });
        box.setAttribute("aria-label", "Tried " + craft.name);
        box.dataset.craft = craft.name;
        box.addEventListener("change", () => {
          markTried(craft, box.checked);
          [...document.querySelectorAll(".tick")].find(tick => tick.dataset.craft === craft.name)?.focus({ preventScroll: true });
        });
        const button = el("button", {}, el("b", {}, craft.name), el("small", {}, `${craft.desc} ${needs(craft)}`));
        button.addEventListener("click", () => openCraft(craft));
        return el("li", {}, box, button);
      }));
      const done = crafts.filter(isTried).length;
      const count = done ? `${done} of ${crafts.length}` : String(crafts.length);
      const block = el("details", { open: words.length > 0 || open.has(key) }, el("summary", {}, cover(key), el("b", {}, group.name), el("span", {}, count)), list);
      block.dataset.group = key;
      block.style.setProperty("--group", group.color);
      return [block];
    }));
  }
  $("search").addEventListener("input", renderIndex);
  $("indexFilters").addEventListener("change", renderIndex);
  $("indexFilters").addEventListener("submit", event => event.preventDefault());

  function openCraft(craft) {
    show(makeIdea(craft));
    $("top").scrollIntoView();
  }

  /* ---- Small messages ---- */
  let toastTimer;
  function toast(message, undo) {
    $("toast").replaceChildren(message);
    if (undo) {
      const button = el("button", {}, "Undo");
      button.addEventListener("click", () => { undo(); $("toast").classList.remove("show"); });
      $("toast").append(button);
    }
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), undo ? 7000 : 2500);
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      toast(message);
    } catch {
      toast("Your browser blocked copying. Select the text and copy it by hand.");
    }
  }

  /* Bring back the last filters used. */
  const lastFilters = recall(FILTER_STORE) || {};
  for (const key of filters)
    if ([...$(key).options].some(option => option.value === lastFilters[key])) $(key).value = lastFilters[key];

  updateOptions();
  renderSaved();
  renderProgress();
  renderIndex();
  newIdea();
}
