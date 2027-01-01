import { colorMap, iconMap, filterGroups } from './data/agents.js';
import { updateStaticUI, setLanguage, currentLang, tTerm, tAgentName } from './i18n.js';
let agentsData = [];
let factionsData = [];

// --- AUTO-RÉPARATION SILENCIEUSE DES IMAGES (ZÉRO F5, ZÉRO IMPACT PAGESPEED) ---
(function initImageAutoRecovery() {
    const MAX_RETRIES = 3;
    const RETRY_DELAYS = [400, 1200, 3000];
    const failedImgs = new Set();

    function getCleanSrc(img) {
        const raw = img.getAttribute('src') || '';
        if (raw.startsWith('data:')) {
            return img.dataset.imgFallback === '1' ? (img.dataset.origSrc || '') : '';
        }
        if (!raw) return '';
        const clean = raw.replace(/([?&])_r=[^&]*(&|$)/, (m, p1, p2) => (p2 ? p1 : ''));
        if (img.dataset.origSrc !== clean) {
            img.dataset.origSrc = clean;
            delete img.dataset.retryCount;
            delete img.dataset.retrying;
            delete img.dataset.imgFallback;
        }
        return clean;
    }

    function applyLocalFallback(img) {
        if (img.dataset.fallbackHide === '1') {
            img.dataset.imgFallback = '1';
            img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
            return;
        }
        const rawLetter = img.getAttribute('data-fallback-letter');
        if (!rawLetter) return;
        const text = rawLetter.slice(0, 3).replace(/[<>&"']/g, '');
        const fontSize = text.length > 1 ? 105 : 160;
        const hex = (img.getAttribute('data-fallback-color') || 'd7f70c').replace(/[^0-9a-fA-F]/g, '') || 'd7f70c';
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#18181b"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#${hex}" font-family="Montserrat,sans-serif" font-weight="900" font-size="${fontSize}">${text}</text></svg>`;
        img.dataset.imgFallback = '1';
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function retryImage(img, resetCount = false) {
        if (!img) return;
        if (!img.isConnected) {
            failedImgs.delete(img);
            return;
        }
        const origSrc = getCleanSrc(img);
        if (!origSrc) return;

        if (resetCount) {
            delete img.dataset.retryCount;
            delete img.dataset.imgFallback;
        }
        if (img.dataset.retrying === '1') return;

        const attempt = parseInt(img.dataset.retryCount || '0', 10);
        if (attempt >= MAX_RETRIES) {
            failedImgs.add(img);
            applyLocalFallback(img);
            return;
        }

        img.dataset.retrying = '1';
        img.dataset.retryCount = String(attempt + 1);
        const delay = RETRY_DELAYS[attempt] || 3000;
        const expectedOrig = origSrc;

        setTimeout(() => {
            delete img.dataset.retrying;
            if (!img.isConnected || getCleanSrc(img) !== expectedOrig) return;
            if (img.complete && img.naturalWidth > 0 && img.dataset.imgFallback !== '1') return;
            const sep = origSrc.includes('?') ? '&' : '?';
            img.src = `${origSrc}${sep}_r=${attempt + 1}_${Date.now()}`;
        }, delay);
    }

    document.addEventListener('error', (e) => {
        const target = e.target;
        if (!target || target.tagName !== 'IMG') return;
        if (target.dataset.imgFallback === '1') return;
        retryImage(target);
    }, true);

    document.addEventListener('load', (e) => {
        const target = e.target;
        if (!target || target.tagName !== 'IMG') return;
        if (target.naturalWidth > 0 && target.dataset.imgFallback !== '1') {
            delete target.dataset.retrying;
            delete target.dataset.retryCount;
            failedImgs.delete(target);
        }
    }, true);

    function scanBrokenImages(forceReset = false) {
        document.querySelectorAll('img').forEach((img) => {
            if (forceReset && img.dataset.imgFallback === '1' && img.dataset.origSrc) {
                retryImage(img, true);
                return;
            }
            const raw = img.getAttribute('src') || '';
            if (!raw || raw.startsWith('data:')) return;
            if (img.complete && img.naturalWidth === 0) {
                retryImage(img, forceReset);
            }
        });
    }

    if (document.readyState === 'complete') {
        scanBrokenImages();
    } else {
        window.addEventListener('load', () => scanBrokenImages(), { once: true });
    }

    window.addEventListener('online', () => {
        failedImgs.forEach((img) => retryImage(img, true));
        scanBrokenImages(true);
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') scanBrokenImages(false);
    });
})();

// ==========================================
// 1. ÉTAT GLOBAL (STATE)
// ==========================================
let initialFavorites = [];
try {
    const stored = localStorage.getItem('zzz_favorites');
    initialFavorites = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(initialFavorites)) initialFavorites = [];
} catch (e) {
    initialFavorites = [];
}

const State = {
    mode: 'elements',
    filters: { element: 'All', role: 'All', version: 'All', rank: 'All' },
    search: '',
    faction: null,
    showFavorites: false,
    favorites: initialFavorites,
    filteredAgents: [],
    modalIndex: -1,
    currentAgent: null,
    agentHistory: []
};

// ==========================================
// 2. CACHE DU DOM
// ==========================================
const DOM = {
    grid: document.getElementById('agents-grid'),
    empty: document.getElementById('empty-state'),
    scrollArea: document.querySelector('main'),
    ascensionModule: document.getElementById('ascensionModule'),
    
    tabContainers: [document.getElementById('mobileTabContainer')],
    groups: {
        elements: [document.getElementById('groupElementsMobile')],
        roles: [document.getElementById('groupRolesMobile')],
        versions: [document.getElementById('groupVersionsMobile')]
    },

    searchInputs: [document.getElementById('searchInput'), document.getElementById('searchInputMobile')],
    clearBtns: [document.getElementById('clearSearchBtn'), document.getElementById('clearSearchBtnMobile')],
    dropdowns: [document.getElementById('searchDropdown'), document.getElementById('searchDropdownMobile')],
    
    mobileFilterModal: document.getElementById('mobileFilterModal'),
    mobileFilterBtn: document.getElementById('mobileFilterBtn'),
    closeMobileFilterBtn: document.getElementById('closeMobileFilterBtn'),
    
    // NOUVEAU : Cache pour les éléments générés dynamiquement (Zéro Reflow)
    agentCards: [],
    separators: []
};

let searchTimeout;
let searchDiscsCache = null;
let searchEnginesCache = null;
let firstSearchMatch = null;
let searchMatches = [];
let activeSearchIdx = -1;

function getCardFavAriaLabel(displayName, isFav) {
    if (currentLang === 'en') {
        return isFav ? `Remove ${displayName} from favorites` : `Add ${displayName} to favorites`;
    }
    return isFav ? `Retirer ${displayName} des favoris` : `Ajouter ${displayName} aux favoris`;
}

function updateExtraUI() {
    const isEn = currentLang === 'en';
    const shareSvg = '<svg class="inline w-5 h-5 mx-1 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>';
    const signalLabel = isEn ? 'Signal Search' : 'Recherche Signal';
    const map = {
        signalSearch: signalLabel,
        escKey: isEn ? '(ESC)' : '(ECHAP)',
        iosTitle: isEn ? 'Install on iPhone' : 'Installer sur iPhone',
        iosDesc: isEn
            ? 'Apple blocks one-click installation. To add ProxyQG to your device:'
            : "Apple bloque l'installation en un clic. Pour ajouter ProxyQG à votre appareil :",
        iosStep1: isEn
            ? `Tap the <b>Share</b> icon ${shareSvg} at the bottom of Safari.`
            : `Appuyez sur l'icône <b>Partager</b> ${shareSvg} en bas de votre navigateur Safari.`,
        iosStep2: isEn
            ? 'Scroll down and select <br><b class="text-white bg-zinc-800 px-2 py-1.5 rounded mt-1.5 inline-block border border-zinc-700 shadow-inner">Add to Home Screen ➕</b>'
            : 'Faites défiler et sélectionnez <br><b class="text-white bg-zinc-800 px-2 py-1.5 rounded mt-1.5 inline-block border border-zinc-700 shadow-inner">Sur l\'écran d\'accueil ➕</b>'
    };
    document.querySelectorAll('[data-i18n-extra]').forEach(el => {
        const key = el.getAttribute('data-i18n-extra');
        if (map[key]) el.innerHTML = map[key];
    });
    document.querySelectorAll('button[onclick*="openGachaModal"]').forEach(btn => {
        btn.setAttribute('aria-label', signalLabel);
        if (btn.hasAttribute('title')) btn.setAttribute('title', signalLabel);
    });
    const discsLabel = isEn ? 'Disk Scanner — Drive Disc Analyzer' : 'Disk Scanner — Analyseur de disques';
    document.querySelectorAll('button[onclick*="openDiscAnalyzerModal"]').forEach(btn => {
        btn.setAttribute('aria-label', discsLabel);
        if (btn.hasAttribute('title')) btn.setAttribute('title', discsLabel);
    });
}

// ==========================================
// 3. INITIALISATION
// ==========================================
// 1. Récupère la promesse lancée dès le <head> HTML (zéro temps mort)
const dataPromise = window.__initialData || Promise.all([
    fetch('./js/data/agents.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),
    fetch('./js/data/factions.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
]);

let initialDataFailed = false;
function renderLoadErrorState() {
    clearDirectHydrating();
    document.documentElement.classList.remove('direct-agent-load');
    if (!DOM.empty) return;
    const isEn = currentLang === 'en';
    const titleEl = DOM.empty.querySelector('[data-i18n="noSignal"]');
    const descEl = DOM.empty.querySelector('[data-i18n="emptyStateDesc"]');
    const btnEl = DOM.empty.querySelector('button');
    if (titleEl) titleEl.textContent = isEn ? 'Loading failed' : 'Chargement impossible';
    if (descEl) descEl.textContent = isEn ? 'Unable to load agent data. Click to retry.' : 'Chargement impossible. Clique pour réessayer.';
    if (btnEl) {
        const lbl = btnEl.querySelector('[data-i18n="resetFilters"]');
        if (lbl) lbl.textContent = isEn ? 'Retry' : 'Réessayer';
        btnEl.onclick = () => window.location.reload();
    }
    DOM.empty.classList.remove('hidden');
    requestAnimationFrame(() => DOM.empty.classList.add('opacity-100'));
}

let guideEnginePromise = null;
function loadGuideEngine() {
    if (!guideEnginePromise) {
        // Charge les 3 modules du moteur en 1 seul aller-retour parallèle (au lieu d'une cascade)
        import('./guides/template.js').catch(() => {});
        import('./guides/generic.js').catch(() => {});
        guideEnginePromise = import('./guides/index.js').catch((err) => {
            guideEnginePromise = null;
            throw err;
        });
    }
    return guideEnginePromise;
}

const directGuideModulePromise = window.__isDirectAgent
    ? loadGuideEngine().catch(() => null)
    : null;

function clearDirectHydrating() {
    if (window.__directHydrateTimer) {
        clearTimeout(window.__directHydrateTimer);
        window.__directHydrateTimer = null;
    }
    document.documentElement.classList.remove('direct-hydrating');
}

const INITIAL_EAGER_CARDS = window.innerWidth < 640 ? 6 : (window.innerWidth < 1024 ? 12 : 18);
let homeGridBuilt = false;

let patchCountdownStarted = false;

function ensureHomeInitialized() {
    if (homeGridBuilt) return;
    homeGridBuilt = true;
    buildInitialGrid();
    renderAgents(true);
    renderFactions();
    if (!patchCountdownStarted) {
        patchCountdownStarted = true;
        initPatchCountdown();
    }
    setTimeout(() => { updateAllSliders(State.mode); }, 50);
}

document.addEventListener('DOMContentLoaded', async () => {
    // Applique immédiatement la traduction statique sans attendre le réseau
    updateStaticUI();
    updateExtraUI();

    // Les données sont déjà prêtes ou déjà en cours de réception (copie pour ne pas muter window.__initialData)
    let rawAgents, rawFactions;
    try {
        [rawAgents, rawFactions] = await dataPromise;
        if (!Array.isArray(rawAgents) || !Array.isArray(rawFactions)) {
            throw new Error('INVALID_DATA');
        }
    } catch (err) {
        console.error('Erreur lors du chargement des données :', err);
        initialDataFailed = true;
        initLanguageSwitcher();
        initKeyboardNavigation();
        renderLoadErrorState();
        return;
    }
    agentsData = [...rawAgents].reverse();
    factionsData = [...rawFactions];
    initTabs();
    initFilters('.filter-elem-btn', 'element');
    initFilters('.filter-role-btn', 'role');
    initFilters('.filter-version-btn', 'version');
    initFilters('.filter-rank-btn', 'rank');
    initSearch();
    initFavorites();
    initLanguageSwitcher();
    initKeyboardNavigation();
    initMobileDrawer();

    const directAgentParam = getAgentFromUrl();
    const hasValidDirectAgent = !!(directAgentParam && agentsData.some(a => a.name.toLowerCase() === directAgentParam.toLowerCase()));

    if (hasValidDirectAgent) {
        // Accès direct à une fiche : priorité absolue au guide, zéro téléchargement de la grille cachée
        State.filteredAgents = [...agentsData];
        checkUrlForAgent();
    } else {
        // Attend jusqu'à 60ms max le décodage RAM des portraits du 1er écran pour éviter tout carré noir initial
        if (window.__preloadedImgs && window.__preloadedImgs.length > 0) {
            const decodes = window.__preloadedImgs.slice(0, INITIAL_EAGER_CARDS).map(img => img.decode ? img.decode().catch(() => {}) : Promise.resolve());
            await Promise.race([Promise.all(decodes), new Promise(r => setTimeout(r, 60))]);
        }
        ensureHomeInitialized();
        window.__preloadedImgs = null;
        clearDirectHydrating();
        document.documentElement.classList.remove('direct-agent-load');
    }

    if (document.fonts) {
        document.fonts.ready.then(() => {
            if (homeGridBuilt) {
                updateAllSliders(State.mode);
                syncHybridMarqueeLayout();
            }
        });
    }
    let lastResizeWidth = window.innerWidth;
    let resizeRaf = 0;
    window.addEventListener('resize', () => {
        const curWidth = window.innerWidth;
        if (curWidth === lastResizeWidth) return;
        lastResizeWidth = curWidth;
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
            resizeRaf = 0;
            if (homeGridBuilt && !document.body.classList.contains('disc-modal-open')) {
                updateAllSliders(State.mode);
                if (window.innerWidth >= 768) {
                    const sidebarList = document.getElementById('sidebarFactionsList');
                    if (sidebarList && sidebarList.children.length === 0) renderFactions();
                    else syncHybridMarqueeLayout();
                } else {
                    stopHybridMarquee();
                }
            }
            const activeIdx = window.innerWidth >= 768 ? 0 : 1;
            const inactiveDrop = DOM.dropdowns[1 - activeIdx];
            if (inactiveDrop && !inactiveDrop.classList.contains('hidden')) {
                inactiveDrop.classList.add('hidden');
                if (DOM.dropdowns[activeIdx]) DOM.dropdowns[activeIdx].classList.remove('hidden');
                updateDropdownUI(State.search);
            }
            const fModal = document.getElementById('factionModal');
            if (fModal && !fModal.classList.contains('hidden') && getModalFactionsColumns() !== lastModalFactionsCols) {
                window.renderModalFactions(true);
            }
            const aModal = document.getElementById('agentDetailModal');
            if (window.innerWidth >= 768 && State.currentAgent && aModal && !aModal.classList.contains('hidden')) {
                const splashImg = document.getElementById('agentSplashImage');
                if (splashImg && splashImg.dataset.loadedAgent !== State.currentAgent) {
                    loadSplashIntoModal(State.currentAgent, openAgentToken, false, false);
                }
            }
        });
    }, { passive: true });
    window.addEventListener('zzz:modal-closed', () => {
        if (!homeGridBuilt) return;
        requestAnimationFrame(() => {
            if (document.body.classList.contains('disc-modal-open')) return;
            updateAllSliders(State.mode);
            if (window.innerWidth >= 768) {
                const sidebarList = document.getElementById('sidebarFactionsList');
                if (sidebarList && sidebarList.children.length === 0) renderFactions();
                else syncHybridMarqueeLayout();
            } else {
                stopHybridMarquee();
            }
        });
    });

    // 1. Préchargement furtif du moteur de guides, voie express 1er tap carte & préchauffage PWA standalone
    const preloadEvents = ['mousemove', 'touchstart', 'pointerdown', 'wheel', 'scroll'];
    const isLocalDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.protocol === 'file:';
    const isStandaloneApp = (
        (('standalone' in window.navigator) && window.navigator.standalone)
        || window.matchMedia('(display-mode: standalone)').matches
        || new URLSearchParams(window.location.search).get('source') === 'pwa'
    );

    let guidesPreloaded = false;
    let secondaryLoaded = false;

    const disarmPreloadListeners = () => {
        preloadEvents.forEach(evt => {
            window.removeEventListener(evt, preloadGuides);
        });
    };

    const preloadSkillIcons = () => {
        ['Attaque_basic', 'Ex', 'Ultime', 'Assist', 'Esquive'].forEach(s => {
            const url = `assets/Skills/${s}.webp`;
            if (!guideAssetCache.has(url)) {
                const img = new Image();
                img.decoding = 'async';
                img.src = url;
                const decoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
                guideAssetCache.set(url, { img, decoded });
            }
        });
    };

    const loadSecondary = () => {
        if (secondaryLoaded) return;
        if (window.__zzzDiscOpening || document.body.classList.contains('disc-modal-open')) {
            window.addEventListener('zzz:modal-closed', () => {
                if (!secondaryLoaded) loadSecondary();
            }, { once: true });
            return;
        }
        secondaryLoaded = true;
        guidesPreloaded = true;
        disarmPreloadListeners();
        if (window.__ensureTooltips) window.__ensureTooltips().catch(() => {});
        loadGuideEngine()
            .then(m => m.preloadGuideDatabases && m.preloadGuideDatabases())
            .catch(() => {});
        preloadSkillIcons();
    };

    const getTappedCardAgent = (e) => {
        if (!e || (e.type !== 'touchstart' && e.type !== 'pointerdown')) return null;
        if (e.type === 'pointerdown' && e.pointerType === 'mouse' && e.button !== 0) return null;
        const el = e.target instanceof Element ? e.target : e.target?.parentElement;
        if (!el || el.closest('.agent-fav-btn, [onclick*="toggleFavorite"]')) return null;
        const card = el.closest('.agent-card-container[data-agent]');
        return card ? card.getAttribute('data-agent') : null;
    };

    const hasCachedAgentDbInSession = () => {
        if (window.__zzzDbPromises && window.__zzzDbPromises.zzz_agent_db) return true;
        try {
            const raw = sessionStorage.getItem('zzz_agent_db');
            return Boolean(raw && raw.length > 2);
        } catch (e) {
            return false;
        }
    };

    const isPriorityModalTap = (e) => {
        if (!e || (e.type !== 'touchstart' && e.type !== 'pointerdown')) return false;
        if (e.type === 'pointerdown' && e.pointerType === 'mouse' && e.button !== 0) return false;
        const el = e.target instanceof Element ? e.target : e.target?.parentElement;
        return Boolean(el && el.closest('[onclick*="openDiscAnalyzerModal"], [onclick*="openGachaModal"], [onclick*="openCodesModal"]'));
    };

    const preloadGuides = (e) => {
        if (guidesPreloaded) return;
        guidesPreloaded = true;
        disarmPreloadListeners();

        const tappedAgent = getTappedCardAgent(e);
        if (tappedAgent) {
            // Voie express 1er tap carte : 100 % de la bande passante pour les 3 modules JS + micro-JSON (~5 Ko)
            loadGuideEngine().catch(() => {});
            if (!isLocalDev && !hasCachedAgentDbInSession()) {
                const agentPromise = fetch(`./agents/${encodeURIComponent(tappedAgent)}/data.json`, { priority: 'high' })
                    .then(r => (r.ok ? r.json() : null))
                    .catch(() => null);
                window.__pendingCardAgent = { name: tappedAgent, promise: agentPromise };
            }
            // Si le toucher sur une carte était finalement un scroll, précharge la base complète ensuite
            setTimeout(() => {
                if (!secondaryLoaded && !document.body.classList.contains('modal-open')) {
                    loadSecondary();
                }
            }, 700);
            return;
        }

        // Voie express 1er tap module (DISQUES / GACHA / CODES) : ne pas saturer la bande passante 4G
        if (isPriorityModalTap(e)) {
            const resumeWhenFree = () => {
                if (secondaryLoaded) return;
                if (!document.body.classList.contains('modal-open') && !document.body.classList.contains('disc-modal-open')) {
                    loadSecondary();
                }
            };
            window.addEventListener('zzz:modal-closed', resumeWhenFree, { once: true });
            setTimeout(resumeWhenFree, 2200);
            return;
        }

        if (e && (e.type === 'touchstart' || e.type === 'pointerdown')) {
            loadSecondary();
        } else if ('requestIdleCallback' in window) {
            requestIdleCallback(loadSecondary);
        } else {
            setTimeout(loadSecondary, 100);
        }
    };

    preloadEvents.forEach(evt => {
        window.addEventListener(evt, preloadGuides, { passive: true });
    });

    // En PWA installée (jamais auditée par Lighthouse), préchauffage automatique en 2 temps (80 ms / 800 ms)
    if (isStandaloneApp && !hasValidDirectAgent) {
        setTimeout(() => {
            loadGuideEngine().catch(() => {});
        }, 80);
        setTimeout(() => {
            if (!guidesPreloaded && !secondaryLoaded && !document.body.classList.contains('modal-open')) {
                loadSecondary();
            }
        }, 800);
    }
});

// ==========================================
// 4. ONGLETS ET FILTRES
// ==========================================
function scrollToTop() {
    if (DOM.scrollArea) DOM.scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
}
window.scrollToTop = scrollToTop;

function updateAllSliders(mode) {
    DOM.tabContainers.forEach(container => {
        if (container) container.setAttribute('data-active', mode);
    });
}

function initTabs() {
    const attachTabEvent = (btnId, mode) => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        btn.addEventListener('click', () => {
            State.mode = mode;
            document.querySelectorAll('.tab-pill').forEach(p => {
                const isCurrent = p.id.toLowerCase().includes(mode.toLowerCase());
                p.classList.toggle('active', isCurrent);
            });
            Object.keys(DOM.groups).forEach(gKey => {
                const isGroupActive = gKey === mode;
                DOM.groups[gKey].forEach(el => { if (el) el.classList.toggle('hidden', !isGroupActive); });
            });
            updateAllSliders(mode);
            renderAgents();
            scrollToTop();
        });
    };
    attachTabEvent('tabElements', 'elements'); attachTabEvent('tabElementsMobile', 'elements');
    attachTabEvent('tabRoles', 'roles'); attachTabEvent('tabRolesMobile', 'roles');
    attachTabEvent('tabVersions', 'versions'); attachTabEvent('tabVersionsMobile', 'versions');
}

function initFilters(selector, filterType) {
    const attrName = filterType === 'element' ? 'data-filter' : `data-${filterType}`;
    const btns = document.querySelectorAll(selector);
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const clickedVal = btn.getAttribute(attrName);
            // Recliquer sur un filtre actif le désactive et repasse sur 'All'
            const newVal = (State.filters[filterType] === clickedVal && clickedVal !== 'All') ? 'All' : clickedVal;
            State.filters[filterType] = newVal;
            btns.forEach(b => {
                b.classList.toggle('active', b.getAttribute(attrName) === newVal);
            });
            renderAgents();
            scrollToTop();
            if (btn.closest('#mobileFilterModal')) {
                window.closeModal('mobileFilterModal');
            }
        });
    });
}

