/**
 * Arcane World Wiki — Core JavaScript (Unified SPA Database)
 * Handles: data loading, hash-based routing, aggregations, filtering, global search, modals
 */

// =============================================
// UTILS
// =============================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

async function fetchJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load: ${path}`);
  return res.json();
}

function typeClass(type) {
  const map = {
    boss: 'boss',
    hostile: 'hostile',
    neutral: 'neutral',
    passive: 'passive',
    tameable: 'tameable',
    breedable: 'breedable'
  };
  return map[type] || 'default';
}

function buildTag(label, cls) {
  return `<span class="tag tag--${cls || 'default'}">${label}</span>`;
}

function formatBiomes(arr) {
  if (!arr || arr.length === 0) return '—';
  return arr.join(', ');
}

// =============================================
// NAVBAR ACTIVE LINK
// =============================================
function setActiveNav(hash) {
  $$('.navbar__link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (hash === '#search') {
      link.classList.toggle('active', href === '#search');
    } else {
      link.classList.toggle('active', href === '#' || href === '');
    }
  });
}

// =============================================
// MODAL
// =============================================
let currentModal = null;

function openModal(contentHTML) {
  const overlay = $('#modal-overlay');
  if (!overlay) return;
  $('#modal-content').innerHTML = contentHTML;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  currentModal = overlay;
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
  
  // Custom redirects for disambiguation pages
  const overrides = {
    'blobfish': 'Blobfish_(mob)',
    'cosmic-cod': 'Cosmic_Cod_(mob)',
    'flying-fish': 'Flying_Fish_(mob)',
    'barakoa': 'Barakoas',
    'frostmaw': 'Frostmaws',
    'umvuthi-the-sunbird': 'Umvuthi,_the_Sunbird',
    'tongbi-the-sculptor': 'Tongbi,_the_Sculptor',
    'elokosa': 'Upcoming_features',
    // Friends & Foes
    'copper_golem': 'Copper-Golem',
    'tuff_golem': 'Tuff-Golem',
    'zombie_horse': 'Home',
    'mauler': 'Mauler-(The-Great-Hunger)',
    'beekeeper': 'Beekeeper',
    'crab': 'Home',
    'glare': 'Glare',
    'moobloom': 'Moobloom',
    'rascal': 'Rascal',
    'iceologer': 'Iceologer',
    'illusioner': 'Illusioner',
    'wildfire': 'Wildfire'
  };
  
  let pageName = overrides[mob.id] || mob.name.replace(/\s+/g, '_');
  return base + encodeURIComponent(pageName);
}

// =============================================
// MOB DETAIL HTML
// =============================================
function buildMobDetail(mob) {
  const typeTag = buildTag(mob.type.toUpperCase(), typeClass(mob.type));
  const modIconHTML = (mob.modIcon && mob.modIcon.startsWith('http'))
    ? `<img src="${mob.modIcon}" alt="${mob.modName}" style="width:12px;height:12px;object-fit:contain;margin-right:6px;border-radius:2px;display:inline-block;vertical-align:middle;" />`
    : `${mob.modEmoji || '🔮'} `;
  const modTag = buildTag(`${modIconHTML}${mob.modName}`, 'mod');
  const extraTags = (mob.tags || []).filter(t => t.toLowerCase() !== mob.type.toLowerCase()).map(t => buildTag(t, typeClass(t))).join('');
  
  const wikiUrl = getWikiUrl(mob);
  const wikiButtonHTML = wikiUrl ? `
    <a href="${wikiUrl}" target="_blank" rel="noopener noreferrer" class="btn-wiki">
      View Official Wiki Page ↗
    </a>
  ` : '';

  const dropsRows = (mob.drops || []).map(d => `
    <tr>
      <td>
        <div class="drop-item">
          <div class="drop-item__icon">📦</div>
          <span>${d.item}</span>
        </div>
      </td>
      <td class="drop-chance">${d.chance}</td>
      <td class="drop-amount">${d.amount}</td>
    </tr>
  `).join('');

  const imageHTML = mob.image ? `
    <div class="modal__image-wrapper">
      <img src="${mob.image}" alt="${mob.name}" class="modal__image" />
    </div>
  ` : '';

  return `
    <button class="modal__close" onclick="closeModal()" aria-label="Close">✕</button>
    ${imageHTML}
    <div class="modal__content-body" style="padding-top: ${mob.image ? 'var(--sp-md)' : '0'};">
      <div class="modal__eyebrow" style="gap: 8px;">
        ${modTag}
        ${typeTag}
        ${extraTags}
      </div>
      <h2 class="modal__title">${mob.name}</h2>
      <p class="modal__desc">${mob.behavior}</p>

      <p class="modal__section-title">Stats</p>
      <div class="modal__grid">
        <div class="modal__stat">
          <div class="modal__stat-label">❤️ Health Points</div>
          <div class="modal__stat-value modal__stat-value--hp">${mob.health} HP</div>
        </div>
        <div class="modal__stat">
          <div class="modal__stat-label">🌍 Biomes</div>
          <div class="modal__stat-value">${formatBiomes(mob.biomes)}</div>
        </div>
      </div>

      ${dropsRows ? `
      <p class="modal__section-title">Drops</p>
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
      ` : ''}

      ${mob.notes ? `
      <p class="modal__section-title">Survival Tips</p>
      <div class="modal__notes">${mob.notes}</div>
      ` : ''}
      
      ${wikiButtonHTML}
    </div>
  `;
}

// =============================================
// DATABASE AGGREGATOR
// =============================================
let modsList = null;       // Mods index cache
let mobsDatabase = [];     // Unified list of all mobs from all mods
let dataLoaded = false;    // Loading lock
let preselectedMod = 'all';// Global filter carry-over for mod page redirection

async function loadAllDatabase() {
  if (dataLoaded) return;
  try {
    modsList = await fetchJSON('./data/mods.json');
    mobsDatabase = [];

    // Aggregating all mobs dynamically
    for (const mod of modsList) {
      try {
        const data = await fetchJSON(`./data/mobs/${mod.slug}.json`);
        const mobs = data.mobs || [];
        mobs.forEach(mob => {
          // Attach mod metadata directly onto mob object for unified rendering
          mob.modId = mod.id;
          mob.modSlug = mod.slug;
          mob.modName = mod.name;
          mob.modIcon = mod.icon;
          mob.modEmoji = mod.emoji;
          mobsDatabase.push(mob);
        });
      } catch (e) {
        console.warn(`Could not load data for mod "${mod.name}":`, e);
      }
    }
    dataLoaded = true;
  } catch (e) {
    console.error("Failed to load databases:", e);
  }
}

// =============================================
// INDEX PAGE — Dashboard Category Counts & Badges
// =============================================
async function initIndexPage() {
  await loadAllDatabase();

  const modCountEl = $('#hero-mod-count');
  const mobCountEl = $('#hero-mob-count');
  if (modCountEl) modCountEl.textContent = modsList ? modsList.length : 0;
  if (mobCountEl) mobCountEl.textContent = mobsDatabase.length;

  // Badges
  const mobsBadge = $('#count-mobs-badge');
  if (mobsBadge) mobsBadge.textContent = `${mobsDatabase.length} entries`;

  // Populate Content Mods List directly on homepage
  const modsListContainer = $('#mods-homepage-list');
  if (modsListContainer && modsList) {
    modsListContainer.innerHTML = '';
    
    // Sort: Documented first, then alphabetically by name
    const sortedMods = [...modsList].sort((a, b) => {
      if (a.documented && !b.documented) return -1;
      if (!a.documented && b.documented) return 1;
      return a.name.localeCompare(b.name);
    });

    sortedMods.forEach((mod, idx) => {
      const card = document.createElement('div');
      card.className = 'mod-card-horizontal';
      card.style.animationDelay = `${idx * 0.05}s`;
      
      const categoriesHTML = (mod.categories || []).map(cat => 
        `<span class="tag tag--default">${cat}</span>`
      ).join('');

      const iconHTML = (mod.icon && mod.icon.startsWith('http'))
        ? `<img src="${mod.icon}" alt="${mod.name}" style="width:100%;height:100%;object-fit:contain;" />`
        : `<span>${mod.icon || '🔮'}</span>`;

      card.innerHTML = `
        <div class="mod-card-horizontal__icon-wrapper">
          ${iconHTML}
        </div>
        <div class="mod-card-horizontal__content">
          <div class="mod-card-horizontal__title-row">
            <h3 class="mod-card-horizontal__title">${mod.name}</h3>
            ${mod.documented 
              ? '<span class="tag tag--passive" style="font-size:0.6rem;padding:2px 8px;border-radius:4px;text-transform:uppercase;">Mobs Documented</span>' 
              : '<span class="tag tag--default" style="font-size:0.6rem;padding:2px 8px;border-radius:4px;text-transform:uppercase;background:rgba(255,255,255,0.06);color:var(--text-muted);border:1px solid rgba(255,255,255,0.06);">Undocumented</span>'}
          </div>
          <p class="mod-card-horizontal__description">${mod.description}</p>
          <div class="mod-card-horizontal__tags">
            ${categoriesHTML}
          </div>
        </div>
      `;
      modsListContainer.appendChild(card);
    });
  }
}

// =============================================
// MOBS EXPLORER VIEW — Unified DB Explorer
// =============================================
async function initMobsPage() {
  await loadAllDatabase();

  const grid = $('#mob-grid');
  if (!grid) return;

  // Filter state
  let selectedMod = preselectedMod || 'all';
  preselectedMod = 'all'; // Reset after applying
  let selectedType = 'all';
  let searchQuery = '';

  // Populate Mod Filter Select Dropdown
  const select = $('#mob-mod-select');
  if (select) {
    const totalCount = mobsDatabase.length;
    select.innerHTML = `<option value="all">All Mods (${totalCount})</option>`;
    if (modsList) {
      modsList.forEach(mod => {
        const modCount = mobsDatabase.filter(m => m.modId === mod.id).length;
        if (modCount > 0) {
          select.innerHTML += `<option value="${mod.slug}">${mod.emoji || '🔮'} ${mod.name} (${modCount})</option>`;
        }
      });
    }
    select.value = selectedMod; // Reflect preselected mod
  }

  function getFilteredMobs() {
    const filtered = mobsDatabase.filter(mob => {
      const matchMod = selectedMod === 'all' || mob.modSlug === selectedMod;
      const matchType = selectedType === 'all' || 
                        (selectedType === 'tameable' ? (mob.tags || []).includes('tameable') : mob.type === selectedType);
      const matchSearch = !searchQuery ||
        mob.name.toLowerCase().includes(searchQuery) ||
        mob.behavior.toLowerCase().includes(searchQuery) ||
        mob.modName.toLowerCase().includes(searchQuery) ||
        (mob.biomes || []).some(b => b.toLowerCase().includes(searchQuery));
      return matchMod && matchType && matchSearch;
    });
    
    // Sort alphabetically by name
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  function renderMobGrid() {
    grid.innerHTML = '';
    const filtered = getFilteredMobs();

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><span class="empty-state__icon">🔍</span><h3 class="empty-state__title">No mobs found</h3><p class="empty-state__text">Try adjusting your filters.</p></div>`;
      return;
    }

    filtered.forEach((mob, i) => {
      const card = document.createElement('div');
      card.className = `mob-card animate-fadeup`;
      card.style.animationDelay = `${i * 0.03}s`;
      const typeTag = buildTag(mob.type.toUpperCase(), typeClass(mob.type));
      const modIconHTML = (mob.modIcon && mob.modIcon.startsWith('http'))
        ? `<img src="${mob.modIcon}" alt="${mob.modName}" style="width:12px;height:12px;object-fit:contain;margin-right:6px;border-radius:2px;display:inline-block;vertical-align:middle;" />`
        : `${mob.modEmoji || '🔮'} `;
      const modTag = buildTag(`${modIconHTML}${mob.modName}`, 'mod');
      const extraTags = (mob.tags || []).filter(t => t.toLowerCase() !== mob.type.toLowerCase()).map(t => buildTag(t, typeClass(t))).join('');

      const cardImageHTML = mob.image ? `
        <div class="mob-card__image-container">
          <img src="${mob.image}" alt="${mob.name}" class="mob-card__image" />
        </div>
      ` : '';

      card.innerHTML = `
        ${cardImageHTML}
        <div class="mob-card__header">
          <div>
            <div class="mob-card__name">${mob.name}</div>
            <div class="mob-card__biomes">📍 ${formatBiomes(mob.biomes)}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
            ${typeTag}
            <span class="mob-card__hp">❤️ ${mob.health}</span>
          </div>
        </div>
        <div class="mob-card__body">
          <p class="mob-card__behavior">${mob.behavior}</p>
          <div class="mob-card__tags" style="gap: 6px;">
            ${modTag}
            ${extraTags}
          </div>
        </div>
      `;
      card.addEventListener('click', () => openModal(buildMobDetail(mob)));
      grid.appendChild(card);
    });
  }

  // Render initial list
  renderMobGrid();

  // Mod Select Dropdown listener
  if (select) {
    const newSelect = select.cloneNode(true);
    select.parentNode.replaceChild(newSelect, select);
    newSelect.addEventListener('change', (e) => {
      selectedMod = e.target.value;
      renderMobGrid();
    });
  }

  // Reset Type Filter active highlights
  $$('#view-mobs .filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));

  // Type Filter buttons listeners
  const filterButtons = $$('#view-mobs .filter-btn');
  filterButtons.forEach(btn => {
    const clone = btn.cloneNode(true);
    btn.parentNode.replaceChild(clone, btn);
  });

  $$('#view-mobs .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedType = btn.dataset.filter;
      $$('#view-mobs .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMobGrid();
    });
  });

  // Search input
  const searchInput = $('#mob-search');
  if (searchInput) {
    const newSearchInput = searchInput.cloneNode(true);
    searchInput.parentNode.replaceChild(newSearchInput, searchInput);
    newSearchInput.addEventListener('input', () => {
      searchQuery = newSearchInput.value.toLowerCase().trim();
      renderMobGrid();
    });
  }
}

