/**
 * Arcane World Wiki — Core JavaScript (Unified SPA & Gaming Wiki Engine)
 * Features: Parallel Promise.all data loading, Terraria-style sidebar navigation, live filtering, and modal popups.
 */

// =============================================
// DOM UTILS
// =============================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

async function fetchJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load: ${path}`);
  return res.json();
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
// DATABASE PARALLEL LOADER
// =============================================
let modsList = [];
let mobsDatabase = [];
let dataLoaded = false;
let currentModFilter = 'all';
let currentTypeFilter = 'all';
let currentSearchQuery = '';

async function loadAllDatabase() {
  if (dataLoaded) return;
  try {
    modsList = await fetchJSON('./data/mods.json');
    mobsDatabase = [];

    // Parallel fetch using Promise.all for instant loading!
    const results = await Promise.all(
      modsList.map(mod => 
        fetchJSON(`./data/mobs/${mod.slug}.json`)
          .then(data => ({ mod, mobs: data.mobs || [] }))
          .catch(err => {
            console.warn(`Could not load mod data for "${mod.name}"`, err);
            return { mod, mobs: [] };
          })
      )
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
    updateUIElements();
    renderMobsGrid();
  } catch (err) {
    console.error("Failed to load databases:", err);
  }
}

// =============================================
// UI RENDERERS & COUNTERS
// =============================================
function updateUIElements() {
  // Update counts
  if ($('#hero-mod-count')) $('#hero-mod-count').textContent = modsList.length;
  if ($('#hero-mob-count')) $('#hero-mob-count').textContent = mobsDatabase.length;
  if ($('#badge-total-mobs')) $('#badge-total-mobs').textContent = mobsDatabase.length;

  // Update tile counters
  const bossCount = mobsDatabase.filter(m => m.type === 'boss').length;
  const hostileCount = mobsDatabase.filter(m => m.type === 'hostile').length;
  const tameableCount = mobsDatabase.filter(m => m.tameable || (m.tags && m.tags.includes('tameable'))).length;
  const passiveCount = mobsDatabase.filter(m => m.type === 'passive').length;

  if ($('#tile-boss-count')) $('#tile-boss-count').textContent = `${bossCount} entries`;
  if ($('#tile-hostile-count')) $('#tile-hostile-count').textContent = `${hostileCount} entries`;
  if ($('#tile-tameable-count')) $('#tile-tameable-count').textContent = `${tameableCount} entries`;
  if ($('#tile-passive-count')) $('#tile-passive-count').textContent = `${passiveCount} entries`;

  // Populate Mod Selector & Sidebar Mods Directory
  const select = $('#mob-mod-select');
  const sidebarList = $('#sidebar-mods-list');

  if (select) {
    select.innerHTML = `<option value="all">All Mods (${mobsDatabase.length})</option>` +
      modsList.map(m => `<option value="${m.slug}">${m.emoji || '📦'} ${m.name}</option>`).join('');
  }

  if (sidebarList) {
    sidebarList.innerHTML = modsList.map(mod => {
      const count = mobsDatabase.filter(m => m.modSlug === mod.slug).length;
      return `
        <a href="#mobs" class="sidebar-link" onclick="filterByMod('${mod.slug}')">
          <span class="sidebar-link__icon">${mod.emoji || '📦'}</span>
          <span>${mod.name}</span>
          <span class="sidebar-badge">${count}</span>
        </a>
      `;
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
// FILTER ACTIONS & LISTENERS
// =============================================
function filterByType(type) {
  currentTypeFilter = type;
  $$('.filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });
  renderMobsGrid();
  // Scroll smoothly to database section if triggered from tile grid
  const dbSection = $('#mob-mod-select');
  if (dbSection) dbSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function filterByMod(modSlug) {
  currentModFilter = modSlug;
  const select = $('#mob-mod-select');
  if (select) select.value = modSlug;
  renderMobsGrid();
}

document.addEventListener('DOMContentLoaded', () => {
  loadAllDatabase();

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
      renderMobsGrid();
    });
  }

  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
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
