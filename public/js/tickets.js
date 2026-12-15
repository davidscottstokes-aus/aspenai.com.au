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
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const PREFILL_KEY = "aspen_tkt_prefill_v1";
const EMAIL_LINK_KEY = "aspen_tkt_email_for_signin";

const el = (id) => document.getElementById(id);

function saveLocalPrefill() {
  const data = {
    firstName: el("tkt-first-name").value.trim(),
    lastName: el("tkt-last-name").value.trim(),
    email: el("tkt-email").value.trim(),
    phone: el("tkt-phone").value.trim(),
    org: el("tkt-org").value.trim(),
    title: el("tkt-title").value.trim(),
    dept: el("tkt-dept").value.trim(),
    website: el("tkt-website").value.trim(),
  };
  try {
    localStorage.setItem(PREFILL_KEY, JSON.stringify(data));
  } catch {}
}

function applyPrefillFromUser(user) {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(PREFILL_KEY) || "{}");
  } catch {}

  if (user) {
    const parts = (user.displayName || "").trim().split(/\s+/);
    if (!el("tkt-first-name").value) el("tkt-first-name").value = saved.firstName || parts[0] || "";
    if (!el("tkt-last-name").value) el("tkt-last-name").value = saved.lastName || parts.slice(1).join(" ") || "";
    if (!el("tkt-email").value) el("tkt-email").value = user.email || saved.email || "";
  } else {
    if (!el("tkt-first-name").value && saved.firstName) el("tkt-first-name").value = saved.firstName;
    if (!el("tkt-last-name").value && saved.lastName) el("tkt-last-name").value = saved.lastName;
    if (!el("tkt-email").value && saved.email) el("tkt-email").value = saved.email;
  }
  if (!el("tkt-phone").value && saved.phone) el("tkt-phone").value = saved.phone;
  if (!el("tkt-org").value && saved.org) el("tkt-org").value = saved.org;
  if (!el("tkt-title").value && saved.title) el("tkt-title").value = saved.title;
  if (!el("tkt-dept").value && saved.dept) el("tkt-dept").value = saved.dept;
  if (!el("tkt-website").value && saved.website) el("tkt-website").value = saved.website;
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadTickets(user) {
  const sec = el("tkt-list-section");
  const container = el("tkt-list-container");
  if (!user) {
    sec.style.display = "none";
    return;
  }
  sec.style.display = "block";
  container.textContent = "Loading tickets...";
  try {
    const token = await user.getIdToken();
    const res = await fetch("/api/tickets", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load tickets");
    el("tkt-list-heading").textContent = data.isFacilitator
      ? `All Request Tickets (${data.tickets.length})`
      : `Your Request Tickets (${data.tickets.length})`;

    if (!data.tickets.length) {
      container.innerHTML = "<p class='tkt-muted'>No tickets submitted yet.</p>";
      return;
    }

    container.innerHTML = data.tickets
      .map((t) => {
        const badgeClass = `tkt-badge tkt-badge--${esc(t.state || "open")}`;
        const articlesHtml = (t.articles || [])
          .map(
            (a) => `<div class="tkt-article ${a.is_internal ? "tkt-article--internal" : ""}">
              <strong>${esc(a.author_name)}</strong> <span class="tkt-muted">(${esc(a.author_type)}${a.is_internal ? " · internal" : ""} · ${esc(a.created_at)})</span>
              <div style="margin-top:4px; white-space:pre-wrap;">${esc(a.body)}</div>
            </div>`
          )
          .join("");
        return `<div class="tkt-item">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <strong>${esc(t.ticket_number)} — ${esc(t.subject)}</strong>
            <span class="${badgeClass}">${esc(t.state)}</span>
          </div>
          <div class="tkt-muted" style="margin-top:4px;">
            ${esc(t.organization_name)} · ${esc(t.ticket_type)} · Priority: ${esc(t.priority)} · SLA Due: ${esc(t.sla_due_at)}
            ${t.evaluation_decision && t.evaluation_decision !== "PENDING" ? ` · Decision: <strong>${esc(t.evaluation_decision)}</strong>` : ""}
          </div>
          <div style="margin-top:8px; white-space:pre-wrap;">${esc(t.issue_text)}</div>
          ${articlesHtml ? `<div class="tkt-articles">${articlesHtml}</div>` : ""}
        </div>`;
      })
      .join("");
  } catch (err) {
    container.innerHTML = `<p class="tkt-status-msg is-err">${esc(err.message)}</p>`;
  }
}

async function completeEmailLinkIfPresent() {
  if (!isSignInWithEmailLink(auth, window.location.href)) return;
  let email = window.localStorage.getItem(EMAIL_LINK_KEY);
  if (!email) email = window.prompt("Confirm your email address to complete sign-in:");
  if (!email) return;
  await signInWithEmailLink(auth, email, window.location.href);
  window.localStorage.removeItem(EMAIL_LINK_KEY);
  window.history.replaceState({}, document.title, window.location.pathname);
}

el("tkt-google-signin").addEventListener("click", async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    el("tkt-auth-msg").textContent = err.message;
  }
});

