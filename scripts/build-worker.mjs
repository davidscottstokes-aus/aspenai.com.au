import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = process.cwd();
const readPub = (rel) => fs.readFileSync(path.join(root, 'public', rel), 'utf8');

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function collectFiles(dir, baseDir) {
  const entries = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      entries.push(...collectFiles(full, baseDir));
    } else if (stat.isFile()) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      entries.push({ name: `AI_Academy_DIY_Pack/${rel}`, data: fs.readFileSync(full) });
    }
  }
  return entries;
}

function buildZipBuffer(dir) {
  const files = collectFiles(dir, dir);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.name, 'utf8');
    const raw = file.data;
    const deflated = zlib.deflateRawSync(raw);
    const useDeflate = deflated.length < raw.length;
    const comp = useDeflate ? deflated : raw;
    const method = useDeflate ? 8 : 0;
    const sum = crc32(raw);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x5421, 12);
    local.writeUInt32LE(sum, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x5421, 14);
    central.writeUInt32LE(sum, 16);
    central.writeUInt32LE(comp.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    localParts.push(local, comp);
    centralParts.push(central);
    offset += local.length + comp.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return {
    zipBuf: Buffer.concat([...localParts, centralBuf, eocd]),
    fileCount: files.length,
  };
}

const css = readPub('css/theme.css');
const academyHtml = readPub('academy.html');
const ticketsHtml = readPub('tickets.html');
const consultingOverviewHtml = readPub('consulting/index.html');
const consultingRoiHtml = readPub('consulting/roi-governance.html');
const consultingPrincipalHtml = readPub('consulting/principal.html');
const consultingSampleHtml = readPub('consulting/sample-project.html');
const consultingSowHtml = readPub('consulting/sow.html');
const academyJs = readPub('js/academy.js');
const ticketsJs = readPub('js/tickets.js');
const contactJs = readPub('js/contact.js');
const logoPngB64 = fs.readFileSync(path.join(root, 'public', 'logo.png')).toString('base64');
const roiXlsxB64 = fs.readFileSync(path.join(root, 'public', 'downloads', 'ai_executive_assistant_spreadsheets.xlsx')).toString('base64');
const { zipBuf, fileCount } = buildZipBuffer(path.join(root, 'seed', 'diy-pack'));
const diyPackZipB64 = zipBuf.toString('base64');

const workerCode = `/**
 * Aspen AI — https://aspenai.com.au (also serves www.aspenai.com.au & auth.aspenai.com.au)
 * Generated from public/ assets via scripts/build-worker.mjs
 *
 *   /                                         Home
 *   /consulting                               Consultancy Overview (Agentic Google Workspace)
 *   /consulting/roi-governance                AI Executive Assistant ROI & Governance Dashboard
 *   /consulting/principal                     Principal Profile — David Scott Stokes, qualified as FCA, PMP
 *   /consulting/sample-project                Sample Project — Harbourline Home & Hardware
 *   /consulting/sow                           Master Services Agreement & Statement of Work Library (alias: /sow)
 *   /downloads/ai_executive_assistant_spreadsheets.xlsx  Executive ROI Excel Workbook
 *   /academy                                  AI Academy Portal (Firebase Auth + Cloud Firestore)
 *   /privacy                Privacy Policy   (alias: /privacy-policy)
 *   /terms                  Terms of Service (alias: /terms-of-service)
 *   /css/theme.css          Aspen AI light theme
 *   /js/academy.js          AI Academy Portal Firebase client module
 *   /js/contact.js          Homepage contact form client script
 *   /api/contact            POST contact form -> Cloudflare Email Service
 *   /api/diy-pack.zip       GET Type 3 DIY Skills & Samples ZIP (Firebase Auth gated)
 *   /logo.png               Official Aspen AI OAuth PNG logo (120x120)
 *   /logo.svg               Legacy SVG fallback
 *   /robots.txt             robots.txt
 *   anything else           404
 */

const LOGO_PNG_B64 = ${JSON.stringify(logoPngB64)};
const LOGO_PNG = Uint8Array.from(atob(LOGO_PNG_B64), (c) => c.charCodeAt(0));
const DIY_PACK_ZIP_B64 = ${JSON.stringify(diyPackZipB64)};
const DIY_PACK_ZIP = Uint8Array.from(atob(DIY_PACK_ZIP_B64), (c) => c.charCodeAt(0));
const ROI_XLSX_B64 = ${JSON.stringify(roiXlsxB64)};
const ROI_XLSX = Uint8Array.from(atob(ROI_XLSX_B64), (c) => c.charCodeAt(0));

const CSS = ${JSON.stringify(css)};
const ACADEMY_HTML = ${JSON.stringify(academyHtml)};
const TICKETS_HTML = ${JSON.stringify(ticketsHtml)};
const CONSULTING_OVERVIEW_HTML = ${JSON.stringify(consultingOverviewHtml)};
const CONSULTING_ROI_HTML = ${JSON.stringify(consultingRoiHtml)};
const CONSULTING_PRINCIPAL_HTML = ${JSON.stringify(consultingPrincipalHtml)};
const CONSULTING_SAMPLE_HTML = ${JSON.stringify(consultingSampleHtml)};
const CONSULTING_SOW_HTML = ${JSON.stringify(consultingSowHtml)};
const ACADEMY_JS = ${JSON.stringify(academyJs)};
const TICKETS_JS = ${JSON.stringify(ticketsJs)};
const CONTACT_JS = ${JSON.stringify(contactJs)};

const LOGO_SVG = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Aspen AI">
<rect width="200" height="200" fill="#FFFFFF"/>
<defs>
<g id="lf">
<path d="M0 -24 C15 -17 19 3 0 24 C-19 3 -15 -17 0 -24 Z" fill="#0072AC"/>
<path d="M0 -11 L0 11" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
<circle cx="0" cy="-11" r="2.8" fill="#FFFFFF"/>
</g>
</defs>
<g stroke="#003A5D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
<path d="M100 118 L100 64"/>
<path d="M100 126 L100 110 L117 90 L117 68"/>
<path d="M100 126 L100 110 L83 90 L83 68"/>
<path d="M100 140 L100 124 L130 100 L130 80"/>
<path d="M100 140 L100 124 L70 100 L70 80"/>
<path d="M100 154 L100 138 L136 112 L136 96"/>
<path d="M100 154 L100 138 L64 112 L64 96"/>
</g>
<g>
<use href="#lf" transform="translate(100 40)"/>
<use href="#lf" transform="translate(128 47) rotate(28)"/>
<use href="#lf" transform="translate(72 47) rotate(-28)"/>
<use href="#lf" transform="translate(150 66) rotate(56)"/>
<use href="#lf" transform="translate(50 66) rotate(-56)"/>
<use href="#lf" transform="translate(160 94) rotate(84)"/>
<use href="#lf" transform="translate(40 94) rotate(-84)"/>
</g>
<g fill="#29ABE2">
<circle cx="88" cy="74" r="4"/>
<circle cx="112" cy="74" r="4"/>
<circle cx="100" cy="88" r="4"/>
<circle cx="76" cy="98" r="4"/>
<circle cx="124" cy="98" r="4"/>
<circle cx="66" cy="122" r="4"/>
<circle cx="134" cy="122" r="4"/>
<circle cx="92" cy="134" r="4"/>
<circle cx="108" cy="134" r="4"/>
<circle cx="56" cy="112" r="4"/>
<circle cx="144" cy="112" r="4"/>
</g>
<g fill="#FFFFFF" stroke="#003A5D" stroke-width="6">
<circle cx="46" cy="128" r="7"/>
<circle cx="154" cy="128" r="7"/>
<circle cx="74" cy="152" r="7"/>
<circle cx="126" cy="152" r="7"/>
</g>
<path d="M93 180 C93 152 93 132 93 120 C93 110 96 102 100 98 C104 102 107 110 107 120 C107 132 107 152 107 180 Z" fill="#003A5D"/>
<g fill="#FFFFFF">
<circle cx="100" cy="146" r="3.4"/>
<circle cx="100" cy="159" r="3.4"/>
<circle cx="100" cy="172" r="3.4"/>
</g>
<path d="M32 180 L168 180" stroke="#003A5D" stroke-width="10" stroke-linecap="round"/>
</svg>\`;

const HEADER = (active) => \`<header class="ai_academy-navbar">
<a class="ai_academy-navbar__brand" href="/">
<img class="ai_academy-navbar__logo" src="/logo.png" alt="Aspen AI Logo" width="40" height="40" />
<span>Aspen AI</span>
</a>
<nav class="ai_academy-navbar__nav" aria-label="Primary">
<a class="ai_academy-navbar__link\${active === "/" ? " is-active" : ""}" href="/"\${active === "/" ? ' aria-current="page"' : ""}>Home</a>
<a class="ai_academy-navbar__link\${active.startsWith("/consulting") ? " is-active" : ""}" href="/consulting"\${active.startsWith("/consulting") ? ' aria-current="page"' : ""}>Consulting</a>
<a class="ai_academy-navbar__link\${active === "/academy" ? " is-active" : ""}" href="/academy"\${active === "/academy" ? ' aria-current="page"' : ""}>Academy</a>
<a class="ai_academy-navbar__link\${active === "/tickets" ? " is-active" : ""}" href="/tickets"\${active === "/tickets" ? ' aria-current="page"' : ""}>Request Tickets</a>
<a class="ai_academy-navbar__link\${active === "/privacy" ? " is-active" : ""}" href="/privacy"\${active === "/privacy" ? ' aria-current="page"' : ""}>Privacy Policy</a>
<a class="ai_academy-navbar__link\${active === "/terms" ? " is-active" : ""}" href="/terms"\${active === "/terms" ? ' aria-current="page"' : ""}>Terms of Service</a>
</nav>
</header>\`;

const FOOTER = \`<footer class="ai_academy-footer">
<div>&copy; 2026 Aspen AI (Melbourne, Australia). All rights reserved.</div>
<div class="ai_academy-footer__links">
<a href="/">Home</a>
<a href="/consulting">Consulting</a>
<a href="/academy">Academy</a>
<a href="/tickets">Request Tickets</a>
<a href="/privacy">Privacy Policy</a>
<a href="/terms">Terms of Service</a>
<a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a>
</div>
</footer>\`;

function layout(title, active, body, canonicalPath) {
  const canonicalTag = canonicalPath ? \`\\n<link rel="canonical" href="https://aspenai.com.au\${canonicalPath}" />\` : "";
  return \`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>\${title} | Aspen AI</title>
<meta name="description" content="Aspen AI provides practical AI architecture, workflow automation, AI Academy training, and governed Google Workspace integrations." />\${canonicalTag}
<link rel="icon" type="image/png" sizes="120x120" href="/logo.png" />
<link rel="apple-touch-icon" href="/logo.png" />
<link rel="stylesheet" href="/css/theme.css" />
</head>
<body>
\${HEADER(active)}
<main class="ai_academy-container">
\${body}
</main>
\${FOOTER}
</body>
</html>
\`;
}

const HOME_BODY = ${JSON.stringify(
  `<section class="ai_academy-card ai_academy-card--accent-top" style="margin-bottom: 24px; padding: 32px;">
