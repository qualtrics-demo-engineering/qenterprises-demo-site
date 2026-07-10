// Shared data-driven behavior for the QRestaurant listing, detail, and reservation pages.

async function loadRestaurants() {
  const res = await fetch('../qrestaurant/data/restaurants.json');
  return res.json();
}

function stars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function conceptClass(concept) {
  return 'concept-' + concept;
}

function photoStyle(image) {
  return `background-image: linear-gradient(160deg, rgba(0,0,0,.35), rgba(0,0,0,.2)), url('${image}')`;
}

function restaurantCard(r) {
  return `
    <a href="../qrestaurant/restaurant.html#${r.id}" class="card" data-concept="${r.concept}">
      <div class="card-media ${conceptClass(r.concept)}" style="${photoStyle(r.image)}">Q</div>
      <div class="card-body">
        <span class="tag">${r.conceptLabel} &middot; ${r.city}, ${r.country}</span>
        <h3>${r.name}</h3>
        <p>${r.blurb}</p>
        <div class="flex-between">
          <span>${stars(r.rating)} <strong>${r.rating}</strong></span>
          <span><strong>${r.priceRange}</strong></span>
        </div>
      </div>
    </a>`;
}

function initRestaurantList() {
  const grid = document.getElementById('restaurant-grid');
  if (!grid) return;

  loadRestaurants().then(restaurants => {
    function render(concept) {
      const filtered = concept === 'all' ? restaurants : restaurants.filter(r => r.concept === concept);
      grid.innerHTML = filtered.map(restaurantCard).join('');
    }
    const initialConcept = window.location.hash.replace('#', '') || 'all';
    const buttons = document.querySelectorAll('.concept-filter');
    const initialBtn = [...buttons].find(b => b.dataset.concept === initialConcept) || buttons[0];
    buttons.forEach(b => b.classList.remove('btn-primary'));
    initialBtn.classList.add('btn-primary');
    render(initialBtn.dataset.concept);

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        render(btn.dataset.concept);
      });
    });
  });
}

function initRestaurantDetail() {
  const root = document.getElementById('restaurant-detail');
  if (!root) return;

  const id = window.location.hash.replace('#', '');

  loadRestaurants().then(restaurants => {
    const r = restaurants.find(x => x.id === id) || restaurants[0];

    document.title = `${r.name} — QRestaurant`;
    root.innerHTML = `
      <div class="card-media ${conceptClass(r.concept)}" style="height: 260px; border-radius: var(--radius-md); font-size: 3rem; ${photoStyle(r.image)}">Q</div>
      <div style="margin-top: 32px;">
        <span class="tag">${r.conceptLabel} &middot; ${r.city}, ${r.country}</span>
        <h1>${r.name}</h1>
        <div class="flex-between" style="margin-bottom: 20px;">
          <span>${stars(r.rating)} <strong>${r.rating}</strong> (${r.reviews.toLocaleString()} reviews)</span>
          <span style="font-size:1.3rem;"><strong>${r.priceRange}</strong></span>
        </div>
        <p>${r.description}</p>
        <h3>Menu Highlights</h3>
        <div class="grid grid-3" style="margin-bottom: 32px;">
          ${r.menuHighlights.map(m => `<div class="card"><div class="card-body"><p class="mt-0" style="margin:0;">${m}</p></div></div>`).join('')}
        </div>
        <a href="../qrestaurant/reserve.html#${r.id}" class="btn btn-primary">Reserve a Table</a>
        <a href="../qrestaurant/restaurants.html" class="btn btn-outline">Back to All Restaurants</a>
      </div>`;
  });
}

function initReservationForm() {
  const select = document.getElementById('restaurant-select');
  if (!select) return;

  loadRestaurants().then(restaurants => {
    const groups = {};
    restaurants.forEach(r => {
      groups[r.conceptLabel] = groups[r.conceptLabel] || [];
      groups[r.conceptLabel].push(r);
    });

    select.innerHTML = Object.entries(groups).map(([label, items]) => `
      <optgroup label="${label}">
        ${items.map(r => `<option value="${r.id}">${r.name} — ${r.city} (${r.priceRange})</option>`).join('')}
      </optgroup>
    `).join('');

    const preselect = window.location.hash.replace('#', '');
    if (preselect) select.value = preselect;
  });

  const form = document.getElementById('reservation-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const restaurantName = select.options[select.selectedIndex]?.text || '';
    const date = document.getElementById('res-date').value;
    const time = document.getElementById('res-time').value;
    const party = document.getElementById('party-size').value;

    const summary = document.getElementById('reservation-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <strong>Reservation request received.</strong><br>
      ${restaurantName}<br>
      ${date || '—'} at ${time || '—'} &middot; Party of ${party}<br>
      A confirmation email will follow shortly (demo only — no reservation has actually been made).`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initRestaurantList();
  initRestaurantDetail();
  initReservationForm();
});
