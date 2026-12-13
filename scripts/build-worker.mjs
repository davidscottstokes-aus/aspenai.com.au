import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readPub = (rel) => fs.readFileSync(path.join(root, 'public', rel), 'utf8');

const css = readPub('css/theme.css');
const academyHtml = readPub('academy.html');
const academyJs = readPub('js/academy.js');
const logoPngB64 = fs.readFileSync(path.join(root, 'public', 'logo.png')).toString('base64');

const workerCode = `/**
 * Aspen AI — https://aspenai.com.au (also serves www.aspenai.com.au & auth.aspenai.com.au)
 * Generated from public/ assets via scripts/build-worker.mjs
 *
 *   /                       Home
 *   /academy                AI Academy Portal (Firebase Auth + Cloud Firestore)
 *   /privacy                Privacy Policy   (alias: /privacy-policy)
 *   /terms                  Terms of Service (alias: /terms-of-service)
 *   /css/theme.css          Aspen AI light theme
 *   /js/academy.js          AI Academy Portal Firebase client module
 *   /logo.png               Official Aspen AI OAuth PNG logo (120x120)
 *   /logo.svg               Legacy SVG fallback
 *   /robots.txt             robots.txt
 *   anything else           404
 */

const LOGO_PNG_B64 = ${JSON.stringify(logoPngB64)};
const LOGO_PNG = Uint8Array.from(atob(LOGO_PNG_B64), (c) => c.charCodeAt(0));

const CSS = ${JSON.stringify(css)};
const ACADEMY_HTML = ${JSON.stringify(academyHtml)};
const ACADEMY_JS = ${JSON.stringify(academyJs)};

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
<a class="ai_academy-navbar__link\${active === "/academy" ? " is-active" : ""}" href="/academy"\${active === "/academy" ? ' aria-current="page"' : ""}>Academy</a>
<a class="ai_academy-navbar__link\${active === "/privacy" ? " is-active" : ""}" href="/privacy"\${active === "/privacy" ? ' aria-current="page"' : ""}>Privacy Policy</a>
<a class="ai_academy-navbar__link\${active === "/terms" ? " is-active" : ""}" href="/terms"\${active === "/terms" ? ' aria-current="page"' : ""}>Terms of Service</a>
</nav>
</header>\`;

const FOOTER = \`<footer class="ai_academy-footer">
<div>&copy; 2026 Aspen AI (Melbourne, Australia). All rights reserved.</div>
<div class="ai_academy-footer__links">
<a href="/">Home</a>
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
  "/academy": ACADEMY_HTML,
  "/privacy": layout("Privacy Policy", "/privacy", PRIVACY_BODY, "/privacy"),
  "/terms": layout("Terms of Service", "/terms", TERMS_BODY, "/terms"),
};

const ALIASES = { "/privacy-policy": "/privacy", "/terms-of-service": "/terms" };

const ROBOTS = "User-agent: *\\nAllow: /\\n";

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
console.log(`Built worker.js (${Buffer.byteLength(workerCode, 'utf8')} bytes)`);