<div style="display: flex; align-items: center; gap: 18px; flex-wrap: wrap; margin-bottom: 14px;">
<img src="/logo.png" alt="Aspen AI Logo" width="72" height="72" style="border-radius: 10px; border: 1px solid var(--ai_academy-border); background: #FFFFFF; padding: 4px;" />
<div>
<span class="ai_academy-badge ai_academy-badge--info" style="margin-bottom: 8px;">Melbourne, Australia | SME AI Enablement</span>
<h1 class="ai_academy-page-title" style="font-size: 2rem;">Practical AI Architecture &amp; Workflow Automation</h1>
</div>
</div>
<p class="ai_academy-page-subtitle" style="font-size: 1.05rem; max-width: 820px; margin-bottom: 24px;">
<strong>Aspen AI</strong> (aspenai.com.au) helps business owners, consultants, and operational teams replace manual bottlenecks with governed, low-code AI workflows built on Google Workspace and modern cloud infrastructure.
</p>
<div style="display: flex; gap: 12px; flex-wrap: wrap;">
<a href="/consulting" class="ai_academy-btn ai_academy-btn--primary">Explore Consulting</a>
<a href="/academy" class="ai_academy-btn ai_academy-btn--primary">Open AI Academy Portal</a>
<a href="#contact-aspen-ai" id="contact-cta-btn" class="ai_academy-btn ai_academy-btn--secondary">Contact Aspen AI</a>
<a href="/privacy" class="ai_academy-btn ai_academy-btn--secondary">Privacy Policy</a>
<a href="/terms" class="ai_academy-btn ai_academy-btn--secondary">Terms of Service</a>
</div>
</section>

<section class="ai_academy-grid" style="margin-bottom: 24px;">
<div class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Workflow Triage &amp; Automation</h2>
<div class="ai_academy-card__meta">Process Simplification &amp; Cloud Builds</div>
</div>
</div>
<p>We audit existing operational workflows to remove redundant steps before deploying reliable automations across Google Workspace, Firestore, and cloud APIs.</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--success">Low-Code &amp; Maintainable</span>
</div>
</div>

<div class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Aspen AI Academy</h2>
<div class="ai_academy-card__meta">Structured Training &amp; Prompt Engines</div>
</div>
</div>
<p>Hands-on workshops, reusable skill templates, and guided cohort resources designed to turn everyday practitioners into confident AI operators.</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--info">Cohort &amp; Client Portal</span>
</div>
</div>

<div class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Executive &amp; Financial Rigor</h2>
<div class="ai_academy-card__meta">Qualified as Chartered Accountant (PwC) &amp; PMP</div>
</div>
</div>
<p>Led by David Scott Stokes, every engagement balances technical speed with commercial viability, risk governance, and measurable return on investment.</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--info">Commercial Governance</span>
</div>
</div>
</section>

