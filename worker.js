/**
 * Aspen AI — https://aspenai.com.au (also serves www.aspenai.com.au & auth.aspenai.com.au)
 *
 *   /                       Home
 *   /privacy                Privacy Policy   (alias: /privacy-policy)
 *   /terms                  Terms of Service (alias: /terms-of-service)
 *   /academy                AI Academy
 *   /css/theme.css          Aspen AI light theme (AI_Academy design system)
 *   /logo.png               Official Aspen AI OAuth PNG logo (120x120)
 *   /logo.svg               Legacy SVG fallback
 *   /robots.txt             robots.txt
 *   anything else           404
 */

const LOGO_PNG_B64 = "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";
const LOGO_PNG = Uint8Array.from(atob(LOGO_PNG_B64), (c) => c.charCodeAt(0));

const CSS = `/* ==========================================================================
   AI_Academy Light Design System (Portal Theme)
   Optimized for High-Clarity Dashboard & AI_Academy Portal Layouts
   ========================================================================== */

:root {
  --ai_academy-bg-canvas: #F4F6F9;
  --ai_academy-bg-surface: #FFFFFF;
  --ai_academy-bg-subtle: #EEF2F6;
  --ai_academy-bg-header: #003A5D;

  --ai_academy-blue-primary: #0072AC;
  --ai_academy-blue-hover: #005885;
  --ai_academy-blue-active: #004165;
  --ai_academy-blue-tint: #E6F2F8;

  --ai_academy-text-primary: #1C252C;
  --ai_academy-text-secondary: #4E5D6C;
  --ai_academy-text-muted: #6C7A89;
  --ai_academy-text-inverse: #FFFFFF;

  --ai_academy-border: #D8E0E8;
  --ai_academy-border-strong: #B8C4D0;
  --ai_academy-shadow-card: 0 2px 6px rgba(0, 58, 93, 0.06);
  --ai_academy-shadow-hover: 0 4px 12px rgba(0, 58, 93, 0.10);

  --ai_academy-success: #008053;
  --ai_academy-success-bg: #E6F4EF;
  --ai_academy-warning: #B85D00;
  --ai_academy-warning-bg: #FDF3E6;
  --ai_academy-danger: #C81E1E;
  --ai_academy-danger-bg: #FDECEC;

  --ai_academy-font-sans: "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
  --ai_academy-radius-card: 8px;
  --ai_academy-radius-btn: 4px;
  --ai_academy-radius-pill: 9999px;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  background-color: var(--ai_academy-bg-canvas);
  color: var(--ai_academy-text-primary);
  font-family: var(--ai_academy-font-sans);
  font-size: 15px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

body {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
}

main {
  flex: 1 0 auto;
}

.ai_academy-navbar {
  background-color: var(--ai_academy-bg-header);
  color: var(--ai_academy-text-inverse);
  height: 64px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 3px solid var(--ai_academy-blue-primary);
}

.ai_academy-navbar__brand {
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ai_academy-text-inverse);
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ai_academy-navbar__logo {
  height: 40px;
  width: 40px;
  display: block;
  border-radius: 8px;
  background-color: var(--ai_academy-bg-surface);
  padding: 2px;
  flex: 0 0 auto;
}

.ai_academy-navbar__nav {
  display: flex;
  gap: 8px;
}

.ai_academy-navbar__link {
  color: rgba(255, 255, 255, 0.88);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.925rem;
  padding: 8px 14px;
  border-radius: var(--ai_academy-radius-btn);
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ai_academy-navbar__link:hover,
.ai_academy-navbar__link.is-active {
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--ai_academy-text-inverse);
}

.ai_academy-container {
  max-width: 1200px;
  margin: 28px auto;
  padding: 0 24px;
}

.ai_academy-page-header {
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
}

.ai_academy-page-title {
  margin: 0;
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--ai_academy-bg-header);
  letter-spacing: -0.02em;
}

.ai_academy-page-subtitle {
  margin: 4px 0 0;
  font-size: 0.95rem;
  color: var(--ai_academy-text-secondary);
}

.ai_academy-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
}

.ai_academy-card {
  background-color: var(--ai_academy-bg-surface);
  border: 1px solid var(--ai_academy-border);
  border-radius: var(--ai_academy-radius-card);
  box-shadow: var(--ai_academy-shadow-card);
  padding: 20px 24px;
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
}

.ai_academy-card:hover {
  box-shadow: var(--ai_academy-shadow-hover);
  border-color: var(--ai_academy-border-strong);
}

.ai_academy-card--accent-top {
  border-top: 4px solid var(--ai_academy-blue-primary);
}

.ai_academy-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--ai_academy-bg-subtle);
}

.ai_academy-card__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--ai_academy-blue-primary);
}

.ai_academy-card__meta {
  font-size: 0.825rem;
  color: var(--ai_academy-text-secondary);
  margin-top: 2px;
}

.ai_academy-card__footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--ai_academy-bg-subtle);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ai_academy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  font-family: var(--ai_academy-font-sans);
  font-size: 0.925rem;
  font-weight: 600;
  border-radius: var(--ai_academy-radius-btn);
  cursor: pointer;
  text-decoration: none;
  border: 1px solid transparent;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.ai_academy-btn--primary {
  background-color: var(--ai_academy-blue-primary);
  color: var(--ai_academy-text-inverse);
}

.ai_academy-btn--primary:hover {
  background-color: var(--ai_academy-blue-hover);
}

.ai_academy-btn--primary:active {
  background-color: var(--ai_academy-blue-active);
}

.ai_academy-btn--secondary {
  background-color: var(--ai_academy-bg-surface);
  color: var(--ai_academy-blue-primary);
  border-color: var(--ai_academy-blue-primary);
}

.ai_academy-btn--secondary:hover {
  background-color: var(--ai_academy-blue-tint);
}

.ai_academy-badge {
  display: inline-block;
  padding: 3px 10px;
  font-size: 0.775rem;
  font-weight: 600;
  border-radius: var(--ai_academy-radius-pill);
}

.ai_academy-badge--info {
  background-color: var(--ai_academy-blue-tint);
  color: var(--ai_academy-blue-active);
}

.ai_academy-badge--success {
  background-color: var(--ai_academy-success-bg);
  color: var(--ai_academy-success);
}

.ai_academy-badge--warning {
  background-color: var(--ai_academy-warning-bg);
  color: var(--ai_academy-warning);
}

.ai_academy-card h2 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--ai_academy-bg-header);
  letter-spacing: -0.01em;
  margin: 1.75rem 0 0.6rem;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid var(--ai_academy-bg-subtle);
}

.ai_academy-card h2:first-child {
  margin-top: 0;
}

.ai_academy-card h3 {
  font-size: 1rem;
  font-weight: 700;
  color: var(--ai_academy-text-primary);
  margin: 0 0 0.35rem;
}

.ai_academy-card p,
.ai_academy-card li {
  color: var(--ai_academy-text-secondary);
  font-size: 0.95rem;
}

.ai_academy-card p {
  margin: 0 0 0.9rem;
}

.ai_academy-card p:last-child {
  margin-bottom: 0;
}

.ai_academy-card ul {
  margin: 0 0 0.9rem;
  padding-left: 1.25rem;
}

.ai_academy-card li {
  margin-bottom: 0.4rem;
}

.ai_academy-card li:last-child {
  margin-bottom: 0;
}

.ai_academy-card a {
  color: var(--ai_academy-blue-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.ai_academy-card a:hover {
  color: var(--ai_academy-blue-hover);
}

.ai_academy-card a.ai_academy-btn {
  text-decoration: none;
}

.ai_academy-card a.ai_academy-btn--primary,
.ai_academy-card a.ai_academy-btn--primary:hover {
  color: var(--ai_academy-text-inverse);
}

.ai_academy-card a.ai_academy-btn--secondary,
.ai_academy-card a.ai_academy-btn--secondary:hover {
  color: var(--ai_academy-blue-primary);
}

.ai_academy-card strong {
  color: var(--ai_academy-text-primary);
  font-weight: 600;
}

.ai_academy-card .ai_academy-badge {
  margin-bottom: 1rem;
}

.ai_academy-mt {
  margin-top: 20px;
}

.ai_academy-footer {
  border-top: 1px solid var(--ai_academy-border);
  background-color: var(--ai_academy-bg-surface);
  padding: 20px 24px;
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 0.875rem;
  color: var(--ai_academy-text-secondary);
}

.ai_academy-footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
}

.ai_academy-footer a {
  color: var(--ai_academy-blue-primary);
  text-decoration: none;
}

.ai_academy-footer a:hover {
  color: var(--ai_academy-blue-hover);
  text-decoration: underline;
}

@media (max-width: 720px) {
  .ai_academy-navbar {
    height: auto;
    padding: 12px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .ai_academy-navbar__nav {
    flex-wrap: wrap;
    gap: 4px;
  }

  .ai_academy-navbar__link {
    padding: 8px 10px;
  }

  .ai_academy-container {
    margin: 20px auto;
    padding: 0 16px;
  }

  .ai_academy-page-title {
    font-size: 1.4rem;
  }

  .ai_academy-grid {
    grid-template-columns: 1fr;
  }

  .ai_academy-card {
    padding: 18px;
  }

  .ai_academy-footer {
    flex-direction: column;
    align-items: flex-start;
    padding: 18px 16px;
  }
}`;

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Aspen AI">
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
</svg>`;

const HEADER = (active) => `<header class="ai_academy-navbar">
<a class="ai_academy-navbar__brand" href="/">
<img class="ai_academy-navbar__logo" src="/logo.png" alt="Aspen AI Logo" width="40" height="40" />
<span>Aspen AI</span>
</a>
<nav class="ai_academy-navbar__nav" aria-label="Primary">
<a class="ai_academy-navbar__link${active === "/" ? " is-active" : ""}" href="/"${active === "/" ? ' aria-current="page"' : ""}>Home</a>
<a class="ai_academy-navbar__link${active === "/academy" ? " is-active" : ""}" href="/academy"${active === "/academy" ? ' aria-current="page"' : ""}>Academy</a>
<a class="ai_academy-navbar__link${active === "/privacy" ? " is-active" : ""}" href="/privacy"${active === "/privacy" ? ' aria-current="page"' : ""}>Privacy Policy</a>
<a class="ai_academy-navbar__link${active === "/terms" ? " is-active" : ""}" href="/terms"${active === "/terms" ? ' aria-current="page"' : ""}>Terms of Service</a>
</nav>
</header>`;

const FOOTER = `<footer class="ai_academy-footer">
<div>&copy; 2026 Aspen AI (Melbourne, Australia). All rights reserved.</div>
<div class="ai_academy-footer__links">
<a href="/">Home</a>
<a href="/privacy">Privacy Policy</a>
<a href="/terms">Terms of Service</a>
<a href="mailto:david.scott.stokes@aspenai.com.au">david.scott.stokes@aspenai.com.au</a>
</div>
</footer>`;

function layout(title, active, body, canonicalPath) {
  const canonicalTag = canonicalPath ? `\n<link rel="canonical" href="https://aspenai.com.au${canonicalPath}" />` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} | Aspen AI</title>
<meta name="description" content="Aspen AI provides practical AI architecture, workflow automation, AI Academy training, and governed Google Workspace integrations." />${canonicalTag}
<link rel="icon" type="image/png" sizes="120x120" href="/logo.png" />
<link rel="apple-touch-icon" href="/logo.png" />
<link rel="stylesheet" href="/css/theme.css" />
</head>
<body>
${HEADER(active)}
<main class="ai_academy-container">
${body}
</main>
${FOOTER}
</body>
</html>
`;
}