window.resetAllFilters = function() {
    clearTimeout(searchTimeout);
    State.filters = { element: 'All', role: 'All', version: 'All', rank: 'All' };
    State.search = '';
    State.faction = null;
    State.showFavorites = false;

    document.querySelectorAll('.filter-elem-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-filter') === 'All'));
    document.querySelectorAll('.filter-role-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-role') === 'All'));
    document.querySelectorAll('.filter-version-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-version') === 'All'));
    document.querySelectorAll('.filter-rank-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-rank') === 'All'));

    const shortcutHint = document.getElementById('searchShortcutHint');
    if (shortcutHint) shortcutHint.classList.remove('hidden');
    DOM.searchInputs.forEach(input => { if (input) input.value = ''; });
    DOM.clearBtns.forEach(btn => { if (btn) btn.classList.add('hidden'); });
    DOM.dropdowns.forEach(drop => { if (drop) drop.classList.add('hidden'); });

    document.querySelectorAll('.active-faction-tag').forEach(t => { t.classList.add('hidden'); t.classList.remove('flex'); });
    document.querySelectorAll('.favorite-filter-btn').forEach(b => {
        const svg = b.querySelector('svg');
        b.classList.replace('border-red-500', 'border-zinc-800');
        b.classList.replace('text-white', 'text-zinc-400');
        b.classList.remove('bg-red-500/10');
        if (svg) svg.classList.remove('text-red-500');
    });

    syncSidebarFactionActiveState();
    syncHybridMarqueeLayout();
    renderAgents();
    scrollToTop();
};

window.filterByRoleFromGuide = function(roleKey) {
    window.closeModal('agentDetailModal');
    State.mode = 'roles';
    State.filters.role = roleKey;

    document.querySelectorAll('.tab-pill').forEach(p => {
        p.classList.toggle('active', p.id.toLowerCase().includes('roles'));
    });
    Object.keys(DOM.groups).forEach(gKey => {
        DOM.groups[gKey].forEach(el => { if (el) el.classList.toggle('hidden', gKey !== 'roles'); });
    });
    document.querySelectorAll('.filter-role-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-role') === roleKey);
    });

    updateAllSliders('roles');
    renderAgents();
    scrollToTop();
};

window.handleLogoClick = function(e) {
    if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) return;
    if (e) e.preventDefault();

    if (typeof window.hideTooltip === 'function') window.hideTooltip();
    if (typeof window.hideDiscTooltip === 'function') window.hideDiscTooltip();

    window.resetAllFilters();
};

// ==========================================
// ==========================================
// 5. RECHERCHE UNIVERSELLE (AGENTS + DISQUES + MOTEURS)
// ==========================================
function normalizeSearchStr(str) {
    if (!str) return '';
    return String(str).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function escapeSearchHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function highlightSearchMatch(text, normQuery) {
    const raw = String(text ?? '');
    if (!normQuery) return escapeSearchHtml(raw);
    const chars = Array.from(raw);
    let normStr = '';
    const mapIdx = [];
    for (let i = 0; i < chars.length; i++) {
        const piece = normalizeSearchStr(chars[i]);
        for (let j = 0; j < piece.length; j++) {
            normStr += piece[j];
            mapIdx.push(i);
        }
    }
    const pos = normStr.indexOf(normQuery);
    if (pos === -1) return escapeSearchHtml(raw);
    const startChar = mapIdx[pos];
    const endChar = mapIdx[pos + normQuery.length - 1] + 1;
    return (
        escapeSearchHtml(chars.slice(0, startChar).join('')) +
        `<mark class="search-hl">${escapeSearchHtml(chars.slice(startChar, endChar).join(''))}</mark>` +
        escapeSearchHtml(chars.slice(endChar).join(''))
    );
}

function ensureSearchDatabases() {
    if (window.__ensureTooltips) window.__ensureTooltips();
    const fetcher = typeof window.__zzzDbFetch === 'function'
        ? window.__zzzDbFetch
        : (url) => fetch(url).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });

    if (!searchDiscsCache) {
        fetcher('./js/data/discs.json', 'zzz_discs_db')
            .then(d => {
                if (d && typeof d === 'object' && Object.keys(d).length > 0) {
                    searchDiscsCache = d;
                    if (State.search.trim().length >= 2 && DOM.dropdowns.some(dr => dr && !dr.classList.contains('hidden'))) {
                        updateDropdownUI(State.search);
                    }
                }
            }).catch(() => {});
    }
    if (!searchEnginesCache) {
        fetcher('./js/data/engines.json', 'zzz_engines_db')
            .then(e => {
                if (e && typeof e === 'object' && Object.keys(e).length > 0) {
                    searchEnginesCache = e;
                    if (State.search.trim().length >= 2 && DOM.dropdowns.some(dr => dr && !dr.classList.contains('hidden'))) {
                        updateDropdownUI(State.search);
                    }
                }
            }).catch(() => {});
    }
}

function initSearch() {
    const shortcutHint = document.getElementById('searchShortcutHint');
    DOM.searchInputs.forEach(input => {
        if (!input) return;
        input.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => handleSearch(e.target.value), 120);
        });
        input.addEventListener('focus', (e) => {
            ensureSearchDatabases();
            if (shortcutHint && input.id === 'searchInput') shortcutHint.classList.add('hidden');
            clearTimeout(searchTimeout);
            if (e.target.value === State.search) {
                const activeDropIdx = window.innerWidth >= 768 ? 0 : 1;
                DOM.dropdowns.forEach((drop, idx) => { if (drop) drop.classList.toggle('hidden', idx !== activeDropIdx); });
                updateDropdownUI(State.search);
            } else {
                handleSearch(e.target.value);
            }
        });
        input.addEventListener('blur', () => {
            if (shortcutHint && input.id === 'searchInput' && !input.value) shortcutHint.classList.remove('hidden');
        });
        input.addEventListener('keydown', (e) => {
            const activeDrop = window.innerWidth >= 768 ? DOM.dropdowns[0] : DOM.dropdowns[1];
            if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && activeDrop && !activeDrop.classList.contains('hidden') && searchMatches.length > 0) {
                e.preventDefault();
                if (e.key === 'ArrowDown') {
                    activeSearchIdx = (activeSearchIdx + 1) % searchMatches.length;
                } else {
                    activeSearchIdx = activeSearchIdx <= 0 ? searchMatches.length - 1 : activeSearchIdx - 1;
                }
                highlightSearchItem(activeDrop);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                clearTimeout(searchTimeout);
                if (activeSearchIdx >= 0 && searchMatches[activeSearchIdx]) {
                    const target = searchMatches[activeSearchIdx];
                    if (target.type === 'agent') window.triggerSearchSelect(target.key);
                    else window.triggerSearchItemSelect(target.type, target.key);
                    return;
                }
                if (!input.value.trim()) return;
                handleSearch(input.value);
                if (firstSearchMatch) {
                    if (firstSearchMatch.type === 'agent') {
                        window.triggerSearchSelect(firstSearchMatch.key);
                    } else {
                        window.triggerSearchItemSelect(firstSearchMatch.type, firstSearchMatch.key);
                    }
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                if (input.value) {
                    clearSearch();
                } else {
                    DOM.dropdowns.forEach(d => d && d.classList.add('hidden'));
                }
                input.blur();
            }
        });
    });
    DOM.clearBtns.forEach(btn => { if (btn) btn.addEventListener('click', clearSearch); });

    // Range le clavier virtuel mobile dès que l'utilisateur fait défiler les résultats
    if (DOM.dropdowns[1] && DOM.searchInputs[1]) {
        DOM.dropdowns[1].addEventListener('touchmove', () => {
            if (document.activeElement === DOM.searchInputs[1]) {
                DOM.searchInputs[1].blur();
            }
        }, { passive: true });
    }

    // Ferme le menu déroulant uniquement si l'utilisateur clique en dehors du champ et de la liste de résultats
    document.addEventListener('pointerdown', (e) => {
        const insideSearch = DOM.searchInputs.some(inp => inp && inp.parentElement?.contains(e.target))
            || DOM.dropdowns.some(d => d && d.contains(e.target));
        if (!insideSearch) {
            DOM.dropdowns.forEach(d => d && d.classList.add('hidden'));
        }
    });

    // Raccourci clavier "/" pour cibler la barre de recherche (bloqué si une modale ou infobulle est active)
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
            const anyOverlayOpen = document.body.classList.contains('modal-open')
                || !document.getElementById('videoModal')?.classList.contains('hidden')
                || document.getElementById('proxy-tooltip')?.classList.contains('visible')
                || document.getElementById('disc-tooltip-modal')?.classList.contains('visible');
            if (!anyOverlayOpen && DOM.searchInputs[0]) {
                e.preventDefault();
                DOM.searchInputs[0].focus();
            }
        }
    });
}

function handleSearch(query) {
    State.search = query;
    const shortcutHint = document.getElementById('searchShortcutHint');
    if (shortcutHint) shortcutHint.classList.toggle('hidden', query.length > 0 || document.activeElement === DOM.searchInputs[0]);
    DOM.searchInputs.forEach(input => { if (input) input.value = query; });
    const isHidden = query.length === 0;
    const activeDropIdx = window.innerWidth >= 768 ? 0 : 1;
    DOM.clearBtns.forEach(btn => { if (btn) btn.classList.toggle('hidden', isHidden); });
    DOM.dropdowns.forEach((drop, idx) => { if (drop) drop.classList.toggle('hidden', idx !== activeDropIdx); });
    updateDropdownUI(query);
    renderAgents(false, false);
}

function highlightSearchItem(drop) {
    if (!drop) return;
    const items = drop.querySelectorAll('.dropdown-item-anim');
    items.forEach((el, idx) => {
        const isActive = idx === activeSearchIdx;
        el.classList.toggle('bg-[#1f1f26]', isActive);
        el.classList.toggle('border-l-2', isActive);
        el.classList.toggle('border-[#d7f70c]', isActive);
        if (isActive) el.scrollIntoView({ block: 'nearest' });
    });
}

function clearSearch() {
    clearTimeout(searchTimeout);
    State.search = '';
    firstSearchMatch = null;
    searchMatches = [];
    activeSearchIdx = -1;
    const shortcutHint = document.getElementById('searchShortcutHint');
    if (shortcutHint && document.activeElement !== DOM.searchInputs[0]) shortcutHint.classList.remove('hidden');
    DOM.searchInputs.forEach(input => { if (input) input.value = ''; });
    DOM.clearBtns.forEach(btn => { if (btn) btn.classList.add('hidden'); });
    DOM.dropdowns.forEach(drop => { if (drop) drop.classList.add('hidden'); });
    renderAgents(false, false);
}

function updateDropdownUI(query) {
    const normQuery = normalizeSearchStr(query.trim());
    const isEn = currentLang === 'en';
    firstSearchMatch = null;
    searchMatches = [];
    activeSearchIdx = -1;

    let filteredAgents = normQuery
        ? agentsData.filter(a =>
            normalizeSearchStr(a.name).includes(normQuery) ||
            normalizeSearchStr(tAgentName(a.name)).includes(normQuery) ||
            (a.name === 'Sunbringer' && "dame de l'aurore".includes(normQuery)) ||
            (a.name === 'Jane' && 'jane doe'.includes(normQuery))
          )
        : [...agentsData];
    filteredAgents.sort((a, b) => tAgentName(a.name).localeCompare(tAgentName(b.name)));

    let matchedDiscs = [];
    let matchedEngines = [];

    if (normQuery.length >= 2) {
        if (searchDiscsCache) {
            Object.entries(searchDiscsCache).forEach(([key, disc]) => {
                const nameFr = disc.name?.fr || '';
                const nameEn = disc.name?.en || key;
                if (normalizeSearchStr(nameFr).includes(normQuery) || normalizeSearchStr(nameEn).includes(normQuery) || normalizeSearchStr(key).includes(normQuery)) {
                    matchedDiscs.push({
                        key,
                        displayName: (isEn ? nameEn : nameFr) || nameEn,
                        img: disc.img
                    });
                }
            });
            matchedDiscs = matchedDiscs.slice(0, 5);
        }
        if (searchEnginesCache) {
            Object.entries(searchEnginesCache).forEach(([key, eng]) => {
                const nameFr = eng.name?.fr || '';
                const nameEn = eng.name?.en || key;
                if (normalizeSearchStr(nameFr).includes(normQuery) || normalizeSearchStr(nameEn).includes(normQuery) || normalizeSearchStr(key).includes(normQuery)) {
                    matchedEngines.push({
                        key,
                        displayName: (isEn ? nameEn : nameFr) || nameEn,
                        img: (eng.img || '').replace('.png', '.webp'),
                        rank: eng.rank || 'S',
                        specialty: eng.specialty || ''
                    });
                }
            });
            matchedEngines = matchedEngines.slice(0, 5);
        }
    }

    searchMatches = [
        ...filteredAgents.map(a => ({ type: 'agent', key: a.name })),
        ...matchedDiscs.map(d => ({ type: 'disc', key: d.key })),
        ...matchedEngines.map(e => ({ type: 'engine', key: e.key }))
    ];
    firstSearchMatch = searchMatches[0] || null;

    let sectionsHTML = '';
    let animIndex = 0;

    const kbAttrs = `role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"`;

    if (filteredAgents.length > 0) {
        if (normQuery.length >= 2 && (matchedDiscs.length > 0 || matchedEngines.length > 0)) {
            sectionsHTML += `<div class="px-3 py-1.5 bg-[#09090b] text-[9px] font-black uppercase tracking-widest text-zinc-500">Agents (${filteredAgents.length})</div>`;
        }
        sectionsHTML += filteredAgents.map((agent) => {
            const iconFile = (iconMap[agent.element] || 'physique.webp').replace(/\.png$/i, '.webp');
            const delay = Math.min((animIndex++) * 12, 180);
            const displayName = tAgentName(agent.name);
            const highlightedName = highlightSearchMatch(displayName, normQuery);
            return `
            <div ${kbAttrs} class="dropdown-item-anim flex items-center justify-between gap-3 p-3 hover:bg-[#18181c] cursor-pointer transition-colors group" style="animation-delay: ${delay}ms" onclick="window.triggerSearchSelect('${agent.name.replace(/'/g, "\\'")}')">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-lg bg-[#121212] border border-zinc-700/80 group-hover:border-[#d7f70c] overflow-hidden flex-shrink-0 relative shadow-inner transition-colors"><img src="assets/Agents/${encodeURIComponent(agent.name)}.webp" width="38" height="38" style="width:38px;height:38px" loading="lazy" decoding="async" data-fallback-letter="${agent.name.charAt(0)}" data-fallback-color="ffffff" class="object-cover object-top group-hover:scale-110 transition-transform duration-300"></div>
                    <div class="flex flex-col min-w-0"><span class="text-white text-xs font-black tracking-wider group-hover:text-[#d7f70c] transition-colors uppercase truncate">${highlightedName}</span><div class="flex items-center gap-1.5 mt-0.5"><img src="assets/Icone/${iconFile}" width="14" height="14" loading="lazy" decoding="async" class="w-3.5 h-3.5 object-contain opacity-80"><span class="text-zinc-500 text-[9px] uppercase font-bold tracking-widest">${tTerm(agent.element)}</span></div></div>
                </div>
                <svg class="w-4 h-4 text-zinc-600 group-hover:text-[#d7f70c] group-hover:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
            </div>`;
        }).join('');
    }

    if (matchedDiscs.length > 0) {
        const discHeader = isEn ? 'Drive Discs' : 'Disques de poussée';
        sectionsHTML += `<div class="px-3 py-1.5 bg-[#09090b] text-[9px] font-black uppercase tracking-widest text-[#d7f70c]">${discHeader} (${matchedDiscs.length})</div>`;
        sectionsHTML += matchedDiscs.map(disc => {
            const delay = Math.min((animIndex++) * 12, 180);
            const jsSafeKey = disc.key.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const highlightedDisc = highlightSearchMatch(disc.displayName, normQuery);
            return `
            <div ${kbAttrs} class="dropdown-item-anim flex items-center justify-between gap-3 p-3 hover:bg-[#18181c] cursor-pointer transition-colors group" style="animation-delay: ${delay}ms" onclick="window.triggerSearchItemSelect('disc', '${jsSafeKey}')">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-full bg-black border border-zinc-700/80 group-hover:border-[#d7f70c] overflow-hidden flex-shrink-0 relative shadow-inner transition-colors"><img src="assets/Disque/${disc.img}" width="38" height="38" style="width:38px;height:38px" loading="lazy" decoding="async" class="object-cover group-hover:scale-110 transition-transform duration-300"></div>
                    <div class="flex flex-col min-w-0">
                        <span class="text-white text-xs font-black tracking-wider group-hover:text-[#d7f70c] transition-colors uppercase truncate">${highlightedDisc}</span>
                        <span class="text-zinc-500 text-[9px] uppercase font-bold tracking-widest mt-0.5">${isEn ? 'Drive Disc Set' : 'Set de disques'}</span>
                    </div>
                </div>
                <svg class="w-4 h-4 text-zinc-600 group-hover:text-[#d7f70c] group-hover:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
            </div>`;
        }).join('');
    }

    if (matchedEngines.length > 0) {
        const engHeader = isEn ? 'W-Engines' : 'Moteurs-Ampli';
        sectionsHTML += `<div class="px-3 py-1.5 bg-[#09090b] text-[9px] font-black uppercase tracking-widest text-[#d7f70c]">${engHeader} (${matchedEngines.length})</div>`;
        sectionsHTML += matchedEngines.map(eng => {
            const delay = Math.min((animIndex++) * 12, 180);
            const jsSafeKey = eng.key.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const rankColor = eng.rank === 'S' ? '#eab308' : (eng.rank === 'A' ? '#a855f7' : '#3b82f6');
            const highlightedEng = highlightSearchMatch(eng.displayName, normQuery);
            return `
            <div ${kbAttrs} class="dropdown-item-anim flex items-center justify-between gap-3 p-3 hover:bg-[#18181c] cursor-pointer transition-colors group" style="animation-delay: ${delay}ms" onclick="window.triggerSearchItemSelect('engine', '${jsSafeKey}')">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-lg bg-black border border-zinc-700/80 group-hover:border-[#d7f70c] overflow-hidden flex-shrink-0 relative shadow-inner transition-colors p-0.5"><img src="assets/W-Engine/${eng.img}" width="34" height="34" style="width:34px;height:34px" loading="lazy" decoding="async" class="object-contain group-hover:scale-110 transition-transform duration-300"></div>
                    <div class="flex flex-col min-w-0">
                        <span class="text-white text-xs font-black tracking-wider group-hover:text-[#d7f70c] transition-colors uppercase truncate">${highlightedEng}</span>
                        <div class="flex items-center gap-1.5 mt-0.5">
                            <span class="text-[9px] font-black uppercase" style="color: ${rankColor};">${isEn ? 'Rank' : 'Rang'} ${eng.rank}</span>
                            ${eng.specialty ? `<span class="text-zinc-600 text-[9px]">•</span><span class="text-zinc-500 text-[9px] uppercase font-bold tracking-widest">${tTerm(eng.specialty)}</span>` : ''}
                        </div>
                    </div>
                </div>
                <svg class="w-4 h-4 text-zinc-600 group-hover:text-[#d7f70c] group-hover:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
            </div>`;
        }).join('');
    }

    const noResultText = isEn ? 'No signal found' : 'Aucun signal trouvé';
    const html = sectionsHTML || `<div class="p-5 text-zinc-500 text-xs text-center italic font-bold">${noResultText}</div>`;

    const activeDrop = window.innerWidth >= 768 ? DOM.dropdowns[0] : DOM.dropdowns[1];
    if (activeDrop) activeDrop.innerHTML = html;
}

