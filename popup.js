// WebToolkit Chrome Extension - Popup Script

// State
let categories = [];
let sites = [];
let activeCategory = 'all';
let currentTab = null;
let editingSiteId = null;

// DOM Elements
const categoriesContainer = document.getElementById('categoriesContainer');
const sitesGrid = document.getElementById('sitesGrid');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const siteModal = document.getElementById('siteModal');
const categoryModal = document.getElementById('categoryModal');
const toast = document.getElementById('toast');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  await getCurrentTab();
  renderCategories();
  renderSites();
  setupEventListeners();
  checkPendingQuickAdd();
});

// Sync Wrapper to bypass 8KB item limit by chunking strings
const SyncWrapper = {
  async set(key, object) {
    return new Promise(resolve => {
      chrome.storage.sync.get(null, (allSyncData) => {
        const jsonStr = JSON.stringify(object);
        const MAX_CHUNK = 6000;
        const totalChunks = Math.ceil(jsonStr.length / MAX_CHUNK);
        
        const dataToSet = {};
        dataToSet[`${key}_meta`] = totalChunks;
        
        for (let i = 0; i < totalChunks; i++) {
          dataToSet[`${key}_chunk_${i}`] = jsonStr.substring(i * MAX_CHUNK, (i + 1) * MAX_CHUNK);
        }
        
        const oldMeta = allSyncData[`${key}_meta`] || 0;
        const keysToRemove = [];
        for (let i = totalChunks; i < oldMeta; i++) {
          keysToRemove.push(`${key}_chunk_${i}`);
        }
        
        if (keysToRemove.length > 0) {
          chrome.storage.sync.remove(keysToRemove, () => {
            chrome.storage.sync.set(dataToSet, resolve);
          });
        } else {
          chrome.storage.sync.set(dataToSet, resolve);
        }
      });
    });
  },

  async get(key) {
    return new Promise(resolve => {
      chrome.storage.sync.get(null, (allSyncData) => {
        const totalChunks = allSyncData[`${key}_meta`];
        if (!totalChunks) {
          return resolve(null);
        }
        
        let jsonStr = '';
        for (let i = 0; i < totalChunks; i++) {
          jsonStr += (allSyncData[`${key}_chunk_${i}`] || '');
        }
        
        try {
          resolve(JSON.parse(jsonStr));
        } catch (e) {
          resolve(null);
        }
      });
    });
  }
};

// Load data from chrome.storage
async function loadData() {
  return new Promise(async (resolve) => {
    // Attempt to load from sync first, fallback to local, then defaults
    const syncCategories = await SyncWrapper.get('categories');
    const syncSites = await SyncWrapper.get('sites');

    chrome.storage.local.get(['categories', 'sites'], (localResult) => {
      categories = syncCategories || localResult.categories || getDefaultCategories();
      sites = syncSites || localResult.sites || getSampleSites();
      resolve();
    });
  });
}

// Get default categories
function getDefaultCategories() {
  return [
    { id: 'all', name: 'All', icon: '🌐' },
    { id: 'chatbots', name: 'Chatbots', icon: '💬' },
    { id: 'multi-llm', name: 'Multi-LLM', icon: '🔀' },
    { id: 'agentic', name: 'Agentic AI', icon: '🦾' },
    { id: 'writing', name: 'Writing AI', icon: '✍️' },
    { id: 'design-ai', name: 'Design AI', icon: '🎯' },
    { id: 'design', name: 'Design', icon: '🎨' },
    { id: 'ai-image', name: 'AI Image Gen', icon: '🖼️' },
    { id: 'image-video', name: 'Image to Video', icon: '🎬' },
    { id: 'text-3d', name: 'Text to 3D', icon: '🧊' },
    { id: 'video', name: 'Video', icon: '📹' },
    { id: 'assets', name: 'Assets', icon: '📦' },
    { id: 'vibe-coding', name: 'Vibe Coding', icon: '💻' },
    { id: 'music', name: 'Music', icon: '🎵' },
    { id: 'audio', name: 'Audio AI', icon: '🎙️' },
    { id: 'ai-agents', name: 'AI Agents', icon: '🤖' },
    { id: 'productivity', name: 'Productivity', icon: '⚡' },
    { id: 'research', name: 'Research', icon: '🔬' },
    { id: 'news', name: 'News', icon: '📰' }
  ];
}

