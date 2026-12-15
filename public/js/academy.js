import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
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
  setDoc,
  updateDoc,
  query,
  where,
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
  isFacilitator: false,
  lessons: [],
  workflows: [],
  sandboxRules: [],
  progress: [],
  enrollments: [],
  emailProfiles: [],
  domains: [],
  facilitatorSkill: null,
  config: {},
};

const EMAIL_LINK_STORAGE_KEY = "aspen_academy_email_signin";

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
  STATE.isFacilitator = isFacilitator;

  const normalizedEmail = String(profile.email || auth.currentUser?.email || "").trim().toLowerCase();
  const progressPromise = isFacilitator
    ? getDocs(collection(db, "progress_tracking"))
    : getDocs(query(collection(db, "progress_tracking"), where("user_email", "==", normalizedEmail)));

  const [lessonsSnap, wfSnap, rulesSnap, cfgSnap, progSnap] = await Promise.all([
    getDocs(collection(db, "lessons")),
    getDocs(collection(db, "workflows")),
    getDocs(collection(db, "diagnostic_sandbox")),
    getDocs(collection(db, "config")),
    progressPromise,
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
    const [enrSnap, emailSnap, domSnap, facSkillSnap] = await Promise.all([
      getDocs(collection(db, "enrollments")),
      getDocs(collection(db, "enrollment_emails")),
      getDocs(collection(db, "enrollment_domains")),
      getDocs(collection(db, "facilitator_skills")),
    ]);
    STATE.enrollments = enrSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.enrollment_id).localeCompare(String(b.enrollment_id)));
    STATE.emailProfiles = emailSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.email).localeCompare(String(b.email)));
    STATE.domains = domSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.domain).localeCompare(String(b.domain)));
    STATE.facilitatorSkill = facSkillSnap.docs[0]?.data() || null;
  } else {
    STATE.enrollments = [];
    STATE.emailProfiles = [];
    STATE.domains = [];
    STATE.facilitatorSkill = null;
  }

  renderHeaderMeta();
  renderDiyCard();
  renderSkills();
  renderWorkflows();
  renderSandboxOptions();
  renderFacilitatorWalkthrough();
  renderFacilitator();
  if (isFacilitator) loadSecurityAudits();
}

function renderHeaderMeta() {
  const p = STATE.profile;
  const campus = STATE.config.LOCATION_STATION_TAG || "VIC-BAYSIDE-MORD-01";
  const trackLabel =
    p.client_type === "TYPE_3_DIY" || p.diy_zip_enabled
      ? (STATE.isFacilitator ? "FACILITATOR + DIY" : "Type 3 DIY ZIP")
      : "Type 2 Guided Sandbox";
  $("portal-user-meta").innerHTML = `
    <strong>${escapeHtml(p.user_full_name)}</strong> (${escapeHtml(p.email)})
    &middot; Cohort <strong>${escapeHtml(p.cohort_code)}</strong>
    &middot; Role <strong>${escapeHtml(p.primary_role)}</strong>
    &middot; Track <strong>${escapeHtml(trackLabel)}</strong>
    &middot; Node <code>${escapeHtml(campus)}</code>
  `;
}

function renderDiyCard() {
  const card = $("diy-pack-card");
  if (!card || !STATE.profile) return;
  const allowDiy = Boolean(STATE.profile.diy_zip_enabled || STATE.isFacilitator);
  card.style.display = allowDiy ? "block" : "none";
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

  const runBtn = $("btn-run-diagnostic");
  const origLabel = runBtn ? runBtn.textContent : "Run Diagnostic & Save to Firestore";
  if (runBtn) {
    runBtn.disabled = true;
    runBtn.textContent = "Saving to Classroom Log...";
  }

  const enrollmentId =
    (STATE.profile.enrollment_ids && STATE.profile.enrollment_ids[0]) || "ENR-SELF";
  const randSuffix =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 5).toUpperCase()
      : Math.random().toString(36).slice(2, 7).toUpperCase();
  const progressId = `PRG-${Date.now().toString(36).toUpperCase()}-${randSuffix}`;
  const nowIso = new Date().toISOString();

  const record = {
    progress_id: progressId,
    enrollment_id: enrollmentId,
    user_email: String(STATE.profile.email || auth.currentUser?.email || "").trim().toLowerCase(),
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
  } finally {
    if (runBtn) {
      runBtn.disabled = false;
      runBtn.textContent = origLabel;
    }
  }

  alertBox.style.display = "block";
  alertBox.className = passed
    ? "academy-alert academy-alert--success"
    : "academy-alert academy-alert--error";
  alertBox.textContent = message;
}