const HOME_BODY = `<section class="ai_academy-card ai_academy-card--accent-top" style="margin-bottom: 24px; padding: 32px;">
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
<a href="/academy" class="ai_academy-btn ai_academy-btn--primary">Open AI Academy Portal</a>
<a href="/privacy" class="ai_academy-btn ai_academy-btn--secondary">Privacy Policy</a>
<a href="/terms" class="ai_academy-btn ai_academy-btn--secondary">Terms of Service</a>
<a href="mailto:david.scott.stokes@aspenai.com.au?subject=Aspen%20AI%20Advisory%20Enquiry" class="ai_academy-btn ai_academy-btn--secondary">Contact Aspen AI</a>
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
<div class="ai_academy-card__meta">Chartered Accountant (PwC) &amp; PMP</div>
</div>
</div>
<p>Led by David Scott Stokes, every engagement balances technical speed with commercial viability, risk governance, and measurable return on investment.</p>
<div class="ai_academy-card__footer">
<span class="ai_academy-badge ai_academy-badge--info">Commercial Governance</span>
</div>
</div>
</section>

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
</section>`;

const PRIVACY_BODY = `<div class="ai_academy-page-header">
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
</div>`;

const TERMS_BODY = `<div class="ai_academy-page-header">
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
</div>`;