el("tkt-send-link").addEventListener("click", async () => {
  const email = el("tkt-magic-email").value.trim();
  if (!email) return;
  try {
    await sendSignInLinkToEmail(auth, email, {
      url: `${window.location.origin}/tickets`,
      handleCodeInApp: true,
    });
    window.localStorage.setItem(EMAIL_LINK_KEY, email);
    el("tkt-auth-msg").textContent = `Sign-in link sent to ${email}.`;
  } catch (err) {
    el("tkt-auth-msg").textContent = err.message;
  }
});

el("tkt-signout").addEventListener("click", () => signOut(auth));
el("tkt-refresh-btn").addEventListener("click", () => loadTickets(auth.currentUser));

el("tkt-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = el("tkt-submit-btn");
  const msg = el("tkt-submit-msg");
  btn.disabled = true;
  msg.className = "tkt-status-msg";
  msg.textContent = "Submitting ticket...";
  saveLocalPrefill();

  try {
    let attachment = null;
    const fileInput = el("tkt-file");
    if (fileInput.files && fileInput.files[0]) {
      const f = fileInput.files[0];
      if (f.size > 1024 * 1024) throw new Error("Attachment exceeds 1 MB limit.");
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      attachment = {
        filename: f.name,
        contentType: f.type || "application/octet-stream",
        sizeBytes: f.size,
        dataB64: btoa(bin),
      };
    }

    const headers = { "Content-Type": "application/json" };
    if (auth.currentUser) {
      headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
    }

    const res = await fetch("/api/tickets", {
      method: "POST",
      headers,
      body: JSON.stringify({
        first_name: el("tkt-first-name").value.trim(),
        last_name: el("tkt-last-name").value.trim(),
        contact_email: el("tkt-email").value.trim(),
        phone: el("tkt-phone").value.trim(),
        organization_name: el("tkt-org").value.trim(),
        organization_title: el("tkt-title").value.trim(),
        organization_department: el("tkt-dept").value.trim(),
        website: el("tkt-website").value.trim(),
        ticket_type: el("tkt-type").value,
        priority: el("tkt-priority").value,
        queue_group: el("tkt-queue").value,
        tags: el("tkt-tags").value.trim(),
        subject: el("tkt-subject").value.trim(),
        issue_text: el("tkt-issue").value.trim(),
        attachment,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to submit ticket");
    msg.className = "tkt-status-msg is-ok";
    msg.textContent = `Ticket ${data.ticket_number} submitted! SLA due: ${data.sla_due_at}.`;
    el("tkt-subject").value = "";
    el("tkt-issue").value = "";
    el("tkt-file").value = "";
    if (auth.currentUser) await loadTickets(auth.currentUser);
  } catch (err) {
    msg.className = "tkt-status-msg is-err";
    msg.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    el("tkt-auth-status").textContent = `Signed in as ${user.email} (open access). Your details are prefilled below.`;
    el("tkt-google-signin").style.display = "none";
    el("tkt-email-link-box").style.display = "none";
    el("tkt-signout").style.display = "inline-block";
  } else {
    el("tkt-auth-status").textContent = "Open access: sign in with any Google account or email link to prefill your details and view your ticket history.";
    el("tkt-google-signin").style.display = "inline-block";
    el("tkt-email-link-box").style.display = "flex";
    el("tkt-signout").style.display = "none";
  }
  applyPrefillFromUser(user);
  loadTickets(user);
});

completeEmailLinkIfPresent().catch((err) => {
  el("tkt-auth-msg").textContent = err.message;
});
