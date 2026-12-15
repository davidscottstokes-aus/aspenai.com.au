import fs from 'node:fs';
import path from 'node:path';

const targetArg = process.argv[2] || 'https://aspenai.com.au';
const target = new URL(targetArg.startsWith('http') ? targetArg : `https://${targetArg}`);
const origin = target.origin;

const PAGE_PATHS = [
  '/',
  '/consulting',
  '/consulting/roi-governance',
  '/consulting/principal',
  '/consulting/sample-project',
  '/academy',
  '/privacy',
  '/terms',
];

const PROTECTED_PROBES = [
  { path: '/api/diy-pack.zip', method: 'GET', expectStatus: [401] },
  { path: '/api/contact', method: 'GET', expectStatus: [405] },
  { path: '/.env', method: 'GET', expectStatus: [404] },
  { path: '/.git/HEAD', method: 'GET', expectStatus: [404] },
  { path: '/firebase-service-account.json', method: 'GET', expectStatus: [404] },
];

const SECURITY_HEADERS = [
  'strict-transport-security',
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
];

async function checkHttpRedirect() {
  if (target.protocol !== 'https:') return { skipped: true };
  const httpUrl = `http://${target.host}/`;
  const res = await fetch(httpUrl, { redirect: 'manual' });
  return {
    url: httpUrl,
    status: res.status,
    location: res.headers.get('location'),
    enforcesHttpsRedirect: res.status >= 300 && res.status < 400 && String(res.headers.get('location') || '').startsWith('https://'),
  };
}

async function checkPages() {
  const results = [];
  for (const p of PAGE_PATHS) {
    const res = await fetch(`${origin}${p}`, { redirect: 'manual' });
    const headers = {};
    for (const h of SECURITY_HEADERS) {
      headers[h] = res.headers.get(h) || null;
    }
    results.push({
      path: p,
      status: res.status,
      cacheControl: res.headers.get('cache-control') || null,
      headers,
    });
  }
  return results;
}

async function checkProtectedRoutes() {
  const results = [];
  for (const probe of PROTECTED_PROBES) {
    const res = await fetch(`${origin}${probe.path}`, { method: probe.method, redirect: 'manual' });
    results.push({
      path: probe.path,
      method: probe.method,
      status: res.status,
      passed: probe.expectStatus.includes(res.status),
    });
  }
  return results;
}

function scanRepoHygiene(repoRoot) {
  const findings = [];
  const rulesPath = path.join(repoRoot, 'firestore.rules');
  const rules = fs.existsSync(rulesPath) ? fs.readFileSync(rulesPath, 'utf8') : '';
  const hasWildcardAllow = /match\s+\/\{document=\*\*\}\s*\{[^}]*allow\s+read,\s*write:\s*if\s+true/i.test(rules);
  const hasFacilitatorGate = rules.includes('allow read, write: if isFacilitator()');

  const secretPatterns = [
    { label: 'Private Key PEM', regex: /-----BEGIN (RSA |EC |)PRIVATE KEY-----/ },
    { label: 'Stripe Live Key', regex: /\bsk_live_[A-Za-z0-9]{12,}/ },
    { label: 'Slack Bot Token', regex: /\bxoxb-[A-Za-z0-9-]{12,}/ },
  ];

  const trackedSecretHits = [];
  const checkDirs = ['public', 'scripts', 'seed', '.agents'];
  for (const d of checkDirs) {
    const fullDir = path.join(repoRoot, d);
    if (!fs.existsSync(fullDir)) continue;
    const walk = (dir) => {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        const st = fs.statSync(full);
        if (st.isDirectory()) walk(full);
        else if (/\.(html|js|mjs|json|css|md)$/i.test(name)) {
          const text = fs.readFileSync(full, 'utf8');
          for (const pat of secretPatterns) {
            if (pat.regex.test(text)) {
              trackedSecretHits.push({ file: path.relative(repoRoot, full), pattern: pat.label });
            }
          }
        }
      }
    };
    walk(fullDir);
  }

  return {
    firestoreRulesPresent: Boolean(rules),
    hasWildcardOpenRule: hasWildcardAllow,
    hasFacilitatorOnlyGate: hasFacilitatorGate,
    trackedSecretHits,
    findings,
  };
}

const report = {
  generatedAt: new Date().toISOString(),
  target: origin,
  httpRedirect: await checkHttpRedirect(),
  pages: await checkPages(),
  protectedProbes: await checkProtectedRoutes(),
  repoHygiene: scanRepoHygiene(process.cwd()),
};

console.log(JSON.stringify(report, null, 2));
