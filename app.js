/* The page: shows ideas, saves them, and lists the crafts. */
{
  const GROUPS = {
    draw:    { name: "Drawing and painting", color: "#7b2436" },
    print:   { name: "Printmaking", color: "#1d2f4f" },
    sculpt:  { name: "Sculpture and land art", color: "#6a4230" },
    clay:    { name: "Ceramics and glass", color: "#1f5560" },
    textile: { name: "Textiles and fibre", color: "#5a2a5c" },
    paper:   { name: "Paper and lettering", color: "#34506a" },
    metal:   { name: "Metal and jewellery", color: "#3c3f46" },
    wood:    { name: "Wood, leather and baskets", color: "#5c3a21" },
    home:    { name: "Home and surface crafts", color: "#7a4712" },
    grow:    { name: "Flowers and growing", color: "#2a4d32" },
    food:    { name: "Food and drink", color: "#7c2f1c" },
    write:   { name: "Writing", color: "#233a63" },
    comics:  { name: "Comics and illustration", color: "#12504f" },
    design:  { name: "Design and code", color: "#264a7a" },
    film:    { name: "Photography and film", color: "#262b38" },
    anim:    { name: "Animation", color: "#2f3a7c" },
    music:   { name: "Music and sound", color: "#3b2f6b" },
    stage:   { name: "Stage and movement", color: "#6e1f3f" },
    body:    { name: "Clothes, hair and make-up", color: "#6f2a5a" },
    games:   { name: "Games, toys and miniatures", color: "#4a4716" }
  };
  const LEVELS = { 1: "little or nothing", 2: "a basic kit", 3: "a workshop or studio" };
  const TIMES = { hour: "about an hour", day: "an afternoon or a day", project: "several days or more" };
  const STORE = "creatives-index-wander-favs"; // unchanged, so ideas saved on the old site still load

  const $ = id => document.getElementById(id);
  const byName = new Map(CRAFTS.map(craft => [craft.name, craft]));

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  /* ---- Filters ---- */
  const filters = ["group", "level", "time"];

  function fillSelect(id, any, options) {
    $(id).append(new Option(any, ""), ...Object.entries(options).map(([value, label]) => new Option(label, value)));
  }
  fillSelect("group", "every craft", Object.fromEntries(Object.entries(GROUPS).map(([key, g]) => [key, g.name.toLowerCase()])));
  fillSelect("level", "any materials", LEVELS);
  fillSelect("time", "any length of time", TIMES);

  const chosen = () => Object.fromEntries(filters.map(key => [key, $(key).value]));
  const matching = want => CRAFTS.filter(craft => filters.every(key => !want[key] || String(craft[key]) === want[key]));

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
    $("aboutCare").textContent = craft.care || "";
    $("aboutTutorials").href = tutorials(craft.name);
    $("aboutExamples").replaceChildren(...craft.examples.map(text => el("li", {}, text)));
    $("aboutHaiku").textContent = craft.haiku;

    $("back").disabled = past.length === 0;
    paint(!changed);
    updateSaveButton();
  }

  const tutorials = name => "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " tutorial for beginners");

  function newIdea() {
    const pool = matching(chosen());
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

  /* ---- Saved ideas ---- */
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(STORE)) || []; } catch { /* private mode: keep in memory */ }
  if (!Array.isArray(saved)) saved = [];

  const isSaved = () => saved.some(item => item.text === ideaText(idea));

  function updateSaveButton() {
    $("save").textContent = isSaved() ? "Saved" : "Save";
    $("save").setAttribute("aria-pressed", isSaved());
  }

  function setSaved(next) {
    saved = next;
    try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch { /* as above */ }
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
      box.addEventListener("change", () => setSaved(saved.map(s => (s === item ? { ...s, made: box.checked } : s))));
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
  function renderIndex() {
    const query = $("search").value.trim().toLowerCase();
    const hits = CRAFTS.filter(craft => `${craft.name} ${craft.desc} ${GROUPS[craft.group].name}`.toLowerCase().includes(query));
    $("searchEmpty").hidden = hits.length > 0;
    $("groups").replaceChildren(...Object.entries(GROUPS).flatMap(([key, group]) => {
      const crafts = hits.filter(craft => craft.group === key).sort((a, b) => a.name.localeCompare(b.name));
      if (!crafts.length) return [];
      const list = el("ul", {}, ...crafts.map(craft => {
        const button = el("button", {}, el("b", {}, craft.name), el("small", {}, craft.desc));
        button.addEventListener("click", () => {
          show(makeIdea(craft));
          $("top").scrollIntoView();
        });
        return el("li", {}, button);
      }));
      const block = el("details", { open: query !== "" }, el("summary", {}, cover(key), el("b", {}, group.name), el("span", {}, String(crafts.length))), list);
      block.style.setProperty("--group", group.color);
      return [block];
    }));
  }
  $("search").addEventListener("input", renderIndex);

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

  updateOptions();
  renderSaved();
  renderIndex();
  newIdea();
}