function getSampleSites() {
  // Return empty array if you prefer a clean slate, or the sample list
  return [
    // Design
    { id: '1', url: 'https://www.figma.com', name: 'Figma', category: 'design', favicon: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64' },
    { id: '2', url: 'https://www.canva.com', name: 'Canva', category: 'design', favicon: 'https://www.google.com/s2/favicons?domain=canva.com&sz=64' },
    // AI Image
    { id: '10', url: 'https://www.midjourney.com', name: 'Midjourney', category: 'ai-image', favicon: 'https://www.google.com/s2/favicons?domain=midjourney.com&sz=64' },
    { id: '11', url: 'https://openai.com/dall-e-3', name: 'DALL-E 3', category: 'ai-image', favicon: 'https://www.google.com/s2/favicons?domain=openai.com&sz=64' },
    // Video
    { id: '20', url: 'https://runwayml.com', name: 'Runway', category: 'image-video', favicon: 'https://www.google.com/s2/favicons?domain=runwayml.com&sz=64' },
    // Coding
    { id: '60', url: 'https://cursor.com', name: 'Cursor', category: 'vibe-coding', favicon: 'https://www.google.com/s2/favicons?domain=cursor.com&sz=64' },
    { id: '61', url: 'https://v0.dev', name: 'v0', category: 'vibe-coding', favicon: 'https://www.google.com/s2/favicons?domain=v0.dev&sz=64' }
  ];
}

// Save data to chrome.storage
function saveData() {
  // Save locally for speed & immediate access
  chrome.storage.local.set({ categories, sites });
  // Deep sync across devices using our chunking wrapper
  SyncWrapper.set('categories', categories);
  SyncWrapper.set('sites', sites);
}

// Get current tab info
async function getCurrentTab() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getCurrentTab' }, (response) => {
      if (response) {
        currentTab = response;
        updateCurrentPagePreview();
      }
      resolve();
    });
  });
}

// Update current page preview in modal
function updateCurrentPagePreview() {
  if (!currentTab) return;
  
  const previewFavicon = document.getElementById('previewFavicon');
  const previewTitle = document.getElementById('previewTitle');
  const previewUrl = document.getElementById('previewUrl');
  
  previewFavicon.src = currentTab.favIconUrl || getFaviconUrl(currentTab.url);
  previewTitle.textContent = currentTab.title || 'Current Page';
  previewUrl.textContent = currentTab.url || '';
}

