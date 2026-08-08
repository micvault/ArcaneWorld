/**
 * Arcane Universe 4.0 Wiki — Core JavaScript (Unified SPA & Gaming Wiki Engine)
 * Features: Bulletproof Promise.all parallel data loading, view router, Terraria-style sidebar navigation, live filtering, and modal popups.
 */

// =============================================
// DOM UTILS & SAFE FETCH
// =============================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

async function fetchJSON(path) {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn(`Fetch failed for ${path}:`, err);
    return null;
  }
}

function formatBiomes(arr) {
  if (!arr || arr.length === 0) return '—';
  return arr.join(', ');
}

// =============================================
// WIKI SEARCH & DISAMBIGUATION REDIRECTS
// =============================================
const wikiBases = {
  'alexs-mobs': 'https://alexs-mobs-unofficial.fandom.com/wiki/',
  'ice-and-fire': 'https://ice-and-fire-mod.fandom.com/wiki/',
  'mowzies-mobs': 'https://mowziesmobs.fandom.com/wiki/',
  'the-aether': 'https://aether.wiki.gg/wiki/The_Aether/',
  'friends-and-foes-forge': 'https://github.com/Faboslav/friends-and-foes/wiki/'
};

function getWikiUrl(mob) {
  if (mob.wikiUrl) return mob.wikiUrl;
  const base = wikiBases[mob.modId];
  if (!base) return null;

  const overrides = {
    'blobfish': 'Blobfish_(mob)',
    'cosmic-cod': 'Cosmic_Cod_(mob)',
    'flying-fish': 'Flying_Fish_(mob)',
    'barakoa': 'Barakoas',
    'frostmaw': 'Frostmaws'
  };

  let pageName = overrides[mob.id] || mob.name.replace(/\s+/g, '_');
  return base + encodeURIComponent(pageName);
}

// =============================================
// MODAL SYSTEM
// =============================================
function openModal(contentHTML) {
  const overlay = $('#modal-overlay');
  if (!overlay) return;
  $('#modal-content').innerHTML = contentHTML;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
  document.addEventListener('keydown', handleEsc);
}

function closeModal() {
  const overlay = $('#modal-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  document.removeEventListener('keydown', handleEsc);
}

function handleEsc(e) {
  if (e.key === 'Escape') closeModal();
}

function showMobDetail(mobId) {
  const mob = mobsDatabase.find(m => m.id === mobId);
  if (!mob) return;

  const wikiUrl = getWikiUrl(mob);
  const wikiButtonHTML = wikiUrl ? `
    <a href="${wikiUrl}" target="_blank" rel="noopener noreferrer" class="btn-wiki">
      View Official Wiki Page ↗
    </a>
  ` : '';

  const dropsRows = (mob.drops || []).map(d => `
    <tr>
      <td>${d.item}</td>
      <td><span style="color: var(--accent-gold);">${d.chance}</span></td>
      <td>${d.amount}</td>
    </tr>
  `).join('');

  const imageHTML = mob.image ? `
    <div class="modal__image-wrapper">
      <img src="${mob.image}" alt="${mob.name}" class="modal__image" />
    </div>
  ` : '';

  const contentHTML = `
    <button class="modal__close" onclick="closeModal()" aria-label="Close">✕</button>
    ${imageHTML}
    <div style="padding-top: 4px;">
      <span class="mob-card__mod-tag" style="display: inline-block; margin-bottom: 8px;">${mob.modName}</span>
      <h2 class="modal__title">${mob.name}</h2>
      <p class="modal__desc">${mob.behavior || 'No detailed behavior description available.'}</p>

      <div class="modal__grid">
        <div class="modal__stat">
          <div class="modal__stat-label">❤️ Health Points</div>
          <div class="modal__stat-value" style="color: var(--tag-boss);">${mob.health} HP</div>
        </div>
        <div class="modal__stat">
          <div class="modal__stat-label">🌍 Spawn Biomes</div>
          <div class="modal__stat-value">${formatBiomes(mob.biomes)}</div>
        </div>
      </div>

      ${dropsRows ? `
      <div style="margin-top: 16px;">
        <div class="modal__stat-label">📦 Item Drops</div>
        <table class="drops-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Chance</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>${dropsRows}</tbody>
        </table>
      </div>
      ` : ''}

      ${mob.notes ? `
      <div style="margin-top: 16px;">
        <div class="modal__stat-label">💡 Survival Tips</div>
        <p style="font-size: 0.85rem; color: var(--text-muted); background: var(--bg-input); padding: 10px; border-radius: 4px; border: 1px solid var(--border-dim);">${mob.notes}</p>
      </div>
      ` : ''}
      
      ${wikiButtonHTML}
    </div>
  `;

  openModal(contentHTML);
}

// =============================================
// GLOBAL STATE & PARALLEL DATA LOADER
// =============================================
let modsList = [];
let mobsDatabase = [];
let includedModsList = [];
let magicSchoolsList = [];
let dimensionsList = [];
let itemsList = [];
let guidesList = [];
let faqsList = [];
let dataLoaded = false;
let currentModFilter = 'all';
let currentTypeFilter = 'all';
let currentSearchQuery = '';

async function loadAllDatabase() {
  if (dataLoaded) return;
  try {
    const modsData = await fetchJSON('data/mods.json') || await fetchJSON('./data/mods.json') || [];
    modsList = modsData;

    const incData = await fetchJSON('data/included-mods.json') || await fetchJSON('./data/included-mods.json') || [];
    includedModsList = incData;

    const magicData = await fetchJSON('data/spellbooks.json') || await fetchJSON('./data/spellbooks.json') || await fetchJSON('data/magic-schools.json') || [];
    magicSchoolsList = magicData;

    const dimsData = await fetchJSON('data/dimensions.json') || await fetchJSON('./data/dimensions.json') || [];
    dimensionsList = dimsData;

    const itemsData = await fetchJSON('data/items.json') || await fetchJSON('./data/items.json') || [];
    itemsList = itemsData;

    const guidesData = await fetchJSON('data/guides.json') || await fetchJSON('./data/guides.json') || [];
    guidesList = guidesData;

    const faqsData = await fetchJSON('data/faqs.json') || await fetchJSON('./data/faqs.json') || [];
    faqsList = faqsData;

    mobsDatabase = [];

    // Filter documented mods only to prevent 404 network spam
    const documentedMods = modsList.filter(m => m.documented !== false);

    const results = await Promise.all(
      documentedMods.map(async mod => {
        const data = await fetchJSON(`data/mobs/${mod.slug}.json`) || await fetchJSON(`./data/mobs/${mod.slug}.json`);
        return { mod, mobs: (data && data.mobs) ? data.mobs : [] };
      })
    );

    results.forEach(({ mod, mobs }) => {
      mobs.forEach(mob => {
        mob.modId = mod.id;
        mob.modSlug = mod.slug;
        mob.modName = mod.name;
        mob.modIcon = mod.icon;
        mob.modEmoji = mod.emoji;
        mobsDatabase.push(mob);
      });
    });

    dataLoaded = true;

    // Dynamic badge updaters
    const badgeMobs = $('#badge-total-mobs');
    if (badgeMobs) badgeMobs.textContent = mobsDatabase.length || 195;

    const badgeMagic = $('#badge-magic-schools');
    if (badgeMagic) badgeMagic.textContent = magicSchoolsList.length || 13;

    const badgeDims = $('#badge-dimensions');
    if (badgeDims) badgeDims.textContent = dimensionsList.length || 8;

    const badgeItems = $('#badge-items');
    if (badgeItems) badgeItems.textContent = itemsList.length || 3;

    const badgeMods = $('#badge-included-mods');
    if (badgeMods) badgeMods.textContent = includedModsList.length || 20;

    renderHomeBossesGrid();
  } catch (err) {
    console.error("Failed to load databases:", err);
  } finally {
    handleRouting();
  }
}

// =============================================
// HOMEPAGE BOSS SHOWCASE RENDERER
// =============================================
function renderHomeBossesGrid() {
  const container = $('#home-bosses-grid');
  if (!container) return;

  const bosses = mobsDatabase.filter(m =>
    m.type === 'boss' ||
    m.type === 'miniboss' ||
    (m.behavior && m.behavior.toLowerCase().includes('miniboss'))
  );

  if (!bosses || bosses.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; color: var(--text-dim); font-size: 0.85rem;">Loading boss & mini-boss roster...</div>`;
    return;
  }

  container.innerHTML = bosses.map(boss => {
    const isMiniboss = boss.type === 'miniboss' || (boss.behavior && boss.behavior.toLowerCase().includes('miniboss'));
    const typeLabel = isMiniboss ? 'Mini-Boss' : 'Boss';
    const badgeColor = isMiniboss ? 'var(--tag-hostile)' : 'var(--tag-boss)';

    const imageHTML = boss.image
      ? `<img src="${boss.image}" alt="${boss.name}" class="home-boss-card__img" onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='block';" /><span class="home-boss-card__fallback-icon" style="display:none;">👹</span>`
      : `<span class="home-boss-card__fallback-icon">👹</span>`;

    return `
      <div class="home-boss-card" onclick="showMobDetail('${boss.id}')" title="Click to view details for ${boss.name}">
        <div class="home-boss-card__img-wrapper">
          ${imageHTML}
        </div>
        <div class="home-boss-card__info">
          <div class="home-boss-card__name">${boss.name}</div>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px; width: 100%;">
            <span class="home-boss-card__mod" style="margin-bottom:0; flex: 1; min-width: 0;">${boss.modName || 'Mod Entity'}</span>
            <span style="font-size: 0.65rem; font-weight: 700; color: ${badgeColor}; background: rgba(255,255,255,0.08); padding: 1px 5px; border-radius: 3px; white-space: nowrap; flex-shrink: 0; display: inline-block;">${typeLabel}</span>
          </div>
          <div class="home-boss-card__hp">❤️ ${boss.health} HP</div>
        </div>
      </div>
    `;
  }).join('');
}

// =============================================
// ROUTER & VIEW SWITCHER
// =============================================
function handleRouting() {
  const hash = window.location.hash || '#home';

  const viewHome = $('#view-home');
  const viewMobs = $('#view-mobs');
  const viewIncluded = $('#view-included-mods');
  const viewMagic = $('#view-magic-schools');
  const viewDimensions = $('#view-dimensions');
  const viewItems = $('#view-items');
  const viewGuides = $('#view-guides');
  const viewFaqs = $('#view-faqs');
  const viewDetail = $('#view-guide-detail');

  const navHome = $('#nav-home');
  const navMobs = $('#nav-mobs');
  const navIncluded = $('#nav-included-mods');
  const navMagic = $('#nav-magic-schools');
  const navDimensions = $('#nav-dimensions');
  const navItems = $('#nav-items');
  const navGuides = $('#nav-guides');
  const navFaqs = $('#nav-faqs');

  if (hash.startsWith('#mobs')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'block';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navMobs) navMobs.classList.add('active');

    renderMobsGrid();
  } else if (hash.startsWith('#included-mods')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'block';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navIncluded) navIncluded.classList.add('active');

    renderIncludedModsGrid();
  } else if (hash.startsWith('#magic-schools')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'block';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navMagic) navMagic.classList.add('active');

    renderMagicSchoolsGrid();
  } else if (hash.startsWith('#dimensions')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'block';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navDimensions) navDimensions.classList.add('active');

    renderDimensionsGrid();
  } else if (hash.startsWith('#items')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'block';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navItems) navItems.classList.add('active');

    renderItemsGrid();
  } else if (hash.startsWith('#guide-')) {
    const slug = hash.replace('#guide-', '');
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'block';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    const guideNavLink = $('#nav-guide-' + slug);
    if (guideNavLink) guideNavLink.classList.add('active');
    else if (navGuides) navGuides.classList.add('active');

    renderGuideDetailPage(slug);
  } else if (hash.startsWith('#faq-')) {
    const slug = hash.replace('#faq-', '');
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'block';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    const faqNavLink = $('#nav-faq-' + slug);
    if (faqNavLink) faqNavLink.classList.add('active');
    else if (navFaqs) navFaqs.classList.add('active');

    renderFaqDetailPage(slug);
  } else if (hash.startsWith('#guides')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'block';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navGuides) navGuides.classList.add('active');

    renderGuidesGrid();
  } else if (hash.startsWith('#faqs')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'block';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navFaqs) navFaqs.classList.add('active');

    renderFaqsGrid();
  } else {
    // Default to Home Dashboard
    if (viewHome) viewHome.style.display = 'block';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'none';
    if (viewFaqs) viewFaqs.style.display = 'none';
    if (viewDetail) viewDetail.style.display = 'none';

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    if (navHome) navHome.classList.add('active');

    renderHomeBossesGrid();
  }
}