window.triggerSearchSelect = function(agentName) {
    clearTimeout(searchTimeout);
    DOM.dropdowns.forEach(drop => { if (drop) drop.classList.add('hidden'); });
    DOM.searchInputs.forEach(input => { if (input) input.blur(); });
    window.openAgentDetail(agentName);
};

window.triggerSearchItemSelect = function(type, key) {
    DOM.dropdowns.forEach(drop => { if (drop) drop.classList.add('hidden'); });
    DOM.searchInputs.forEach(input => { if (input) input.blur(); });
    clearSearch();
    if (type === 'disc' && typeof window.showDiscTooltip === 'function') {
        window.showDiscTooltip(key);
    } else if (type === 'engine' && typeof window.showEngineTooltip === 'function') {
        window.showEngineTooltip(key);
    }
};

// ==========================================
// 6. FAVORIS
// ==========================================
function updateFavBadges() { document.querySelectorAll('.fav-count-badge').forEach(badge => { badge.textContent = State.favorites.length; }); }

function initFavorites() {
    updateFavBadges();
    const favButtons = document.querySelectorAll('.favorite-filter-btn');
    favButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            State.showFavorites = !State.showFavorites;
            favButtons.forEach(b => {
                const svg = b.querySelector('svg');
                if (State.showFavorites) {
                    b.classList.replace('border-zinc-800', 'border-red-500'); b.classList.replace('text-zinc-400', 'text-white'); b.classList.add('bg-red-500/10'); if (svg) svg.classList.add('text-red-500');
                } else {
                    b.classList.replace('border-red-500', 'border-zinc-800'); b.classList.replace('text-white', 'text-zinc-400'); b.classList.remove('bg-red-500/10'); if (svg) svg.classList.remove('text-red-500');
                }
            });
            renderAgents(); scrollToTop();
            if (btn.closest('#mobileFilterModal')) {
                window.closeModal('mobileFilterModal');
            }
        });
    });
}

function updateModalFavoriteButton(agentName, animate = false) {
    const btn = document.getElementById('favAgentModalBtn');
    if (!btn || !agentName) return;

    const isFav = State.favorites.includes(agentName);
    const displayName = tAgentName(agentName);
    const isEn = currentLang === 'en';
    const label = isFav
        ? (isEn ? `Remove ${displayName} from favorites (F)` : `Retirer ${displayName} des favoris (F)`)
        : (isEn ? `Add ${displayName} to favorites (F)` : `Ajouter ${displayName} aux favoris (F)`);

    btn.classList.toggle('is-fav', isFav);
    btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);

    btn.classList.remove('anim-pop', 'anim-unpop');
    if (animate) {
        void btn.offsetWidth; // Force le recalcul pour rejouer l'animation immédiatement
        btn.classList.add(isFav ? 'anim-pop' : 'anim-unpop');
    }
}

window.toggleFavorite = function(btn, agentName, event) {
    if (event) event.stopPropagation();
    if (!agentName) return;

    const wasFav = State.favorites.includes(agentName);
    if (wasFav) {
        State.favorites = State.favorites.filter(f => f !== agentName);
    } else {
        State.favorites.push(agentName);
    }
    const isNowFav = !wasFav;

    try { localStorage.setItem('zzz_favorites', JSON.stringify(State.favorites)); } catch (e) {}
    updateFavBadges();

    const cardObj = DOM.agentCards.find(c => c.agent.name === agentName);
    const targetBtn = btn || (cardObj && cardObj.el.querySelector('button.group\\/fav'));
    const svg = targetBtn && targetBtn.querySelector('svg');
    if (targetBtn) {
        targetBtn.classList.toggle('border-red-500/60', isNowFav);
        targetBtn.classList.toggle('bg-[#1a080a]/95', isNowFav);
        targetBtn.classList.toggle('opacity-100', isNowFav);
        targetBtn.classList.toggle('border-zinc-700/80', !isNowFav);
        targetBtn.classList.toggle('bg-[#111]/90', !isNowFav);
        targetBtn.classList.toggle('opacity-80', !isNowFav);
        targetBtn.setAttribute('aria-pressed', isNowFav ? 'true' : 'false');
        targetBtn.setAttribute('aria-label', getCardFavAriaLabel(tAgentName(agentName), isNowFav));
    }
    if (svg) {
        svg.classList.toggle('text-red-500', isNowFav);
        svg.classList.toggle('fill-red-500', isNowFav);
        svg.classList.toggle('text-zinc-400', !isNowFav);
        svg.classList.toggle('fill-none', !isNowFav);
        if (isNowFav && btn) {
            svg.classList.remove('grid-fav-pop');
            void svg.offsetWidth;
            svg.classList.add('grid-fav-pop');
        }
    }

    if (State.showFavorites) {
        renderAgents();
    }

    if (State.currentAgent === agentName) {
        updateModalFavoriteButton(agentName, !btn);
    }
};

window.toggleCurrentAgentFavorite = function(event) {
    if (event) event.stopPropagation();
    const agentName = State.currentAgent || (State.modalIndex !== -1 ? State.filteredAgents[State.modalIndex]?.name : null);
    if (!agentName) return;
    window.toggleFavorite(null, agentName, event);
};

// ==========================================
// 7. FACTIONS
// ==========================================
const factionTranslations = {
    "Lièvres rusés": "Cunning Hares",
    "Usines Belobog": "Belobog Heavy Industries",
    "Société d'entretien Victoria": "Victoria Housekeeping Co.",
    "Fils de Calydon": "Sons of Calydon",
    "Section 6": "Hollow Special Operations Section 6",
    "Escouade Obole": "Obol Squad",
    "Division de l'Ordre urbain": "Metropolitan Order Division",
    "Équipe d'intervention spéciale des Enquêtes criminelles": "C.I.S.R.T.",
    "Étoiles de la Lyre": "Stars of Lyra",
    "Forces de défense - Escouade Argent": "Defense Force - Silver Squad",
    "Oiseaux-moqueurs": "Mockingbirds",
    "Cimes de Yunkui": "Yunkui Summit",
    "Maison hantée": "Spook Shack",
    "Autorité de conformité Krampus": "Krampus Compliance Authority",
    "Anges de l'illusion": "Angels of Delusion",
    "Département de stratégie externe": "External Strategy Department",
    "Département de la patrouille aérienne": "Airspace Patrol Department",
    "Entente de Dayat": "Void Hunters",
    "Phaéthon": "Phaethon",
    "Atelier Flint": "Flint Workshop",
    "Royaume inconnu": "Unknown Realm",
    "Roscaelifer": "Roscaelifer",
    "Ridu Times": "Ridu Times"
};

window.translateFactionName = function(rawFaction) {
    if (!rawFaction) return '';
    if (rawFaction === "Équipe d'intervention spéciale des Enquêtes criminelles") {
        return currentLang === 'en' ? "C.I.S.R.T. (N.E.P.S.)" : "Section spéciale N.E.P.S.";
    }
    return (currentLang === 'en' && factionTranslations[rawFaction]) ? factionTranslations[rawFaction] : rawFaction;
};

let modalFactionsRendered = false;
let lastModalFactionsCols = 0;

function generateFactionCardHTML(faction, isSidebar, index = 0) {
    const imgPath = `assets/Faction/${encodeURIComponent(faction)}.webp`;
    const fbCode = faction.substring(0, 3).toUpperCase();
    const kbAttrs = `role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"`;

    const isEn = currentLang === 'en';
    let displayName = faction;
    if (isEn && factionTranslations[faction]) {
        displayName = factionTranslations[faction];
    }

    let subName = '';
    if (faction === "Équipe d'intervention spéciale des Enquêtes criminelles") {
        displayName = "N.E.P.S.";
        subName = isEn ? "Special Response Team" : "Équipe d'intervention spéciale";
    }

    if (isSidebar) {
        const isActive = State.faction === faction;
        const safeAttr = faction.replace(/"/g, '&quot;');
        const safeJs = faction.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

        return `
        <div class="hidden md:block">
            <div data-faction-card="${safeAttr}" class="faction-box sb-fac-card cursor-pointer group${isActive ? ' active' : ''}" onclick="window.setFactionFilter('${safeJs}')">
                <span class="sb-fac-ico">
                    <img src="${imgPath}" width="24" height="24" loading="lazy" decoding="async" alt="" data-fallback-letter="${fbCode}" data-fallback-color="d7f70c">
                </span>
                <span class="flex flex-col justify-center min-w-0 flex-1">
                    <span class="sb-fac-name">${displayName}</span>
                    ${subName ? `<span class="sb-fac-sub">${subName}</span>` : ''}
                </span>
                <span class="sb-fac-chv" aria-hidden="true">${isActive ? '✓' : '›'}</span>
            </div>
        </div>`;
    } else {
        const agentCount = agentsData.filter(a => a.faction === faction).length;
        const isActive = State.faction === faction;
        const cardBorder = isActive ? 'border-[#d7f70c] shadow-[0_0_25px_rgba(215,247,12,0.18)]' : 'border-zinc-800';
        const badgeStyle = isActive ? 'border-[#d7f70c] text-[#d7f70c] bg-[#d7f70c]/10' : 'border-zinc-700/80 text-zinc-400 bg-black/80 group-hover:border-yellow-400/60 group-hover:text-white';

        return `
        <div ${kbAttrs} class="bg-[#121212] border-2 ${cardBorder} rounded-2xl sm:rounded-[2rem] p-3 sm:p-6 flex flex-col items-center justify-start gap-3 sm:gap-6 cursor-pointer hover:border-yellow-400 hover:-translate-y-2 transition-all duration-300 group shadow-lg sm:shadow-2xl relative overflow-hidden h-full" onclick="window.setFactionFilter('${faction.replace(/'/g, "\\'")}', true)">
            <div class="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 border ${badgeStyle} px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black tracking-wider uppercase z-20 transition-colors">
                ${agentCount}
            </div>
            <div class="fm-card-icon w-20 h-20 sm:w-32 sm:h-32 md:w-48 md:h-48 transition-all duration-500 group-hover:scale-110 relative z-10 flex-shrink-0 flex items-center justify-center mt-1 sm:mt-0">
                <img src="${imgPath}" width="192" height="192" loading="lazy" decoding="async" alt="${faction}" data-fallback-letter="${fbCode}" data-fallback-color="d7f70c" class="w-full h-full object-contain">
            </div>
            <div class="fm-card-label mt-auto bg-black/80 px-2 py-2.5 sm:px-5 sm:py-3 rounded-xl text-[9px] sm:text-xs md:text-sm font-black w-full text-center border ${isActive ? 'border-[#d7f70c] text-[#d7f70c]' : 'border-zinc-800 text-zinc-300'} group-hover:border-yellow-400 shadow-inner group-hover:text-yellow-400 transition-colors duration-300 uppercase tracking-wider relative z-10 flex flex-col justify-center items-center">
                ${displayName}${subName ? `<span class="block text-[7.5px] sm:text-[10px] text-zinc-500 mt-1 leading-tight">${subName}</span>` : ''}
            </div>
        </div>`;
    }
}

// Contrôleur du Marquee Hybride (défilement doux + molette au survol + masquage auto laptop)
const HybridMarquee = {
    rafId: null,
    offset: 0,
    hover: false,
    lastTs: 0,
    bound: false
};

function stopHybridMarquee() {
    if (HybridMarquee.rafId) {
        cancelAnimationFrame(HybridMarquee.rafId);
        HybridMarquee.rafId = null;
    }
}

function applyHybridMarqueeTransform() {
    if (document.body.classList.contains('disc-modal-open')) return;
    const track = document.getElementById('sidebarFactionsList');
    if (!track) return;
    const half = track.scrollHeight / 2;
    if (half <= 0) return;
    HybridMarquee.offset = ((HybridMarquee.offset % half) + half) % half;
    track.style.transform = `translate3d(0, ${-HybridMarquee.offset}px, 0)`;
}

function bindHybridMarqueeEvents() {
    if (HybridMarquee.bound) return;
    const wrap = document.getElementById('sidebarMarqueeWrapper');
    if (!wrap) return;
    HybridMarquee.bound = true;

    wrap.addEventListener('mouseenter', () => { HybridMarquee.hover = true; });
    wrap.addEventListener('mouseleave', () => {
        HybridMarquee.hover = false;
        HybridMarquee.lastTs = performance.now();
    });
    wrap.addEventListener('wheel', (e) => {
        if (wrap.classList.contains('sidebar-marquee-hidden')) return;
        e.preventDefault();
        HybridMarquee.offset += e.deltaY * 0.6;
        applyHybridMarqueeTransform();
    }, { passive: false });

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) HybridMarquee.lastTs = performance.now();
    });
}

function startHybridMarqueeLoop() {
    stopHybridMarquee();
    const wrap = document.getElementById('sidebarMarqueeWrapper');
    const track = document.getElementById('sidebarFactionsList');
    if (!wrap || !track || wrap.classList.contains('sidebar-marquee-hidden') || window.innerWidth < 768) return;

    bindHybridMarqueeEvents();
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    HybridMarquee.lastTs = performance.now();

    const tick = (now) => {
        const dt = Math.min(50, Math.max(0, now - HybridMarquee.lastTs));
        HybridMarquee.lastTs = now;
        const paused = HybridMarquee.hover || reducedMotion || document.hidden || document.body.classList.contains('modal-open');
        if (!paused) {
            HybridMarquee.offset += (dt / 1000) * 24;
            applyHybridMarqueeTransform();
        }
        HybridMarquee.rafId = requestAnimationFrame(tick);
    };
    HybridMarquee.rafId = requestAnimationFrame(tick);
}

function syncHybridMarqueeLayout() {
    if (document.body.classList.contains('disc-modal-open')) {
        stopHybridMarquee();
        return;
    }
    const wrap = document.getElementById('sidebarMarqueeWrapper');
    const aside = document.getElementById('desktopSidebar');
    const topEl = document.getElementById('sidebarFiltersTop');
    const botEl = document.getElementById('sidebarBottom');
    if (!wrap || !aside || !topEl || !botEl) return;

    if (window.innerWidth < 768) {
        stopHybridMarquee();
        return;
    }

    const availH = aside.clientHeight - topEl.offsetHeight - botEl.offsetHeight;
    if (availH < 92) {
        wrap.classList.add('sidebar-marquee-hidden');
        stopHybridMarquee();
    } else {
        wrap.classList.remove('sidebar-marquee-hidden');
        const list = document.getElementById('sidebarFactionsList');
        if (list && list.children.length > 0 && !HybridMarquee.rafId) {
            applyHybridMarqueeTransform();
            startHybridMarqueeLoop();
        }
    }
}

function syncSidebarFactionActiveState() {
    const list = document.getElementById('sidebarFactionsList');
    if (!list) return;
    list.querySelectorAll('[data-faction-card]').forEach(btn => {
        const isActive = Boolean(State.faction && btn.getAttribute('data-faction-card') === State.faction);
        btn.classList.toggle('active', isActive);
        const chv = btn.querySelector('.sb-fac-chv');
        if (chv) chv.textContent = isActive ? '✓' : '›';
    });
}

function renderFactions() {
    if (window.innerWidth >= 768) {
        const sidebarList = document.getElementById('sidebarFactionsList');
        if (sidebarList && factionsData.length > 0) {
            stopHybridMarquee();
            const sidebarHTML = factionsData.map((f, idx) => generateFactionCardHTML(f, true, idx)).join('');
            sidebarList.innerHTML = sidebarHTML + sidebarHTML;
            requestAnimationFrame(() => {
                syncHybridMarqueeLayout();
                if (!document.getElementById('sidebarMarqueeWrapper')?.classList.contains('sidebar-marquee-hidden')) {
                    applyHybridMarqueeTransform();
                    startHybridMarqueeLoop();
                }
            });
        }
    }
    if (modalFactionsRendered) {
        window.renderModalFactions(true);
    }
}