// Get favicon URL
function getFaviconUrl(url) {
  try {
    const urlObj = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=64`;
  } catch (e) {
    return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%236366f1"><circle cx="12" cy="12" r="10"/></svg>';
  }
}

// Check for pending quick add from keyboard shortcut
function checkPendingQuickAdd() {
  chrome.storage.local.get(['pendingQuickAdd'], (result) => {
    if (result.pendingQuickAdd) {
      currentTab = result.pendingQuickAdd;
      updateCurrentPagePreview();
      openSiteModal();
      grabCurrentPage();
      chrome.storage.local.remove('pendingQuickAdd');
    }
  });
}

// Setup event listeners
function setupEventListeners() {
  // Quick Add Button
  document.getElementById('quickAddBtn').addEventListener('click', () => {
    editingSiteId = null;
    openSiteModal();
  });

  // Grab current page
  document.getElementById('grabPageBtn').addEventListener('click', (e) => {
    e.preventDefault(); // Prevent form submission if inside form
    grabCurrentPage();
  });

  // Search
  searchInput.addEventListener('input', () => {
    renderSites();
    updateSearchHints();
    document.getElementById('searchClear').style.display = searchInput.value ? 'flex' : 'none';
  });

  // Clear Search Button
  document.getElementById('searchClear').addEventListener('click', () => {
    searchInput.value = '';
    renderSites();
    updateSearchHints();
    document.getElementById('searchClear').style.display = 'none';
    searchInput.focus();
  });

  // Search hints
  document.querySelectorAll('.search-hint').forEach(hint => {
    hint.addEventListener('click', () => {
      searchInput.value = hint.dataset.query;
      renderSites();
      updateSearchHints();
      searchInput.focus();
    });
  });

  // Modal close buttons
  document.getElementById('modalClose').addEventListener('click', closeSiteModal);
  document.getElementById('categoryModalClose').addEventListener('click', closeCategoryModal);

  // Modal overlays
  siteModal.addEventListener('click', (e) => {
    if (e.target === siteModal) closeSiteModal();
  });
  categoryModal.addEventListener('click', (e) => {
    if (e.target === categoryModal) closeCategoryModal();
  });

  // Forms
  document.getElementById('siteForm').addEventListener('submit', handleSiteSubmit);
  document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);

  // Delete button
  document.getElementById('deleteBtn').addEventListener('click', deleteSite);

  // Add category
  document.getElementById('addCategoryBtn').addEventListener('click', () => {
    categoryModal.classList.add('active');
    document.getElementById('categoryName').focus();
  });

  // Settings
  document.getElementById('settingsBtn').addEventListener('click', openSettings);
  document.getElementById('settingsModalClose').addEventListener('click', closeSettings);
  document.getElementById('settingsModal').addEventListener('click', (e) => {
    if (e.target.id === 'settingsModal') closeSettings();
  });

  // Settings tabs
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.addEventListener('click', () => switchSettingsTab(tab.dataset.tab));
  });

  // Settings search
  document.getElementById('settingsSiteSearch').addEventListener('input', renderSettingsSites);

  // Danger zone buttons
  document.getElementById('clearAllSitesBtn').addEventListener('click', clearAllSites);
  document.getElementById('resetCategoriesBtn').addEventListener('click', resetCategories);
  document.getElementById('resetAllBtn').addEventListener('click', resetAll);

  // Export/Import buttons
  document.getElementById('exportJsonBtn').addEventListener('click', exportToJSON);
  document.getElementById('importJsonBtn').addEventListener('click', () => {
    document.getElementById('importInput').click();
  });
  document.getElementById('importInput').addEventListener('change', importFromJSON);


  // Logo Click
  document.querySelector('.logo').addEventListener('click', () => {
    activeCategory = 'all';
    searchInput.value = '';
    renderCategories();
    renderSites();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSiteModal();
      closeCategoryModal();
    }
  });
}

// Grab current page data
function grabCurrentPage() {
  if (!currentTab) return;
  
  document.getElementById('siteUrl').value = currentTab.url || '';
  document.getElementById('siteName').value = extractSiteName(currentTab.title, currentTab.url);
  document.getElementById('siteDesc').value = '';
}

// Extract site name from title/url
function extractSiteName(title, url) {
  if (title) {
    // Remove common suffixes
    return title
      .replace(/\s*[-|–—]\s*.+$/, '')
      .replace(/\s*[·•]\s*.+$/, '')
      .trim()
      .substring(0, 30); // Shorter limit for square cards
  }
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.replace('www.', '');
    return hostname.split('.')[0].charAt(0).toUpperCase() + hostname.split('.')[0].slice(1);
  } catch (e) {
    return 'New Site';
  }
}

// Render categories
function renderCategories() {
  categoriesContainer.innerHTML = categories.map(cat => {
    return `
      <button class="category-tab ${activeCategory === cat.id ? 'active' : ''}" data-id="${cat.id}" title="${cat.name}">
        <span>${cat.icon}</span>
      </button>
    `;
  }).join('');

  // Add click handlers
  categoriesContainer.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.id;
      renderCategories();
      renderSites();
      // Scroll active tab into view
      tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
  });
}

// Search criteria keywords mapping
const searchCriteria = {
  // Category-based keywords
  'design': ['design', 'design-ai', 'ai-image', 'text-3d'],
  'image': ['ai-image', 'image-video', 'design-ai'],
  'video': ['video', 'image-video'],
  'audio': ['audio', 'music'],
  'voice': ['audio'],
  'music': ['music', 'audio'],
  'code': ['vibe-coding'],
  'coding': ['vibe-coding'],
  'programming': ['vibe-coding'],
  'dev': ['vibe-coding'],
  'chat': ['chatbots', 'multi-llm'],
  'llm': ['chatbots', 'multi-llm'],
  'gpt': ['chatbots', 'multi-llm', 'vibe-coding'],
  'agent': ['agentic', 'ai-agents'],
  'agentic': ['agentic', 'ai-agents'],
  'automation': ['agentic', 'ai-agents', 'productivity'],
  'write': ['writing'],
  'writing': ['writing'],
  'content': ['writing', 'design-ai'],
  'copy': ['writing'],
  'text': ['writing', 'text-3d', 'chatbots'],
  '3d': ['text-3d'],
  'model': ['text-3d', 'ai-image'],
  'asset': ['assets'],
  'resource': ['assets', 'news'],
  'icon': ['assets', 'design'],
  'font': ['assets', 'design'],
  'stock': ['assets', 'video'],
  'free': ['assets'],
  'news': ['news', 'research'],
  'research': ['research', 'news'],
  'paper': ['research'],
  'academic': ['research'],
  'study': ['research'],
  'productive': ['productivity'],
  'productivity': ['productivity'],
  'work': ['productivity', 'vibe-coding'],
  'meeting': ['productivity', 'audio'],
  'email': ['productivity'],
  'note': ['productivity', 'writing'],
  'present': ['design-ai'],
  'presentation': ['design-ai'],
  'slide': ['design-ai'],
  'logo': ['design-ai', 'design'],
  'brand': ['design-ai', 'design'],
  'photo': ['ai-image', 'design-ai', 'assets'],
  'art': ['ai-image', 'design'],
  'generate': ['ai-image', 'image-video', 'text-3d', 'music'],
  'create': ['ai-image', 'image-video', 'design', 'music'],
  'ai': ['chatbots', 'multi-llm', 'agentic', 'ai-agents', 'ai-image', 'design-ai', 'writing', 'audio', 'productivity', 'research'],
  'tool': ['productivity', 'vibe-coding', 'design'],
  'edit': ['video', 'audio', 'design'],
  'editor': ['video', 'audio', 'design', 'vibe-coding']
};

// Get matching categories based on search query
function getMatchingCategories(query) {
  const queryLower = query.toLowerCase().trim();
  const matchedCategories = new Set();
  
  // Check each criteria keyword
  for (const [keyword, categoryIds] of Object.entries(searchCriteria)) {
    if (keyword.includes(queryLower) || queryLower.includes(keyword)) {
      categoryIds.forEach(id => matchedCategories.add(id));
    }
  }
  
  // Also check category names directly
  categories.forEach(cat => {
    if (cat.name.toLowerCase().includes(queryLower) || 
        cat.id.toLowerCase().includes(queryLower)) {
      matchedCategories.add(cat.id);
    }
  });
  
  return Array.from(matchedCategories);
}

// Render sites with smart search
function renderSites() {
  const query = searchInput.value.toLowerCase().trim();
  
  let filteredSites = sites;
  let matchedCategoryIds = [];
  
  // If there's a search query
  if (query) {
    // Get categories that match the search criteria
    matchedCategoryIds = getMatchingCategories(query);
    
    // Filter sites by:
    // 1. Direct name/url/description match
    // 2. Category match based on criteria
    filteredSites = sites.filter(s => {
      const directMatch = 
        s.name.toLowerCase().includes(query) ||
        s.url.toLowerCase().includes(query) ||
        (s.description && s.description.toLowerCase().includes(query));
      
      const categoryMatch = matchedCategoryIds.includes(s.category);
      
      return directMatch || categoryMatch;
    });
    
    // Sort: direct matches first
    filteredSites.sort((a, b) => {
      const aDirectMatch = a.name.toLowerCase().includes(query) || 
                           (a.description && a.description.toLowerCase().includes(query));
      const bDirectMatch = b.name.toLowerCase().includes(query) || 
                           (b.description && b.description.toLowerCase().includes(query));
      
      if (aDirectMatch && !bDirectMatch) return -1;
      if (!aDirectMatch && bDirectMatch) return 1;
      
      return 0;
    });
    
    // Highlight matching categories in the UI
    highlightMatchingCategories(matchedCategoryIds);
  } else {
    // No search query - filter by active category
    if (activeCategory !== 'all') {
      filteredSites = filteredSites.filter(s => s.category === activeCategory);
    }
    // Reset category highlights
    highlightMatchingCategories([]);
  }

  if (filteredSites.length === 0) {
    sitesGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  
  // Always render flat grid - no grouping
  renderFlatSites(filteredSites);
}

// Highlight matching categories in the sidebar
function highlightMatchingCategories(categoryIds) {
  document.querySelectorAll('.category-tab').forEach(tab => {
    const catId = tab.dataset.id;
    if (categoryIds.length > 0 && categoryIds.includes(catId)) {
      tab.classList.add('matched');
    } else {
      tab.classList.remove('matched');
    }
  });
}

// Render sites in flat grid
function renderFlatSites(filteredSites) {
  sitesGrid.innerHTML = filteredSites.map(site => renderSiteCard(site)).join('');
  attachSiteCardListeners();
}

// Render a single site card
function renderSiteCard(site, highlightQuery = '') {
  let displayName = site.name;
  
  // Highlight matching text if query provided
  if (highlightQuery && site.name.toLowerCase().includes(highlightQuery)) {
    const regex = new RegExp(`(${highlightQuery})`, 'gi');
    displayName = site.name.replace(regex, '<mark>$1</mark>');
  }
  
  return `
    <div class="site-card" data-id="${site.id}" title="${site.name}${site.description ? ' - ' + site.description : ''}">
      <button class="edit-btn" data-id="${site.id}" title="Edit">
        <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
        </svg>
      </button>
      <img class="site-favicon" src="${site.favicon}" alt="" loading="lazy">
      <div class="site-name">${displayName}</div>
    </div>
  `;
}

// Attach click listeners to site cards
function attachSiteCardListeners() {
  sitesGrid.querySelectorAll('.site-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.edit-btn')) {
        e.stopPropagation();
        openEditModal(card.dataset.id);
      } else {
        const site = sites.find(s => s.id === card.dataset.id);
        if (site) {
          chrome.tabs.create({ url: site.url });
        }
      }
    });
  });
}

// Update search hints visibility
function updateSearchHints() {
  const hintsContainer = document.getElementById('searchHints');
  const query = searchInput.value.trim();
  
  if (query.length > 0) {
    // Hide hints when user is typing
    hintsContainer.style.display = 'none';
  } else {
    hintsContainer.style.display = 'flex';
  }
}

// Get search suggestions based on partial input
function getSearchSuggestions(query) {
  const suggestions = [];
  const queryLower = query.toLowerCase();
  
  // Check criteria keywords for matches
  for (const keyword of Object.keys(searchCriteria)) {
    if (keyword.startsWith(queryLower) && keyword !== queryLower) {
      suggestions.push(keyword);
    }
  }
  
  // Check category names
  categories.forEach(cat => {
    if (cat.name.toLowerCase().startsWith(queryLower) && 
        cat.name.toLowerCase() !== queryLower) {
      suggestions.push(cat.name.toLowerCase());
    }
  });
  
  return [...new Set(suggestions)].slice(0, 5);
}

// Open site modal for adding
function openSiteModal() {
  document.getElementById('modalTitle').textContent = 'Add Site';
  document.getElementById('saveBtn').textContent = 'Add Site';
  document.getElementById('deleteBtn').classList.add('hidden');
  document.getElementById('currentPagePreview').style.display = 'flex';
  
  // Reset form
  document.getElementById('siteForm').reset();
  document.getElementById('siteId').value = '';
  
  // Populate category select
  updateCategorySelect();
  
  // Pre-select active category if not 'all'
  if (activeCategory !== 'all') {
    document.getElementById('siteCategory').value = activeCategory;
  }

  // If adding new, grab current page details immediately if available
  if (!editingSiteId && currentTab) {
      grabCurrentPage();
  }
  
  siteModal.classList.add('active');
  document.getElementById('siteName').focus();
}

// Open edit modal
function openEditModal(siteId) {
  const site = sites.find(s => s.id === siteId);
  if (!site) return;

  editingSiteId = siteId;
  
  document.getElementById('modalTitle').textContent = 'Edit Site';
  document.getElementById('saveBtn').textContent = 'Save Changes';
  document.getElementById('deleteBtn').classList.remove('hidden');
  document.getElementById('currentPagePreview').style.display = 'none';
  
  // Populate form
  document.getElementById('siteId').value = site.id;
  document.getElementById('siteUrl').value = site.url;
  document.getElementById('siteName').value = site.name;
  document.getElementById('siteDesc').value = site.description || '';
  
  updateCategorySelect();
  document.getElementById('siteCategory').value = site.category;
  
  siteModal.classList.add('active');
}

// Update category select options
function updateCategorySelect() {
  const select = document.getElementById('siteCategory');
  select.innerHTML = categories
    .filter(c => c.id !== 'all')
    .map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`)
    .join('');
}