<section class="ai_academy-grid" style="margin-bottom: 24px;" aria-label="Three Client Engagement Pathways">
<div class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Type 1: Done For You</h2>
<div class="ai_academy-card__meta">Full Delivery &middot; No Academy Required</div>
</div>
</div>
<p>Aspen AI architects, builds, and maintains your workflow automations end-to-end inside Google Workspace and cloud APIs so your team can focus on operations without attending training (<a href="/consulting">Explore Consulting</a> &middot; <a href="/consulting/sample-project">Sample Project</a>).</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--info">Turnkey Implementation</span>
</div>
</div>

<div class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Type 2: Guided Sandbox</h2>
<div class="ai_academy-card__meta">Facilitated Classroom &middot; 20+ Concurrent Seats</div>
</div>
</div>
<p>Learn enough AI governance inside the <a href="/academy">AI Academy Portal</a> under a live facilitator to direct your project confidently without becoming a full-time AI specialist.</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--success">Facilitated Sandbox</span>
</div>
</div>

<div class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Type 3: DIY Skills &amp; Samples</h2>
<div class="ai_academy-card__meta">Portable ZIP Pack &middot; Facilitator-Provisioned</div>
</div>
</div>
<p>For self-directed teams building internally: receive a zipped bundle containing all 10 portable <code>SKILL.md</code> files and real sample Scribe workflows enabled in your Academy profile.</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--warning">DIY ZIP Enablement</span>
</div>
</div>
</section>

<section id="contact-aspen-ai" class="ai_academy-card ai_academy-card--accent-top" style="margin-bottom: 24px;" tabindex="-1">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Contact Aspen AI</h2>
<div class="ai_academy-card__meta">Share your contact details and what you want to achieve — sent directly to David Scott Stokes</div>
</div>
</div>
<form id="aspen-contact-form" novalidate>
<div class="ai_academy-form-row">
<div class="academy-form-group">
<label for="contact-name">Your Name <span aria-hidden="true">*</span></label>
<input id="contact-name" name="name" type="text" class="ai_academy-input" maxlength="120" required autocomplete="name" placeholder="Jane Citizen" />
</div>
<div class="academy-form-group">
<label for="contact-email">Email Address <span aria-hidden="true">*</span></label>
<input id="contact-email" name="email" type="email" class="ai_academy-input" maxlength="160" required autocomplete="email" placeholder="jane@company.com.au" />
</div>
</div>
<div class="ai_academy-form-row">
<div class="academy-form-group">
<label for="contact-org">Phone or Organisation (optional)</label>
<input id="contact-org" name="organization" type="text" class="ai_academy-input" maxlength="160" autocomplete="organization" placeholder="Company name or phone number" />
</div>
<div class="academy-form-group">
<label for="contact-client-type">Preferred Engagement Track (optional)</label>
<select id="contact-client-type" name="clientType" class="ai_academy-input">
<option value="">Not sure yet / General enquiry</option>
<option value="Type 1: Done For You (No Academy needed)">Type 1 — Done For You (Turnkey delivery, no Academy)</option>
<option value="Type 2: Guided Sandbox with Facilitator">Type 2 — Guided Sandbox with Facilitator</option>
<option value="Type 3: DIY Skills &amp; Sample Documents ZIP">Type 3 — DIY Skills &amp; Sample Documents (.zip)</option>
</select>
</div>
</div>
<div class="academy-form-group">
<label for="contact-goal">What is your goal? <span aria-hidden="true">*</span></label>
<textarea id="contact-goal" name="goal" rows="4" class="ai_academy-input" maxlength="3000" required placeholder="Tell us about the workflow you want to automate, AI Academy training, or advisory question..."></textarea>
</div>
<div class="ai_academy-hp" aria-hidden="true">
<label for="contact-website">Website</label>
<input id="contact-website" name="website" type="text" tabindex="-1" autocomplete="off" />
</div>
<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
<button id="contact-submit-btn" type="submit" class="ai_academy-btn ai_academy-btn--primary">Send Message</button>
<span style="font-size: 0.875rem; color: var(--ai_academy-text-secondary);">Or email <a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a> directly.</span>
</div>
<div id="contact-status" class="academy-alert" role="status" aria-live="polite" hidden></div>
</form>
</section>
<script src="/js/contact.js" defer></script>

<section class="ai_academy-card">
<div class="ai_academy-card__header">
<div>
<h2 class="ai_academy-card__title">Application Purpose &amp; Google User Data Policy</h2>
<div class="ai_academy-card__meta">OAuth 2.0 Verification &amp; Security Disclosure</div>
</div>
</div>
<p>
Aspen AI provides authorized productivity tools, client portals, and training platforms that connect with Google accounts via OAuth 2.0. When you sign in or grant Google Workspace permissions, Aspen AI requests access strictly to the specific scopes you approve on the Google consent screen in order to authenticate your session, enroll or manage Academy access, or execute the workflow you request.
</p>
<p>
Your Google user data is never sold, shared for marketing, used for advertising, or used to train generalized AI/ML models, in full adherence to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Google API Services User Data Policy</a> (including Limited Use requirements). Review our <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Service</a>, or contact <a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a>.
</p>
</section>`
)};

const PRIVACY_BODY = ${JSON.stringify(
  `<div class="ai_academy-page-header">
<div>
<h1 class="ai_academy-page-title">Privacy Policy</h1>
<p class="ai_academy-page-subtitle">Effective Date: 13 December 2026</p>
</div>
</div>
<div class="ai_academy-card">
<p>This Privacy Policy explains how <strong>Aspen AI</strong> ("we", "our", "us") collects, uses, stores, and protects information when you visit <a href="https://aspenai.com.au">https://aspenai.com.au</a> (and associated subdomains such as <a href="https://auth.aspenai.com.au">https://auth.aspenai.com.au</a>) or authorize access to your Google account via Google OAuth 2.0.</p>
<h2>1. Information We Access</h2>
<ul>
<li><strong>Account Information:</strong> Basic profile information (such as your name, email address, and profile identifier) when you sign in with Google OAuth.</li>
<li><strong>Authorized Google Service Data:</strong> Only the specific Google Workspace or account data corresponding to the OAuth scopes you explicitly consent to on the Google authorization screen, solely to perform the workflow or service action you request.</li>
<li><strong>Operational Logs:</strong> Minimal technical request metadata (such as timestamps and HTTP status codes) needed to maintain security, reliability, and abuse prevention.</li>
</ul>
<h2>2. How We Use Information</h2>
<p>We use accessed information strictly to:</p>
<ul>
<li>Authenticate your identity and manage authorized access to Aspen AI portals and tools.</li>
<li>Execute the specific consulting, training, or productivity workflows that you initiate.</li>
<li>Maintain platform security, diagnose technical issues, and comply with applicable law.</li>
</ul>
<h2>3. Google API Services User Data Policy (Limited Use)</h2>
<p>Aspen AI's use and transfer to any other app of information received from Google APIs will adhere to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Google API Services User Data Policy</a>, including the Limited Use requirements:</p>
<ul>
<li>We do <strong>not</strong> sell Google user data or share it with third parties for advertising, data brokering, or marketing.</li>
<li>We do <strong>not</strong> use Google Workspace or Google user data to train generalized artificial intelligence or machine learning models.</li>
<li>Human access to Google user data does not occur unless you give explicit affirmative consent for support or troubleshooting, it is necessary for security or legal compliance, or data is aggregated and anonymized for internal operations.</li>
</ul>
<h2>4. Data Storage, Retention &amp; Deletion</h2>
<p>All traffic between your browser, Google OAuth, and Aspen AI is encrypted using HTTPS/TLS. OAuth tokens and any operational records are retained only as long as necessary to provide the requested functionality. You may revoke Aspen AI's access at any time via your <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">Google Account Permissions</a> page, or request deletion of your stored data by emailing <a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a>.</p>
<h2>5. Contact Us</h2>
<p>For privacy questions, Australian Privacy Principles (APP) inquiries, or data deletion requests, contact David Scott Stokes at <a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a>.</p>
</div>`
)};

const TERMS_BODY = ${JSON.stringify(
  `<div class="ai_academy-page-header">