const ACADEMY_BODY = `<div class="ai_academy-page-header">
<div>
<h1 class="ai_academy-page-title">AI Academy</h1>
<p class="ai_academy-page-subtitle">Structured training, prompt engines, and cohort resources</p>
</div>
<a class="ai_academy-btn ai_academy-btn--primary" href="mailto:david.scott.stokes@aspenai.com.au?subject=Aspen%20AI%20Academy%20Enquiry">Register interest</a>
</div>
<div class="ai_academy-card ai_academy-card--accent-top">
<span class="ai_academy-badge ai_academy-badge--warning">Coming soon</span>
<h2>Academy Portal</h2>
<p>The Aspen AI Academy portal is currently in preparation. It will host hands-on workshops, reusable skill templates, and guided cohort resources for practitioners moving from ad-hoc AI use to governed, repeatable workflows.</p>
<h2>What to expect</h2>
<ul>
<li>Practical modules on workflow triage, prompt design, and low-code automation.</li>
<li>Reusable templates and checklists you can apply to your own operations.</li>
<li>Guided cohort sessions with review of your live workflows.</li>
</ul>
<h2>Get early access</h2>
<p>To register your interest or join the next cohort, email <a href="mailto:david.scott.stokes@aspenai.com.au?subject=Aspen%20AI%20Academy%20Enquiry">david.scott.stokes@aspenai.com.au</a>.</p>
<p><a class="ai_academy-btn ai_academy-btn--secondary" href="/">Back to home</a></p>
</div>`;