// Close site modal
function closeSiteModal() {
  siteModal.classList.remove('active');
  editingSiteId = null;
}

// Close category modal
function closeCategoryModal() {
  categoryModal.classList.remove('active');
  document.getElementById('categoryForm').reset();
}

// Handle site form submit
function handleSiteSubmit(e) {
  e.preventDefault();
  
  const url = document.getElementById('siteUrl').value;
  const name = document.getElementById('siteName').value;
  const category = document.getElementById('siteCategory').value;
  const description = document.getElementById('siteDesc').value;
  const id = document.getElementById('siteId').value;

  if (id) {
    // Update existing site
    const index = sites.findIndex(s => s.id === id);
    if (index !== -1) {
      sites[index] = {
        ...sites[index],
        url,
        name,
        category,
        description,
        favicon: getFaviconUrl(url)
      };
      showToast('Site updated!');
    }
  } else {
    // Add new site
    sites.unshift({
      id: Date.now().toString(),
      url,
      name,
      category,
      description,
      favicon: getFaviconUrl(url),
      createdAt: new Date().toISOString()
    });
    showToast('Site added!');
  }

  saveData();
  renderCategories();
  renderSites();
  closeSiteModal();
}

// Delete site
function deleteSite() {
  const id = document.getElementById('siteId').value;
  if (!id) return;
  
  sites = sites.filter(s => s.id !== id);
  saveData();
  renderCategories();
  renderSites();
  closeSiteModal();
  showToast('Site deleted!');
}