function openMobsPageWithType(type) {
  currentTypeFilter = type;
  currentModFilter = 'all';

  // Sync select input
  const modSelect = $('#mob-mod-select');
  if (modSelect) modSelect.value = 'all';

  // Sync pills
  $$('.filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });

  window.location.hash = '#mobs';
  handleRouting();
}

function openMobsPageWithMod(modSlug) {
  currentModFilter = modSlug;
  currentTypeFilter = 'all';

  // Sync select input
  const modSelect = $('#mob-mod-select');
  if (modSelect) modSelect.value = modSlug;

  // Sync pills
  $$('.filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === 'all');
  });

  window.location.hash = '#mobs';
  handleRouting();
}

// =============================================
// UI RENDERERS & COUNTERS
// =============================================
function updateUIElements() {
  // Update counts
  if ($('#badge-total-mobs')) $('#badge-total-mobs').textContent = mobsDatabase.length || '155';
  if ($('#badge-included-mods')) $('#badge-included-mods').textContent = includedModsList.length || '20';
  if ($('#badge-magic-schools')) $('#badge-magic-schools').textContent = magicSchoolsList.length || '8';
  if ($('#badge-dimensions')) $('#badge-dimensions').textContent = dimensionsList.length || '8';
  if ($('#badge-items')) $('#badge-items').textContent = itemsList.length || '3';
  if ($('#badge-guides')) $('#badge-guides').textContent = guidesList.length || '4';

  // Update tile counters
  const bossCount = mobsDatabase.filter(m => m.type === 'boss').length;
  const hostileCount = mobsDatabase.filter(m => m.type === 'hostile').length;
  const tameableCount = mobsDatabase.filter(m => m.tameable || (m.tags && m.tags.includes('tameable'))).length;
  const passiveCount = mobsDatabase.filter(m => m.type === 'passive').length;

  if ($('#tile-boss-count')) $('#tile-boss-count').textContent = `${bossCount || 16} entries`;
  if ($('#tile-hostile-count')) $('#tile-hostile-count').textContent = `${hostileCount || 42} entries`;
  if ($('#tile-tameable-count')) $('#tile-tameable-count').textContent = `${tameableCount || 36} entries`;
  if ($('#tile-passive-count')) $('#tile-passive-count').textContent = `${passiveCount || 68} entries`;

  // Populate Mod Selectors
  const select = $('#mob-mod-select');

  if (select && modsList.length > 0) {
    select.innerHTML = `<option value="all">All Mods (${mobsDatabase.length || 155})</option>` +
      modsList.map(m => {
        const count = mobsDatabase.filter(mob => mob.modSlug === m.slug).length;
        return `<option value="${m.slug}">${m.emoji || '📦'} ${m.name} (${count})</option>`;
      }).join('');
  }
}

function renderMobsGrid() {
  const container = $('#mobs-grid');
  if (!container) return;

  const filtered = mobsDatabase.filter(mob => {
    // Mod filter
    if (currentModFilter !== 'all' && mob.modSlug !== currentModFilter) return false;

    // Type filter
    if (currentTypeFilter !== 'all') {
      if (currentTypeFilter === 'tameable') {
        const isTameable = mob.tameable || (mob.tags && mob.tags.includes('tameable'));
        if (!isTameable) return false;
      } else if (currentTypeFilter === 'boss') {
        const isBossOrMiniboss = mob.type === 'boss' || mob.type === 'miniboss' || (mob.behavior && mob.behavior.toLowerCase().includes('miniboss'));
        if (!isBossOrMiniboss) return false;
      } else if (mob.type !== currentTypeFilter) {
        return false;
      }
    }

    // Search query
    if (currentSearchQuery) {
      const q = currentSearchQuery.toLowerCase();
      const matchName = mob.name.toLowerCase().includes(q);
      const matchMod = mob.modName.toLowerCase().includes(q);
      const matchBiome = (mob.biomes || []).some(b => b.toLowerCase().includes(q));
      if (!matchName && !matchMod && !matchBiome) return false;
    }

    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No mobs found</p>
        <p style="font-size: 0.85rem;">Try adjusting your search query or filters.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(mob => {
    const isMiniboss = mob.type === 'miniboss' || (mob.behavior && mob.behavior.toLowerCase().includes('miniboss'));
    const displayType = isMiniboss ? 'Mini-Boss' : (mob.type ? mob.type.charAt(0).toUpperCase() + mob.type.slice(1) : 'Mob');
    const typeClass = isMiniboss ? 'tag--hostile' : `tag--${mob.type || 'passive'}`;
    const imgHTML = mob.image ? `<img src="${mob.image}" alt="${mob.name}" class="mob-card__img" loading="lazy" />` : `<span style="font-size:2.5rem;">🐾</span>`;

    return `
      <div class="mob-card" onclick="showMobDetail('${mob.id}')">
        <div class="mob-card__header">
          <span class="mob-card__mod-tag">${mob.modName}</span>
          <span class="mob-card__type-badge ${typeClass}">${displayType}</span>
        </div>
        <div class="mob-card__image-container">
          ${imgHTML}
        </div>
        <h3 class="mob-card__title">${mob.name}</h3>
        <p class="mob-card__behavior">${mob.behavior || 'Click to view stats and spawn biomes.'}</p>
        <div class="mob-card__footer">
          <span class="mob-card__hp">❤️ ${mob.health} HP</span>
          <span style="color: var(--text-dim); font-size: 0.72rem;">View Details →</span>
        </div>
      </div>
    `;
  }).join('');
}

// =============================================
// LISTENERS & EVENT HANDLERS
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  loadAllDatabase();
  window.addEventListener('hashchange', handleRouting);

  // Mod Select Listener
  const modSelect = $('#mob-mod-select');
  if (modSelect) {
    modSelect.addEventListener('change', (e) => {
      currentModFilter = e.target.value;
      renderMobsGrid();
    });
  }

  // Type Pills Listener
  const pills = $$('.filter-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentTypeFilter = pill.dataset.type;
      renderMobsGrid();
    });
  });

  // Search Inputs Listener
  const searchInput = $('#mob-search-input');
  const globalSearchInput = $('#global-search-input');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      if (window.location.hash !== '#mobs') {
        window.location.hash = '#mobs';
      }
      renderMobsGrid();
    });
  }

  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      if (window.location.hash !== '#mobs') {
        window.location.hash = '#mobs';
      }
      renderMobsGrid();
    });
  }

  // Ctrl + K Shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      if (globalSearchInput) globalSearchInput.focus();
    }
  });
});

