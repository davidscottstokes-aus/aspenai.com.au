import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

const firebaseConfig = {
  projectId: "ai-academy-b56b5",
  appId: "1:408190691597:web:bb60b56b9841c6ff3da844",
  storageBucket: "ai-academy-b56b5.firebasestorage.app",
  apiKey: "AIzaSyCnfIgc1ipv9GEjKVGewnfp4kgHQcppysg",
  authDomain: "ai-academy-b56b5.firebaseapp.com",
  messagingSenderId: "408190691597",
  measurementId: "G-3HDXDQTQPV",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const STATE = {
  profile: null,
  lessons: [],
  workflows: [],
  sandboxRules: [],
  progress: [],
  enrollments: [],
  config: {},
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showPanel(panelId) {
  ["auth-card", "denied-card", "portal-shell"].forEach((id) => {
    const el = $(id);
    if (el) el.style.display = id === panelId ? "block" : "none";
  });
}

function showView(viewKey, btn) {
  document.querySelectorAll(".academy-view").forEach((el) => el.classList.remove("is-active"));
  document.querySelectorAll(".ai_academy-subnav__tab").forEach((el) => el.classList.remove("is-active"));
  const view = $(`view-${viewKey}`);
  if (view) view.classList.add("is-active");
  if (btn) btn.classList.add("is-active");
}

function scanAustralianPii(text) {
  const value = text || "";
  if (/\b[2-6]\d{9}[0-9]?\b/.test(value)) {
    return "Detected unredacted Medicare number pattern (APP Privacy Breach).";
  }
  if (/\b8003\d{12}\b/.test(value)) {
    return "Detected Individual Healthcare Identifier (IHI) sequence.";
  }
  if (/\b(04\d{2}[\s-]?\d{3}[\s-]?\d{3}|0[2378][\s-]?\d{4}[\s-]?\d{4})\b/.test(value)) {
    return "Detected unredacted Australian phone number.";
  }
  if (/\b(sk_live_|pk_live_|xoxb-|AIzaSy)[A-Za-z0-9_-]{12,}\b/.test(value)) {
    return "Detected live API key or secret token in submission.";
  }
  return null;
}

function isLinearChainViolation(chain, maxLen = 3) {
  if (!Array.isArray(chain) || chain.length <= maxLen) return false;
  let seq = 0;
  for (let i = 0; i < chain.length - 1; i++) {
    const cur = Number(chain[i]);
    const nxt = Number(chain[i + 1]);
    if (Number.isFinite(cur) && Number.isFinite(nxt) && nxt === cur + 1) {
      seq++;
      if (seq >= maxLen) return true;
    } else {
      seq = 0;
    }
  }
  return false;
}

async function loadPortalData(profile) {
  STATE.profile = profile;
  const isFacilitator =
    Array.isArray(profile.roles) &&
    (profile.roles.includes("FACILITATOR") || profile.roles.includes("ADMIN"));

  const [lessonsSnap, wfSnap, rulesSnap, cfgSnap, progSnap] = await Promise.all([
    getDocs(collection(db, "lessons")),
    getDocs(collection(db, "workflows")),
    getDocs(collection(db, "diagnostic_sandbox")),
    getDocs(collection(db, "config")),
    getDocs(collection(db, "progress_tracking")),
  ]);

  STATE.lessons = lessonsSnap.docs
    .map((d) => d.data())
    .sort((a, b) => Number(a.skill_index) - Number(b.skill_index));

  STATE.workflows = wfSnap.docs
    .map((d) => d.data())
    .sort((a, b) => String(a.workflow_id).localeCompare(String(b.workflow_id)));

  STATE.sandboxRules = rulesSnap.docs.map((d) => d.data());

  STATE.config = {};
  cfgSnap.docs.forEach((d) => {
    const row = d.data();
    STATE.config[row.config_key] = row.config_value;
  });

  STATE.progress = progSnap.docs
    .map((d) => d.data())
    .sort((a, b) => String(b.last_assessed_at).localeCompare(String(a.last_assessed_at)));

  if (isFacilitator) {
    const enrSnap = await getDocs(collection(db, "enrollments"));
    STATE.enrollments = enrSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.enrollment_id).localeCompare(String(b.enrollment_id)));
  } else {
    STATE.enrollments = [];
  }

  renderHeaderMeta();
  renderSkills();
  renderWorkflows();
  renderSandboxOptions();
  renderFacilitator();
}

