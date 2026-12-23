/* oxlint-disable typescript/no-require-imports -- standalone Node script */
// Read-only: lists the past week's stories from the Firestore `news` collection.
// Run from the repo root: node --env-file=.env .claude/skills/weekly-news/week-news.js [days]
const path = require('path');
const { createRequire } = require('module');
const req = createRequire(path.join(process.cwd(), 'package.json'));
const { initializeApp, cert } = req('firebase-admin/app');
const { getFirestore } = req('firebase-admin/firestore');

initializeApp({
  credential: cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  }),
});

(async () => {
  const days = Number(process.argv[2]) || 7;
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const seen = new Set();
  const docs = (await getFirestore().collection('news').get()).docs
    .map((d) => d.data())
    .filter((d) => String(d.publishedAt || '').slice(0, 10) >= since)
    .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  for (const d of docs) {
    if (seen.has(d.url)) continue;
    seen.add(d.url);
    console.log(`${String(d.publishedAt).slice(0, 10)} | ${d.title} | ${d.url}`);
  }
})();
