/* =========================================================
   1. PIXEL STICKERS
   ========================================================= */
const PALETTE = {
    K: "#1a1a1a", // black outline
    W: "#ffffff", // white
    Y: "#ffd84d", // yellow
    y: "#fff0a0", // light yellow
    G: "#6cc24a", // green
    B: "#4fb3e8", // blue
    b: "#bfe8fa", // light blue
    R: "#ff6b5b", // red
    O: "#f5a623", // orange
    S: "#c9ccd1"  // silver grey
};

const SPRITES = {
    heart: [
        ".KKK.KKK.",
        "KRRRKRRRK",
        "KRWRRRRRK",
        "KRRRRRRRK",
        ".KRRRRRK.",
        "..KRRRK..",
        "...KRK...",
        "....K...."
    ],
    sparkle: [
        "....B....",
        "....B....",
        "...BBB...",
        "BBBBbBBBB",
        "...BBB...",
        "....B....",
        "....B...."
    ],
    cursor: [
        "K..........",
        "KK.........",
        "KWK........",
        "KWWK.......",
        "KWWWK......",
        "KWWWWK.....",
        "KWWWWWK....",
        "KWWWWWWK...",
        "KWWWWWWWK..",
        "KWWWWWKKKKK",
        "KWWKWWK....",
        "KWK.KWWK...",
        "KK..KWWK...",
        "K....KWWK..",
        ".....KWWK..",
        "......KK..."
    ],
    coin: [
        "...KKKK...",
        "..KYYYYK..",
        ".KYyyYYYK.",
        "KYyYYYYYYK",
        "KYyYYYYYYK",
        "KYYYYYYYOK",
        "KYYYYYYYOK",
        ".KYYYYOOK.",
        "..KOOOOK..",
        "...KKKK..."
    ],
    computer: [
        ".KKKKKKKKKK.",
        "KWWWWWWWWWWK",
        "KWbbbbbbbbWK",
        "KWbbKbbKbbWK",
        "KWbbbbbbbbWK",
        "KWbKbbbbKbWK",
        "KWbbKKKKbbWK",
        "KWWWWWWWWWWK",
        "KSSSSSSSSSSK",
        ".KKKKKKKKKK."
    ],
    folder: [
        "." + "K".repeat(6) + ".".repeat(9),
        "K" + "Y".repeat(6) + "K".repeat(8) + ".",
        "K" + "Y".repeat(14) + "K",
        "KY" + "y".repeat(12) + "YK",
        "KY" + "y".repeat(12) + "YK",
        "KY" + "y".repeat(12) + "YK",
        "KY" + "y".repeat(12) + "YK",
        "K" + "Y".repeat(14) + "K",
        "." + "K".repeat(14) + "."
    ],
    floppy: [
        "K".repeat(13),
        "KBBK" + "S".repeat(5) + "KBBK",
        "KBBK" + "S".repeat(5) + "KBBK",
        "KBBK" + "S".repeat(5) + "KBBK",
        "K" + "B".repeat(11) + "K",
        "K" + "B".repeat(11) + "K",
        "KB" + "W".repeat(9) + "BK",
        "KBW" + "K".repeat(7) + "WBK",
        "KB" + "W".repeat(9) + "BK",
        "KBW" + "K".repeat(7) + "WBK",
        "KB" + "W".repeat(9) + "BK",
        "K" + "B".repeat(11) + "K",
        "K".repeat(13)
    ]
};

