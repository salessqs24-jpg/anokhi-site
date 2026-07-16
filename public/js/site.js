async function loadSite() {
  const res = await fetch('/api/site');
  const data = await res.json();

  // Hero
  document.getElementById('hero-eyebrow').textContent = data.hero.eyebrow;
  document.getElementById('hero-headline').innerHTML =
    `${escapeHtml(data.hero.headlinePlain)}<br><em>${escapeHtml(data.hero.headlineEm)}</em>`;
  document.getElementById('hero-paragraph').textContent = data.hero.paragraph;
  document.getElementById('hero-cta-primary').textContent = data.hero.ctaPrimary;
  document.getElementById('hero-cta-secondary').textContent = data.hero.ctaSecondary;
  document.getElementById('hero-image').src = data.hero.image;
  document.getElementById('hero-swatch').textContent = data.hero.swatchLabel;

  // Ticker (duplicated once for seamless looping)
  const tickerHtml = data.ticker.map(t => `<span>${escapeHtml(t)}</span>`).join('');
  document.getElementById('ticker-track').innerHTML = tickerHtml + tickerHtml;

  // Products
  const grid = document.getElementById('products-grid');
  grid.innerHTML = data.products.map(p => `
    <div class="card reveal ${p.big ? 'big' : ''}">
      <div class="card-img">
        <img src="${p.image}" alt="${escapeHtml(p.name)}">
        <div class="price-tag">₹ ${escapeHtml(p.price)}</div>
      </div>
      <div class="card-meta">
        <h3 class="display">${escapeHtml(p.name)}</h3>
        <span class="fabric">${escapeHtml(p.fabric)}</span>
      </div>
    </div>
  `).join('');

  // Philosophy
  document.getElementById('phi-eyebrow').textContent = data.philosophy.eyebrow;
  document.getElementById('phi-heading').textContent = data.philosophy.heading;
  document.getElementById('phi-image').src = data.philosophy.image;
  document.getElementById('phi-paragraphs').innerHTML =
    data.philosophy.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
  document.getElementById('phi-stats').innerHTML = data.philosophy.stats.map(s => `
    <div><h4 class="display">${escapeHtml(s.value)}</h4><span>${escapeHtml(s.label)}</span></div>
  `).join('');

  // Lookbook
  document.getElementById('lookbook-row').innerHTML = data.lookbook.map(l => `
    <div class="look reveal">
      <div class="look-img"><img src="${l.image}" alt="${escapeHtml(l.caption)}"></div>
      <p>${escapeHtml(l.caption)}</p>
    </div>
  `).join('');

  // Testimonials
  document.getElementById('quotes-grid').innerHTML = data.testimonials.map(t => `
    <div class="quote-card reveal">
      <p>${escapeHtml(t.quote)}</p>
      <div class="quote-name">— ${escapeHtml(t.name)}</div>
    </div>
  `).join('');

  // Newsletter + footer
  document.getElementById('newsletter-heading').textContent = data.newsletter.heading;
  document.getElementById('newsletter-subtext').textContent = data.newsletter.subtext;
  document.getElementById('footer-tagline').textContent = data.footer.tagline;

  initReveal();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));
}

loadSite().catch(err => {
  console.error('Failed to load site content:', err);
});