function getSkillByIndex(skillIdx) {
  return STATE.lessons.find((s) => Number(s.skill_index) === Number(skillIdx));
}

function renderFacilitatorWalkthrough() {
  const select = $("fac-wf-select");
  if (!select || !STATE.isFacilitator) return;

  select.innerHTML = STATE.workflows
    .map(
      (w) =>
        `<option value="${escapeHtml(w.workflow_id)}">${escapeHtml(w.workflow_id)} — ${escapeHtml(w.title)} [${escapeHtml(w.compliance_risk_level)} | Chain ${escapeHtml(w.expected_skill_chain)}]</option>`
    )
    .join("");

  const previewEl = $("fac-skill-md-preview");
  if (previewEl && STATE.facilitatorSkill?.skill_markdown) {
    previewEl.textContent = STATE.facilitatorSkill.skill_markdown;
  }
  updateFacilitatorBrief();
}

function updateFacilitatorBrief() {
  const select = $("fac-wf-select");
  const briefEl = $("fac-wf-brief");
  if (!select || !briefEl) return;

  const wf = STATE.workflows.find((w) => w.workflow_id === select.value);
  if (!wf) {
    briefEl.innerHTML = "";
    return;
  }

  const chainIds = String(wf.expected_skill_chain || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const chainChips = chainIds
    .map((id) => {
      const skill = getSkillByIndex(id);
      const label = skill ? `Skill ${id}: ${skill.skill_name} (${skill.phase_role})` : `Skill ${id}`;
      return `<span class="ai_academy-badge ai_academy-badge--info">${escapeHtml(label)}</span>`;
    })
    .join(" ");

  const rules = STATE.sandboxRules.filter((r) => r.workflow_id === wf.workflow_id);
  const rulesHtml = rules.length
    ? `<ul style="margin:8px 0 0;padding-left:1.25rem;">${rules
        .map(
          (r) =>
            `<li><strong>Phase ${escapeHtml(r.phase_index)} (${escapeHtml(r.required_decision)}):</strong> ${escapeHtml(r.prompt_scenario)}</li>`
        )
        .join("")}</ul>`
    : `<p style="margin:6px 0 0;"><em>Focus on 1-to-3 upstream-to-downstream ordering and Australian Privacy Principles (APP) redaction before executing any AI step.</em></p>`;

  briefEl.innerHTML = `
    <div><strong>Type 2 Facilitator Teaching Guide &mdash; ${escapeHtml(wf.workflow_id)}: ${escapeHtml(wf.title)}</strong></div>
    <p style="margin:6px 0;">${escapeHtml(wf.case_context)}</p>
    <div><strong>Prescribed 1-to-3 Skill Chain:</strong></div>
    <div class="ai_academy-skill-chips">${chainChips}</div>
    <div style="font-size:0.85rem;color:var(--ai_academy-danger);"><strong>Prohibited Anti-Pattern:</strong> Linear 1-to-9 chain (<code>${escapeHtml(wf.prohibited_chain)}</code>)</div>
    ${rulesHtml}
  `;
}

function buildDemoScribeMarkdown(wf) {
  return [
    `# Scribe Capture Demo — ${wf.workflow_id}: ${wf.title}`,
    `1. Open source workspace for ${wf.domain} intake (${wf.compliance_risk_level} risk).`,
    `2. Review raw operational capture notes: ${wf.case_context}`,
    `3. Verify all personal identifiers (Medicare, IHI, TFNs, phones, API keys) are redacted prior to AI execution.`,
    `4. Group redundant navigation clicks before passing context to downstream verification skills (${wf.expected_skill_chain}).`,
    `5. Record mandatory human escalation cutoff before finalizing.`,
  ].join("\n");
}

function loadCaseDemoIntoSandbox() {
  const wfId = $("fac-wf-select")?.value;
  const wf = STATE.workflows.find((w) => w.workflow_id === wfId);
  if (!wf) return;

  $("wf-select").value = wf.workflow_id;
  updateCasePreview();
  $("scribe-md-input").value = buildDemoScribeMarkdown(wf);
  liveScanMarkdown();
  $("chain-input").value = wf.expected_skill_chain || "";
  $("rationale-input").value = `Facilitator live demo (${wf.workflow_id}): Selected decoupled 1-to-3 chain [${wf.expected_skill_chain}] for ${wf.domain} (${wf.compliance_risk_level} risk); verified PII redaction and human escalation boundary.`;

  const sandboxBtn = document.querySelector('[data-view="sandbox"]');
  showView("sandbox", sandboxBtn);
  $("wf-select").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderFacilitator() {
  const totalAttempts = STATE.progress.length;
  const totalViolations = STATE.progress.reduce(
    (acc, r) => acc + Number(r.linear_chaining_violations || 0),
    0
  );
  const stage3Count = STATE.progress.filter((r) => r.phase_3_passed).length;

  const rosterRows =
    STATE.emailProfiles.length > 0 ? STATE.emailProfiles : STATE.enrollments;

  $("metric-attempts").textContent = String(totalAttempts);
  $("metric-violations").textContent = String(totalViolations);
  $("metric-capstones").textContent = String(stage3Count);
  $("metric-cohort-size").textContent = String(
    rosterRows.length || (STATE.profile ? 1 : 0)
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

  const facPanels = $("facilitator-only-panels");
  if (!facPanels) return;

  if (STATE.isFacilitator) {
    facPanels.style.display = "block";
    const profileMap = new Map(STATE.emailProfiles.map((p) => [p.email, p]));
    const displayRows = [];
    for (const ep of STATE.emailProfiles) {
      displayRows.push({
        id: (ep.enrollment_ids && ep.enrollment_ids[0]) || "ENR-PORTAL",
        fullName: ep.user_full_name || ep.email,
        email: ep.email,
        cohort: ep.cohort_code || "BAY-2026-C1",
        role: ep.primary_role || "TRAINEE",
        clientType: ep.client_type || (ep.diy_zip_enabled ? "TYPE_3_DIY" : "TYPE_2_SANDBOX"),
        diyEnabled: Boolean(ep.diy_zip_enabled),
      });
    }
    for (const enr of STATE.enrollments) {
      const eEmail = String(enr.user_email || "").trim().toLowerCase();
      if (!profileMap.has(eEmail)) {
        displayRows.push({
          id: enr.enrollment_id,
          fullName: enr.user_full_name,
          email: eEmail,
          cohort: enr.cohort_code || "BAY-2026-C1",
          role: enr.role || "TRAINEE",
          clientType: enr.client_type || (enr.diy_zip_enabled ? "TYPE_3_DIY" : "TYPE_2_SANDBOX"),
          diyEnabled: Boolean(enr.diy_zip_enabled),
        });
      }
    }

    const diyCount = displayRows.filter((r) => r.diyEnabled).length;
    const diyCountEl = $("diy-enabled-count");
    if (diyCountEl) {
      diyCountEl.textContent = `${diyCount} DIY ZIP enabled`;
    }

    $("enrollments-tbody").innerHTML = displayRows
      .map((r) => {
        const isFacRow = r.role === "FACILITATOR" || r.role === "ADMIN";
        const trackLabel = isFacRow
          ? "Facilitator"
          : r.diyEnabled || r.clientType === "TYPE_3_DIY"
            ? "Type 3 DIY"
            : "Type 2 Sandbox";
        return `
        <tr>
          <td><strong>${escapeHtml(r.id)}</strong></td>
          <td>${escapeHtml(r.fullName)}</td>
          <td>${escapeHtml(r.email)}</td>
          <td>${escapeHtml(r.cohort)}</td>
          <td>
            <span class="ai_academy-badge ${isFacRow ? "ai_academy-badge--info" : "ai_academy-badge--success"}">${escapeHtml(r.role)}</span>
            <span class="ai_academy-badge ai_academy-badge--info" style="margin-left:4px;">${escapeHtml(trackLabel)}</span>
          </td>
          <td>
            <label class="ai_academy-checkbox-label">
              <input type="checkbox" class="diy-toggle-checkbox" data-email="${escapeHtml(r.email)}" ${r.diyEnabled ? "checked" : ""} />
              <span>${r.diyEnabled ? "ZIP Ready" : "Enable DIY"}</span>
            </label>
          </td>
        </tr>
      `;
      })
      .join("");

    const domainsActiveCount = STATE.domains.filter((d) => d.enabled !== false).length;
    const domCountEl = $("domains-active-count");
    if (domCountEl) {
      domCountEl.textContent = `${domainsActiveCount} domain${domainsActiveCount === 1 ? "" : "s"} approved`;
    }
    const domTbody = $("domains-tbody");
    if (domTbody) {
      domTbody.innerHTML = STATE.domains.length
        ? STATE.domains
            .map((d) => {
              const active = d.enabled !== false;
              const diy = Boolean(d.diy_zip_enabled);
              const track = diy || d.client_type === "TYPE_3_DIY" ? "Type 3 DIY" : "Type 2 Sandbox";
              return `
              <tr>
                <td><strong>@${escapeHtml(d.domain)}</strong></td>
                <td>${escapeHtml(d.organization_name || d.domain)}</td>
                <td>${escapeHtml(d.cohort_code || "BAY-2026-C1")}</td>
                <td><span class="ai_academy-badge ai_academy-badge--info">${escapeHtml(track)}</span></td>
                <td>
                  <label class="ai_academy-checkbox-label">
                    <input type="checkbox" class="domain-enabled-checkbox" data-domain="${escapeHtml(d.domain)}" ${active ? "checked" : ""} />
                    <span>${active ? "Allowed" : "Paused"}</span>
                  </label>
                </td>
                <td>
                  <label class="ai_academy-checkbox-label">
                    <input type="checkbox" class="domain-diy-checkbox" data-domain="${escapeHtml(d.domain)}" ${diy ? "checked" : ""} />
                    <span>${diy ? "ZIP Ready" : "Enable DIY"}</span>
                  </label>
                </td>
              </tr>
            `;
            })
            .join("")
        : `<tr><td colspan="6" style="color:var(--ai_academy-text-secondary);">No corporate domains approved yet. Add one above (e.g. <code>company.com.au</code>).</td></tr>`;
    }
  } else {
    facPanels.style.display = "none";
  }
}

async function toggleDiyZipAccess(email, enabled, checkboxEl) {
  const alertEl = $("enroll-alert");
  if (checkboxEl) checkboxEl.disabled = true;
  const cleanEmail = String(email || "").trim().toLowerCase();
  const profile = STATE.emailProfiles.find((p) => p.email === cleanEmail);
  const isFac =
    profile &&
    Array.isArray(profile.roles) &&
    (profile.roles.includes("FACILITATOR") || profile.roles.includes("ADMIN"));
  const nextClientType = isFac
    ? "FACILITATOR"
    : enabled
      ? "TYPE_3_DIY"
      : "TYPE_2_SANDBOX";

  try {
    await setDoc(
      doc(db, "enrollment_emails", cleanEmail),
      {
        email: cleanEmail,
        diy_zip_enabled: Boolean(enabled),
        client_type: nextClientType,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    if (profile) {
      profile.diy_zip_enabled = Boolean(enabled);
      profile.client_type = nextClientType;
    }
    if (STATE.profile && STATE.profile.email === cleanEmail) {
      STATE.profile.diy_zip_enabled = Boolean(enabled);
      STATE.profile.client_type = nextClientType;
      renderHeaderMeta();
      renderDiyCard();
    }

    renderFacilitator();
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.className = "academy-alert academy-alert--success";
      alertEl.textContent = `${cleanEmail}: Type 3 DIY ZIP download ${enabled ? "enabled" : "disabled"}.`;
    }
  } catch (err) {
    if (checkboxEl) checkboxEl.checked = !enabled;
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.className = "academy-alert academy-alert--error";
      alertEl.textContent = `Could not update ${cleanEmail}: ${err.message}`;
    }
  } finally {
    if (checkboxEl) checkboxEl.disabled = false;
  }
}

async function saveBatchEnrollment() {
  const alertEl = $("enroll-alert");
  const nameRaw = ($("enroll-name")?.value || "").trim();
  const emailsRaw = ($("enroll-emails")?.value || "").trim();
  const clientType = $("enroll-client-type")?.value || "TYPE_2_SANDBOX";
  const diyChecked = Boolean($("enroll-diy-zip")?.checked || clientType === "TYPE_3_DIY");

  if (!emailsRaw) {
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--error";
    alertEl.textContent = "Enter one or more Google email addresses to enroll.";
    return;
  }

  const emails = Array.from(
    new Set(
      emailsRaw
        .split(/[\s,;]+/)
        .map((e) => e.trim().toLowerCase())
        .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
    )
  );

  if (emails.length === 0) {
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--error";
    alertEl.textContent = "No valid email addresses found.";
    return;
  }

  const saveBtn = $("btn-save-enrollment");
  const origLabel = saveBtn.textContent;
  saveBtn.disabled = true;
  saveBtn.textContent = `Saving ${emails.length}...`;

  try {
    const cohort = STATE.profile?.cohort_code || "BAY-2026-C1";
    const nowIso = new Date().toISOString();

    await Promise.all(
      emails.map(async (email, idx) => {
        const existing = STATE.emailProfiles.find((p) => p.email === email);
        const enrId =
          (existing?.enrollment_ids && existing.enrollment_ids[0]) ||
          `ENR-${Date.now().toString().slice(-4)}${String(idx + 1).padStart(2, "0")}`;
        const displayName = nameRaw || existing?.user_full_name || email.split("@")[0];
        const roles = existing?.roles?.length ? existing.roles : ["TRAINEE"];
        const primaryRole = existing?.primary_role || "TRAINEE";
        const resolvedType =
          primaryRole === "FACILITATOR" || primaryRole === "ADMIN"
            ? primaryRole
            : diyChecked
              ? "TYPE_3_DIY"
              : clientType;

        const profileDoc = {
          email,
          user_full_name: displayName,
          cohort_code: cohort,
          roles,
          enrollment_ids: existing?.enrollment_ids?.length ? existing.enrollment_ids : [enrId],
          primary_role: primaryRole,
          client_type: resolvedType,
          diy_zip_enabled: diyChecked,
          updated_at: nowIso,
        };

        await Promise.all([
          setDoc(doc(db, "enrollment_emails", email), profileDoc, { merge: true }),
          setDoc(
            doc(db, "enrollments", enrId),
            {
              enrollment_id: enrId,
              user_email: email,
              user_full_name: displayName,
              cohort_code: cohort,
              role: primaryRole,
              client_type: resolvedType,
              diy_zip_enabled: diyChecked,
              enrolled_date: nowIso,
            },
            { merge: true }
          ),
        ]);
      })
    );

    const [enrSnap, emailSnap] = await Promise.all([
      getDocs(collection(db, "enrollments")),
      getDocs(collection(db, "enrollment_emails")),
    ]);
    STATE.enrollments = enrSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.enrollment_id).localeCompare(String(b.enrollment_id)));
    STATE.emailProfiles = emailSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.email).localeCompare(String(b.email)));

    renderFacilitator();
    $("enroll-emails").value = "";
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--success";
    alertEl.textContent = `Updated ${emails.length} enrollment${emails.length === 1 ? "" : "s"} (${diyChecked ? "Type 3 DIY ZIP enabled" : "Type 2 Guided Sandbox"}).`;
  } catch (err) {
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--error";
    alertEl.textContent = `Enrollment update failed: ${err.message}`;
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = origLabel;
  }
}