function getModalFactionsColumns() {
    const w = window.innerWidth;
    if (w >= 1024) return 5;
    if (w >= 768) return 4;
    if (w >= 640) return 3;
    return 2;
}

function generateEmptyFactionCardHTML() {
    return `
    <div aria-hidden="true" class="bg-[#121212]/70 border-2 border-zinc-800/70 rounded-2xl sm:rounded-[2rem] p-3 sm:p-6 flex flex-col items-center justify-start gap-3 sm:gap-6 select-none pointer-events-none shadow-inner relative overflow-hidden h-full">
        <div class="fm-card-icon w-20 h-20 sm:w-32 sm:h-32 md:w-48 md:h-48 relative z-10 flex-shrink-0 flex items-center justify-center mt-1 sm:mt-0">
            <img src="assets/Faction/unknown.webp" width="192" height="192" loading="lazy" decoding="async" alt="" class="w-full h-full object-contain opacity-75">
        </div>
        <div class="fm-card-label mt-auto bg-black/50 px-2 py-2.5 sm:px-5 sm:py-3 rounded-xl text-[9px] sm:text-xs md:text-sm font-black w-full text-center border border-zinc-800/70 text-zinc-600 uppercase tracking-widest relative z-10 flex flex-col justify-center items-center">
            EMPTY
        </div>
    </div>`;
}

// Génère la grille de la modale uniquement au clic (avec remplissage UNKNOWN en fin de ligne)
window.renderModalFactions = function(force = false) {
    if (modalFactionsRendered && !force) return;
    const modalGrid = document.getElementById('modalFactionsGrid');
    if (modalGrid && factionsData.length > 0) {
        const cols = getModalFactionsColumns();
        lastModalFactionsCols = cols;
        const emptyCount = (cols - (factionsData.length % cols)) % cols;
        const cardsHTML = factionsData.map(f => generateFactionCardHTML(f, false)).join('');
        const emptyHTML = Array.from({ length: emptyCount }, () => generateEmptyFactionCardHTML()).join('');
        modalGrid.innerHTML = cardsHTML + emptyHTML;
        modalFactionsRendered = true;
    }
};

window.setFactionFilter = function(faction, fromModal = false, isLangSwitch = false) {
    if (!isLangSwitch && State.faction === faction) {
        State.faction = null;
        document.querySelectorAll('.active-faction-tag').forEach(t => { t.classList.add('hidden'); t.classList.remove('flex'); });
        syncSidebarFactionActiveState();
        syncHybridMarqueeLayout();
        if (fromModal) window.closeModal('factionModal');
        renderAgents();
        scrollToTop();
        return;
    }
    if (!isLangSwitch) State.faction = faction;
    const tags = document.querySelectorAll('.active-faction-tag');
    const nameLabels = document.querySelectorAll('.active-faction-name');

    const isEn = currentLang === 'en';
    let labelText = faction;
    if (isEn && factionTranslations[faction]) {
        labelText = factionTranslations[faction];
    }
    if (faction === "Équipe d'intervention spéciale des Enquêtes criminelles") {
        labelText = "N.E.P.S.";
    }

    nameLabels.forEach(nl => nl.textContent = labelText);
    tags.forEach(t => { t.classList.remove('hidden'); t.classList.add('flex'); });
    syncSidebarFactionActiveState();
    syncHybridMarqueeLayout();

    if (fromModal) window.closeModal('factionModal');
    if (!isLangSwitch) { renderAgents(); scrollToTop(); }
};

document.querySelectorAll('.clear-faction-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation(); State.faction = null;
        document.querySelectorAll('.active-faction-tag').forEach(t => { t.classList.add('hidden'); t.classList.remove('flex'); });
        syncSidebarFactionActiveState();
        syncHybridMarqueeLayout();
        renderAgents(); scrollToTop();
    });
});

// ==========================================
// 8. GRILLE DES AGENTS (ZÉRO REFLOW)
// ==========================================
const versionLabels = {
    'V3': '3.0 — 3.X',
    'V2': '2.0 — 2.8',
    'V1': '1.0 — 1.7'
};

window.removeSingleFilter = function(type) {
    if (type === 'element') {
        State.filters.element = 'All';
        document.querySelectorAll('.filter-elem-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-filter') === 'All'));
    } else if (type === 'role') {
        State.filters.role = 'All';
        document.querySelectorAll('.filter-role-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-role') === 'All'));
    } else if (type === 'version') {
        State.filters.version = 'All';
        document.querySelectorAll('.filter-version-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-version') === 'All'));
    } else if (type === 'rank') {
        State.filters.rank = 'All';
        document.querySelectorAll('.filter-rank-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-rank') === 'All'));
    } else if (type === 'faction') {
        State.faction = null;
        document.querySelectorAll('.active-faction-tag').forEach(t => { t.classList.add('hidden'); t.classList.remove('flex'); });
        syncSidebarFactionActiveState();
        syncHybridMarqueeLayout();
    } else if (type === 'favorites') {
        State.showFavorites = false;
        document.querySelectorAll('.favorite-filter-btn').forEach(b => {
            const svg = b.querySelector('svg');
            b.classList.replace('border-red-500', 'border-zinc-800');
            b.classList.replace('text-white', 'text-zinc-400');
            b.classList.remove('bg-red-500/10');
            if (svg) svg.classList.remove('text-red-500');
        });
    } else if (type === 'search') {
        clearSearch();
        return;
    }
    renderAgents();
    scrollToTop();
};

function updateActiveFiltersBar(hasAnyActiveFilter) {
    const bar = document.getElementById('activeFiltersBar');
    const chipsContainer = document.getElementById('activeFiltersChips');
    if (!bar || !chipsContainer) return;

    if (!hasAnyActiveFilter) {
        bar.classList.add('hidden');
        bar.classList.remove('flex');
        chipsContainer.innerHTML = '';
        return;
    }

    const chips = [];
    const makeChip = (label, type, color = '#d7f70c', iconHtml = '') => `
        <button onclick="window.removeSingleFilter('${type}')" class="inline-flex items-center gap-1.5 bg-[#121215] hover:bg-[#1c1c21] text-white border px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer group" style="border-color: color-mix(in srgb, ${color} 45%, #27272a);">
            ${iconHtml}
            <span>${label}</span>
            <svg class="w-3 h-3 text-zinc-500 group-hover:text-white transition-colors ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>`;

    if (State.filters.element !== 'All') {
        const c = colorMap[State.filters.element] || '#d7f70c';
        const icon = (iconMap[State.filters.element] || 'physique.webp').replace(/\.png$/i, '.webp');
        chips.push(makeChip(tTerm(State.filters.element), 'element', c, `<img src="assets/Icone/${icon}" class="w-3.5 h-3.5 object-contain">`));
    }
    if (State.filters.role !== 'All') {
        chips.push(makeChip(tTerm(State.filters.role), 'role', '#d7f70c', `<img src="assets/Rôles/${State.filters.role}.webp" class="w-3.5 h-3.5 object-contain">`));
    }
    if (State.filters.version !== 'All') {
        chips.push(makeChip(versionLabels[State.filters.version] || State.filters.version, 'version', '#d7f70c'));
    }
    if (State.filters.rank !== 'All') {
        const isS = State.filters.rank === 'S';
        const rankColor = isS ? '#facc15' : '#c084fc';
        const rankLabel = currentLang === 'en' ? (isS ? 'S-Rank' : 'A-Rank') : (isS ? 'Rang S' : 'Rang A');
        chips.push(makeChip(rankLabel, 'rank', rankColor, `<span class="sb-rank-glyph is-${isS ? 's' : 'a'} is-chip" aria-hidden="true"></span>`));
    }
    if (State.faction) {
        let fName = (currentLang === 'en' && factionTranslations[State.faction]) ? factionTranslations[State.faction] : State.faction;
        if (State.faction === "Équipe d'intervention spéciale des Enquêtes criminelles") fName = "N.E.P.S.";
        chips.push(makeChip(fName, 'faction', '#eab308'));
    }
    if (State.showFavorites) {
        const favLbl = currentLang === 'en' ? 'Favorites' : 'Favoris';
        chips.push(makeChip(favLbl, 'favorites', '#ef4444', `<svg class="w-3 h-3 text-red-500 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`));
    }
    if (State.search.length > 0) {
        const safeSearch = State.search.replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
        chips.push(makeChip(`"${safeSearch}"`, 'search', '#d7f70c'));
    }

    chipsContainer.innerHTML = chips.join('');
    bar.classList.remove('hidden');
    bar.classList.add('flex');
}

function buildInitialGrid() {
    DOM.grid.innerHTML = ''; 
    let currentV = '';
    let finalHTML = '';
    
    agentsData.forEach((agent, index) => {
        const v = agent.version || 'Inconnu';
        if (v !== currentV) {
            currentV = v;
            const vLabel = versionLabels[v] || v.replace('V', '');
            finalHTML += `
            <div class="version-separator col-span-full relative mt-10 first:mt-2 mb-6 flex items-center justify-center hidden" data-version="${v}">
                <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div class="w-[90%] md:w-[70%] h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent relative overflow-hidden">
                        <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-[#d7f70c]/70 to-transparent -translate-x-full laser-beam"></div>
                    </div>
                </div>
                <div class="relative bg-[#0b0b0e] px-6 py-2.5 border border-zinc-800 rounded-full flex items-center gap-3.5 shadow-[0_10px_30px_rgba(0,0,0,0.85)] z-10 cursor-default">
                    <span class="w-2 h-2 bg-[#d7f70c] rounded-full shadow-[0_0_8px_#d7f70c]"></span>
                    <span class="font-display font-black italic text-base sm:text-xl tracking-[0.22em] text-white uppercase">Version <span class="text-[#d7f70c]">${vLabel}</span></span>
                    <span class="version-count-badge bg-[#16161a] border border-zinc-700/80 text-zinc-300 text-[10px] font-black px-2 py-0.5 rounded-md">0</span>
                </div>
            </div>`;
        }
        finalHTML += createCardHTML(agent, Boolean(agent.isNew), index);
    });
    
    DOM.grid.innerHTML = finalHTML;
    
    DOM.agentCards = Array.from(DOM.grid.querySelectorAll('.agent-card-container')).map((el, i) => ({
        el: el,
        agent: agentsData[i],
        version: agentsData[i].version || 'Inconnu'
    }));
    DOM.separators = Array.from(DOM.grid.querySelectorAll('.version-separator'));
    
    initCardHoverPreload();
    initLazyCardsObserver();
}

let lazyCardObserver = null;
function hydrateCardImage(cardEl) {
    const img = cardEl.querySelector('.agent-image[data-src]');
    if (img) {
        img.fetchPriority = 'low';
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        if (lazyCardObserver) lazyCardObserver.unobserve(cardEl);
    }
}

function initLazyCardsObserver() {
    if (!('IntersectionObserver' in window)) {
        DOM.agentCards.forEach(c => hydrateCardImage(c.el));
        return;
    }
    lazyCardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) hydrateCardImage(entry.target);
        });
    }, { root: DOM.scrollArea, rootMargin: '500px 0px' });

    DOM.agentCards.forEach((c, i) => {
        if (i >= INITIAL_EAGER_CARDS) lazyCardObserver.observe(c.el);
    });
}

function renderAgents(isInitial = false, animate = true) {
    if (!homeGridBuilt) {
        State.filteredAgents = [...agentsData];
        if (State.currentAgent) {
            State.modalIndex = State.filteredAgents.findIndex(a => a.name === State.currentAgent);
        }
        updateModalNavigation();
        return;
    }

    State.filteredAgents = []; 
    let visibleIndex = 0;
    const versionCounts = {};
    const isVersionModeAll = State.mode === 'versions' && State.filters.version === 'All';
    const normSearch = normalizeSearchStr(State.search);

    if (!isInitial && animate && DOM.grid) {
        DOM.grid.classList.remove('grid-filter-anim');
        void DOM.grid.offsetWidth;
        DOM.grid.classList.add('grid-filter-anim');
    }

    // 1. Filtrer en temps réel en combinant Élément + Rôle + Version + Rang (Zéro Reflow)
    DOM.agentCards.forEach((card) => {
        const agent = card.agent;
        const matchSearch = !normSearch
            || normalizeSearchStr(agent.name).includes(normSearch)
            || normalizeSearchStr(tAgentName(agent.name)).includes(normSearch)
            || (agent.name === 'Sunbringer' && "dame de l'aurore".includes(normSearch))
            || (agent.name === 'Jane' && 'jane doe'.includes(normSearch));
        const matchElem = State.filters.element === 'All' || filterGroups[State.filters.element]?.includes(agent.element);
        const matchRole = State.filters.role === 'All' || agent.role === State.filters.role;
        const matchVersion = State.filters.version === 'All' || agent.version === State.filters.version;
        const matchRank = State.filters.rank === 'All' || agent.rank === State.filters.rank;
        const matchFaction = !State.faction || agent.faction === State.faction; 
        const matchFav = !State.showFavorites || State.favorites.includes(agent.name);
        
        if (matchSearch && matchElem && matchRole && matchVersion && matchRank && matchFaction && matchFav) {
            State.filteredAgents.push(agent);
            versionCounts[card.version] = (versionCounts[card.version] || 0) + 1;
            
            if (!isInitial || visibleIndex < INITIAL_EAGER_CARDS) hydrateCardImage(card.el);
            card.el.classList.remove('hidden');
            visibleIndex++;
        } else {
            card.el.classList.add('hidden');
        }
    });

    // 1bis. Met à jour le compteur d'agents, les pastilles d'onglets, les en-têtes P5 et la barre de filtres actifs
    document.querySelectorAll('.active-agent-count').forEach(el => {
        el.textContent = State.filteredAgents.length === agentsData.length 
            ? `${agentsData.length}` 
            : `${State.filteredAgents.length} / ${agentsData.length}`;
    });
    document.querySelectorAll('[data-dot="element"]').forEach(d => d.classList.toggle('hidden', State.filters.element === 'All'));
    document.querySelectorAll('[data-dot="role"]').forEach(d => d.classList.toggle('hidden', State.filters.role === 'All'));
    document.querySelectorAll('[data-dot="version"]').forEach(d => d.classList.toggle('hidden', State.filters.version === 'All'));

    ['role', 'version', 'rank'].forEach(k => {
        const isAct = State.filters[k] !== 'All';
        document.querySelectorAll(`[data-sec-lbl="${k}"]`).forEach(el => el.classList.toggle('has-act', isAct));
        document.querySelectorAll(`[data-sec-clr="${k}"]`).forEach(el => el.classList.toggle('hidden', !isAct));
    });

    const hasAnyActiveFilter = State.filters.element !== 'All' || State.filters.role !== 'All' || State.filters.version !== 'All' || State.filters.rank !== 'All' || State.search.length > 0 || State.faction !== null || State.showFavorites;
    document.querySelectorAll('.reset-filters-btn').forEach(btn => {
        btn.classList.toggle('hidden', !hasAnyActiveFilter);
        btn.classList.toggle('inline-flex', hasAnyActiveFilter);
    });
    updateActiveFiltersBar(hasAnyActiveFilter);

    const hasDrawerFilter = State.filters.element !== 'All' || State.filters.role !== 'All' || State.filters.version !== 'All' || State.filters.rank !== 'All' || State.faction !== null || State.showFavorites;
    if (DOM.mobileFilterBtn) {
        DOM.mobileFilterBtn.classList.toggle('border-[#d7f70c]', hasDrawerFilter);
        DOM.mobileFilterBtn.classList.toggle('bg-[#d7f70c]/10', hasDrawerFilter);
        DOM.mobileFilterBtn.classList.toggle('border-zinc-800', !hasDrawerFilter);
        DOM.mobileFilterBtn.classList.toggle('bg-[#151515]', !hasDrawerFilter);
        const activeDot = document.getElementById('mobileFilterActiveDot');
        if (activeDot) activeDot.classList.toggle('hidden', !hasDrawerFilter);
    }

    // 2. Gérer les séparateurs de versions et leurs compteurs
    DOM.separators.forEach(sep => {
        const v = sep.getAttribute('data-version');
        const count = versionCounts[v] || 0;
        if (isVersionModeAll && count > 0) {
            const badge = sep.querySelector('.version-count-badge');
            if (badge) badge.textContent = count;
            sep.classList.remove('hidden');
        } else {
            sep.classList.add('hidden');
        }
    });

    // 3. Afficher ou cacher les modules externes
    if (State.filteredAgents.length > 0) {
        DOM.empty.classList.add('hidden'); DOM.empty.classList.remove('opacity-100'); 
    } else {
        const isFavEmpty = State.showFavorites && State.favorites.length === 0;
        const isEn = currentLang === 'en';
        const emptyTitle = DOM.empty.querySelector('[data-i18n="noSignal"]');
        const emptyDesc = DOM.empty.querySelector('[data-i18n="emptyStateDesc"]');
        if (emptyTitle) {
            emptyTitle.textContent = isFavEmpty
                ? (isEn ? 'No Favorites Yet' : 'Aucun Favori')
                : (isEn ? 'Signal Lost' : 'Signal Perdu');
        }
        if (emptyDesc) {
            emptyDesc.textContent = isFavEmpty
                ? (isEn ? 'Tap the heart on any agent card to pin your main squad here.' : "Clique sur le cœur d'un agent pour épingler ton escouade ici.")
                : (isEn ? 'No agent matches these criteria.' : 'Aucun agent ne correspond à ces critères.');
        }
        DOM.empty.classList.remove('hidden'); setTimeout(() => DOM.empty.classList.add('opacity-100'), 10); 
    }

    if (DOM.ascensionModule) {
        if (State.filteredAgents.length >= 12) {
            DOM.ascensionModule.classList.remove('hidden');
            setTimeout(() => {
                if (State.filteredAgents.length >= 12) DOM.ascensionModule.classList.add('opacity-100');
            }, 50);
        } else {
            DOM.ascensionModule.classList.remove('opacity-100');
            DOM.ascensionModule.classList.add('hidden');
        }
    }
    
    if (State.currentAgent) {
        State.modalIndex = State.filteredAgents.findIndex(a => a.name === State.currentAgent);
    }
    updateModalNavigation();
}

