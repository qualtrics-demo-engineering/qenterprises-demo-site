// Shared data-driven behavior for the QGym listing, detail, and join pages.

async function loadLocations() {
  const res = await fetch('../qgym/data/locations.json');
  return res.json();
}

function stars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function programClass(program) {
  return 'program-' + program;
}

function photoStyle(image) {
  return `background-image: linear-gradient(160deg, rgba(0,0,0,.35), rgba(0,0,0,.2)), url('${image}')`;
}

function locationCard(l) {
  return `
    <a href="../qgym/location.html#${l.id}" class="card" data-program="${l.program}">
      <div class="card-media ${programClass(l.program)}" style="${photoStyle(l.image)}">Q</div>
      <div class="card-body">
        <span class="tag">${l.programLabel} &middot; ${l.city}</span>
        <h3>${l.name}</h3>
        <p>${l.blurb}</p>
        <div class="flex-between">
          <span>${stars(l.rating)} <strong>${l.rating}</strong></span>
          <span><strong>${l.priceRange}</strong></span>
        </div>
      </div>
    </a>`;
}

function initLocationList() {
  const grid = document.getElementById('location-grid');
  if (!grid) return;

  loadLocations().then(locations => {
    function render(program) {
      const filtered = program === 'all' ? locations : locations.filter(l => l.program === program);
      grid.innerHTML = filtered.map(locationCard).join('');
    }
    const initialProgram = window.location.hash.replace('#', '') || 'all';
    const buttons = document.querySelectorAll('.program-filter');
    const initialBtn = [...buttons].find(b => b.dataset.program === initialProgram) || buttons[0];
    buttons.forEach(b => b.classList.remove('btn-primary'));
    initialBtn.classList.add('btn-primary');
    render(initialBtn.dataset.program);

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        render(btn.dataset.program);
      });
    });
  });
}

function initLocationDetail() {
  const root = document.getElementById('location-detail');
  if (!root) return;

  const id = window.location.hash.replace('#', '');

  loadLocations().then(locations => {
    const l = locations.find(x => x.id === id) || locations[0];

    document.title = `${l.name} — QGym`;
    root.innerHTML = `
      <div class="card-media ${programClass(l.program)}" style="height: 260px; border-radius: var(--radius-md); font-size: 3rem; ${photoStyle(l.image)}">Q</div>
      <div style="margin-top: 32px;">
        <span class="tag">${l.programLabel} &middot; ${l.city}, ${l.country}</span>
        <h1>${l.name}</h1>
        <div class="flex-between" style="margin-bottom: 20px;">
          <span>${stars(l.rating)} <strong>${l.rating}</strong> (${l.reviews.toLocaleString()} reviews)</span>
          <span style="font-size:1.3rem;"><strong>${l.priceRange}</strong></span>
        </div>
        <p>${l.description}</p>
        <h3>Highlights</h3>
        <div class="grid grid-3" style="margin-bottom: 32px;">
          ${l.highlights.map(h => `<div class="card"><div class="card-body"><p class="mt-0" style="margin:0;">${h}</p></div></div>`).join('')}
        </div>
        <a href="../qgym/join.html#${l.id}" class="btn btn-primary">Book a Class or Pass</a>
        <a href="../qgym/locations.html" class="btn btn-outline">Back to All Locations</a>
      </div>`;
  });
}

function initJoinForm() {
  const select = document.getElementById('location-select');
  if (!select) return;

  loadLocations().then(locations => {
    const groups = {};
    locations.forEach(l => {
      groups[l.programLabel] = groups[l.programLabel] || [];
      groups[l.programLabel].push(l);
    });

    select.innerHTML = Object.entries(groups).map(([label, items]) => `
      <optgroup label="${label}">
        ${items.map(l => `<option value="${l.id}">${l.name} — ${l.city}</option>`).join('')}
      </optgroup>
    `).join('');

    const preselect = window.location.hash.replace('#', '');
    if (preselect) select.value = preselect;
  });

  const form = document.getElementById('join-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const locationName = select.options[select.selectedIndex]?.text || '';
    const planType = document.getElementById('plan-type').value;
    const date = document.getElementById('join-date').value;

    const summary = document.getElementById('join-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <strong>Request received.</strong><br>
      ${locationName}<br>
      ${planType} &middot; ${date || '—'}<br>
      A confirmation email will follow shortly (demo only — no booking has actually been made).`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLocationList();
  initLocationDetail();
  initJoinForm();
});
