const STORAGE_KEY = 'stil_krusevac_mvp_v2';
const DAY_NAMES = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];
const SERVICE_IDS = {
  haircut: 'svc_haircut',
  hairBeard: 'svc_hair_beard',
  kids: 'svc_kids',
  blowdry: 'svc_blowdry',
  beard: 'svc_beard',
  women: 'svc_women'
};

let state = loadData();
let selectedServiceId = state.services[0]?.id || SERVICE_IDS.haircut;
let selectedSlot = '';
let isAdminLogged = sessionStorage.getItem('stil_krusevac_admin') === '1';

function uid(prefix = 'id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}
function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
function isoFromDate(d) {
  const copy = new Date(d);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 10);
}
function dateInCurrentOrNextYear(month, day) {
  const now = new Date();
  let year = now.getFullYear();
  let date = new Date(year, month - 1, day);
  const today = new Date(todayISO() + 'T00:00:00');
  if (date < today) date = new Date(year + 1, month - 1, day);
  return isoFromDate(date);
}
function rangeInCurrentOrNextYear(month, startDay, endDay) {
  const start = dateInCurrentOrNextYear(month, startDay);
  const y = Number(start.slice(0, 4));
  const end = isoFromDate(new Date(y, month - 1, endDay));
  return { start, end };
}
function minutes(time) {
  const [h, m] = String(time || '00:00').split(':').map(Number);
  return h * 60 + m;
}
function toTime(total) {
  const h = Math.floor(total / 60).toString().padStart(2, '0');
  const m = (total % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}
function fmtDate(dateISO) {
  if (!dateISO) return '';
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('sr-RS', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
  });
}
function shortDate(dateISO) {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('sr-RS', { day: '2-digit', month: 'short' });
}
function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>'"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[c]));
}
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3000);
}