function createCardHTML(agent, isNew = false, index = 0) {
    const hexColor = colorMap[agent.element] || '#ffffff'; const cleanHex = hexColor.replace('#', ''); 
    const isFav = State.favorites.includes(agent.name); 
    const heartClass = isFav ? 'text-red-500 fill-red-500' : 'text-zinc-400 fill-none'; 
    const favBtnStateClass = isFav ? 'border-red-500/60 bg-[#1a080a]/95 opacity-100' : 'border-zinc-700/80 bg-[#111]/90 opacity-80';
    const displayName = tAgentName(agent.name);
    const roleLabel = tTerm(agent.role);

    // 1re carte en priorité haute (+2px pour le LCP), les 24 premières en priorité normale et decoding="sync" (zéro carré noir)
    const isLcpHero = index === 0;
    const imgPath = `assets/Agents/${encodeURIComponent(agent.name)}.webp`;
    const imgAttributes = isLcpHero
        ? `src="${imgPath}" loading="eager" fetchpriority="high" decoding="sync"`
        : (index < INITIAL_EAGER_CARDS
            ? `src="${imgPath}" loading="eager" decoding="sync"`
            : `src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-src="${imgPath}" decoding="async"`);

    const gradId = `zzz-new-grad-${index}`;
    const newRibbonHTML = isNew ? `
        <div class="zzz-new-badge" aria-hidden="true">
            <svg viewBox="0 0 86 36" class="zzz-new-svg" aria-hidden="true">
                <defs>
                    <linearGradient id="${gradId}" x1="6" y1="28" x2="76" y2="6" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stop-color="#ff9358"/>
                        <stop offset="48%" stop-color="#ffdd35"/>
                        <stop offset="100%" stop-color="#f2ff00"/>
                    </linearGradient>
                </defs>
                <g transform="skewX(-8)">
                    <path class="zzz-new-glyph" style="--i:0; fill: url(#${gradId}) !important;" d="M7 28V7h5.8l4.8 11.2V7h5.6v21h-5.6L12.6 16.8V28Z"/>
                    <path class="zzz-new-glyph" style="--i:1; fill: url(#${gradId}) !important;" d="M27.2 28V7h13.6v4.8h-7.8v3.2h6.6v4.6h-6.6v3.6h8.1V28Z"/>
                    <path class="zzz-new-glyph" style="--i:2; fill: url(#${gradId}) !important;" d="M44.5 7h5.6l1.9 11.8L54.3 7h4.6l2.3 11.8L63.1 7h5.5L64.4 28h-5.4l-2.4-11.2L54.2 28h-5.4Z"/>
                    <path class="zzz-new-glyph" style="--i:3; fill: url(#${gradId}) !important;" d="M72.2 7h6.4l-1 13.8h-4.4ZM72.6 22.8h5.4V28h-5.4Z"/>
                </g>
            </svg>
        </div>` : '';

    const encodedName = encodeURIComponent(agent.name);
    const jsSafeName = agent.name.replace(/'/g, "\\'");

    return `
    <div data-agent="${agent.name}" class="agent-card-container flex flex-col w-full group" style="--elem-color: ${hexColor};">
        <div class="agent-shape-wrapper w-full relative">
            <a href="/agents/${encodedName}/" onclick="window.handleAgentLinkClick(event, '${jsSafeName}')" class="agent-card-link">
                <div class="agent-shape-inner">
                    ${newRibbonHTML}
                    <div class="agent-role-badge" title="${roleLabel}">
                        <img src="assets/Rôles/${agent.role}.webp" alt="${roleLabel}" width="17" height="17" loading="eager" decoding="sync" class="w-4 h-4 sm:w-[17px] sm:h-[17px] object-contain opacity-95 group-hover:opacity-100">
                    </div>
                    <img ${imgAttributes} alt="${displayName}" data-fallback-letter="${agent.name.charAt(0)}" data-fallback-color="${cleanHex}" class="agent-image">
                    <div class="agent-portrait-fade" aria-hidden="true"></div>
                </div>
                <div class="agent-nameplate">
                    <span class="agent-name-text">${displayName}</span>
                </div>
            </a>
            <button type="button" onclick="window.toggleFavorite(this, '${jsSafeName}', event)" aria-pressed="${isFav ? 'true' : 'false'}" aria-label="${getCardFavAriaLabel(displayName, isFav)}" class="agent-fav-btn ${favBtnStateClass} group/fav"><svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors duration-300 ${heartClass} group-hover/fav:text-red-400" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg></button>
        </div>
    </div>`;
}

// ==========================================
// 9. MODALES ET NAVIGATION
// ==========================================

// --- Cache des splashs préchargés : nom -> { img, loaded } ---
// `loaded` est une promesse (qui ne rejette jamais) résolue quand l'image est téléchargée.
// On garde l'objet Image pour que le navigateur conserve le fichier en mémoire ;
// la taille est limitée aux derniers splashs demandés.
const SPLASH_CACHE_MAX = 16;
const SPLASH_FADE_OUT_MS = 70;        // fondu de sortie rapide de l'ancien splash
const SPLASH_DECODE_TIMEOUT_MS = 2500; // attente max du décodage avant de révéler quand même
const splashCache = new Map();
const guideAssetCache = new Map();
let openAgentToken = 0; // identifie la dernière ouverture de guide : ignore les réponses tardives
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function preloadGuideAssetsFromHTML(guideHTML) {
    const urls = [...guideHTML.matchAll(/src="([^"]+\.webp)"/g)].map(m => m[1]);
    return Promise.all(urls.map(url => {
        if (guideAssetCache.has(url)) return guideAssetCache.get(url).decoded;
        const img = new Image();
        img.decoding = 'sync';
        img.src = url;
        const decoded = img.decode
            ? img.decode().catch(() => {})
            : new Promise(r => { img.onload = img.onerror = r; });
        guideAssetCache.set(url, { img, decoded });
        if (guideAssetCache.size > 120) guideAssetCache.delete(guideAssetCache.keys().next().value);
        return decoded;
    }));
}

window.preloadSplash = function(agentName, isPriority = false, includeGuideAssets = true) {
    // Si écran mobile (< 768px), stoppe immédiatement sans rien télécharger
    if (window.innerWidth < 768) return Promise.resolve();
    const cached = splashCache.get(agentName);
    if (cached) {
        if (isPriority && cached.img) cached.img.fetchPriority = 'high';
        return cached.loaded;
    }

    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = isPriority ? 'high' : 'low';

    const loaded = new Promise(resolve => {
        img.onload = () => {
            if (img.decode) img.decode().catch(() => {}).finally(resolve);
            else resolve();
        };
        img.onerror = () => {
            splashCache.delete(agentName);
            resolve();
        };
    });
    img.src = `assets/splash/${encodeURIComponent(agentName)}.webp`;
    splashCache.set(agentName, { img, loaded });
    if (splashCache.size > SPLASH_CACHE_MAX) splashCache.delete(splashCache.keys().next().value);

    // En préchargement d'arrière-plan (survol PC ou voisins), attend la fin du splash avant de précharger tooltips & icônes
    if (!isPriority && includeGuideAssets) {
        loaded.then(() => {
            if (window.__ensureTooltips) window.__ensureTooltips();
            return loadGuideEngine().then(({ getGuideHTML }) => {
                const meta = agentsData.find(a => a.name === agentName);
                if (meta) return getGuideHTML(agentName, meta);
            });
        }).then(html => {
            if (html) preloadGuideAssetsFromHTML(html);
        }).catch(() => {});
    }

    return loaded;
};
async function loadSplashIntoModal(agentName, token, isDirectInitialLoad = false, shouldAnimateFadeOut = false) {
    const splashImg = document.getElementById('agentSplashImage');
    if (!splashImg || window.innerWidth < 768) return;

    const expectedSplash = `assets/splash/${encodeURIComponent(agentName)}.webp`;
    if (!isDirectInitialLoad) {
        await Promise.all([
            Promise.race([window.preloadSplash(agentName, true, false), wait(SPLASH_DECODE_TIMEOUT_MS)]),
            wait(shouldAnimateFadeOut ? SPLASH_FADE_OUT_MS + 10 : 0)
        ]);
        if (token !== openAgentToken) return;
    }

    // Réinitialise l'état de secours d'un éventuel agent précédent sans splash
    delete splashImg.dataset.imgFallback;
    delete splashImg.dataset.retryCount;
    delete splashImg.dataset.retrying;
    delete splashImg.dataset.origSrc;
    splashImg.dataset.fallbackHide = '1';
    splashImg.dataset.loadedAgent = agentName;
    splashImg.src = expectedSplash;

    const decoded = splashImg.decode ? splashImg.decode().catch(() => {}) : Promise.resolve();
    await Promise.race([decoded, wait(SPLASH_DECODE_TIMEOUT_MS)]);
    if (token !== openAgentToken) return;

    if (isDirectInitialLoad) {
        splashImg.style.transitionDuration = '0ms';
        splashImg.classList.add('is-splash-ready');
        splashImg.style.opacity = '1';
        requestAnimationFrame(() => { splashImg.style.transitionDuration = ''; });
    } else {
        splashImg.style.transitionDuration = '0ms';
        splashImg.classList.remove('is-splash-ready');
        void splashImg.offsetWidth; // Valide la position de départ avant le fondu + glissement GPU
        splashImg.style.transitionDuration = '';
        splashImg.classList.add('is-splash-ready');
        splashImg.style.opacity = '1';
        preloadAdjacentSplashes(token);
    }
}

function preloadAdjacentSplashes(token) {
    if (window.innerWidth < 768 || token !== openAgentToken) return;
    if (State.modalIndex < 0 || !State.filteredAgents.length) return;
    const nextAgent = State.filteredAgents[State.modalIndex + 1];
    const prevAgent = State.filteredAgents[State.modalIndex - 1];
    if (nextAgent) window.preloadSplash(nextAgent.name, false, false);
    if (prevAgent) window.preloadSplash(prevAgent.name, false, false);
}

function bindModalWheelRelay() {
    const modal = document.getElementById('agentDetailModal');
    if (!modal || modal.__wheelRelayBound) return;
    modal.__wheelRelayBound = true;
    modal.addEventListener('wheel', (e) => {
        if (window.innerWidth < 768 || e.ctrlKey) return;
        const guideContainer = document.getElementById('agentGuideContainer');
        if (!guideContainer || guideContainer.contains(e.target)) return;
        if (e.target.closest('#proxy-tooltip, #disc-tooltip-modal, #videoModal')) return;
        const delta = e.deltaMode === 1
            ? e.deltaY * 32
            : (e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY);
        if (delta !== 0) {
            guideContainer.scrollTop += delta;
            e.preventDefault();
        }
    }, { passive: false });
}
// -------------------------------------------------------------------------

const modalCloseCleanups = new Map();

function cancelModalClose(id) {
    const cancel = modalCloseCleanups.get(id);
    if (cancel) {
        cancel();
        modalCloseCleanups.delete(id);
    }
}

window.openModal = function(id) {
    const m = document.getElementById(id);
    if (!m) return;
    cancelModalClose(id);
    // Si l'utilisateur ouvre la modale des factions, on peuple les cartes à la volée
    if (id === 'factionModal' && typeof window.renderModalFactions === 'function') {
        window.renderModalFactions(true);
    }
    if (id === 'agentDetailModal' || id === 'factionModal') {
        document.body.classList.add('modal-open');
    }
    if ((id === 'factionModal' || id === 'mobileFilterModal') && m.classList.contains('hidden')) {
        if (window.history.state?.modalId) {
            window.history.replaceState({ modalId: id }, '', window.location.href);
        } else {
            window.history.pushState({ modalId: id }, '', window.location.href);
        }
    }
    m.classList.remove('hidden', 'pointer-events-none'); void m.offsetWidth; m.classList.add('opacity-100');
};

function updateBackToAgentButton() {
    const btn = document.getElementById('backToAgentBtn');
    const img = document.getElementById('backToAgentImg');
    const nameEl = document.getElementById('backToAgentName');
    if (!btn || !img || !nameEl) return;

    if (State.agentHistory.length > 0) {
        const prevAgent = State.agentHistory[State.agentHistory.length - 1];
        img.src = `assets/Agents/${encodeURIComponent(prevAgent)}.webp`;
        img.alt = prevAgent;
        nameEl.textContent = tAgentName(prevAgent);
        btn.classList.remove('hidden');
        btn.classList.add('flex');
    } else {
        btn.classList.add('hidden');
        btn.classList.remove('flex');
    }
}

window.goBackToPreviousAgent = function() {
    if (State.agentHistory.length === 0) return;
    if ((window.history.state?.teammateDepth || 0) > 0) {
        window.history.back();
        return;
    }
    const prevAgent = State.agentHistory.pop();
    window.openAgentDetail(prevAgent, true, false, true);
};

window.closeModal = function(id, updateUrl = true) {
    const m = document.getElementById(id);
    if (!m || m.classList.contains('hidden') || !m.classList.contains('opacity-100')) return;

    // Délègue la fermeture à l'historique natif tant que la modale est encore 100 % opaque
    // (identique au bouton Retour Android : popstate lance ensuite le fondu sans flash GPU)
    if (updateUrl) {
        const st = window.history.state || {};
        const hasTooltipState = id === 'agentDetailModal' && Boolean(st.tooltipOpen || st.discTooltipOpen);
        const isAgentHistory = id === 'agentDetailModal' && (st.agentModal === true || (hasTooltipState && st.prevAgentModal === true));
        const baseDepth = hasTooltipState ? (st.prevTeammateDepth || 0) : (st.teammateDepth || 0);
        const directTeammateDepth = (id === 'agentDetailModal' && !isAgentHistory) ? baseDepth : 0;
        const isSubModalHistory = (id === 'factionModal' || id === 'mobileFilterModal') && st.modalId === id;

        if (isAgentHistory || directTeammateDepth > 0 || isSubModalHistory) {
            if (m.dataset.closingViaHistory === '1') return;
            m.dataset.closingViaHistory = '1';
            m.classList.add('pointer-events-none');
            if (document.activeElement && m.contains(document.activeElement)) {
                document.activeElement.blur();
            }
            if (isAgentHistory || directTeammateDepth > 0) {
                openAgentToken++;
                if (typeof window.__cancelTooltipHistoryBack === 'function') window.__cancelTooltipHistoryBack();
                if (typeof window.__cancelDiscHistoryBack === 'function') window.__cancelDiscHistoryBack();
                if (typeof window.hideTooltip === 'function') window.hideTooltip(true, true);
                if (typeof window.hideDiscTooltip === 'function') window.hideDiscTooltip(true, true);
            }
            if (directTeammateDepth > 0) {
                window.__closingDirectAgent = true;
            }
            const extraStep = hasTooltipState ? 1 : 0;
            const stepsBack = (isAgentHistory
                ? (baseDepth + 1)
                : (directTeammateDepth > 0 ? directTeammateDepth : 1)) + extraStep;
            const safetyTimer = setTimeout(() => {
                window.__closingDirectAgent = false;
                delete m.dataset.closingViaHistory;
                modalCloseCleanups.delete(id);
                window.closeModal(id, false);
                if ((isAgentHistory || directTeammateDepth > 0) && window.location.pathname !== '/') {
                    window.history.replaceState({}, '', '/');
                }
            }, 300);
            modalCloseCleanups.set(id, () => {
                clearTimeout(safetyTimer);
                window.__closingDirectAgent = false;
                delete m.dataset.closingViaHistory;
            });
            window.history.go(-stepsBack);
            return;
        }
    }

    cancelModalClose(id);
    delete m.dataset.closingViaHistory;

    // Lecture des styles AVANT toute mutation DOM (zéro reflow parasite)
    const cs = getComputedStyle(m);
    const curOp = parseFloat(cs.opacity);
    const maxDurMs = Math.max(
        0,
        ...cs.transitionDuration.split(',').map(s => {
            const v = parseFloat(s) || 0;
            return s.trim().endsWith('ms') ? v : v * 1000;
        })
    );

    if (id === 'agentDetailModal') {
        openAgentToken++; // annule les ouvertures encore en attente (splash / guide)
        if (typeof window.hideTooltip === 'function') window.hideTooltip(true);
        if (typeof window.hideDiscTooltip === 'function') window.hideDiscTooltip(true);
        // Construit la grille et la sidebar si on venait d'un lien direct /agents/*/
        ensureHomeInitialized();
        // Rétablit l'affichage de la grille principale
        clearDirectHydrating();
        document.documentElement.classList.remove('direct-agent-load');

        State.modalIndex = -1;
        State.currentAgent = null;
        State.agentHistory = [];
        updateBackToAgentButton();
        document.title = 'ProxyQG - Zenless Zone Zero Guides';
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) canonical.setAttribute('href', 'https://proxyqg.github.io/');
    }

    m.classList.add('pointer-events-none');
    m.classList.remove('opacity-100');

    let done = false;
    const finalizeClose = () => {
        if (done) return;
        done = true;
        cancelModalClose(id);
        if (!m.classList.contains('opacity-100')) {
            m.classList.add('hidden');
            m.classList.remove('pointer-events-none');
            if (id === 'agentDetailModal') {
                const splash = document.getElementById('agentSplashImage');
                if (splash) {
                    splash.style.transitionDuration = '0ms';
                    splash.style.opacity = '0';
                    splash.classList.remove('is-splash-ready');
                    delete splash.dataset.loadedAgent;
                }
                const guideEl = document.getElementById('agentGuideContainer');
                if (guideEl) {
                    guideEl.style.transition = 'none';
                    guideEl.style.opacity = '0';
                }
            }
            if (updateUrl && id === 'agentDetailModal' && window.location.pathname !== '/') {
                window.history.replaceState({}, '', '/');
            }
        }
        if (id === 'agentDetailModal') {
            resetGuideReadProgress();
        }
        const aModal = document.getElementById('agentDetailModal');
        const fModal = document.getElementById('factionModal');
        if ((!aModal || aModal.classList.contains('hidden')) && (!fModal || fModal.classList.contains('hidden'))) {
            document.body.classList.remove('modal-open');
            if (typeof window.syncPatchTimer === 'function') window.syncPatchTimer();
        }
    };

        // Mobile : pas de fondu à la fermeture du guide (évite le flash de la grille)
    const closeInstantly = id === 'agentDetailModal' && window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

    if (closeInstantly || maxDurMs <= 0 || curOp <= 0.01) {
        finalizeClose();
    } else {
        const onTransitionEnd = (e) => {
            if (e.target === m && e.propertyName === 'opacity') finalizeClose();
        };
        const fallbackTimer = setTimeout(finalizeClose, Math.ceil(maxDurMs) + 60);
        m.addEventListener('transitionend', onTransitionEnd);
        modalCloseCleanups.set(id, () => {
            clearTimeout(fallbackTimer);
            m.removeEventListener('transitionend', onTransitionEnd);
        });
    }
};
window.handleAgentLinkClick = function(e, agentName, fromTeammate = false) {
    if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)) return;
    if (e) e.preventDefault();
    window.openAgentDetail(agentName, true, fromTeammate);
};

