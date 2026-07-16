let TOKEN = sessionStorage.getItem('anokhi_token') || null;
let STATE = null; // holds the full site content object while editing

// ---------- Auth ----------
const loginScreen = document.getElementById('login-screen');
const dashboard = document.getElementById('dashboard');

async function tryResumeSession() {
  if (!TOKEN) return showLogin();
  const res = await fetch('/api/session', { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (res.ok) {
    showDashboard();
  } else {
    TOKEN = null;
    sessionStorage.removeItem('anokhi_token');
    showLogin();
  }
}

function showLogin() {
  loginScreen.style.display = 'flex';
  dashboard.style.display = 'none';
}
function showDashboard() {
  loginScreen.style.display = 'none';
  dashboard.style.display = 'block';
  loadData();
}

document.getElementById('login-btn').addEventListener('click', doLogin);
document.getElementById('login-password').addEventListener('keydown', e => {
  if (e.key === 'Enter') doLogin();
});

async function doLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || 'Login failed';
      return;
    }
    TOKEN = data.token;
    sessionStorage.setItem('anokhi_token', TOKEN);
    showDashboard();
  } catch (err) {
    errEl.textContent = 'Could not reach the server.';
  }
}

document.getElementById('logout-btn').addEventListener('click', () => {
  TOKEN = null;
  sessionStorage.removeItem('anokhi_token');
  showLogin();
});

// ---------- Sidebar navigation ----------
document.getElementById('sidebar').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-section]');
  if (!btn) return;
  document.querySelectorAll('.sidebar button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.panel-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`section-${btn.dataset.section}`).classList.add('active');
});

// ---------- Load data into form ----------
async function loadData() {
  const res = await fetch('/api/site');
  STATE = await res.json();
  fillHero();
  fillTicker();
  fillProducts();
  fillPhilosophy();
  fillLookbook();
  fillTestimonials();
  fillNewsletterFooter();
}

function fillHero() {
  const h = STATE.hero;
  document.getElementById('hero-eyebrow').value = h.eyebrow;
  document.getElementById('hero-headlinePlain').value = h.headlinePlain;
  document.getElementById('hero-headlineEm').value = h.headlineEm;
  document.getElementById('hero-paragraph').value = h.paragraph;
  document.getElementById('hero-ctaPrimary').value = h.ctaPrimary;
  document.getElementById('hero-ctaSecondary').value = h.ctaSecondary;
  document.getElementById('hero-swatchLabel').value = h.swatchLabel;
  document.getElementById('hero-image').value = h.image;
  document.getElementById('hero-image-preview').src = h.image;
}

function fillNewsletterFooter() {
  document.getElementById('nl-heading').value = STATE.newsletter.heading;
  document.getElementById('nl-subtext').value = STATE.newsletter.subtext;
  document.getElementById('footer-tagline').value = STATE.footer.tagline;
}

function fillPhilosophy() {
  const p = STATE.philosophy;
  document.getElementById('phi-eyebrow').value = p.eyebrow;
  document.getElementById('phi-heading').value = p.heading;
  document.getElementById('phi-image').value = p.image;
  document.getElementById('phi-image-preview').src = p.image;
  renderList('phi-paragraphs-list', p.paragraphs, (val, i) => `
    <div class="row-card" data-index="${i}">
      <div class="row-top"><span>Paragraph ${i + 1}</span><button class="btn danger" data-remove="phi-paragraphs" data-index="${i}">Remove</button></div>
      <textarea data-field="phi-paragraphs" data-index="${i}">${escapeHtml(val)}</textarea>
    </div>
  `);
  renderList('phi-stats-list', p.stats, (stat, i) => `
    <div class="row-card" data-index="${i}">
      <div class="row-top"><span>Stat ${i + 1}</span><button class="btn danger" data-remove="phi-stats" data-index="${i}">Remove</button></div>
      <div class="two-col">
        <div class="field"><label>Value</label><input data-field="phi-stats-value" data-index="${i}" value="${escapeAttr(stat.value)}"></div>
        <div class="field"><label>Label</label><input data-field="phi-stats-label" data-index="${i}" value="${escapeAttr(stat.label)}"></div>
      </div>
    </div>
  `);
}

function fillTicker() {
  renderList('ticker-list', STATE.ticker, (val, i) => `
    <div class="row-card" data-index="${i}">
      <div class="row-top"><span>Tag ${i + 1}</span><button class="btn danger" data-remove="ticker" data-index="${i}">Remove</button></div>
      <input data-field="ticker" data-index="${i}" value="${escapeAttr(val)}">
    </div>
  `);
}

