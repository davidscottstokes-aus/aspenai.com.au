import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const saPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!saPath || !fs.existsSync(saPath)) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to your Firebase service account JSON file.');
  process.exit(1);
}

const sa = JSON.parse(fs.readFileSync(saPath, 'utf8'));
const projectId = process.env.FIREBASE_PROJECT_ID || sa.project_id || 'ai-academy-b56b5';
const seedPath = path.resolve(process.cwd(), 'seed', 'seed_data.json');
const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(JSON.stringify(input));
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

async function getAccessToken() {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url({ alg: 'RS256', typ: 'JWT' });
  const claim = base64Url({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  });
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = base64Url(signer.sign(sa.private_key));
  const jwt = `${unsigned}.${signature}`;

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  if (!res.ok) {
    throw new Error(`OAuth token error ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) fields[k] = toFirestoreValue(v);
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function buildFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) fields[k] = toFirestoreValue(v);
  return fields;
}

// Build enrollment_emails lookup map and map enrollment_id -> email
const emailProfiles = new Map();
const enrollmentEmailById = new Map();
for (const enr of seed.Enrollments || []) {
  const email = String(enr.user_email || '').trim().toLowerCase();
  enrollmentEmailById.set(enr.enrollment_id, email);
  if (!email) continue;
  const existing = emailProfiles.get(email) || {
    email,
    user_full_name: enr.user_full_name,
    cohort_code: enr.cohort_code,
    roles: [],
    enrollment_ids: [],
    primary_role: enr.role,
    client_type: enr.client_type || 'TYPE_2_SANDBOX',
    diy_zip_enabled: Boolean(enr.diy_zip_enabled),
  };
  if (!existing.roles.includes(enr.role)) existing.roles.push(enr.role);
  if (!existing.enrollment_ids.includes(enr.enrollment_id)) existing.enrollment_ids.push(enr.enrollment_id);
  if (enr.client_type === 'TYPE_3_DIY') existing.client_type = 'TYPE_3_DIY';
  if (enr.diy_zip_enabled) existing.diy_zip_enabled = true;
  if (enr.role === 'FACILITATOR' || enr.role === 'ADMIN') {
    existing.primary_role = enr.role;
    existing.client_type = 'FACILITATOR';
    existing.diy_zip_enabled = true;
  }
  emailProfiles.set(email, existing);
}

const writes = [];
const dbBase = `projects/${projectId}/databases/(default)/documents`;

const addDocs = (collection, items, idKey, transform) => {
  for (const raw of items || []) {
    const doc = transform ? transform(raw) : raw;
    const docId = String(doc[idKey]).replace(/\//g, '_');
    writes.push({
      update: {
        name: `${dbBase}/${collection}/${docId}`,
        fields: buildFields(doc),
      },
    });
  }
};

addDocs('courses', seed.Courses, 'course_id');
addDocs('lessons', seed.Lessons, 'lesson_id');
addDocs('workflows', seed.Workflows_20, 'workflow_id');
addDocs('diagnostic_sandbox', seed.Diagnostic_Sandbox, 'rule_id');
addDocs('enrollments', seed.Enrollments, 'enrollment_id', (r) => ({
  ...r,
  user_email: String(r.user_email || '').trim().toLowerCase(),
  client_type:
    r.client_type ||
    (r.role === 'FACILITATOR' || r.role === 'ADMIN' ? 'FACILITATOR' : 'TYPE_2_SANDBOX'),
  diy_zip_enabled:
    typeof r.diy_zip_enabled === 'boolean'
      ? r.diy_zip_enabled
      : r.role === 'FACILITATOR' || r.role === 'ADMIN',
}));
addDocs('enrollment_emails', Array.from(emailProfiles.values()), 'email');

const facilitatorSkillPath = path.resolve(
  process.cwd(),
  '.agents',
  'skills',
  'facilitator-academy-walkthrough',
  'SKILL.md'
);
if (fs.existsSync(facilitatorSkillPath)) {
  addDocs(
    'facilitator_skills',
    [
      {
        skill_id: 'SKL-FACILITATOR-01',
        slug: 'facilitator-academy-walkthrough',
        title: 'Facilitator Academy Walkthrough (Type 2 Classroom Guide)',
        audience: 'FACILITATOR_ONLY',
        skill_markdown: fs.readFileSync(facilitatorSkillPath, 'utf8'),
        updated_at: new Date().toISOString(),
      },
    ],
    'skill_id'
  );
}
addDocs('progress_tracking', seed.Progress_Tracking, 'progress_id', (r) => ({
  ...r,
  user_email: enrollmentEmailById.get(r.enrollment_id) || '',
}));
addDocs('config', seed.Config, 'config_key', (r) =>
  r.config_key === 'FIREBASE_TARGET_PROJECT'
    ? { ...r, config_value: projectId }
    : r
);

const token = await getAccessToken();
const res = await fetch(`https://firestore.googleapis.com/v1/${dbBase}:commit`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ writes }),
});

if (!res.ok) {
  console.error(`Firestore commit failed ${res.status}:`, await res.text());
  process.exit(1);
}

const out = await res.json();
console.log(`Seeded ${out.writeResults?.length || 0} Firestore documents into ${projectId}/(default).`);