function renderIncludedModsGrid() {
  const container = $('#included-mods-page-grid');
  if (!container) return;

  if (!includedModsList || includedModsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No included mods documented yet</p>
        <p style="font-size: 0.85rem;">Populate data/included-mods.json to list mod wiki links.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = includedModsList.map(mod => {
    const mobCount = mobsDatabase.filter(m => m.modSlug === mod.slug).length;
    const wikiBtnHTML = mod.wikiUrl ? `<a href="${mod.wikiUrl}" target="_blank" rel="noopener noreferrer" class="btn-browse-mod" style="margin-left: 8px;">Wiki ↗</a>` : '';
    const browseBtnHTML = mobCount > 0 ? `<span class="btn-browse-mod" onclick="openMobsPageWithMod('${mod.slug}')">Browse (${mobCount}) →</span>` : `<span style="color: var(--text-dim); font-size: 0.78rem;">0 Mobs</span>`;

    return `
      <div class="mod-card">
        <div class="mod-card__header">
          <div class="mod-card__icon">${mod.emoji || '📦'}</div>
          <h3 class="mod-card__title">${mod.name}</h3>
        </div>
        <p class="mod-card__desc">${mod.description || 'Custom mod added to Arcane Universe 4.0.'}</p>
        <div class="mod-card__footer">
          <div>${browseBtnHTML}</div>
          <div>${wikiBtnHTML}</div>
        </div>
      </div>
    `;
  }).join('');
}

function getSchoolIconHTML(schoolName, emojiFallback = '📖') {
  if (!schoolName) return emojiFallback;
  const name = schoolName.toLowerCase();

  const iconMap = {
    'blood': { icon: 'assets/schools/schools/blood_icon.png', emoji: '🩸' },
    'eldritch': { icon: 'assets/schools/schools/eldritch_icon.png', emoji: '👁️' },
    'ender': { icon: 'assets/schools/schools/ender_icon.png', emoji: '🔮' },
    'evocation': { icon: 'assets/schools/schools/evocation_icon.png', emoji: '🎭' },
    'fire': { icon: 'assets/schools/schools/fire_icon.png', emoji: '🔥' },
    'holy': { icon: 'assets/schools/schools/holy_icon.png', emoji: '✨' },
    'ice': { icon: 'assets/schools/schools/ice_icon.png', emoji: '❄️' },
    'lightning': { icon: 'assets/schools/schools/lightning_icon.png', emoji: '⚡' },
    'nature': { icon: 'assets/schools/schools/nature_icon.png', emoji: '🌿' },
    'arcane': { emoji: '🪄' },
    'abyssal': { emoji: '🌌' },
    'technomancy': { icon: 'assets/schools/schools/technomancy_icon.png', emoji: '⚙️' },
    'geomancy': { icon: 'assets/schools/schools/geomancy_icon.png', emoji: '🪨' },
    'wind': { icon: 'assets/schools/schools/wind_icon.png', emoji: '🌪️' },
    'universal': { emoji: '📚' }
  };

  const key = Object.keys(iconMap).find(k => name.includes(k));
  const entry = key ? iconMap[key] : null;

  if (entry && entry.icon) {
    return `<img src="${entry.icon}" alt="${schoolName}" style="width: 16px; height: 16px; object-fit: contain; vertical-align: middle; image-rendering: pixelated;" />`;
  }

  return entry ? entry.emoji : emojiFallback;
}

function openSchoolDetailModal(book) {
  if (!book) return;

  const rawStats = book.whenEquipped || book.bonuses || [];
  const bonusesList = Array.isArray(rawStats) && rawStats.length > 0
    ? rawStats.map(stat => `<div>${stat}</div>`).join('')
    : (typeof rawStats === 'string' && rawStats ? `<div>${rawStats}</div>` : '');

  const iconHTML = book.image
    ? `<img src="${book.image}" alt="${book.name}" style="width: 32px; height: 32px; object-fit: contain;" />`
    : `<span style="font-size: 1.5rem;">${book.emoji || '📖'}</span>`;

  const schoolIconHTML = getSchoolIconHTML(book.school, book.emoji);

  const schoolSubheaderHTML = (book.school && book.school !== 'Arcane')
    ? `<span style="display: inline-flex; align-items: center; gap: 4px; color: var(--text-main);">${schoolIconHTML} ${book.school}</span> | `
    : '';

  const contentHTML = `
    <div class="modal__header">
      <div class="modal__icon-frame">
        ${iconHTML}
      </div>
      <div>
        <h2 class="modal__title">${book.name}</h2>
        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: var(--accent-gold); margin-top: 4px; font-weight: 600;">
          ${schoolSubheaderHTML}Source: <span style="color: var(--accent-purple);">${book.mod || 'Iron\'s Spells \'n Spellbooks'}</span>
        </div>
      </div>
    </div>
    <div class="modal__body">
      ${bonusesList ? `
        <div style="margin-bottom: 16px;">
          <div class="modal__stat-label" style="margin-bottom: 6px; color: var(--accent-gold);">⚡ When Equipped:</div>
          <div style="background: var(--bg-input); padding: 12px 16px; border-radius: 6px; border: 1px solid var(--border-dim); font-size: 0.88rem; color: #a5b4fc; font-weight: 600; line-height: 1.7;">
            ${bonusesList}
          </div>
        </div>
      ` : ''}

      ${book.obtain ? `
        <div style="margin-bottom: 16px;">
          <div class="modal__stat-label" style="margin-bottom: 6px;">🗝️ How to Obtain</div>
          <p style="font-size: 0.88rem; color: var(--text-muted); background: var(--bg-input); padding: 12px 14px; border-radius: 6px; border: 1px solid var(--border-dim); margin: 0; line-height: 1.5;">
            ${book.obtain}
          </p>
        </div>
      ` : ''}

      <div>
        <div class="modal__stat-label" style="margin-bottom: 6px;">📜 Inscribed Spells</div>
        <div style="background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.25); border-radius: 6px; padding: 10px 14px; display: inline-flex; align-items: center; gap: 8px; font-size: 0.88rem; color: var(--accent-blue); font-weight: 600;">
          🔍 View in REI
        </div>
      </div>
    </div>
  `;
  openModal(contentHTML);
}

function renderMagicSchoolsGrid() {
  const container = $('#magic-schools-grid');
  if (!container) return;

  if (!magicSchoolsList || magicSchoolsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No spellbooks documented yet</p>
        <p style="font-size: 0.85rem;">Populate data/spellbooks.json to list spellbook tomes.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = magicSchoolsList.map(book => {
    const iconHTML = book.image
      ? `<img src="${book.image}" alt="${book.name}" style="width: 32px; height: 32px; object-fit: contain; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));" />`
      : `<span style="font-size: 1.5rem;">${book.emoji || '📖'}</span>`;

    const schoolIconHTML = getSchoolIconHTML(book.school, book.emoji);
    const cardSchoolSubheaderHTML = (book.school && book.school !== 'Arcane')
      ? `<div style="display: inline-flex; align-items: center; gap: 5px; font-size: 0.78rem; color: var(--accent-purple); font-weight: 600; margin-top: 2px;">${schoolIconHTML} <span>${book.school}</span></div>`
      : '';

    const rawStats = book.whenEquipped || book.bonuses || [];
    const statsListHTML = Array.isArray(rawStats) && rawStats.length > 0
      ? `<div style="margin-top: 8px; padding: 6px 10px; background: rgba(15, 23, 42, 0.4); border-left: 2px solid var(--accent-purple); border-radius: 4px; font-size: 0.78rem; line-height: 1.5; color: #a5b4fc; font-weight: 500;">` +
      rawStats.map(stat => `<div>${stat}</div>`).join('') +
      `</div>`
      : '';

    const obtainText = (book.obtain && book.obtain !== 'Unknown') ? book.obtain : '';

    return `
      <div class="mod-card" style="cursor: pointer;" onclick="openSchoolDetailModal(magicSchoolsList.find(b => b.id === '${book.id}'));">
        <div class="mod-card__header">
          <div class="mod-card__icon">${iconHTML}</div>
          <div>
            <h3 class="mod-card__title">${book.name}</h3>
            ${cardSchoolSubheaderHTML}
          </div>
        </div>
        ${obtainText ? `<p class="mod-card__desc" style="margin-bottom: 10px;">${obtainText}</p>` : ''}
        ${statsListHTML}
        <div class="mod-card__footer" style="margin-top: 12px;">
          <span style="color: var(--accent-gold); font-weight: 600;">${book.mod || 'Iron\'s Spells \'n Spellbooks'}</span>
          <span class="btn-browse-mod">View Details →</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderDimensionsGrid() {
  const container = $('#dimensions-page-grid');
  if (!container) return;

  if (!dimensionsList || dimensionsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No dimensions documented yet</p>
        <p style="font-size: 0.85rem;">Populate data/dimensions.json to list world realms.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = dimensionsList.map(dim => `
    <div class="mod-card">
      <div class="mod-card__header">
        <div class="mod-card__icon">${dim.emoji || '🌌'}</div>
        <h3 class="mod-card__title">${dim.name}</h3>
      </div>
      <p class="mod-card__desc">${dim.description || 'World dimension realm.'}</p>
      <div class="mod-card__footer">
        <span style="color: var(--accent-gold); font-weight: 600;">${dim.mod || 'Modded Realm'}</span>
        <span style="color: var(--text-dim); font-size: 0.78rem;">Dimension</span>
      </div>
    </div>
  `).join('');
}

function renderItemsGrid() {
  const container = $('#items-page-grid');
  if (!container) return;

  if (!itemsList || itemsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No items documented yet</p>
        <p style="font-size: 0.85rem;">Populate data/items.json to list gear mods.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = itemsList.map(item => `
    <div class="mod-card">
      <div class="mod-card__header">
        <div class="mod-card__icon">${item.emoji || '📦'}</div>
        <h3 class="mod-card__title">${item.name}</h3>
      </div>
      <p class="mod-card__desc">${item.description || 'Equipment & weapons mod.'}</p>
      <div class="mod-card__footer">
        <span style="color: var(--accent-blue); font-weight: 600;">${item.type || 'Equipment'}</span>
        <span style="color: var(--text-dim); font-size: 0.78rem;">${item.slug}</span>
      </div>
    </div>
  `).join('');
}

function openGuideModal(guide) {
  if (!guide) return;
  const contentHTML = `
    <div class="modal__header">
      <div class="modal__icon-frame">${guide.emoji || '📖'}</div>
      <div>
        <h2 class="modal__title">${guide.name}</h2>
        <div style="font-size: 0.85rem; color: var(--accent-gold); margin-top: 4px; font-weight: 600;">
          Mod / Topic: ${guide.mod || 'Arcane Universe 4.0'}
        </div>
      </div>
    </div>
    <div class="modal__body">
      <div style="background: rgba(147, 83, 211, 0.12); border: 1px solid rgba(147, 83, 211, 0.35); border-radius: 6px; padding: 12px 14px; margin-bottom: 16px;">
        <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: var(--accent-purple); letter-spacing: 0.05em; display: block; margin-bottom: 4px;">📌 Dedicated Guide Summary</span>
        <p style="font-size: 0.85rem; color: var(--text-main); margin: 0; line-height: 1.5;">
          ${guide.description}
        </p>
      </div>

      <div style="margin-top: 16px;">
        <div class="modal__stat-label">📖 Overview & Walkthrough</div>
        <p style="font-size: 0.9rem; color: var(--text-muted); background: var(--bg-input); padding: 14px; border-radius: 6px; border: 1px solid var(--border-dim); line-height: 1.6;">
          ${guide.content || 'Detailed step-by-step documentation for ' + guide.name + ' is currently being documented. Interactive crafting recipes, maps, and progression tips will be added in upcoming updates.'}
        </p>
      </div>

      <div style="background: rgba(234, 179, 8, 0.08); border: 1px solid rgba(234, 179, 8, 0.25); border-radius: 6px; padding: 12px; margin-top: 16px; display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 1.2rem;">ℹ️</span>
        <div style="font-size: 0.82rem; color: var(--accent-gold); line-height: 1.4;">
          <strong>Placeholder Notice:</strong> Dedicated topic guide for <strong>${guide.name}</strong> is under active development for Arcane Universe 4.0.
        </div>
      </div>
    </div>
  `;
  openModal(contentHTML);
}

function renderGuideDetailPage(slug) {
  const container = $('#guide-detail-container');
  if (!container) return;

  const guide = guidesList.find(g => g.slug === slug || g.id === slug);

  if (slug === 'trading-mechanics' || slug === 'goblin-trader') {
    container.innerHTML = getGoblinTraderGuideHTML();
    window.scrollTo(0, 0);
    return;
  }

  if (slug === 'spellbook-guide' || slug === 'irons-spells') {
    container.innerHTML = getSpellbookGuideHTML();
    window.scrollTo(0, 0);
    return;
  }

  if (!guide) {
    container.innerHTML = `
      <div class="guide-detail-page">
        <a href="#guides" class="back-to-directory-btn">← Back to Guides Directory</a>
        <div class="guide-detail-card">
          <h3>📖 Guide Not Found</h3>
          <p>The requested guide page could not be located in the database.</p>
        </div>
      </div>
    `;
    return;
  }

  const iconHTML = guide.image
    ? `<img src="${guide.image}" alt="${guide.name}" style="width: 36px; height: 36px; object-fit: contain;" />`
    : (guide.emoji || '📖');

  container.innerHTML = `
    <div class="guide-detail-page">
      <a href="#guides" class="back-to-directory-btn">← Back to Guides Directory</a>

      <div class="guide-detail-header">
        <div class="guide-detail-icon">${iconHTML}</div>
        <div class="guide-detail-title-group">
          <h1>${guide.name}</h1>
          <span class="guide-detail-badge">${guide.mod || 'Arcane Universe 4.0'}</span>
        </div>
      </div>

      <div class="guide-detail-card">
        <h3>📌 Overview & Summary</h3>
        <p>${guide.description}</p>
      </div>

      <div class="guide-detail-card">
        <h3>📖 Walkthrough & Instructions</h3>
        <p>${guide.content || 'Detailed documentation for ' + guide.name + ' is under active development.'}</p>
      </div>
    </div>
  `;
  window.scrollTo(0, 0);
}

function getGoblinTraderGuideHTML() {
  return `
    <div class="guide-detail-page">
      <a href="#guides" class="back-to-directory-btn">← Back to Guides Directory</a>

      <div class="guide-detail-header" style="border-left: 4px solid #10B981;">
        <div class="guide-detail-icon">👺</div>
        <div class="guide-detail-title-group">
          <h1>Goblin Traders & Trading Mechanics</h1>
          <div style="display: flex; gap: 8px; align-items: center; margin-top: 6px;">
            <span class="trader-badge trader-badge--overworld">🟢 Overworld Goblin Trader</span>
            <span class="trader-badge trader-badge--nether">🔥 Nether Vein Goblin Trader</span>
          </div>
        </div>
      </div>

      <!-- OVERVIEW CARD -->
      <div class="guide-detail-card">
        <h3>👺 Rare Wandering Merchants Overview</h3>
        <p>
          Goblin Traders adds two rare wandering merchants to Arcane Universe 4.0:
          the <strong>🟢 Overworld Goblin Trader</strong> (encountered underground in caves) and the <strong>🔥 Vein Goblin Trader</strong> (encountered in the Nether).
          Each trader rolls a randomized trade selection offering resources, collectibles, potions, and exclusive <strong>Goblin-Tuned</strong> equipment.
        </p>
      </div>

      <!-- RARITY TIERS CARD -->
      <div class="guide-detail-card">
        <h3>💰 Trade Rarity Tiers</h3>
        <p style="margin-bottom: 12px;">Trades are divided into five distinct quality tiers. Traders roll a random selection of offers from these pools:</p>
        <table class="guide-table">
          <thead>
            <tr>
              <th style="width: 140px;">Tier</th>
              <th>Quality & Offer Type</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><span class="tier-pill tier-pill--common">🟩 Common</span></td><td>Basic resources, raw ores, and essential utility items</td></tr>
            <tr><td><span class="tier-pill tier-pill--uncommon">🟦 Uncommon</span></td><td>Useful materials, gunpowder, sponges, anvils, terracotta, books</td></tr>
            <tr><td><span class="tier-pill tier-pill--rare">🟪 Rare</span></td><td>Experience bottles, music discs, armor trims, and pottery sherds</td></tr>
            <tr><td><span class="tier-pill tier-pill--epic">🟠 Epic</span></td><td>Goblin-Tuned Chainmail armor and high-tier alchemy potions</td></tr>
            <tr><td><span class="tier-pill tier-pill--legendary">🔴 Legendary</span></td><td>Goblin-Tuned Diamond/Netherite gear & Elytra upgrades</td></tr>
          </tbody>
        </table>
      </div>

      <!-- 🟢 OVERWORLD GOBLIN TRADER -->
      <div class="guide-detail-card" style="border-top: 3px solid #10B981;">
        <h3 style="color: #10B981;"><span class="trader-badge trader-badge--overworld">🟢 Overworld Goblin Trader Trades</span></h3>
        <p style="margin-bottom: 14px;">Encountered underground in Overworld caves. Offers resources, music discs, armor trims, potions, and Goblin-Tuned tools.</p>

        <h4 style="color: #10B981; margin-top: 16px; font-size: 0.95rem;">🟩 Common Trades</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>You Receive</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>8 Apples</td><td>1 Emerald</td><td style="text-align: center;">24</td></tr>
            <tr><td>1 Raw Iron</td><td>2 Iron Ingots</td><td style="text-align: center;">30</td></tr>
            <tr><td>2 Raw Gold</td><td>3 Gold Ingots</td><td style="text-align: center;">30</td></tr>
            <tr><td>1 Raw Copper</td><td>2 Copper Ingots</td><td style="text-align: center;">30</td></tr>
            <tr><td>4 Rotten Flesh</td><td>1 Coal</td><td style="text-align: center;">24</td></tr>
            <tr><td>1 Gravel</td><td>2 Flint</td><td style="text-align: center;">32</td></tr>
            <tr><td>22–32 Cobblestone</td><td>1 Emerald</td><td style="text-align: center;">128</td></tr>
          </tbody>
        </table>

        <h4 style="color: #3B82F6; margin-top: 20px; font-size: 0.95rem;">🟦 Uncommon Trades</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>You Receive</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>1 Emerald</td><td>2 Gunpowder</td><td style="text-align: center;">32</td></tr>
            <tr><td>1 Turtle Egg</td><td>6 Emeralds</td><td style="text-align: center;">—</td></tr>
            <tr><td>1 Pufferfish Bucket</td><td>8 Emeralds</td><td style="text-align: center;">4</td></tr>
            <tr><td>8 Emeralds</td><td>1 Sponge</td><td style="text-align: center;">—</td></tr>
            <tr><td>1 Damaged Anvil + 2 Iron Ingots</td><td>1 Anvil</td><td style="text-align: center;">2</td></tr>
            <tr><td>1 Chipped Anvil + 1 Iron Ingot</td><td>1 Anvil</td><td style="text-align: center;">2</td></tr>
            <tr><td>1 Clay</td><td>2 Terracotta</td><td style="text-align: center;">64</td></tr>
            <tr><td>1 Leather + 2–3 Paper</td><td>2 Books</td><td style="text-align: center;">32</td></tr>
            <tr><td>2 Amethyst Shards</td><td>1 Emerald</td><td style="text-align: center;">20</td></tr>
          </tbody>
        </table>

        <h4 style="color: #A855F7; margin-top: 20px; font-size: 0.95rem;">🟪 Rare Trades — Utility, Discs, Trims & Sherds</h4>
        <table class="guide-table">
          <thead><tr><th>Category</th><th>You Give</th><th>You Receive</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>Experience</td><td>2–3 Emeralds</td><td>1 Experience Bottle</td><td style="text-align: center;">64</td></tr>
            <tr><td>Utility</td><td>16 Emeralds + 6–8 Paper</td><td>1 Name Tag</td><td style="text-align: center;">2</td></tr>
            <tr><td>Blocks</td><td>4 Packed Ice</td><td>1 Blue Ice</td><td style="text-align: center;">64</td></tr>
          </tbody>
        </table>

        <!-- MUSIC DISCS TABLE -->
        <h5 style="color: var(--accent-gold); margin-top: 14px; font-size: 0.88rem;">🎵 Music Discs</h5>
        <table class="guide-table">
          <thead><tr><th>Cost (You Give)</th><th>Reward Music Disc</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>16–28 Emeralds</td><td>Music Disc 11</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc 13</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Cat</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Blocks</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Far</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Mall</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Mellohi</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Stal</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Strad</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Ward</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Wait</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Otherside</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Relic</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Precipice</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Creator</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Music Disc Creator (Music Box)</td><td style="text-align: center;">1</td></tr>
          </tbody>
        </table>

        <!-- ARMOR TRIMS TABLE -->
        <h5 style="color: var(--accent-gold); margin-top: 14px; font-size: 0.88rem;">🛡️ Armor Trims</h5>
        <table class="guide-table">
          <thead><tr><th>Cost (You Give)</th><th>Reward Armor Trim</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>16–28 Emeralds</td><td>Wayfinder Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Raiser Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Shaper Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Host Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Ward Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Silence Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Eye Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Bolt Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>16–28 Emeralds</td><td>Flow Armor Trim</td><td style="text-align: center;">1</td></tr>
          </tbody>
        </table>

        <!-- POTTERY SHERDS TABLE -->
        <h5 style="color: var(--accent-gold); margin-top: 14px; font-size: 0.88rem;">🏺 Pottery Sherds (1 Brick + 2–4 Emeralds → 1 Sherd)</h5>
        <table class="guide-table">
          <thead><tr><th>Cost (You Give)</th><th>Possible Pottery Sherds</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>1 Brick + 2–4 Emeralds</td><td>Angler, Archer, Arms Up, Blade, Brewer, Burn, Danger</td><td style="text-align: center;">1</td></tr>
            <tr><td>1 Brick + 2–4 Emeralds</td><td>Explorer, Flow, Friend, Guster, Heart, Heartbreak, Howl</td><td style="text-align: center;">1</td></tr>
            <tr><td>1 Brick + 2–4 Emeralds</td><td>Miner, Mourner, Plenty, Prize, Scrape, Sheaf, Shelter, Skull, Snort</td><td style="text-align: center;">1</td></tr>
          </tbody>
        </table>

        <!-- EPIC TRADES TABLE -->
        <h4 style="color: #F97316; margin-top: 20px; font-size: 0.95rem;">🟠 Epic Trades — Goblin-Tuned Chainmail & Potions</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>Reward Item</th><th style="width: 130px; text-align: center;">Max Trades</th><th>Special Attributes</th></tr></thead>
          <tbody>
            <tr><td>1–3 Iron Ingots + 6–14 Emeralds</td><td>Goblin-Tuned Chainmail Helmet</td><td style="text-align: center;">1</td><td>Epic rarity, increased durability, custom Goblin modifiers</td></tr>
            <tr><td>1–3 Iron Ingots + 6–14 Emeralds</td><td>Goblin-Tuned Chainmail Chestplate</td><td style="text-align: center;">1</td><td>Epic rarity, increased durability, custom Goblin modifiers</td></tr>
            <tr><td>1–3 Iron Ingots + 6–14 Emeralds</td><td>Goblin-Tuned Chainmail Leggings</td><td style="text-align: center;">1</td><td>Epic rarity, increased durability, custom Goblin modifiers</td></tr>
            <tr><td>1–3 Iron Ingots + 6–14 Emeralds</td><td>Goblin-Tuned Chainmail Boots</td><td style="text-align: center;">1</td><td>Epic rarity, increased durability, custom Goblin modifiers</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Night Vision / Invisibility</td><td style="text-align: center;">4</td><td>Alchemy potion</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Leaping / Strong Leaping</td><td style="text-align: center;">4</td><td>Alchemy potion</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Fire Resistance / Swiftness</td><td style="text-align: center;">4</td><td>Alchemy potion</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Water Breathing / Healing</td><td style="text-align: center;">4</td><td>Alchemy potion</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Regeneration / Strength / Slow Falling</td><td style="text-align: center;">4</td><td>Alchemy potion</td></tr>
          </tbody>
        </table>

        <!-- LEGENDARY TRADES TABLE -->
        <h4 style="color: #EF4444; margin-top: 20px; font-size: 0.95rem;">🔴 Legendary Trades — Goblin-Tuned Diamond Tools & Elytra</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>Reward Item</th><th style="width: 130px; text-align: center;">Max Trades</th><th>Item Attributes</th></tr></thead>
          <tbody>
            <tr><td>1 Nether Star + 1 Dragon Head</td><td>Goblin-Tuned Diamond Pickaxe</td><td style="text-align: center;">1</td><td>Enhanced durability, custom mining efficiency</td></tr>
            <tr><td>1 Nether Star + 1 Dragon Head</td><td>Goblin-Tuned Diamond Shovel</td><td style="text-align: center;">1</td><td>Enhanced durability, custom digging efficiency</td></tr>
            <tr><td>1 Nether Star + 1 Dragon Head</td><td>Goblin-Tuned Diamond Axe</td><td style="text-align: center;">1</td><td>Enhanced durability, custom chopping efficiency</td></tr>
            <tr><td>1 Nether Star + 1 Dragon Head</td><td>Goblin-Tuned Diamond Hoe</td><td style="text-align: center;">1</td><td>Enhanced durability, custom farming efficiency</td></tr>
            <tr><td>24–36 Emeralds + 1 Elytra</td><td>Goblin-Tuned Elytra Upgrade</td><td style="text-align: center;">1</td><td>Upgraded flight durability & momentum modifiers</td></tr>
          </tbody>
        </table>
      </div>

      <!-- 🔥 VEIN GOBLIN TRADER -->
      <div class="guide-detail-card" style="border-top: 3px solid #EF4444;">
        <h3 style="color: #EF4444;"><span class="trader-badge trader-badge--nether">🔥 Vein Goblin Trader (Nether) Trades</span></h3>
        <p style="margin-bottom: 14px;">Encountered in the Nether. Sells Nether materials, Totems of Undying, Wither Skulls, and Goblin-Tuned Netherite Armor.</p>

        <h4 style="color: #10B981; margin-top: 16px; font-size: 0.95rem;">🟩 Common Trades</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>You Receive</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>8 Carrots</td><td>1 Emerald</td><td style="text-align: center;">16</td></tr>
            <tr><td>1 Glowstone Block</td><td>4 Glowstone Dust</td><td style="text-align: center;">32</td></tr>
            <tr><td>48–64 Netherrack</td><td>1 Emerald</td><td style="text-align: center;">64</td></tr>
            <tr><td>1 Emerald</td><td>2 Nether Wart</td><td style="text-align: center;">—</td></tr>
          </tbody>
        </table>

        <h4 style="color: #3B82F6; margin-top: 20px; font-size: 0.95rem;">🟦 Uncommon Trades</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>You Receive</th><th style="width: 130px; text-align: center;">Max Trades</th><th>Special Note</th></tr></thead>
          <tbody>
            <tr><td>2 Netherite Ingots</td><td><strong>1 Totem of Undying</strong></td><td style="text-align: center;">—</td><td>Extremely valuable endgame trade!</td></tr>
            <tr><td>4 Ancient Debris</td><td>5 Netherite Scrap</td><td style="text-align: center;">20</td><td>Bonus scrap conversion</td></tr>
            <tr><td>1 Nether Wart + 1 Nether Brick</td><td>1 Red Nether Bricks</td><td style="text-align: center;">128</td><td>Decorative Nether block</td></tr>
            <tr><td>1 Golden Carrot</td><td>2 Emeralds</td><td style="text-align: center;">8</td><td>Currency conversion</td></tr>
            <tr><td>1 Nether Quartz Ore</td><td>1 Experience Bottle</td><td style="text-align: center;">32</td><td>XP bottle trade</td></tr>
          </tbody>
        </table>

        <h4 style="color: #A855F7; margin-top: 20px; font-size: 0.95rem;">🟪 Rare Trades</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>You Receive</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>8–24 Golden Carrots</td><td>1 Wither Skeleton Skull</td><td style="text-align: center;">—</td></tr>
            <tr><td>3–9 Diamonds</td><td>1 Netherite Upgrade Smithing Template</td><td style="text-align: center;">1</td></tr>
            <tr><td>24–32 Emeralds</td><td>1 Rib Armor Trim</td><td style="text-align: center;">1</td></tr>
            <tr><td>24–32 Emeralds</td><td>1 Pigstep Music Disc</td><td style="text-align: center;">1</td></tr>
          </tbody>
        </table>

        <h4 style="color: #F97316; margin-top: 20px; font-size: 0.95rem;">🟠 Epic Trades — Nether Potions</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>Reward Potion</th><th style="width: 130px; text-align: center;">Max Trades</th></tr></thead>
          <tbody>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Slowness / Strong Slowness</td><td style="text-align: center;">4</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Harming / Strong Harming</td><td style="text-align: center;">4</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Poison / Strong / Long Poison</td><td style="text-align: center;">4</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Weakness / Wind Charged</td><td style="text-align: center;">4</td></tr>
            <tr><td>2 Emeralds + 1 Glass Bottle</td><td>Potion of Weaving / Oozing / Infested</td><td style="text-align: center;">4</td></tr>
          </tbody>
        </table>

        <h4 style="color: #EF4444; margin-top: 20px; font-size: 0.95rem;">🔴 Legendary Trades — Goblin-Tuned Netherite Armor</h4>
        <table class="guide-table">
          <thead><tr><th>You Give</th><th>Reward Armor Piece</th><th style="width: 130px; text-align: center;">Max Trades</th><th>Custom Attributes & Bonuses</th></tr></thead>
          <tbody>
            <tr><td>2 Nether Stars + 1 Dragon Head</td><td>Goblin-Tuned Netherite Helmet</td><td style="text-align: center;">1</td><td>+Armor, +Armor Toughness, Knockback Resistance</td></tr>
            <tr><td>2 Nether Stars + 1 Dragon Head</td><td>Goblin-Tuned Netherite Chestplate</td><td style="text-align: center;">1</td><td>+Armor, +Armor Toughness, Knockback Resistance</td></tr>
            <tr><td>2 Nether Stars + 1 Dragon Head</td><td>Goblin-Tuned Netherite Leggings</td><td style="text-align: center;">1</td><td>+Armor, +Armor Toughness, Movement Speed Bonus</td></tr>
            <tr><td>2 Nether Stars + 1 Dragon Head</td><td>Goblin-Tuned Netherite Boots</td><td style="text-align: center;">1</td><td>+Step-Height Increase, Fall Damage Reduction</td></tr>
          </tbody>
        </table>
      </div>

      <!-- ⭐ QUICK COMPARISON REFERENCE TABLE -->
      <div class="guide-detail-card">
        <h3>⭐ Quick Reference Comparison Table</h3>
        <table class="guide-table">
          <thead>
            <tr>
              <th>Feature / Trade Type</th>
              <th style="text-align: center; color: #10B981;">🟢 Overworld Goblin</th>
              <th style="text-align: center; color: #EF4444;">🔥 Vein Goblin (Nether)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Dimension Spawn Location</td><td style="text-align: center;">Overworld Caves</td><td style="text-align: center;">The Nether</td></tr>
            <tr><td>Basic Resource Trades</td><td style="text-align: center;">✅ Yes</td><td style="text-align: center;">✅ Yes</td></tr>
            <tr><td>Music Discs Offered</td><td style="text-align: center;">✅ 16 Vanilla & Mod Discs</td><td style="text-align: center;">Pigstep Music Disc</td></tr>
            <tr><td>Armor Trims Offered</td><td style="text-align: center;">✅ 9 Trim Templates</td><td style="text-align: center;">Rib Armor Trim</td></tr>
            <tr><td>Alchemy Potions</td><td style="text-align: center;">✅ Overworld Potions</td><td style="text-align: center;">✅ Nether/Combat Potions</td></tr>
            <tr><td>Goblin-Tuned Equipment</td><td style="text-align: center;">✅ Chainmail & Diamond</td><td style="text-align: center;">✅ Netherite Armor</td></tr>
            <tr><td>Elytra Upgrade Trade</td><td style="text-align: center;">✅ Yes</td><td style="text-align: center;">❌ No</td></tr>
            <tr><td>Totem of Undying Trade</td><td style="text-align: center;">❌ No</td><td style="text-align: center;">✅ Yes (2 Netherite Ingots)</td></tr>
            <tr><td>Netherite Materials & Scrap</td><td style="text-align: center;">❌ No</td><td style="text-align: center;">✅ Yes</td></tr>
            <tr><td>Fights Back When Hit</td><td style="text-align: center;">⚠️ Yes</td><td style="text-align: center;">⚠️ Yes</td></tr>
          </tbody>
        </table>
      </div>

      <!-- BEHAVIOR & TIPS -->
      <div class="guide-detail-card">
        <h3>🧌 Goblin Behavior & Name Tag Preservation</h3>
        <p style="margin-bottom: 12px; line-height: 1.6;">
          Goblin Traders wander caves, look at prospective customers, sit down, panic from fire, and avoid water.
          <strong style="color: #EF4444;">Caution:</strong> Goblins will fight back aggressively if attacked!
        </p>
        <div style="background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); border-radius: 6px; padding: 14px; display: flex; align-items: flex-start; gap: 12px;">
          <span style="font-size: 1.3rem;">💡</span>
          <div style="font-size: 0.86rem; color: var(--accent-gold); line-height: 1.6;">
            <strong>Pro Survival Tip:</strong> Always inspect the entire trade menu before leaving a Goblin Trader.
            Apply a <strong>Name Tag</strong> to any trader offering rare items (Goblin-Tuned armor, Totems, or Smithing Templates) to prevent them from despawning naturally!
          </div>
        </div>
      </div>
    </div>
  `;
}

function openFaqModal(faq) {
  if (!faq) return;
  const contentHTML = `
    <div class="modal__header">
      <div class="modal__icon-frame">${faq.emoji || '❓'}</div>
      <div>
        <h2 class="modal__title">${faq.name}</h2>
        <div style="font-size: 0.85rem; color: var(--accent-purple); margin-top: 4px; font-weight: 600;">
          Category: ${faq.category || 'FAQ'}
        </div>
      </div>
    </div>
    <div class="modal__body">
      <div style="background: rgba(147, 83, 211, 0.12); border: 1px solid rgba(147, 83, 211, 0.35); border-radius: 6px; padding: 12px 14px; margin-bottom: 16px;">
        <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: var(--accent-purple); letter-spacing: 0.05em; display: block; margin-bottom: 4px;">❓ Question Overview</span>
        <p style="font-size: 0.85rem; color: var(--text-main); margin: 0; line-height: 1.5;">
          ${faq.description}
        </p>
      </div>

      <div style="margin-top: 16px;">
        <div class="modal__stat-label">📥 Answer & Steps</div>
        <p style="font-size: 0.9rem; color: var(--text-muted); background: var(--bg-input); padding: 14px; border-radius: 6px; border: 1px solid var(--border-dim); line-height: 1.6;">
          ${faq.answer || 'To install or update Arcane Universe 4.0, download the official modpack .zip file. Open your launcher (Prism Launcher, Modrinth App, or CurseForge), click "Import Instance", select the file, and launch using Java 21.'}
        </p>
      </div>

      <div style="background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.25); border-radius: 6px; padding: 12px; margin-top: 16px; display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 1.2rem;">💡</span>
        <div style="font-size: 0.82rem; color: var(--accent-cyan); line-height: 1.4;">
          <strong>FAQ Notice:</strong> Dedicated answer page for <strong>${faq.name}</strong>.
        </div>
      </div>
    </div>
  `;
  openModal(contentHTML);
}

function renderGuidesGrid() {
  const container = $('#guides-page-grid');
  if (!container) return;

  if (!guidesList || guidesList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No guides written yet</p>
        <p style="font-size: 0.85rem;">Populate data/guides.json to list walkthroughs.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = guidesList.map(guide => `
    <div class="mod-card" style="cursor: pointer;" onclick="location.hash='#guide-${guide.slug}';">
      <div class="mod-card__header">
        <div class="mod-card__icon">${guide.emoji || '📖'}</div>
        <h3 class="mod-card__title">${guide.name}</h3>
      </div>
      <p class="mod-card__desc">${guide.description || 'Server guide and walkthrough.'}</p>
      <div class="mod-card__footer">
        <span style="color: var(--accent-gold); font-weight: 600;">${guide.mod || 'Arcane Universe 4.0'}</span>
        <span class="btn-browse-mod">Read Guide →</span>
      </div>
    </div>
  `).join('');
}

function renderFaqsGrid() {
  const container = $('#faqs-page-grid');
  if (!container) return;

  if (!faqsList || faqsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No FAQs documented yet</p>
        <p style="font-size: 0.85rem;">Populate data/faqs.json to list FAQs.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = faqsList.map(faq => `
    <div class="mod-card" style="cursor: pointer;" onclick="location.hash='#faq-${faq.slug}';">
      <div class="mod-card__header">
        <div class="mod-card__icon">${faq.emoji || '❓'}</div>
        <h3 class="mod-card__title">${faq.name}</h3>
      </div>
      <p class="mod-card__desc">${faq.description || 'Frequently asked question.'}</p>
      <div class="mod-card__footer">
        <span style="color: var(--accent-purple); font-weight: 600;">${faq.category || 'FAQ'}</span>
        <span class="btn-browse-mod">View Answer →</span>
      </div>
    </div>
  `).join('');
}

function getSpellbookGuideHTML() {
  return `
    <div class="guide-detail-page">
      <a href="#guides" class="back-to-directory-btn">← Back to Guides Directory</a>

      <div class="guide-detail-header" style="border-left: 4px solid var(--accent-purple);">
        <div class="guide-detail-icon">📖</div>
        <div class="guide-detail-title-group">
          <h1>Iron's Spells 'n Spellbooks Master Guide</h1>
          <div style="display: flex; gap: 8px; align-items: center; margin-top: 6px;">
            <span class="guide-detail-badge">Iron's Spells 'n Spellbooks</span>
            <span class="trader-badge trader-badge--overworld">✨ Magic & Spellcraft</span>
          </div>
        </div>
        <a href="https://iron.wiki/" target="_blank" rel="noopener noreferrer" class="btn-wiki" style="margin-left: auto; text-decoration: none; white-space: nowrap;">🌐 Official Wiki (iron.wiki) ➔</a>
      </div>

      <!-- OVERVIEW CARD -->
      <div class="guide-detail-card">
        <h3>✨ Becoming an Archmage in Arcane Universe 4.0</h3>
        <p>
          <strong>Iron's Spells 'n Spellbooks</strong> introduces an expansive spellcasting system featuring <strong>12 elemental schools</strong>, over <strong>80+ unique spells</strong>, customizable spellbooks, scroll crafting, arcane workstations, boss rituals, and enchanted wizard armor.
        </p>
      </div>

      <!-- PROGRESSION PILLARS CARD -->
      <div class="guide-detail-card">
        <h3>🪄 Arcane Progression Steps</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin-top: 12px;">
          <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-dim); border-radius: 6px; padding: 14px;">
            <h4 style="color: var(--accent-gold); font-size: 0.95rem; margin-bottom: 6px;">🌱 1. Early Game — Loot & Inscribe</h4>
            <p style="font-size: 0.86rem; color: var(--text-muted); line-height: 1.6; margin: 0;">
              Loot Wizard Towers, Catacombs, and Nether Pyramids to find <strong>Spell Scrolls</strong> and <strong>Ruined Spellbooks</strong>. Build an <strong>Inscription Table</strong> to socket scrolls into your Spellbook slots and assign your spell wheel hotkeys.
            </p>
          </div>
          <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-dim); border-radius: 6px; padding: 14px;">
            <h4 style="color: var(--accent-purple); font-size: 0.95rem; margin-bottom: 6px;">⚒️ 2. Mid Game — Scroll Forge & Anvil</h4>
            <p style="font-size: 0.86rem; color: var(--text-muted); line-height: 1.6; margin: 0;">
              Craft a <strong>Scroll Forge</strong> and <strong>Magic Inks</strong> (Common → Legendary) to manufacture specific tier scrolls. Use the <strong>Arcane Anvil</strong> to combine duplicate scrolls, upgrade spell levels (up to Tier 10), and socket focus gems.
            </p>
          </div>
          <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-dim); border-radius: 6px; padding: 14px;">
            <h4 style="color: #EF4444; font-size: 0.95rem; margin-bottom: 6px;">👑 3. Endgame — Boss Rituals & Relics</h4>
            <p style="font-size: 0.86rem; color: var(--text-muted); line-height: 1.6; margin: 0;">
              Construct the <strong>Altar of Calling</strong> to challenge elemental bosses like the <strong>Dead King</strong>. Craft Netherite and Dragonskin Spellbooks, equip Netherite Mage Armor, and maximize multi-school Spell Power.
            </p>
          </div>
        </div>
      </div>

      <!-- WORKSTATIONS TABLE -->
      <div class="guide-detail-card">
        <h3>🛠️ Arcane Workstations</h3>
        <table class="guide-table">
          <thead>
            <tr>
              <th style="width: 180px;">Workstation</th>
              <th>Recipe / Requirements</th>
              <th>Primary Function & Usage</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Inscription Table</strong></td>
              <td>Crafting Table + Wood Slabs + Feathers + Ink</td>
              <td>Equip/Remove spell scrolls into spellbook slots. Customize hotbar order without destroying scrolls.</td>
            </tr>
            <tr>
              <td><strong>Scroll Forge</strong></td>
              <td>Smooth Stone + Arcane Essence + Paper + Focus Item</td>
              <td>Craft specific spell scrolls using Magic Ink (Common to Legendary) and specialized elemental focus items.</td>
            </tr>
            <tr>
              <td><strong>Arcane Anvil</strong></td>
              <td>Amethyst Blocks + Crying Obsidian + Arcane Essence</td>
              <td>Upgrade spell scroll levels by combining duplicate scrolls. Upgrade spellbooks and apply ancient spell runes.</td>
            </tr>
            <tr>
              <td><strong>Altar of Calling</strong></td>
              <td>Sculk / Nether Bricks + Gold Blocks + Catalyst</td>
              <td>Perform boss rituals to summon high-tier elemental bosses (Dead King, Archevoker, Pyromancer) for exclusive loot.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- MAGIC SCHOOLS OVERVIEW TABLE -->
      <div class="guide-detail-card">
        <h3>✨ 12 Elemental Schools of Magic</h3>
        <p style="margin-bottom: 12px;">Each school specializes in distinct combat playstyles, status ailments, and utility buffs:</p>
        <table class="guide-table">
          <thead>
            <tr>
              <th style="width: 140px;">School</th>
              <th>Primary Attribute & Focus</th>
              <th>Key Spells & Effects</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>🔥 <strong>Fire</strong></td><td>Direct Burst Damage & Burn DoT</td><td>Fireball, Wall of Fire, Heat Surge, Dragon's Breath</td></tr>
            <tr><td>❄️ <strong>Ice</strong></td><td>Crowd Control, Slows & Frost Armor</td><td>Ice Spike, Frost Step, Glacier, Icicle Volley</td></tr>
            <tr><td>⚡ <strong>Lightning</strong></td><td>Chain Damage, Teleport & Stuns</td><td>Chain Lightning, Lightning Lance, Charge, Ascension</td></tr>
            <tr><td>✨ <strong>Holy</strong></td><td>Healing, Buffs & Undead Banishing</td><td>Heal, Fortify, Hallow, Blessing of Life, Sunbeam</td></tr>
            <tr><td>🎭 <strong>Evocation</strong></td><td>Summons, Utility & Fang Traps</td><td>Summon Vex, Evoker Fangs, Spectral Hammer, Disarm</td></tr>
            <tr><td>👁️ <strong>Eldritch</strong></td><td>Abyssal Damage & Void Manipulations</td><td>Abyssal Strike, Eldritch Blast, Telekinesis, Void Tentacles</td></tr>
            <tr><td>🩸 <strong>Blood</strong></td><td>Lifesteal, Sacrificial Buffs & Wither</td><td>Blood Slash, Heartstop, Blood Siphon, Raise Dead</td></tr>
            <tr><td>🔮 <strong>Ender</strong></td><td>Dimensional Mobility & Rifts</td><td>Teleport, Black Hole, Ender Wave, Magic Missile</td></tr>
            <tr><td>🌿 <strong>Nature</strong></td><td>Poison, Vine Traps & Regen</td><td>Poison Breath, Vine Trap, Oakskin, Acid Orb</td></tr>
            <tr><td>⚙️ <strong>Technomancy</strong></td><td>Constructs, Energy Shields & Turrets</td><td>Magic Arrow, Energy Shield, Overclock, Auto-Turret</td></tr>
            <tr><td>🪨 <strong>Geomancy</strong></td><td>Earth Defense, Boulder Throws & Walls</td><td>Stomp, Earth Wall, Seismic Wave, Boulder Toss</td></tr>
            <tr><td>🌪️ <strong>Wind</strong></td><td>Knockback, Gust Movement & Levitation</td><td>Wind Slash, Gale Force, Cyclone, Ascend Gust</td></tr>
          </tbody>
        </table>
      </div>

      <!-- SPELLBOOK TIERS TABLE -->
      <div class="guide-detail-card">
        <h3>📖 Spellbook Quality & Tier Classification</h3>
        <p style="margin-bottom: 12px;">Higher tier spellbooks provide more spell slots, higher max mana pools, and boosted Spell Power multipliers:</p>
        <table class="guide-table">
          <thead>
            <tr>
              <th style="width: 150px;">Spellbook Tier</th>
              <th style="width: 110px; text-align: center;">Spell Slots</th>
              <th style="width: 140px; text-align: center;">Max Mana Boost</th>
              <th>Special Equipping Bonuses</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>Novice / Copper</strong></td><td style="text-align: center;">3–4 Slots</td><td style="text-align: center;">+100 Max Mana</td><td>Starter spellbook for entry-level scroll casting.</td></tr>
            <tr><td><strong>Apprentice / Iron</strong></td><td style="text-align: center;">5–6 Slots</td><td style="text-align: center;">+150 Max Mana</td><td>+5% Overall Spell Power bonus.</td></tr>
            <tr><td><strong>Advanced / Gold</strong></td><td style="text-align: center;">7–8 Slots</td><td style="text-align: center;">+200 Max Mana</td><td>+10% Cooldown Reduction.</td></tr>
            <tr><td><strong>Master / Diamond</strong></td><td style="text-align: center;">9–10 Slots</td><td style="text-align: center;">+300 Max Mana</td><td>+10% Elemental Power for assigned school.</td></tr>
            <tr><td><strong>Netherite / Dragonskin</strong></td><td style="text-align: center;">12–15 Slots</td><td style="text-align: center;">+400 Max Mana</td><td>+15% All Spell Power & +20% Cooldown Reduction.</td></tr>
            <tr><td><strong>Unique / Artifact Books</strong></td><td style="text-align: center;">10–15 Slots</td><td style="text-align: center;">+250 to +500 Mana</td><td>Unique passive abilities (e.g. Book of Tempests, Volume of the Deep).</td></tr>
          </tbody>
        </table>
      </div>

      <!-- SCROLL CRAFTING & INKS TABLE -->
      <div class="guide-detail-card">
        <h3>📜 Magic Inks & Scroll Tier Ratings</h3>
        <p style="margin-bottom: 12px;">Use the Scroll Forge to craft scrolls using paper, focus items, and Ink reagents corresponding to the scroll tier:</p>
        <table class="guide-table">
          <thead>
            <tr>
              <th style="width: 150px;">Magic Ink Quality</th>
              <th style="width: 130px; text-align: center;">Scroll Tier Range</th>
              <th>Required Focus Crafting Reagents</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><span class="tier-pill tier-pill--common">🟩 Common Ink</span></td><td style="text-align: center;">Tier 1 – Tier 2</td><td>Copper Ingot, Arcane Essence, Paper</td></tr>
            <tr><td><span class="tier-pill tier-pill--uncommon">🟦 Uncommon Ink</span></td><td style="text-align: center;">Tier 3 – Tier 4</td><td>Iron Ingot, Blaze Powder, Lapis Lazuli</td></tr>
            <tr><td><span class="tier-pill tier-pill--rare">🟪 Rare Ink</span></td><td style="text-align: center;">Tier 5 – Tier 6</td><td>Gold Ingot, Amethyst Shard, Ender Pearl</td></tr>
            <tr><td><span class="tier-pill tier-pill--epic">🟠 Epic Ink</span></td><td style="text-align: center;">Tier 7 – Tier 8</td><td>Diamond, Nether Quartz, Ghast Tear</td></tr>
            <tr><td><span class="tier-pill tier-pill--legendary">🔴 Legendary Ink</span></td><td style="text-align: center;">Tier 9 – Tier 10</td><td>Netherite Scrap, Nether Star, Dragon Breath</td></tr>
          </tbody>
        </table>
      </div>

      <!-- SPELL CASTING HOTKEYS & TIPS -->
      <div class="guide-detail-card">
        <h3>💡 Spellcasting Controls & Combat Tips</h3>
        <div style="background: rgba(147, 83, 211, 0.08); border: 1px solid rgba(147, 83, 211, 0.3); border-radius: 6px; padding: 14px; margin-bottom: 14px;">
          <h4 style="color: var(--accent-purple); font-size: 0.95rem; margin-bottom: 8px;">🎮 Default Control Keybinds</h4>
          <ul style="color: var(--text-main); font-size: 0.88rem; line-height: 1.7; margin: 0; padding-left: 20px;">
            <li><strong>Open Spell Selection Wheel:</strong> Press <code>R</code> (hold to select spell with mouse cursor).</li>
            <li><strong>Cast Selected Spell:</strong> Press V.</li>
          </ul>
        </div>

        <div style="background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); border-radius: 6px; padding: 14px; display: flex; align-items: flex-start; gap: 12px;">
          <span style="font-size: 1.3rem;">💡</span>
          <div style="font-size: 0.86rem; color: var(--accent-gold); line-height: 1.6;">
            <strong>Archmage Tip:</strong> Wear full Wizard Armor matching your primary magic school (e.g. Pyromancer Armor for Fire) to gain up to <strong>+50% School Spell Power</strong> and massive mana regeneration bonuses!
          </div>
        </div>
      </div>

      <!-- OFFICIAL WIKI EXTERNAL LINK CARD -->
      <div class="guide-detail-card" style="border-left: 4px solid var(--accent-blue); background: linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(21, 27, 39, 0.95));">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px;">
          <div>
            <h3 style="color: var(--accent-blue); margin-bottom: 4px;">🌐 Official Iron's Spells 'n Spellbooks Wiki</h3>
            <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0;">
              Looking for full spell stats, complete armor attributes, developer documentation, or patch changelogs? Visit the official website.
            </p>
          </div>
          <a href="https://iron.wiki/" target="_blank" rel="noopener noreferrer" class="btn-wiki" style="font-size: 0.9rem; padding: 10px 18px; text-decoration: none; white-space: nowrap;">
            Visit iron.wiki Full Guide ➔
          </a>
        </div>
      </div>
    </div>
  `;
}