function fillProducts() {
  renderList('products-list', STATE.products, (p, i) => `
    <div class="row-card" data-index="${i}">
      <div class="row-top"><span>Product ${i + 1}</span><button class="btn danger" data-remove="products" data-index="${i}">Remove</button></div>
      <div class="two-col">
        <div class="field"><label>Name</label><input data-field="products-name" data-index="${i}" value="${escapeAttr(p.name)}"></div>
        <div class="field"><label>Fabric / Code</label><input data-field="products-fabric" data-index="${i}" value="${escapeAttr(p.fabric)}"></div>
      </div>
      <div class="field"><label>Price (₹, without symbol)</label><input data-field="products-price" data-index="${i}" value="${escapeAttr(p.price)}"></div>
      <div class="field">
        <label>Image</label>
        <img class="img-preview" data-preview="products" data-index="${i}" src="${escapeAttr(p.image)}">
        <div class="upload-row">
          <input data-field="products-image" data-index="${i}" value="${escapeAttr(p.image)}" placeholder="Image URL">
          <input type="file" accept="image/*" data-target="products-image" data-index="${i}">
          <span class="upload-status" data-status-for="products-image-${i}"></span>
        </div>
      </div>
      <div class="checkbox-row">
        <input type="checkbox" data-field="products-big" data-index="${i}" ${p.big ? 'checked' : ''} id="big-${i}">
        <label for="big-${i}">Featured (large card)</label>
      </div>
    </div>
  `);
}

function fillLookbook() {
  renderList('lookbook-list', STATE.lookbook, (l, i) => `
    <div class="row-card" data-index="${i}">
      <div class="row-top"><span>Photo ${i + 1}</span><button class="btn danger" data-remove="lookbook" data-index="${i}">Remove</button></div>
      <div class="field">
        <label>Image</label>
        <img class="img-preview" data-preview="lookbook" data-index="${i}" src="${escapeAttr(l.image)}">
        <div class="upload-row">
          <input data-field="lookbook-image" data-index="${i}" value="${escapeAttr(l.image)}" placeholder="Image URL">
          <input type="file" accept="image/*" data-target="lookbook-image" data-index="${i}">
          <span class="upload-status" data-status-for="lookbook-image-${i}"></span>
        </div>
      </div>
      <div class="field"><label>Caption</label><input data-field="lookbook-caption" data-index="${i}" value="${escapeAttr(l.caption)}"></div>
    </div>
  `);
}

function fillTestimonials() {
  renderList('testimonials-list', STATE.testimonials, (t, i) => `
    <div class="row-card" data-index="${i}">
      <div class="row-top"><span>Testimonial ${i + 1}</span><button class="btn danger" data-remove="testimonials" data-index="${i}">Remove</button></div>
      <div class="field"><label>Quote</label><textarea data-field="testimonials-quote" data-index="${i}">${escapeHtml(t.quote)}</textarea></div>
      <div class="field"><label>Name, location</label><input data-field="testimonials-name" data-index="${i}" value="${escapeAttr(t.name)}"></div>
    </div>
  `);
}

function renderList(containerId, arr, templateFn) {
  document.getElementById(containerId).innerHTML = arr.map(templateFn).join('');
}

function escapeHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

// ---------- Delegated input handling (keeps STATE in sync as user types) ----------
document.addEventListener('input', (e) => {
  const field = e.target.dataset.field;
  if (!field) return;
  const idx = e.target.dataset.index;

  if (field === 'ticker') STATE.ticker[idx] = e.target.value;
  else if (field === 'phi-paragraphs') STATE.philosophy.paragraphs[idx] = e.target.value;
  else if (field === 'phi-stats-value') STATE.philosophy.stats[idx].value = e.target.value;
  else if (field === 'phi-stats-label') STATE.philosophy.stats[idx].label = e.target.value;
  else if (field === 'products-name') STATE.products[idx].name = e.target.value;
  else if (field === 'products-fabric') STATE.products[idx].fabric = e.target.value;
  else if (field === 'products-price') STATE.products[idx].price = e.target.value;
  else if (field === 'products-image') {
    STATE.products[idx].image = e.target.value;
    const preview = document.querySelector(`[data-preview="products"][data-index="${idx}"]`);
    if (preview) preview.src = e.target.value;
  }
  else if (field === 'products-big') STATE.products[idx].big = e.target.checked;
  else if (field === 'lookbook-image') {
    STATE.lookbook[idx].image = e.target.value;
    const preview = document.querySelector(`[data-preview="lookbook"][data-index="${idx}"]`);
    if (preview) preview.src = e.target.value;
  }
  else if (field === 'lookbook-caption') STATE.lookbook[idx].caption = e.target.value;
  else if (field === 'testimonials-quote') STATE.testimonials[idx].quote = e.target.value;
  else if (field === 'testimonials-name') STATE.testimonials[idx].name = e.target.value;
});

// Direct (non-list) field ids map straight onto STATE — read at save time, see collectSimpleFields()