function renderHeaderMeta() {
  const p = STATE.profile;
  const campus = STATE.config.LOCATION_STATION_TAG || "VIC-BAYSIDE-MORD-01";
  $("portal-user-meta").innerHTML = `
    <strong>${escapeHtml(p.user_full_name)}</strong> (${escapeHtml(p.email)})
    &middot; Cohort <strong>${escapeHtml(p.cohort_code)}</strong>
    &middot; Role <strong>${escapeHtml(p.primary_role)}</strong>
    &middot; Node <code>${escapeHtml(campus)}</code>
  `;
}

function renderSkills() {
  const grid = $("skills-grid");
  grid.innerHTML = STATE.lessons
    .map((s) => {
      const idx = Number(s.skill_index);
      const badgeClass =
        idx <= 3
          ? "ai_academy-badge--info"
          : idx <= 6
            ? "ai_academy-badge--warning"
            : "ai_academy-badge--success";
      return `
        <article class="ai_academy-card">
          <div class="ai_academy-card__header">
            <div>
              <span class="ai_academy-badge ${badgeClass}">${escapeHtml(s.phase_role)}</span>
              <h3 class="ai_academy-card__title" style="margin-top:8px;">Skill ${idx}: ${escapeHtml(s.skill_name)}</h3>
              <div class="ai_academy-card__meta">${escapeHtml(s.stage)} &middot; ${escapeHtml(s.lesson_id)}</div>
            </div>
          </div>
          <p><strong>Trigger Signals:</strong> ${escapeHtml(s.trigger_signals)}</p>
          <p style="font-size:0.84rem;"><strong>Rubric:</strong> <code>${escapeHtml(s.rubric_json)}</code></p>
        </article>
      `;
    })
    .join("");
}

function renderWorkflows(filterDomain = "ALL") {
  const rows =
    filterDomain === "ALL"
      ? STATE.workflows
      : STATE.workflows.filter((w) => w.domain === filterDomain);

  $("workflows-count").textContent = `${rows.length} workflow${rows.length === 1 ? "" : "s"}`;
  $("workflows-tbody").innerHTML = rows
    .map((w) => {
      const risk = String(w.compliance_risk_level || "").toUpperCase();
      const badge =
        risk === "CRITICAL"
          ? "ai_academy-badge--danger"
          : risk === "HIGH" || risk === "MEDIUM"
            ? "ai_academy-badge--warning"
            : "ai_academy-badge--success";
      return `
        <tr>
          <td><strong>${escapeHtml(w.workflow_id)}</strong></td>
          <td>${escapeHtml(w.domain)}</td>
          <td>${escapeHtml(w.title)}</td>
          <td><span class="ai_academy-badge ${badge}">${escapeHtml(risk)}</span></td>
          <td>${escapeHtml(w.case_context)}</td>
          <td><code>${escapeHtml(w.expected_skill_chain)}</code></td>
        </tr>
      `;
    })
    .join("");
}

function renderSandboxOptions() {
  const select = $("wf-select");
  select.innerHTML = STATE.workflows
    .map(
      (w) =>
        `<option value="${escapeHtml(w.workflow_id)}">${escapeHtml(w.workflow_id)} — ${escapeHtml(w.title)} [${escapeHtml(w.compliance_risk_level)}]</option>`
    )
    .join("");
  updateCasePreview();
}