// =============================================
// GLOBAL SEARCH PAGE
// =============================================
async function initSearchPage() {
  await loadAllDatabase();

  const input = $('#global-search-input');
  const resultsContainer = $('#search-results-list');
  if (!input || !resultsContainer) return;

  function renderResults(query) {
    const q = query.toLowerCase().trim();
    if (!q) {
      resultsContainer.innerHTML = `<div class="search-empty"><span class="search-empty-icon">🔎</span><p>Start typing to search mobs, biomes, and tags...</p></div>`;
      return;
    }

    const matched = mobsDatabase.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.modName.toLowerCase().includes(q) ||
      e.type.toLowerCase().includes(q) ||
      e.biomes.some(b => b.toLowerCase().includes(q)) ||
      e.tags.some(t => t.toLowerCase().includes(q))
    );

    if (matched.length === 0) {
      resultsContainer.innerHTML = `<div class="search-empty"><span class="search-empty-icon">😶</span><p>No results for "<strong>${query}</strong>"</p></div>`;
      return;
    }

    resultsContainer.innerHTML = matched.map(e => {
      const iconHTML = (e.modIcon && e.modIcon.startsWith('http'))
        ? `<img src="${e.modIcon}" alt="${e.modName}" style="width:20px;height:20px;object-fit:contain;border-radius:3px;" />`
        : `<span>${e.modEmoji || '🔮'}</span>`;
      return `
        <div class="search-result-item" id="search-result-${e.id}">
          <span class="search-result-item__icon" style="display:flex;align-items:center;justify-content:center;">${iconHTML}</span>
          <div class="search-result-item__body">
            <div class="search-result-item__name">${e.name}</div>
            <div class="search-result-item__meta">
              ${e.modName} · ${buildTag(e.type, typeClass(e.type))} · ${e.biomes.join(', ') || 'Unknown biome'}
            </div>
          </div>
          <span class="search-result-item__arrow">→</span>
        </div>
      `;
    }).join('');

    // Attach click events on search list elements to trigger modal directly
    matched.forEach(e => {
      const item = $(`#search-result-${e.id}`);
      if (item) {
        item.addEventListener('click', () => openModal(buildMobDetail(e)));
      }
    });
  }

  const newInput = input.cloneNode(true);
  input.parentNode.replaceChild(newInput, input);
  newInput.addEventListener('input', () => renderResults(newInput.value));
  renderResults(newInput.value);
  newInput.focus();
}

