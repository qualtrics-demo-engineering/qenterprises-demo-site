// Shared data-driven behavior for the QHotel properties, property detail, and booking pages.

async function loadProperties() {
  const res = await fetch('../qhotel/data/properties.json');
  return res.json();
}

function stars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function tierClass(tier) {
  return 'tier-' + tier;
}

function photoStyle(image) {
  return `background-image: linear-gradient(160deg, rgba(0,0,0,.35), rgba(0,0,0,.2)), url('${image}')`;
}

function propertyCard(p) {
  return `
    <a href="../qhotel/property.html#${p.id}" class="card" data-tier="${p.tier}">
      <div class="card-media ${tierClass(p.tier)}" style="${photoStyle(p.image)}">Q</div>
      <div class="card-body">
        <span class="tag">${p.tierLabel} &middot; ${p.city}, ${p.country}</span>
        <h3>${p.name}</h3>
        <p>${p.blurb}</p>
        <div class="flex-between">
          <span>${stars(p.rating)} <strong>${p.rating}</strong></span>
          <span><strong>$${p.pricePerNight}</strong> / night</span>
        </div>
      </div>
    </a>`;
}

function initPropertiesList() {
  const grid = document.getElementById('property-grid');
  if (!grid) return;

  loadProperties().then(properties => {
    function render(tier) {
      const filtered = tier === 'all' ? properties : properties.filter(p => p.tier === tier);
      grid.innerHTML = filtered.map(propertyCard).join('');
    }
    const initialTier = window.location.hash.replace('#', '') || 'all';
    const buttons = document.querySelectorAll('.tier-filter');
    const initialBtn = [...buttons].find(b => b.dataset.tier === initialTier) || buttons[0];
    buttons.forEach(b => b.classList.remove('btn-primary'));
    initialBtn.classList.add('btn-primary');
    render(initialBtn.dataset.tier);

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        render(btn.dataset.tier);
      });
    });
  });
}

function initPropertyDetail() {
  const root = document.getElementById('property-detail');
  if (!root) return;

  const id = window.location.hash.replace('#', '');

  loadProperties().then(properties => {
    const p = properties.find(x => x.id === id) || properties[0];

    document.title = `${p.name} — QHotel`;
    root.innerHTML = `
      <div class="card-media ${tierClass(p.tier)}" style="height: 260px; border-radius: var(--radius-md); font-size: 3rem; ${photoStyle(p.image)}">Q</div>
      <div style="margin-top: 32px;">
        <span class="tag">${p.tierLabel} &middot; ${p.city}, ${p.country}</span>
        <h1>${p.name}</h1>
        <div class="flex-between" style="margin-bottom: 20px;">
          <span>${stars(p.rating)} <strong>${p.rating}</strong> (${p.reviews.toLocaleString()} reviews)</span>
          <span style="font-size:1.3rem;"><strong>$${p.pricePerNight}</strong> / night</span>
        </div>
        <p>${p.description}</p>
        <h3>Amenities</h3>
        <div class="grid grid-3" style="margin-bottom: 32px;">
          ${p.amenities.map(a => `<div class="card"><div class="card-body"><p class="mt-0" style="margin:0;">${a}</p></div></div>`).join('')}
        </div>
        <a href="../qhotel/book.html#${p.id}" class="btn btn-primary">Book This Property</a>
        <a href="../qhotel/properties.html" class="btn btn-outline">Back to All Properties</a>
      </div>`;
  });
}

function initBookingForm() {
  const select = document.getElementById('property-select');
  if (!select) return;

  loadProperties().then(properties => {
    const groups = {};
    properties.forEach(p => {
      groups[p.tierLabel] = groups[p.tierLabel] || [];
      groups[p.tierLabel].push(p);
    });

    select.innerHTML = Object.entries(groups).map(([label, props]) => `
      <optgroup label="${label}">
        ${props.map(p => `<option value="${p.id}">${p.name} — ${p.city} ($${p.pricePerNight}/night)</option>`).join('')}
      </optgroup>
    `).join('');

    const preselect = window.location.hash.replace('#', '');
    if (preselect) select.value = preselect;
  });

  const form = document.getElementById('booking-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const propertyName = select.options[select.selectedIndex]?.text || '';
    const checkIn = document.getElementById('check-in').value;
    const checkOut = document.getElementById('check-out').value;
    const guests = document.getElementById('guests').value;

    const summary = document.getElementById('booking-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <strong>Reservation request received.</strong><br>
      ${propertyName}<br>
      ${checkIn || '—'} to ${checkOut || '—'} &middot; ${guests} guest(s)<br>
      A confirmation email will follow shortly (demo only — no booking has actually been made).`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initPropertiesList();
  initPropertyDetail();
  initBookingForm();
});