// Handle category form submit
function handleCategorySubmit(e) {
  e.preventDefault();
  
  const name = document.getElementById('categoryName').value;
  const icon = document.getElementById('categoryIcon').value || '📁';
  const id = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  if (categories.find(c => c.id === id)) {
    showToast('Category already exists!', true);
    return;
  }

  categories.push({ id, name, icon });
  saveData();
  renderCategories();
  updateCategorySelect();
  closeCategoryModal();
  showToast('Category created!');
}

// Export to JSON
function exportToJSON() {
  const data = { categories, sites };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const now = new Date();
  const yyyy = now.getFullYear();
  const MM = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const HH = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const fileName = `WebToolkit_Backup_${yyyy}-${MM}-${dd}_${HH}-${mm}-${ss}.json`;

  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Exported to JSON!');
}

// Import from JSON
function importFromJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (data.categories) categories = data.categories;
      if (data.sites) sites = data.sites;
      saveData();
      renderCategories();
      renderSites();
      showToast('Imported successfully!');
    } catch (err) {
      showToast('Invalid JSON file!', true);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}



// Show toast notification
function showToast(message, isError = false) {
  const toastEl = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  
  toastMessage.textContent = message;
  toastEl.style.borderColor = isError ? '#ef4444' : '#6366f1';
  toastEl.classList.add('show');
  
  setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2500);
}