window.openAgentDetail = async function(agentName, updateUrl = true, fromTeammate = false, isBackNav = false) {
    if (!agentName || String(agentName).toLowerCase() === 'nothing') return;
    const validAgent = agentsData.find(a => a.name.toLowerCase() === String(agentName).toLowerCase());
    if (!validAgent) return;
    agentName = validAgent.name;

    const modal = document.getElementById('agentDetailModal');
    if (!modal) return;
    if (modal.parentElement !== document.body) { document.body.appendChild(modal); }
    bindModalWheelRelay();
    resetGuideReadProgress(colorMap[validAgent.element] || '#d7f70c');

    if (fromTeammate && State.currentAgent) {
        if (State.currentAgent === agentName) return;
        State.agentHistory.push(State.currentAgent);
    } else if (!isBackNav) {
        State.agentHistory = [];
    }
    State.currentAgent = agentName;
    const token = ++openAgentToken;
    updateBackToAgentButton();
    updateModalFavoriteButton(agentName, false);

    const splashImg = document.getElementById('agentSplashImage'); 
    const giantName = document.getElementById('modalGiantNameText'); 
    const guideContainer = document.getElementById('agentGuideContainer');
    
    State.modalIndex = State.filteredAgents.findIndex(a => a.name === agentName); 
    updateModalNavigation();
    const modalScroll = document.getElementById('agentModalScroll');
    const modalWasHidden = modal.classList.contains('hidden') || !modal.classList.contains('opacity-100');
    const isDirectInitialLoad = !updateUrl && modalWasHidden && !isBackNav;
    const isScrolledDown = !modalWasHidden && modalScroll && modalScroll.scrollTop > 80;

    if (updateUrl) {
        if (typeof window.__cancelTooltipHistoryBack === 'function') window.__cancelTooltipHistoryBack();
        if (typeof window.__cancelDiscHistoryBack === 'function') window.__cancelDiscHistoryBack();
        const st = window.history.state || {};
        const hasTooltipState = Boolean(st.tooltipOpen || st.discTooltipOpen);
        const hadAgentModal = hasTooltipState ? (st.prevAgentModal === true) : (st.agentModal === true);
        const currentDepth = hasTooltipState ? (st.prevTeammateDepth || 0) : (st.teammateDepth || 0);
        if (modalWasHidden) {
            if (hadAgentModal || hasTooltipState) {
                window.history.replaceState({ agentModal: true, teammateDepth: currentDepth }, '', `/agents/${encodeURIComponent(agentName)}/`);
            } else {
                window.history.pushState({ agentModal: true, teammateDepth: 0 }, '', `/agents/${encodeURIComponent(agentName)}/`);
            }
        } else if (fromTeammate) {
            if (hasTooltipState) {
                window.history.replaceState({ agentModal: hadAgentModal, teammateDepth: currentDepth + 1 }, '', `/agents/${encodeURIComponent(agentName)}/`);
            } else {
                window.history.pushState({ agentModal: hadAgentModal, teammateDepth: currentDepth + 1 }, '', `/agents/${encodeURIComponent(agentName)}/`);
            }
        } else {
            window.history.replaceState({ agentModal: hadAgentModal, teammateDepth: currentDepth }, '', `/agents/${encodeURIComponent(agentName)}/`);
        }
    }

    document.title = `${tAgentName(agentName)} - Guide & Build | ProxyQG`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', `https://proxyqg.github.io/agents/${encodeURIComponent(agentName)}/`);

    const expectedSplash = `assets/splash/${encodeURIComponent(agentName)}.webp`;
    const expectedSplashDecoded = `assets/splash/${agentName}.webp`;
    let currentSplashSrc = splashImg ? (splashImg.getAttribute('src') || '') : '';
    try { currentSplashSrc = decodeURIComponent(currentSplashSrc); } catch (e) {}
    const isDirectSplashPreset = isDirectInitialLoad && !!splashImg && currentSplashSrc === expectedSplashDecoded;

    // Si on a défilé vers le bas sur mobile, on coupe l'ancien splash en 0ms avant de remonter
    const shouldAnimateFadeOut = !!splashImg && splashImg.style.opacity === '1' && !isScrolledDown && !isDirectSplashPreset;
    if (splashImg) {
        splashImg.alt = tAgentName(agentName);
        splashImg.loading = 'eager';
        splashImg.fetchPriority = 'high';
        if (!isDirectSplashPreset) {
            delete splashImg.dataset.loadedAgent;
            splashImg.style.transitionDuration = shouldAnimateFadeOut ? `${SPLASH_FADE_OUT_MS}ms` : '0ms';
            splashImg.style.opacity = '0';
            if (!shouldAnimateFadeOut) splashImg.classList.remove('is-splash-ready');
        }
    }
    if (giantName) giantName.textContent = tAgentName(agentName);

    // Conserve le texte SEO pré-rendu à l'écran jusqu'à injection du guide interactif (zéro flash noir)
    if (guideContainer && !isDirectInitialLoad) {
        guideContainer.style.transition = 'none';
        guideContainer.style.opacity = '0';
    }

    const isDesktop = window.innerWidth >= 768;

    // 1. Ouvre la modale uniquement si elle était fermée (instantané sur accès direct pour le LCP/Speed Index)
    if (modalWasHidden) {
        if (isDirectInitialLoad) {
            modal.style.transitionDuration = '0ms';
            window.openModal('agentDetailModal');
            requestAnimationFrame(() => { modal.style.transitionDuration = ''; });
        } else {
            window.openModal('agentDetailModal');
        }
    }
    if (isDesktop && splashImg && !shouldAnimateFadeOut && !isDirectInitialLoad) {
        void splashImg.offsetWidth; // Valide l'opacité 0 une fois la modale visible
    }

    // 2. Remonte la modale en haut immédiatement (0 ms de décalage)
    if (modalScroll) {
        modalScroll.scrollTop = 0;
    }

    // 2bis. Charge le splash UNIQUEMENT sur PC (>= 768px), zéro téléchargement sur mobile
    if (isDesktop && splashImg) {
        if (isDirectSplashPreset) {
            delete splashImg.dataset.imgFallback;
            splashImg.dataset.fallbackHide = '1';
            splashImg.dataset.loadedAgent = agentName;
            splashImg.style.transitionDuration = '0ms';
            splashImg.classList.add('is-splash-ready');
            splashImg.style.opacity = '1';
            requestAnimationFrame(() => { splashImg.style.transitionDuration = ''; });
        } else {
            loadSplashIntoModal(agentName, token, isDirectInitialLoad, shouldAnimateFadeOut);
        }
    }

    // 3. Charge et injecte le guide (affichage instantané sur mobile & accès direct, fondu groupé sur PC)
    if (guideContainer) {
        if (!isDirectInitialLoad) {
            guideContainer.style.transition = 'none';
            guideContainer.style.opacity = '0';
        }
        try {
            const guideMod = (isDirectInitialLoad && directGuideModulePromise ? await directGuideModulePromise : null)
                || await loadGuideEngine();
            const { getGuideHTML } = guideMod;
            const agentMeta = agentsData.find(a => a.name === agentName);
            const guideHTML = await getGuideHTML(agentName, agentMeta);
            if (token !== openAgentToken) return; // un autre agent a été demandé entre-temps
            if (!isDirectInitialLoad && isDesktop) {
                await Promise.race([preloadGuideAssetsFromHTML(guideHTML), wait(180)]);
                if (token !== openAgentToken) return;
            }
            guideContainer.innerHTML = guideHTML;
            clearDirectHydrating();
            guideContainer.scrollTo(0, 0);
            if (isDirectInitialLoad || modalWasHidden || !isDesktop) {
                guideContainer.style.transition = 'none';
                guideContainer.style.opacity = '1';
            } else {
                void guideContainer.offsetWidth;
                guideContainer.style.transition = 'opacity 150ms ease-out';
                guideContainer.style.opacity = '1';
            }
            bindTeammateHoverPreload();
            hydrateMindscapesSlot(guideContainer, agentName, token);
            if (!isDirectInitialLoad) {
                if (!tooltipDbsPrefetched && !tooltipPrefetchTimer) {
                    tooltipPrefetchTimer = setTimeout(() => {
                        tooltipPrefetchTimer = null;
                        prefetchTooltipDatabases();
                    }, 400);
                }
            } else if (!tooltipDbsPrefetched && !tooltipPrefetchArmed) {
                tooltipPrefetchArmed = true;
                const triggerOnFirstContact = () => {
                    ['mousemove', 'wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(evt => {
                        window.removeEventListener(evt, triggerOnFirstContact);
                    });
                    prefetchTooltipDatabases();
                    preloadAdjacentSplashes(openAgentToken);
                };
                ['mousemove', 'wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(evt => {
                    window.addEventListener(evt, triggerOnFirstContact, { once: true, passive: true });
                });
            }
        } catch (err) {
            clearDirectHydrating();
            guideContainer.style.opacity = '1';
            console.error("Erreur lors du chargement du guide :", err);
        }
    }
};

let tooltipDbsPrefetched = false;
let tooltipPrefetchArmed = false;
let tooltipPrefetchTimer = null;
function prefetchTooltipDatabases() {
    if (window.__ensureTooltips) window.__ensureTooltips().catch(() => {});
    if (tooltipDbsPrefetched || typeof window.__zzzDbFetch !== 'function') return;
    tooltipDbsPrefetched = true;
    window.__zzzDbFetch('./js/data/discs.json', 'zzz_discs_db').catch(() => {});
    window.__zzzDbFetch('./js/data/engines.json', 'zzz_engines_db').catch(() => {});
    window.__zzzDbFetch('./js/data/agent_database.json', 'zzz_agent_db').catch(() => {});
}

function hydrateMindscapesSlot(guideContainer, agentName, token) {
    if (!guideContainer) return;
    const msSlot = guideContainer.querySelector('#guide-mindscapes-slot');
    const gpSlot = guideContainer.querySelector('#guide-gameplay-slot');
    if (!msSlot && !gpSlot) return;

    loadGuideEngine().then(({ getMindscapesHTML, getGameplayHTML }) => {
        if (gpSlot) {
            const gpColor = gpSlot.getAttribute('data-color') || '#d7f70c';
            getGameplayHTML(agentName, gpColor).then((gpHTML) => {
                if (token !== openAgentToken || !gpSlot.isConnected) return;
                if (gpHTML) gpSlot.outerHTML = gpHTML;
                else gpSlot.remove();
            }).catch(() => {});
        }
        if (msSlot) {
            const msColor = msSlot.getAttribute('data-color') || '#d7f70c';
            getMindscapesHTML(agentName, msColor).then((msHTML) => {
                if (token !== openAgentToken || !msSlot.isConnected) return;
                if (msHTML) msSlot.outerHTML = msHTML;
                else msSlot.remove();
            }).catch(() => {});
        }
    }).catch(() => {});
}

// Préchargement à la demande au survol d'un coéquipier (zéro téléchargement inutile à l'ouverture)
function bindTeammateHoverPreload() {
    if (window.innerWidth < 768 || window.matchMedia('(hover: none)').matches) return;
    const guideContainer = document.getElementById('agentGuideContainer');
    if (!guideContainer) return;

    guideContainer.querySelectorAll('a[data-agent]').forEach(el => {
        const name = el.getAttribute('data-agent');
        if (name && name.toLowerCase() !== 'nothing' && agentsData.some(a => a.name === name)) {
            el.addEventListener('mouseenter', () => window.preloadSplash(name, false, false), { once: true, passive: true });
        }
    });
}

let guideReadBarEl = null;
let guideReadBound = false;
let guideReadRaf = 0;

function ensureGuideReadProgress() {
    const modal = document.getElementById('agentDetailModal');
    if (!modal) return null;
    if (!guideReadBarEl || !guideReadBarEl.isConnected) {
        guideReadBarEl = modal.querySelector('#guideReadProgress');
        if (!guideReadBarEl) {
            guideReadBarEl = document.createElement('div');
            guideReadBarEl.id = 'guideReadProgress';
            guideReadBarEl.className = 'guide-read-progress';
            guideReadBarEl.setAttribute('aria-hidden', 'true');
            modal.insertBefore(guideReadBarEl, modal.firstChild);
        }
    }
    if (!guideReadBound) {
        guideReadBound = true;
        const guideContainer = document.getElementById('agentGuideContainer');
        const modalScroll = document.getElementById('agentModalScroll');
        const onScroll = () => scheduleGuideReadProgress();
        if (guideContainer) guideContainer.addEventListener('scroll', onScroll, { passive: true });
        if (modalScroll) modalScroll.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', () => {
            if (!modal.classList.contains('hidden')) scheduleGuideReadProgress();
        }, { passive: true });
    }
    return guideReadBarEl;
}

function updateGuideReadProgressNow() {
    guideReadRaf = 0;
    const bar = guideReadBarEl;
    const modal = document.getElementById('agentDetailModal');
    if (!bar || !modal || modal.classList.contains('hidden')) return;
    const scroller = window.innerWidth >= 768
        ? document.getElementById('agentGuideContainer')
        : document.getElementById('agentModalScroll');
    if (!scroller) return;
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    const ratio = maxScroll > 40 ? Math.min(1, Math.max(0, scroller.scrollTop / maxScroll)) : 0;
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    bar.classList.toggle('is-active', ratio > 0.006);
}

function scheduleGuideReadProgress() {
    if (guideReadRaf) return;
    guideReadRaf = requestAnimationFrame(updateGuideReadProgressNow);
}

function resetGuideReadProgress(accentColor) {
    const bar = ensureGuideReadProgress();
    if (!bar) return;
    if (accentColor) bar.style.setProperty('--guide-prog-c', accentColor);
    bar.style.transform = 'scaleX(0)';
    bar.classList.remove('is-active');
}

function setNavPillContent(btn, dir, agentObj) {
    if (!btn) return;
    const isPrev = dir === 'prev';
    const arrowPath = isPrev
        ? 'M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z'
        : 'M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z';

    if (!agentObj) {
        btn.classList.remove('has-nav-pill');
        btn.removeAttribute('title');
        btn.onclick = null;
        btn.onmouseenter = null;
        return;
    }

    const name = agentObj.name;
    const display = tAgentName(name);
    const elColor = colorMap[agentObj.element] || '#d7f70c';
    const kicker = currentLang === 'en'
        ? (isPrev ? 'PREV' : 'NEXT')
        : (isPrev ? 'PRÉC.' : 'SUIV.');
    const imgPath = `assets/Agents/${encodeURIComponent(name)}.webp`;

    btn.classList.add('has-nav-pill', isPrev ? 'nav-pill-prev' : 'nav-pill-next');
    btn.style.setProperty('--nav-el-c', elColor);
    btn.removeAttribute('title');
    btn.setAttribute('aria-label', isPrev ? `← ${display}` : `${display} →`);

    const arrowHTML = `<span class="nav-pill-arrow" aria-hidden="true"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="${arrowPath}"></path></svg></span>`;
    const avaHTML = `<span class="nav-pill-ava"><img data-nav-src="${imgPath}" alt="" width="30" height="30" decoding="async" onerror="this.style.display='none'"></span>`;
    const metaHTML = `<span class="nav-pill-meta${isPrev ? '' : ' is-right'}"><span class="nav-pill-kicker">${kicker}</span><span class="nav-pill-name">${escapeSearchHtml(display)}</span></span>`;
    const previewHTML = `<span class="nav-pill-preview" aria-hidden="true"><span class="nav-pill-preview-inner">${isPrev ? (avaHTML + metaHTML) : (metaHTML + avaHTML)}</span></span>`;

    btn.innerHTML = isPrev ? (arrowHTML + previewHTML) : (previewHTML + arrowHTML);
    const hydrateNavAva = () => {
        const avaImg = btn.querySelector('img[data-nav-src]');
        if (avaImg && !avaImg.getAttribute('src')) {
            avaImg.src = avaImg.getAttribute('data-nav-src');
        }
    };
    if (btn.matches(':hover')) hydrateNavAva();

    btn.onclick = (e) => { e.stopPropagation(); window.openAgentDetail(name); };
    btn.onmouseenter = () => {
        hydrateNavAva();
        window.preloadSplash(name, false, true);
    };
}

function updateModalNavigation() {
    const prevBtn = document.getElementById('prevAgentBtn'); const nextBtn = document.getElementById('nextAgentBtn');
    if (!prevBtn || !nextBtn) return;

    const hasPrev = State.modalIndex > 0;
    const hasNext = State.modalIndex < State.filteredAgents.length - 1 && State.modalIndex !== -1;

    prevBtn.classList.toggle('opacity-0', !hasPrev); prevBtn.classList.toggle('pointer-events-none', !hasPrev); prevBtn.classList.toggle('-translate-x-10', !hasPrev);
    nextBtn.classList.toggle('opacity-0', !hasNext); nextBtn.classList.toggle('pointer-events-none', !hasNext); nextBtn.classList.toggle('translate-x-10', !hasNext);

    setNavPillContent(prevBtn, 'prev', hasPrev ? State.filteredAgents[State.modalIndex - 1] : null);
    setNavPillContent(nextBtn, 'next', hasNext ? State.filteredAgents[State.modalIndex + 1] : null);
}

function initKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        const modalAgent = document.getElementById('agentDetailModal'); 
        const modalFaction = document.getElementById('factionModal'); 
        const modalMobileFilter = document.getElementById('mobileFilterModal');
        const modalVideo = document.getElementById('videoModal');
        const tooltip = document.getElementById('proxy-tooltip');
        const discModal = document.getElementById('disc-tooltip-modal');

        if (e.key === 'Escape') {
            // 0. Ferme la boîte d'aide iOS si elle est ouverte
            const iosModal = document.getElementById('apple-guide-box');
            if (iosModal && iosModal.style.display !== 'none') {
                iosModal.style.setProperty('opacity', '0', 'important');
                setTimeout(() => { iosModal.style.setProperty('display', 'none', 'important'); }, 300);
                return;
            }
            // 1. Ferme l'infobulle Disque ou W-Engine en priorité si elle est visible
            if (discModal && discModal.classList.contains('visible')) {
                if (typeof window.hideDiscTooltip === 'function') window.hideDiscTooltip();
                return;
            }
            if (tooltip && tooltip.classList.contains('visible')) {
                if (typeof window.hideTooltip === 'function') window.hideTooltip();
                return;
            }
            // 2. Ferme la vidéo si elle est ouverte
            if (modalVideo && !modalVideo.classList.contains('hidden')) {
                window.closeVideoModal();
                return;
            }
            // 3. Ferme la modale des factions
            if (modalFaction && !modalFaction.classList.contains('hidden')) {
                window.closeModal('factionModal');
                return;
            }
            // 4. Ferme le tiroir de filtres mobile
            if (modalMobileFilter && !modalMobileFilter.classList.contains('hidden')) {
                window.closeModal('mobileFilterModal');
                return;
            }
            // 5. Ferme la fiche agent si aucune surcouche n'est active
            if (modalAgent && !modalAgent.classList.contains('hidden')) {
                window.closeModal('agentDetailModal');
                return;
            }
        }

        // Navigation entre agents avec les flèches du clavier
        if (modalAgent && !modalAgent.classList.contains('hidden')) {
            // Empêche la navigation au clavier si une modale / infobulle ou un champ texte est actif
            if (modalVideo && !modalVideo.classList.contains('hidden')) return;
            if (document.getElementById('zzz-gacha-modal')?.classList.contains('visible')) return;
            if (document.getElementById('zzz-disc-modal')?.classList.contains('visible')) return;
            if (document.getElementById('zzz-proxy-profile-modal')?.classList.contains('visible')) return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;

            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                if (tooltip && tooltip.classList.contains('visible')) {
                    if (typeof window.stepEngineTooltipTier === 'function') {
                        e.preventDefault();
                        window.stepEngineTooltipTier(e.key === 'ArrowRight' ? 1 : -1);
                    }
                    return;
                }
                if (discModal && discModal.classList.contains('visible')) return;
            }

            if (e.key === 'ArrowLeft' && State.modalIndex > 0) {
                window.openAgentDetail(State.filteredAgents[State.modalIndex - 1].name);
            }
            if (e.key === 'ArrowRight' && State.modalIndex < State.filteredAgents.length - 1 && State.modalIndex !== -1) {
                window.openAgentDetail(State.filteredAgents[State.modalIndex + 1].name);
            }
            if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                window.toggleCurrentAgentFavorite();
            }
        }
    });
}
function getAgentFromUrl() {
    const fromQuery = new URLSearchParams(window.location.search).get('agent');
    if (fromQuery) return fromQuery;
    const match = window.location.pathname.match(/^\/agents\/([^/]+)/i);
    if (match && match[1]) {
        try { return decodeURIComponent(match[1]); } catch (e) { return match[1]; }
    }
    return null;
}