function drawSprite(rows, scale) {
    let rects = "";
    rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
            if (PALETTE[ch]) {
                rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PALETTE[ch]}"/>`;
            }
        });
    });
    const w = rows[0].length;
    const h = rows.length;
    return `<svg width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

document.querySelectorAll("[data-sprite]").forEach(el => {
    const rows = SPRITES[el.dataset.sprite];
    el.innerHTML = drawSprite(rows, Number(el.dataset.scale) || 6);
});


/* =========================================================
   2. DRAGGABLE STICKERS + RETRO WINDOW CONTROLS
   ========================================================= */
let topLayer = 10;
const heroEl = document.querySelector(".hero");
const resetStickersBtn = document.getElementById("resetStickers");
const buildingWin = document.getElementById("buildingWin");
const closeBuildingWin = document.getElementById("closeBuildingWin");

function showPop(el, msg) {
    if (!heroEl || !msg) return;
    const pop = document.createElement("div");
    pop.className = "sticker-pop";
    pop.textContent = msg;
    pop.style.left = (el.offsetLeft + el.offsetWidth / 2) + "px";
    pop.style.top = Math.max(8, el.offsetTop - 16) + "px";
    heroEl.appendChild(pop);
    setTimeout(() => pop.remove(), 920);
}

document.querySelectorAll(".sticker").forEach(el => {
    let offsetX = 0;
    let offsetY = 0;
    let startX = 0;
    let startY = 0;
    let dragging = false;

    el.addEventListener("pointerdown", e => {
        if (e.target.closest("button")) return;
        const hero = el.parentElement.getBoundingClientRect();
        const left = el.offsetLeft;
        const top = el.offsetTop;

        el.style.left = left + "px";
        el.style.top = top + "px";
        el.style.right = "auto";
        el.style.bottom = "auto";

        offsetX = e.clientX - hero.left - left;
        offsetY = e.clientY - hero.top - top;
        startX = e.clientX;
        startY = e.clientY;

        dragging = true;
        el.setPointerCapture(e.pointerId);
        el.style.zIndex = ++topLayer;
        el.classList.add("dragging");
    });

    el.addEventListener("pointermove", e => {
        if (!dragging) return;
        const hero = el.parentElement.getBoundingClientRect();
        el.style.left = (e.clientX - hero.left - offsetX) + "px";
        el.style.top = (e.clientY - hero.top - offsetY) + "px";
        if (resetStickersBtn) resetStickersBtn.hidden = false;
    });

    const stopDrag = e => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove("dragging");
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < 6 && el.dataset.toast) {
            showPop(el, el.dataset.toast);
        }
    };
    el.addEventListener("pointerup", stopDrag);
    el.addEventListener("pointercancel", stopDrag);
});

if (closeBuildingWin && buildingWin) {
    closeBuildingWin.addEventListener("click", () => {
        buildingWin.style.display = "none";
        if (resetStickersBtn) resetStickersBtn.hidden = false;
    });
}

if (resetStickersBtn) {
    resetStickersBtn.addEventListener("click", () => {
        document.querySelectorAll(".sticker").forEach(el => {
            el.style.left = "";
            el.style.top = "";
            el.style.right = "";
            el.style.bottom = "";
            el.style.zIndex = "";
            el.style.display = "";
        });
        resetStickersBtn.hidden = true;
    });
}

const BUILDING_FEED = [
    ["PulseQueue", "Redis Streams + TS"],
    ["QueryLens", "Postgres + FastAPI"],
    ["VaultGate", "Redis Lua + RBAC"],
    ["ASL Translator", "OpenCV + scikit-learn"]
];
let feedIdx = 0;
const buildingTarget = document.getElementById("buildingTarget");
const buildingSub = document.getElementById("buildingSub");
if (buildingTarget && buildingSub) {
    setInterval(() => {
        feedIdx = (feedIdx + 1) % BUILDING_FEED.length;
        buildingTarget.textContent = BUILDING_FEED[feedIdx][0];
        buildingSub.textContent = BUILDING_FEED[feedIdx][1];
    }, 4000);
}


/* =========================================================
   3. TECH STACK TILES + CATEGORY FILTERS
   ========================================================= */
const STACK = [
    ["Python", "python/python-original", "aiml"],
    ["OpenCV", "opencv/opencv-original", "aiml"],
    ["scikit-learn", "scikitlearn/scikitlearn-original", "aiml"],
    ["Pandas", "pandas/pandas-original", "aiml"],
    ["NumPy", "numpy/numpy-original", "aiml"],
    ["Jupyter", "jupyter/jupyter-original", "aiml"],
    ["TypeScript", "typescript/typescript-original", "backend"],
    ["FastAPI", "fastapi/fastapi-original", "backend"],
    ["PostgreSQL", "postgresql/postgresql-original", "backend"],
    ["Redis", "redis/redis-original", "backend"],
    ["Node.js", "nodejs/nodejs-original", "backend"],
    ["Java", "java/java-original", "backend"],
    ["Next.js", "nextjs/nextjs-original", "frontend"],
    ["React", "react/react-original", "frontend"],
    ["JavaScript", "javascript/javascript-original", "frontend"],
    ["HTML5", "html5/html5-original", "frontend"],
    ["CSS3", "css3/css3-original", "frontend"],
    ["Figma", "figma/figma-original", "frontend"],
    ["Google Cloud", "googlecloud/googlecloud-original", "tools"],
    ["Git", "git/git-original", "tools"],
    ["GitHub", "github/github-original", "tools"],
    ["VS Code", "vscode/vscode-original", "tools"]
];

const stackGrid = document.getElementById("stackGrid");
function renderStack(filter = "all") {
    if (!stackGrid) return;
    stackGrid.innerHTML = "";
    STACK.filter(([, , cat]) => filter === "all" || cat === filter).forEach(([name, path]) => {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.innerHTML =
            `<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}.svg" alt="${name}">` +
            `<span>${name}</span>`;
        stackGrid.appendChild(tile);
    });
}
renderStack("all");

document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderStack(btn.dataset.filter);
    });
});


/* =========================================================
   4. TIMELINE: the green line grows as you scroll
   ========================================================= */