<div>
<h1 class="ai_academy-page-title">Terms of Service</h1>
<p class="ai_academy-page-subtitle">Effective Date: 13 December 2026</p>
</div>
</div>
<div class="ai_academy-card">
<p>By accessing or using services provided by <strong>Aspen AI</strong> through <a href="https://aspenai.com.au">https://aspenai.com.au</a> (and associated subdomains such as <a href="https://auth.aspenai.com.au">https://auth.aspenai.com.au</a>), you agree to these Terms of Service.</p>
<h2>1. Services</h2>
<p>Aspen AI provides AI consulting, training (including Aspen AI Academy), and authorized productivity and workflow integrations. Certain features allow you to authenticate or connect third-party services such as Google OAuth 2.0.</p>
<h2>2. Acceptable Use</h2>
<ul>
<li>You must only connect accounts and data that you are authorized to access and use.</li>
<li>You agree not to misuse the service, attempt unauthorized access, or interfere with platform availability or security.</li>
</ul>
<h2>3. Third-Party Services &amp; Privacy</h2>
<p>Integrations with Google services are governed by your Google account permissions and Google's own terms and policies, in addition to our <a href="/privacy">Privacy Policy</a>.</p>
<h2>4. Disclaimer &amp; Limitation of Liability</h2>
<p>Except as required by applicable law (including non-excludable consumer guarantees under the Australian Consumer Law), services and integrations are provided "as is" without warranties of uninterrupted availability. To the maximum extent permitted by law, Aspen AI is not liable for indirect or consequential damages arising from use of the site or integrations.</p>
<h2>5. Changes &amp; Contact</h2>
<p>We may update these Terms from time to time by posting the revised version on this page. Questions may be directed to <a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a>.</p>
</div>`
)};

const NOT_FOUND_BODY = \`<div class="ai_academy-page-header">
<div>
<h1 class="ai_academy-page-title">Page Not Found</h1>
<p class="ai_academy-page-subtitle">The page you requested does not exist.</p>
</div>
</div>
<div class="ai_academy-card">
<p>We couldn't find the page you were looking for. It may have moved or no longer exists.</p>
<p><a class="ai_academy-btn ai_academy-btn--primary" href="/">Return to the home page</a></p>
</div>\`;

const PAGES = {
  "/": layout("Practical AI Architecture, Workflow Automation & Academy", "/", HOME_BODY, "/"),
  "/consulting": CONSULTING_OVERVIEW_HTML,
  "/consulting/roi-governance": CONSULTING_ROI_HTML,
  "/consulting/principal": CONSULTING_PRINCIPAL_HTML,
  "/consulting/sample-project": CONSULTING_SAMPLE_HTML,
  "/consulting/sow": CONSULTING_SOW_HTML,
  "/academy": ACADEMY_HTML,
  "/tickets": TICKETS_HTML,
  "/privacy": layout("Privacy Policy", "/privacy", PRIVACY_BODY, "/privacy"),
  "/terms": layout("Terms of Service", "/terms", TERMS_BODY, "/terms"),
};

const ALIASES = {
  "/privacy-policy": "/privacy",
  "/terms-of-service": "/terms",
  "/consulting/overview": "/consulting",
  "/sample-project": "/consulting/sample-project",
  "/sow": "/consulting/sow",
  "/ticket": "/tickets",
  "/support": "/tickets",
};

const ROBOTS = "User-agent: *\\nAllow: /\\n";

const HTML_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "public, max-age=300",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' https://www.gstatic.com https://apis.google.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self';",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
};

const SECURITY_TXT = "Contact: mailto:david.scott.stokes@aspenai.com.au\\nExpires: 2027-12-31T23:59:59Z\\nPreferred-Languages: en\\nCanonical: https://aspenai.com.au/.well-known/security.txt\\n";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const CONTACT_RECIPIENT = { email: "david.scott.stokes@gmail.com", name: "David Scott Stokes" };
const CONTACT_SENDER = { email: "contact@aspenai.com.au", name: "Aspen AI Website" };

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanSingleLine(value, maxLen) {
  return String(value || "").replace(/[\\r\\n\\t<>]/g, " ").replace(/\\s+/g, " ").trim().slice(0, maxLen);
}

async function handleContactRequest(request, env, method) {
  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { Allow: "POST, OPTIONS", "Cache-Control": "no-store" },
    });
  }
  if (method !== "POST") {
    return jsonResponse({ error: "Method Not Allowed" }, 405, { Allow: "POST, OPTIONS" });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request payload." }, 400);
  }

  if (!payload || typeof payload !== "object") {
    return jsonResponse({ error: "Invalid contact payload." }, 400);
  }

  const honeypot = String(payload.website || "").trim();
  if (honeypot) {
    return jsonResponse({ ok: true, message: "Thank you — your message has been sent." }, 200);
  }

  const name = cleanSingleLine(payload.name, 120);
  const email = cleanSingleLine(payload.email, 160);
  const organization = cleanSingleLine(payload.organization, 160);
  const clientType = cleanSingleLine(payload.clientType, 120);
  const goal = String(payload.goal || "").trim().slice(0, 3000);

  if (name.length < 2) {
    return jsonResponse({ error: "Please enter your name." }, 400);
  }
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return jsonResponse({ error: "Please enter a valid email address." }, 400);
  }
  if (goal.length < 5) {
    return jsonResponse({ error: "Please describe your goal before sending." }, 400);
  }

  if (!env || !env.EMAIL || typeof env.EMAIL.send !== "function") {
    console.error("Missing EMAIL send_email binding on worker env.");
    return jsonResponse({ error: "Contact form delivery is temporarily unavailable. Please email david.scott.stokes@aspenai.com.au." }, 503);
  }

  const submittedAt = new Date().toISOString();
  const subjectSuffix = organization ? \` (\${organization})\` : "";
  const subject = \`[Aspen AI Enquiry] \${name}\${subjectSuffix}\`.slice(0, 140);
  const textLines = [
    "New enquiry submitted via aspenai.com.au",
    "",
    \`Name: \${name}\`,
    \`Email: \${email}\`,
    organization ? \`Phone / Organisation: \${organization}\` : null,
    clientType ? \`Engagement Track: \${clientType}\` : null,
    \`Submitted (UTC): \${submittedAt}\`,
    "",
    "Visitor Goal:",
    goal,
  ].filter((line) => line !== null);

  const html = \`<!DOCTYPE html>
<html lang="en">
<body style="font-family: Segoe UI, Arial, sans-serif; color: #1C252C; background: #F4F6F9; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #D8E0E8; border-top: 4px solid #0072AC; border-radius: 8px; padding: 24px;">
    <h2 style="margin: 0 0 8px; color: #003A5D;">New Enquiry — Aspen AI</h2>
    <p style="margin: 0 0 18px; color: #4E5D6C; font-size: 14px;">Submitted from the contact form on aspenai.com.au</p>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
      <tr><td style="padding: 6px 0; font-weight: 600; width: 170px; color: #4E5D6C;">Name</td><td style="padding: 6px 0;">\${escapeHtml(name)}</td></tr>
      <tr><td style="padding: 6px 0; font-weight: 600; color: #4E5D6C;">Email</td><td style="padding: 6px 0;"><a href="mailto:\${escapeHtml(email)}">\${escapeHtml(email)}</a></td></tr>
      \${organization ? \`<tr><td style="padding: 6px 0; font-weight: 600; color: #4E5D6C;">Phone / Organisation</td><td style="padding: 6px 0;">\${escapeHtml(organization)}</td></tr>\` : ""}
      \${clientType ? \`<tr><td style="padding: 6px 0; font-weight: 600; color: #4E5D6C;">Engagement Track</td><td style="padding: 6px 0;">\${escapeHtml(clientType)}</td></tr>\` : ""}
      <tr><td style="padding: 6px 0; font-weight: 600; color: #4E5D6C;">Submitted (UTC)</td><td style="padding: 6px 0;">\${escapeHtml(submittedAt)}</td></tr>
    </table>
    <div style="background: #F4F6F9; border: 1px solid #D8E0E8; border-radius: 6px; padding: 14px;">
      <div style="font-weight: 600; font-size: 13px; color: #003A5D; margin-bottom: 6px;">Visitor Goal</div>
      <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.5;">\${escapeHtml(goal)}</div>
    </div>
  </div>
</body>
</html>\`;

  try {
    const result = await env.EMAIL.send({
      from: CONTACT_SENDER,
      to: CONTACT_RECIPIENT,
      replyTo: { email, name },
      subject,
      text: textLines.join("\\n"),
      html,
    });
    return jsonResponse({
      ok: true,
      messageId: result?.messageId || null,
      message: "Thank you — your message has been sent to David at Aspen AI.",
    });
  } catch (error) {
    console.error("Failed to send contact email", error?.code, error?.message || error);
    return jsonResponse({ error: "Unable to send your message right now. Please email david.scott.stokes@aspenai.com.au directly." }, 502);
  }
}

const FIREBASE_PROJECT_ID = "ai-academy-b56b5";
const FIREBASE_JWK_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

function base64UrlToBytes(input) {
  const padded = String(input).replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4);
  const raw = atob(padded);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function verifyFirebaseToken(idToken) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3) throw new Error("Malformed token");

  const header = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])));
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported token algorithm");

  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== FIREBASE_PROJECT_ID) throw new Error("Invalid audience");
  if (payload.iss !== \`https://securetoken.google.com/\${FIREBASE_PROJECT_ID}\`) throw new Error("Invalid issuer");
  if (!payload.sub || !payload.email || payload.email_verified !== true) throw new Error("Unverified email");
  if (!payload.exp || Number(payload.exp) <= now) throw new Error("Expired token");

  const jwkRes = await fetch(FIREBASE_JWK_URL, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!jwkRes.ok) throw new Error("Could not load signing keys");
  const { keys } = await jwkRes.json();
  const jwk = Array.isArray(keys) ? keys.find((k) => k.kid === header.kid) : null;
  if (!jwk) throw new Error("Unknown signing key");

  const cryptoKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const signedBytes = new TextEncoder().encode(\`\${parts[0]}.\${parts[1]}\`);
  const sigBytes = base64UrlToBytes(parts[2]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", cryptoKey, sigBytes, signedBytes);
  if (!valid) throw new Error("Invalid token signature");

  return String(payload.email).trim().toLowerCase();
}

async function handleDiyZipRequest(request, method) {
  if (method !== "GET" && method !== "HEAD") {
    return jsonResponse({ error: "Method Not Allowed" }, 405, { Allow: "GET, HEAD" });
  }

  const authHeader = request.headers.get("Authorization") || "";
  const match = authHeader.match(/^Bearer\\s+(.+)$/i);
  if (!match) {
    return jsonResponse({ error: "Authentication required." }, 401);
  }
  const idToken = match[1].trim();

  let email;
  try {
    email = await verifyFirebaseToken(idToken);
  } catch (err) {
    return jsonResponse({ error: \`Invalid authentication token: \${err.message}\` }, 401);
  }

  const fsUrl = \`https://firestore.googleapis.com/v1/projects/\${FIREBASE_PROJECT_ID}/databases/(default)/documents/enrollment_emails/\${encodeURIComponent(email)}\`;
  const fsRes = await fetch(fsUrl, { headers: { Authorization: \`Bearer \${idToken}\` } });

  let diyEnabled = false;
  let isFac = false;
  let isEnrolledAccount = false;

  if (fsRes.ok) {
    isEnrolledAccount = true;
    const profileDoc = await fsRes.json();
    const fields = profileDoc?.fields || {};
    diyEnabled = Boolean(fields.diy_zip_enabled?.booleanValue);
    const roles = (fields.roles?.arrayValue?.values || []).map((v) => v.stringValue);
    isFac = roles.includes("FACILITATOR") || roles.includes("ADMIN");
  } else if (email.includes("@")) {
    const domain = email.split("@")[1];
    const domUrl = \`https://firestore.googleapis.com/v1/projects/\${FIREBASE_PROJECT_ID}/databases/(default)/documents/enrollment_domains/\${encodeURIComponent(domain)}\`;
    const domRes = await fetch(domUrl, { headers: { Authorization: \`Bearer \${idToken}\` } });
    if (domRes.ok) {
      const domDoc = await domRes.json();
      const domFields = domDoc?.fields || {};
      if (domFields.enabled?.booleanValue !== false) {
        isEnrolledAccount = true;
        diyEnabled = Boolean(domFields.diy_zip_enabled?.booleanValue);
      }
    }
  }

  if (!isEnrolledAccount) {
    return jsonResponse({ error: "Your account or email domain is not currently enrolled in the AI Academy portal." }, 403);
  }

  if (!diyEnabled && !isFac) {
    return jsonResponse({
      error: "Type 3 DIY ZIP download is not enabled for this account. Ask your facilitator to enable the DIY checkbox.",
    }, 403);
  }

  return new Response(method === "HEAD" ? null : DIY_PACK_ZIP, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="AI_Academy_DIY_Skills_and_Samples.zip"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function handleTicketsRequest(request, env, method) {
  if (!env.TICKETS_DB) {
    return jsonResponse({ error: "Ticket database binding (TICKETS_DB) is not configured." }, 500);
  }

  if (method === "GET") {
    const authHeader = request.headers.get("Authorization") || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!idToken) return jsonResponse({ error: "Sign in to view your tickets." }, 401);

    let email = "";
    try {
      email = (await verifyFirebaseToken(idToken)).toLowerCase();
    } catch (err) {
      return jsonResponse({ error: \`Invalid authentication token: \${err.message}\` }, 401);
    }

    let isFacilitator = false;
    try {
      const fsUrl = \`https://firestore.googleapis.com/v1/projects/\${FIREBASE_PROJECT_ID}/databases/(default)/documents/enrollment_emails/\${encodeURIComponent(email)}\`;
      const fsRes = await fetch(fsUrl, { headers: { Authorization: \`Bearer \${idToken}\` } });
      if (fsRes.ok) {
        const profileDoc = await fsRes.json();
        const roles = (profileDoc?.fields?.roles?.arrayValue?.values || []).map((v) => v.stringValue);
        isFacilitator = roles.includes("FACILITATOR") || roles.includes("ADMIN");
      }
    } catch {}

    const tktQuery = isFacilitator
      ? env.TICKETS_DB.prepare("SELECT * FROM tickets ORDER BY created_at DESC LIMIT 100")
      : env.TICKETS_DB.prepare("SELECT * FROM tickets WHERE lower(contact_email) = ? ORDER BY created_at DESC LIMIT 50").bind(email);
    const { results: tickets } = await tktQuery.all();

    for (const t of tickets) {
      const artQuery = isFacilitator
        ? env.TICKETS_DB.prepare("SELECT id, author_type, author_name, is_internal, subject, body, created_at FROM ticket_articles WHERE ticket_number = ? ORDER BY id ASC").bind(t.ticket_number)
        : env.TICKETS_DB.prepare("SELECT id, author_type, author_name, is_internal, subject, body, created_at FROM ticket_articles WHERE ticket_number = ? AND is_internal = 0 ORDER BY id ASC").bind(t.ticket_number);
      const { results: articles } = await artQuery.all();
      t.articles = articles || [];
    }
    return jsonResponse({ isFacilitator, tickets });
  }

  if (method !== "POST") {
    return jsonResponse({ error: "Method Not Allowed" }, 405, { Allow: "GET, POST" });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const required = ["first_name", "last_name", "contact_email", "phone", "organization_name", "organization_title", "subject", "issue_text"];
  for (const k of required) {
    if (!String(body[k] || "").trim()) {
      return jsonResponse({ error: \`Missing required field: \${k}\` }, 400);
    }
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const ymd = nowIso.slice(0, 10).replace(/-/g, "");
  const countRow = await env.TICKETS_DB.prepare("SELECT COUNT(*) AS cnt FROM tickets WHERE ticket_number LIKE ?").bind(\`TKT-\${ymd}-%\`).first();
  const seq = String((countRow?.cnt || 0) + 1).padStart(4, "0");
  const randSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const ticketNumber = \`TKT-\${ymd}-\${seq}-\${randSuffix}\`;

  const priority = String(body.priority || "2 normal").slice(0, 40);
  const slaHours = priority.startsWith("4") ? 4 : priority.startsWith("3") ? 24 : priority.startsWith("1") ? 120 : 48;
  const slaDueAt = new Date(now.getTime() + slaHours * 3600 * 1000).toISOString();

  const email = String(body.contact_email).trim().toLowerCase().slice(0, 160);
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return jsonResponse({ error: "Please enter a valid contact email address." }, 400);
  }
  const firstName = String(body.first_name).trim().slice(0, 100);
  const lastName = String(body.last_name).trim().slice(0, 100);
  const orgName = String(body.organization_name).trim().slice(0, 160);
  const orgTitle = String(body.organization_title).trim().slice(0, 160);
  const orgDept = String(body.organization_department || "").trim().slice(0, 160);
  const phone = String(body.phone).trim().slice(0, 50);
  const website = String(body.website || "").trim().slice(0, 200);
  const ticketType = String(body.ticket_type || "AI Workflow Evaluation").trim().slice(0, 100);
  const queueGroup = String(body.queue_group || "AI Architecture & Workflows").trim().slice(0, 100);
  const subject = String(body.subject).trim().slice(0, 200);
  const issueText = String(body.issue_text).trim().slice(0, 5000);
  const tags = String(body.tags || "").trim().slice(0, 200);

  if (body.attachment && (body.attachment.dataB64 || body.attachment.filename)) {
    const att = body.attachment;
    const dataB64 = String(att.dataB64 || "");
    const sizeBytes = Number(att.sizeBytes || 0);
    if (!dataB64 || sizeBytes > 1048576 || dataB64.length > 1450000) {
      return jsonResponse({ error: "Attachment exceeds the 1 MB maximum size limit." }, 400);
    }
  }

  await env.TICKETS_DB.prepare(
    \`INSERT INTO contacts (email, first_name, last_name, organization_name, organization_title, organization_department, phone, website, labels, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Aspen-AI-Tickets', '', ?, ?)
     ON CONFLICT(email) DO UPDATE SET
       first_name = excluded.first_name,
       last_name = excluded.last_name,
       organization_name = excluded.organization_name,
       organization_title = excluded.organization_title,
       organization_department = excluded.organization_department,
       phone = excluded.phone,
       website = excluded.website,
       updated_at = excluded.updated_at\`
  ).bind(email, firstName, lastName, orgName, orgTitle, orgDept, phone, website, nowIso, nowIso).run();

  await env.TICKETS_DB.prepare(
    \`INSERT INTO tickets (ticket_number, contact_email, first_name, last_name, organization_name, organization_title, organization_department, phone, website, ticket_type, priority, queue_group, state, subject, issue_text, tags, evaluation_decision, evaluation_reason, draft_email_subject, draft_email_body, sla_due_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, 'PENDING', '', '', '', ?, ?, ?)\`
  ).bind(ticketNumber, email, firstName, lastName, orgName, orgTitle, orgDept, phone, website, ticketType, priority, queueGroup, subject, issueText, tags, slaDueAt, nowIso, nowIso).run();

  await env.TICKETS_DB.prepare(
    \`INSERT INTO ticket_articles (ticket_number, author_type, author_name, is_internal, subject, body, created_at)
     VALUES (?, 'customer', ?, 0, ?, ?, ?)\`
  ).bind(ticketNumber, \`\${firstName} \${lastName}\`, subject, issueText, nowIso).run();

  if (body.attachment && body.attachment.dataB64 && body.attachment.filename) {
    const att = body.attachment;
    const safeFilename = String(att.filename).replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120) || "attachment";
    const safeType = String(att.contentType || "application/octet-stream").replace(/[^A-Za-z0-9/+.-]/g, "").slice(0, 100) || "application/octet-stream";
    const res = await env.TICKETS_DB.prepare(
      \`INSERT INTO ticket_attachments (ticket_number, filename, content_type, size_bytes, chunk_count, created_at)
       VALUES (?, ?, ?, ?, 1, ?)\`
    ).bind(ticketNumber, safeFilename, safeType, Number(att.sizeBytes || 0), nowIso).run();
    const attId = res?.meta?.last_row_id;
    if (attId) {
      await env.TICKETS_DB.prepare(
        \`INSERT INTO ticket_attachment_chunks (attachment_id, chunk_index, data_b64) VALUES (?, 0, ?)\`
      ).bind(attId, String(att.dataB64)).run();
    }
  }

  return jsonResponse({ ok: true, ticket_number: ticketNumber, state: "open", sla_due_at: slaDueAt }, 201);
}

async function requireFacilitator(request) {
  const authHeader = request.headers.get("Authorization") || "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!idToken) return { error: jsonResponse({ error: "Authentication required." }, 401) };

  let email = "";
  try {
    email = (await verifyFirebaseToken(idToken)).toLowerCase();
  } catch (err) {
    return { error: jsonResponse({ error: \`Invalid authentication token: \${err.message}\` }, 401) };
  }

  const fsUrl = \`https://firestore.googleapis.com/v1/projects/\${FIREBASE_PROJECT_ID}/databases/(default)/documents/enrollment_emails/\${encodeURIComponent(email)}\`;
  const fsRes = await fetch(fsUrl, { headers: { Authorization: \`Bearer \${idToken}\` } });
  if (!fsRes.ok) return { error: jsonResponse({ error: "Facilitator role required." }, 403) };
  const profileDoc = await fsRes.json();
  const fields = profileDoc?.fields || {};
  const roles = (fields.roles?.arrayValue?.values || []).map((v) => v.stringValue);
  if (!roles.includes("FACILITATOR") && !roles.includes("ADMIN")) {
    return { error: jsonResponse({ error: "Facilitator-only endpoint." }, 403) };
  }
  const name = fields.full_name?.stringValue || email;
  return { email, name };
}

async function runPassiveSecurityChecks(targetUrl) {
  let parsed;
  try {
    parsed = new URL(targetUrl.startsWith("http") ? targetUrl : \`https://\${targetUrl}\`);
  } catch {
    throw new Error("Invalid target URL");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http/https URLs are supported");
  }
  const host = parsed.hostname.toLowerCase().replace(/^\\[|\\]$/g, "");
  const isPrivateOrLocal =
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^127\\./.test(host) ||
    /^10\\./.test(host) ||
    /^192\\.168\\./.test(host) ||
    /^169\\.254\\./.test(host) ||
    /^0\\./.test(host) ||
    /^172\\.(1[6-9]|2\\d|3[0-1])\\./.test(host) ||
    host === "::1" ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80:");
  if (isPrivateOrLocal) {
    throw new Error("Private, loopback, and link-local target hosts are not permitted.");
  }

  const res = await fetch(parsed.toString(), { redirect: "follow" });
  const h = res.headers;
  const htmlSample = (await res.text()).slice(0, 200000);
  const findings = [];

  const add = (id, domain_id, domain, check, ok, obs, rec) => {
    findings.push({
      id,
      domain_id,
      domain,
      check,
      status: ok ? "CONTROL_OBSERVED" : "ISSUE_DETECTED",
      observation: obs,
      recommendation: rec,
    });
  };

  add("http-status", "06", "Runtime Security", "HTTPS Endpoint Response", res.ok && parsed.protocol === "https:", \`HTTP \${res.status} returned for \${parsed.toString()}\`, "Confirm auth/rate-limiting rules on all non-public endpoints.");
  const hsts = h.get("strict-transport-security");
  add("hdr-hsts", "06", "Runtime Security", "Strict-Transport-Security (HSTS)", Boolean(hsts), hsts ? \`HSTS header observed: \${hsts}\` : "Strict-Transport-Security header missing.", "Verify all subdomains enforce HTTPS.");
  const csp = h.get("content-security-policy");
  add("hdr-csp", "03", "LLM APP Security", "Content-Security-Policy (Output / XSS Guardrail)", Boolean(csp), csp ? \`CSP header observed: \${csp.slice(0, 140)}\` : "Content-Security-Policy header missing.", "Re-verify CSP whenever adding new AI/LLM widgets or third-party scripts.");
  const xcto = h.get("x-content-type-options");
  add("hdr-xcto", "03", "LLM APP Security", "X-Content-Type-Options (MIME Sniffing Protection)", String(xcto || "").toLowerCase() === "nosniff", xcto ? \`Header observed: \${xcto}\` : "X-Content-Type-Options header missing.", "Ensure file upload/download endpoints also send nosniff.");
  const xfo = h.get("x-frame-options");
  add("hdr-frame", "03", "LLM APP Security", "Clickjacking Defense (X-Frame-Options / frame-ancestors)", Boolean(xfo) || /frame-ancestors/i.test(csp || ""), xfo ? \`X-Frame-Options observed: \${xfo}\` : "No X-Frame-Options or frame-ancestors directive observed.", "Verify admin/agent confirmation dialogs cannot be framed by untrusted origins.");
  const refPol = h.get("referrer-policy");
  add("hdr-referrer", "01", "Data Security", "Referrer-Policy (URL & Query Parameter Leakage)", Boolean(refPol), refPol ? \`Referrer-Policy observed: \${refPol}\` : "Referrer-Policy header missing.", "Keep sensitive IDs/tokens out of URL query strings regardless of policy.");
  const permPol = h.get("permissions-policy");
  add("hdr-permissions", "04", "Agent Security", "Permissions-Policy (Browser Capability Restriction)", Boolean(permPol), permPol ? \`Permissions-Policy observed: \${permPol}\` : "Permissions-Policy header missing.", "Confirm least-privilege browser permissions.");
  const cors = h.get("access-control-allow-origin");
  add("hdr-cors", "06", "Runtime Security", "CORS Access-Control-Allow-Origin", cors !== "*", cors === "*" ? "Wildcard CORS (*) exposed." : "No wildcard CORS header exposed on this endpoint.", "Check backend API routes separately for strict origin and Bearer auth enforcement.");

  const secretHit = /(-----BEGIN (RSA |EC |)PRIVATE KEY-----|\\bsk_live_[A-Za-z0-9]{12,}|\\bghp_[A-Za-z0-9]{20,}|\\bAKIA[0-9A-Z]{16}\\b)/.test(htmlSample);
  add("html-secrets", "06", "Runtime Security", "Client-Side Secret / Key Hygiene (Passive HTML Scan)", !secretHit, secretHit ? "Potential secret pattern detected in HTML sample." : "No obvious high-risk secret key patterns noticed in the fetched HTML sample (first 200 KB).", "External JS bundles, API endpoints, and Git history are not exhaustively inspected by this quick check.");

  const extScripts = /<script[^>]+src=["']https?:\\/\\//i.test(htmlSample);
  add("supply-sri", "05", "Supply Chain Security", "Third-Party Script Supply Chain & SRI", !extScripts, extScripts ? "External <script src> tag(s) detected in HTML." : "No external third-party <script src> tags observed in the fetched HTML.", "Verify dynamically loaded ES module imports and server-side dependencies separately.");

  let secTxtStatus = 0;
  try {
    const secRes = await fetch(\`\${parsed.origin}/.well-known/security.txt\`, { redirect: "manual" });
    secTxtStatus = secRes.status;
  } catch {}
  add("wellknown-security-txt", "06", "Runtime Security", "Vulnerability Disclosure Contact (/.well-known/security.txt)", secTxtStatus === 200, secTxtStatus === 200 ? "/.well-known/security.txt observed (HTTP 200)." : \`/.well-known/security.txt returned HTTP \${secTxtStatus || "error"}.\`, "Ensure security.txt Expires date and Contact email remain current.");

  return { parsedUrl: parsed.toString(), findings };
}

async function handleSecurityAuditsRequest(request, env, method) {
  if (!env.TICKETS_DB) {
    return jsonResponse({ error: "D1 database binding (TICKETS_DB) is not configured." }, 500);
  }
  const authResult = await requireFacilitator(request);
  if (authResult.error) return authResult.error;

  if (method === "GET") {
    const { results } = await env.TICKETS_DB.prepare(
      "SELECT audit_id, client_name, target_url, scope_notes, facilitator_email, facilitator_name, auto_findings_json, domain_reviews_json, summary_issues_count, summary_review_count, disclaimer_version, created_at, updated_at FROM security_audits ORDER BY created_at DESC LIMIT 20"
    ).all();
    return jsonResponse({ audits: results || [] });
  }

  if (method !== "POST") {
    return jsonResponse({ error: "Method Not Allowed" }, 405, { Allow: "GET, POST" });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const clientName = String(body.client_name || "Aspen AI (Self-Audit)").trim();
  const targetUrl = String(body.target_url || "https://aspenai.com.au/").trim();
  const scopeNotes = String(body.scope_notes || "").trim();

  let checkResult;
  try {
    checkResult = await runPassiveSecurityChecks(targetUrl);
  } catch (err) {
    return jsonResponse({ error: err.message }, 400);
  }

  const nowIso = new Date().toISOString();
  const ymd = nowIso.slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const auditId = \`AUD-\${ymd}-\${rand}\`;
  const issuesCount = checkResult.findings.filter((f) => f.status !== "CONTROL_OBSERVED").length;
  const domainReviews = [
    { id: "01", domain: "Data Security", status: "NOT_CHECKED", notes: "", recommendations: "" },
    { id: "02", domain: "Model Security", status: "NOT_CHECKED", notes: "", recommendations: "" },
    { id: "03", domain: "LLM APP Security", status: "NOT_CHECKED", notes: "", recommendations: "" },
    { id: "04", domain: "Agent Security", status: "NOT_CHECKED", notes: "", recommendations: "" },
    { id: "05", domain: "Supply Chain Security", status: "NOT_CHECKED", notes: "", recommendations: "" },
    { id: "06", domain: "Runtime Security", status: "NOT_CHECKED", notes: "", recommendations: "" },
  ];

  await env.TICKETS_DB.prepare(
    \`INSERT INTO security_audits (audit_id, client_name, target_url, scope_notes, facilitator_email, facilitator_name, auto_findings_json, domain_reviews_json, summary_issues_count, summary_review_count, disclaimer_version, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'v1-non-warranty', ?, ?)\`
  ).bind(
    auditId,
    clientName,
    checkResult.parsedUrl,
    scopeNotes,
    authResult.email,
    authResult.name,
    JSON.stringify(checkResult.findings),
    JSON.stringify(domainReviews),
    issuesCount,
    nowIso,
    nowIso
  ).run();

  return jsonResponse({
    ok: true,
    audit_id: auditId,
    target_url: checkResult.parsedUrl,
    summary_issues_count: issuesCount,
    disclaimer_version: "v1-non-warranty",
    findings: checkResult.findings,
  }, 201);
}

const handler = {
  async fetch(request, env) {
    const method = request.method.toUpperCase();
    const url = new URL(request.url);
    let path = url.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);

    if (path === "/api/contact") {
      return handleContactRequest(request, env, method);
    }

    if (path === "/api/tickets") {
      return handleTicketsRequest(request, env, method);
    }

    if (path === "/api/security-audits") {
      return handleSecurityAuditsRequest(request, env, method);
    }

    if (path === "/api/diy-pack.zip") {
      return handleDiyZipRequest(request, method);
    }

    if (method !== "GET" && method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" },
      });
    }

    if (ALIASES[path]) path = ALIASES[path];

    if (path === "/robots.txt") {
      return new Response(method === "HEAD" ? null : ROBOTS, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (path === "/.well-known/security.txt") {
      return new Response(method === "HEAD" ? null : SECURITY_TXT, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }

    if (path === "/logo.png") {
      return new Response(method === "HEAD" ? null : LOGO_PNG, {
        status: 200,
        headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" },
      });
    }

    if (path === "/logo.svg") {
      return new Response(method === "HEAD" ? null : LOGO_SVG, {
        status: 200,
        headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400" },
      });
    }

    if (path === "/css/theme.css") {
      return new Response(method === "HEAD" ? null : CSS, {
        status: 200,
        headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=300" },
      });
    }

    if (path === "/js/academy.js") {
      return new Response(method === "HEAD" ? null : ACADEMY_JS, {
        status: 200,
        headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=300" },
      });
    }

    if (path === "/js/tickets.js") {
      return new Response(method === "HEAD" ? null : TICKETS_JS, {
        status: 200,
        headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=300" },
      });
    }

    if (path === "/js/contact.js") {
      return new Response(method === "HEAD" ? null : CONTACT_JS, {
        status: 200,
        headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=300" },
      });
    }

    if (path === "/downloads/ai_executive_assistant_spreadsheets.xlsx") {
      return new Response(method === "HEAD" ? null : ROI_XLSX, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="ai_executive_assistant_spreadsheets.xlsx"',
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    const page = PAGES[path];
    if (page) {
      return new Response(method === "HEAD" ? null : page, { status: 200, headers: HTML_HEADERS });
    }

    return new Response(method === "HEAD" ? null : layout("Not Found", "", NOT_FOUND_BODY, ""), {
      status: 404,
      headers: HTML_HEADERS,
    });
  },
};

export default handler;
`;

fs.writeFileSync(path.join(root, 'worker.js'), workerCode, 'utf8');
console.log(`Built worker.js (${Buffer.byteLength(workerCode, 'utf8')} bytes, DIY pack ${fileCount} files / ${zipBuf.length} zip bytes)`);
