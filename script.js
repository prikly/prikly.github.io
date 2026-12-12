const ARCHITECTURE_SPECS = {
  pulsequeue: {
    eyebrow: "01 // DISTRIBUTED JOB QUEUE & WORKFLOW ENGINE",
    title: "PulseQueue",
    repo: "https://github.com/prikly/pulsequeue",
    summary:
      "Fault-tolerant background execution engine built to handle delayed jobs, retry policies, dead-letter recovery, and worker liveness.",
    modules: [
      "packages/core — Domain state machine, bounded exponential backoff with full jitter, and retry budget math",
      "PostgreSQL Schema — Persistent job ledger, execution attempt history, and Dead-Letter Queue (DLQ) replay metadata",
      "Redis Broker (M2) — Consumer groups via Redis Streams + ZSET delayed-job promotion",
      "Control Plane & UI (M3–M4) — REST + SSE live job telemetry dashboard"
    ],
    decisions: [
      "Full-jitter backoff prevents synchronized retry storms when a downstream dependency recovers.",
      "Separate persistent PostgreSQL state from ephemeral Redis transport so failed payloads remain inspectable."
    ]
  },
  querylens: {
    eyebrow: "02 // POSTGRESQL PLAN ANALYZER & MIGRATION LINTER",
    title: "QueryLens",
    repo: "https://github.com/prikly/querylens",
    summary:
      "Developer safety tool for inspecting PostgreSQL query execution plans and catching lock-hazardous SQL migrations before deployment.",
    modules: [
      "linter.py — Static SQL analyzer detecting non-concurrent index creation, unsafe NOT NULL additions, and unbounded DELETE/UPDATE statements",
      "plan_analyzer.py — Recursive EXPLAIN (ANALYZE, FORMAT JSON) node walker flagging sequential scans and high filter-discard ratios",
      "FastAPI Service — Typed /api/v1/lint and /api/v1/analyze-plan endpoints with Pydantic schemas"
    ],
    decisions: [
      "Classifies findings by severity (CRITICAL / WARN / INFO) so CI pipelines can block destructive DDL cleanly.",
      "Walks nested PostgreSQL plan trees recursively rather than flattening, preserving parent-child cost attribution."
    ]
  },
  vaultgate: {
    eyebrow: "03 // MULTI-TENANT API GATEWAY & AUDIT SERVICE",
    title: "VaultGate",
    repo: "https://github.com/prikly/vaultgate",
    summary:
      "Multi-tenant security gateway providing scoped API keys, distributed rate limiting, webhook signature validation, and tamper-evident audit trails.",
    modules: [
      "api-keys.ts — Prefix-routed API key issuance (vg_live_<prefix>_<secret>) with constant-time SHA-256 verification",
      "rbac.ts — Hierarchical wildcard scope evaluator (e.g. read:* matches read:invoices)",
      "webhook.ts — HMAC-SHA256 signature verification with replay-window timestamp checks",
      "rate-limiter.ts — Token-bucket quota engine backed by Redis Lua scripts (M2)"
    ],
    decisions: [
      "Raw secrets are never persisted; only indexed key prefixes and SHA-256 digests live in PostgreSQL.",
      "Constant-time buffer comparison (timingSafeEqual) eliminates signature/digest timing side channels."
    ]
  }
};

// Cursor-reactive glass specular sheen
document.querySelectorAll("[data-spotlight]").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

// Active nav pill tracking on scroll
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const sections = navLinks
  .map((link) => document.getElementById(link.dataset.section))
  .filter(Boolean);

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        navLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === entry.target.id));
      }
    }
  },
  { rootMargin: "-35% 0px -55% 0px" }
);

sections.forEach((sec) => observer.observe(sec));

// Email copy + toast
const copyBtn = document.getElementById("copyEmailHero");
const toast = document.getElementById("toast");
let toastTimer;

if (copyBtn && toast) {
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("abhilashawork22@gmail.com");
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.hidden = true;
      }, 2400);
    } catch {
      window.location.href = "mailto:abhilashawork22@gmail.com";
    }
  });
}

// Architecture modal controller
const modal = document.getElementById("archModal");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalRepoLink = document.getElementById("modalRepoLink");

function openArchitectureModal(projectKey) {
  const spec = ARCHITECTURE_SPECS[projectKey];
  if (!spec || !modal) return;

  modalEyebrow.textContent = spec.eyebrow;
  modalTitle.textContent = spec.title;
  modalRepoLink.href = spec.repo;

  modalBody.innerHTML = `
    <p>${spec.summary}</p>
    <h4>Core Components</h4>
    <ul>${spec.modules.map((m) => `<li>${m}</li>`).join("")}</ul>
    <h4>Design Decisions</h4>
    <ul>${spec.decisions.map((d) => `<li>${d}</li>`).join("")}</ul>
  `;

  modal.hidden = false;
}

function closeArchitectureModal() {
  if (modal) modal.hidden = true;
}

document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => openArchitectureModal(btn.dataset.openModal));
});

document.getElementById("modalClose")?.addEventListener("click", closeArchitectureModal);
document.getElementById("modalCloseSecondary")?.addEventListener("click", closeArchitectureModal);
modal?.addEventListener("click", (e) => {
  if (e.target === modal) closeArchitectureModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) {
    closeArchitectureModal();
  }
});