window.addEventListener('popstate', (e) => {
    if (window.__ignoreNextPopstate) {
        window.__ignoreNextPopstate = false;
        e.stopImmediatePropagation();
        return;
    }
    if (window.__closingDirectAgent) {
        window.__closingDirectAgent = false;
        e.stopImmediatePropagation();
        if (window.location.pathname !== '/') {
            window.history.replaceState({}, '', '/');
        }
        window.closeModal('agentDetailModal', false);
        return;
    }
    const modal = document.getElementById('agentDetailModal');
    const agentParam = getAgentFromUrl();
    const tooltip = document.getElementById('proxy-tooltip');
    const discModal = document.getElementById('disc-tooltip-modal');
    const videoModal = document.getElementById('videoModal');
    const factionModal = document.getElementById('factionModal');
    const mobileFilterModal = document.getElementById('mobileFilterModal');

    // 1. Si la vidéo est ouverte, le retour mobile ferme uniquement la vidéo
    if (videoModal && !videoModal.classList.contains('hidden') && videoModal.classList.contains('opacity-100')) {
        e.stopImmediatePropagation();
        window.closeVideoModal(true);
        return;
    }

    // 2. Si les factions ou le filtre mobile sont ouverts, on les ferme en priorité
    if (factionModal && !factionModal.classList.contains('hidden')) {
        e.stopImmediatePropagation();
        window.closeModal('factionModal', false);
        return;
    }
    if (mobileFilterModal && !mobileFilterModal.classList.contains('hidden')) {
        e.stopImmediatePropagation();
        window.closeModal('mobileFilterModal', false);
        return;
    }

    // 3. Si la platine vinyle est visible, le retour mobile ferme UNIQUEMENT le vinyle
    if (discModal && discModal.classList.contains('visible')) {
        e.stopImmediatePropagation();
        if (typeof window.hideDiscTooltip === 'function') {
            window.hideDiscTooltip(true);
        }
        return;
    }

    // 4. Si l'infobulle moteur est visible, le retour mobile ferme UNIQUEMENT l'infobulle
    if (tooltip && tooltip.classList.contains('visible')) {
        e.stopImmediatePropagation();
        if (typeof window.hideTooltip === 'function') {
            window.hideTooltip(true);
        }
        return;
    }

    // 5. Gestion normale de l'agent
    if (agentParam) {
        // Si l'agent est déjà affiché à l'écran, on évite de recharger pour ne pas perdre la position de défilement
        if (modal && !modal.classList.contains('hidden') && State.currentAgent && State.currentAgent.toLowerCase() === agentParam.toLowerCase()) {
            return;
        }

        const matchingAgent = agentsData.find(a => a.name.toLowerCase() === agentParam.toLowerCase());
        if (matchingAgent) {
            const lastInHistory = State.agentHistory[State.agentHistory.length - 1];
            const isReturningToPrev = lastInHistory && lastInHistory.toLowerCase() === matchingAgent.name.toLowerCase();
            if (isReturningToPrev) State.agentHistory.pop();
            window.openAgentDetail(matchingAgent.name, false, false, isReturningToPrev);
        }
    } else if (modal && modal.classList.contains('opacity-100')) {
        window.closeModal('agentDetailModal', false);
    }
});

window.shareCurrentAgent = function() {
    const agentName = State.currentAgent || (State.modalIndex !== -1 ? State.filteredAgents[State.modalIndex]?.name : null);
    if (!agentName) return;
    // Génère le lien dédié à l'agent avec sa vignette Discord personnalisée
    const url = `${window.location.origin}/agents/${encodeURIComponent(agentName)}/`;
    const displayName = tAgentName(agentName);
    const showToast = () => {
        const toast = document.getElementById('toastNotification');
        if (!toast) return;
        toast.classList.remove('-translate-y-32', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
        clearTimeout(window.__toastTimer);
        window.__toastTimer = setTimeout(() => {
            toast.classList.remove('translate-y-0', 'opacity-100');
            toast.classList.add('-translate-y-32', 'opacity-0');
        }, 3000);
    };
    const copyLink = () => {
        const fallbackCopy = () => {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); showToast(); } catch (e) {}
            document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(showToast).catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
    };

    const isMobileTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isMobileTouch && typeof navigator.share === 'function') {
        navigator.share({
            title: `${displayName} - Guide & Build | ProxyQG`,
            url
        }).catch((err) => {
            if (err && err.name !== 'AbortError') copyLink();
        });
    } else {
        copyLink();
    }
};

async function checkUrlForAgent() {
    const agentParam = getAgentFromUrl();
    if (agentParam) {
        const agent = agentsData.find(a => a.name.toLowerCase() === agentParam.toLowerCase());
        if (agent) {
            window.history.replaceState({}, '', `/agents/${encodeURIComponent(agent.name)}/`);
            window.openAgentDetail(agent.name, false);
            return;
        }
    }
    // Si aucun agent n'est demandé ou s'il est introuvable, on réactive la grille
    clearDirectHydrating();
    document.documentElement.classList.remove('direct-agent-load');
}

let currentPlayer = null;
let videoSessionToken = 0;
let videoCloseTimer = null;
let ytApiFailed = false;
let pendingVideo = null;

