/* oxlint-disable typescript/no-require-imports -- standalone Node script */
// Prints the `weather` block for an edition from the site's stored forecast.
// Run from the repo root: node --env-file=.env .claude/skills/weekly-news/forecast.js [en|hi]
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
  const lang = process.argv[2] === 'hi' ? 'hi' : 'en';
  const data = (await getFirestore().doc('weather/roorkee-in').get()).data();
  const format = (dt, options) =>
    new Date(dt * 1000).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', ...options });
  const hindi = {
    Clear: 'साफ़', Clouds: 'बादल', Rain: 'बारिश', Drizzle: 'फुहार', Thunderstorm: 'आंधी-बारिश',
    Mist: 'धुंध', Fog: 'कोहरा', Haze: 'धुंधलका', Smoke: 'धुआँ',
  };
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const days = data.daily
    .filter((d) => new Date(d.dt * 1000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) >= today)
    .slice(0, 7)
    .map((d) => ({
      day: format(d.dt, { weekday: 'short' }),
      date: format(d.dt, { day: 'numeric', month: 'short' }),
      icon: d.weather[0].icon,
      summary: lang === 'hi' ? hindi[d.weather[0].main] || d.weather[0].main : d.weather[0].description,
      max: Math.round(d.temp.max),
      min: Math.round(d.temp.min),
      rain: Math.round((d.pop || 0) * 100),
    }));
  const asOf = format(data.current.dt, { day: 'numeric', month: 'long' });
  console.log(JSON.stringify({ asOf, days }));
})();