function createDefaultData() {
  const vacation = rangeInCurrentOrNextYear(8, 5, 12);
  return {
    settings: {
      salonName: 'Stil Kruševac',
      pin: '1234',
      calendarNote: 'Google Calendar integracija je planirana za sledeću verziju.'
    },
    services: [
      { id: SERVICE_IDS.haircut, name: 'Muško šišanje', duration: 30, price: 900 },
      { id: SERVICE_IDS.hairBeard, name: 'Šišanje + brada', duration: 45, price: 1300 },
      { id: SERVICE_IDS.kids, name: 'Dečije šišanje', duration: 25, price: 700 },
      { id: SERVICE_IDS.blowdry, name: 'Feniranje', duration: 40, price: 1200 },
      { id: SERVICE_IDS.beard, name: 'Sređivanje brade', duration: 20, price: 600 },
      { id: SERVICE_IDS.women, name: 'Žensko šišanje + feniranje', duration: 60, price: 2000 }
    ],
    workingHours: {
      1: { enabled: true, start: '09:00', end: '20:00' },
      2: { enabled: true, start: '09:00', end: '20:00' },
      3: { enabled: true, start: '09:00', end: '20:00' },
      4: { enabled: true, start: '11:00', end: '20:00' },
      5: { enabled: true, start: '09:00', end: '20:00' },
      6: { enabled: true, start: '09:00', end: '15:00' },
      0: { enabled: false, start: '09:00', end: '15:00' }
    },
    blocks: [
      { id: 'block_midday', type: 'time', startDate: addDaysISO(2), endDate: addDaysISO(2), startTime: '13:00', endTime: '16:00', reason: 'Salon ne radi – nabavka i sređivanje lokala' },
      { id: 'block_free_day', type: 'day', startDate: addDaysISO(5), endDate: '', startTime: '', endTime: '', reason: 'Slobodan dan – porodična obaveza' },
      { id: 'block_vacation', type: 'range', startDate: vacation.start, endDate: vacation.end, startTime: '', endTime: '', reason: 'Godišnji odmor' },
      { id: 'block_slava', type: 'day', startDate: dateInCurrentOrNextYear(11, 21), endDate: '', startTime: '', endTime: '', reason: 'Krsna slava – neradan dan' },
      { id: 'block_christmas', type: 'day', startDate: dateInCurrentOrNextYear(1, 7), endDate: '', startTime: '', endTime: '', reason: 'Božić – neradan dan' }
    ],
    reservations: [
      demoReservation(SERVICE_IDS.haircut, 0, '10:00', 'Milan Petrović', '064/222-3311', 'Kratko sa strane'),
      demoReservation(SERVICE_IDS.hairBeard, 0, '12:15', 'Stefan Ilić', '060/555-9012', 'Brada kraće'),
      demoReservation(SERVICE_IDS.kids, 1, '09:30', 'Nikola Jovanović', '063/441-5522', 'Dečije šišanje'),
      demoReservation(SERVICE_IDS.beard, 1, '14:00', 'Aleksa Simić', '065/818-2233', ''),
      demoReservation(SERVICE_IDS.women, 2, '10:30', 'Jelena Marković', '064/700-1212', 'Feniranje uz šišanje'),
      demoReservation(SERVICE_IDS.haircut, 3, '17:00', 'Vladimir Nikolić', '061/995-3321', ''),
      demoReservation(SERVICE_IDS.blowdry, 4, '11:00', 'Ana Stanković', '062/730-0808', 'Talasi'),
      { ...demoReservation(SERVICE_IDS.haircut, -1, '18:00', 'Petar Lazić', '060/300-8899', 'Otkazan primer'), status: 'cancelled' }
    ]
  };
}
function demoReservation(serviceId, days, time, clientName, clientPhone, note) {
  const serviceMap = {
    [SERVICE_IDS.haircut]: { name: 'Muško šišanje', duration: 30, price: 900 },
    [SERVICE_IDS.hairBeard]: { name: 'Šišanje + brada', duration: 45, price: 1300 },
    [SERVICE_IDS.kids]: { name: 'Dečije šišanje', duration: 25, price: 700 },
    [SERVICE_IDS.blowdry]: { name: 'Feniranje', duration: 40, price: 1200 },
    [SERVICE_IDS.beard]: { name: 'Sređivanje brade', duration: 20, price: 600 },
    [SERVICE_IDS.women]: { name: 'Žensko šišanje + feniranje', duration: 60, price: 2000 }
  };
  const s = serviceMap[serviceId];
  return {
    id: uid('res'), serviceId, serviceName: s.name, duration: s.duration, price: s.price,
    date: addDaysISO(days), time, clientName, clientPhone, note,
    status: 'active', createdAt: new Date().toISOString()
  };
}
function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return createDefaultData();
  try {
    const parsed = JSON.parse(saved);
    const defaults = createDefaultData();
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      workingHours: { ...defaults.workingHours, ...(parsed.workingHours || {}) },
      services: Array.isArray(parsed.services) ? parsed.services : defaults.services,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : defaults.blocks,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : defaults.reservations
    };
  } catch {
    return createDefaultData();
  }
}
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function init() {
  const bookingDate = document.getElementById('bookingDate');
  bookingDate.min = todayISO();
  bookingDate.value = todayISO();
  document.getElementById('blockStartDate').min = todayISO();
  document.getElementById('blockEndDate').min = todayISO();
  document.getElementById('yearNow').textContent = new Date().getFullYear();
  updateMiniDate();
  bindEvents();
  renderAll();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
function bindEvents() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.querySelectorAll('.admin-tab').forEach(btn => {
    btn.addEventListener('click', () => switchAdminPanel(btn.dataset.panel));
  });
  document.getElementById('serviceSelect').addEventListener('change', e => {
    selectedServiceId = e.target.value;
    selectedSlot = '';
    renderBookingParts();
  });
  document.getElementById('bookingDate').addEventListener('change', () => {
    selectedSlot = '';
    updateMiniDate();
    renderBookingParts();
  });
  document.getElementById('nextFreeBtn').addEventListener('click', chooseNextFreeSlot);
  document.getElementById('bookingForm').addEventListener('submit', createReservation);
  document.getElementById('loginBtn').addEventListener('click', adminLogin);
  document.getElementById('logoutBtn').addEventListener('click', adminLogout);
  document.getElementById('serviceForm').addEventListener('submit', saveService);
  document.getElementById('saveHoursBtn').addEventListener('click', saveWorkingHours);
  document.getElementById('blockForm').addEventListener('submit', saveBlock);
  document.getElementById('settingsForm').addEventListener('submit', saveSettings);
  document.getElementById('reservationSearch').addEventListener('input', renderReservations);
  document.getElementById('clearDemoBtn').addEventListener('click', resetDemoData);
  document.getElementById('blockType').addEventListener('change', toggleBlockFields);
}
function switchView(viewId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active-view', v.id === viewId));
  renderAll();
}
function switchAdminPanel(panelId) {
  document.querySelectorAll('.admin-tab').forEach(b => b.classList.toggle('active', b.dataset.panel === panelId));
  document.querySelectorAll('.admin-section').forEach(p => p.classList.toggle('active-admin-section', p.id === panelId));
}
function updateMiniDate() {
  const value = document.getElementById('bookingDate')?.value || todayISO();
  const date = new Date(value + 'T00:00:00');
  document.getElementById('miniDay').textContent = String(date.getDate()).padStart(2, '0');
  document.getElementById('miniMonth').textContent = date.toLocaleDateString('sr-RS', { month: 'short' });
}