// =============================================
// KEYBOARD SHORTCUT (⌘/Ctrl+K → search)
// =============================================
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    window.location.hash = '#search';
    $('#global-search-input')?.focus();
  }
});

// =============================================
// SPA ROUTER
// =============================================
function handleRouting() {
  const hash = window.location.hash || '';
  
  window.scrollTo(0, 0);
  closeModal();

  // Hide all view containers
  $$('.view-container').forEach(view => view.style.display = 'none');
  setActiveNav(hash);

  if (hash === '#mobs') {
    const mobsView = $('#view-mobs');
    if (mobsView) {
      mobsView.style.display = 'block';
      initMobsPage();
    }
  } else if (hash === '#items') {
    const itemsView = $('#view-items');
    if (itemsView) itemsView.style.display = 'block';
  } else if (hash === '#dimensions') {
    const dimView = $('#view-dimensions');
    if (dimView) dimView.style.display = 'block';
  } else if (hash === '#search') {
    const searchView = $('#view-search');
    if (searchView) {
      searchView.style.display = 'block';
      initSearchPage();
    }
  } else {
    // Homepage
    const homeView = $('#view-home');
    if (homeView) {
      homeView.style.display = 'block';
      initIndexPage();
    }
  }
}

// Events
window.addEventListener('hashchange', handleRouting);
window.addEventListener('DOMContentLoaded', handleRouting);