// ============ SETTINGS FUNCTIONS ============

function openSettings() {
  document.getElementById('settingsModal').classList.add('active');
  switchSettingsTab('categories');
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('active');
}

function switchSettingsTab(tabName) {
  // Update tab buttons
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === tabName);
  });

  // Show/hide content
  document.getElementById('categoriesTab').classList.toggle('hidden', tabName !== 'categories');
  document.getElementById('sitesTab').classList.toggle('hidden', tabName !== 'sites');
  document.getElementById('dangerTab').classList.toggle('hidden', tabName !== 'danger');

  // Render content
  if (tabName === 'categories') {
    renderSettingsCategories();
  } else if (tabName === 'sites') {
    renderSettingsSites();
  }
}

function renderSettingsCategories() {
  const list = document.getElementById('categoriesList');
  const siteCounts = {};
  
  // Count sites per category
  sites.forEach(site => {
    siteCounts[site.category] = (siteCounts[site.category] || 0) + 1;
  });

  list.innerHTML = categories.map(cat => {
    const isProtected = cat.id === 'all';
    const count = cat.id === 'all' ? sites.length : (siteCounts[cat.id] || 0);
    
    return `
      <div class="settings-item ${isProtected ? 'protected' : ''}" data-id="${cat.id}">
        <div class="settings-item-icon">${cat.icon}</div>
        <div class="settings-item-info">
          <div class="settings-item-name">${cat.name}</div>
          <div class="settings-item-meta">${count} site${count !== 1 ? 's' : ''}</div>
        </div>
        <button class="settings-item-delete" ${isProtected ? 'disabled' : ''} title="${isProtected ? 'Cannot delete' : 'Delete category'}">×</button>
      </div>
    `;
  }).join('');

  // Add delete listeners
  list.querySelectorAll('.settings-item:not(.protected) .settings-item-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('.settings-item').dataset.id;
      deleteCategory(id);
    });
  });
}

