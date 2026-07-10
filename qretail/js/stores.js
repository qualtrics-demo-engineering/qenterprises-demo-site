// Shared data-driven behavior for the QRetail listing, detail, and appointment pages.

async function loadStores() {
  const res = await fetch('../qretail/data/stores.json');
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

function storeCard(s) {
  return `
    <a href="../qretail/store.html#${s.id}" class="card" data-category="${s.category}">
      <div class="card-media ${categoryClass(s.category)}" style="${photoStyle(s.image)}">Q</div>
      <div class="card-body">
        <span class="tag">${s.categoryLabel} &middot; ${s.city}</span>
        <h3>${s.name}</h3>
        <p>${s.blurb}</p>
        <div class="flex-between">
          <span>${stars(s.rating)} <strong>${s.rating}</strong></span>
          <span><strong>${s.priceRange}</strong></span>
        </div>
      </div>
    </a>`;
}

function initStoreList() {
  const grid = document.getElementById('store-grid');
  if (!grid) return;

  loadStores().then(stores => {
    function render(category) {
      const filtered = category === 'all' ? stores : stores.filter(s => s.category === category);
      grid.innerHTML = filtered.map(storeCard).join('');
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

function initStoreDetail() {
  const root = document.getElementById('store-detail');
  if (!root) return;

  const id = window.location.hash.replace('#', '');

  loadStores().then(stores => {
    const s = stores.find(x => x.id === id) || stores[0];

    document.title = `${s.name} — QRetail`;
    root.innerHTML = `
      <div class="card-media ${categoryClass(s.category)}" style="height: 260px; border-radius: var(--radius-md); font-size: 3rem; ${photoStyle(s.image)}">Q</div>
      <div style="margin-top: 32px;">
        <span class="tag">${s.categoryLabel} &middot; ${s.city}, ${s.country}</span>
        <h1>${s.name}</h1>
        <div class="flex-between" style="margin-bottom: 20px;">
          <span>${stars(s.rating)} <strong>${s.rating}</strong> (${s.reviews.toLocaleString()} reviews)</span>
          <span style="font-size:1.3rem;"><strong>${s.priceRange}</strong></span>
        </div>
        <p>${s.description}</p>
        <h3>Featured Products</h3>
        <div class="grid grid-3" style="margin-bottom: 32px;">
          ${s.featuredProducts.map(f => `<div class="card"><div class="card-body"><p class="mt-0" style="margin:0;">${f}</p></div></div>`).join('')}
        </div>
        <a href="../qretail/visit.html#${s.id}" class="btn btn-primary">Book a Personal Shopping Appointment</a>
        <a href="../qretail/stores.html" class="btn btn-outline">Back to All Stores</a>
      </div>`;
  });
}

function initVisitForm() {
  const select = document.getElementById('store-select');
  if (!select) return;

  loadStores().then(stores => {
    const groups = {};
    stores.forEach(s => {
      groups[s.categoryLabel] = groups[s.categoryLabel] || [];
      groups[s.categoryLabel].push(s);
    });

    select.innerHTML = Object.entries(groups).map(([label, items]) => `
      <optgroup label="${label}">
        ${items.map(s => `<option value="${s.id}">${s.name} — ${s.city}</option>`).join('')}
      </optgroup>
    `).join('');

    const preselect = window.location.hash.replace('#', '');
    if (preselect) select.value = preselect;
  });

  const form = document.getElementById('visit-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const storeName = select.options[select.selectedIndex]?.text || '';
    const date = document.getElementById('visit-date').value;
    const time = document.getElementById('visit-time').value;

    const summary = document.getElementById('visit-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <strong>Appointment request received.</strong><br>
      ${storeName}<br>
      ${date || '—'} at ${time || '—'}<br>
      A confirmation email will follow shortly (demo only — no appointment has actually been made).`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initStoreList();
  initStoreDetail();
  initVisitForm();
});
