const ROUNDS = [
  {
    photo: '/wolfguessr/photos/round1.jpg',
    date: '2025-08-14',
    dateLabel: 'August 14, 2025',
    address: '27 Hillel Street, Central Jerusalem, Israel',
    lat: 31.7805,
    lng: 35.2179
  },
  {
    photo: '/wolfguessr/photos/round2.jpg',
    date: '2025-12-14',
    dateLabel: 'December 14, 2025',
    address: '239 Marin Boulevard, Jersey City, New Jersey',
    lat: 40.7204,
    lng: -74.0419
  },
  {
    photo: '/wolfguessr/photos/round3.jpg',
    date: '2021-12-13',
    dateLabel: 'December 13, 2021',
    address: 'Pulaski Skyway 130, Jersey City, NJ',
    lat: 40.7351,
    lng: -74.0725
  }
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

let roundIdx = 0;
let totalScore = 0;
let guessLatLng = null;
let guessMarker = null;
let results = [];

// Initialize Leaflet Maps
const guessMap = L.map('guessMap', { worldCopyJump: true }).setView([28, -15], 2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(guessMap);

const revealMap = L.map('revealMap', { worldCopyJump: true }).setView([28, -15], 2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(revealMap);
let revealLayer = L.layerGroup().addTo(revealMap);

const guessPinIcon = L.divIcon({
  className: 'wg-pin',
  html: '<div style="width:16px;height:16px;border-radius:50%;background:#d9463e;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45);"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const actualPinIcon = L.divIcon({
  className: 'wg-pin',
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#1d8a78;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45);"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

// Date Controls
const yearSlider = document.getElementById('yearSlider');
const yearInput = document.getElementById('yearInput');
const monthSelect = document.getElementById('monthSelect');
const daySelect = document.getElementById('daySelect');
const datePreview = document.getElementById('datePreview');
const submitGuessBtn = document.getElementById('submitGuessBtn');
const pinHint = document.getElementById('pinHint');

MONTHS.forEach((m, i) => {
  const opt = document.createElement('option');
  opt.value = String(i + 1);
  opt.textContent = m;
  monthSelect.appendChild(opt);
});

function populateDays() {
  const y = Number(yearSlider.value);
  const m = Number(monthSelect.value);
  const maxDay = new Date(y, m, 0).getDate();
  const prev = Math.min(Number(daySelect.value) || 15, maxDay);
  daySelect.innerHTML = '';
  for (let d = 1; d <= maxDay; d++) {
    const opt = document.createElement('option');
    opt.value = String(d);
    opt.textContent = String(d);
    daySelect.appendChild(opt);
  }
  daySelect.value = String(prev);
}

function updateDatePreview() {
  const y = Number(yearSlider.value);
  const m = Number(monthSelect.value);
  const d = Number(daySelect.value);
  datePreview.textContent = `${MONTHS[m - 1]} ${d}, ${y}`;
}

monthSelect.value = '6';
populateDays();
daySelect.value = '15';
updateDatePreview();

yearSlider.addEventListener('input', () => {
  yearInput.value = yearSlider.value;
  populateDays();
  updateDatePreview();
});
yearInput.addEventListener('input', () => {
  const v = Math.max(2015, Math.min(2026, Number(yearInput.value) || 2023));
  yearSlider.value = String(v);
  populateDays();
  updateDatePreview();
});
monthSelect.addEventListener('change', () => {
  populateDays();
  updateDatePreview();
});
daySelect.addEventListener('change', updateDatePreview);

guessMap.on('click', (e) => {
  guessLatLng = e.latlng;
  if (guessMarker) guessMarker.setLatLng(guessLatLng);
  else guessMarker = L.marker(guessLatLng, { icon: guessPinIcon }).addTo(guessMap);
  pinHint.textContent = `${guessLatLng.lat.toFixed(3)}, ${guessLatLng.lng.toFixed(3)}`;
  submitGuessBtn.disabled = false;
  submitGuessBtn.textContent = 'Make Guess';
});

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function scoreLocation(distKm) {
  if (distKm <= 0.12) return 5000;
  return Math.max(0, Math.round(5000 * Math.exp(-distKm / 1450)));
}

function scoreDate(daysOff) {
  if (daysOff === 0) return 5000;
  if (daysOff <= 3) return 4950;
  return Math.max(0, Math.round(5000 * Math.exp(-daysOff / 420)));
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  if (km < 50) return `${km.toFixed(1)} km (${(km * 0.621371).toFixed(1)} mi) away`;
  return `${Math.round(km).toLocaleString()} km (${Math.round(km * 0.621371).toLocaleString()} mi) away`;
}

function formatDaysOff(days) {
  if (days === 0) return 'Exact date!';
  if (days === 1) return '1 day off';
  if (days < 60) return `${days} days off`;
  const yrs = (days / 365.25).toFixed(1);
  return `${days.toLocaleString()} days (~${yrs} yrs) off`;
}

function loadRound(idx) {
  roundIdx = idx;
  const r = ROUNDS[idx];
  document.getElementById('roundBadge').textContent = `${idx + 1} / ${ROUNDS.length}`;
  document.getElementById('roundPhoto').src = r.photo;
  document.getElementById('playView').hidden = false;
  document.getElementById('revealView').hidden = true;
  document.getElementById('summaryView').hidden = true;

  guessLatLng = null;
  if (guessMarker) {
    guessMap.removeLayer(guessMarker);
    guessMarker = null;
  }
  pinHint.textContent = 'Click map to drop a pin';
  submitGuessBtn.disabled = true;
  submitGuessBtn.textContent = 'Place a pin on the map';
  guessMap.setView([28, -15], 2);
  setTimeout(() => guessMap.invalidateSize(), 60);
}

submitGuessBtn.addEventListener('click', () => {
  if (!guessLatLng) return;
  const r = ROUNDS[roundIdx];
  const gy = Number(yearSlider.value);
  const gm = Number(monthSelect.value);
  const gd = Number(daySelect.value);
  const guessDateObj = new Date(Date.UTC(gy, gm - 1, gd));
  const [ay, am, ad] = r.date.split('-').map(Number);
  const actualDateObj = new Date(Date.UTC(ay, am - 1, ad));
  const daysOff = Math.round(Math.abs(guessDateObj - actualDateObj) / 86400000);
  const distKm = haversineKm(guessLatLng.lat, guessLatLng.lng, r.lat, r.lng);

  const timePts = scoreDate(daysOff);
  const locPts = scoreLocation(distKm);
  const roundPts = timePts + locPts;
  totalScore += roundPts;

  results.push({
    photo: r.photo,
    address: r.address,
    dateLabel: r.dateLabel,
    timePts,
    locPts,
    roundPts,
    distLabel: formatDistance(distKm),
    daysLabel: formatDaysOff(daysOff)
  });

  document.getElementById('totalScoreBadge').textContent = totalScore.toLocaleString();
  document.getElementById('playView').hidden = true;
  document.getElementById('revealView').hidden = false;

  document.getElementById('revealRoundKicker').textContent = `ROUND ${roundIdx + 1} RESULT`;
  document.getElementById('revealAddress').textContent = r.address;
  document.getElementById('revealDate').textContent = r.dateLabel;
  document.getElementById('revealTimePts').textContent = `${timePts.toLocaleString()} / 5,000`;
  document.getElementById('revealLocPts').textContent = `${locPts.toLocaleString()} / 5,000`;
  document.getElementById('revealTimeBar').style.width = `${(timePts / 5000) * 100}%`;
  document.getElementById('revealLocBar').style.width = `${(locPts / 5000) * 100}%`;
  document.getElementById('revealTimeDetail').textContent = `You guessed ${MONTHS[gm - 1]} ${gd}, ${gy} — ${formatDaysOff(daysOff)}`;
  document.getElementById('revealLocDetail').textContent = formatDistance(distKm);
  document.getElementById('revealRoundTotal').textContent = `${roundPts.toLocaleString()} / 10,000`;
  document.getElementById('nextRoundBtn').textContent = roundIdx + 1 < ROUNDS.length ? 'Next Round' : 'View Final Score';

  revealLayer.clearLayers();
  L.marker(guessLatLng, { icon: guessPinIcon }).addTo(revealLayer).bindTooltip('Your Guess');
  L.marker([r.lat, r.lng], { icon: actualPinIcon }).addTo(revealLayer).bindTooltip('Actual Location');
  L.polyline([guessLatLng, [r.lat, r.lng]], {
    color: '#1a1917',
    weight: 2.5,
    dashArray: '6 6',
    opacity: 0.8
  }).addTo(revealLayer);

  setTimeout(() => {
    revealMap.invalidateSize();
    const bounds = L.latLngBounds([guessLatLng, [r.lat, r.lng]]);
    revealMap.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
  }, 60);
});

document.getElementById('nextRoundBtn').addEventListener('click', () => {
  if (roundIdx + 1 < ROUNDS.length) {
    loadRound(roundIdx + 1);
  } else {
    document.getElementById('revealView').hidden = true;
    document.getElementById('summaryView').hidden = false;
    document.getElementById('finalTotalScore').textContent = `${totalScore.toLocaleString()} / ${(ROUNDS.length * 10000).toLocaleString()}`;
    const list = document.getElementById('summaryList');
    list.innerHTML = results.map((res, i) => `
      <div class="wg-summary-row">
        <img src="${res.photo}" alt="Round ${i + 1}" />
        <div class="wg-summary-meta">
          <strong>${res.address}</strong>
          <span>${res.dateLabel} &middot; ${res.daysLabel} &middot; ${res.distLabel}</span>
        </div>
        <div class="wg-summary-pts">${res.roundPts.toLocaleString()}</div>
      </div>
    `).join('');
  }
});

document.getElementById('playAgainBtn').addEventListener('click', () => {
  totalScore = 0;
  results = [];
  document.getElementById('totalScoreBadge').textContent = '0';
  loadRound(0);
});

// Photo Zoom Lightbox
const lightbox = document.getElementById('lightbox');
document.getElementById('photoFrame').addEventListener('click', () => {
  document.getElementById('lightboxImg').src = ROUNDS[roundIdx].photo;
  lightbox.hidden = false;
});
document.getElementById('closeLightboxBtn').addEventListener('click', () => { lightbox.hidden = true; });
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.hidden = true; });

loadRound(0);