function renderSettingsSites() {
  const list = document.getElementById('sitesList');
  const searchQuery = document.getElementById('settingsSiteSearch').value.toLowerCase();
  
  let filteredSites = sites;
  if (searchQuery) {
    filteredSites = sites.filter(s => 
      s.name.toLowerCase().includes(searchQuery) || 
      s.url.toLowerCase().includes(searchQuery)
    );
  }

  if (filteredSites.length === 0) {
    list.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">No sites found</p>';
    return;
  }

  list.innerHTML = filteredSites.slice(0, 50).map(site => {
    const category = categories.find(c => c.id === site.category);
    return `
      <div class="settings-item" data-id="${site.id}">
        <div class="settings-item-icon">
          <img src="${site.favicon}" alt="" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%236366f1%22><circle cx=%2212%22 cy=%2212%22 r=%2210%22/></svg>'">
        </div>
        <div class="settings-item-info">
          <div class="settings-item-name">${site.name}</div>
          <div class="settings-item-meta">${category ? category.icon : '📁'} ${category ? category.name : 'Unknown'}</div>
        </div>
        <button class="settings-item-delete" title="Delete site">×</button>
      </div>
    `;
  }).join('');

  if (filteredSites.length > 50) {
    list.innerHTML += `<p style="text-align: center; color: var(--text-muted); padding: 10px; font-size: 11px;">Showing first 50 of ${filteredSites.length} sites. Use search to find more.</p>`;
  }

  // Add delete listeners
  list.querySelectorAll('.settings-item-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('.settings-item').dataset.id;
      deleteSiteFromSettings(id);
    });
  });
}

function deleteCategory(categoryId) {
  const category = categories.find(c => c.id === categoryId);
  if (!category || categoryId === 'all') return;

  if (!confirm(`Delete category "${category.name}"?\n\nSites in this category will NOT be deleted, but will lose their category.`)) {
    return;
  }

  // Remove category from sites (set to empty/uncategorized)
  sites.forEach(site => {
    if (site.category === categoryId) {
      site.category = 'all';
    }
  });

  // Remove category
  categories = categories.filter(c => c.id !== categoryId);
  
  saveData();
  renderSettingsCategories();
  renderCategories();
  renderSites();
  showToast(`Category "${category.name}" deleted`);
}

function deleteSiteFromSettings(siteId) {
  const site = sites.find(s => s.id === siteId);
  if (!site) return;

  sites = sites.filter(s => s.id !== siteId);
  saveData();
  renderSettingsSites();
  renderCategories();
  renderSites();
  showToast(`"${site.name}" deleted`);
}

function clearAllSites() {
  if (!confirm('Delete ALL sites?\n\nThis cannot be undone. Consider exporting your data first.')) {
    return;
  }
  
  if (!confirm('Are you really sure? This will delete all ' + sites.length + ' sites.')) {
    return;
  }

  sites = [];
  saveData();
  renderSettingsSites();
  renderCategories();
  renderSites();
  showToast('All sites deleted');
}

function resetCategories() {
  if (!confirm('Reset categories to default?\n\nCustom categories will be deleted. Sites will be preserved but may lose their category.')) {
    return;
  }

  categories = getDefaultCategories();
  
  // Reset site categories that no longer exist
  const validCategoryIds = categories.map(c => c.id);
  sites.forEach(site => {
    if (!validCategoryIds.includes(site.category)) {
      site.category = 'all';
    }
  });

  saveData();
  renderSettingsCategories();
  renderCategories();
  renderSites();
  showToast('Categories reset to default');
}

function resetAll() {
  if (!confirm('Reset EVERYTHING?\n\nThis will delete all sites and reset categories. This cannot be undone!')) {
    return;
  }
  
  if (!confirm('Last chance! Are you absolutely sure?')) {
    return;
  }

  categories = getDefaultCategories();
  sites = [];
  activeCategory = 'all';
  
  saveData();
  closeSettings();
  renderCategories();
  renderSites();
  showToast('Everything has been reset');
}