const NOT_FOUND_BODY = `<div class="ai_academy-page-header">
<div>
<h1 class="ai_academy-page-title">Page Not Found</h1>
<p class="ai_academy-page-subtitle">The page you requested does not exist.</p>
</div>
</div>
<div class="ai_academy-card">
<p>We couldn't find the page you were looking for. It may have moved or no longer exists.</p>
<p><a class="ai_academy-btn ai_academy-btn--primary" href="/">Return to the home page</a></p>
</div>`;

const PAGES = {
  "/": layout("Practical AI Architecture, Workflow Automation & Academy", "/", HOME_BODY, "/"),
  "/academy": layout("AI Academy", "/academy", ACADEMY_BODY, "/academy"),
  "/privacy": layout("Privacy Policy", "/privacy", PRIVACY_BODY, "/privacy"),
  "/terms": layout("Terms of Service", "/terms", TERMS_BODY, "/terms"),
};

const ALIASES = { "/privacy-policy": "/privacy", "/terms-of-service": "/terms" };

const ROBOTS = "User-agent: *\nAllow: /\n";

const HTML_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "public, max-age=300",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
};

const handler = {
  async fetch(request) {
    const method = request.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" },
      });
    }

    const url = new URL(request.url);
    let path = url.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    if (ALIASES[path]) path = ALIASES[path];

    if (path === "/robots.txt") {
      return new Response(method === "HEAD" ? null : ROBOTS, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (path === "/logo.png") {
      return new Response(method === "HEAD" ? null : LOGO_PNG, {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    if (path === "/logo.svg") {
      return new Response(method === "HEAD" ? null : LOGO_SVG, {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    if (path === "/css/theme.css") {
      return new Response(method === "HEAD" ? null : CSS, {
        status: 200,
        headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=300" },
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