// ---------- Add / Remove rows ----------
document.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    const type = addBtn.dataset.add;
    if (type === 'ticker') STATE.ticker.push('New Tag');
    if (type === 'products') STATE.products.push({ name: 'New Product', fabric: 'FABRIC / 00', price: '0', image: '', big: false });
    if (type === 'phi-paragraphs') STATE.philosophy.paragraphs.push('New paragraph text.');
    if (type === 'phi-stats') STATE.philosophy.stats.push({ value: '0', label: 'New stat' });
    if (type === 'lookbook') STATE.lookbook.push({ image: '', caption: 'New caption' });
    if (type === 'testimonials') STATE.testimonials.push({ quote: 'New testimonial.', name: 'Name, City' });
    refreshAllLists();
  }

  const removeBtn = e.target.closest('[data-remove]');
  if (removeBtn) {
    const type = removeBtn.dataset.remove;
    const idx = Number(removeBtn.dataset.index);
    if (type === 'ticker') STATE.ticker.splice(idx, 1);
    if (type === 'products') STATE.products.splice(idx, 1);
    if (type === 'phi-paragraphs') STATE.philosophy.paragraphs.splice(idx, 1);
    if (type === 'phi-stats') STATE.philosophy.stats.splice(idx, 1);
    if (type === 'lookbook') STATE.lookbook.splice(idx, 1);
    if (type === 'testimonials') STATE.testimonials.splice(idx, 1);
    refreshAllLists();
  }
});

function refreshAllLists() {
  fillTicker();
  fillProducts();
  fillPhilosophy();
  fillLookbook();
  fillTestimonials();
}

// ---------- Image upload ----------
document.addEventListener('change', async (e) => {
  const input = e.target;
  if (input.type !== 'file' || !input.dataset.target) return;
  const file = input.files[0];
  if (!file) return;

  const target = input.dataset.target;
  const idx = input.dataset.index;
  const statusKey = idx !== undefined ? `${target}-${idx}` : target;
  const statusEl = document.querySelector(`[data-status-for="${statusKey}"]`);
  if (statusEl) statusEl.textContent = 'Uploading…';

  try {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}` },
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');

    if (statusEl) statusEl.textContent = 'Uploaded ✓';

    if (target === 'hero-image') {
      STATE.hero.image = data.url;
      document.getElementById('hero-image').value = data.url;
      document.getElementById('hero-image-preview').src = data.url;
    } else if (target === 'phi-image') {
      STATE.philosophy.image = data.url;
      document.getElementById('phi-image').value = data.url;
      document.getElementById('phi-image-preview').src = data.url;
    } else if (target === 'products-image') {
      STATE.products[idx].image = data.url;
      const textInput = document.querySelector(`[data-field="products-image"][data-index="${idx}"]`);
      const preview = document.querySelector(`[data-preview="products"][data-index="${idx}"]`);
      if (textInput) textInput.value = data.url;
      if (preview) preview.src = data.url;
    } else if (target === 'lookbook-image') {
      STATE.lookbook[idx].image = data.url;
      const textInput = document.querySelector(`[data-field="lookbook-image"][data-index="${idx}"]`);
      const preview = document.querySelector(`[data-preview="lookbook"][data-index="${idx}"]`);
      if (textInput) textInput.value = data.url;
      if (preview) preview.src = data.url;
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Upload failed';
    console.error(err);
  }
});

// ---------- Save ----------
function collectSimpleFields() {
  STATE.hero.eyebrow = document.getElementById('hero-eyebrow').value;
  STATE.hero.headlinePlain = document.getElementById('hero-headlinePlain').value;
  STATE.hero.headlineEm = document.getElementById('hero-headlineEm').value;
  STATE.hero.paragraph = document.getElementById('hero-paragraph').value;
  STATE.hero.ctaPrimary = document.getElementById('hero-ctaPrimary').value;
  STATE.hero.ctaSecondary = document.getElementById('hero-ctaSecondary').value;
  STATE.hero.swatchLabel = document.getElementById('hero-swatchLabel').value;
  STATE.hero.image = document.getElementById('hero-image').value;

  STATE.philosophy.eyebrow = document.getElementById('phi-eyebrow').value;
  STATE.philosophy.heading = document.getElementById('phi-heading').value;
  STATE.philosophy.image = document.getElementById('phi-image').value;

  STATE.newsletter.heading = document.getElementById('nl-heading').value;
  STATE.newsletter.subtext = document.getElementById('nl-subtext').value;
  STATE.footer.tagline = document.getElementById('footer-tagline').value;
}

document.getElementById('save-btn').addEventListener('click', async () => {
  collectSimpleFields();
  const statusEl = document.getElementById('save-status');
  statusEl.textContent = 'Saving…';
  try {
    const res = await fetch('/api/site', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${TOKEN}`
      },
      body: JSON.stringify(STATE)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Save failed');
    statusEl.textContent = 'Saved ✓';
    setTimeout(() => { statusEl.textContent = ''; }, 2500);
  } catch (err) {
    statusEl.textContent = 'Save failed';
    console.error(err);
  }
});

tryResumeSession();
