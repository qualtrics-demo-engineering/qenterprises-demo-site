// Shared data-driven behavior for the QEntertainment listing, detail, and ticket pages.

async function loadVenues() {
  const res = await fetch('../qentertainment/data/venues.json');
  return res.json();
}

function stars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function categoryClass(category) {
  return 'category-' + category;
}

function photoStyle(image) {
  return `background-image: linear-gradient(160deg, rgba(0,0,0,.35), rgba(0,0,0,.2)), url('${image}')`;
}

function venueCard(v) {
  return `
    <a href="../qentertainment/venue.html#${v.id}" class="card" data-category="${v.category}">
      <div class="card-media ${categoryClass(v.category)}" style="${photoStyle(v.image)}">Q</div>
      <div class="card-body">
        <span class="tag">${v.categoryLabel} &middot; ${v.city}</span>
        <h3>${v.name}</h3>
        <p>${v.blurb}</p>
        <div class="flex-between">
          <span>${stars(v.rating)} <strong>${v.rating}</strong></span>
          <span><strong>${v.priceRange}</strong></span>
        </div>
      </div>
    </a>`;
}

function initVenueList() {
  const grid = document.getElementById('venue-grid');
  if (!grid) return;

  loadVenues().then(venues => {
    function render(category) {
      const filtered = category === 'all' ? venues : venues.filter(v => v.category === category);
      grid.innerHTML = filtered.map(venueCard).join('');
    }
    const initialCategory = window.location.hash.replace('#', '') || 'all';
    const buttons = document.querySelectorAll('.category-filter');
    const initialBtn = [...buttons].find(b => b.dataset.category === initialCategory) || buttons[0];
    buttons.forEach(b => b.classList.remove('btn-primary'));
    initialBtn.classList.add('btn-primary');
    render(initialBtn.dataset.category);

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        render(btn.dataset.category);
      });
    });
  });
}

function initVenueDetail() {
  const root = document.getElementById('venue-detail');
  if (!root) return;

  const id = window.location.hash.replace('#', '');

  loadVenues().then(venues => {
    const v = venues.find(x => x.id === id) || venues[0];

    document.title = `${v.name} — QEntertainment`;
    root.innerHTML = `
      <div class="card-media ${categoryClass(v.category)}" style="height: 260px; border-radius: var(--radius-md); font-size: 3rem; ${photoStyle(v.image)}">Q</div>
      <div style="margin-top: 32px;">
        <span class="tag">${v.categoryLabel} &middot; ${v.city}, ${v.country}</span>
        <h1>${v.name}</h1>
        <div class="flex-between" style="margin-bottom: 20px;">
          <span>${stars(v.rating)} <strong>${v.rating}</strong> (${v.reviews.toLocaleString()} reviews)</span>
          <span style="font-size:1.3rem;"><strong>${v.priceRange}</strong></span>
        </div>
        <p>${v.description}</p>
        <h3>Highlights</h3>
        <div class="grid grid-3" style="margin-bottom: 32px;">
          ${v.highlights.map(h => `<div class="card"><div class="card-body"><p class="mt-0" style="margin:0;">${h}</p></div></div>`).join('')}
        </div>
        <a href="../qentertainment/tickets.html#${v.id}" class="btn btn-primary">Reserve Your Spot</a>
        <a href="../qentertainment/venues.html" class="btn btn-outline">Back to All Venues</a>
      </div>`;
  });
}

function initTicketsForm() {
  const select = document.getElementById('venue-select');
  if (!select) return;

  loadVenues().then(venues => {
    const groups = {};
    venues.forEach(v => {
      groups[v.categoryLabel] = groups[v.categoryLabel] || [];
      groups[v.categoryLabel].push(v);
    });

    select.innerHTML = Object.entries(groups).map(([label, items]) => `
      <optgroup label="${label}">
        ${items.map(v => `<option value="${v.id}">${v.name} — ${v.city}</option>`).join('')}
      </optgroup>
    `).join('');

    const preselect = window.location.hash.replace('#', '');
    if (preselect) select.value = preselect;
  });

  const form = document.getElementById('tickets-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const venueName = select.options[select.selectedIndex]?.text || '';
    const date = document.getElementById('tickets-date').value;
    const time = document.getElementById('tickets-time').value;
    const guests = document.getElementById('tickets-guests').value;

    const summary = document.getElementById('tickets-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <strong>Reservation request received.</strong><br>
      ${venueName}<br>
      ${date || '—'} at ${time || '—'} &middot; ${guests} guest(s)<br>
      A confirmation email will follow shortly (demo only — no reservation has actually been made).`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initVenueList();
  initVenueDetail();
  initTicketsForm();
});