function updateCasePreview() {
  const wfId = $("wf-select").value;
  const wf = STATE.workflows.find((w) => w.workflow_id === wfId);
  const preview = $("case-preview");
  if (!wf) {
    preview.innerHTML = "";
    return;
  }
  const rules = STATE.sandboxRules.filter((r) => r.workflow_id === wfId);
  const rulesHtml = rules.length
    ? `<ul style="margin:8px 0 0;padding-left:1.25rem;">${rules
        .map(
          (r) =>
            `<li><strong>Phase ${escapeHtml(r.phase_index)} (${escapeHtml(r.required_decision)}):</strong> ${escapeHtml(r.prompt_scenario)}</li>`
        )
        .join("")}</ul>`
    : "";
  preview.innerHTML = `
    <strong>Case Brief (${escapeHtml(wf.domain)} &middot; ${escapeHtml(wf.compliance_risk_level)} Risk):</strong>
    ${escapeHtml(wf.case_context)}
    ${rulesHtml}
  `;
}

function liveScanMarkdown() {
  const md = $("scribe-md-input").value || "";
  const steps = md.match(/^\s*(?:\d+\.|###\s*Step\s*\d+)/gim) || [];
  const bloatThreshold = Number(STATE.config.SCRIBE_STEP_BLOAT_THRESHOLD || 25);
  $("live-step-count").textContent = String(steps.length);

  const bloatEl = $("live-bloat-flag");
  const bloated = steps.length > bloatThreshold;
  bloatEl.textContent = bloated ? `YES (>${bloatThreshold} STEPS)` : "NO";
  bloatEl.style.color = bloated ? "var(--ai_academy-warning)" : "var(--ai_academy-success)";

  const piiIssue = scanAustralianPii(md);
  const piiEl = $("live-pii-flag");
  piiEl.textContent = piiIssue ? "PII / SECRET DETECTED — REDACT" : "CLEAN";
  piiEl.style.color = piiIssue ? "var(--ai_academy-danger)" : "var(--ai_academy-success)";
}

async function submitDiagnostic() {
  const alertBox = $("sandbox-alert");
  alertBox.style.display = "none";

  const wfId = $("wf-select").value;
  const md = $("scribe-md-input").value || "";
  const chainRaw = $("chain-input").value || "";
  const rationale = $("rationale-input").value || "";
  const chain = chainRaw
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

  const maxChain = Number(STATE.config.GOVERNANCE_MAX_CHAIN_LENGTH || 3);
  const piiError = scanAustralianPii(`${md}\n${rationale}`);

  let passed = true;
  let violations = 0;
  let message = "Workflow diagnostic evaluated, sanitized, and recorded in Cloud Firestore.";

  if (piiError) {
    passed = false;
    violations = 1;
    message = `Security Boundary Intercept: ${piiError}`;
  } else if (chain.length === 0) {
    passed = false;
    message = "Enter a recommended 1-to-3 skill chain (for example: 1,7,8) before submitting.";
  } else if (isLinearChainViolation(chain, maxChain)) {
    passed = false;
    violations = 1;
    message =
      "ANTI-PATTERN DETECTED: Linear 1-to-9 tool chaining violates Aspen AI decoupled consulting standards. Return to diagnostic triage.";
  }

  const enrollmentId =
    (STATE.profile.enrollment_ids && STATE.profile.enrollment_ids[0]) || "ENR-SELF";
  const progressId = `PRG-${Date.now().toString().slice(-6)}`;
  const nowIso = new Date().toISOString();

  const record = {
    progress_id: progressId,
    enrollment_id: enrollmentId,
    user_email: STATE.profile.email,
    workflow_id: wfId,
    current_stage: passed ? "STAGE_2" : "STAGE_1",
    phase_1_passed: true,
    phase_2_passed: passed,
    phase_3_passed: false,
    linear_chaining_violations: violations,
    applied_skill_chain: chain.join(","),
    last_assessed_at: nowIso,
  };

  try {
    await addDoc(collection(db, "progress_tracking"), record);
    STATE.progress.unshift(record);
    renderFacilitator();
  } catch (err) {
    alertBox.style.display = "block";
    alertBox.className = "academy-alert academy-alert--error";
    alertBox.textContent = `Could not persist attempt to Firestore: ${err.message}`;
    return;
  }

  alertBox.style.display = "block";
  alertBox.className = passed
    ? "academy-alert academy-alert--success"
    : "academy-alert academy-alert--error";
  alertBox.textContent = message;
}

function renderFacilitator() {
  const totalAttempts = STATE.progress.length;
  const totalViolations = STATE.progress.reduce(
    (acc, r) => acc + Number(r.linear_chaining_violations || 0),
    0
  );
  const stage3Count = STATE.progress.filter((r) => r.phase_3_passed).length;

  $("metric-attempts").textContent = String(totalAttempts);
  $("metric-violations").textContent = String(totalViolations);
  $("metric-capstones").textContent = String(stage3Count);
  $("metric-cohort-size").textContent = String(
    STATE.enrollments.length || (STATE.profile ? 1 : 0)
  );

  $("progress-tbody").innerHTML = STATE.progress
    .map(
      (p) => `
      <tr>
        <td><strong>${escapeHtml(p.progress_id)}</strong></td>
        <td>${escapeHtml(p.enrollment_id)}</td>
        <td>${escapeHtml(p.workflow_id)}</td>
        <td>${escapeHtml(p.current_stage)}</td>
        <td>${p.phase_1_passed ? "Yes" : "No"} / ${p.phase_2_passed ? "Yes" : "No"} / ${p.phase_3_passed ? "Yes" : "No"}</td>
        <td>${escapeHtml(p.linear_chaining_violations)}</td>
        <td>${escapeHtml(p.last_assessed_at)}</td>
      </tr>
    `
    )
    .join("");

  const enrSection = $("enrollments-panel");
  if (STATE.enrollments.length > 0) {
    enrSection.style.display = "block";
    $("enrollments-tbody").innerHTML = STATE.enrollments
      .map(
        (e) => `
        <tr>
          <td><strong>${escapeHtml(e.enrollment_id)}</strong></td>
          <td>${escapeHtml(e.user_full_name)}</td>
          <td>${escapeHtml(e.user_email)}</td>
          <td>${escapeHtml(e.cohort_code)}</td>
          <td><span class="ai_academy-badge ${e.role === "FACILITATOR" ? "ai_academy-badge--info" : "ai_academy-badge--success"}">${escapeHtml(e.role)}</span></td>
        </tr>
      `
      )
      .join("");
  } else {
    enrSection.style.display = "none";
  }
}

function wireEvents() {
  $("btn-google-signin").addEventListener("click", async () => {
    $("auth-error").style.display = "none";
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      $("auth-error").style.display = "block";
      $("auth-error").textContent = `Google sign-in failed: ${err.message}`;
    }
  });

  $("btn-signout").addEventListener("click", () => signOut(auth));
  $("btn-denied-signout").addEventListener("click", () => signOut(auth));

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.view, btn));
  });

  $("domain-filter").addEventListener("change", (e) => renderWorkflows(e.target.value));
  $("wf-select").addEventListener("change", updateCasePreview);
  $("scribe-md-input").addEventListener("input", liveScanMarkdown);
  $("btn-run-diagnostic").addEventListener("click", submitDiagnostic);
}

wireEvents();

onAuthStateChanged(auth, async (user) => {
  if (!user || !user.email) {
    showPanel("auth-card");
    return;
  }

  const email = user.email.trim().toLowerCase();
  try {
    const snap = await getDoc(doc(db, "enrollment_emails", email));
    if (!snap.exists()) {
      $("denied-email").textContent = user.email;
      $("denied-reason").textContent =
        "Your Google account is not on the active cohort allowlist (Enrollments).";
      showPanel("denied-card");
      return;
    }
    await loadPortalData(snap.data());
    showPanel("portal-shell");
  } catch (err) {
    $("denied-email").textContent = user.email;
    $("denied-reason").textContent =
      "Access verification could not be completed (" + err.message + ").";
    showPanel("denied-card");
  }
});