const timeline = document.querySelector(".timeline");
const fill = document.querySelector(".timeline-fill");
const items = document.querySelectorAll(".t-item");

function updateTimeline() {
    if (!timeline || !fill) return;
    const rect = timeline.getBoundingClientRect();
    const trigger = window.innerHeight * 0.55;

    let progress = (trigger - rect.top) / rect.height;
    progress = Math.min(Math.max(progress, 0), 1);
    fill.style.height = progress * 100 + "%";

    items.forEach(item => {
        item.classList.toggle("active", item.getBoundingClientRect().top < trigger);
    });
}

window.addEventListener("scroll", updateTimeline, { passive: true });
window.addEventListener("resize", updateTimeline);
updateTimeline();


/* =========================================================
   5. EMAIL COPY + FOOTER YEAR
   ========================================================= */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const copyEmailBtn = document.getElementById("copyEmailBtn");
const copyBadge = document.getElementById("copyBadge");
if (copyEmailBtn && copyBadge) {
    copyEmailBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText("abhilashawork22@gmail.com");
            copyBadge.textContent = "COPIED!";
            setTimeout(() => { copyBadge.textContent = "COPY"; }, 1800);
        } catch {
            window.location.href = "mailto:abhilashawork22@gmail.com";
        }
    });
}


/* =========================================================
   6. RESUME & PROJECT SPECS POP-UPS
   ========================================================= */
const resumeBtn = document.getElementById("resumeBtn");
const resumeModal = document.getElementById("resumeModal");
const resumeFrame = document.getElementById("resumeFrame");

function openResume() {
    if (!resumeFrame.getAttribute("src")) {
        resumeFrame.setAttribute("src", "resume.pdf");
    }
    resumeModal.classList.add("open");
    resumeModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
}

function closeResume() {
    resumeModal.classList.remove("open");
    resumeModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
}

if (resumeBtn && resumeModal) {
    resumeBtn.addEventListener("click", e => {
        e.preventDefault();
        openResume();
    });
    resumeModal.addEventListener("click", e => {
        if (e.target === resumeModal || e.target.closest("[data-close]")) closeResume();
    });
}

