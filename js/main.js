/* ============================================================
   Danny Fetter - unified map site - behavior
   Vanilla JS. The page fully works without it (static SVG
   coordinates + the plain list); this adds a lightweight force
   layout, timeline-aware edge rendering, hover highlighting,
   keyboard support, and the detail panel.
   ============================================================ */
(function () {
  "use strict";

  // ---- node detail data (voice of record: approved README + resume, honestly framed) ----
  var DETAILS = {
    companion: {
      kicker: "THE FULL STORY",
      title: "The path here",
      status: "Who I am, and the road that led to everything on this map.",
      body: [
        "I've been making my own things as long as I can remember: as a kid I made my own comic books, tried to do my own skate tricks my own way, and tried to invent as much as I could in random scattered creative pursuits - until music became the forefront. Code was hiding in there the whole time: I used to code on Neopets a lot as a kid and loved every minute of it.",
        "Then about a decade of writing, producing, DJing, and mixing, mostly solo - until game audio came along and pointed back at the systems. Game audio led to the code: the systems under the sound were the part I liked most, the ones that take complexity and hand people simplicity. Music does that too, and comics work the same way; but code is the more enveloping system - it uses everything I already love: the strategy and resource management I've carried since childhood, from card games to mixing consoles. Code led to freelance EPK work, which led to SNHU, and all of it fed this. I am driven to create out of an insatiable need to give people the ability to capture their own drive and find inspiration in what I make. That drive has changed lanes but never stopped chasing the same goal: to give people more opportunities to discover and meet the best versions of themselves.",
        "I tried hosted AI models first, and they gave me answers. The problem is that answers don't teach. Cramming gets you through a test; real understanding takes pattern, time, and structure. So I built Vault University: a local AI system that creates custom courses. You pick the topic, and your AI agent becomes a readily available tutor and professor - structured courses and topics for almost nothing. The point is a system that compounds what I've learned: long-term memory across every topic I study, corrections logged so they change how it works, and a structure that builds on itself.",
        "Running it taught me technically - SQL and database work in practice instead of on paper, backups after crashes, systems design. But the bigger lesson is thinking: I'm constantly paying attention to what the AI has in its context versus what I need to provide to give it the full picture. That skill sharpens how I think in general - tracking everything, problem-solving, seeing the scope. Working with it feels like mixing on a console while managing a Yu-Gi-Oh game and tracking my own thoughts, all at once - and that is exactly the kind of problem I want to solve. The whole path points one direction: giving people who don't always have access to education a solid way to help themselves learn, customized to them - the same drive underneath every project on this map."
      ],
      meta: "This is the profile story - the person behind the map. For what Vault University actually is, open its own node.",
      links: [
        { label: "What Vault University is (open the system node)", open: "vaultu" }
      ]
    },

    vaultu: {
      kicker: "THE SYSTEM",
      title: "Vault University",
      status: "Status: active, personal, running on my own hardware since January.",
      body: [
        "Vault University is a local AI system that creates custom courses. You pick the topic, and your AI agent becomes a readily available tutor and professor - structured courses and topics for almost nothing. I tried hosted AI models first, and they gave me answers. The problem is that answers don't teach: cramming gets you through a test, real understanding takes pattern, time, and structure.",
        "The point is a system that compounds what I've learned: long-term memory across every topic I study, corrections logged so they change how it works, and a structure that builds on itself. It runs entirely on my own hardware, for free, without renting it back.",
        "Running it taught me technically - SQL and database work in practice instead of on paper, backups after crashes, systems design. But the bigger lesson is thinking: I'm constantly paying attention to what the AI has in its context versus what I need to provide to give it the full picture. That skill sharpens how I think in general - tracking everything, problem-solving, seeing the scope.",
        "The whole point points one direction: giving people who don't always have access to education a solid way to help themselves learn, customized to them. The goal is to roll it out so other people can run the same system on their own hardware - especially people who don't always have access to the tools to success."
      ],
      meta: "Grew out of my SNHU CS coursework and the AstroBeatLab build; the memory tool node is its early context-engineering practice.\nTies to school: SQL, database work, and systems design learned in practice while building it.",
      links: [
        { label: "Email about this project", href: "mailto:danny-fetter@outlook.com" }
      ]
    },

    school: {
      kicker: "COURSEWORK",
      title: "SNHU: degree and coursework",
      status: "A.S. Computer Science, achieved 2026 with Honors. B.S. Computer Science, expected 2028.",
      body: [
        "Southern New Hampshire University, computer science. President's List Fall 2024; Honor Roll across multiple terms, 2024-2026.",
        "Coursework evidence: CS320 Test Automation and QA, Data Structures and Analysis, Systems Analysis and Design, Object-Oriented Design, Software Engineering, Operating Systems.",
        "Earlier: Diploma of Audio Technology from SAE, earned 2015 - the audio foundation the whole story starts from."
      ],
      meta: "School, grouped and labeled as such. The coursework is the evidence beside the projects on this map.",
      links: [
        { label: "SNHU merits: the full awards list (meritpages.com)", href: "https://meritpages.com/dfetter" }
      ]
    },

    astro: {
      kicker: "NODE: MUSIC TO CODE",
      title: "AstroBeatLab",
      status: "Status: shipped 2025-2026. Live world on Meta Horizon, playable on web, VR, and mobile.",
      body: [
        "A rhythm game in Meta Horizon Worlds where players sequence music with their own hands. Parsed extensive platform documentation with AI-assisted research, then implemented the core TypeScript logic independently.",
        "Built a real-time, beat-synchronized 25-pad loop system with live control logic and state management. Designed multiplayer network interactions, an inventory system, and UI for immersive collaboration.",
        "Managed the full development lifecycle: task planning, scripting, testing, and deployment. Published and maintained a live world on Meta Horizon. Horizon later moved to mobile-only, so the game sits where it is: it still plays fine, and turning it into a mobile game was never the point."
      ],
      meta: "Ties to school: built while completing the A.S. in computer science.\nTies to work: the music-to-code path - the decade in audio taught me systems thinking by turning complexity into something people could just play.",
      links: [
        { label: "play it free (Meta Horizon)", href: "https://horizon.meta.com/world/23950032601329826" },
        { label: "github.com/Astraspire/AstroBeatLab", href: "https://github.com/Astraspire/AstroBeatLab" }
      ]
    },

    memory: {
      kicker: "NODE: MEMORY TOOLING",
      title: "AI Memory Controller",
      status: "Status: 2025 to present, personal. Python. Repo: memory_tool_owui.",
      body: [
        "A custom memory tool for small local models. On my limited hardware back then - 4B and 9B parameter models - the built-in memory in my version of Open WebUI was overcomplicated for them, and they struggled to save memory in a consistent format. So I designed a simpler scoring system: vector similarity (cosine and Jaccard scores) to audit, rank, and recall prior context and inject it into prompts. That is as far as my design goes - the rest runs on Open WebUI's infrastructure.",
        "I coded it with Perplexity at the time, on a more limited system, and used it to power what I called the Sandman functions: nightly automated runs that reviewed saved memories and directives against past chat history and wrote entries of what went well, what went bad, and what was open to work on. A separate audit model then read those notes, and I injected them back as system prompt filters. It kept small models consistent in a way the built-in system didn't.",
        "The design goal was reach, not novelty: a memory layer low-parameter models can actually use, including people on older versions of Open WebUI. I've since transitioned to the newer built-in memory system; the tool stands as the piece I built for the models that struggled."
      ],
      meta: "Honest framing: the scoring and audit design is mine; the coding was done with Perplexity, and everything else runs on Open WebUI infrastructure.\nTies to work: the Sandman audits were early context-engineering practice - the habit of reviewing and refining what the AI keeps in context carried into Vault University.",
      links: [
        { label: "github.com/Astraspire/memory_tool_owui", href: "https://github.com/Astraspire/memory_tool_owui" }
      ]
    },

    contact: {
      kicker: "NODE: THE OPEN DOOR",
      title: "Your project here",
      status: "Status: open. New projects, collaboration, and the right job.",
      body: [
        "Every node on this map is an example of how I work: I take a complicated thing, design the system around it, and ship it - then keep it running. A rhythm game with live state management, a memory tool for small models, client sites on AWS, a degree finished with Honors. That is the track record.",
        "What I'm looking for next is simple: work where I can build and ship things that help people. A project that needs a builder, a team that needs someone who finishes what they start, or a job where systems thinking is the point - any of those, the door is open.",
        "If something on this map lines up with what you need, reach out. I take corrections seriously, I'm calm under deadlines, and I don't leave things half-built."
      ],
      meta: "This node exists because the map should end where a conversation starts.",
      links: [
        { label: "Email: danny-fetter@outlook.com", href: "mailto:danny-fetter@outlook.com" },
        { label: "github.com/Astraspire", href: "https://github.com/Astraspire" },
        { label: "linkedin.com/in/danny-fetter", href: "https://linkedin.com/in/danny-fetter" },
        { label: "Handshake profile", href: "https://app.joinhandshake.com/profiles/dfetter" }
      ]
    },

    freelance: {
      kicker: "NODE: 2020-2023",
      title: "Freelance web work",
      status: "Status: complete. Real client history, honestly sized.",
      body: [
        "Electronic press kits and small client sites, solo, start to finish, 2020 to 2023. It started with EPKs for my own music projects, then branched out to clients I had worked with in music.",
        "Responsive artist EPK and portfolio sites using HTML/CSS and lightweight JavaScript, with audio playback integrated and AWS cloud deployment and updates handled. That includes my own freelance portfolio site, Langis Wolf Dev, advertising EPK design, game-audio engineering, and DJ services.",
        "That work is what pushed me back to school. The unglamorous reps that led to the degree."
      ],
      meta: "Ties to timeline: preceded school; the client work motivated enrolling at SNHU.",
      links: [
        { label: "github.com/Astraspire/EPK", href: "https://github.com/Astraspire/EPK" },
        { label: "github.com/Astraspire/LwDevWeb", href: "https://github.com/Astraspire/LwDevWeb" }
      ]
    },

    audio: {
      kicker: "NODE: 2015 AND BEFORE",
      title: "Audio roots",
      status: "Status: foundation. DSA Diploma of Audio Technology, SAE, 2015.",
      body: [
        "About a decade in music before the code: writing, producing, DJing, and mixing, mostly solo, plus touring the northeast. SAE's Diploma of Audio Technology (2015) is the formal piece of that world.",
        "Game audio came next, and it opened the door back to building: chasing it meant chasing the systems under the sound - the ones that take complexity and hand people simplicity. Those systems turned out to be old friends. I used to code on Neopets a lot as a kid and loved every minute of it; that early spark came back through the game audio work, and HTML coding became the path from there: EPK freelance work, then SNHU."
      ],
      meta: "Ties to timeline: the first stretch of the main path - music, then game audio, then the HTML revival. Everything downstream grew out of this decade.",
      links: []
    },

    letsmath: {
      kicker: "NODE: SIDE EXPERIMENT",
      title: "LetsMath Study Buddy",
      status: "Status: 2024. A personal AI experiment, kept on the map for honesty.",
      body: [
        "A free, self-contained web app for studying pre-calc and calculus fundamentals, with flashcards and quizzes - the first seed of the idea that became Vault University: learning software built around my own topics.",
        "Honest framing: I planned it and documented what I wanted, but the application itself was built by Perplexity. It was my first AI-assisted build - an experiment to see what AI could do while making something useful for my own studies, and a first lesson in structured prompting and verification workflows."
      ],
      meta: "Ties to timeline: a 2024 side study experiment, alongside school. It predates Vault University and showed what structured, topic-driven learning software could look like.",
      links: [
        { label: "github.com/Astraspire/LetsMath_StudyBuddy", href: "https://github.com/Astraspire/LetsMath_StudyBuddy" }
      ]
    }
  };

  var EDGE_MAP = {}; // nodeId -> [edge group elements touching it]
  var NODE_IDS = [];

  var map = document.getElementById("map");
  var panel = document.getElementById("panel");
  var panelTitle = document.getElementById("panel-title");
  var panelKicker = document.getElementById("panel-kicker");
  var panelBody = document.getElementById("panel-body");
  var panelMeta = document.getElementById("panel-meta");
  var panelLinks = document.getElementById("panel-links");
  var panelClose = document.getElementById("panel-close");
  var lastTrigger = null;

  if (!map || !panel) return;

  var VB_W = 1200;
  var VB_H = 680;

  // ---- physics config (plain vanilla, no library) ----
  // Per-tier radii: collision, containment, and edge anchoring all use these.
  var TIER_RADIUS = { spine: 62, primary: 52, secondary: 42, small: 30 };
  var LABEL_DROP  = { spine: 82, primary: 72, secondary: 62, small: 50 };
  var EDGE_PAD    = 8;   // extra gap where an edge meets a node (arrowhead room)
  var REPULSION   = 42000; // Coulomb-ish constant for pairwise repulsion
  var SPRING_K    = 0.006; // weak attraction along edges toward rest length
  var CENTER_K    = 0.0015;// very weak pull toward home seed (keeps composition)
  var DAMPING     = 0.86;
  var MAX_V       = 1.6;
  var AMBIENT_AMP  = 0.015; // gentle per-tick wander while idle

  // ---- read static markup as the seed layout (also the no-JS layout) ----
  var nodeEls = [];
  var state = {}; // id -> {x, y, vx, vy, r, seedX, seedY, el, tier}

  var nodeGroups = map.querySelectorAll(".node[data-node]");
  nodeGroups.forEach(function (g) {
    var id = g.getAttribute("data-node");
    if (NODE_IDS.indexOf(id) === -1) NODE_IDS.push(id);
    var t = g.getAttribute("transform") || "translate(0,0)";
    var m = t.match(/translate\(\s*([-\d.]+)[ ,]+([-\d.]+)/);
    var sx = m ? parseFloat(m[1]) : VB_W / 2;
    var sy = m ? parseFloat(m[2]) : VB_H / 2;
    var tier = g.getAttribute("data-tier") || "primary";
    state[id] = {
      el: g, tier: tier,
      x: sx, y: sy, vx: 0, vy: 0,
      seedX: sx, seedY: sy,
      r: TIER_RADIUS[tier] || 42
    };
    nodeEls.push(g);
  });

  // ---- edges ----
  var edgeGroups = map.querySelectorAll(".edge-g");
  edgeGroups.forEach(function (g) {
    var from = g.getAttribute("data-from");
    var to = g.getAttribute("data-to");
    g._line = g.querySelector(".edge");
    g._label = g.querySelector(".edge-label");
    g._label.textContent = g.getAttribute("data-label") || "";
    [from, to].forEach(function (id) {
      if (!EDGE_MAP[id]) EDGE_MAP[id] = [];
      EDGE_MAP[id].push(g);
    });
    // arrowheads: direction comes from the from->to node order in the markup
    if (!g._line.getAttribute("marker-end")) {
      g._line.setAttribute("marker-end", "url(#arrow)");
    }
  });

  // ---- physics step: repulsion + edge springs + weak centering + bounds ----
  function physicsStep(wander) {
    var ids = NODE_IDS;
    var i, j, a, b, dx, dy, dist2, dist, force, f;

    // pairwise repulsion (O(n^2); n = 8, trivial cost)
    for (i = 0; i < ids.length; i++) {
      for (j = i + 1; j < ids.length; j++) {
        a = state[ids[i]]; b = state[ids[j]];
        dx = a.x - b.x; dy = a.y - b.y;
        dist2 = dx * dx + dy * dy;
        if (dist2 < 0.01) { dx = (Math.random() - 0.5); dy = (Math.random() - 0.5); dist2 = 1; }
        dist = Math.sqrt(dist2);
        force = REPULSION / dist2;
        // hard collision: extra push when closer than radii sum + gap
        var minDist = a.r + b.r + 24;
        if (dist < minDist) force += (minDist - dist) * 0.5;
        f = force / dist;
        a.vx += dx * f; a.vy += dy * f;
        b.vx -= dx * f; b.vy -= dy * f;
      }
    }

    // weak attraction along edges toward a rest length
    edgeGroups.forEach(function (g) {
      var a = state[g.getAttribute("data-from")];
      var b = state[g.getAttribute("data-to")];
      if (!a || !b) return;
      var dx = b.x - a.x, dy = b.y - a.y;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var rest = (a.r + b.r) * 2.2 + 60;
      var force = (dist - rest) * SPRING_K;
      var fx = (dx / dist) * force, fy = (dy / dist) * force;
      a.vx += fx; a.vy += fy;
      b.vx -= fx; b.vy -= fy;
    });

    // gentle pull back toward the seed layout + bounded wander
    ids.forEach(function (id) {
      var n = state[id];
      n.vx += (n.seedX - n.x) * CENTER_K;
      n.vy += (n.seedY - n.y) * CENTER_K;
      if (wander) {
        n.vx += (Math.random() - 0.5) * AMBIENT_AMP * 60 * 0.02;
        n.vy += (Math.random() - 0.5) * AMBIENT_AMP * 60 * 0.02;
      }
    });

    // integrate: damping, speed cap, boundary containment
    ids.forEach(function (id) {
      var n = state[id];
      n.vx *= DAMPING; n.vy *= DAMPING;
      var sp = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
      if (sp > MAX_V) { n.vx = (n.vx / sp) * MAX_V; n.vy = (n.vy / sp) * MAX_V; }
      n.x += n.vx; n.y += n.vy;

      // keep nodes (including their label space) inside the viewBox
      var padX = n.r + 30;
      var padTop = n.r + 30;
      var padBottom = n.r + (LABEL_DROP[n.tier] || 60);
      if (n.x < padX) { n.x = padX; n.vx = Math.abs(n.vx) * 0.5; }
      if (n.x > VB_W - padX) { n.x = VB_W - padX; n.vx = -Math.abs(n.vx) * 0.5; }
      if (n.y < padTop) { n.y = padTop; n.vy = Math.abs(n.vy) * 0.5; }
      if (n.y > VB_H - padBottom) { n.y = VB_H - padBottom; n.vy = -Math.abs(n.vy) * 0.5; }
    });
  }

  function render() {
    var ids = NODE_IDS;
    ids.forEach(function (id) {
      var n = state[id];
      n.el.setAttribute("transform", "translate(" + n.x.toFixed(1) + "," + n.y.toFixed(1) + ")");
    });
    edgeGroups.forEach(function (g) {
      var a = state[g.getAttribute("data-from")];
      var b = state[g.getAttribute("data-to")];
      if (!a || !b) return;
      var dx = b.x - a.x, dy = b.y - a.y;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / dist, uy = dy / dist;
      var x1 = a.x + ux * (a.r + 4);
      var y1 = a.y + uy * (a.r + 4);
      var x2 = b.x - ux * (b.r + EDGE_PAD + 6);
      var y2 = b.y - uy * (b.r + EDGE_PAD + 6);
      g._line.setAttribute("x1", x1.toFixed(1));
      g._line.setAttribute("y1", y1.toFixed(1));
      g._line.setAttribute("x2", x2.toFixed(1));
      g._line.setAttribute("y2", y2.toFixed(1));
      // label at midpoint, nudged off the line
      var mx = (x1 + x2) / 2 - uy * 10;
      var my = (y1 + y2) / 2 + ux * 10;
      g._label.setAttribute("x", mx.toFixed(1));
      g._label.setAttribute("y", my.toFixed(1));
      g._label.setAttribute("text-anchor", "middle");
    });
  }

  // ---- reduced motion: settle to a static computed layout, then stop ----
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var running = false;
  var rafId = null;

  function settle(n) {
    for (var i = 0; i < n; i++) physicsStep(false);
    render();
  }

  function tick() {
    if (!running) return;
    physicsStep(true); // gentle wander so nodes drift like the border environment
    render();
    rafId = window.requestAnimationFrame(tick);
  }

  function startMotion() {
    if (running || reducedMotion) return;
    running = true;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopMotion() {
    running = false;
    if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
  }

  // Pause drifting while the tab is hidden (performant, no wasted frames).
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopMotion();
    else startMotion();
  });

  // ---- responsive: reseed from static markup proportions, recompute on resize ----
  var seedPositions = {}; // fraction of viewBox, captured once at load
  nodeEls.forEach(function (g) {
    var id = g.getAttribute("data-node");
    seedPositions[id] = { fx: state[id].seedX / VB_W, fy: state[id].seedY / VB_H };
  });

  // The viewBox is fixed (0 0 1200 680) and the SVG scales via CSS, so the
  // internal coordinate space never changes on resize. Still, per the brief,
  // recompute on resize: re-run the settle so spacing re-adapts, and adjust
  // the viewBox aspect for narrow screens so nodes are not cramped.
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      var w = map.clientWidth || 1;
      // On narrow screens give the map a taller viewBox so nodes get room.
      var vbH = w < 700 ? Math.round(VB_W / Math.max(0.8, w / 480)) : VB_H;
      vbH = Math.max(VB_H, Math.min(1400, vbH));
      map.setAttribute("viewBox", "0 0 " + VB_W + " " + vbH);
      // Rescale seed positions into the new height band.
      NODE_IDS.forEach(function (id) {
        var s = seedPositions[id];
        state[id].seedY = s.fy * vbH;
      });
      settle(reducedMotion ? 300 : 90);
    }, 150);
  });

  // ---- highlight helpers ----
  function highlight(id) {
    map.classList.add("has-focus");
    var connected = {};
    connected[id] = true;
    (EDGE_MAP[id] || []).forEach(function (edge) {
      connected[edge.getAttribute("data-from")] = true;
      connected[edge.getAttribute("data-to")] = true;
    });
    nodeEls.forEach(function (n) {
      n.classList.toggle("dimmed", !connected[n.getAttribute("data-node")]);
    });
    edgeGroups.forEach(function (edge) {
      var touches = edge.getAttribute("data-from") === id || edge.getAttribute("data-to") === id;
      edge.classList.toggle("lit", touches);
      edge.classList.toggle("dimmed", !touches);
      if (touches) edge._line.setAttribute("marker-end", "url(#arrowLit)");
      else edge._line.setAttribute("marker-end", "url(#arrow)");
    });
  }

  function clearHighlight() {
    map.classList.remove("has-focus");
    nodeEls.forEach(function (n) { n.classList.remove("dimmed"); n.classList.remove("active"); });
    edgeGroups.forEach(function (edge) {
      edge.classList.remove("lit"); edge.classList.remove("dimmed");
      edge._line.setAttribute("marker-end", "url(#arrow)");
    });
  }

  // ---- panel ----
  function el(tag, text) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function openPanel(id, trigger) {
    var data = DETAILS[id];
    if (!data) return;
    lastTrigger = trigger || null;

    panelKicker.textContent = data.kicker;
    panelTitle.textContent = data.title;

    panelBody.textContent = "";
    data.body.forEach(function (para) {
      panelBody.appendChild(el("p", para));
    });

    panelMeta.textContent = data.meta + "\n\n" + data.status;

    panelLinks.textContent = "";
    data.links.forEach(function (link) {
      if (link.open) {
        var btn = el("button", link.label);
        btn.type = "button";
        btn.className = "node-link";
        btn.addEventListener("click", function () { openPanel(link.open, btn); });
        panelLinks.appendChild(btn);
        return;
      }
      var a = el("a", link.label);
      a.href = link.href;
      if (link.href.indexOf("http") === 0) {
        a.rel = "noopener";
        a.target = "_blank";
      }
      panelLinks.appendChild(a);
    });
    if (data.links.length === 0) {
      panelLinks.appendChild(el("span", "(no repo for this node)"));
    }

    panel.hidden = false;
    // force a frame so the transition runs from off-screen
    void panel.offsetWidth;
    panel.classList.add("open");
    panelClose.focus();

    nodeEls.forEach(function (n) {
      n.classList.toggle("active", n.getAttribute("data-node") === id);
    });
    highlight(id);
  }

  function closePanel() {
    panel.classList.remove("open");
    clearHighlight();
    var restoreTo = lastTrigger;
    lastTrigger = null;
    window.setTimeout(function () {
      if (!panel.classList.contains("open")) panel.hidden = true;
    }, 350);
    if (restoreTo && typeof restoreTo.focus === "function") restoreTo.focus();
  }

  // ---- wiring: map nodes ----
  nodeEls.forEach(function (n) {
    var id = n.getAttribute("data-node");
    n.addEventListener("click", function () { openPanel(id, n); });
    n.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        openPanel(id, n);
      }
    });
    n.addEventListener("mouseenter", function () { highlight(id); });
    n.addEventListener("mouseleave", function () { if (!panel.classList.contains("open")) clearHighlight(); });
    n.addEventListener("focus", function () { highlight(id); });
    n.addEventListener("blur", function () { if (!panel.classList.contains("open")) clearHighlight(); });
  });

  // ---- wiring: any button that opens a panel (project list, origin corner) ----
  document.querySelectorAll(".node-link[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-open");
      var nodeEl = map.querySelector('.node[data-node="' + id + '"]');
      openPanel(id, nodeEl || btn);
    });
  });

  panelClose.addEventListener("click", closePanel);

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && panel.classList.contains("open")) closePanel();
  });

  // ---- boot ----
  if (reducedMotion) {
    // Static fallback: compute a settled layout once, no animation loop.
    settle(400);
  } else {
    settle(60); // pre-tangle before first paint
    startMotion();
  }
})();