function renderAll() {
  renderTitles();
  renderBookingParts();
  renderPublicServices();
  renderAdminVisibility();
  renderAdminStats();
  renderTodayReservations();
  renderReservations();
  renderAdminServices();
  renderWorkingHours();
  renderBlocks();
  renderSettings();
  toggleBlockFields();
}
function renderTitles() {
  document.getElementById('salonTitle').textContent = state.settings.salonName;
  document.getElementById('adminSalonTitle').textContent = state.settings.salonName;
}
function currentService() {
  return state.services.find(s => s.id === selectedServiceId) || state.services[0];
}
function renderBookingParts() {
  renderServiceSelect();
  renderServicePreview();
  renderSlots();
  renderSelectedSlotPreview();
}
function renderServiceSelect() {
  const select = document.getElementById('serviceSelect');
  const previous = select.value || selectedServiceId;
  select.innerHTML = state.services.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} · ${s.duration} min · ${s.price} RSD</option>`).join('');
  selectedServiceId = state.services.some(s => s.id === previous) ? previous : state.services[0]?.id;
  select.value = selectedServiceId || '';
}
function renderServicePreview() {
  const s = currentService();
  const box = document.getElementById('selectedServicePreview');
  if (!s) {
    box.textContent = 'Frizer treba prvo da doda bar jednu uslugu u panelu.';
    return;
  }
  box.innerHTML = `<strong>${escapeHtml(s.name)}</strong><br>Trajanje: ${s.duration} min · Cena: ${s.price.toLocaleString('sr-RS')} RSD`;
}
function renderPublicServices() {
  const wrap = document.getElementById('publicServiceList');
  wrap.innerHTML = state.services.map(s => `
    <article class="public-service-card">
      <strong>${escapeHtml(s.name)}</strong>
      <span>${s.duration} minuta</span>
      <div class="price-pill">${Number(s.price).toLocaleString('sr-RS')} RSD</div>
    </article>
  `).join('');
}
function renderSlots() {
  const wrap = document.getElementById('slotList');
  const notice = document.getElementById('dayNotice');
  const dateISO = document.getElementById('bookingDate').value;
  const service = currentService();
  wrap.innerHTML = '';
  notice.classList.add('hidden');
  if (!dateISO || !service) return;

  const closedReason = getClosedReason(dateISO);
  if (closedReason) {
    notice.textContent = closedReason;
    notice.classList.remove('hidden');
  }
  const slots = getAvailableSlots(dateISO, service.duration);
  if (!slots.length) {
    wrap.innerHTML = `<div class="slot-empty">Nema slobodnih termina za izabrani datum. Probaj drugi datum ili klikni na najbrži slobodan termin.</div>`;
    return;
  }
  slots.slice(0, 28).forEach(time => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn' + (selectedSlot === `${dateISO}T${time}` ? ' selected' : '');
    btn.textContent = time;
    btn.addEventListener('click', () => {
      selectedSlot = `${dateISO}T${time}`;
      document.getElementById('selectedSlot').value = selectedSlot;
      renderSlots();
      renderSelectedSlotPreview();
    });
    wrap.appendChild(btn);
  });
}
function renderSelectedSlotPreview() {
  const box = document.getElementById('selectedSlotPreview');
  if (!selectedSlot) {
    box.classList.remove('is-selected');
    box.textContent = 'Još nije izabran termin.';
    return;
  }
  const [date, time] = selectedSlot.split('T');
  box.classList.add('is-selected');
  box.innerHTML = `<strong>Izabran termin:</strong> ${fmtDate(date)} u ${time}`;
}
function getAvailableSlots(dateISO, duration) {
  const date = new Date(dateISO + 'T00:00:00');
  const day = date.getDay();
  const hours = state.workingHours[day];
  if (!hours || !hours.enabled) return [];
  if (isWholeDayBlocked(dateISO)) return [];
  const start = minutes(hours.start);
  const end = minutes(hours.end);
  const step = 15;
  const slots = [];
  for (let t = start; t + duration <= end; t += step) {
    const candidate = { start: t, end: t + duration };
    if (!isPastSlot(dateISO, t) && !overlapsAnyBlock(dateISO, candidate) && !overlapsReservation(dateISO, candidate)) {
      slots.push(toTime(t));
    }
  }
  return slots;
}
function isPastSlot(dateISO, startMin) {
  if (dateISO !== todayISO()) return false;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return startMin <= nowMin;
}
function overlaps(a, b) {
  return a.start < b.end && b.start < a.end;
}
function overlapsReservation(dateISO, slot) {
  return state.reservations.some(r => {
    if (r.status === 'cancelled' || r.date !== dateISO) return false;
    const service = state.services.find(s => s.id === r.serviceId);
    const dur = service?.duration || r.duration || 30;
    return overlaps(slot, { start: minutes(r.time), end: minutes(r.time) + dur });
  });
}
function dateInRange(dateISO, start, end) {
  return dateISO >= start && dateISO <= (end || start);
}
function isWholeDayBlocked(dateISO) {
  return state.blocks.some(b => (b.type === 'day' || b.type === 'range') && dateInRange(dateISO, b.startDate, b.endDate));
}
function overlapsAnyBlock(dateISO, slot) {
  return state.blocks.some(b => {
    if (b.type !== 'time') return false;
    if (!dateInRange(dateISO, b.startDate, b.endDate)) return false;
    if (!b.startTime || !b.endTime) return false;
    return overlaps(slot, { start: minutes(b.startTime), end: minutes(b.endTime) });
  });
}
function getClosedReason(dateISO) {
  const date = new Date(dateISO + 'T00:00:00');
  const hours = state.workingHours[date.getDay()];
  const dayBlock = state.blocks.find(b => (b.type === 'day' || b.type === 'range') && dateInRange(dateISO, b.startDate, b.endDate));
  if (dayBlock) return `Salon ne radi: ${dayBlock.reason}.`;
  if (!hours || !hours.enabled) return 'Salon ne radi izabranog dana.';
  const timeBlock = state.blocks.find(b => b.type === 'time' && dateInRange(dateISO, b.startDate, b.endDate));
  if (timeBlock) return `Napomena: tog dana postoji blokada ${timeBlock.startTime}-${timeBlock.endTime} (${timeBlock.reason}).`;
  return '';
}
function chooseNextFreeSlot() {
  const service = currentService();
  if (!service) return toast('Prvo dodaj uslugu u panelu.');
  for (let i = 0; i < 180; i++) {
    const dateISO = addDaysISO(i);
    const slots = getAvailableSlots(dateISO, service.duration);
    if (slots.length) {
      const time = slots[0];
      document.getElementById('bookingDate').value = dateISO;
      updateMiniDate();
      selectedSlot = `${dateISO}T${time}`;
      document.getElementById('selectedSlot').value = selectedSlot;
      renderBookingParts();
      toast(`Izabran je najbrži slobodan termin: ${shortDate(dateISO)} u ${time}.`);
      return;
    }
  }
  toast('Nema slobodnih termina u narednih 180 dana.');
}
function createReservation(e) {
  e.preventDefault();
  const service = currentService();
  const name = document.getElementById('clientName').value.trim();
  const phone = document.getElementById('clientPhone').value.trim();
  const note = document.getElementById('clientNote').value.trim();
  if (!service) return toast('Nije izabrana usluga.');
  if (!selectedSlot) return toast('Izaberi termin pre potvrde.');
  const [date, time] = selectedSlot.split('T');
  const stillAvailable = getAvailableSlots(date, service.duration).includes(time);
  if (!stillAvailable) return toast('Termin je u međuvremenu zauzet. Izaberi drugi termin.');

  state.reservations.push({
    id: uid('res'), serviceId: service.id, serviceName: service.name, duration: service.duration, price: service.price,
    date, time, clientName: name, clientPhone: phone, note,
    status: 'active', createdAt: new Date().toISOString()
  });
  saveData();
  e.target.reset();
  document.getElementById('bookingDate').value = date;
  document.getElementById('serviceSelect').value = service.id;
  selectedServiceId = service.id;
  selectedSlot = '';
  updateMiniDate();
  renderAll();
  toast('Rezervacija je potvrđena i upisana u demo bazu.');
}

function adminLogin() {
  const pin = document.getElementById('adminPin').value;
  if (pin === state.settings.pin) {
    isAdminLogged = true;
    sessionStorage.setItem('stil_krusevac_admin', '1');
    renderAdminVisibility();
    toast('Uspešno ste ušli u panel.');
  } else {
    toast('Pogrešan PIN.');
  }
}
function adminLogout() {
  isAdminLogged = false;
  sessionStorage.removeItem('stil_krusevac_admin');
  renderAdminVisibility();
}
function renderAdminVisibility() {
  document.getElementById('loginCard').classList.toggle('hidden', isAdminLogged);
  document.getElementById('adminPanel').classList.toggle('hidden', !isAdminLogged);
}
function renderAdminStats() {
  const active = state.reservations.filter(r => r.status !== 'cancelled');
  document.getElementById('todayCount').textContent = active.filter(r => r.date === todayISO()).length;
  document.getElementById('statToday').textContent = active.filter(r => r.date === todayISO()).length;
  const now = new Date();
  const day = now.getDay() || 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - day + 1);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const mondayISO = isoFromDate(monday);
  const sundayISO = isoFromDate(sunday);
  document.getElementById('statWeek').textContent = active.filter(r => r.date >= mondayISO && r.date <= sundayISO).length;
  document.getElementById('statTotal').textContent = active.length;
  const revenue = active.reduce((sum, r) => sum + (Number(r.price) || 0), 0);
  document.getElementById('statRevenue').textContent = `${revenue.toLocaleString('sr-RS')} RSD`;
}
function renderTodayReservations() {
  const wrap = document.getElementById('todayReservationsList');
  if (!wrap) return;
  const today = todayISO();
  const rows = state.reservations
    .filter(r => r.status !== 'cancelled' && r.date === today)
    .sort((a,b) => (a.time).localeCompare(b.time));

  if (!rows.length) {
    wrap.innerHTML = '<div class="slot-empty">Za danas nema rezervacija.</div>';
    return;
  }

  wrap.innerHTML = rows.map(r => `
    <article class="today-card">
      <div class="time-badge">${escapeHtml(r.time)}</div>
      <div class="today-main">
        <strong>${escapeHtml(r.clientName)}</strong>
        <p>${escapeHtml(r.serviceName)} · ${r.duration} min · ${Number(r.price).toLocaleString('sr-RS')} RSD</p>
        <p>${escapeHtml(r.clientPhone || 'Bez telefona')}</p>
        ${r.note ? `<p class="muted">Napomena: ${escapeHtml(r.note)}</p>` : ''}
      </div>
      <div class="row-actions">
        <a class="small-btn" href="tel:${escapeHtml((r.clientPhone || '').replace(/\s+/g, ''))}">Pozovi</a>
        <button class="small-btn danger" onclick="cancelReservation('${r.id}')">Otkaži</button>
        <button class="small-btn danger" onclick="deleteReservation('${r.id}')">Obriši</button>
      </div>
    </article>
  `).join('');
}

function renderReservations() {
  const q = (document.getElementById('reservationSearch')?.value || '').toLowerCase();
  const wrap = document.getElementById('reservationsList');
  if (!wrap) return;
  let rows = [...state.reservations].sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
  if (q) rows = rows.filter(r => `${r.clientName} ${r.clientPhone} ${r.serviceName} ${r.note}`.toLowerCase().includes(q));
  if (!rows.length) {
    wrap.innerHTML = '<div class="slot-empty">Nema rezervacija.</div>';
    return;
  }
  wrap.innerHTML = `<table><thead><tr><th>Datum</th><th>Vreme</th><th>Mušterija</th><th>Usluga</th><th>Status</th><th>Napomena</th><th>Akcije</th></tr></thead><tbody>${rows.map(r => `
    <tr>
      <td>${fmtDate(r.date)}</td>
      <td><strong>${escapeHtml(r.time)}</strong></td>
      <td><strong>${escapeHtml(r.clientName)}</strong><br><span class="muted">${escapeHtml(r.clientPhone)}</span></td>
      <td>${escapeHtml(r.serviceName)}<br><span class="muted">${r.duration} min · ${Number(r.price).toLocaleString('sr-RS')} RSD</span></td>
      <td><span class="status-pill ${r.status === 'cancelled' ? 'status-cancelled' : 'status-active'}">${r.status === 'cancelled' ? 'Otkazano' : 'Aktivno'}</span></td>
      <td>${escapeHtml(r.note || '-')}</td>
      <td><div class="row-actions">
        ${r.status === 'cancelled' ? `<button class="small-btn success" onclick="restoreReservation('${r.id}')">Vrati</button>` : `<button class="small-btn danger" onclick="cancelReservation('${r.id}')">Otkaži</button>`}
        <button class="small-btn danger" onclick="deleteReservation('${r.id}')">Obriši</button>
      </div></td>
    </tr>`).join('')}</tbody></table>`;
}
window.cancelReservation = function(id) {
  const r = state.reservations.find(x => x.id === id);
  if (r) r.status = 'cancelled';
  saveData(); renderAll(); toast('Rezervacija je otkazana.');
};
window.restoreReservation = function(id) {
  const r = state.reservations.find(x => x.id === id);
  if (r) r.status = 'active';
  saveData(); renderAll(); toast('Rezervacija je vraćena.');
};
window.deleteReservation = function(id) {
  if (!confirm('Da li sigurno želiš da obrišeš rezervaciju?')) return;
  state.reservations = state.reservations.filter(x => x.id !== id);
  saveData(); renderAll(); toast('Rezervacija je obrisana.');
};

function saveService(e) {
  e.preventDefault();
  const id = document.getElementById('serviceIdEdit').value;
  const name = document.getElementById('serviceName').value.trim();
  const duration = Number(document.getElementById('serviceDuration').value);
  const price = Number(document.getElementById('servicePrice').value);
  if (!name || !duration) return toast('Popuni naziv i trajanje usluge.');
  if (id) {
    const s = state.services.find(x => x.id === id);
    if (s) Object.assign(s, { name, duration, price });
  } else {
    const newService = { id: uid('svc'), name, duration, price };
    state.services.push(newService);
    selectedServiceId = newService.id;
  }
  saveData();
  e.target.reset();
  document.getElementById('serviceIdEdit').value = '';
  renderAll();
  toast('Usluga je sačuvana.');
}
function renderAdminServices() {
  const wrap = document.getElementById('adminServicesList');
  wrap.innerHTML = state.services.map(s => `<div class="item-card">
    <div><strong>${escapeHtml(s.name)}</strong><span>${s.duration} min · ${Number(s.price).toLocaleString('sr-RS')} RSD</span></div>
    <div class="row-actions"><button class="small-btn" onclick="editService('${s.id}')">Izmeni</button><button class="small-btn danger" onclick="removeService('${s.id}')">Obriši</button></div>
  </div>`).join('') || '<div class="slot-empty">Nema usluga.</div>';
}
window.editService = function(id) {
  const s = state.services.find(x => x.id === id);
  if (!s) return;
  document.getElementById('serviceIdEdit').value = s.id;
  document.getElementById('serviceName').value = s.name;
  document.getElementById('serviceDuration').value = s.duration;
  document.getElementById('servicePrice').value = s.price;
  switchAdminPanel('servicesPanel');
};
window.removeService = function(id) {
  if (!confirm('Obrisati uslugu? Postojeće rezervacije ostaju u listi.')) return;
  state.services = state.services.filter(s => s.id !== id);
  if (selectedServiceId === id) selectedServiceId = state.services[0]?.id || '';
  saveData(); renderAll(); toast('Usluga je obrisana.');
};

function renderWorkingHours() {
  const form = document.getElementById('hoursForm');
  form.innerHTML = [1,2,3,4,5,6,0].map(day => {
    const h = state.workingHours[day] || { enabled: false, start: '09:00', end: '17:00' };
    return `<div class="hour-row" data-day="${day}">
      <strong>${DAY_NAMES[day]}</strong>
      <label><input type="checkbox" class="hour-enabled" ${h.enabled ? 'checked' : ''}> Radi</label>
      <input type="time" class="hour-start" value="${h.start}">
      <input type="time" class="hour-end" value="${h.end}">
    </div>`;
  }).join('');
}
function saveWorkingHours() {
  document.querySelectorAll('.hour-row').forEach(row => {
    const day = row.dataset.day;
    state.workingHours[day] = {
      enabled: row.querySelector('.hour-enabled').checked,
      start: row.querySelector('.hour-start').value,
      end: row.querySelector('.hour-end').value
    };
  });
  saveData(); renderAll(); toast('Radno vreme je sačuvano.');
}
function toggleBlockFields() {
  const type = document.getElementById('blockType').value;
  document.querySelector('.time-block-fields').style.display = type === 'time' ? 'grid' : 'none';
  document.getElementById('blockEndDate').required = type === 'range' || type === 'time';
}
function saveBlock(e) {
  e.preventDefault();
  const type = document.getElementById('blockType').value;
  const block = {
    id: uid('block'),
    type,
    startDate: document.getElementById('blockStartDate').value,
    endDate: document.getElementById('blockEndDate').value,
    startTime: document.getElementById('blockStartTime').value,
    endTime: document.getElementById('blockEndTime').value,
    reason: document.getElementById('blockReason').value.trim() || 'Bez posebnog razloga'
  };
  if (type === 'time' && (!block.startTime || !block.endTime)) return toast('Za blokadu po satima unesi vreme od/do.');
  if (type === 'range' && !block.endDate) block.endDate = block.startDate;
  if (type === 'day') block.endDate = '';
  state.blocks.push(block);
  saveData(); e.target.reset(); toggleBlockFields(); renderAll(); toast('Blokada je dodata.');
}
function renderBlocks() {
  const wrap = document.getElementById('blocksList');
  wrap.innerHTML = state.blocks.map(b => {
    let desc = '';
    if (b.type === 'time') desc = `${fmtDate(b.startDate)} · ${b.startTime}-${b.endTime}`;
    else desc = `${fmtDate(b.startDate)}${b.endDate ? ' - ' + fmtDate(b.endDate) : ''}`;
    const type = b.type === 'day' ? 'Ceo dan' : b.type === 'time' ? 'Deo dana' : 'Period';
    return `<div class="item-card"><div><strong>${escapeHtml(b.reason)}</strong><span>${type} · ${desc}</span></div><button class="small-btn danger" onclick="removeBlock('${b.id}')">Obriši</button></div>`;
  }).join('') || '<div class="slot-empty">Nema blokada.</div>';
}
window.removeBlock = function(id) {
  state.blocks = state.blocks.filter(b => b.id !== id);
  saveData(); renderAll(); toast('Blokada je obrisana.');
};
function renderSettings() {
  document.getElementById('settingSalonName').value = state.settings.salonName;
  document.getElementById('settingPin').value = state.settings.pin;
  document.getElementById('settingCalendarNote').value = state.settings.calendarNote || '';
}
function saveSettings(e) {
  e.preventDefault();
  state.settings.salonName = document.getElementById('settingSalonName').value.trim() || 'Stil Kruševac';
  state.settings.pin = document.getElementById('settingPin').value.trim() || '1234';
  state.settings.calendarNote = document.getElementById('settingCalendarNote').value.trim();
  saveData(); renderAll(); toast('Podešavanja su sačuvana.');
}
function resetDemoData() {
  if (!confirm('Ovo briše sve lokalne izmene i vraća demo podatke. Nastaviti?')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = createDefaultData();
  selectedServiceId = state.services[0]?.id || '';
  selectedSlot = '';
  document.getElementById('bookingDate').value = todayISO();
  updateMiniDate();
  saveData();
  renderAll();
  toast('Demo podaci su vraćeni.');
}

init();