function renderVideoFallbackIframe(videoId, startTime, expectedToken) {
    const modal = document.getElementById('videoModal');
    const container = document.getElementById('youtubeContainer');
    if (expectedToken !== videoSessionToken || !modal || !container || modal.classList.contains('hidden')) return;
    const hideBangboo = () => {
        const bgLoader = document.getElementById('bangbooLoader');
        if (bgLoader) bgLoader.style.opacity = '0';
    };
    const safeId = encodeURIComponent(String(videoId || ''));
    const safeStart = Math.max(0, parseInt(startTime || 0, 10) || 0);
    container.innerHTML = `<iframe class="w-full h-full bg-black" src="https://www.youtube.com/embed/${safeId}?autoplay=1&rel=0&start=${safeStart}&playsinline=1" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    const iframe = container.querySelector('iframe');
    if (iframe) iframe.addEventListener('load', hideBangboo, { once: true });
    setTimeout(hideBangboo, 1200);
}

function initYTPlayer(videoId, startTime, expectedToken) {
    const modal = document.getElementById('videoModal');
    if (expectedToken !== videoSessionToken || !modal || modal.classList.contains('hidden')) return;
    if (!document.getElementById('yt-player')) return;

    const hideBangboo = () => {
        const bgLoader = document.getElementById('bangbooLoader');
        if (bgLoader) bgLoader.style.opacity = '0';
    };

    currentPlayer = new YT.Player('yt-player', {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
            'autoplay': 1,
            'start': startTime || 0,
            'rel': 0,
            'modestbranding': 1,
            'playsinline': 1 // Obligatoire sur iOS pour empêcher Safari de forcer le plein écran natif
        },
        events: {
            'onReady': function() {
                // Révèle le lecteur dès qu'il est prêt : la pub et le bouton "Ignorer" deviennent directement accessibles
                const wrapper = document.getElementById('yt-wrapper');
                if (wrapper) wrapper.style.opacity = '1';
                setTimeout(hideBangboo, 600);
            },
            'onStateChange': function(e) {
                // Quand la vidéo commence effectivement à jouer (e.data === 1)
                if (e.data === 1) {
                    hideBangboo();
                }
            }
        }
    });
}

window.openVideoModal = function(videoId, startTime, event) {
    if (event) event.stopPropagation(); 
    
    const modal = document.getElementById('videoModal');
    const container = document.getElementById('youtubeContainer');
    const content = document.getElementById('videoModalContent');
    if (!modal || !container) return;

    clearTimeout(videoCloseTimer);
    videoCloseTimer = null;
    if (currentPlayer && typeof currentPlayer.destroy === 'function') {
        try { currentPlayer.destroy(); } catch (e) {}
        currentPlayer = null;
    }

    // Rétablit l'animation Bangboo et charge le GIF à la demande
    const bgLoader = document.getElementById('bangbooLoader');
    const bgImg = document.getElementById('bangbooImg');
    if (bgImg && !bgImg.getAttribute('src')) {
        bgImg.src = 'assets/Icone/loading-bangboo.webp';
    }
    if (bgLoader) bgLoader.style.opacity = '1';

    container.innerHTML = `
        <div id="yt-wrapper" class="w-full h-full opacity-0 transition-opacity duration-300 bg-black">
            <div id="yt-player"></div>
        </div>
    `;

    if (modal.classList.contains('hidden')) {
    window.history.pushState({ videoModalOpen: true }, '', window.location.href);
}
modal.classList.remove('hidden');
    void modal.offsetWidth; 
    modal.classList.add('opacity-100');
    content.classList.remove('scale-95');
    content.classList.add('scale-100');

    const token = ++videoSessionToken;
    pendingVideo = { videoId, startTime, token };
    if (typeof YT !== 'undefined' && YT.Player) {
        initYTPlayer(videoId, startTime, token);
    } else if (ytApiFailed) {
        renderVideoFallbackIframe(videoId, startTime, token);
    } else {
        window.onYouTubeIframeAPIReady = () => {
            if (pendingVideo) initYTPlayer(pendingVideo.videoId, pendingVideo.startTime, pendingVideo.token);
        };

        if (!document.getElementById('yt-api')) {
            const tag = document.createElement('script');
            tag.id = 'yt-api';
            tag.src = "https://www.youtube.com/iframe_api";
            tag.onerror = () => {
                ytApiFailed = true;
                tag.remove();
                if (pendingVideo) {
                    renderVideoFallbackIframe(pendingVideo.videoId, pendingVideo.startTime, pendingVideo.token);
                }
            };
            document.head.appendChild(tag);
        }
    }
};

// Fonction pour fermer la vidéo
window.closeVideoModal = function(fromPopstate = false) {
    const modal = document.getElementById('videoModal');
    const container = document.getElementById('youtubeContainer');
    const content = document.getElementById('videoModalContent');
    if (!modal || modal.classList.contains('hidden') || !modal.classList.contains('opacity-100')) return;
    const closeToken = ++videoSessionToken;
    pendingVideo = null;
    clearTimeout(videoCloseTimer);

    // Coupe le son immédiatement dès l'appui sur fermer (sans attendre les 300ms)
    if (currentPlayer && typeof currentPlayer.stopVideo === 'function') {
        currentPlayer.stopVideo();
    }

    if (fromPopstate !== true && window.history.state?.videoModalOpen) {
        window.__ignoreNextPopstate = true;
        window.history.back();
    }

    modal.classList.remove('opacity-100');
    content.classList.remove('scale-100');
    content.classList.add('scale-95');

    videoCloseTimer = setTimeout(() => {
        videoCloseTimer = null;
        if (closeToken !== videoSessionToken) return;
        modal.classList.add('hidden');
        if (currentPlayer && typeof currentPlayer.destroy === 'function') {
            currentPlayer.destroy();
            currentPlayer = null;
        }
        if (container) container.innerHTML = '';
    }, 300);
};

function initLanguageSwitcher() {
    const langSwitcher = document.getElementById('langSwitcher');
    if (langSwitcher) {
        langSwitcher.setAttribute('data-active', currentLang);
        langSwitcher.addEventListener('click', async () => {
            const newLang = langSwitcher.getAttribute('data-active') === 'fr' ? 'en' : 'fr'; 
            langSwitcher.setAttribute('data-active', newLang); 
            setLanguage(newLang);
            updateExtraUI();
            if (initialDataFailed) {
                renderLoadErrorState();
                return;
            }
            if (typeof window.refreshPatchTimerLang === 'function') window.refreshPatchTimerLang();
            if (typeof window.syncDiscAnalyzerLang === 'function') window.syncDiscAnalyzerLang();
            DOM.agentCards.forEach(c => {
                const displayName = tAgentName(c.agent.name);
                const nameSpan = c.el.querySelector('.agent-nameplate span');
                if (nameSpan) nameSpan.textContent = displayName;
                const portrait = c.el.querySelector('.agent-image');
                if (portrait) portrait.setAttribute('alt', displayName);
                const favBtn = c.el.querySelector('button.group\\/fav');
                if (favBtn) {
                    favBtn.setAttribute('aria-label', getCardFavAriaLabel(displayName, State.favorites.includes(c.agent.name)));
                }
                const badge = c.el.querySelector('.agent-role-badge');
                if (badge) {
                    const lbl = tTerm(c.agent.role);
                    badge.setAttribute('title', lbl);
                    const img = badge.querySelector('img');
                    if (img) img.setAttribute('alt', lbl);
                }
            });
            if (State.currentAgent) {
                const giantName = document.getElementById('modalGiantNameText');
                if (giantName) giantName.textContent = tAgentName(State.currentAgent);
                document.title = `${tAgentName(State.currentAgent)} - Guide & Build | ProxyQG`;
                updateBackToAgentButton();
                updateModalFavoriteButton(State.currentAgent, false);
                updateModalNavigation();
            }
            
            // --- Rechargement des factions ---
            if (homeGridBuilt) renderFactions();
            if (State.faction) {
                window.setFactionFilter(State.faction, false, true); // Met à jour le tag sans recharger les agents 2 fois
            }
            // ---------------------------------

            updateDropdownUI(State.search);
            renderAgents();

            const agentModal = document.getElementById('agentDetailModal');
            const isAgentOpen = State.currentAgent && agentModal && !agentModal.classList.contains('hidden');
            if (isAgentOpen) {
                const targetAgent = State.currentAgent;
                const langToken = openAgentToken;
                const guideContainer = document.getElementById('agentGuideContainer');
                const modalScroll = document.getElementById('agentModalScroll');
                const savedGuideScroll = guideContainer ? guideContainer.scrollTop : 0;
                const savedModalScroll = modalScroll ? modalScroll.scrollTop : 0;

                const { getGuideHTML } = await loadGuideEngine();
                const agentMeta = agentsData.find(a => a.name === targetAgent);
                const guideHTML = await getGuideHTML(targetAgent, agentMeta);
                if (langToken !== openAgentToken || State.currentAgent !== targetAgent || agentModal.classList.contains('hidden')) return;
                if (guideContainer) {
                    guideContainer.innerHTML = guideHTML;
                    guideContainer.scrollTop = savedGuideScroll;
                }
                if (modalScroll) modalScroll.scrollTop = savedModalScroll;
                bindTeammateHoverPreload();
                hydrateMindscapesSlot(guideContainer, targetAgent, openAgentToken);
            } else {
                scrollToTop();
            }
        });
    }

    // Synchro multi-onglets des favoris et de la langue
    if (!window.__zzzCoreStorageSynced) {
        window.__zzzCoreStorageSynced = true;
        window.addEventListener('storage', (e) => {
            if (e.key === 'zzz_favorites') {
                try {
                    const parsed = e.newValue ? JSON.parse(e.newValue) : [];
                    State.favorites = Array.isArray(parsed) ? parsed : [];
                } catch (_) {
                    State.favorites = [];
                }
                updateFavBadges();
                DOM.agentCards.forEach(c => {
                    const isFav = State.favorites.includes(c.agent.name);
                    const btn = c.el.querySelector('button.group\\/fav');
                    const svg = btn && btn.querySelector('svg');
                    if (btn) {
                        btn.classList.toggle('border-red-500/60', isFav);
                        btn.classList.toggle('bg-[#1a080a]/95', isFav);
                        btn.classList.toggle('opacity-100', isFav);
                        btn.classList.toggle('border-zinc-700/80', !isFav);
                        btn.classList.toggle('bg-[#111]/90', !isFav);
                        btn.classList.toggle('opacity-80', !isFav);
                        btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
                        btn.setAttribute('aria-label', getCardFavAriaLabel(tAgentName(c.agent.name), isFav));
                    }
                    if (svg) {
                        svg.classList.toggle('text-red-500', isFav);
                        svg.classList.toggle('fill-red-500', isFav);
                        svg.classList.toggle('text-zinc-400', !isFav);
                        svg.classList.toggle('fill-none', !isFav);
                    }
                });
                if (State.currentAgent) updateModalFavoriteButton(State.currentAgent, false);
                if (State.showFavorites) renderAgents(false, false);
            } else if (e.key === 'zzz_lang' && (e.newValue === 'fr' || e.newValue === 'en')) {
                const sw = document.getElementById('langSwitcher');
                if (sw && sw.getAttribute('data-active') !== e.newValue) {
                    sw.click();
                }
            }
        });
    }
}

function initCardHoverPreload() {
    if (window.matchMedia('(hover: none)').matches || !DOM.grid) return;

    let isScrolling = false;
    let scrollTimer = null;
    let preloadTimer = null;
    let activeCard = null;

    if (DOM.scrollArea) {
        DOM.scrollArea.addEventListener('scroll', () => {
            isScrolling = true;
            clearTimeout(preloadTimer);
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => { isScrolling = false; }, 120);
        }, { passive: true });
    }

    DOM.grid.addEventListener('mouseover', (e) => {
        if (isScrolling) return;
        const card = e.target.closest('.agent-card-container');
        if (!card || card === activeCard) return;
        activeCard = card;
        clearTimeout(preloadTimer);
        const agentName = card.getAttribute('data-agent');
        if (!agentName) return;
        preloadTimer = setTimeout(() => {
            if (!isScrolling && activeCard === card) window.preloadSplash(agentName);
        }, 120);
    }, { passive: true });

    DOM.grid.addEventListener('mouseout', (e) => {
        if (!activeCard) return;
        if (!e.relatedTarget || !activeCard.contains(e.relatedTarget)) {
            clearTimeout(preloadTimer);
            activeCard = null;
        }
    }, { passive: true });
}

// ==========================================
// 11. GESTION DU TIROIR/MODALE FILTRE MOBILE
// ==========================================
function initMobileDrawer() {
    if (!DOM.mobileFilterBtn || !DOM.mobileFilterModal) return;
    DOM.mobileFilterBtn.addEventListener('click', () => { window.openModal('mobileFilterModal'); updateAllSliders(State.mode); });
    if (DOM.closeMobileFilterBtn) { DOM.closeMobileFilterBtn.addEventListener('click', () => { window.closeModal('mobileFilterModal'); }); }
}

// ==========================================
// 13. SYSTÈME D'INSTALLATION PWA PREMIUM (0 CLS • INCLUANT iOS)
// ==========================================
let deferredPrompt;
const installWrap = document.getElementById('pwa-install-wrap');
const dismissBtn = document.getElementById('pwa-dismiss-btn');
const neverBtn = document.getElementById('pwa-never-btn');
const undoBtn = document.getElementById('pwa-undo-btn');
const drawerPwaBtn = document.getElementById('pwa-drawer-btn');

if (installWrap) {
    const SESSION_KEY = 'zzz_pwa_dismissed_session';
    const NEVER_KEY = 'zzz_pwa_never';
    let autoHideTimer = null;

    const isIos = () => {
        const ua = window.navigator.userAgent.toLowerCase();
        return /iphone|ipad|ipod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    };
    const isInStandaloneMode = () =>
        (('standalone' in window.navigator) && window.navigator.standalone)
        || window.matchMedia('(display-mode: standalone)').matches;

    const isMuted = () => {
        try {
            return localStorage.getItem(NEVER_KEY) === '1' || sessionStorage.getItem(SESSION_KEY) === '1';
        } catch (e) { return false; }
    };

    const showDrawerBackup = (visible) => {
        if (!drawerPwaBtn) return;
        drawerPwaBtn.classList.toggle('hidden', !visible);
        drawerPwaBtn.classList.toggle('flex', visible);
    };

    const showInstallPill = () => {
        if (isInStandaloneMode()) return;
        // Le bouton dans le tiroir mobile reste toujours disponible tant que l'app n'est pas installée
        showDrawerBackup(true);
        if (isMuted()) return;
        clearTimeout(autoHideTimer);
        installWrap.classList.remove('is-dismissed');
        installWrap.inert = false;
        installWrap.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => installWrap.classList.add('is-visible'));
    };

    const hideInstallPill = (clearBackup = false) => {
        clearTimeout(autoHideTimer);
        if (document.activeElement && installWrap.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        installWrap.classList.remove('is-visible', 'is-dismissed');
        installWrap.inert = true;
        installWrap.setAttribute('aria-hidden', 'true');
        if (clearBackup) showDrawerBackup(false);
    };

    const triggerInstall = async (e) => {
        if (e) e.preventDefault();
        const iosModal = document.getElementById('apple-guide-box');

        if (isIos()) {
            if (!iosModal) return;
            iosModal.style.setProperty('display', 'flex', 'important');
            void iosModal.offsetWidth;
            iosModal.style.setProperty('opacity', '1', 'important');
        } else if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') hideInstallPill(true);
            deferredPrompt = null;
        }
    };
    window.triggerPwaInstall = triggerInstall;

    // 1. Affichage iOS hors mode installé
    if (isIos() && !isInStandaloneMode()) {
        showInstallPill();
    }

    // 2. Événement standard PC / Android
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallPill();
    });

    // 3. Tous les boutons d'installation (pilule flottante + tiroir mobile)
    document.querySelectorAll('[data-pwa-trigger]').forEach(btn => {
        btn.addEventListener('click', triggerInstall);
    });

    // 4. Croix : masque pour la session + propose "Ne plus demander" pendant 4,5 s
    dismissBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (_) {}
        if (neverBtn) {
            neverBtn.textContent = currentLang === 'en' ? "Don't ask again" : 'Ne plus demander';
        }
        installWrap.classList.add('is-dismissed');
        clearTimeout(autoHideTimer);
        autoHideTimer = setTimeout(() => hideInstallPill(false), 4500);
    });

    // 5. Ne plus demander (définitif sur cet appareil)
    neverBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        try { localStorage.setItem(NEVER_KEY, '1'); } catch (_) {}
        hideInstallPill(false);
    });

    // 6. Annuler le clic sur la croix
    undoBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        clearTimeout(autoHideTimer);
        try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
        installWrap.classList.remove('is-dismissed');
    });

    // 7. Fermeture de la modale iOS
    document.addEventListener('click', (e) => {
        const iosModal = document.getElementById('apple-guide-box');
        const closeBtn = document.getElementById('close-guide-box');
        if (!iosModal || iosModal.style.display === 'none') return;
        if (e.target === closeBtn || closeBtn?.contains(e.target) || e.target === iosModal) {
            iosModal.style.setProperty('opacity', '0', 'important');
            setTimeout(() => {
                iosModal.style.setProperty('display', 'none', 'important');
            }, 300);
        }
    });

    // 8. Sécurité après installation
    window.addEventListener('appinstalled', () => hideInstallPill(true));
}

// ==========================================
// 14. COMPTE À REBOURS DYNAMIQUE PATCH / BANNIÈRE
// ==========================================
async function initPatchCountdown() {
    let timerData = null;
    window.__patchTimerPromise = fetch('./js/data/patch_timer.json', { cache: 'no-cache' })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
            if (data) window.__patchTimerData = data;
            return data;
        })
        .catch(() => null);
    timerData = await window.__patchTimerPromise;

    if (!timerData || !timerData.endDate) return;

    const labels = document.querySelectorAll('.patch-timer-label');
    const subs = document.querySelectorAll('.patch-timer-sub');
    const clocks = document.querySelectorAll('.patch-timer-clock');
    const badges = document.querySelectorAll('.patch-timer-badge');
    const progFills = document.querySelectorAll('.patch-timer-progress-fill');

    const anchorEl = document.getElementById('patchTimerAnchor');
    const desktopBox = document.getElementById('patchTimerDesktop');
    const desktopPopover = document.getElementById('patchTimerPopover');
    const mobileBox = document.getElementById('patchTimerMobile');
    const mobileToggle = document.getElementById('patchTimerMobileToggle');
    const mobileDetails = document.getElementById('patchTimerMobileDetails');

    let lastLabelTxt = '';
    let lastSubTxt = '';
    let lastPopoverSig = '';
    let lastUrgency = '';
    let lastUrgentPulse = '';
    let lastProgWidth = '';
    let hoverCloseTimer = null;
    let desktopPinned = false;

    const setDesktopPopover = (open) => {
        if (!desktopBox || !desktopPopover) return;
        if (!open) {
            desktopPinned = false;
            if (document.activeElement && desktopPopover.contains(document.activeElement)) {
                document.activeElement.blur();
            }
        }
        desktopPopover.classList.toggle('is-open', open);
        desktopPopover.inert = !open;
        desktopPopover.setAttribute('aria-hidden', open ? 'false' : 'true');
        desktopBox.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    const setMobileDetails = (open) => {
        if (!mobileBox || !mobileToggle || !mobileDetails) return;
        if (!open && document.activeElement && mobileDetails.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        mobileBox.classList.toggle('is-open', open);
        mobileDetails.inert = !open;
        mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        mobileDetails.setAttribute('aria-hidden', open ? 'false' : 'true');
    };

    if (anchorEl && desktopBox && desktopPopover) {
        anchorEl.addEventListener('mouseenter', () => {
            if (!window.matchMedia('(hover: hover)').matches) return;
            clearTimeout(hoverCloseTimer);
            setDesktopPopover(true);
        });
        anchorEl.addEventListener('mouseleave', () => {
            if (!window.matchMedia('(hover: hover)').matches) return;
            if (desktopPinned) return;
            hoverCloseTimer = setTimeout(() => {
                if (!desktopPinned) setDesktopPopover(false);
            }, 140);
        });
        desktopBox.addEventListener('click', (e) => {
            e.stopPropagation();
            clearTimeout(hoverCloseTimer);
            const isOpen = desktopPopover.classList.contains('is-open');
            if (isOpen && !desktopPinned) {
                desktopPinned = true;
                return;
            }
            const next = !isOpen;
            desktopPinned = next;
            setDesktopPopover(next);
        });
        desktopPopover.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-pt-agent]');
            if (!btn) return;
            const agentName = btn.getAttribute('data-pt-agent');
            setDesktopPopover(false);
            if (agentName) window.openAgentDetail(agentName);
        });
    }

    if (mobileToggle && mobileDetails) {
        mobileToggle.addEventListener('click', () => {
            setMobileDetails(!mobileBox.classList.contains('is-open'));
        });
        mobileDetails.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-pt-agent]');
            if (!btn) return;
            const agentName = btn.getAttribute('data-pt-agent');
            setMobileDetails(false);
            if (agentName) window.openAgentDetail(agentName);
        });
    }

    document.addEventListener('pointerdown', (e) => {
        if (anchorEl && !anchorEl.contains(e.target)) setDesktopPopover(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setDesktopPopover(false);
            setMobileDetails(false);
        }
    });

    const formatClockHTML = (days, hours, mins, secs, dUnit) => {
        const hh = String(hours).padStart(2, '0');
        const mm = String(mins).padStart(2, '0');
        const ss = String(secs).padStart(2, '0');
        const dayPart = days > 0 ? `<span class="pt-part"><span class="pt-num">${days}</span><span class="pt-unit">${dUnit}</span></span>` : '';
        return `${dayPart}<span class="pt-part"><span class="pt-num">${hh}</span><span class="pt-unit">H</span></span><span class="pt-part"><span class="pt-num">${mm}</span><span class="pt-unit">M</span></span><span class="pt-part pt-sec"><span class="pt-num">${ss}</span><span class="pt-unit">S</span></span>`;
    };

    const patchClockEl = (el, days, hours, mins, secs, dUnit) => {
        if (!el) return;
        const hasDays = days > 0;
        const shape = `${hasDays ? '1' : '0'}:${dUnit}`;
        const hh = String(hours).padStart(2, '0');
        const mm = String(mins).padStart(2, '0');
        const ss = String(secs).padStart(2, '0');
        const nums = el.dataset.clockShape === shape ? el.querySelectorAll('.pt-num') : null;
        const expectedLen = hasDays ? 4 : 3;
        if (nums && nums.length === expectedLen) {
            const vals = hasDays ? [String(days), hh, mm, ss] : [hh, mm, ss];
            for (let i = 0; i < expectedLen; i++) {
                if (nums[i].textContent !== vals[i]) nums[i].textContent = vals[i];
            }
        } else {
            el.innerHTML = formatClockHTML(days, hours, mins, secs, dUnit);
            el.dataset.clockShape = shape;
        }
    };

    const formatDayFr = (d) => (d === 1 ? '1er' : String(d));
    const formatShortDayMonth = (ms, isEn) => {
        const dt = new Date(ms);
        const month = dt.toLocaleDateString(isEn ? 'en-US' : 'fr-FR', { month: 'short' });
        return isEn ? `${month} ${dt.getDate()}` : `${formatDayFr(dt.getDate())} ${month}`;
    };
    const formatDateRange = (sMs, eMs, isEn) => {
        const s = new Date(sMs);
        const e = new Date(eMs);
        const locale = isEn ? 'en-US' : 'fr-FR';
        const sMonth = s.toLocaleDateString(locale, { month: 'short' });
        const eMonth = e.toLocaleDateString(locale, { month: 'short' });
        const sDay = isEn ? String(s.getDate()) : formatDayFr(s.getDate());
        const eDay = isEn ? String(e.getDate()) : formatDayFr(e.getDate());
        const sYear = s.getFullYear();
        const eYear = e.getFullYear();

        if (sYear === eYear && s.getMonth() === e.getMonth()) {
            return isEn
                ? `${sMonth} ${sDay} – ${eDay}, ${eYear}`
                : `${sDay} – ${eDay} ${eMonth} ${eYear}`;
        }
        if (sYear === eYear) {
            return isEn
                ? `${sMonth} ${sDay} – ${eMonth} ${eDay}, ${eYear}`
                : `${sDay} ${sMonth} – ${eDay} ${eMonth} ${eYear}`;
        }
        return isEn
            ? `${sMonth} ${sDay}, ${sYear} – ${eMonth} ${eDay}, ${eYear}`
            : `${sDay} ${sMonth} ${sYear} – ${eDay} ${eMonth} ${eYear}`;
    };

    const buildPopoverHTML = ({ patch, phase, dateRangeFormatted, progressInt, barWidth, isUpcoming, featuredBanners, isEn }) => {
        const pctLabel = isUpcoming
            ? (isEn ? 'Upcoming' : 'À venir')
            : (isEn ? `${progressInt}% elapsed` : `${progressInt} % écoulé`);

        const kickerTxt = isUpcoming
            ? (isEn ? 'Upcoming Banners' : 'Prochaines bannières')
            : (isEn ? 'Featured Agents' : 'Bannières en cours');

        const agentsHTML = featuredBanners.length > 0 ? `
            <div class="pt-pop-kicker">${kickerTxt}</div>
            <div class="pt-pop-agents ${featuredBanners.length === 1 ? 'is-single' : ''}">
                ${featuredBanners.map(item => {
                    const a = item.agent;
                    const disp = tAgentName(a.name);
                    const col = colorMap[a.element] || '#d7f70c';
                    const tagTxt = item.tag === 'collab' ? 'Collab' : (item.tag === 'rerun' ? 'Rerun' : (item.tag === 'new' ? 'New' : ''));
                    const metaParts = [];
                    if (tagTxt) {
                        metaParts.push(`<em class="pt-pop-tag is-${item.tag}">${tagTxt}</em>`);
                    }
                    if (item.customEnd) {
                        metaParts.push(`<em class="pt-pop-end">${isEn ? 'Ends' : 'Fin'} ${item.customEnd}</em>`);
                    }
                    const metaHTML = metaParts.length > 0
                        ? `<span class="pt-pop-agent-meta">${metaParts.join('')}</span>`
                        : '';
                    return `
                    <button type="button" class="pt-pop-agent" data-pt-agent="${a.name.replace(/"/g, '&quot;')}" style="--ag-col:${col};">
                        <img src="assets/Agents/${encodeURIComponent(a.name)}.webp" alt="${disp}" width="30" height="30" loading="lazy" decoding="async">
                        <span class="pt-pop-agent-info">
                            <span class="pt-pop-agent-name">${disp}</span>
                            ${metaHTML}
                        </span>
                    </button>`;
                }).join('')}
            </div>` : '';

        return `
            <div class="pt-pop-head">
                <span class="pt-pop-title">Patch ${patch} • Phase ${phase}</span>
                <span class="pt-pop-pct">${pctLabel}</span>
            </div>
            <div class="pt-pop-dates">${dateRangeFormatted}</div>
            <div class="pt-pop-track"><span style="width:${barWidth};"></span></div>
            ${agentsHTML}
        `;
    };

    const resolveBannerItems = (rawBanners, fallbackFeatured, phaseEndMs, now, isEn, includeExpired = false) => {
        const list = [];
        const seen = new Set();
        const pushEntry = (name, endDateIso, tag) => {
            if (!name) return;
            const ag = agentsData.find(a => a.name.toLowerCase() === String(name).toLowerCase());
            if (!ag) return;
            const key = ag.name.toLowerCase();
            if (seen.has(key)) return;
            const bEndMs = endDateIso ? Date.parse(endDateIso) : NaN;
            if (!includeExpired && !Number.isNaN(bEndMs) && bEndMs <= now) return;
            seen.add(key);
            let customEnd = '';
            if (!Number.isNaN(bEndMs) && Math.abs(bEndMs - phaseEndMs) > 43200000) {
                customEnd = formatShortDayMonth(bEndMs, isEn);
            }
            list.push({
                agent: ag,
                tag: String(tag || '').toLowerCase(),
                customEnd
            });
        };

        if (Array.isArray(rawBanners) && rawBanners.length > 0) {
            rawBanners.forEach(b => pushEntry(b?.name, b?.endDate, b?.tag));
        } else if (Array.isArray(fallbackFeatured)) {
            fallbackFeatured.forEach(name => pushEntry(name, null, ''));
        }
        return list;
    };

    const updateTimer = (forceText = false) => {
        if (!forceText && (document.hidden || document.body.classList.contains('modal-open'))) return;

        const isEn = currentLang === 'en';
        let endMs = Date.parse(timerData.endDate);
        if (Number.isNaN(endMs)) return;

        let startMs = Date.parse(timerData.startDate);
        if (Number.isNaN(startMs)) startMs = endMs - 20 * 86400000;

        const now = Date.now();
        let patch = timerData.patch || '3.4';
        let phase = parseInt(timerData.phase || '1', 10);
        let rolledOver = false;
        let usedNextPatch = false;

        // 1. Bascule prioritaire sur nextPatch (dates exactes Prydwen) avant tout fallback +21j
        if (now >= endMs && timerData.nextPatch && timerData.nextPatch.startDate && timerData.nextPatch.endDate) {
            const npStart = Date.parse(timerData.nextPatch.startDate);
            const npEnd = Date.parse(timerData.nextPatch.endDate);
            if (!Number.isNaN(npStart) && !Number.isNaN(npEnd) && now < npEnd) {
                patch = timerData.nextPatch.patch || patch;
                phase = parseInt(timerData.nextPatch.phase || '1', 10);
                startMs = npStart;
                endMs = npEnd;
                usedNextPatch = true;
            }
        }

        // 2. Fallback de secours uniquement si nextPatch est absent ou lui-même dépassé
        while (now >= endMs) {
            rolledOver = true;
            startMs = endMs;
            endMs += 21 * 24 * 60 * 60 * 1000;
            if (phase === 1) {
                phase = 2;
            } else {
                phase = 1;
                const parts = String(patch).split('.');
                patch = `${parts[0]}.${parseInt(parts[1] || '0', 10) + 1}`;
            }
        }

        const isUpcoming = !rolledOver && now < startMs;
        const targetMs = isUpcoming ? startMs : endMs;
        const diffSec = Math.max(0, Math.floor((targetMs - now) / 1000));
        const days = Math.floor(diffSec / 86400);
        const hours = Math.floor((diffSec % 86400) / 3600);
        const mins = Math.floor((diffSec % 3600) / 60);
        const secs = diffSec % 60;

        const totalSpan = Math.max(1, endMs - startMs);
        const rawProgressPct = isUpcoming ? 0 : Math.min(100, Math.max(0, ((now - startMs) / totalSpan) * 100));
        const progressInt = Math.round(rawProgressPct);
        const barProgressPct = isUpcoming ? 0 : Math.max(2, rawProgressPct);
        const progWidth = `${barProgressPct.toFixed(1)}%`;

        const urgency = (!isUpcoming && diffSec <= 86400)
            ? 'critical'
            : ((!isUpcoming && diffSec <= 259200) ? 'soon' : 'normal');
        const urgentPulse = (!isUpcoming && diffSec <= 172800) ? '1' : '0';

        if (forceText || urgency !== lastUrgency || urgentPulse !== lastUrgentPulse) {
            if (desktopBox) {
                desktopBox.setAttribute('data-urgency', urgency);
                desktopBox.setAttribute('data-urgent-pulse', urgentPulse);
            }
            if (mobileBox) {
                mobileBox.setAttribute('data-urgency', urgency);
                mobileBox.setAttribute('data-urgent-pulse', urgentPulse);
            }
            lastUrgency = urgency;
            lastUrgentPulse = urgentPulse;
        }
        if (forceText || progWidth !== lastProgWidth) {
            progFills.forEach(el => { el.style.width = progWidth; });
            lastProgWidth = progWidth;
        }

        const dUnit = isEn ? 'D' : 'J';
        const phaseTxt = `PATCH ${patch} • P${phase}`;
        const subTxt = isUpcoming
            ? (isEn ? `PATCH ${patch} IN` : `PATCH ${patch} DANS`)
            : (phase === 1
                ? (isEn ? 'P2 IN' : 'P2 DANS')
                : (isEn ? 'NEXT PATCH' : 'PATCH SUIV.'));

        if (forceText || phaseTxt !== lastLabelTxt) {
            badges.forEach(el => { el.textContent = `${patch} • P${phase}`; });
            labels.forEach(el => { el.textContent = phaseTxt; });
            lastLabelTxt = phaseTxt;
        }
        if (forceText || subTxt !== lastSubTxt) {
            subs.forEach(el => { el.textContent = subTxt; });
            lastSubTxt = subTxt;
        }
        if (forceText) {
            clocks.forEach(el => patchClockEl(el, days, hours, mins, secs, dUnit));
        } else {
            const visibleClock = (window.innerWidth >= 1360 ? desktopBox : mobileBox)?.querySelector('.patch-timer-clock');
            patchClockEl(visibleClock, days, hours, mins, secs, dUnit);
        }

        let featuredBanners = [];
        if (!rolledOver) {
            if (usedNextPatch && timerData.nextPatch) {
                const np = timerData.nextPatch;
                featuredBanners = resolveBannerItems(np.banners, np.featured, endMs, now, isEn, true);
                // Conserve les bannières prolongées encore actives (ex: Kafka jusqu'au 21 janv. pendant le début de la 3.5)
                const carryOver = resolveBannerItems(timerData.banners, null, endMs, now, isEn, false);
                carryOver.forEach(item => {
                    if (!featuredBanners.some(x => x.agent.name === item.agent.name)) {
                        featuredBanners.push(item);
                    }
                });
            } else {
                featuredBanners = resolveBannerItems(timerData.banners, timerData.featured, endMs, now, isEn, isUpcoming);
            }
        }

        const bannerSig = featuredBanners.map(b => `${b.agent.name}:${b.customEnd}`).join(',');
        const popSig = `${currentLang}|${patch}|${phase}|${progressInt}|${progWidth}|${isUpcoming ? 1 : 0}|${rolledOver ? 1 : 0}|${bannerSig}`;
        if (forceText || popSig !== lastPopoverSig) {
            const dateRangeFormatted = formatDateRange(startMs, endMs, isEn);

            const popHTML = buildPopoverHTML({
                patch, phase, dateRangeFormatted,
                progressInt, barWidth: progWidth, isUpcoming, featuredBanners, isEn
            });
            if (desktopPopover) desktopPopover.innerHTML = popHTML;
            if (mobileDetails) mobileDetails.innerHTML = popHTML;
            lastPopoverSig = popSig;
        }
    };

    window.refreshPatchTimerLang = () => updateTimer(true);
    window.syncPatchTimer = () => updateTimer(false);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) updateTimer(false);
    });
    updateTimer(true);
    setInterval(() => updateTimer(false), 1000);
}
