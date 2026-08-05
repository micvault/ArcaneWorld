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

    const magicData = await fetchJSON('data/magic-schools.json') || await fetchJSON('./data/magic-schools.json') || [];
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
  } catch (err) {
    console.error("Failed to load databases:", err);
  } finally {
    updateUIElements();
    handleRouting();
  }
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

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.add('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.remove('active');
    if (navFaqs) navFaqs.classList.remove('active');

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

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.add('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.remove('active');
    if (navFaqs) navFaqs.classList.remove('active');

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

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.add('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.remove('active');
    if (navFaqs) navFaqs.classList.remove('active');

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

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.add('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.remove('active');
    if (navFaqs) navFaqs.classList.remove('active');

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

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.add('active');
    if (navGuides) navGuides.classList.remove('active');
    if (navFaqs) navFaqs.classList.remove('active');

    renderItemsGrid();
  } else if (hash.startsWith('#guides')) {
    if (viewHome) viewHome.style.display = 'none';
    if (viewMobs) viewMobs.style.display = 'none';
    if (viewIncluded) viewIncluded.style.display = 'none';
    if (viewMagic) viewMagic.style.display = 'none';
    if (viewDimensions) viewDimensions.style.display = 'none';
    if (viewItems) viewItems.style.display = 'none';
    if (viewGuides) viewGuides.style.display = 'block';
    if (viewFaqs) viewFaqs.style.display = 'none';

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.add('active');
    if (navFaqs) navFaqs.classList.remove('active');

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

    if (navHome) navHome.classList.remove('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.remove('active');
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

    if (navHome) navHome.classList.add('active');
    if (navMobs) navMobs.classList.remove('active');
    if (navIncluded) navIncluded.classList.remove('active');
    if (navMagic) navMagic.classList.remove('active');
    if (navDimensions) navDimensions.classList.remove('active');
    if (navItems) navItems.classList.remove('active');
    if (navGuides) navGuides.classList.remove('active');
    if (navFaqs) navFaqs.classList.remove('active');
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
  if ($('#hero-mod-count')) $('#hero-mod-count').textContent = modsList.length || '20';
  if ($('#hero-mob-count')) $('#hero-mob-count').textContent = mobsDatabase.length || '155';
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
    const typeClass = `tag--${mob.type || 'passive'}`;
    const imgHTML = mob.image ? `<img src="${mob.image}" alt="${mob.name}" class="mob-card__img" loading="lazy" />` : `<span style="font-size:2.5rem;">🐾</span>`;

    return `
      <div class="mob-card" onclick="showMobDetail('${mob.id}')">
        <div class="mob-card__header">
          <span class="mob-card__mod-tag">${mob.modName}</span>
          <span class="mob-card__type-badge ${typeClass}">${mob.type}</span>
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

function renderMagicSchoolsGrid() {
  const container = $('#magic-schools-grid');
  if (!container) return;

  if (!magicSchoolsList || magicSchoolsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--bg-panel); border-radius: 8px; border: 1px dashed var(--border-dim);">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">No magic schools documented yet</p>
        <p style="font-size: 0.85rem;">Populate data/magic-schools.json to list spell schools.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = magicSchoolsList.map(school => `
    <div class="mod-card">
      <div class="mod-card__header">
        <div class="mod-card__icon">${school.emoji || '✨'}</div>
        <h3 class="mod-card__title">${school.name}</h3>
      </div>
      <p class="mod-card__desc">${school.description || 'School of magical arts.'}</p>
      <div class="mod-card__footer">
        <span style="color: var(--accent-purple); font-weight: 600;">${school.element || 'Arcane'} Magic</span>
        <span style="color: var(--text-dim); font-size: 0.78rem;">${school.spellsCount || 0} Spells</span>
      </div>
    </div>
  `).join('');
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
    <div class="mod-card">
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
    <div class="mod-card">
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