async function refreshTelemetry() {
  const btn = $("btn-refresh-telemetry");
  if (btn) btn.disabled = true;
  try {
    const email = String(STATE.profile?.email || auth.currentUser?.email || "").trim().toLowerCase();
    const progSnap = STATE.isFacilitator
      ? await getDocs(collection(db, "progress_tracking"))
      : await getDocs(query(collection(db, "progress_tracking"), where("user_email", "==", email)));
    STATE.progress = progSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(b.last_assessed_at).localeCompare(String(a.last_assessed_at)));
    renderFacilitator();
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function downloadDiyPackZip() {
  const alertEl = $("diy-download-alert");
  const btn = $("btn-download-diy-zip");
  const orig = btn.textContent;
  alertEl.style.display = "none";
  btn.disabled = true;
  btn.textContent = "Preparing ZIP...";

  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Sign in first to download the DIY pack.");
    const token = await user.getIdToken();
    const res = await fetch("/api/diy-pack.zip", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `Download failed (${res.status}).`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AI_Academy_DIY_Skills_and_Samples.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--success";
    alertEl.textContent = "Downloaded AI_Academy_DIY_Skills_and_Samples.zip (10 Skills + 4 Sample Documents).";
  } catch (err) {
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--error";
    alertEl.textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

function normalizeDomainInput(raw) {
  let clean = String(raw || "").trim().toLowerCase();
  if (clean.includes("@")) clean = clean.split("@").pop() || "";
  clean = clean.replace(/^https?:\/\//, "").replace(/\/.*$/, "").trim();
  return clean;
}

async function saveApprovedDomain() {
  const alertEl = $("domain-alert");
  const domainRaw = $("domain-name-input")?.value || "";
  const domain = normalizeDomainInput(domainRaw);
  const orgName = ($("domain-label-input")?.value || "").trim() || domain;
  const clientType = $("domain-client-type")?.value || "TYPE_2_SANDBOX";
  const diyChecked = Boolean($("domain-diy-zip")?.checked || clientType === "TYPE_3_DIY");

  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--error";
    alertEl.textContent = "Enter a valid domain such as company.com.au or @harbourline.com.au.";
    return;
  }

  const btn = $("btn-save-domain");
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Saving Domain...";

  try {
    const docData = {
      domain,
      organization_name: orgName,
      cohort_code: STATE.profile?.cohort_code || "BAY-2026-C1",
      client_type: diyChecked ? "TYPE_3_DIY" : clientType,
      diy_zip_enabled: diyChecked,
      enabled: true,
      approved_by: STATE.profile?.email || "facilitator",
      updated_at: new Date().toISOString(),
    };

    await setDoc(doc(db, "enrollment_domains", domain), docData, { merge: true });
    const domSnap = await getDocs(collection(db, "enrollment_domains"));
    STATE.domains = domSnap.docs
      .map((d) => d.data())
      .sort((a, b) => String(a.domain).localeCompare(String(b.domain)));

    renderFacilitator();
    $("domain-name-input").value = "";
    $("domain-label-input").value = "";
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--success";
    alertEl.textContent = `Approved @${domain} (${diyChecked ? "Type 3 DIY ZIP enabled" : "Type 2 Guided Sandbox"}). Any verified user from @${domain} can now sign in.`;
  } catch (err) {
    alertEl.style.display = "block";
    alertEl.className = "academy-alert academy-alert--error";
    alertEl.textContent = `Could not save domain ${domain}: ${err.message}`;
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

async function toggleDomainSetting(domain, field, checked, checkboxEl) {
  const alertEl = $("domain-alert");
  if (checkboxEl) checkboxEl.disabled = true;
  const cleanDomain = normalizeDomainInput(domain);
  const existing = STATE.domains.find((d) => d.domain === cleanDomain) || { domain: cleanDomain };

  const patch = {
    domain: cleanDomain,
    updated_at: new Date().toISOString(),
  };
  if (field === "enabled") {
    patch.enabled = Boolean(checked);
  } else if (field === "diy_zip_enabled") {
    patch.diy_zip_enabled = Boolean(checked);
    patch.client_type = checked ? "TYPE_3_DIY" : "TYPE_2_SANDBOX";
  }

  try {
    await setDoc(doc(db, "enrollment_domains", cleanDomain), patch, { merge: true });
    Object.assign(existing, patch);
    renderFacilitator();
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.className = "academy-alert academy-alert--success";
      alertEl.textContent =
        field === "enabled"
          ? `@${cleanDomain} sign-in access ${checked ? "enabled" : "paused"}.`
          : `@${cleanDomain} Type 3 DIY ZIP access ${checked ? "enabled" : "disabled"}.`;
    }
  } catch (err) {
    if (checkboxEl) checkboxEl.checked = !checked;
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.className = "academy-alert academy-alert--error";
      alertEl.textContent = `Could not update @${cleanDomain}: ${err.message}`;
    }
  } finally {
    if (checkboxEl) checkboxEl.disabled = false;
  }
}

async function sendWorkEmailSignInLink() {
  const statusEl = $("email-link-status");
  const emailInput = $("email-link-input");
  const btn = $("btn-email-link-signin");
  const email = String(emailInput?.value || "").trim().toLowerCase();

  statusEl.style.display = "none";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    statusEl.style.display = "block";
    statusEl.className = "academy-alert academy-alert--error";
    statusEl.textContent = "Enter your full work email address (for example m.vance@company.com.au).";
    emailInput?.focus();
    return;
  }

  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Sending Link...";

  try {
    await sendSignInLinkToEmail(auth, email, {
      url: `${window.location.origin}/academy`,
      handleCodeInApp: true,
    });
    window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, email);
    statusEl.style.display = "block";
    statusEl.className = "academy-alert academy-alert--success";
    statusEl.textContent = `Sign-in link sent to ${email}. Open the email on this browser to finish signing in.`;
  } catch (err) {
    statusEl.style.display = "block";
    statusEl.className = "academy-alert academy-alert--error";
    statusEl.textContent = `Could not send sign-in link: ${err.message}`;
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

async function completeEmailLinkIfPresent() {
  if (!isSignInWithEmailLink(auth, window.location.href)) return;
  let email = window.localStorage.getItem(EMAIL_LINK_STORAGE_KEY) || "";
  if (!email) {
    email = window.prompt("Confirm the work email address you requested the sign-in link for:") || "";
  }
  email = email.trim().toLowerCase();
  if (!email) return;

  try {
    await signInWithEmailLink(auth, email, window.location.href);
    window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  } catch (err) {
    const authErr = $("auth-error");
    if (authErr) {
      authErr.style.display = "block";
      authErr.textContent = `Email sign-in link error: ${err.message}`;
    }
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

  $("btn-download-diy-zip")?.addEventListener("click", downloadDiyPackZip);
  $("btn-refresh-telemetry")?.addEventListener("click", refreshTelemetry);
  $("fac-wf-select")?.addEventListener("change", updateFacilitatorBrief);
  $("btn-load-demo-sandbox")?.addEventListener("click", loadCaseDemoIntoSandbox);
  $("btn-toggle-skill-md")?.addEventListener("click", () => {
    const pre = $("fac-skill-md-preview");
    if (pre) pre.style.display = pre.style.display === "none" ? "block" : "none";
  });
  $("btn-copy-facilitator-skill")?.addEventListener("click", async () => {
    const alertEl = $("fac-skill-alert");
    const md = STATE.facilitatorSkill?.skill_markdown || "";
    try {
      await navigator.clipboard.writeText(md);
      alertEl.style.display = "block";
      alertEl.className = "academy-alert academy-alert--success";
      alertEl.textContent = "Copied Facilitator SKILL.md specification to clipboard.";
    } catch (err) {
      alertEl.style.display = "block";
      alertEl.className = "academy-alert academy-alert--error";
      alertEl.textContent = `Could not copy automatically: ${err.message}`;
    }
  });
  $("enroll-client-type")?.addEventListener("change", (e) => {
    const cb = $("enroll-diy-zip");
    if (cb) cb.checked = e.target.value === "TYPE_3_DIY";
  });
  $("btn-save-enrollment")?.addEventListener("click", saveBatchEnrollment);
  $("enrollments-tbody")?.addEventListener("change", (e) => {
    const target = e.target;
    if (target && target.classList.contains("diy-toggle-checkbox")) {
      toggleDiyZipAccess(target.dataset.email, target.checked, target);
    }
  });
  $("btn-email-link-signin")?.addEventListener("click", sendWorkEmailSignInLink);
  $("domain-client-type")?.addEventListener("change", (e) => {
    const cb = $("domain-diy-zip");
    if (cb) cb.checked = e.target.value === "TYPE_3_DIY";
  });
  $("btn-save-domain")?.addEventListener("click", saveApprovedDomain);
  $("domains-tbody")?.addEventListener("change", (e) => {
    const target = e.target;
    if (!target) return;
    if (target.classList.contains("domain-enabled-checkbox")) {
      toggleDomainSetting(target.dataset.domain, "enabled", target.checked, target);
    } else if (target.classList.contains("domain-diy-checkbox")) {
      toggleDomainSetting(target.dataset.domain, "diy_zip_enabled", target.checked, target);
    }
  });
  $("btn-run-security-audit")?.addEventListener("click", runSecurityAudit);
  $("btn-refresh-security-audits")?.addEventListener("click", loadSecurityAudits);
}

async function loadSecurityAudits() {
  const box = $("sec-audit-results");
  if (!box || !STATE.isFacilitator || !auth.currentUser) return;
  try {
    const token = await auth.currentUser.getIdToken();
    const res = await fetch("/api/security-audits", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load security audits");
    const audits = data.audits || [];
    if (!audits.length) {
      box.innerHTML = `<p class="ai_academy-card__meta">No saved security audits in D1 yet.</p>`;
      return;
    }
    const latest = audits[0];
    let findings = [];
    try { findings = JSON.parse(latest.auto_findings_json || "[]"); } catch {}
    box.innerHTML = `
      <div style="margin-bottom:10px;">
        <strong>Latest Audit:</strong> ${escapeHtml(latest.audit_id)} &mdash; ${escapeHtml(latest.client_name)} (${escapeHtml(latest.target_url)})
        &middot; <span class="ai_academy-badge ${latest.summary_issues_count > 0 ? "ai_academy-badge--warn" : "ai_academy-badge--success"}">${escapeHtml(String(latest.summary_issues_count))} issues</span>
        &middot; <span class="ai_academy-card__meta">${escapeHtml(latest.created_at)}</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="academy-table">
          <thead><tr><th>Domain</th><th>Check</th><th>Status</th><th>Observation</th></tr></thead>
          <tbody>
            ${findings.map((f) => `<tr>
              <td>${escapeHtml(f.domain_id)} ${escapeHtml(f.domain)}</td>
              <td>${escapeHtml(f.check)}</td>
              <td><span class="ai_academy-badge ${f.status === "CONTROL_OBSERVED" ? "ai_academy-badge--success" : "ai_academy-badge--warn"}">${escapeHtml(f.status)}</span></td>
              <td>${escapeHtml(f.observation)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="ai_academy-card__meta" style="margin-top:8px;">Saved audits in D1: ${audits.map((a) => escapeHtml(a.audit_id)).join(", ")}</div>
    `;
  } catch (err) {
    box.innerHTML = `<div class="academy-alert academy-alert--error" style="display:block;">${escapeHtml(err.message)}</div>`;
  }
}

async function runSecurityAudit() {
  const btn = $("btn-run-security-audit");
  const statusEl = $("sec-audit-status");
  if (!btn || !STATE.isFacilitator || !auth.currentUser) return;
  btn.disabled = true;
  if (statusEl) statusEl.textContent = "Running passive checks and saving to D1...";
  try {
    const token = await auth.currentUser.getIdToken();
    const res = await fetch("/api/security-audits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        client_name: ($("sec-client-name")?.value || "Aspen AI (Self-Audit)").trim(),
        target_url: ($("sec-target-url")?.value || "https://aspenai.com.au/").trim(),
        scope_notes: ($("sec-scope-notes")?.value || "").trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Security check failed");
    if (statusEl) statusEl.textContent = `Saved ${data.audit_id} (${data.summary_issues_count} issues).`;
    await loadSecurityAudits();
  } catch (err) {
    if (statusEl) statusEl.textContent = `Error: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
}

wireEvents();
completeEmailLinkIfPresent();

onAuthStateChanged(auth, async (user) => {
  if (!user || !user.email) {
    showPanel("auth-card");
    return;
  }

  const email = user.email.trim().toLowerCase();
  try {
    let profileData = null;
    const snap = await getDoc(doc(db, "enrollment_emails", email));
    if (snap.exists()) {
      profileData = snap.data();
    } else if (email.includes("@")) {
      const domain = email.split("@")[1];
      const domSnap = await getDoc(doc(db, "enrollment_domains", domain));
      if (domSnap.exists() && domSnap.data()?.enabled !== false) {
        const d = domSnap.data();
        const diyEnabled = Boolean(d.diy_zip_enabled);
        profileData = {
          email,
          user_full_name: user.displayName || `${d.organization_name || domain} Member`,
          cohort_code: d.cohort_code || "BAY-2026-C1",
          roles: ["TRAINEE"],
          primary_role: "TRAINEE",
          enrollment_ids: [`DOM-${domain}`],
          client_type: diyEnabled ? "TYPE_3_DIY" : d.client_type || "TYPE_2_SANDBOX",
          diy_zip_enabled: diyEnabled,
          approved_via_domain: domain,
        };
      }
    }

    if (!profileData) {
      $("denied-email").textContent = user.email;
      $("denied-reason").textContent =
        "Neither your email address nor your domain is currently approved by a facilitator.";
      showPanel("denied-card");
      return;
    }

    await loadPortalData(profileData);
    showPanel("portal-shell");
  } catch (err) {
    $("denied-email").textContent = user.email;
    $("denied-reason").textContent =
      "Access verification could not be completed (" + err.message + ").";
    showPanel("denied-card");
  }
});
