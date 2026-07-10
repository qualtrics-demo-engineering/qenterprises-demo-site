// Shared data-driven behavior for the QMarket listing, detail, and order pages.

async function loadStores() {
  const res = await fetch('../qmarket/data/stores.json');
  return res.json();
}

function stars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function departmentClass(department) {
  return 'department-' + department;
}

function photoStyle(image) {
  return `background-image: linear-gradient(160deg, rgba(0,0,0,.35), rgba(0,0,0,.2)), url('${image}')`;
}

function storeCard(s) {
  return `
    <a href="../qmarket/store.html#${s.id}" class="card" data-department="${s.department}">
      <div class="card-media ${departmentClass(s.department)}" style="${photoStyle(s.image)}">Q</div>
      <div class="card-body">
        <span class="tag">${s.departmentLabel} &middot; ${s.city}</span>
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
    function render(department) {
      const filtered = department === 'all' ? stores : stores.filter(s => s.department === department);
      grid.innerHTML = filtered.map(storeCard).join('');
    }
    const initialDepartment = window.location.hash.replace('#', '') || 'all';
    const buttons = document.querySelectorAll('.department-filter');
    const initialBtn = [...buttons].find(b => b.dataset.department === initialDepartment) || buttons[0];
    buttons.forEach(b => b.classList.remove('btn-primary'));
    initialBtn.classList.add('btn-primary');
    render(initialBtn.dataset.department);

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        render(btn.dataset.department);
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

    document.title = `${s.name} — QMarket`;
    root.innerHTML = `
      <div class="card-media ${departmentClass(s.department)}" style="height: 260px; border-radius: var(--radius-md); font-size: 3rem; ${photoStyle(s.image)}">Q</div>
      <div style="margin-top: 32px;">
        <span class="tag">${s.departmentLabel} &middot; ${s.city}, ${s.country}</span>
        <h1>${s.name}</h1>
        <div class="flex-between" style="margin-bottom: 20px;">
          <span>${stars(s.rating)} <strong>${s.rating}</strong> (${s.reviews.toLocaleString()} reviews)</span>
          <span style="font-size:1.3rem;"><strong>${s.priceRange}</strong></span>
        </div>
        <p>${s.description}</p>
        <h3>Department Highlights</h3>
        <div class="grid grid-3" style="margin-bottom: 32px;">
          ${s.departmentHighlights.map(h => `<div class="card"><div class="card-body"><p class="mt-0" style="margin:0;">${h}</p></div></div>`).join('')}
        </div>
        <a href="../qmarket/order.html#${s.id}" class="btn btn-primary">Order Delivery</a>
        <a href="../qmarket/stores.html" class="btn btn-outline">Back to All Stores</a>
      </div>`;
  });
}

function initOrderForm() {
  const select = document.getElementById('store-select');
  if (!select) return;

  loadStores().then(stores => {
    const groups = {};
    stores.forEach(s => {
      groups[s.departmentLabel] = groups[s.departmentLabel] || [];
      groups[s.departmentLabel].push(s);
    });

    select.innerHTML = Object.entries(groups).map(([label, items]) => `
      <optgroup label="${label}">
        ${items.map(s => `<option value="${s.id}">${s.name} — ${s.city}</option>`).join('')}
      </optgroup>
    `).join('');

    const preselect = window.location.hash.replace('#', '');
    if (preselect) select.value = preselect;
  });

  const form = document.getElementById('order-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const storeName = select.options[select.selectedIndex]?.text || '';
    const room = document.getElementById('order-room').value;
    const time = document.getElementById('order-time').value;

    const summary = document.getElementById('order-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <strong>Order request received.</strong><br>
      ${storeName}<br>
      Deliver to room ${room || '—'} around ${time || '—'}<br>
      A confirmation email will follow shortly (demo only — no order has actually been placed).`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initStoreList();
  initStoreDetail();
  initOrderForm();
});
