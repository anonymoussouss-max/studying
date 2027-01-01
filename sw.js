// Keeps the desk opening without internet. The page checks for a new version first; the art rarely changes.
const CACHE = 'kaguya-desk-q233';
const FILES = ['./', 'jade.css', 'lotus.svg', 'art/sunset-gouache.webp', 'room-tools.js', 'quarters/kaguya-seated.webp', 'art/quarters-soft-phone.webp', 'art/quarters-night-phone.webp', 'art/quarters-night-desktop.webp', 'art/table-day-desktop.webp', 'art/table-night-desktop.webp', 'universe/planner.js', 'universe/path-lessons.js', 'universe/slide-lessons.js', 'universe/pc-atomic.js', 'universe/pc-equilibrium.js', 'universe/pc-solutions.js', 'universe/physics-units.js', 'universe/physics-errors.js', 'universe/physics-vectors.js', 'universe/physics-kinematics-1d.js', 'universe/physics-projectiles.js', 'universe/physics-relative-motion.js', 'universe/physics-newton-laws.js', 'universe/physics-friction.js', 'universe/physics-circular-motion.js', 'universe/physics-work-energy.js', 'universe/physics-centre-of-mass.js', 'universe/physics-rotational-motion.js', 'universe/physics-gravitation.js', 'universe/physics-elasticity.js', 'universe/physics-fluid-mechanics.js', 'universe/physics-surface-viscosity.js', 'universe/physics-expansion-calorimetry.js', 'universe/physics-heat-transfer.js', 'universe/physics-kinetic-theory.js', 'universe/physics-thermodynamics.js', 'universe/physics-simple-harmonic-motion.js', 'universe/physics-waves-on-a-string.js', 'universe/physics-sound-waves.js', 'universe/physics-electrostatics.js', 'universe/physics-gauss-potential.js', 'universe/physics-capacitors.js', 'universe/physics-current-electricity.js', 'universe/physics-moving-charges-magnetism.js', 'universe/physics-magnetism-matter.js', 'universe/physics-electromagnetic-induction.js', 'universe/physics-alternating-current.js', 'universe/physics-em-waves.js', 'universe/physics-ray-optics.js', 'universe/physics-wave-optics.js', 'universe/physics-dual-nature.js', 'universe/physics-atoms.js', 'universe/physics-nuclei.js', 'universe/physics-semiconductors.js', 'universe/physics-experimental.js', 'universe/maths-basic-mathematics.js', 'universe/maths-sets-relations-functions.js', 'universe/maths-quadratic-equations.js', 'universe/maths-complex-numbers.js', 'universe/maths-sequences-series.js', 'universe/pc-kinetics.js', 'universe/pc-gases.js', 'universe/pc-solids.js', 'universe/pc-redox.js', 'universe/pc-thermal.js', 'universe/pc-ionic.js', 'universe/pc-electrochem.js', 'universe/pc-surface.js', 'universe/physical-paths.js', 'universe/chapter-paths.js', 'universe/mole-coach.js', 'universe/challenge.js', 'universe/subject-focus.js', 'universe/module-scroll.js', 'universe/homework-scroll.js', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'universe-icon-192.png', 'universe-icon-512.png'].concat(["duo-pet.webp","iroha-desk.webp","iroha-idle.webp","iroha-stern.webp","iroha-stern2.webp","iroha-study.webp","kaguya-annoyed.webp","kaguya-idle.webp","kaguya-late.webp","kaguya-look.webp","kaguya-p-idle.webp","kaguya-p-look.webp","kaguya-p-talk.webp","quarters/room-plate.webp","quarters/destinations.webp","quarters/front-iroha-table.webp","quarters/front-rail.webp","quarters/iroha-desk.webp","quarters/kaguya-still.webp","quarters/serpent-obtained.webp","quarters/serpent-proven.webp"]);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // the AI and sync always go straight to the backend
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // only the desk itself is stored as index.html; another page (the shared pavilion, Claire's desk) keeps its own entry
    const desk = !/\/(universe|claire)\.html$/.test(url.pathname), key = desk ? 'index.html' : e.request;
    // ask the server every time (a cheap check), so an update shows on the next reload instead of up to 10 minutes later
    // add cache-busting parameter to force fresh fetch
    const bustUrl = new URL(e.request.url);
    bustUrl.searchParams.set('_sw', CACHE);
    e.respondWith(fetch(bustUrl, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; }).catch(() => caches.match(key)));
    return;
  }
  // the ALLEN module, test-paper, Do Yourself, and Races & Sheets banks (including numbered part files): fetch fresh when online, keep the last copy for offline, and never let a failure break the desk
  if (/\/allen_(?:(?:tests_|do_yourself_|races_)?(?:maths|physics|chemistry))(?:_p?\d+)?\.json$/.test(url.pathname)) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request).then(hit => hit || new Response('{"q":[]}', { status: 200, headers: { 'Content-Type': 'application/json' } }))));
    return;
  }
  // the question bank is cached the first time it's used
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request, /.(js|css)$/.test(url.pathname) ? { cache: 'no-cache' } : {}).then(r => { if (r.ok && url.pathname.endsWith('.json')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
});
// (13 Dec 2026, room idea 4) alerts with the room closed: the room server sends one short line, shown as it came
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Our Little Universe', { body: String(m.body || '').slice(0, 160), tag: m.tag || 'olu', renotify: true, icon: 'universe-icon-192.png', data: { url: m.url || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const want = e.notification.data && e.notification.data.url;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => {
    if (want) { const hit = w.find(c => c.url.includes(want)); if (hit) return hit.focus(); return self.clients.openWindow(want); }
    return w.length ? w[0].focus() : self.clients.openWindow('./');
  }));
});