const PROJECT_SPECS = {
    gdg: {
        file: "gdg_campus_lead.txt",
        title: "GDG On Campus Coordinator",
        stack: "Bengaluru, India · Oct 2026 – Present",
        repo: "https://www.linkedin.com/in/abhilasha-singh-40401524b/",
        repoLabel: "LinkedIn ↗",
        desc: "Leading developer community initiatives, AI agent hackathons, and cloud credential programs for 300+ students.",
        bullets: [
            "Co-led 'The Awakening: AI Agents, Build by You' — a 2-day hands-on event for 300+ students with Fetch.ai Innovation Lab and ASI:ONE",
            "Guided student teams from concept to working AI agents deployed on Fetch.ai's Agentverse",
            "Directed end-to-end technical ops: speakers, sponsors, volunteers, high-density WiFi for 300+ builders, and same-day judging",
            "Spearheaded campus outreach for Google Cloud Learn with Communities (Google Cloud Skills Boost credentials)"
        ]
    },
    pulsequeue: {
        file: "pulsequeue_specs.txt",
        title: "PulseQueue",
        stack: "TypeScript · Redis Streams + ZSET · PostgreSQL · Node.js",
        repo: "https://github.com/prikly/pulsequeue",
        repoLabel: "Open Repo ↗",
        desc: "Distributed background job queue built for reliable execution, retry isolation, and dead-letter recovery.",
        bullets: [
            "RedisQueueBroker using Redis Streams consumer groups (XGROUP/XREADGROUP/XACK)",
            "Atomic Lua script promoting due delayed/retry jobs from Redis Sorted Sets",
            "Bounded exponential backoff with full jitter preventing retry storms",
            "Concurrency-bounded PulseWorker runtime with heartbeats and graceful drain",
            "HTTP Control Plane (/jobs, /queues/:queue/stats, /dlq/:id/replay, /workers) + live SSE lifecycle stream",
            "React + TypeScript observability console (apps/web) with queue KPIs, live SSE feed & DLQ replay",
            "5-field UTC CronScheduler with Redis SET NX EX idempotency, Postgres attempt ledger, Prometheus /metrics & ~23k/s bench",
            "11/11 tests + Vite build passing locally and in GitHub Actions CI with Redis 7 & Postgres 16 containers"
        ]
    },
    querylens: {
        file: "querylens_specs.txt",
        title: "QueryLens",
        stack: "Python 3.12+ · FastAPI · psycopg · PostgreSQL 16",
        repo: "https://github.com/prikly/querylens",
        repoLabel: "Open Repo ↗",
        desc: "PostgreSQL query plan analyzer, schema/unused-index inspector, and SQL migration safety linter.",
        bullets: [
            "Migration linter flagging non-concurrent CREATE INDEX, DROP TABLE, and unsafe NOT NULL DDL",
            "Recursive EXPLAIN (ANALYZE, FORMAT JSON) analyzer spotting Seq Scans and disk-spilling sorts",
            "Live pg_catalog inspector surfacing table sizes, unused indexes, and foreign-key edges",
            "Read-only safe EXPLAIN endpoint with SET TRANSACTION READ ONLY and statement_timeout",
            "Heuristic index advisor + Markdown PR reporter + `querylens check` CLI & POST /api/v1/advise",
            "React + TypeScript QueryLens Studio (frontend/) served by FastAPI for linting, plan trees & schema inspection",
            "Seeded 2,500-row Postgres demo, query plan cost regression diff (`querylens diff`), & Docker Compose",
            "15/15 pytest tests + Vite build passing locally and in GitHub Actions CI with Postgres 16 container"
        ]
    },
    vaultgate: {
        file: "vaultgate_specs.txt",
        title: "VaultGate",
        stack: "TypeScript · Redis Lua · PostgreSQL · Node HTTP",
        repo: "https://github.com/prikly/vaultgate",
        repoLabel: "Open Repo ↗",
        desc: "Multi-tenant API gateway enforcing scoped keys, distributed rate quotas, and upstream circuit breaking.",
        bullets: [
            "Prefix-routed API keys (vg_live_<prefix>_<secret>) verified via constant-time SHA-256",
            "Wildcard RBAC evaluator supporting read:*, *:resource, and global * scopes",
            "Atomic Redis Lua token-bucket rate limiter emitting X-RateLimit-* and Retry-After headers",
            "Upstream CircuitBreaker (closed/open/half_open) + replay-safe HMAC-SHA256 webhooks",
            "PostgreSQL tenant/key rotation API + SHA-256 hash-chained audit trail with tamper verification & /metrics",
            "React + TypeScript Security Console (web/) for tenant/key management, metrics & audit chain verification",
            "Redis Lua token-bucket & sliding-window limiters, per-route quota overrides, OpenAPI spec & Prometheus /metrics",
            "9/9 unit + live Redis/Postgres tests + Vite build passing in GitHub Actions CI"
        ]
    },
    asl_exam: {
        file: "ai_and_exam_projects.txt",
        title: "ASL Translator & University Exam Portal",
        stack: "Python · OpenCV · scikit-learn · Next.js · React · TypeScript · Figma",
        repo: "https://github.com/prikly",
        repoLabel: "GitHub ↗",
        desc: "End-to-end computer vision ML project and collaborative full-stack university assessment platform.",
        bullets: [
            "Real-Time ASL-to-English Translator: built gesture dataset capture, OpenCV preprocessing, feature extraction, and live webcam inference",
            "Trained & evaluated supervised learning models for low-latency visual prediction feedback",
            "University Exam Platform: co-developed exam management & assessment portal in Next.js, React, and TypeScript",
            "Designed distraction-free exam navigation flows and responsive UI/UX components"
        ]
    },
    umaga: {
        file: "umaga_internship.txt",
        title: "Web Development Intern — Umaga Edutech",
        stack: "React.js · JavaScript (ES6+) · Figma · Responsive Web Design",
        repo: "https://www.linkedin.com/in/abhilasha-singh-40401524b/",
        repoLabel: "LinkedIn ↗",
        desc: "On-site web engineering internship in Lucknow (Sep 2024 – Dec 2024) shipping production client software.",
        bullets: [
            "Engineered and shipped 5+ client-facing production websites using React.js and JavaScript",
            "Translated product requirements into intuitive user journeys using Figma and user flow mapping",
            "Improved frontend performance, responsiveness, and overall client online visibility",
            "Collaborated across component architecture, debugging, code reviews, and deployment"
        ]
    }
};

const projectModal = document.getElementById("projectModal");
function openProjectModal(key) {
    const spec = PROJECT_SPECS[key];
    if (!spec || !projectModal) return;
    document.getElementById("projModalBar").textContent = spec.file;
    document.getElementById("projModalTitle").textContent = spec.title;
    document.getElementById("projModalStack").textContent = spec.stack;
    document.getElementById("projModalDesc").textContent = spec.desc;
    const repoLink = document.getElementById("projModalRepo");
    repoLink.href = spec.repo;
    repoLink.textContent = spec.repoLabel || "Open Repo ↗";
    document.getElementById("projModalList").innerHTML = spec.bullets.map(b => `<li>${b}</li>`).join("");
    projectModal.classList.add("open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
}

function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove("open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
}

document.querySelectorAll("[data-project]").forEach(btn => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
});

if (projectModal) {
    projectModal.addEventListener("click", e => {
        if (e.target === projectModal || e.target.closest("[data-close-proj]")) closeProjectModal();
    });
}

document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        closeResume();
        closeProjectModal();
    }
});
