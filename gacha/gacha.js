// gacha/gacha.js - Simulateur Recherche de Signal ZZZ (Pastilles Rouges Séparées, Tout Récupérer, Jauges & Historique Mobile)
(async function () {
    const ASSETS = {
        polychrome: 'assets/Gacha/polychrome.webp',
        tape: 'assets/Gacha/tape.webp',
        residual: 'assets/Gacha/residual.webp'
    };

    const STORAGE_KEY = 'zzz_proxyqg_gacha_v1';
    const STORAGE_BACKUP_KEY = 'zzz_proxyqg_gacha_backup_v1';
    const IDB_NAME = 'ProxyQG_Gacha_DB';
    const IDB_STORE = 'save_store';

    const DAILY_GUIDE_CAP = 10;

    // Paliers adaptatifs INFINIS : une fois les paliers de base franchis, chaque succès continue à l'infini
    const ACH_CONFIG = {
        a1: { baseT: [10, 30, 60, 100, 150, 200],      stepT: 50,  baseR: [320, 480, 640, 800, 1000, 1200], stepR: 600, val: (st) => st.totalPulls || 0 },
        a2: { baseT: [1, 3, 6, 10, 15, 20],            stepT: 5,   baseR: [400, 600, 800, 1000, 1200, 1600], stepR: 800, val: (st) => st.totalSPulls || 0 },
        a3: { baseT: [3, 8, 15, 25, 40, 60],           stepT: 20,  baseR: [300, 500, 640, 800, 1000, 1200], stepR: 640, val: (st) => st.totalAgentsObtained || 0 },
        a4: { baseT: [10, 25, 50, 80, 120, 170],       stepT: 50,  baseR: [300, 450, 600, 800, 1000, 1200], stepR: 500, val: (st) => st.totalGearObtained || 0 },
        a5: { baseT: [5, 12, 20, 30, 45, 60],          stepT: 15,  baseR: [300, 400, 500, 600, 800, 1000],  stepR: 500, val: (st) => st.totalGuidesRead || 0 },
        a6: { baseT: [40, 120, 240, 400, 600, 850],    stepT: 250, baseR: [300, 450, 600, 800, 1000, 1200], stepR: 600, val: (st) => st.totalDupesRes || 0 }
    };

    function getAchPrevTarget(key, tierIdx) {
        const cfg = ACH_CONFIG[key];
        const idx = Math.max(0, tierIdx || 0);
        if (idx === 0) return 0;
        const len = cfg.baseT.length;
        return (idx - 1) < len
            ? cfg.baseT[idx - 1]
            : cfg.baseT[len - 1] + (idx - len) * cfg.stepT;
    }

    function getAchTierData(key, tierIdx, st) {
        const cfg = ACH_CONFIG[key];
        const idx = Math.max(0, tierIdx || 0);
        const len = cfg.baseT.length;
        const target = idx < len
            ? cfg.baseT[idx]
            : cfg.baseT[len - 1] + (idx - len + 1) * cfg.stepT;
        const prevTarget = getAchPrevTarget(key, idx);
        const reward = idx < len
            ? cfg.baseR[idx]
            : cfg.stepR;
        const currentVal = cfg.val(st);
        return { tier: idx + 1, prevTarget, target, reward, currentVal };
    }

    let DICT = null;
    let buildsLoadPromise = null;
    let modalEl = null;
    let animOverlayEl = null;
    let poolReady = false;
    let poolLoadPromise = null;
    let extLoadPromise = null;
    let SHARED_EXT = { loaded: false, guides: {}, discs: {}, engines: {}, agentStats: {} };
    let POOL = { S_featured: [], S_all: [], A_all: [], B_all: [], allCatalog: [] };
    let bannerInfo = { featuredNames: ['Phoenix', 'Velina'] };
    let activeTab = 'search';
    let colFilterType = 'all';
    let colFilterRank = 'all';
    let colFilterElem = 'all';
    let colFilterRole = 'all';
    let colFavOnly = false;
    let colSortMode = 'default';
    let colSearchQuery = '';
    let colShowLocked = false;
    let colMobFiltersOpen = false;
    let skipRequested = false;
    let questMobTab = 'daily';
    let localStorageQuotaWarned = false;

    async function ensureDictLoaded() {
        if (DICT) return;
        try {
            const i18nV = window.__gachaVersions?.i18n || 18;
            const mod = await import(`./gacha-i18n.js?v=${i18nV}`);
            DICT = mod.GACHA_I18N;
        } catch (e) {
            console.error('Erreur chargement gacha-i18n.js :', e);
        }
    }

    function getLang() {
        const switcher = document.getElementById('langSwitcher');
        const attr = switcher && switcher.getAttribute('data-active');
        if (attr) return attr;
        try { return localStorage.getItem('zzz_lang') || 'fr'; } catch (e) { return 'fr'; }
    }

    function L() {
        const lang = getLang();
        return (DICT && DICT[lang]) || (DICT && DICT.fr) || {};
    }

    try {
        if (navigator.storage && navigator.storage.persist) {
            navigator.storage.persist().catch(() => {});
        }
    } catch (e) {}

    // ==========================================
    // 1. TRIPLE PERSISTANCE & SYNCHRO RÉTROACTIVE
    // ==========================================
    let cachedIdbPromise = null;
    function openIDB() {
        if (cachedIdbPromise) return cachedIdbPromise;
        cachedIdbPromise = new Promise((resolve) => {
            if (!('indexedDB' in window)) return resolve(null);
            try {
                const req = indexedDB.open(IDB_NAME, 1);
                req.onupgradeneeded = (ev) => {
                    const db = ev.target.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE);
                    }
                };
                req.onsuccess = () => {
                    const db = req.result;
                    db.onclose = () => { cachedIdbPromise = null; };
                    resolve(db);
                };
                req.onerror = () => { cachedIdbPromise = null; resolve(null); };
            } catch (e) {
                cachedIdbPromise = null;
                resolve(null);
            }
        });
        return cachedIdbPromise;
    }

    async function saveToIDB(stateObj) {
        const db = await openIDB();
        if (!db) return;
        try {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put(stateObj, 'main');
        } catch (e) {}
    }

    async function readFromIDB() {
        const db = await openIDB();
        if (!db) return null;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readonly');
                const req = tx.objectStore(IDB_STORE).get('main');
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch (e) {
                resolve(null);
            }
        });
    }

    function getTodayStr() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function normalizeState(state) {
        const today = getTodayStr();
        if (!state || typeof state !== 'object') {
            state = {
                polychromes: 3200,
                tapes: 10,
                residual: 0,
                pityS: 0,
                pityA: 0,
                guaranteedFeatured: false,
                selectedRateUp: '',
                selectedEngineUp: '',
                totalPulls: 0,
                totalSPulls: 0,
                totalAPulls: 0,
                totalDupesRes: 0,
                totalGuidesRead: 0,
                recentDrops: [],
                achievements: { a1: 0, a2: 0, a3: 0, a4: 0, a5: 0, a6: 0 },
                inventory: {},
                daily: {
                    date: today,
                    visitDone: true,
                    pullsToday: 0,
                    freePackClaimed: false,
                    guidesOpened: [],
                    itemsInspected: [],
                    claimed: { q1: false, q2: false, q3: false, q4: false, q5: false, q6: false }
                }
            };
        }

        const safeInt = (v, fb = 0, max = Infinity) => {
            const n = Number(v);
            return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : fb;
        };
        state.polychromes = safeInt(state.polychromes, 3200);
        state.tapes = safeInt(state.tapes, 10);
        state.residual = safeInt(state.residual, 0);
        state.pityS = safeInt(state.pityS, 0, 89);
        state.pityA = safeInt(state.pityA, 0, 9);
        state.totalPulls = safeInt(state.totalPulls, 0);
        state.totalSPulls = safeInt(state.totalSPulls, 0);
        state.totalAPulls = safeInt(state.totalAPulls, 0);
        state.totalDupesRes = safeInt(state.totalDupesRes, 0);
        state.totalGuidesRead = safeInt(state.totalGuidesRead, 0);
        state.guaranteedFeatured = !!state.guaranteedFeatured;
        state.activeBanner = state.activeBanner === 'engine' ? 'engine' : 'agent';
        if (!state.selectedEngineUp && typeof state.selectedRateUp2 === 'string' && state.selectedRateUp2.startsWith('engine_')) {
            state.selectedEngineUp = state.selectedRateUp2.replace(/^engine_/, '');
        }
        delete state.selectedRateUp2;
        if (typeof state.selectedEngineUp !== 'string') state.selectedEngineUp = '';
        state.quickPull = !!state.quickPull;

        if (!state.inventory || typeof state.inventory !== 'object') state.inventory = {};
        if (!Array.isArray(state.recentDrops)) state.recentDrops = [];
        if (!state.achievements || typeof state.achievements !== 'object') state.achievements = { a1: 0, a2: 0, a3: 0, a4: 0, a5: 0, a6: 0 };
        if (!Array.isArray(state.favorites)) state.favorites = [];
        state.favorites = [...new Set(state.favorites.filter(x => typeof x === 'string' && x.trim()))];

        if (state.buildSystem !== undefined) {
            if (!state.buildSystem || typeof state.buildSystem !== 'object') {
                state.buildSystem = { craftedDiscs: [], agentBuilds: {}, usedGachaDiscs: {}, claimedBadges: {} };
            } else {
                if (!Array.isArray(state.buildSystem.craftedDiscs)) state.buildSystem.craftedDiscs = [];
                state.buildSystem.craftedDiscs = state.buildSystem.craftedDiscs.filter(d =>
                    d && typeof d === 'object' && typeof d.uid === 'string' && typeof d.setKey === 'string'
                );
                if (!state.buildSystem.agentBuilds || typeof state.buildSystem.agentBuilds !== 'object') state.buildSystem.agentBuilds = {};
                if (!state.buildSystem.usedGachaDiscs || typeof state.buildSystem.usedGachaDiscs !== 'object') state.buildSystem.usedGachaDiscs = {};
                if (!state.buildSystem.claimedBadges || typeof state.buildSystem.claimedBadges !== 'object') state.buildSystem.claimedBadges = {};
            }
        }

        let invSCount = 0;
        let invACount = 0;
        let invAgentsTotal = 0;
        let invGearTotal = 0;
        const fallbackRecent = [];
        Object.entries(state.inventory).forEach(([id, it]) => {
            const c = it.count || 0;
            if (it.type === 'agent') invAgentsTotal += c;
            else invGearTotal += c;
            if (it.rank === 'S') {
                invSCount += c;
                fallbackRecent.unshift({ id, type: it.type, rank: 'S', rawKey: it.rawKey, nameFr: it.nameFr || it.name, nameEn: it.nameEn || it.name, img: it.img });
            } else if (it.rank === 'A') {
                invACount += c;
                fallbackRecent.push({ id, type: it.type, rank: 'A', rawKey: it.rawKey, nameFr: it.nameFr || it.name, nameEn: it.nameEn || it.name, img: it.img });
            }
        });

        state.totalSPulls = Math.max(state.totalSPulls || 0, invSCount);
        state.totalAPulls = Math.max(state.totalAPulls || 0, invACount);
        state.totalDupesRes = Math.max(state.totalDupesRes || 0, state.residual || 0);
        state.totalAgentsObtained = Math.max(safeInt(state.totalAgentsObtained, 0), invAgentsTotal, getAchPrevTarget('a3', state.achievements?.a3 || 0));
        state.totalGearObtained = Math.max(safeInt(state.totalGearObtained, 0), invGearTotal, getAchPrevTarget('a4', state.achievements?.a4 || 0));
        if (state.recentDrops.length === 0 && fallbackRecent.length > 0) {
            state.recentDrops = fallbackRecent.slice(0, 14);
        }

        if (!state.daily || state.daily.date !== today) {
            state.daily = {
                date: today,
                visitDone: true,
                pullsToday: 0,
                freePackClaimed: false,
                guidesOpened: [],
                itemsInspected: [],
                claimed: { q1: false, q2: false, q3: false, q4: false, q5: false, q6: false }
            };
        } else {
            state.daily.visitDone = true;
            if (typeof state.daily.pullsToday !== 'number') state.daily.pullsToday = 0;
            if (!state.daily.claimed) state.daily.claimed = {};
            if (!Array.isArray(state.daily.guidesOpened)) state.daily.guidesOpened = [];
            if (!Array.isArray(state.daily.itemsInspected)) state.daily.itemsInspected = [];
        }

        // Garantit que le cumul de guides lus est toujours au moins égal aux guides lus aujourd'hui
        state.totalGuidesRead = Math.max(state.totalGuidesRead || 0, state.daily.guidesOpened.length);

        if (!state.discPackV2Migrated) {
            Object.values(state.inventory).forEach(it => {
                if (it && it.type === 'disc' && (it.count || 0) > 0) {
                    it.count = it.count * (Math.floor(Math.random() * 4) + 2);
                }
            });
            state.discPackV2Migrated = true;
        }

        if (!Number.isFinite(state.updatedAt)) state.updatedAt = Date.now();
        return state;
    }

    function scoreState(st) {
        if (!st || typeof st !== 'object') return -1;
        const invCount = Object.keys(st.inventory || {}).length;
        const invCopies = Object.values(st.inventory || {}).reduce((acc, it) => acc + (Number(it?.count) || 0), 0);
        const craftedCount = Array.isArray(st.buildSystem?.craftedDiscs) ? st.buildSystem.craftedDiscs.length : 0;
        const buildsCount = Object.values(st.buildSystem?.agentBuilds || {}).filter(ab =>
            ab && (ab.engineKey || Object.values(ab.discs || {}).some(Boolean))
        ).length;
        const currencyEq = (Number(st.polychromes) || 0) + (Number(st.tapes) || 0) * 160 + (Number(st.residual) || 0) * 8;
        return (st.totalPulls || 0) * 100
            + invCount * 15
            + invCopies * 2
            + craftedCount * 5
            + buildsCount * 10
            + currencyEq * 0.001;
    }

    // Séparation stricte entre les notifications de Quêtes et la notification du Pack Gratuit Magasin
    function hasClaimableQuestsOrAch(st) {
        if (!st || !st.daily) return false;
        const d = st.daily;
        const dailyReady = (d.visitDone && !d.claimed.q1)
            || (d.guidesOpened.length >= 3 && !d.claimed.q2)
            || (d.itemsInspected.length >= 2 && !d.claimed.q3)
            || (d.pullsToday >= 1 && !d.claimed.q4)
            || (d.guidesOpened.length >= 6 && !d.claimed.q5)
            || (d.pullsToday >= 10 && !d.claimed.q6);

        const achReady = Object.keys(ACH_CONFIG).some((key) => {
            const tierIdx = st.achievements?.[key] || 0;
            const info = getAchTierData(key, tierIdx, st);
            return info.currentVal >= info.target;
        });

        return dailyReady || achReady;
    }

    function hasClaimableShopFreePack(st) {
        if (!st || !st.daily) return false;
        return !st.daily.freePackClaimed;
    }

    function updateQuestNotificationDot(st) {
        const questsReady = hasClaimableQuestsOrAch(st);
        const shopReady = hasClaimableShopFreePack(st);
        const badgesReady = !!(window.ZZZBuilds && typeof window.ZZZBuilds.hasClaimableBadges === 'function' && window.ZZZBuilds.hasClaimableBadges(st));

        // Pastille uniquement sur l'onglet Quêtes & Succès
        const qDot = document.getElementById('gacha-dot-quests');
        if (qDot) qDot.style.display = questsReady ? 'block' : 'none';

        // Pastille uniquement sur l'onglet Magasin
        const sDot = document.getElementById('gacha-dot-shop');
        if (sDot) sDot.style.display = shopReady ? 'block' : 'none';

        // Pastille uniquement sur l'onglet Badges
        const bDot = document.getElementById('gacha-dot-badges');
        if (bDot) bDot.style.display = badgesReady ? 'block' : 'none';
    }

    let secondaryBackupTimer = null;
    let pendingSecondaryPayload = null;

    function flushSecondaryBackups() {
        if (!pendingSecondaryPayload) return;
        const { state, raw } = pendingSecondaryPayload;
        pendingSecondaryPayload = null;
        clearTimeout(secondaryBackupTimer);
        secondaryBackupTimer = null;
        try {
            if (raw && raw.length < 1500000) {
                localStorage.setItem(STORAGE_BACKUP_KEY, raw);
            } else {
                localStorage.removeItem(STORAGE_BACKUP_KEY);
            }
        } catch (e) {}
        saveToIDB(state);
    }

    window.addEventListener('pagehide', flushSecondaryBackups);

    function saveState(state) {
        state.updatedAt = Date.now();
        let raw = '';
        try {
            raw = JSON.stringify(state);
            try {
                localStorage.setItem(STORAGE_KEY, raw);
            } catch (err) {
                try {
                    localStorage.removeItem(STORAGE_BACKUP_KEY);
                    localStorage.setItem(STORAGE_KEY, raw);
                } catch (err2) {
                    if (!localStorageQuotaWarned) {
                        localStorageQuotaWarned = true;
                        showGachaToast(
                            getLang() === 'en'
                                ? 'Storage full — saved in IndexedDB (export a backup).'
                                : 'Stockage local saturé — sauvé dans IndexedDB (exportez une sauvegarde).',
                            'warn'
                        );
                    }
                }
            }
        } catch (e) {}
        pendingSecondaryPayload = { state, raw };
        clearTimeout(secondaryBackupTimer);
        secondaryBackupTimer = setTimeout(flushSecondaryBackups, 600);
        updateQuestNotificationDot(state);
    }

    let GState = null;

    function loadState(persist = true) {
        let s1 = null, s2 = null;
        try {
            const r1 = localStorage.getItem(STORAGE_KEY);
            if (r1) s1 = JSON.parse(r1);
        } catch (e) {}
        try {
            const r2 = localStorage.getItem(STORAGE_BACKUP_KEY);
            if (r2) s2 = JSON.parse(r2);
        } catch (e) {}

        let best = scoreState(s2) > scoreState(s1) ? s2 : s1;
        if (GState && (localStorageQuotaWarned || (Number(GState.updatedAt) || 0) > (Number(best?.updatedAt) || 0))) {
            best = GState;
        }
        const normalized = normalizeState(best);
        if (persist || !s1) {
            saveState(normalized);
        }
        return normalized;
    }

    GState = loadState();

    function ensureTodayState() {
        const today = getTodayStr();
        if (!GState || !GState.daily || GState.daily.date !== today) {
            GState = normalizeState(GState);
            saveState(GState);
        }
        return GState;
    }

    // ==========================================
    // 2. OUVERTURE / FERMETURE & HISTORIQUE
    // ==========================================
    let miniCardOverlayEl = null;
    let gachaOpenedAt = 0;

    let ignoreNextGachaPop = false;
    let tvAnimTimers = [];
    let tvAnimSession = 0;

    function clearTVAnimTimers() {
        tvAnimSession += 1;
        tvAnimTimers.forEach(id => clearTimeout(id));
        tvAnimTimers = [];
        if (animOverlayEl) animOverlayEl.onclick = null;
    }

    function pushGachaSubState(subName) {
        try {
            if (!window.history.state?.gachaSub) {
                window.history.pushState({ gachaOpen: true, gachaSub: subName || 'drawer' }, '', window.location.href);
            }
        } catch (e) {}
    }

    function popGachaSubState() {
        try {
            if (window.history.state?.gachaSub) {
                ignoreNextGachaPop = true;
                window.history.back();
            }
        } catch (e) {}
    }

    function closeGachaModal(fromPopState = false) {
        if (!modalEl) return;
        clearTVAnimTimers();
        window.ZZZBuilds?.closeAllDrawers?.();
        modalEl.classList.remove('visible');
        if (animOverlayEl) animOverlayEl.classList.remove('active');
        if (miniCardOverlayEl) miniCardOverlayEl.classList.remove('active');
        document.body.classList.remove('modal-open');
        if (!fromPopState && window.history.state?.gachaOpen) {
            try {
                const steps = window.history.state?.gachaSub ? -2 : -1;
                ignoreNextGachaPop = true;
                window.history.go(steps);
            } catch (e) {}
        }
    }
    window.closeGachaModal = () => closeGachaModal(false);

    window.__realOpenGachaModal = window.openGachaModal = async function () {
        gachaOpenedAt = Date.now();
        const mobFilter = document.getElementById('mobileFilterModal');
        if (mobFilter && !mobFilter.classList.contains('hidden')) {
            await new Promise(r => setTimeout(r, 45));
            gachaOpenedAt = Date.now();
        }

        await Promise.all([
            ensureDictLoaded(),
            ensurePoolLoaded()
        ]);
        createModalDOM();
        window.ZZZBuilds?.initTabs?.();
        ensureTodayState();
        refreshModalStaticLabels();
        renderCurrentTab(true);

        gachaOpenedAt = Date.now();
        document.body.classList.add('modal-open');
        if (!window.history.state?.gachaOpen) {
            try { window.history.pushState({ gachaOpen: true }, '', window.location.href); } catch (e) {}
        }
        modalEl.classList.add('visible');
        ensureExtDataLoaded();

        buildsLoadPromise?.then(() => {
            window.ZZZBuilds?.initTabs?.();
            updateQuestNotificationDot(GState);
        });

        setTimeout(() => {
            if (modalEl && modalEl.classList.contains('visible')) {
                document.body.classList.add('modal-open');
            }
        }, 320);
    };

    window.addEventListener('popstate', (e) => {
        if (ignoreNextGachaPop) {
            ignoreNextGachaPop = false;
            return;
        }
        // Ignore tout popstate résiduel déclenché par la fermeture du menu mobile lors de l'ouverture du Gacha
        if (Date.now() - gachaOpenedAt < 500) {
            return;
        }
        const engTip = document.getElementById('proxy-tooltip');
        const discTip = document.getElementById('disc-tooltip-modal');
        if ((engTip && engTip.classList.contains('visible')) ||
            (discTip && discTip.classList.contains('visible'))) {
            return;
        }
        if (miniCardOverlayEl && miniCardOverlayEl.classList.contains('active')) {
            miniCardOverlayEl.classList.remove('active');
            if (!window.history.state?.gachaOpen) {
                try { window.history.pushState({ gachaOpen: true }, '', window.location.href); } catch (err) {}
            }
            return;
        }
        if (animOverlayEl && animOverlayEl.classList.contains('active')) {
            clearTVAnimTimers();
            animOverlayEl.classList.remove('active');
            renderCurrentTab(false);
            if (!window.history.state?.gachaOpen) {
                try { window.history.pushState({ gachaOpen: true }, '', window.location.href); } catch (err) {}
            }
            return;
        }
        if (window.ZZZBuilds?.closeTopDrawer?.(true)) {
            return;
        }
        if (e.state && e.state.gachaOpen) {
            return;
        }
        if (modalEl && modalEl.classList.contains('visible')) {
            closeGachaModal(true);
        }
    });

    readFromIDB().then(idbState => {
        if (!idbState || typeof idbState !== 'object') return;
        const idbScore = scoreState(idbState);
        const curScore = scoreState(GState);
        const idbTs = Number(idbState.updatedAt) || 0;
        const curTs = Number(GState.updatedAt) || 0;
        const shouldRecover = (idbScore > curScore + 50)
            || (idbTs > curTs && idbScore >= curScore * 0.85);
        if (shouldRecover) {
            GState = normalizeState(idbState);
            saveState(GState);
            if (modalEl && modalEl.classList.contains('visible')) renderCurrentTab(false);
        }
    });

    // ==========================================
    // 3. QUÊTES (1 FOIS PAR AGENT/JOUR, CAP 10/JOUR, FLÈCHES < > INCLUSES)
    // ==========================================
    function normalizeTrackedAgentName(agentName) {
        const raw = String(agentName || '').trim();
        if (!raw) return '';
        const low = raw.toLowerCase();
        if (low === 'nothing') return '';
        if (low === "dame de l'aurore" || low === 'dame de l’aurore') return 'Sunbringer';
        if (low === 'jane doe') return 'Jane';
        return raw;
    }

    function trackGuideOpen(agentName) {
        const clean = normalizeTrackedAgentName(agentName);
        if (!clean) return;
        GState = loadState(false);
        // 1 seul comptage par agent par jour + plafond strict de 10 guides par jour
        const alreadyTracked = GState.daily.guidesOpened.some(
            n => normalizeTrackedAgentName(n).toLowerCase() === clean.toLowerCase()
        );
        if (alreadyTracked) return;
        if (GState.daily.guidesOpened.length >= DAILY_GUIDE_CAP) return;

        GState.daily.guidesOpened.push(clean);
        GState.totalGuidesRead = (GState.totalGuidesRead || 0) + 1;
        saveState(GState);
    }

    function trackEquipmentInspect(itemKey) {
        const clean = String(itemKey || '').trim();
        if (!clean || clean.toLowerCase() === 'nothing') return;
        GState = loadState(false);
        if (!GState.daily.itemsInspected.includes(clean)) {
            GState.daily.itemsInspected.push(clean);
            saveState(GState);
        }
    }

    // Détecte aussi l'ouverture d'un guide via les flèches Précédent / Suivant ou le clavier
    function setupGuideNavigationObserver() {
        const giantTitle = document.getElementById('modalGiantNameText');
        if (giantTitle && !giantTitle.__gachaWatched) {
            giantTitle.__gachaWatched = true;
            const obs = new MutationObserver(() => {
                const agModal = document.getElementById('agentDetailModal');
                if (agModal && !agModal.classList.contains('hidden')) {
                    const currentName = giantTitle.textContent.trim();
                    if (currentName) trackGuideOpen(currentName);
                }
            });
            obs.observe(giantTitle, { childList: true, characterData: true, subtree: true });
        }
    }
    setupGuideNavigationObserver();

    document.addEventListener('click', (e) => {
        if (e.target.closest('[onclick*="toggleFavorite"]')) return;
        setupGuideNavigationObserver();

        const agentCard = e.target.closest('[data-agent], [onclick*="openAgentDetail"], [data-tt-agent], [data-disc-agent]');
        if (agentCard) {
            const name = agentCard.getAttribute('data-agent')
                || agentCard.getAttribute('data-tt-agent')
                || agentCard.getAttribute('data-disc-agent')
                || (agentCard.getAttribute('onclick')?.match(/openAgentDetail\(\s*['"]([^'"]+)['"]/) || [])[1];
            if (name) trackGuideOpen(name);
        }

        if (e.target.closest('#prevAgentBtn, #nextAgentBtn')) {
            setTimeout(() => {
                const giantTitle = document.getElementById('modalGiantNameText');
                const currentName = giantTitle && giantTitle.textContent.trim();
                if (currentName) trackGuideOpen(currentName);
            }, 40);
        }

        const equipTrigger = e.target.closest('[data-engine], [data-disc]');
        if (equipTrigger) {
            const key = equipTrigger.getAttribute('data-engine') || equipTrigger.getAttribute('data-disc');
            if (key) trackEquipmentInspect(key);
        }

        if (e.target.closest('#langSwitcher')) {
            setTimeout(() => {
                if (modalEl && modalEl.classList.contains('visible')) {
                    refreshModalStaticLabels();
                    renderCurrentTab(false);
                }
            }, 50);
        }
    }, true);

    // ==========================================
    // 4. CHARGEMENT DU CATALOGUE COMPLET
    // ==========================================
    async function fetchCachedJson(url, storageKey, fallback, bootKey = null) {
        if (bootKey && window.__gachaBootFetch && window.__gachaBootFetch[bootKey]) {
            const bootPromise = window.__gachaBootFetch[bootKey];
            window.__gachaBootFetch[bootKey] = null;
            try {
                const bootData = await bootPromise;
                if (bootData && typeof bootData === 'object' && Object.keys(bootData).length > 0) {
                    return bootData;
                }
            } catch (e) {}
        }
        if (storageKey) {
            try {
                const cached = sessionStorage.getItem(storageKey);
                if (cached) {
                    const parsed = JSON.parse(cached);
                    if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
                        return parsed;
                    }
                }
            } catch (e) {
                try { sessionStorage.removeItem(storageKey); } catch (_) {}
            }
        }
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (storageKey && data && typeof data === 'object' && Object.keys(data).length > 0) {
                try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch (e) {}
            }
            return data;
        } catch (e) {
            return fallback;
        }
    }

    async function ensurePoolLoaded() {
        if (poolReady) return;
        if (poolLoadPromise) return poolLoadPromise;
        poolLoadPromise = (async () => {
        try {
            const agentsPromise = (window.__initialData && typeof window.__initialData.then === 'function')
                ? window.__initialData.then(d => (Array.isArray(d?.[0]) ? d[0] : [])).catch(() => fetch('js/data/agents.json').then(r => r.json()).catch(() => []))
                : fetch('js/data/agents.json').then(r => r.json()).catch(() => []);

            const timerPromise = window.__patchTimerData
                ? Promise.resolve(window.__patchTimerData)
                : (window.__patchTimerPromise || fetch('js/data/patch_timer.json').then(r => r.json()).catch(() => null));

            const [agents, engines, discs, timer] = await Promise.all([
                agentsPromise,
                fetchCachedJson('js/data/engines.json', 'zzz_engines_db', {}, 'engines'),
                fetchCachedJson('js/data/discs.json', 'zzz_discs_db', {}, 'discs'),
                timerPromise
            ]);

            SHARED_EXT.discs = discs || {};
            SHARED_EXT.engines = engines || {};
            if (timer && Array.isArray(timer.featured) && timer.featured.length) {
                bannerInfo.featuredNames = timer.featured;
            }

            POOL = { S_featured: [], S_all: [], A_all: [], B_all: [], allCatalog: [] };

            agents.forEach(a => {
                const nameFr = a.name === 'Jane' ? 'Jane Doe' : (a.name === 'Sunbringer' ? "Dame de l'Aurore" : a.name);
                const nameEn = a.name === 'Jane' ? 'Jane Doe' : a.name;
                const item = {
                    id: `agent_${a.name}`,
                    type: 'agent',
                    nameFr,
                    nameEn,
                    rawKey: a.name,
                    rank: a.rank || 'S',
                    element: a.element || 'Physical',
                    role: a.role || 'Attack',
                    faction: a.faction || 'New Eridu',
                    img: `assets/Agents/${a.name}.webp`
                };
                POOL.allCatalog.push(item);
                if (item.rank === 'S') {
                    POOL.S_all.push(item);
                    if (bannerInfo.featuredNames.some(fn => fn.toLowerCase() === a.name.toLowerCase())) {
                        POOL.S_featured.push(item);
                    }
                } else {
                    POOL.A_all.push(item);
                }
            });

            const extractMaxToken = (str) => {
                if (!str) return '';
                const parts = String(str).split(/\s*[-–—]\s*/);
                return (parts[parts.length - 1] || '').trim();
            };

            Object.entries(engines).forEach(([key, eng]) => {
                const isArmorer = String(eng.specialty || '').toLowerCase() === 'armorer';
                const rk = eng.rank || 'A';
                const baseVal = extractMaxToken(eng.stats?.base || eng.baseAtk)
                    || String(isArmorer ? (rk === 'S' ? 446 : 356) : (rk === 'S' ? 713 : 594));
                const advLabelFr = eng.stats?.advancedLabel?.fr || (isArmorer ? 'DÉF %' : 'ATQ %');
                const advLabelEn = eng.stats?.advancedLabel?.en || (isArmorer ? 'DEF %' : 'ATK %');
                const advVal = extractMaxToken(eng.stats?.advanced)
                    || (isArmorer ? (rk === 'S' ? '48%' : '40%') : (rk === 'S' ? '30%' : '24%'));

                const item = {
                    id: `engine_${key}`,
                    type: 'engine',
                    nameFr: eng.name?.fr || eng.name?.en || key,
                    nameEn: eng.name?.en || eng.name?.fr || key,
                    rawKey: key,
                    rank: rk,
                    role: eng.specialty || '',
                    img: `assets/W-Engine/${(eng.img || '').replace('.png', '.webp')}`,
                    isArmorer,
                    stats: { baseVal, advLabelFr, advLabelEn, advVal },
                    sigAgent: eng.agent || eng.owner || ''
                };
                POOL.allCatalog.push(item);
                if (item.rank === 'S') {
                    POOL.S_all.push(item);
                } else if (item.rank === 'A') {
                    POOL.A_all.push(item);
                } else {
                    POOL.B_all.push(item);
                }
            });

            Object.entries(discs).forEach(([key, d]) => {
                const item = {
                    id: `disc_${key}`,
                    type: 'disc',
                    nameFr: d.name?.fr || d.name?.en || key,
                    nameEn: d.name?.en || d.name?.fr || key,
                    rawKey: key,
                    rank: 'A',
                    role: 'Drive Disc',
                    img: `assets/Disque/${d.img}`
                };
                POOL.allCatalog.push(item);
                POOL.A_all.push(item);
            });

            if (POOL.S_featured.length === 0 && POOL.S_all.length > 0) {
                POOL.S_featured = POOL.S_all.filter(i => i.type === 'agent').slice(-2);
            }

            poolReady = POOL.S_all.length > 0 && POOL.A_all.length > 0 && POOL.B_all.length > 0;
        } catch (e) {
            console.error('Erreur chargement Gacha Pool:', e);
        } finally {
            poolLoadPromise = null;
        }
        })();
        return poolLoadPromise;
    }

    function applySigAgentsFromDb(agentDb) {
        if (!agentDb || typeof agentDb !== 'object') return;
        const sAgentsByKey = new Map(
            POOL.S_all.filter(i => i.type === 'agent').map(a => [a.rawKey.toLowerCase(), a.rawKey])
        );
        const sEngines = POOL.S_all.filter(i => i.type === 'engine');
        const engOwners = new Map();

        Object.entries(agentDb).forEach(([dbKey, entry]) => {
            const normAg = dbKey === 'Jane Doe' ? 'Jane' : dbKey;
            const agRaw = sAgentsByKey.get(normAg.toLowerCase());
            const firstEng = entry?.engines?.[0];
            if (!agRaw || !firstEng) return;
            const rawImg = String(firstEng.img || firstEng.id || '').replace(/\.(png|webp)$/i, '').toLowerCase();
            const match = sEngines.find(e =>
                e.rawKey.toLowerCase() === rawImg
                || e.img.toLowerCase().includes(`/${rawImg}.webp`)
                || (firstEng.name && e.rawKey.toLowerCase() === String(firstEng.name).toLowerCase())
            );
            if (match) {
                if (!engOwners.has(match.id)) engOwners.set(match.id, new Set());
                engOwners.get(match.id).add(agRaw);
            }
        });

        sEngines.forEach(e => {
            if (!e.sigAgent) {
                const owners = engOwners.get(e.id);
                if (owners && owners.size === 1) e.sigAgent = [...owners][0];
            }
        });
    }

    function ensureExtDataLoaded() {
        if (SHARED_EXT.loaded) return Promise.resolve(SHARED_EXT);
        if (extLoadPromise) return extLoadPromise;
        extLoadPromise = (async () => {
            try {
                if (!poolReady) await ensurePoolLoaded();
                const [agentDb, agentStats] = await Promise.all([
                    fetchCachedJson('js/data/agent_database.json', 'zzz_agent_db', {}, 'agentDb'),
                    fetchCachedJson('js/data/agent_stats.json', 'zzz_agent_stats_db', {}, 'agentStats')
                ]);
                SHARED_EXT.guides = agentDb || {};
                SHARED_EXT.agentStats = agentStats || {};
                if (Object.keys(SHARED_EXT.guides).length > 0) {
                    applySigAgentsFromDb(SHARED_EXT.guides);
                }
                SHARED_EXT.loaded = Object.keys(SHARED_EXT.guides).length > 0
                    && Object.keys(SHARED_EXT.discs).length > 0
                    && Object.keys(SHARED_EXT.engines).length > 0;
                if (activeTab === 'search' && GState.activeBanner === 'engine' && modalEl?.classList.contains('visible')) {
                    const mount = document.getElementById('gacha-view-mount');
                    if (mount && !document.getElementById('btn-sig-agent-card')) {
                        renderSearchStage(mount);
                    }
                }
                return SHARED_EXT;
            } catch (e) {
                return SHARED_EXT;
            } finally {
                extLoadPromise = null;
            }
        })();
        return extLoadPromise;
    }

    function normSearch(str) {
        return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function itemName(item) {
        if (!item) return '';
        const isEn = getLang() === 'en';
        return (isEn ? (item.nameEn || item.nameFr || item.name) : (item.nameFr || item.nameEn || item.name)) || '';
    }

    const BANNER_ELEM_COLORS = {
        Physical: '#e8a838',
        Fire: '#f05432',
        Ice: '#00d5be',
        Frost: '#00d5be',
        Electric: '#3182eb',
        Ether: '#f23c8a',
        Wind: '#4da2f8',
        Aurora: '#fba2d0',
        Lumiflux: '#fba2d0',
        HonedEdge: '#e8a838',
        'Honed Edge': '#e8a838',
        Sepia: '#c88e34',
        'Auric Ink': '#c88e34',
        'Genesis Flare': '#38bdf8'
    };

    function getFeaturedAgent() {
        const sAgents = POOL.S_all.filter(i => i.type === 'agent');
        if (GState.selectedRateUp) {
            const custom = sAgents.find(a => a.rawKey === GState.selectedRateUp);
            if (custom) return custom;
        }
        return POOL.S_featured[0] || sAgents[sAgents.length - 1] || { id: 'agent_Velina', nameFr: 'Velina', rawKey: 'Velina', type: 'agent', rank: 'S', element: 'Wind', role: 'Attack', img: 'assets/Agents/Velina.webp' };
    }

    function getFeaturedEngine() {
        const sEngines = POOL.S_all.filter(i => i.type === 'engine');
        if (GState.selectedEngineUp) {
            const custom = sEngines.find(e => e.rawKey === GState.selectedEngineUp || e.id === GState.selectedEngineUp);
            if (custom) return custom;
        }
        return sEngines[sEngines.length - 1] || sEngines[0] || { id: 'engine_Dragonfire Mirage', nameFr: 'Dragonfire Mirage', rawKey: 'Dragonfire Mirage', type: 'engine', rank: 'S', role: 'Armorer', img: ASSETS.tape };
    }

    // ==========================================
    // 5. ALGORITHME DE TIRAGE (2 CANAUX • PITY UNIFIÉE) & RECYCLAGE
    // ==========================================
    function pickRandom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function registerItemToInventory(chosen) {
        const prev = GState.inventory[chosen.id];
        const isNew = !prev;
        // Chaque drop de Disque donne aléatoirement entre 2 et 5 exemplaires à graver
        const qtyAdded = chosen.type === 'disc' ? (Math.floor(Math.random() * 4) + 2) : 1;
        GState.inventory[chosen.id] = {
            count: (prev ? prev.count : 0) + qtyAdded,
            type: chosen.type,
            rank: chosen.rank,
            nameFr: chosen.nameFr,
            nameEn: chosen.nameEn,
            rawKey: chosen.rawKey,
            img: chosen.img
        };
        if (chosen.type === 'agent') {
            GState.totalAgentsObtained = (GState.totalAgentsObtained || 0) + qtyAdded;
        } else {
            GState.totalGearObtained = (GState.totalGearObtained || 0) + qtyAdded;
        }

        if (chosen.rank === 'S' || chosen.rank === 'A') {
            GState.recentDrops.unshift({
                id: chosen.id,
                type: chosen.type,
                rank: chosen.rank,
                rawKey: chosen.rawKey,
                nameFr: chosen.nameFr,
                nameEn: chosen.nameEn,
                img: chosen.img
            });
            if (GState.recentDrops.length > 30) GState.recentDrops.pop();
        }

        return { ...chosen, isNew, qtyAdded, count: GState.inventory[chosen.id].count };
    }

    function getBannerPityConfig(isEngine = GState.activeBanner === 'engine') {
        return isEngine
            ? { hard: 80, soft: 65, base: 0.01 }
            : { hard: 90, soft: 75, base: 0.006 };
    }

    function rollSingleItem() {
        GState.pityS += 1;
        GState.pityA += 1;
        GState.totalPulls += 1;
        GState.daily.pullsToday = (GState.daily.pullsToday || 0) + 1;

        const isEngineBanner = GState.activeBanner === 'engine';
        const pityCfg = getBannerPityConfig(isEngineBanner);

        let sChance = pityCfg.base;
        if (GState.pityS >= pityCfg.hard) {
            sChance = 1.0;
        } else if (GState.pityS >= pityCfg.soft) {
            sChance = pityCfg.base + (GState.pityS - (pityCfg.soft - 1)) * 0.06;
        }

        const rand = Math.random();
        let chosen = null;

        if (rand < sChance) {
            GState.pityS = 0;
            GState.pityA = 0;
            GState.totalSPulls = (GState.totalSPulls || 0) + 1;
            const target = isEngineBanner ? getFeaturedEngine() : getFeaturedAgent();
            const rateUpChance = isEngineBanner ? 0.75 : 0.50;
            const sameTypeS = POOL.S_all.filter(i => i.type === (isEngineBanner ? 'engine' : 'agent'));
            const offBannerPool = sameTypeS.filter(i => i.id !== target.id);

            if (GState.guaranteedFeatured) {
                chosen = target;
                GState.guaranteedFeatured = false;
            } else if (Math.random() < rateUpChance) {
                chosen = target;
                GState.guaranteedFeatured = false;
            } else {
                chosen = pickRandom(offBannerPool.length > 0 ? offBannerPool : sameTypeS);
                GState.guaranteedFeatured = true;
            }
            GState.residual += 40;
            GState.totalDupesRes = (GState.totalDupesRes || 0) + 40;
        } else if (GState.pityA >= 10 || rand < sChance + 0.094) {
            GState.pityA = 0;
            GState.totalAPulls = (GState.totalAPulls || 0) + 1;
            chosen = pickRandom(POOL.A_all);
            GState.residual += 8;
            GState.totalDupesRes = (GState.totalDupesRes || 0) + 8;
        } else {
            chosen = pickRandom(POOL.B_all);
            GState.residual += 2;
            GState.totalDupesRes = (GState.totalDupesRes || 0) + 2;
        }

        return registerItemToInventory(chosen);
    }

    function computeOvercapSurplus() {
        let totalExcess = 0;
        let totalGain = 0;
        const agentBuilds = Object.values(GState.buildSystem?.agentBuilds || {});
        Object.values(GState.inventory || {}).forEach(it => {
            if (it.type === 'agent') {
                const maxCap = 7;
                if ((it.count || 0) > maxCap) {
                    const diff = it.count - maxCap;
                    totalExcess += diff;
                    totalGain += diff * (it.rank === 'S' ? 40 : 10);
                }
            } else if (it.type === 'engine') {
                const equippedCount = agentBuilds.filter(ab => ab && ab.engineKey === it.rawKey).length;
                const keepCap = Math.max(5, equippedCount);
                if ((it.count || 0) > keepCap) {
                    const diff = it.count - keepCap;
                    totalExcess += diff;
                    totalGain += diff * (it.rank === 'S' ? 40 : (it.rank === 'A' ? 10 : 3));
                }
            }
        });
        return { totalExcess, totalGain };
    }

    // ==========================================
    // 6. DOM PRINCIPAL & TOPBAR (AVEC PASTILLES SÉPARÉES)
    // ==========================================
    function iconFallback(type) {
        if (type === 'poly') {
            return `onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23d7f70c%22><polygon points=%2212,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5%22/></svg>'"`;
        }
        if (type === 'res') {
            return `onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%2338bdf8%22><rect x=%224%22 y=%223%22 width=%2216%22 height=%2218%22 rx=%223%22/><circle cx=%2211%22 cy=%2213%22 r=%224%22 fill=%22%23a855f7%22/></svg>'"`;
        }
        return `onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%2338bdf8%22><circle cx=%2212%22 cy=%2212%22 r=%2210%22/><circle cx=%2212%22 cy=%2212%22 r=%224%22 fill=%22%23000%22/></svg>'"`;
    }

    function formatZZZCounter(num, digits = 8) {
        const n = Math.max(0, Math.floor(Number(num) || 0));
        const str = String(n);
        const zeros = '0'.repeat(Math.max(0, digits - str.length));
        return `<span class="gacha-curr-zeros">${zeros}</span><span class="gacha-curr-val">${str}</span>`;
    }

    function resIconHTML(size = 16) {
        return `<img class="gacha-res-ico" src="${ASSETS.residual}" alt="Signal résiduel" style="width:${size}px;height:${size}px;" ${iconFallback('res')}>`;
    }

    function calcIKLevel() {
        const xp = (GState.totalPulls || 0) * 15 + Object.keys(GState.inventory || {}).length * 40 + (GState.totalGuidesRead || 0) * 10;
        return Math.min(60, Math.max(1, Math.floor(1 + Math.sqrt(xp / 12))));
    }

    function createModalDOM() {
        if (modalEl) return;
        const t = L();

        modalEl = document.createElement('div');
        modalEl.id = 'zzz-gacha-modal';
        modalEl.innerHTML = `
            <svg width="0" height="0" style="position:absolute;width:0;height:0;pointer-events:none;" aria-hidden="true">
                <defs>
                    <filter id="gacha-splash-clean" color-interpolation-filters="sRGB">
                        <feComponentTransfer>
                            <feFuncA type="linear" slope="1.22" intercept="-0.16"/>
                        </feComponentTransfer>
                    </filter>
                </defs>
            </svg>
            <div class="gacha-bg-pattern"></div>
            <div class="gacha-topbar">
                <div class="gacha-top-left">
                    <button type="button" class="gacha-back-btn" id="gacha-close-btn">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M15 18l-6-6 6-6"/></svg>
                        <span id="gacha-lbl-back">${t.backBtn || 'Retour QG'}</span>
                    </button>
                    <div class="gacha-ik-badge" id="gacha-ui-iklvl">IK Lv. 1</div>
                </div>

                <div class="gacha-nav-pills">
                    <button type="button" class="gacha-nav-btn active" data-gtab="search">
                        <span class="gnav-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2.5"/><polyline points="17 2 12 7 7 2"/></svg></span>
                        <span class="gnav-lbl-full" id="gtab-lbl-search">${t.tabs?.search || 'Invocations'}</span>
                        <span class="gnav-lbl-mob" id="gtab-mob-search">${t.tabsMobile?.search || 'Invoc.'}</span>
                    </button>
                    <button type="button" class="gacha-nav-btn" data-gtab="quests">
                        <span class="gnav-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></span>
                        <span class="gnav-lbl-full" id="gtab-lbl-quests">${t.tabs?.quests || 'Quêtes & Succès'}</span>
                        <span class="gnav-lbl-mob" id="gtab-mob-quests">${t.tabsMobile?.quests || 'Quêtes'}</span>
                        <span class="gacha-quest-dot" id="gacha-dot-quests" style="display:none;"></span>
                    </button>
                    <button type="button" class="gacha-nav-btn" data-gtab="shop">
                        <span class="gnav-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></span>
                        <span class="gnav-lbl-full" id="gtab-lbl-shop">${t.tabs?.shop || 'Magasin'}</span>
                        <span class="gnav-lbl-mob" id="gtab-mob-shop">${t.tabsMobile?.shop || 'Magasin'}</span>
                        <span class="gacha-quest-dot" id="gacha-dot-shop" style="display:none;"></span>
                    </button>
                    <button type="button" class="gacha-nav-btn" data-gtab="collection">
                        <span class="gnav-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg></span>
                        <span class="gnav-lbl-full" id="gtab-lbl-collection">${t.tabs?.collection || 'Collection'}</span>
                        <span class="gnav-lbl-mob" id="gtab-mob-collection">${t.tabsMobile?.collection || 'Collect.'}</span>
                    </button>
                </div>

                <div class="gacha-currencies">
                    <div class="gacha-curr-pill" title="Signal résiduel">
                        <span class="gacha-curr-num" id="gacha-ui-residual">0</span>
                        <img src="${ASSETS.residual}" alt="Signal résiduel" ${iconFallback('res')}>
                    </div>
                    <div class="gacha-curr-pill" title="Polychromes">
                        <span class="gacha-curr-num" id="gacha-ui-poly">0</span>
                        <img src="${ASSETS.polychrome}" alt="Polychromes" ${iconFallback('poly')}>
                    </div>
                    <div class="gacha-curr-pill" title="Bandes maîtresses chiffrées">
                        <span class="gacha-curr-num" id="gacha-ui-tapes">0</span>
                        <img src="${ASSETS.tape}" alt="Bandes" ${iconFallback('tape')}>
                    </div>
                    <button type="button" class="gacha-save-trigger" id="gacha-open-backup" title="${t.saveBtn || 'Sauvegarde'}" aria-label="${t.saveBtn || 'Sauvegarde'}">
                        <svg class="save-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                        <span class="lbl" id="gacha-lbl-save">${t.saveBtn || 'Sauvegarde'}</span>
                    </button>
                </div>
            </div>

            <div class="gacha-main-area custom-scrollbar" id="gacha-view-mount"></div>
        `;
        document.body.appendChild(modalEl);

        animOverlayEl = document.createElement('div');
        animOverlayEl.id = 'gacha-anim-overlay';
        // Cliquer en dehors d'une boîte de dialogue (.gacha-dialog-box / .zb-modal-box) ferme automatiquement la pop-up
        animOverlayEl.addEventListener('mousedown', (ev) => {
            if (ev.target === animOverlayEl && animOverlayEl.querySelector('.gacha-dialog-box, .zb-modal-box')) {
                animOverlayEl.classList.remove('active');
                renderCurrentTab(false);
            }
        });
        document.body.appendChild(animOverlayEl);

        document.getElementById('gacha-close-btn').addEventListener('click', () => closeGachaModal(false));
        document.getElementById('gacha-open-backup').addEventListener('click', showBackupModal);

        miniCardOverlayEl = document.createElement('div');
        miniCardOverlayEl.id = 'gacha-agent-minicard-overlay';
        document.body.appendChild(miniCardOverlayEl);

        modalEl.querySelectorAll('[data-gtab]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.ZZZBuilds?.closeAllDrawers?.();
                activeTab = btn.getAttribute('data-gtab');
                modalEl.querySelectorAll('[data-gtab]').forEach(b => b.classList.toggle('active', b === btn));
                renderCurrentTab(true);
            });
        });

        document.addEventListener('keydown', (e) => {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            if (e.key === 'Escape') {
                const engTip = document.getElementById('proxy-tooltip');
                const discTip = document.getElementById('disc-tooltip-modal');
                if ((engTip && engTip.classList.contains('visible')) ||
                    (discTip && discTip.classList.contains('visible'))) {
                    return;
                }
                if (miniCardOverlayEl && miniCardOverlayEl.classList.contains('active')) {
                    miniCardOverlayEl.classList.remove('active');
                    return;
                }
                if (animOverlayEl && animOverlayEl.classList.contains('active')) {
                    clearTVAnimTimers();
                    animOverlayEl.classList.remove('active');
                    renderCurrentTab(false);
                } else if (window.ZZZBuilds?.closeTopDrawer?.(false)) {
                    return;
                } else {
                    closeGachaModal(false);
                }
                return;
            }

            if (activeTab !== 'search' || e.ctrlKey || e.metaKey || e.altKey) return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (animOverlayEl?.classList.contains('active') || miniCardOverlayEl?.classList.contains('active')) return;

            if (e.key === '1') {
                e.preventDefault();
                triggerPull(1);
            } else if (e.key === '0') {
                e.preventDefault();
                triggerPull(10);
            } else if (e.key === 'Tab') {
                e.preventDefault();
                GState.activeBanner = GState.activeBanner === 'engine' ? 'agent' : 'engine';
                saveState(GState);
                const mount = document.getElementById('gacha-view-mount');
                if (mount) renderSearchStage(mount);
            }
        });
    }

    function refreshModalStaticLabels() {
        if (!modalEl) return;
        const t = L();
        if (!t.tabs) return;
        document.getElementById('gacha-lbl-back').textContent = t.backBtn;
        document.getElementById('gacha-lbl-save').textContent = t.saveBtn;
        document.getElementById('gtab-lbl-search').textContent = t.tabs.search;
        document.getElementById('gtab-lbl-quests').textContent = t.tabs.quests;
        document.getElementById('gtab-lbl-shop').textContent = t.tabs.shop;
        document.getElementById('gtab-lbl-collection').textContent = t.tabs.collection;
        if (t.tabsMobile) {
            const setTxt = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
            setTxt('gtab-mob-search', t.tabsMobile.search);
            setTxt('gtab-mob-quests', t.tabsMobile.quests);
            setTxt('gtab-mob-shop', t.tabsMobile.shop);
            setTxt('gtab-mob-collection', t.tabsMobile.collection);
        }
        const isEn = getLang() === 'en';
        document.getElementById('gacha-ui-residual')?.parentElement?.setAttribute('title', isEn ? 'Residual Signals' : 'Signal résiduel');
        document.getElementById('gacha-ui-poly')?.parentElement?.setAttribute('title', 'Polychromes');
        document.getElementById('gacha-ui-tapes')?.parentElement?.setAttribute('title', isEn ? 'Encrypted Master Tapes' : 'Bandes maîtresses chiffrées');
        const saveBtn = document.getElementById('gacha-open-backup');
        if (saveBtn) {
            saveBtn.setAttribute('title', t.saveBtn);
            saveBtn.setAttribute('aria-label', t.saveBtn);
        }
    }

    function updateTopCurrencies() {
        if (!modalEl) return;
        const t = L();
        document.getElementById('gacha-ui-residual').innerHTML = formatZZZCounter(GState.residual);
        document.getElementById('gacha-ui-poly').innerHTML = formatZZZCounter(GState.polychromes);
        document.getElementById('gacha-ui-tapes').innerHTML = formatZZZCounter(GState.tapes);
        const ikEl = document.getElementById('gacha-ui-iklvl');
        if (ikEl && t.ikLevel) ikEl.textContent = t.ikLevel.replace('{lvl}', calcIKLevel());
        updateQuestNotificationDot(GState);
    }

    function renderCurrentTab(resetScroll = false) {
        updateTopCurrencies();
        const mount = document.getElementById('gacha-view-mount');
        if (!mount) return;
        const savedScroll = mount.scrollTop;
        mount.classList.toggle('is-search-stage', activeTab === 'search');

        if (activeTab === 'search') renderSearchStage(mount);
        else if (activeTab === 'quests') renderQuestsTab(mount);
        else if (activeTab === 'shop') renderShopTab(mount);
        else if (activeTab === 'collection') renderCollectionTab(mount);
        else if (activeTab === 'builds' || activeTab === 'badges') {
            window.ZZZBuilds?.refreshActiveView?.(activeTab);
        }

        mount.scrollTop = resetScroll ? 0 : savedScroll;
    }

    // ==========================================
    // 7. ONGLET 1 : INVOCATIONS V3 (BROADCAST ZZZ • LIVE ODDS • PARALLAXE)
    // ==========================================
    function renderSearchStage(mount) {
        const t = L().banner;
        const tm = L().targetModal || {};
        const isEngine = GState.activeBanner === 'engine';
        const isEn = getLang() === 'en';

        const featAgent = getFeaturedAgent();
        const featEngine = getFeaturedEngine();
        const activeTarget = isEngine ? featEngine : featAgent;

        const pityCfg = getBannerPityConfig(isEngine);
        const sShown = Math.min(GState.pityS, pityCfg.hard);
        const sLeft = Math.max(1, pityCfg.hard - GState.pityS);
        const aLeft = Math.max(1, 10 - GState.pityA);
        const sPct = Math.min(100, Math.round((GState.pityS / pityCfg.hard) * 100));
        const softMarkPct = Math.round(((pityCfg.soft - 1) / pityCfg.hard) * 100);
        const nextPullNum = GState.pityS + 1;
        const inSoftPity = nextPullNum >= pityCfg.soft;
        const isHardPity = nextPullNum >= pityCfg.hard;

        let nextSChance = pityCfg.base;
        if (isHardPity) nextSChance = 1.0;
        else if (inSoftPity) nextSChance = Math.min(1.0, pityCfg.base + (nextPullNum - (pityCfg.soft - 1)) * 0.06);
        const nextOddsStr = nextSChance >= 1
            ? '100 %'
            : `${(nextSChance * 100).toFixed(1).replace('.', isEn ? '.' : ',')} %`;

        const fmtPullsLeft = (n) => isEn
            ? `${n} ${n > 1 ? 'pulls' : 'pull'}`
            : `${n} ${n > 1 ? 'tirages' : 'tirage'}`;
        const fmtPullsMob = (n) => (isEn ? `${n} left` : `${n} rest.`);

        const buildSmartCostHTML = (count) => {
            const tapesUsed = Math.min(GState.tapes, count);
            const missingTapes = count - tapesUsed;
            const polyNeeded = missingTapes * 160;
            const canAfford = GState.polychromes >= polyNeeded;
            if (missingTapes === 0) {
                return `
                    <span class="gacha-zpb-cost is-tapes-ok">
                        <img src="${ASSETS.tape}" alt="" ${iconFallback('tape')}>
                        <strong>×${count}</strong>
                    </span>`;
            }
            if (tapesUsed === 0) {
                return `
                    <span class="gacha-zpb-cost ${!canAfford ? 'is-insufficient' : ''}">
                        <img class="gacha-zpb-poly" src="${ASSETS.polychrome}" alt="" ${iconFallback('poly')}>
                        <strong>${polyNeeded}</strong>
                    </span>`;
            }
            return `
                <span class="gacha-zpb-cost is-mixed ${!canAfford ? 'is-insufficient' : ''}">
                    <img src="${ASSETS.tape}" alt="" ${iconFallback('tape')}>
                    <strong>×${tapesUsed}</strong>
                    <small>+</small>
                    <img class="gacha-zpb-poly" src="${ASSETS.polychrome}" alt="" ${iconFallback('poly')}>
                    <strong>${polyNeeded}</strong>
                </span>`;
        };

        const rateText = GState.guaranteedFeatured
            ? t.guaranteed
            : (isEngine ? (t.seventyFive || 'Taux 75/25') : (t.fiftyFifty || 'Taux 50/50'));

        const accentColor = isEngine
            ? '#38bdf8'
            : (BANNER_ELEM_COLORS[featAgent.element] || '#d7f70c');

        const elemIcon = ELEM_ICON_MAP[featAgent.element] || 'physique.webp';
        const roleTranslated = (tm.roles && tm.roles[activeTarget.role]) || activeTarget.role || '';
        const factionLabel = !isEngine
            ? ((typeof window.translateFactionName === 'function' ? window.translateFactionName(featAgent.faction) : featAgent.faction) || '')
            : '';

        const ownedCount = GState.inventory[activeTarget.id]?.count || 0;
        const mindscape = ownedCount > 0 ? Math.min(6, ownedCount - 1) : -1;
        const ownedStatusLabel = ownedCount > 0
            ? (isEngine
                ? `×${ownedCount} • ★${Math.min(5, ownedCount)}`
                : `${t.ownedBadge || 'Possédé'} • M${mindscape}`)
            : (t.unownedBadge || 'Non obtenu');

        const aRankDotsHTML = Array.from({ length: 10 }, (_, idx) =>
            `<i class="${idx < GState.pityA ? 'is-lit' : ''}"></i>`
        ).join('');

        const mindscapeBarHTML = (!isEngine && ownedCount > 0) ? `
            <span class="gacha-v3-ms-bar" title="Mindscape M${mindscape}">
                ${[1, 2, 3, 4, 5, 6].map(n => `<i class="${mindscape >= n ? 'is-on' : ''}"></i>`).join('')}
            </span>` : '';

        // Fiche stats + lien Agent signature sur le canal Moteurs-Amplis (PC)
        let engineSpecCardHTML = '';
        if (isEngine) {
            const stInfo = featEngine.stats || {};
            const baseLbl = featEngine.isArmorer ? (t.baseDef || 'DÉF de base') : (t.baseAtk || 'ATQ de base');
            const advLbl = isEn ? (stInfo.advLabelEn || 'ATK %') : (stInfo.advLabelFr || 'ATQ %');
            const sigAgentObj = featEngine.sigAgent
                ? POOL.allCatalog.find(i => i.type === 'agent' && i.rawKey === featEngine.sigAgent)
                : null;

            engineSpecCardHTML = `
                <div class="gacha-v3-eng-card">
                    <div class="gacha-v3-eng-stats">
                        <div class="gacha-v3-eng-stat">
                            <span>${baseLbl}</span>
                            <strong>${stInfo.baseVal || '713'}</strong>
                        </div>
                        <div class="gacha-v3-eng-stat is-adv">
                            <span>${advLbl}</span>
                            <strong>${stInfo.advVal || '30%'}</strong>
                        </div>
                    </div>
                    ${sigAgentObj ? `
                    <button type="button" class="gacha-v3-sig-btn" id="btn-sig-agent-card" data-sig-agent="${sigAgentObj.rawKey}">
                        <img src="${sigAgentObj.img}" decoding="async" alt="${itemName(sigAgentObj)}">
                        <span><small>${t.sigFor || 'Signature'}</small><strong>${itemName(sigAgentObj)}</strong></span>
                    </button>` : ''}
                </div>`;
        }

        const channelButtonsHTML = `
            <button type="button" class="gacha-ch-btn ${!isEngine ? 'active' : ''}" data-switch-banner="agent">
                <span class="gacha-ch-ava">
                    <img src="${featAgent.img}" decoding="async" alt="${itemName(featAgent)}">
                </span>
                <span class="gacha-ch-meta">
                    <span class="gacha-ch-tag">${t.chAgentTag || 'CANAL'} 01 • 50/50</span>
                    <span class="gacha-ch-title">${t.chAgentTitle || 'Exclusif'}</span>
                    <span class="gacha-ch-sub">${itemName(featAgent)}</span>
                </span>
            </button>

            <button type="button" class="gacha-ch-btn ${isEngine ? 'active' : ''}" data-switch-banner="engine">
                <span class="gacha-ch-ava is-eng">
                    <img src="${featEngine.img}" decoding="async" alt="${itemName(featEngine)}">
                </span>
                <span class="gacha-ch-meta">
                    <span class="gacha-ch-tag">${t.chEngineTag || 'CANAL'} 02 • 75/25</span>
                    <span class="gacha-ch-title">${t.chEngineTitle || 'Moteurs'}</span>
                    <span class="gacha-ch-sub">${itemName(featEngine)}</span>
                </span>
            </button>`;

        const stageVisualHTML = isEngine
            ? `
                <div class="gacha-v3-wm is-engine" aria-hidden="true">W-ENGINE</div>
                <div class="gacha-hero-engine-stage">
                    <div class="gacha-hero-pedestal-ring r1"></div>
                    <div class="gacha-hero-pedestal-ring r2"></div>
                    <div class="gacha-hero-pedestal-ring r3"></div>
                    <img class="gacha-hero-engine-art" src="${featEngine.img}" decoding="async" alt="${itemName(featEngine)}">
                    <span class="gacha-hero-up-stamp">RATE UP</span>
                </div>`
            : `
                <div class="gacha-v3-wm" aria-hidden="true">${itemName(featAgent)}</div>
                <div class="gacha-v3-floor-shadow" aria-hidden="true"></div>
                <div class="gacha-v3-splash-wrap">
                    <img class="gacha-hero-splash" src="assets/splash/${featAgent.rawKey}.webp" decoding="async" alt="${itemName(featAgent)}"
                         onerror="this.onerror=null;this.src='${featAgent.img}';this.classList.add('is-portrait-fallback');">
                </div>`;

        const nameplateSubHTML = isEngine
            ? `
                <img src="assets/Rôles/${featEngine.role || 'Attack'}.webp" alt="" onerror="this.style.display='none'">
                <span>${roleTranslated}</span>`
            : `
                <img src="assets/Icone/${elemIcon}" alt="" onerror="this.style.display='none'">
                <img src="assets/Rôles/${featAgent.role || 'Attack'}.webp" alt="" onerror="this.style.display='none'">
                <span>${roleTranslated}</span>
                ${factionLabel ? `<span class="gacha-v3-fac-sep" aria-hidden="true">•</span><span class="gacha-v3-fac-txt">${factionLabel}</span>` : ''}`;

        mount.innerHTML = `
            <div class="gacha-zzz-shell gacha-v3-stage" style="--banner-accent:${accentColor};">
                <!-- SÉLECTEUR DE CANAUX MOBILE (< 960px) -->
                <div class="gacha-v3-mob-channels">
                    ${channelButtonsHTML}
                </div>

                <!-- SCÈNE BROADCAST PANORAMIQUE V3 -->
                <section class="gacha-v3-hero ${isEngine ? 'mode-engine' : 'mode-agent'} ${inSoftPity ? 'is-soft-alert' : ''}" id="gacha-v3-hero">
                    <div class="gacha-v3-bg-fx" aria-hidden="true"></div>
                    <div class="gacha-v3-particles" aria-hidden="true">
                        <i style="--p:0"></i><i style="--p:1"></i><i style="--p:2"></i><i style="--p:3"></i><i style="--p:4"></i><i style="--p:5"></i>
                    </div>
                    <span class="gacha-v3-corner tl" aria-hidden="true"></span>
                    <span class="gacha-v3-corner tr" aria-hidden="true"></span>
                    <span class="gacha-v3-corner bl" aria-hidden="true"></span>
                    <span class="gacha-v3-corner br" aria-hidden="true"></span>

                    ${stageVisualHTML}

                    <!-- CAPSULES DE CANAUX FLOTTANTES (PC >= 960px) -->
                    <div class="gacha-v3-desk-channels">
                        ${channelButtonsHTML}
                        <span class="gacha-v3-tab-hint">
                            <kbd>Tab</kbd> ${isEn ? 'Switch channel' : 'Changer de canal'}
                        </span>
                    </div>

                    <!-- RACCOURCIS COMPACTS EN HAUT DU CADRE (MOBILE < 960px) -->
                    <div class="gacha-v3-mob-utils">
                        <button type="button" class="gacha-v3-util-chip ${GState.quickPull ? 'is-on' : ''}" data-toggle-quick="1" aria-pressed="${GState.quickPull ? 'true' : 'false'}" title="${t.quickPull || 'Tirage rapide'}">
                            <span class="gacha-sw-track gacha-qt-sw" aria-hidden="true"><span class="gacha-sw-thumb"></span></span>
                            <span>${t.quickPullShort || 'Rapide'}</span>
                        </button>
                        <div class="gacha-v3-mob-utils-right">
                            <button type="button" class="gacha-v3-util-chip" data-open-telemetry="1" aria-label="${t.historyBtn || 'Historique & Stats'}">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                                <span>${GState.totalPulls} ${isEn ? 'pulls' : 'tirages'}</span>
                            </button>
                            <button type="button" class="gacha-v3-util-chip is-ico" data-open-rates="1" aria-label="${t.detailsBtn || 'Détails'}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                            </button>
                        </div>
                    </div>

                    <!-- HAUT DROITE (PC) : TITRE + MICRO-BADGES + FICHE MOTEUR -->
                    <div class="gacha-v3-top-right">
                        <h2 class="gacha-v3-title">${isEngine ? (t.engineBannerTitle || 'Canal Moteurs') : (t.agentBannerTitle || 'Canal Exclusif')}</h2>
                        <div class="gacha-v3-meta-chips">
                            <span class="gacha-v3-mchip is-rate">${isEngine ? 'Rate-Up 75/25' : 'Rate-Up 50/50'}</span>
                            <span class="gacha-v3-mchip">${isEn ? '1 Disc Pack / ×10' : '1 Pack Disques / ×10'}</span>
                        </div>
                        ${engineSpecCardHTML}
                    </div>

                    <!-- BAS GAUCHE : PLAQUE D'IDENTITÉ UNIFIÉE + EMBLÈME S RANK -->
                    <button type="button" class="gacha-v3-nameplate" id="btn-inspect-featured" title="${t.inspectTarget || 'Voir la fiche'}" aria-label="${itemName(activeTarget)} — ${t.inspectTarget || 'Voir la fiche'}">
                        <span class="gacha-hero-rank-pod">
                            <span class="gacha-rank-emblem rank-S gacha-hero-rank-emblem" aria-hidden="true"><i></i></span>
                        </span>
                        <span class="gacha-hero-plate-body">
                            <span class="gacha-hero-name-row">
                                <span class="gacha-hero-name-white">${itemName(activeTarget)}</span>
                                <span class="gacha-own-pill ${ownedCount > 0 ? 'is-owned' : ''}">${ownedStatusLabel}</span>
                            </span>
                            <span class="gacha-hero-name-dark">
                                <span class="gacha-hero-icons-row">${nameplateSubHTML}</span>
                                ${mindscapeBarHTML}
                                <span class="gacha-hero-inspect-btn" aria-hidden="true">•••</span>
                            </span>
                        </span>
                    </button>

                    <!-- BAS DROITE (PC) : SÉLECTEUR DE CIBLE + MODULE TÉLÉMÉTRIE PITY LIVE -->
                    <div class="gacha-v3-bottom-right">
                        <button type="button" class="gacha-v3-target-btn is-desk-only" data-change-target="1">
                            <span class="gacha-ct-thumb ${isEngine ? 'is-eng' : ''}">
                                <img src="${activeTarget.img}" decoding="async" alt="">
                            </span>
                            <span class="gacha-ct-text">
                                <span class="gacha-ct-eyebrow">${t.customSignalLabel || 'Recherche personnalisée'}</span>
                                <span class="gacha-ct-main">${isEngine ? (t.changeTargetEngine || 'Changer de Moteur S') : (t.changeTargetAgent || "Changer d'Agent S")}</span>
                            </span>
                            <span class="gacha-ct-arrow" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg></span>
                        </button>

                        <div class="gacha-v3-pity-hud ${inSoftPity ? 'is-soft' : ''}">
                            <div class="gacha-v3-ph-top">
                                <span class="gacha-v3-ph-title">
                                    Pity <strong class="hl-s">S</strong> <em>${sShown}/${pityCfg.hard}</em>
                                </span>
                                <span class="gacha-v3-odds-pill ${inSoftPity ? 'is-soft' : ''}">
                                    ${inSoftPity ? (isHardPity ? '★ 100 %' : `⚡ ${nextOddsStr}`) : `${isEn ? 'Next' : 'Taux'} ${nextOddsStr}`}
                                </span>
                                <span class="gacha-hps-rate ${GState.guaranteedFeatured ? 'is-guaranteed' : ''}">${rateText}</span>
                            </div>

                            <div class="gacha-v3-meter-wrap" title="${isEn ? `Soft Pity starts at ${pityCfg.soft}` : `Soft Pity dès le ${pityCfg.soft}e tirage`}">
                                <div class="gacha-v3-meter-track">
                                    <div class="gacha-v3-meter-fill" style="width:${sPct}%;"></div>
                                    <span class="gacha-v3-soft-mark" style="left:${softMarkPct}%;" aria-hidden="true"></span>
                                </div>
                                <div class="gacha-v3-meter-foot">
                                    <span>${inSoftPity ? (isEn ? 'SOFT PITY ACTIVE' : 'SOFT PITY ACTIVE') : `${isEn ? 'Soft Pity' : 'Soft Pity'} : ${pityCfg.soft}`}</span>
                                    <strong>${isEn ? 'S in' : 'S dans'} ${fmtPullsLeft(sLeft)}</strong>
                                </div>
                            </div>

                            <div class="gacha-v3-arank-row">
                                <span class="gacha-v3-arank-lbl">${isEn ? 'A-Rank' : 'Rang A'} : <strong>${fmtPullsLeft(aLeft)}</strong></span>
                                <span class="gacha-v3-arank-dots" aria-hidden="true">${aRankDotsHTML}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- TÉLÉMÉTRIE PITY V3 MOBILE (< 960px) -->
                <div class="gacha-v3-mob-pity ${inSoftPity ? 'is-soft' : ''}">
                    <div class="gacha-v3-mp-row">
                        <span class="gacha-v3-mp-s">
                            Pity <strong>S</strong> ${sShown}/${pityCfg.hard}
                            <em class="${GState.guaranteedFeatured ? 'is-guar' : ''}">${rateText}</em>
                        </span>
                        <span class="gacha-v3-odds-pill ${inSoftPity ? 'is-soft' : ''}">
                            ${inSoftPity ? `⚡ ${nextOddsStr}` : nextOddsStr}
                        </span>
                    </div>
                    <div class="gacha-v3-meter-track">
                        <div class="gacha-v3-meter-fill" style="width:${sPct}%;"></div>
                        <span class="gacha-v3-soft-mark" style="left:${softMarkPct}%;" aria-hidden="true"></span>
                    </div>
                    <div class="gacha-v3-mp-sub">
                        <span class="gacha-v3-arank-dots" aria-hidden="true">${aRankDotsHTML}</span>
                        <span class="gacha-v3-mp-a">${isEn ? 'A-Rank' : 'Rang A'} : <strong>${fmtPullsMob(aLeft)}</strong></span>
                    </div>
                </div>

                <!-- BARRE PLEINE LARGEUR CHANGER DE CIBLE (MOBILE UNIQUEMENT) -->
                <button type="button" class="gacha-v3-target-btn is-mob-bar" data-change-target="1">
                    <span class="gacha-ct-thumb ${isEngine ? 'is-eng' : ''}">
                        <img src="${activeTarget.img}" decoding="async" alt="">
                    </span>
                    <span class="gacha-ct-text">
                        <span class="gacha-ct-eyebrow">${t.customSignalLabel || 'Recherche personnalisée'}</span>
                        <span class="gacha-ct-main">${isEngine ? (t.changeTargetEngine || 'Changer de Moteur S') : (t.changeTargetAgent || "Changer d'Agent S")}</span>
                    </span>
                    <span class="gacha-ct-arrow" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg></span>
                </button>

                <!-- BARRE D'ACTION INFÉRIEURE -->
                <div class="gacha-zzz-footer">
                    <div class="gacha-zzz-footer-left">
                        <button type="button" class="gacha-foot-util-btn" data-open-telemetry="1">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                            <span>${t.historyBtn || 'Historique & Stats'}</span>
                            <span class="gacha-foot-count">${GState.totalPulls}</span>
                        </button>
                        <button type="button" class="gacha-foot-util-btn" data-open-rates="1">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                            <span>${t.detailsBtn || 'Détails'}</span>
                        </button>
                        <button type="button" class="gacha-foot-util-btn gacha-quick-toggle ${GState.quickPull ? 'is-on' : ''}" data-toggle-quick="1" aria-pressed="${GState.quickPull ? 'true' : 'false'}">
                            <span class="gacha-sw-track gacha-qt-sw" aria-hidden="true"><span class="gacha-sw-thumb"></span></span>
                            <span>${t.quickPull || 'Tirage rapide'}</span>
                        </button>
                    </div>

                    <div class="gacha-zzz-footer-right">
                        <button type="button" class="gacha-zzz-pull-btn" id="btn-pull-1" title="${t.pull1Title}">
                            ${buildSmartCostHTML(1)}
                            <span class="gacha-zpb-label">${t.pull1Title}</span>
                        </button>

                        <button type="button" class="gacha-zzz-pull-btn is-multi" id="btn-pull-10" title="${t.pull10Title}">
                            ${buildSmartCostHTML(10)}
                            <span class="gacha-zpb-label">${t.pull10Title}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Parallaxe GPU 60fps sur PC (souris fine uniquement, respecte prefers-reduced-motion)
        const heroEl = document.getElementById('gacha-v3-hero');
        if (heroEl && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            let rafId = 0;
            let tx = 0, ty = 0;
            heroEl.addEventListener('pointermove', (ev) => {
                const rect = heroEl.getBoundingClientRect();
                tx = Math.max(-1, Math.min(1, ((ev.clientX - rect.left) / rect.width - 0.5) * 2));
                ty = Math.max(-1, Math.min(1, ((ev.clientY - rect.top) / rect.height - 0.5) * 2));
                if (!rafId) {
                    rafId = requestAnimationFrame(() => {
                        rafId = 0;
                        heroEl.style.setProperty('--mx', tx.toFixed(3));
                        heroEl.style.setProperty('--my', ty.toFixed(3));
                    });
                }
            });
            heroEl.addEventListener('pointerleave', () => {
                if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
                heroEl.style.setProperty('--mx', '0');
                heroEl.style.setProperty('--my', '0');
            });
        }

        mount.querySelectorAll('[data-switch-banner]').forEach(btn => {
            btn.addEventListener('click', () => {
                const next = btn.getAttribute('data-switch-banner') === 'engine' ? 'engine' : 'agent';
                if (GState.activeBanner !== next) {
                    GState.activeBanner = next;
                    saveState(GState);
                    renderSearchStage(mount);
                }
            });
        });

        document.getElementById('btn-pull-1')?.addEventListener('click', () => triggerPull(1));
        document.getElementById('btn-pull-10')?.addEventListener('click', () => triggerPull(10));

        mount.querySelectorAll('[data-open-rates]').forEach(btn => {
            btn.addEventListener('click', showRatesDetailsModal);
        });
        mount.querySelectorAll('[data-open-telemetry]').forEach(btn => {
            btn.addEventListener('click', showTelemetryModal);
        });
        mount.querySelectorAll('[data-change-target]').forEach(btn => {
            btn.addEventListener('click', () => showTargetSelectorModal(GState.activeBanner));
        });
        mount.querySelectorAll('[data-toggle-quick]').forEach(btn => {
            btn.addEventListener('click', () => {
                GState.quickPull = !GState.quickPull;
                saveState(GState);
                renderSearchStage(mount);
                showGachaToast(
                    GState.quickPull
                        ? (isEn ? 'Quick Pull ON (auto-skip TV)' : 'Tirage rapide activé')
                        : (isEn ? 'Quick Pull OFF' : 'Tirage rapide désactivé')
                );
            });
        });

        document.getElementById('btn-inspect-featured')?.addEventListener('click', () => {
            openItemFromGacha(activeTarget.type, activeTarget.rawKey);
        });

        document.getElementById('btn-sig-agent-card')?.addEventListener('click', (ev) => {
            const agKey = ev.currentTarget.getAttribute('data-sig-agent');
            if (agKey) openItemFromGacha('agent', agKey);
        });
    }

function dialogCloseBtnHTML(id, label = 'Fermer') {
        return `<button type="button" class="gacha-dialog-close" id="${id}" aria-label="${label}" title="${label}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>`;
    }

    const GACHA_HEART_SVG = `<svg class="gacha-fav-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
    const GACHA_SEARCH_SVG = `<svg class="gacha-sf-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`;
    const GACHA_CARET_SVG = `<svg class="gacha-select-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;

    function isGachaFav(itemId) {
        return Array.isArray(GState.favorites) && GState.favorites.includes(itemId);
    }

    function toggleGachaFav(itemId) {
        if (!itemId) return false;
        if (!Array.isArray(GState.favorites)) GState.favorites = [];
        const idx = GState.favorites.indexOf(itemId);
        let nowFav = false;
        if (idx !== -1) {
            GState.favorites.splice(idx, 1);
        } else {
            GState.favorites.push(itemId);
            nowFav = true;
        }
        saveState(GState);
        return nowFav;
    }

    function favHeartBtnHTML(itemId, isFav) {
        const isEn = getLang() === 'en';
        const lbl = isFav
            ? (isEn ? 'Remove from favorites' : 'Retirer des favoris')
            : (isEn ? 'Add to favorites' : 'Ajouter aux favoris');
        return `<button type="button" class="gacha-fav-btn ${isFav ? 'is-fav' : ''}" data-fav-toggle="${itemId}" aria-pressed="${isFav ? 'true' : 'false'}" aria-label="${lbl}" title="${lbl}">${GACHA_HEART_SVG}</button>`;
    }

    function triggerFavHeartAnim(btnEl, isNowFav) {
        if (!btnEl) return;
        const isEn = getLang() === 'en';
        btnEl.classList.toggle('is-fav', isNowFav);
        btnEl.setAttribute('aria-pressed', isNowFav ? 'true' : 'false');
        const lbl = isNowFav
            ? (isEn ? 'Remove from favorites' : 'Retirer des favoris')
            : (isEn ? 'Add to favorites' : 'Ajouter aux favoris');
        btnEl.setAttribute('aria-label', lbl);
        btnEl.setAttribute('title', lbl);
        const card = btnEl.closest('.gacha-col-card');
        if (card) card.classList.toggle('is-fav', isNowFav);
        btnEl.classList.remove('just-toggled');
        if (isNowFav) {
            void btnEl.offsetWidth;
            btnEl.classList.add('just-toggled');
        }
    }

    function bumpFavCounter(el, count) {
        if (!el) return;
        el.textContent = String(count);
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
    }

    function showTargetSelectorModal(channelType = 'agent') {
        const tm = L().targetModal;
        const acElems = L().agentCard?.elements || {};
        const isEn = getLang() === 'en';
        const isEngine = channelType === 'engine';

        let query = '';
        let roleFilter = 'all';
        let elemFilter = 'all';
        let favOnly = false;
        let unownedOnly = false;
        let sortMode = 'recent';

        animOverlayEl.classList.add('active');

        const basePool = POOL.S_all.filter(i => i.type === (isEngine ? 'engine' : 'agent'));
        const recentIndex = new Map(basePool.map((it, idx) => [it.id, idx]));
        const distinctRoles = [...new Set(basePool.map(i => i.role).filter(Boolean))];
        const distinctElems = isEngine ? [] : [...new Set(basePool.map(i => i.element).filter(Boolean))];

        const countFavsInPool = () => basePool.filter(i => isGachaFav(i.id)).length;

        function updateToolbarMeta() {
            const hasFilter = !!(query.trim() || roleFilter !== 'all' || elemFilter !== 'all' || favOnly || unownedOnly || sortMode !== 'recent');
            document.getElementById('target-reset-btn')?.classList.toggle('visible', hasFilter);
            document.getElementById('target-clear-search')?.classList.toggle('visible', query.length > 0);
            document.getElementById('target-elem-select')?.classList.toggle('is-filtered', elemFilter !== 'all');
            document.getElementById('target-sort-select')?.classList.toggle('is-filtered', sortMode !== 'recent');
        }

        function renderTargetGridOnly() {
            const grid = document.getElementById('target-selector-grid');
            if (!grid) return;
            const currentObj = isEngine ? getFeaturedEngine() : getFeaturedAgent();
            const activeKey = currentObj.rawKey;

            let candidates = basePool;
            if (favOnly) candidates = candidates.filter(i => isGachaFav(i.id));
            if (unownedOnly) candidates = candidates.filter(i => !(GState.inventory[i.id]?.count > 0));
            if (roleFilter !== 'all') candidates = candidates.filter(i => i.role === roleFilter);
            if (!isEngine && elemFilter !== 'all') candidates = candidates.filter(i => i.element === elemFilter);
            if (query.trim()) {
                const q = normSearch(query.trim());
                candidates = candidates.filter(i =>
                    normSearch(itemName(i)).includes(q)
                    || normSearch(i.rawKey).includes(q)
                    || normSearch((tm.roles && tm.roles[i.role]) || i.role).includes(q)
                    || (!isEngine && normSearch(acElems[i.element] || i.element).includes(q))
                );
            }

            const ordered = [...candidates].sort((a, b) => {
                const aSel = a.rawKey === activeKey ? 1 : 0;
                const bSel = b.rawKey === activeKey ? 1 : 0;
                if (aSel !== bSel) return bSel - aSel;

                const aFav = isGachaFav(a.id) ? 1 : 0;
                const bFav = isGachaFav(b.id) ? 1 : 0;
                if (aFav !== bFav) return bFav - aFav;

                const aCnt = GState.inventory[a.id]?.count || 0;
                const bCnt = GState.inventory[b.id]?.count || 0;
                if (sortMode === 'unowned') {
                    const aUn = aCnt === 0 ? 1 : 0;
                    const bUn = bCnt === 0 ? 1 : 0;
                    if (aUn !== bUn) return bUn - aUn;
                    return (recentIndex.get(b.id) || 0) - (recentIndex.get(a.id) || 0);
                }
                if (sortMode === 'owned') {
                    if (aCnt !== bCnt) return bCnt - aCnt;
                    return itemName(a).localeCompare(itemName(b));
                }
                if (sortMode === 'az') {
                    return itemName(a).localeCompare(itemName(b));
                }
                return (recentIndex.get(b.id) || 0) - (recentIndex.get(a.id) || 0);
            });

            updateToolbarMeta();

            if (ordered.length === 0) {
                grid.innerHTML = `
                    <div class="gacha-modal-empty">
                        <span class="gacha-modal-empty-ico">${GACHA_HEART_SVG}</span>
                        <span>${favOnly
                            ? (isEn ? 'No favorites pinned yet — tap ♥ on any card.' : 'Aucun favori épinglé — cliquez sur le ♥ d\'une carte.')
                            : (isEn ? 'No S-Rank matches these filters.' : 'Aucun résultat ne correspond à ces filtres.')}</span>
                        <button type="button" class="gacha-tb-pill active" id="target-empty-reset">${isEn ? 'Show all' : 'Tout afficher'}</button>
                    </div>`;
                document.getElementById('target-empty-reset')?.addEventListener('click', resetAllFilters);
                return;
            }

            grid.innerHTML = ordered.map((it, idx) => {
                const isSelected = it.rawKey === activeKey;
                const isFav = isGachaFav(it.id);
                const ownedCount = GState.inventory[it.id]?.count || 0;
                const ownedBadge = ownedCount > 0
                    ? (it.type === 'agent' ? `M${Math.min(6, ownedCount - 1)}` : `×${ownedCount}`)
                    : tm.unownedTag;
                const roleTranslated = (tm.roles && tm.roles[it.role]) || it.role || 'S-Rank';
                const subLine = isEngine
                    ? roleTranslated
                    : `${acElems[it.element] || it.element || ''} • ${roleTranslated}`;

                return `
                <div class="gacha-col-card gacha-modal-card rank-S ${isFav ? 'is-fav' : ''}" data-pick-key="${it.rawKey}"
                     style="--stagger:${Math.min(idx, 14)};${isSelected ? 'border-color:#d7f70c;box-shadow:0 0 20px rgba(215,247,12,0.5);' : ''}">
                    <div class="gacha-col-visual">
                        ${isSelected ? `<span class="gacha-col-rank-tag" style="background:#d7f70c;color:#000;border-color:#000;">${tm.selectedTag}</span>` : (isEngine ? `<span class="gacha-col-rank-tag">S</span>` : '')}
                        <span class="gacha-col-dupe-tag ${ownedCount > 0 ? 'maxed' : ''}">${ownedBadge}</span>
                        <img src="${it.img}" loading="lazy" alt="${itemName(it)}" class="${isEngine ? 'is-equip' : 'is-agent'}">
                    </div>
                    <div class="gacha-col-info has-fav">
                        <div class="gacha-col-info-txt">
                            <span class="gacha-col-name">${itemName(it)}</span>
                            <span class="gacha-col-sub">${subLine}</span>
                        </div>
                        ${favHeartBtnHTML(it.id, isFav)}
                    </div>
                </div>`;
            }).join('');

            grid.querySelectorAll('[data-fav-toggle]').forEach(btn => {
                btn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    ev.preventDefault();
                    const id = btn.getAttribute('data-fav-toggle');
                    const nowFav = toggleGachaFav(id);
                    triggerFavHeartAnim(btn, nowFav);
                    bumpFavCounter(document.getElementById('target-fav-count'), countFavsInPool());
                    if (favOnly && !nowFav) {
                        const card = btn.closest('.gacha-col-card');
                        card?.classList.add('is-fav-leaving');
                        setTimeout(renderTargetGridOnly, 180);
                    }
                });
            });

            grid.querySelectorAll('[data-pick-key]').forEach(card => {
                card.addEventListener('click', (ev) => {
                    if (ev.target.closest('.gacha-fav-btn')) return;
                    const key = card.getAttribute('data-pick-key');
                    const picked = basePool.find(i => i.rawKey === key);
                    if (isEngine) GState.selectedEngineUp = key;
                    else GState.selectedRateUp = key;
                    saveState(GState);
                    animOverlayEl.classList.remove('active');
                    renderCurrentTab(false);
                    if (picked && tm.toastSelected) {
                        showGachaToast(tm.toastSelected.replace('{name}', itemName(picked)));
                    }
                });
            });
        }

        function resetAllFilters() {
            query = '';
            roleFilter = 'all';
            elemFilter = 'all';
            favOnly = false;
            unownedOnly = false;
            sortMode = 'recent';
            const inp = document.getElementById('target-search-inp');
            if (inp) inp.value = '';
            const elemSel = document.getElementById('target-elem-select');
            if (elemSel) elemSel.value = 'all';
            const sortSel = document.getElementById('target-sort-select');
            if (sortSel) sortSel.value = 'recent';
            document.getElementById('target-fav-btn')?.classList.remove('active');
            document.getElementById('target-unowned-btn')?.classList.remove('active');
            animOverlayEl.querySelectorAll('[data-trole]').forEach(b => b.classList.toggle('active', b.getAttribute('data-trole') === 'all'));
            renderTargetGridOnly();
        }

        animOverlayEl.innerHTML = `
            <div class="gacha-dialog-box">
                <div class="gacha-dialog-head">
                    <div class="gacha-dialog-head-info">
                        <span class="gacha-patch-tag" style="${isEngine ? 'background:#38bdf8;color:#000;' : ''}">${isEngine ? tm.badgeEngine : tm.badgeAgent}</span>
                        <h2 class="gacha-panel-title">${isEngine ? tm.titleEngine : tm.titleAgent}</h2>
                        <p class="gacha-panel-desc">${isEngine ? tm.subtitleEngine : tm.subtitleAgent}</p>
                    </div>
                    ${dialogCloseBtnHTML('close-target-modal', tm.close)}
                </div>

                <div class="gacha-toolbar">
                    <div class="gacha-tb-row">
                        <div class="gacha-search-field">
                            ${GACHA_SEARCH_SVG}
                            <input type="text" class="gacha-col-search" id="target-search-inp" placeholder="${isEngine ? tm.searchEngine : tm.searchAgent}">
                            <button type="button" class="gacha-sf-clear" id="target-clear-search" aria-label="Clear">✕</button>
                        </div>
                        <button type="button" class="gacha-fav-filter-btn" id="target-fav-btn">
                            ${GACHA_HEART_SVG}
                            <span>${isEn ? 'Favorites' : 'Favoris'}</span>
                            <span class="gacha-fav-count-pill" id="target-fav-count">${countFavsInPool()}</span>
                        </button>
                        <div class="gacha-select-wrap">
                            <select class="gacha-tb-select" id="target-sort-select" aria-label="Sort">
                                <option value="recent">${isEn ? 'Sort: Newest' : 'Tri : Récents'}</option>
                                <option value="unowned">${isEn ? 'Sort: Unowned first' : 'Tri : Non obtenus'}</option>
                                <option value="owned">${isEn ? 'Sort: Most copies' : 'Tri : Plus possédés'}</option>
                                <option value="az">${isEn ? 'Sort: A → Z' : 'Tri : A → Z'}</option>
                            </select>
                            ${GACHA_CARET_SVG}
                        </div>
                    </div>

                    <div class="gacha-tb-row is-filters">
                        <div class="gacha-tb-pills">
                            <button type="button" class="gacha-tb-pill active" data-trole="all">${tm.filterAll}</button>
                            ${distinctRoles.map(r => `
                                <button type="button" class="gacha-tb-pill" data-trole="${r}">${(tm.roles && tm.roles[r]) || r}</button>
                            `).join('')}
                            <span class="gacha-tb-sep" aria-hidden="true"></span>
                            <button type="button" class="gacha-tb-pill is-toggle" id="target-unowned-btn">${tm.unownedTag}</button>
                            ${!isEngine && distinctElems.length > 0 ? `
                            <div class="gacha-select-wrap">
                                <select class="gacha-tb-select is-compact" id="target-elem-select" aria-label="Element">
                                    <option value="all">${isEn ? 'All Elements' : 'Tous éléments'}</option>
                                    ${distinctElems.map(el => `<option value="${el}">${acElems[el] || el}</option>`).join('')}
                                </select>
                                ${GACHA_CARET_SVG}
                            </div>` : ''}
                        </div>
                        <button type="button" class="gacha-tb-reset" id="target-reset-btn">↺ ${isEn ? 'Reset' : 'Réinit.'}</button>
                    </div>
                </div>

                <div class="gacha-selector-scroll custom-scrollbar">
                    <div class="gacha-selector-grid" id="target-selector-grid"></div>
                </div>
            </div>
        `;

        document.getElementById('close-target-modal').addEventListener('click', () => {
            animOverlayEl.classList.remove('active');
        });

        document.getElementById('target-fav-btn')?.addEventListener('click', (e) => {
            favOnly = !favOnly;
            e.currentTarget.classList.toggle('active', favOnly);
            renderTargetGridOnly();
        });

        document.getElementById('target-unowned-btn')?.addEventListener('click', (e) => {
            unownedOnly = !unownedOnly;
            e.currentTarget.classList.toggle('active', unownedOnly);
            renderTargetGridOnly();
        });

        document.getElementById('target-sort-select')?.addEventListener('change', (e) => {
            sortMode = e.target.value;
            renderTargetGridOnly();
        });

        document.getElementById('target-elem-select')?.addEventListener('change', (e) => {
            elemFilter = e.target.value;
            renderTargetGridOnly();
        });

        document.getElementById('target-reset-btn')?.addEventListener('click', resetAllFilters);

        animOverlayEl.querySelectorAll('[data-trole]').forEach(btn => {
            btn.addEventListener('click', () => {
                roleFilter = btn.getAttribute('data-trole');
                animOverlayEl.querySelectorAll('[data-trole]').forEach(b => b.classList.toggle('active', b === btn));
                renderTargetGridOnly();
            });
        });

        let targetSearchTimer = null;
        const searchInp = document.getElementById('target-search-inp');
        searchInp?.addEventListener('input', (e) => {
            query = e.target.value;
            clearTimeout(targetSearchTimer);
            targetSearchTimer = setTimeout(renderTargetGridOnly, 110);
        });

        document.getElementById('target-clear-search')?.addEventListener('click', () => {
            query = '';
            if (searchInp) { searchInp.value = ''; searchInp.focus(); }
            renderTargetGridOnly();
        });

        renderTargetGridOnly();
    }

    function showTelemetryModal() {
        const tm = L().telemetryModal || {};
        const tb = L().banner || {};
        const sRateAcct = GState.totalPulls > 0
            ? `${((GState.totalSPulls || 0) / GState.totalPulls * 100).toFixed(2)}%`
            : '0.00%';
        const isEngine = GState.activeBanner === 'engine';
        const pityCfg = getBannerPityConfig(isEngine);
        const sShown = Math.min(GState.pityS, pityCfg.hard);
        const sPct = Math.min(100, Math.round((GState.pityS / pityCfg.hard) * 100));
        const inSoftPity = GState.pityS >= (pityCfg.soft - 1);
        const nextStatus = GState.guaranteedFeatured
            ? (tb.guaranteed || 'GARANTIE 100 %')
            : (isEngine ? '75 / 25' : '50 / 50');

        const rWord = tb.rankWord || 'RANG';
        const recentList = GState.recentDrops || [];
        const recentHTML = recentList.length === 0
            ? `<div style="font-size:12px;color:#71717a;font-weight:700;text-align:center;padding:24px 8px;">${tm.recentEmpty}</div>`
            : `<div class="gacha-telem-drops-grid">${recentList.map(d => {
                const liveItem = POOL.allCatalog.find(c => c.id === d.id) || d;
                const liveName = itemName(liveItem);
                return `
                <div class="gacha-hist-chip rank-${d.rank}" data-tm-type="${d.type}" data-tm-key="${d.rawKey}">
                    <img src="${liveItem.img || d.img}" alt="${liveName}">
                    <div style="display:flex;flex-direction:column;gap:1px;min-width:0;">
                        <span style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:10.5px;color:#fff;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${liveName}</span>
                        <span style="font-family:monospace;font-size:9.5px;font-weight:800;color:${d.rank === 'S' ? '#facc15' : '#c084fc'};">${rWord} ${d.rank}</span>
                    </div>
                </div>`;
            }).join('')}</div>`;

        animOverlayEl.classList.add('active');
        animOverlayEl.innerHTML = `
            <div class="gacha-dialog-box" style="max-width:780px;">
                <div class="gacha-dialog-head">
                    <div class="gacha-dialog-head-info">
                        <span class="gacha-patch-tag">${tm.badge || 'TÉLÉMÉTRIE PROXY'}</span>
                        <h2 class="gacha-panel-title">${tm.title || 'Historique & Statistiques'}</h2>
                        <p class="gacha-panel-desc">${tm.subtitle || ''}</p>
                    </div>
                    ${dialogCloseBtnHTML('close-telemetry-modal', tm.close || 'Fermer')}
                </div>

                <div class="gacha-telem-pity-box">
                    <div class="gacha-telem-pity-row">
                        <span>${tm.pitySLabel || 'Pity Rang S'} : <strong style="color:#facc15;">${sShown} / ${pityCfg.hard}</strong></span>
                        <span>${tm.pityALabel || 'Pity Rang A'} : <strong style="color:#c084fc;">${GState.pityA} / 10</strong></span>
                        <span>${tm.nextSLabel || 'Prochain S'} : <strong style="color:${GState.guaranteedFeatured ? '#d7f70c' : '#fff'};">${nextStatus}</strong></span>
                    </div>
                    <div class="gacha-pity-bar-track" style="height:6px;">
                        <div class="gacha-pity-bar-fill" style="width:${sPct}%;background:${inSoftPity ? '#ef4444' : '#facc15'};"></div>
                    </div>
                </div>

                <div class="gacha-telemetry-stats">
                    <div class="gacha-tstat-card">
                        <span class="gacha-tstat-lbl">${tm.statTotalPulls}</span>
                        <span class="gacha-tstat-val">${GState.totalPulls}</span>
                    </div>
                    <div class="gacha-tstat-card">
                        <span class="gacha-tstat-lbl">${tm.statTotalS}</span>
                        <span class="gacha-tstat-val" style="color:#facc15;">${GState.totalSPulls || 0}</span>
                    </div>
                    <div class="gacha-tstat-card">
                        <span class="gacha-tstat-lbl">${tm.statTotalA}</span>
                        <span class="gacha-tstat-val" style="color:#c084fc;">${GState.totalAPulls || 0}</span>
                    </div>
                    <div class="gacha-tstat-card">
                        <span class="gacha-tstat-lbl">${tm.statLuckS}</span>
                        <span class="gacha-tstat-val" style="color:#d7f70c;">${sRateAcct}</span>
                    </div>
                </div>

                <div style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:10.5px;text-transform:uppercase;letter-spacing:0.06em;color:#a1a1aa;">
                    ${tm.recentTitle || 'Derniers Signaux S & A'} (${recentList.length})
                </div>

                <div class="gacha-selector-scroll custom-scrollbar">
                    ${recentHTML}
                </div>
            </div>
        `;

        document.getElementById('close-telemetry-modal').addEventListener('click', () => {
            animOverlayEl.classList.remove('active');
        });

        animOverlayEl.querySelectorAll('[data-tm-key]').forEach(el => {
            el.addEventListener('click', () => {
                openItemFromGacha(el.getAttribute('data-tm-type'), el.getAttribute('data-tm-key'));
            });
        });
    }

    function showRatesDetailsModal() {
        const r = L().ratesModal;
        animOverlayEl.classList.add('active');
        animOverlayEl.innerHTML = `
            <div class="gacha-dialog-box" style="max-width:660px;">
                <div class="gacha-dialog-head">
                    <div class="gacha-dialog-head-info">
                        <span class="gacha-patch-tag">ZENLESS ZONE ZERO</span>
                        <h2 class="gacha-panel-title">${r.title}</h2>
                        <p class="gacha-panel-desc">${r.subtitle}</p>
                    </div>
                    ${dialogCloseBtnHTML('close-rates-modal', r.close)}
                </div>
                <div class="custom-scrollbar" style="flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:10px;font-size:12.5px;color:#d4d4d8;line-height:1.58;background:#0a0a0e;padding:14px 16px;border-radius:14px;border:1px solid #26262f;">
                    <strong style="color:#d7f70c;text-transform:uppercase;font-size:11px;letter-spacing:0.06em;">${r.rulesTitle}</strong>
                    <p style="margin:0;">${r.ruleS}</p>
                    <p style="margin:0;">${r.rule5050}</p>
                    ${r.ruleEngine ? `<p style="margin:0;">${r.ruleEngine}</p>` : ''}
                    <p style="margin:0;">${r.ruleA}</p>
                    <p style="margin:0;">${r.ruleB}</p>
                </div>
            </div>
        `;
        document.getElementById('close-rates-modal').addEventListener('click', () => {
            animOverlayEl.classList.remove('active');
        });
    }

    // ==========================================
    // 8. ONGLET 2 : 6 QUÊTES QUOTIDIENNES + HAUTS FAITS INFINIS
    // ==========================================
    function renderQuestsTab(mount) {
        const prevScroll = mount.scrollTop;
        const t = L().quests;
        const d = GState.daily;

        const QUEST_SVGS = {
            q1: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d7f70c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 16l2 2 4-4"/></svg>`,
            q2: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
            q3: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><circle cx="11" cy="11" r="3"/></svg>`,
            q4: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>`,
            q5: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
            q6: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
        };

        const ACH_SVGS = [
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d7f70c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 14.8 9.2 22 12 14.8 14.8 12 22 9.2 14.8 2 12 9.2 9.2 12 2"/></svg>`
        ];

        const dailyList = [
            { id: 'q1', icon: QUEST_SVGS.q1, title: t.q1Title, desc: t.q1Desc, progress: d.visitDone ? 1 : 0, max: 1, reward: 400, claimed: !!d.claimed.q1 },
            { id: 'q2', icon: QUEST_SVGS.q2, title: t.q2Title, desc: t.q2Desc, progress: Math.min(3, d.guidesOpened.length), max: 3, reward: 400, claimed: !!d.claimed.q2 },
            { id: 'q3', icon: QUEST_SVGS.q3, title: t.q3Title, desc: t.q3Desc, progress: Math.min(2, d.itemsInspected.length), max: 2, reward: 400, claimed: !!d.claimed.q3 },
            { id: 'q4', icon: QUEST_SVGS.q4, title: t.q4Title, desc: t.q4Desc, progress: Math.min(1, d.pullsToday || 0), max: 1, reward: 300, claimed: !!d.claimed.q4 },
            { id: 'q5', icon: QUEST_SVGS.q5, title: t.q5Title, desc: t.q5Desc, progress: Math.min(6, d.guidesOpened.length), max: 6, reward: 450, claimed: !!d.claimed.q5 },
            { id: 'q6', icon: QUEST_SVGS.q6, title: t.q6Title, desc: t.q6Desc, progress: Math.min(10, d.pullsToday || 0), max: 10, reward: 450, claimed: !!d.claimed.q6 }
        ];

        const achList = Object.keys(ACH_CONFIG).map((key, idx) => {
            const num = idx + 1;
            const tierIdx = GState.achievements?.[key] || 0;
            const info = getAchTierData(key, tierIdx, GState);
            return {
                id: key,
                icon: ACH_SVGS[idx] || ACH_SVGS[0],
                tier: info.tier,
                title: t[`a${num}Title`],
                desc: (t[`a${num}Desc`] || '').replace('{target}', info.target),
                progress: Math.min(info.target, info.currentVal),
                prevMax: info.prevTarget,
                max: info.target,
                reward: info.reward
            };
        });

        // Tri intelligent : 1. Prêt à récupérer -> 2. En cours -> 3. Terminé en bas !
        const sortedDaily = [...dailyList].sort((a, b) => {
            const aState = (a.progress >= a.max && !a.claimed) ? 0 : (!a.claimed ? 1 : 2);
            const bState = (b.progress >= b.max && !b.claimed) ? 0 : (!b.claimed ? 1 : 2);
            return aState - bState;
        });

        const sortedAch = [...achList].sort((a, b) => {
            const aReady = a.progress >= a.max ? 1 : 0;
            const bReady = b.progress >= b.max ? 1 : 0;
            if (aReady !== bReady) return bReady - aReady;
            const aRel = Math.max(0, a.progress - a.prevMax) / Math.max(1, a.max - a.prevMax);
            const bRel = Math.max(0, b.progress - b.prevMax) / Math.max(1, b.max - b.prevMax);
            return bRel - aRel;
        });

        const dailyEarnedPoly = dailyList.filter(q => q.claimed).reduce((acc, q) => acc + q.reward, 0);
        const dailyTotalPoly = dailyList.reduce((acc, q) => acc + q.reward, 0);
        const dailyEarnedPct = Math.round((dailyEarnedPoly / dailyTotalPoly) * 100);

        const claimableDailyCount = dailyList.filter(q => q.progress >= q.max && !q.claimed).length;
        const claimableAchCount = achList.filter(a => a.progress >= a.max).length;
        const totalClaimable = claimableDailyCount + claimableAchCount;
        const capInfoText = (t.dailyCapInfo || 'Guides du jour : {n} / 10').replace('{n}', Math.min(DAILY_GUIDE_CAP, d.guidesOpened.length));

        mount.innerHTML = `
            <div class="gacha-page-wrap">
                <div class="gacha-quest-mob-bar">
                    <div class="gacha-quest-mob-tabs">
                        <button type="button" class="gacha-qmob-tab ${questMobTab === 'daily' ? 'active' : ''}" data-qmob="daily">
                            <span>${t.tabDaily || 'Quotidiennes'}</span>
                            ${claimableDailyCount > 0 ? `<span class="gacha-qmob-badge">${claimableDailyCount}</span>` : ''}
                        </button>
                        <button type="button" class="gacha-qmob-tab ${questMobTab === 'ach' ? 'active' : ''}" data-qmob="ach">
                            <span>${t.tabAch || 'Hauts Faits'}</span>
                            ${claimableAchCount > 0 ? `<span class="gacha-qmob-badge">${claimableAchCount}</span>` : ''}
                        </button>
                    </div>
                    ${totalClaimable > 0 ? `<button type="button" id="btn-claim-all-mob" class="gacha-claim-btn can-claim" style="width:100%;">${(t.claimAll || 'Tout récupérer ({n})').replace('{n}', totalClaimable)}</button>` : ''}
                </div>
                <div class="gacha-quests-split">
                    <div class="gacha-quest-column ${questMobTab !== 'daily' ? 'mob-hidden-col' : ''}" data-qcol="daily">
                        <div class="gacha-sec-header">
                            <div>
                                <h2 class="gacha-sec-title">${t.dailyHeader}</h2>
                                <p class="gacha-sec-sub">${t.dailySub}</p>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                ${totalClaimable > 0 ? `<button type="button" id="btn-claim-all" class="gacha-claim-btn can-claim">${(t.claimAll || 'Tout récupérer ({n})').replace('{n}', totalClaimable)}</button>` : ''}
                                <span class="gacha-reset-pill" style="color:#38bdf8;">${capInfoText}</span>
                                <span class="gacha-reset-pill">${t.resetLabel}</span>
                            </div>
                        </div>

                        <div class="gacha-daily-summary-banner">
                            <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:900;">
                                <span style="color:#e4e4e7;">${t.dailyEarnedHeader || 'RÉCOMPENSES QUOTIDIENNES OBTENUES'}</span>
                                <span style="font-family:monospace;color:#d7f70c;">${dailyEarnedPoly} / ${dailyTotalPoly} POLYCHROMES (${dailyEarnedPct}%)</span>
                            </div>
                            <div class="gacha-quest-bar-track" style="height:6px;">
                                <div class="gacha-quest-bar-fill" style="width:${dailyEarnedPct}%;background:#d7f70c;"></div>
                            </div>
                        </div>

                        <div class="gacha-quest-list">
                            ${sortedDaily.map(q => {
                                const isDone = q.progress >= q.max;
                                const canClaim = isDone && !q.claimed;
                                const pct = Math.min(100, Math.round((q.progress / q.max) * 100));
                                return `
                                <div class="gacha-quest-card ${canClaim ? 'ready' : ''} ${q.claimed ? 'is-claimed-card' : ''}">
                                    <div class="gacha-quest-body">
                                        <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;">
                                            <div class="gacha-quest-icon-box">${q.icon}</div>
                                            <div style="flex:1;min-width:0;">
                                                <div class="gacha-quest-top">
                                                    <span class="gacha-quest-name">${q.title}</span>
                                                    <span class="gacha-quest-prog ${isDone ? 'done' : ''}">${q.progress} / ${q.max}</span>
                                                </div>
                                                <p class="gacha-quest-desc">${q.desc}</p>
                                            </div>
                                        </div>
                                        <div class="gacha-quest-actions">
                                            <div class="gacha-reward-box">
                                                <img src="${ASSETS.polychrome}" ${iconFallback('poly')}>
                                                <span>+${q.reward}</span>
                                            </div>
                                            ${q.claimed
                                                ? `<span class="gacha-quest-done-tag">✓ ${t.claimed.replace(/\s*✓/g, '')}</span>`
                                                : `<button type="button" data-claim-daily="${q.id}" data-reward="${q.reward}" ${!canClaim ? 'disabled' : ''}
                                                    class="gacha-claim-btn ${canClaim ? 'can-claim' : ''}">
                                                    ${canClaim ? t.claim : t.inProgress}
                                                   </button>`}
                                        </div>
                                    </div>
                                    <div class="gacha-quest-bar-track">
                                        <div class="gacha-quest-bar-fill" style="width:${pct}%;background:${q.claimed ? '#22c55e' : (canClaim ? '#d7f70c' : '#38bdf8')};"></div>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>

                    <div class="gacha-quest-column ${questMobTab !== 'ach' ? 'mob-hidden-col' : ''}" data-qcol="ach">
                        <div class="gacha-sec-header">
                            <div>
                                <h2 class="gacha-sec-title">${t.achHeader}</h2>
                                <p class="gacha-sec-sub">${t.achSub}</p>
                            </div>
                        </div>
                        <div class="gacha-quest-list">
                            ${sortedAch.map(a => {
                                const canClaim = a.progress >= a.max;
                                const span = Math.max(1, a.max - a.prevMax);
                                const stepCur = canClaim ? span : Math.min(span, Math.max(0, a.progress - a.prevMax));
                                const pct = canClaim ? 100 : Math.min(100, Math.round((stepCur / span) * 100));
                                return `
                                <div class="gacha-quest-card ${canClaim ? 'ready' : ''}">
                                    <div class="gacha-quest-body">
                                        <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;">
                                            <div class="gacha-quest-icon-box">${a.icon}</div>
                                            <div style="flex:1;min-width:0;">
                                                <div class="gacha-quest-top">
                                                    <span class="gacha-quest-name">${a.title}</span>
                                                    <span class="gacha-quest-prog" style="color:#38bdf8;">${t.tierLabel.replace('{n}', a.tier)}</span>
                                                    <span class="gacha-quest-prog ${canClaim ? 'done' : ''}">${stepCur} / ${span}</span>
                                                </div>
                                                <p class="gacha-quest-desc">${a.desc}</p>
                                            </div>
                                        </div>
                                        <div class="gacha-quest-actions">
                                            <div class="gacha-reward-box">
                                                <img src="${ASSETS.polychrome}" ${iconFallback('poly')}>
                                                <span>+${a.reward}</span>
                                            </div>
                                            <button type="button" data-claim-ach="${a.id}" ${!canClaim ? 'disabled' : ''}
                                                class="gacha-claim-btn ${canClaim ? 'can-claim' : ''}">
                                                ${canClaim ? t.claim : t.inProgress}
                                            </button>
                                        </div>
                                    </div>
                                    <div class="gacha-quest-bar-track">
                                        <div class="gacha-quest-bar-fill" style="width:${pct}%;background:${canClaim ? '#d7f70c' : '#c084fc'};"></div>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        mount.scrollTop = prevScroll;

        mount.querySelectorAll('[data-qmob]').forEach(btn => {
            btn.addEventListener('click', () => {
                questMobTab = btn.getAttribute('data-qmob');
                mount.querySelectorAll('[data-qmob]').forEach(b => b.classList.toggle('active', b === btn));
                mount.querySelectorAll('[data-qcol]').forEach(col => {
                    col.classList.toggle('mob-hidden-col', col.getAttribute('data-qcol') !== questMobTab);
                });
            });
        });

        const executeClaimAll = () => {
                let gained = 0;
                dailyList.forEach(q => {
                    if (q.progress >= q.max && !GState.daily.claimed[q.id]) {
                        GState.daily.claimed[q.id] = true;
                        GState.polychromes += q.reward;
                        gained += q.reward;
                    }
                });
                Object.keys(ACH_CONFIG).forEach((key) => {
                    let tierIdx = GState.achievements[key] || 0;
                    let info = getAchTierData(key, tierIdx, GState);
                    while (info.currentVal >= info.target) {
                        GState.polychromes += info.reward;
                        gained += info.reward;
                        tierIdx++;
                        GState.achievements[key] = tierIdx;
                        info = getAchTierData(key, tierIdx, GState);
                    }
                });
                saveState(GState);
                renderQuestsTab(mount);
                updateTopCurrencies();
                if (gained > 0) showGachaToast(`+${gained} Polychromes`);
        };
        document.getElementById('btn-claim-all')?.addEventListener('click', executeClaimAll);
        document.getElementById('btn-claim-all-mob')?.addEventListener('click', executeClaimAll);

        mount.querySelectorAll('[data-claim-daily]').forEach(btn => {
            btn.addEventListener('click', () => {
                const qId = btn.getAttribute('data-claim-daily');
                const reward = parseInt(btn.getAttribute('data-reward'), 10) || 0;
                if (!GState.daily.claimed[qId]) {
                    GState.daily.claimed[qId] = true;
                    GState.polychromes += reward;
                    saveState(GState);
                    renderQuestsTab(mount);
                    updateTopCurrencies();
                    showGachaToast(`+${reward} Polychromes`);
                }
            });
        });

        mount.querySelectorAll('[data-claim-ach]').forEach(btn => {
            btn.addEventListener('click', () => {
                const aId = btn.getAttribute('data-claim-ach');
                const tierIdx = GState.achievements[aId] || 0;
                const info = getAchTierData(aId, tierIdx, GState);
                if (info.currentVal >= info.target) {
                    GState.polychromes += info.reward;
                    GState.achievements[aId] = tierIdx + 1;
                    saveState(GState);
                    renderQuestsTab(mount);
                    updateTopCurrencies();
                    showGachaToast(`+${info.reward} Polychromes`);
                }
            });
        });
    }

    // ==========================================
    // 9. ONGLET 3 : MAGASIN DE SIGNAUX
    // ==========================================
    function renderShopTab(mount) {
        const t = L().shop;
        const maxResTapes = Math.floor(GState.residual / 20);
        const maxPolyTapes = Math.min(10, Math.floor(GState.polychromes / 160));
        const freeClaimed = !!GState.daily.freePackClaimed;
        const { totalExcess, totalGain } = computeOvercapSurplus();

        const feat1 = getFeaturedAgent();
        const sAgents = POOL.S_all.filter(i => i.type === 'agent');
        const sEngines = POOL.S_all.filter(i => i.type === 'engine');
        const aAgents = POOL.A_all.filter(i => i.type === 'agent');

        const agLeft = sAgents[sAgents.length - 3] || feat1;
        const agCenter = feat1;
        const agRight = sAgents[sAgents.length - 2] || feat1;

        const engLeft = sEngines[0] || { img: ASSETS.tape };
        const engCenter = sEngines[Math.floor(sEngines.length / 2)] || engLeft;
        const engRight = sEngines[sEngines.length - 1] || engLeft;

        const aLeftImg = aAgents[0]?.img || 'assets/Agents/Nicole.webp';
        const aCenterImg = aAgents[1]?.img || 'assets/Agents/Anby.webp';
        const aRightImg = aAgents[2]?.img || 'assets/Agents/Billy.webp';

        const curRes = GState.residual || 0;
        const isEnShop = getLang() === 'en';
        const withResIco = (str) => String(str || '').replace(/\s*✦/g, `&nbsp;${resIconHTML(14)}`);
        const polyIco = (sz = 15) => `<img class="gacha-res-ico" src="${ASSETS.polychrome}" alt="Polychromes" style="width:${sz}px;height:${sz}px;" ${iconFallback('poly')}>`;
        const buildShopMeter = (target) => {
            const pct = Math.min(100, Math.round((curRes / target) * 100));
            const ready = curRes >= target;
            return `
                <div class="gacha-shop-meter ${ready ? 'is-ready' : ''}">
                    <div class="gacha-shop-meter-top">
                        <span class="gsm-val">${resIconHTML(14)}<strong>${curRes}</strong><small>/ ${target}</small></span>
                        <span class="gsm-pct">${ready ? (t.readyTag || '✓ Prêt') : `${pct} %`}</span>
                    </div>
                    <div class="gacha-shop-prog-bar"><div class="gacha-shop-prog-fill" style="width:${pct}%"></div></div>
                </div>`;
        };

        mount.innerHTML = `
            <div class="gacha-page-wrap">
                <div class="gacha-sec-header">
                    <div>
                        <h2 class="gacha-sec-title">${t.title}</h2>
                        <p class="gacha-sec-sub">${t.subtitle}</p>
                    </div>
                </div>

                <div class="gacha-shop-grid">
                    <div class="gacha-shop-card theme-cyan">
                        <span class="gacha-shop-badge">${t.freeBadge}</span>
                        <div class="gacha-shop-icon-wrap">
                            <img src="${ASSETS.polychrome}" decoding="async" ${iconFallback('poly')}>
                        </div>
                        <h3 class="gacha-shop-item-title">${t.freeTitle}</h3>
                        <p class="gacha-shop-item-desc">${withResIco(t.freeDesc)}</p>
                        <div class="gacha-shop-cost-wrap">
                            <div class="gacha-shop-cost-pill ${freeClaimed ? 'is-done' : 'is-free'}">
                                <span class="gsp-tag">${freeClaimed ? (t.freeDoneTag || '✓ Récupéré') : (t.freeTag || 'Offert')}</span>
                                <span class="gsp-sep" aria-hidden="true">•</span>
                                <span class="gsp-unit">${freeClaimed ? (t.freeReset || 'Réinit. 00h00') : (t.freeFreq || '1× / jour')}</span>
                            </div>
                        </div>
                        <div class="gacha-shop-btn-single">
                            <button type="button" id="buy-free-pack" class="gacha-shop-btn primary-cyan" ${freeClaimed ? 'disabled' : ''}>
                                ${freeClaimed ? t.freeClaimed : t.freeClaim}
                            </button>
                        </div>
                    </div>

                    <div class="gacha-shop-card theme-yellow">
                        <span class="gacha-shop-badge">${t.card1Badge}</span>
                        <div class="gacha-shop-icon-wrap">
                            <img src="${ASSETS.tape}" decoding="async" ${iconFallback('tape')}>
                        </div>
                        <h3 class="gacha-shop-item-title">${t.card1Title}</h3>
                        <p class="gacha-shop-item-desc">${t.card1Desc}</p>
                        <div class="gacha-shop-cost-wrap">
                            <div class="gacha-shop-cost-pill ${GState.polychromes < 160 ? 'is-low' : 'is-poly'}">
                                ${polyIco(15)}
                                <strong>160</strong>
                                <span class="gsp-unit">${t.perTape || '/ bande'}</span>
                            </div>
                        </div>
                        <div class="gacha-shop-btn-row">
                            <button type="button" id="buy-tape-1" class="gacha-shop-btn primary-yellow" ${GState.polychromes < 160 ? 'disabled' : ''}>${t.buy1}</button>
                            <button type="button" id="buy-tape-multi" class="gacha-shop-btn secondary-yellow" ${maxPolyTapes < 2 ? 'disabled' : ''}>
                                ${maxPolyTapes >= 10 || maxPolyTapes < 2 ? t.buy10 : t.buyMaxPoly.replace('{n}', maxPolyTapes).replace('{cost}', maxPolyTapes * 160)}
                            </button>
                        </div>
                    </div>

                    <div class="gacha-shop-card ${totalGain > 0 ? 'theme-emerald' : 'theme-purple'}">
                        <span class="gacha-shop-badge">${totalGain > 0 ? t.cardRecycleBadge : t.card2Badge}</span>
                        <div class="gacha-shop-icon-wrap">
                            <img src="${ASSETS.tape}" decoding="async" ${iconFallback('tape')}>
                        </div>
                        <h3 class="gacha-shop-item-title">${totalGain > 0 ? (t.cardRecycleTitle || t.card2Title) : t.card2Title}</h3>
                        <p class="gacha-shop-item-desc">${totalGain > 0 ? t.cardRecycleDesc : t.card2Desc}</p>
                        <div class="gacha-shop-cost-wrap">
                            ${totalGain > 0 ? `
                            <div class="gacha-shop-cost-pill is-emerald">
                                ${resIconHTML(15)}
                                <span>${totalExcess} ${t.surplusUnit || 'surplus'}</span>
                                <span class="gsp-sep" aria-hidden="true">→</span>
                                <strong class="gsp-gain">+${totalGain}</strong>
                            </div>` : `
                            <div class="gacha-shop-cost-pill ${curRes < 20 ? 'is-low' : 'is-res'}">
                                ${resIconHTML(15)}
                                <strong>20</strong>
                                <span class="gsp-unit">${t.perTape || '/ bande'}</span>
                            </div>`}
                        </div>
                        <div class="gacha-shop-btn-row">
                            <button type="button" id="buy-res-1" class="gacha-shop-btn primary-purple" ${curRes < 20 ? 'disabled' : ''}>
                                ${withResIco(t.buyResidual1)}
                            </button>
                            ${totalGain > 0 ? `
                            <button type="button" id="btn-recycle-surplus" class="gacha-shop-btn primary-emerald">
                                ${withResIco(t.btnRecycle.replace('{gain}', totalGain))}
                            </button>` : `
                            <button type="button" id="buy-res-max" class="gacha-shop-btn secondary-purple" ${maxResTapes < 2 ? 'disabled' : ''}>
                                ${t.buyResidualMax.replace('{n}', Math.max(0, maxResTapes))}
                            </button>`}
                        </div>
                    </div>

                    <div class="gacha-shop-card theme-purple">
                        <span class="gacha-shop-badge">${t.card3Badge}</span>
                        <div class="gacha-shop-Showcase-trio">
                            <div class="gacha-shop-trio-item"><img src="${aLeftImg}" loading="lazy" decoding="async" alt="A"></div>
                            <div class="gacha-shop-trio-item center"><img src="${aCenterImg}" loading="lazy" decoding="async" alt="A"></div>
                            <div class="gacha-shop-trio-item"><img src="${aRightImg}" loading="lazy" decoding="async" alt="A"></div>
                        </div>
                        <h3 class="gacha-shop-item-title">${t.card3Title}</h3>
                        <p class="gacha-shop-item-desc">${t.card3Desc}</p>
                        <div class="gacha-shop-cost-wrap">
                            ${buildShopMeter(80)}
                        </div>
                        <div class="gacha-shop-btn-single">
                            <button type="button" id="buy-box-a" class="gacha-shop-btn primary-purple" ${curRes < 80 ? 'disabled' : ''}>${withResIco(t.buyBoxA)}</button>
                        </div>
                    </div>

                    <div class="gacha-shop-card theme-gold">
                        <span class="gacha-shop-badge">${t.card4Badge}</span>
                        <div class="gacha-shop-Showcase-trio">
                            <div class="gacha-shop-trio-item"><img src="${engLeft.img}" loading="lazy" decoding="async" class="contain-mode" alt="W-S"></div>
                            <div class="gacha-shop-trio-item center"><img src="${engCenter.img}" loading="lazy" decoding="async" class="contain-mode" alt="W-S"></div>
                            <div class="gacha-shop-trio-item"><img src="${engRight.img}" loading="lazy" decoding="async" class="contain-mode" alt="W-S"></div>
                        </div>
                        <h3 class="gacha-shop-item-title">${t.card4Title}</h3>
                        <p class="gacha-shop-item-desc">${t.card4Desc}</p>
                        <div class="gacha-shop-cost-wrap">
                            ${buildShopMeter(300)}
                        </div>
                        <div class="gacha-shop-btn-single">
                            <button type="button" id="buy-select-engine" class="gacha-shop-btn ${curRes >= 300 ? 'primary-gold' : 'secondary-gold'}">
                                ${curRes >= 300 ? withResIco(t.buySelectEngine) : t.previewEngine.replace('{cur}', curRes)}
                            </button>
                        </div>
                    </div>

                    <div class="gacha-shop-card theme-gold">
                        <span class="gacha-shop-badge">${t.card5Badge}</span>
                        <div class="gacha-shop-Showcase-trio">
                            <div class="gacha-shop-trio-item"><img src="${agLeft.img}" loading="lazy" decoding="async" alt="S"></div>
                            <div class="gacha-shop-trio-item center"><img src="${agCenter.img}" loading="lazy" decoding="async" alt="S"></div>
                            <div class="gacha-shop-trio-item"><img src="${agRight.img}" loading="lazy" decoding="async" alt="S"></div>
                        </div>
                        <h3 class="gacha-shop-item-title">${t.card5Title}</h3>
                        <p class="gacha-shop-item-desc">${t.card5Desc}</p>
                        <div class="gacha-shop-cost-wrap">
                            ${buildShopMeter(500)}
                        </div>
                        <div class="gacha-shop-btn-single">
                            <button type="button" id="buy-select-agent" class="gacha-shop-btn ${curRes >= 500 ? 'primary-gold' : 'secondary-gold'}">
                                ${curRes >= 500 ? withResIco(t.buySelectAgent) : t.previewAgent.replace('{cur}', curRes)}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('buy-free-pack').addEventListener('click', () => {
            if (!GState.daily.freePackClaimed) {
                GState.daily.freePackClaimed = true;
                GState.polychromes += 320;
                GState.residual += 20;
                GState.totalDupesRes = (GState.totalDupesRes || 0) + 20;
                saveState(GState);
                renderShopTab(mount);
                updateTopCurrencies();
                showGachaToast(isEnShop ? '+320 Polychromes & +20 ✦ claimed' : '+320 Polychromes & +20 ✦ récupérés');
            }
        });

        document.getElementById('buy-tape-1').addEventListener('click', () => {
            if (GState.polychromes >= 160) {
                GState.polychromes -= 160;
                GState.tapes += 1;
                saveState(GState);
                renderShopTab(mount);
                updateTopCurrencies();
                showGachaToast(isEnShop ? '+1 Encrypted Master Tape' : '+1 Bande maîtresse chiffrée');
            }
        });

        document.getElementById('buy-tape-multi').addEventListener('click', () => {
            const count = Math.min(10, Math.floor(GState.polychromes / 160));
            if (count >= 2) {
                GState.polychromes -= count * 160;
                GState.tapes += count;
                saveState(GState);
                renderShopTab(mount);
                updateTopCurrencies();
                showGachaToast(isEnShop ? `+${count} Encrypted Master Tapes` : `+${count} Bandes maîtresses chiffrées`);
            }
        });

        document.getElementById('buy-res-1').addEventListener('click', () => {
            if (GState.residual >= 20) {
                GState.residual -= 20;
                GState.tapes += 1;
                saveState(GState);
                renderShopTab(mount);
                updateTopCurrencies();
                showGachaToast(isEnShop ? '+1 Master Tape (-20 ✦)' : '+1 Bande maîtresse (-20 ✦)');
            }
        });

        const buyResMaxBtn = document.getElementById('buy-res-max');
        if (buyResMaxBtn) {
            buyResMaxBtn.addEventListener('click', () => {
                const count = Math.floor(GState.residual / 20);
                if (count >= 2) {
                    GState.residual -= count * 20;
                    GState.tapes += count;
                    saveState(GState);
                    renderShopTab(mount);
                    updateTopCurrencies();
                    showGachaToast(isEnShop ? `+${count} Master Tapes (-${count * 20} ✦)` : `+${count} Bandes maîtresses (-${count * 20} ✦)`);
                }
            });
        }

        const recycleBtn = document.getElementById('btn-recycle-surplus');
        if (recycleBtn) {
            recycleBtn.addEventListener('click', () => {
                const { totalGain } = computeOvercapSurplus();
                if (totalGain > 0) {
                    const agentBuilds = Object.values(GState.buildSystem?.agentBuilds || {});
                    Object.values(GState.inventory || {}).forEach(it => {
                        if (it.type === 'agent' && (it.count || 0) > 7) {
                            it.count = 7;
                        } else if (it.type === 'engine') {
                            const equippedCount = agentBuilds.filter(ab => ab && ab.engineKey === it.rawKey).length;
                            const keepCap = Math.max(5, equippedCount);
                            if ((it.count || 0) > keepCap) {
                                it.count = keepCap;
                            }
                        }
                    });
                    GState.residual += totalGain;
                    GState.totalDupesRes = (GState.totalDupesRes || 0) + totalGain;
                    saveState(GState);
                    renderShopTab(mount);
                    updateTopCurrencies();
                    showGachaToast(isEnShop ? `Surplus recycled (+${totalGain} ✦)` : `Surplus recyclés (+${totalGain} ✦)`);
                }
            });
        }

        document.getElementById('buy-box-a').addEventListener('click', () => {
            const boxAPool = POOL.A_all.filter(i => i.type === 'agent' || i.type === 'engine');
            if (GState.residual < 80 || boxAPool.length === 0) return;
            showShopConfirmDialog({
                title: t.confirmBoxATitle || 'Ouvrir la Boîte Mystère Rang A ?',
                desc: t.confirmBoxADesc || '',
                cost: 80,
                borderCol: '#c084fc',
                onConfirm: () => {
                    if (GState.residual < 80) return;
                    GState.residual -= 80;
                    const won = registerItemToInventory(pickRandom(boxAPool));
                    saveState(GState);
                    updateTopCurrencies();
                    renderSearchResultsScreen([won], true);
                    animOverlayEl.classList.add('active');
                }
            });
        });

        document.getElementById('buy-select-engine').addEventListener('click', () => {
            openShopSelectorModal('engine', 300, t.selectorEngineTitle);
        });

        document.getElementById('buy-select-agent').addEventListener('click', () => {
            openShopSelectorModal('agent', 500, t.selectorAgentTitle);
        });
    }

    function showShopConfirmDialog({ title, desc = '', img = '', isEquip = false, progText = '', cost = 0, borderCol = '#facc15', onInspect = null, onConfirm = null }) {
        if (!miniCardOverlayEl) return;
        const ts = L().shop || {};
        const afterBal = Math.max(0, (GState.residual || 0) - cost);

        miniCardOverlayEl.innerHTML = `
            <div class="gacha-minicard-box gacha-confirm-box" style="border-color:${borderCol};">
                <div class="gacha-minicard-top">
                    ${img ? `
                    <div class="gacha-minicard-avatar ${isEquip ? 'is-equip-ava' : ''}" style="border-color:${borderCol};">
                        <img src="${img}" alt="">
                    </div>` : ''}
                    <div class="gacha-minicard-meta">
                        <span class="gacha-patch-tag" style="width:fit-content;margin-bottom:2px;background:${borderCol};color:#09090d;">${ts.confirmTitle || "Confirmer l'échange"}</span>
                        <h3 class="gacha-minicard-name" style="font-size:17px;">${title}</h3>
                        ${desc ? `<p style="margin:2px 0 0;font-size:11.5px;color:#a1a1aa;line-height:1.4;">${desc}</p>` : ''}
                    </div>
                </div>

                <div class="gacha-confirm-rows">
                    ${progText ? `
                    <div class="gacha-confirm-row">
                        <span>${ts.confirmProg || 'Évolution'}</span>
                        <strong style="color:#4ade80;">${progText}</strong>
                    </div>` : ''}
                    <div class="gacha-confirm-row">
                        <span>${ts.confirmCost || 'Coût'}</span>
                        <strong style="color:#facc15;display:inline-flex;align-items:center;gap:4px;">${cost} ${resIconHTML(14)}</strong>
                    </div>
                    <div class="gacha-confirm-row">
                        <span>${ts.confirmBalance || 'Solde après échange'}</span>
                        <strong style="display:inline-flex;align-items:center;gap:4px;">${GState.residual} → <span style="color:#38bdf8;">${afterBal}</span> ${resIconHTML(14)}</strong>
                    </div>
                </div>

                <div class="gacha-confirm-actions">
                    ${onInspect ? `<button type="button" class="gacha-res-btn" id="shop-cfm-inspect">${ts.confirmInspect || 'Voir la fiche'}</button>` : ''}
                    <button type="button" class="gacha-res-btn" id="shop-cfm-cancel">${ts.confirmCancel || 'Annuler'}</button>
                    <button type="button" class="gacha-res-btn primary" id="shop-cfm-ok">${ts.confirmBuy || 'Confirmer'}</button>
                </div>
            </div>
        `;

        miniCardOverlayEl.classList.add('active');

        const closeConfirm = () => miniCardOverlayEl.classList.remove('active');
        document.getElementById('shop-cfm-cancel')?.addEventListener('click', closeConfirm);
        document.getElementById('shop-cfm-inspect')?.addEventListener('click', () => {
            closeConfirm();
            onInspect?.();
        });
        document.getElementById('shop-cfm-ok')?.addEventListener('click', () => {
            closeConfirm();
            onConfirm?.();
        });
        miniCardOverlayEl.onclick = (ev) => {
            if (ev.target === miniCardOverlayEl) closeConfirm();
        };
    }

    function openShopSelectorModal(targetType, cost, titleText) {
        const t = L().shop;
        const tm = L().targetModal;
        const acElems = L().agentCard?.elements || {};
        const isEn = getLang() === 'en';
        const isEngine = targetType === 'engine';
        const canAfford = (GState.residual || 0) >= cost;
        const missing = Math.max(0, cost - (GState.residual || 0));

        let query = '';
        let roleFilter = 'all';
        let elemFilter = 'all';
        let favOnly = false;
        let unownedOnly = false;
        let sortMode = 'recent';

        animOverlayEl.classList.add('active');

        const basePool = POOL.S_all.filter(i => i.type === targetType);
        const recentIndex = new Map(basePool.map((it, idx) => [it.id, idx]));
        const distinctRoles = [...new Set(basePool.map(i => i.role).filter(Boolean))];
        const distinctElems = isEngine ? [] : [...new Set(basePool.map(i => i.element).filter(Boolean))];

        const countFavsInPool = () => basePool.filter(i => isGachaFav(i.id)).length;
        const searchPlaceholder = (isEngine ? tm.searchEngine : tm.searchAgent)
            || L().collection?.searchPlaceholder
            || '';

        function updateToolbarMeta() {
            const hasFilter = !!(query.trim() || roleFilter !== 'all' || elemFilter !== 'all' || favOnly || unownedOnly || sortMode !== 'recent');
            document.getElementById('shop-reset-btn')?.classList.toggle('visible', hasFilter);
            document.getElementById('shop-clear-search')?.classList.toggle('visible', query.length > 0);
            document.getElementById('shop-elem-select')?.classList.toggle('is-filtered', elemFilter !== 'all');
            document.getElementById('shop-sort-select')?.classList.toggle('is-filtered', sortMode !== 'recent');
        }

        function renderShopGridOnly() {
            const grid = document.getElementById('shop-selector-grid');
            if (!grid) return;

            let items = basePool;
            if (favOnly) items = items.filter(i => isGachaFav(i.id));
            if (unownedOnly) items = items.filter(i => !(GState.inventory[i.id]?.count > 0));
            if (roleFilter !== 'all') items = items.filter(i => i.role === roleFilter);
            if (!isEngine && elemFilter !== 'all') items = items.filter(i => i.element === elemFilter);
            if (query.trim()) {
                const q = normSearch(query.trim());
                items = items.filter(i =>
                    normSearch(itemName(i)).includes(q)
                    || normSearch(i.rawKey).includes(q)
                    || normSearch((tm.roles && tm.roles[i.role]) || i.role).includes(q)
                    || (!isEngine && normSearch(acElems[i.element] || i.element).includes(q))
                );
            }

            const ordered = [...items].sort((a, b) => {
                const aFav = isGachaFav(a.id) ? 1 : 0;
                const bFav = isGachaFav(b.id) ? 1 : 0;
                if (aFav !== bFav) return bFav - aFav;

                const aCnt = GState.inventory[a.id]?.count || 0;
                const bCnt = GState.inventory[b.id]?.count || 0;
                if (sortMode === 'unowned') {
                    const aUn = aCnt === 0 ? 1 : 0;
                    const bUn = bCnt === 0 ? 1 : 0;
                    if (aUn !== bUn) return bUn - aUn;
                    return (recentIndex.get(b.id) || 0) - (recentIndex.get(a.id) || 0);
                }
                if (sortMode === 'owned') {
                    if (aCnt !== bCnt) return bCnt - aCnt;
                    return itemName(a).localeCompare(itemName(b));
                }
                if (sortMode === 'az') {
                    return itemName(a).localeCompare(itemName(b));
                }
                return (recentIndex.get(b.id) || 0) - (recentIndex.get(a.id) || 0);
            });

            updateToolbarMeta();

            if (ordered.length === 0) {
                grid.innerHTML = `
                    <div class="gacha-modal-empty">
                        <span class="gacha-modal-empty-ico">${GACHA_HEART_SVG}</span>
                        <span>${favOnly
                            ? (isEn ? 'No favorites pinned yet — tap ♥ on any card.' : 'Aucun favori épinglé — cliquez sur le ♥ d\'une carte.')
                            : (isEn ? 'No S-Rank matches these filters.' : 'Aucun résultat ne correspond à ces filtres.')}</span>
                        <button type="button" class="gacha-tb-pill active" id="shop-empty-reset">${isEn ? 'Show all' : 'Tout afficher'}</button>
                    </div>`;
                document.getElementById('shop-empty-reset')?.addEventListener('click', resetAllFilters);
                return;
            }

            grid.innerHTML = ordered.map((it, idx) => {
                const isFav = isGachaFav(it.id);
                const owned = GState.inventory[it.id]?.count || 0;
                const badge = owned > 0 ? (it.type === 'agent' ? `M${Math.min(6, owned - 1)}` : `×${owned}`) : tm.unownedTag;
                const roleTxt = (tm.roles && tm.roles[it.role]) || it.role || 'S-Rank';
                const subHTML = canAfford
                    ? `${cost} ${resIconHTML(12)}`
                    : (isEngine ? roleTxt : `${acElems[it.element] || it.element || ''} • ${roleTxt}`);

                return `
                <div class="gacha-col-card gacha-modal-card rank-S ${isFav ? 'is-fav' : ''}" data-shop-pick="${it.id}" style="--stagger:${Math.min(idx, 14)};">
                    <div class="gacha-col-visual">
                        ${it.type !== 'agent' ? `<span class="gacha-col-rank-tag">S</span>` : ''}
                        <span class="gacha-col-dupe-tag ${owned > 0 ? 'maxed' : ''}">${badge}</span>
                        <img src="${it.img}" loading="lazy" class="${it.type === 'agent' ? 'is-agent' : 'is-equip'}">
                    </div>
                    <div class="gacha-col-info has-fav">
                        <div class="gacha-col-info-txt">
                            <span class="gacha-col-name">${itemName(it)}</span>
                            <span class="gacha-col-sub" style="display:inline-flex;align-items:center;gap:4px;">${subHTML}</span>
                        </div>
                        ${favHeartBtnHTML(it.id, isFav)}
                    </div>
                </div>`;
            }).join('');

            grid.querySelectorAll('[data-fav-toggle]').forEach(btn => {
                btn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    ev.preventDefault();
                    const id = btn.getAttribute('data-fav-toggle');
                    const nowFav = toggleGachaFav(id);
                    triggerFavHeartAnim(btn, nowFav);
                    bumpFavCounter(document.getElementById('shop-fav-count'), countFavsInPool());
                    if (favOnly && !nowFav) {
                        const card = btn.closest('.gacha-col-card');
                        card?.classList.add('is-fav-leaving');
                        setTimeout(renderShopGridOnly, 180);
                    }
                });
            });

            grid.querySelectorAll('[data-shop-pick]').forEach(card => {
                card.addEventListener('click', (ev) => {
                    if (ev.target.closest('.gacha-fav-btn')) return;
                    const pickedId = card.getAttribute('data-shop-pick');
                    const chosen = POOL.S_all.find(i => i.id === pickedId);
                    if (!chosen) return;
                    if (GState.residual >= cost) {
                        const curOwned = GState.inventory[chosen.id]?.count || 0;
                        let progText = '';
                        if (chosen.type === 'agent') {
                            progText = curOwned === 0
                                ? `${t.confirmUnlock || 'Déblocage'} (M0)`
                                : (curOwned <= 6 ? `M${curOwned - 1} → M${curOwned}` : `M6 +${curOwned - 7} → M6 +${curOwned - 6}`);
                        } else {
                            progText = curOwned === 0
                                ? `${t.confirmUnlock || 'Déblocage'} (★1)`
                                : `×${curOwned} (★${Math.min(5, curOwned)}) → ×${curOwned + 1} (★${Math.min(5, curOwned + 1)})`;
                        }
                        showShopConfirmDialog({
                            title: itemName(chosen),
                            img: chosen.img,
                            isEquip: chosen.type !== 'agent',
                            progText,
                            cost,
                            borderCol: '#facc15',
                            onInspect: () => openItemFromGacha(chosen.type, chosen.rawKey),
                            onConfirm: () => {
                                if (GState.residual < cost) return;
                                GState.residual -= cost;
                                const won = registerItemToInventory(chosen);
                                saveState(GState);
                                updateTopCurrencies();
                                renderSearchResultsScreen([won], true);
                            }
                        });
                    } else {
                        openItemFromGacha(chosen.type, chosen.rawKey);
                    }
                });
            });
        }

        function resetAllFilters() {
            query = '';
            roleFilter = 'all';
            elemFilter = 'all';
            favOnly = false;
            unownedOnly = false;
            sortMode = 'recent';
            const inp = document.getElementById('shop-cat-search');
            if (inp) inp.value = '';
            const elemSel = document.getElementById('shop-elem-select');
            if (elemSel) elemSel.value = 'all';
            const sortSel = document.getElementById('shop-sort-select');
            if (sortSel) sortSel.value = 'recent';
            document.getElementById('shop-fav-btn')?.classList.remove('active');
            document.getElementById('shop-unowned-btn')?.classList.remove('active');
            animOverlayEl.querySelectorAll('[data-srole]').forEach(b => b.classList.toggle('active', b.getAttribute('data-srole') === 'all'));
            renderShopGridOnly();
        }

        animOverlayEl.innerHTML = `
            <div class="gacha-dialog-box">
                <div class="gacha-dialog-head">
                    <div class="gacha-dialog-head-info">
                        <span class="gacha-patch-tag" style="display:inline-flex;align-items:center;gap:5px;">${isEn ? 'SIGNAL SHOP' : 'MAGASIN DE SIGNAUX'} • ${GState.residual} / ${cost} ${resIconHTML(13)}</span>
                        <h2 class="gacha-panel-title">${titleText}</h2>
                        ${!canAfford ? `<p class="gacha-panel-desc" style="color:#facc15;font-weight:700;">⚠️ ${t.selectorInsufficient.replace('{missing}', missing).replace(/\s*✦/g, `&nbsp;${resIconHTML(13)}`)}</p>` : ''}
                    </div>
                    ${dialogCloseBtnHTML('close-shop-selector', tm.close)}
                </div>

                <div class="gacha-toolbar">
                    <div class="gacha-tb-row">
                        <div class="gacha-search-field">
                            ${GACHA_SEARCH_SVG}
                            <input type="text" class="gacha-col-search" id="shop-cat-search" placeholder="${searchPlaceholder}">
                            <button type="button" class="gacha-sf-clear" id="shop-clear-search" aria-label="Clear">✕</button>
                        </div>
                        <button type="button" class="gacha-fav-filter-btn" id="shop-fav-btn">
                            ${GACHA_HEART_SVG}
                            <span>${isEn ? 'Favorites' : 'Favoris'}</span>
                            <span class="gacha-fav-count-pill" id="shop-fav-count">${countFavsInPool()}</span>
                        </button>
                        <div class="gacha-select-wrap">
                            <select class="gacha-tb-select" id="shop-sort-select" aria-label="Sort">
                                <option value="recent">${isEn ? 'Sort: Newest' : 'Tri : Récents'}</option>
                                <option value="unowned">${isEn ? 'Sort: Unowned first' : 'Tri : Non obtenus'}</option>
                                <option value="owned">${isEn ? 'Sort: Most copies' : 'Tri : Plus possédés'}</option>
                                <option value="az">${isEn ? 'Sort: A → Z' : 'Tri : A → Z'}</option>
                            </select>
                            ${GACHA_CARET_SVG}
                        </div>
                    </div>

                    <div class="gacha-tb-row is-filters">
                        <div class="gacha-tb-pills">
                            <button type="button" class="gacha-tb-pill active" data-srole="all">${tm.filterAll}</button>
                            ${distinctRoles.map(r => `
                                <button type="button" class="gacha-tb-pill" data-srole="${r}">${(tm.roles && tm.roles[r]) || r}</button>
                            `).join('')}
                            <span class="gacha-tb-sep" aria-hidden="true"></span>
                            <button type="button" class="gacha-tb-pill is-toggle" id="shop-unowned-btn">${tm.unownedTag}</button>
                            ${!isEngine && distinctElems.length > 0 ? `
                            <div class="gacha-select-wrap">
                                <select class="gacha-tb-select is-compact" id="shop-elem-select" aria-label="Element">
                                    <option value="all">${isEn ? 'All Elements' : 'Tous éléments'}</option>
                                    ${distinctElems.map(el => `<option value="${el}">${acElems[el] || el}</option>`).join('')}
                                </select>
                                ${GACHA_CARET_SVG}
                            </div>` : ''}
                        </div>
                        <button type="button" class="gacha-tb-reset" id="shop-reset-btn">↺ ${isEn ? 'Reset' : 'Réinit.'}</button>
                    </div>
                </div>

                <div class="gacha-selector-scroll custom-scrollbar">
                    <div class="gacha-selector-grid" id="shop-selector-grid"></div>
                </div>
            </div>
        `;

        document.getElementById('close-shop-selector').addEventListener('click', () => {
            animOverlayEl.classList.remove('active');
        });

        document.getElementById('shop-fav-btn')?.addEventListener('click', (e) => {
            favOnly = !favOnly;
            e.currentTarget.classList.toggle('active', favOnly);
            renderShopGridOnly();
        });

        document.getElementById('shop-unowned-btn')?.addEventListener('click', (e) => {
            unownedOnly = !unownedOnly;
            e.currentTarget.classList.toggle('active', unownedOnly);
            renderShopGridOnly();
        });

        document.getElementById('shop-sort-select')?.addEventListener('change', (e) => {
            sortMode = e.target.value;
            renderShopGridOnly();
        });

        document.getElementById('shop-elem-select')?.addEventListener('change', (e) => {
            elemFilter = e.target.value;
            renderShopGridOnly();
        });

        document.getElementById('shop-reset-btn')?.addEventListener('click', resetAllFilters);

        animOverlayEl.querySelectorAll('[data-srole]').forEach(btn => {
            btn.addEventListener('click', () => {
                roleFilter = btn.getAttribute('data-srole');
                animOverlayEl.querySelectorAll('[data-srole]').forEach(b => b.classList.toggle('active', b === btn));
                renderShopGridOnly();
            });
        });

        let shopSearchTimer = null;
        const searchInp = document.getElementById('shop-cat-search');
        searchInp?.addEventListener('input', (e) => {
            query = e.target.value;
            clearTimeout(shopSearchTimer);
            shopSearchTimer = setTimeout(renderShopGridOnly, 110);
        });

        document.getElementById('shop-clear-search')?.addEventListener('click', () => {
            query = '';
            if (searchInp) { searchInp.value = ''; searchInp.focus(); }
            renderShopGridOnly();
        });

        renderShopGridOnly();
    }

    // ==========================================
    // 10. ONGLET 4 : COLLECTION
    // ==========================================
    function renderCollectionTab(mount) {
        const t = L().collection;
        const isEn = getLang() === 'en';
        const inv = GState.inventory || {};

        const catalog = POOL.allCatalog;
        const totalAll = catalog.length || 1;
        const unlockedAll = catalog.filter(c => inv[c.id]?.count > 0).length;

        const agentsCat = catalog.filter(c => c.type === 'agent');
        const unlockedAgents = agentsCat.filter(c => inv[c.id]?.count > 0).length;

        const enginesCat = catalog.filter(c => c.type === 'engine');
        const unlockedEngines = enginesCat.filter(c => inv[c.id]?.count > 0).length;

        const discsCat = catalog.filter(c => c.type === 'disc');
        const unlockedDiscs = discsCat.filter(c => inv[c.id]?.count > 0).length;

        const typeCounters = { agent: 0, engine: 0, disc: 0 };
        const recentById = new Map();
        catalog.forEach(c => {
            const tp = c.type || 'other';
            recentById.set(c.id, typeCounters[tp] || 0);
            typeCounters[tp] = (typeCounters[tp] || 0) + 1;
        });

        const rankWeight = { S: 0, A: 1, B: 2 };
        const typeWeight = { agent: 0, engine: 1, disc: 2 };
        const acElems = L().agentCard?.elements || {};
        const tmRoles = L().targetModal?.roles || {};
        const typeLabel = (tp) => tp === 'agent' ? t.typeAgent : (tp === 'engine' ? t.typeEngine : t.typeDisc);
        const searchIndexById = new Map(catalog.map(c => [
            c.id,
            normSearch(`${itemName(c)} ${c.rawKey} ${acElems[c.element] || c.element || ''} ${tmRoles[c.role] || c.role || ''}`)
        ]));

        const getScopeCatalog = () => (colFilterType === 'all' ? catalog : catalog.filter(c => c.type === colFilterType));
        const countFavsInScope = () => getScopeCatalog().filter(c => isGachaFav(c.id)).length;
        const countLockedInScope = () => getScopeCatalog().filter(c => !(inv[c.id]?.count > 0)).length;

        mount.innerHTML = `
            <div class="gacha-page-wrap">
                <div class="gacha-sec-header">
                    <div>
                        <h2 class="gacha-sec-title">${t.title}</h2>
                        <p class="gacha-sec-sub">${t.subtitle}</p>
                    </div>
                </div>

                <div class="gacha-col-stats-bar">
                    <div class="gacha-col-stat-box is-primary-stat is-clickable ${colFilterType === 'all' ? 'is-active-filter' : ''}" data-col-stat="all">
                        <div class="gacha-col-stat-top"><span>${t.totalUnlocked}</span><strong>${unlockedAll}/${totalAll}</strong></div>
                        <div class="gacha-col-bar-track"><div class="gacha-col-bar-fill" style="width:${Math.round(unlockedAll / totalAll * 100)}%"></div></div>
                        <div class="gacha-col-mob-breakdown">
                            <span>${t.filterAgents} <strong style="color:#d7f70c;">${unlockedAgents}/${agentsCat.length}</strong></span>
                            <span>${t.filterEngines} <strong style="color:#c084fc;">${unlockedEngines}/${enginesCat.length}</strong></span>
                            <span>${t.filterDiscs} <strong style="color:#38bdf8;">${unlockedDiscs}/${discsCat.length}</strong></span>
                        </div>
                    </div>
                    <div class="gacha-col-stat-box is-sub-stat is-clickable ${colFilterType === 'agent' ? 'is-active-filter' : ''}" data-col-stat="agent">
                        <div class="gacha-col-stat-top"><span>${t.filterAgents}</span><strong>${unlockedAgents}/${agentsCat.length}</strong></div>
                        <div class="gacha-col-bar-track"><div class="gacha-col-bar-fill" style="width:${Math.round(unlockedAgents / (agentsCat.length || 1) * 100)}%"></div></div>
                    </div>
                    <div class="gacha-col-stat-box is-sub-stat is-clickable ${colFilterType === 'engine' ? 'is-active-filter' : ''}" data-col-stat="engine">
                        <div class="gacha-col-stat-top"><span>${t.filterEngines}</span><strong>${unlockedEngines}/${enginesCat.length}</strong></div>
                        <div class="gacha-col-bar-track"><div class="gacha-col-bar-fill" style="width:${Math.round(unlockedEngines / (enginesCat.length || 1) * 100)}%;background:#c084fc;"></div></div>
                    </div>
                    <div class="gacha-col-stat-box is-sub-stat is-clickable ${colFilterType === 'disc' ? 'is-active-filter' : ''}" data-col-stat="disc">
                        <div class="gacha-col-stat-top"><span>${t.filterDiscs}</span><strong>${unlockedDiscs}/${discsCat.length}</strong></div>
                        <div class="gacha-col-bar-track"><div class="gacha-col-bar-fill" style="width:${Math.round(unlockedDiscs / (discsCat.length || 1) * 100)}%;background:#38bdf8;"></div></div>
                    </div>
                </div>

                <div class="gacha-toolbar gacha-col-toolbar ${colMobFiltersOpen ? 'is-mob-open' : ''}" id="col-toolbar">
                    <div class="gacha-tb-row gacha-col-main-row">
                        <div class="gacha-col-search-line">
                            <div class="gacha-search-field">
                                ${GACHA_SEARCH_SVG}
                                <input type="text" class="gacha-col-search" id="col-search-input" placeholder="${t.searchPlaceholder}" value="${colSearchQuery.replace(/"/g, '&quot;')}">
                                <button type="button" class="gacha-sf-clear ${colSearchQuery.length > 0 ? 'visible' : ''}" id="col-clear-search" aria-label="Clear">✕</button>
                            </div>
                            <button type="button" class="gacha-col-mob-ftoggle ${colMobFiltersOpen ? 'active' : ''}" id="col-mob-filter-toggle" aria-expanded="${colMobFiltersOpen ? 'true' : 'false'}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h3M13 17h7"/><circle cx="16" cy="7" r="2.4"/><circle cx="10" cy="17" r="2.4"/></svg>
                                <span>${t.filtersBtn || (isEn ? 'Filters' : 'Filtres')}</span>
                                <span class="gacha-fav-count-pill" id="col-mob-fcount" style="display:none;">0</span>
                            </button>
                        </div>

                        <button type="button" class="gacha-fav-filter-btn gacha-col-foldable ${colFavOnly ? 'active' : ''}" id="col-fav-btn">
                            ${GACHA_HEART_SVG}
                            <span>${isEn ? 'Favorites' : 'Favoris'}</span>
                            <span class="gacha-fav-count-pill" id="col-fav-count">${countFavsInScope()}</span>
                        </button>

                        <div class="gacha-select-wrap gacha-col-foldable">
                            <select class="gacha-tb-select ${colSortMode !== 'default' ? 'is-filtered' : ''}" id="col-sort-select" aria-label="Sort">
                                <option value="default" ${colSortMode === 'default' ? 'selected' : ''}>${isEn ? 'Sort: Default' : 'Tri : Par défaut'}</option>
                                <option value="recent" ${colSortMode === 'recent' ? 'selected' : ''}>${isEn ? 'Sort: Newest' : 'Tri : Récents'}</option>
                                <option value="owned" ${colSortMode === 'owned' ? 'selected' : ''}>${isEn ? 'Sort: Most copies' : 'Tri : Plus possédés'}</option>
                                <option value="unowned" ${colSortMode === 'unowned' ? 'selected' : ''}>${isEn ? 'Sort: Unowned first' : 'Tri : Non obtenus'}</option>
                                <option value="az" ${colSortMode === 'az' ? 'selected' : ''}>${isEn ? 'Sort: A → Z' : 'Tri : A → Z'}</option>
                            </select>
                            ${GACHA_CARET_SVG}
                        </div>

                        <button type="button" class="gacha-switch-pill gacha-col-foldable ${colShowLocked ? 'active' : ''}" id="col-locked-toggle" aria-pressed="${colShowLocked ? 'true' : 'false'}">
                            <span class="gacha-sw-track" aria-hidden="true"><span class="gacha-sw-thumb"></span></span>
                            <span>${isEn ? 'Unowned' : 'Non obtenus'}</span>
                            <span class="gacha-fav-count-pill" id="col-locked-count">${countLockedInScope()}</span>
                        </button>
                    </div>

                    <div class="gacha-tb-row is-filters gacha-col-foldable">
                        <div class="gacha-tb-pills">
                            <div class="gacha-seg-group">
                                <button type="button" class="gacha-tb-pill ${colFilterType === 'all' ? 'active' : ''}" data-cfilter="all">${t.filterAll}</button>
                                <button type="button" class="gacha-tb-pill ${colFilterType === 'agent' ? 'active' : ''}" data-cfilter="agent">${t.filterAgents}</button>
                                <button type="button" class="gacha-tb-pill ${colFilterType === 'engine' ? 'active' : ''}" data-cfilter="engine">${t.filterEngines}</button>
                                <button type="button" class="gacha-tb-pill ${colFilterType === 'disc' ? 'active' : ''}" data-cfilter="disc">${t.filterDiscs}</button>
                            </div>

                            <div class="gacha-seg-group">
                                <button type="button" class="gacha-tb-pill ${colFilterRank === 'all' ? 'active' : ''}" data-rfilter="all">${t.rankAll}</button>
                                <button type="button" class="gacha-tb-pill ${colFilterRank === 'S' ? 'active' : ''}" data-rfilter="S">S</button>
                                <button type="button" class="gacha-tb-pill ${colFilterRank === 'A' ? 'active' : ''}" data-rfilter="A">A</button>
                                <button type="button" class="gacha-tb-pill ${colFilterRank === 'B' ? 'active' : ''}" data-rfilter="B">B</button>
                            </div>

                            <div id="col-ctx-selects" style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;"></div>
                        </div>

                        <button type="button" class="gacha-tb-reset" id="col-reset-btn">↺ ${isEn ? 'Reset' : 'Réinit.'}</button>
                    </div>
                </div>

                <div id="gacha-col-grid-wrap"></div>
            </div>
        `;

        function renderContextualSelects() {
            const box = document.getElementById('col-ctx-selects');
            if (!box) return;

            if (colFilterType === 'agent') {
                const distinctElems = [...new Set(agentsCat.map(a => a.element).filter(Boolean))];
                const distinctRoles = [...new Set(agentsCat.map(a => a.role).filter(Boolean))];
                box.innerHTML = `
                    <span class="gacha-tb-sep" aria-hidden="true"></span>
                    <div class="gacha-select-wrap">
                        <select class="gacha-tb-select is-compact ${colFilterElem !== 'all' ? 'is-filtered' : ''}" id="col-elem-select" aria-label="Element">
                            <option value="all">${isEn ? 'All Elements' : 'Tous éléments'}</option>
                            ${distinctElems.map(el => `<option value="${el}" ${colFilterElem === el ? 'selected' : ''}>${acElems[el] || el}</option>`).join('')}
                        </select>
                        ${GACHA_CARET_SVG}
                    </div>
                    <div class="gacha-select-wrap">
                        <select class="gacha-tb-select is-compact ${colFilterRole !== 'all' ? 'is-filtered' : ''}" id="col-role-select" aria-label="Role">
                            <option value="all">${isEn ? 'All Roles' : 'Tous rôles'}</option>
                            ${distinctRoles.map(ro => `<option value="${ro}" ${colFilterRole === ro ? 'selected' : ''}>${tmRoles[ro] || ro}</option>`).join('')}
                        </select>
                        ${GACHA_CARET_SVG}
                    </div>`;

                document.getElementById('col-elem-select')?.addEventListener('change', (e) => {
                    colFilterElem = e.target.value;
                    renderCollectionGridOnly();
                });
                document.getElementById('col-role-select')?.addEventListener('change', (e) => {
                    colFilterRole = e.target.value;
                    renderCollectionGridOnly();
                });
            } else if (colFilterType === 'engine') {
                const distinctRoles = [...new Set(enginesCat.map(e => e.role).filter(Boolean))];
                box.innerHTML = `
                    <span class="gacha-tb-sep" aria-hidden="true"></span>
                    <div class="gacha-select-wrap">
                        <select class="gacha-tb-select is-compact ${colFilterRole !== 'all' ? 'is-filtered' : ''}" id="col-role-select" aria-label="Specialty">
                            <option value="all">${isEn ? 'All Specialties' : 'Toutes spécialités'}</option>
                            ${distinctRoles.map(ro => `<option value="${ro}" ${colFilterRole === ro ? 'selected' : ''}>${tmRoles[ro] || ro}</option>`).join('')}
                        </select>
                        ${GACHA_CARET_SVG}
                    </div>`;

                document.getElementById('col-role-select')?.addEventListener('change', (e) => {
                    colFilterRole = e.target.value;
                    renderCollectionGridOnly();
                });
            } else {
                box.innerHTML = '';
            }
        }

        function updateColToolbarMeta() {
            const favCntEl = document.getElementById('col-fav-count');
            if (favCntEl) favCntEl.textContent = String(countFavsInScope());

            const lockedCntEl = document.getElementById('col-locked-count');
            if (lockedCntEl) lockedCntEl.textContent = String(countLockedInScope());

            const lockedBtn = document.getElementById('col-locked-toggle');
            if (lockedBtn) {
                lockedBtn.classList.toggle('active', colShowLocked);
                lockedBtn.setAttribute('aria-pressed', colShowLocked ? 'true' : 'false');
            }
            document.getElementById('col-fav-btn')?.classList.toggle('active', colFavOnly);
            document.getElementById('col-clear-search')?.classList.toggle('visible', colSearchQuery.length > 0);
            document.getElementById('col-sort-select')?.classList.toggle('is-filtered', colSortMode !== 'default');
            document.getElementById('col-elem-select')?.classList.toggle('is-filtered', colFilterElem !== 'all');
            document.getElementById('col-role-select')?.classList.toggle('is-filtered', colFilterRole !== 'all');

            mount.querySelectorAll('[data-col-stat]').forEach(box => {
                box.classList.toggle('is-active-filter', box.getAttribute('data-col-stat') === colFilterType);
            });
            mount.querySelectorAll('[data-cfilter]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-cfilter') === colFilterType);
            });
            mount.querySelectorAll('[data-rfilter]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-rfilter') === colFilterRank);
            });

            const activeFoldCount =
                (colFilterType !== 'all' ? 1 : 0)
                + (colFilterRank !== 'all' ? 1 : 0)
                + (colFilterElem !== 'all' ? 1 : 0)
                + (colFilterRole !== 'all' ? 1 : 0)
                + (colFavOnly ? 1 : 0)
                + (colShowLocked ? 1 : 0)
                + (colSortMode !== 'default' ? 1 : 0);
            const hasFilter = activeFoldCount > 0 || !!colSearchQuery.trim();
            document.getElementById('col-reset-btn')?.classList.toggle('visible', hasFilter);

            const mobToggle = document.getElementById('col-mob-filter-toggle');
            const mobBadge = document.getElementById('col-mob-fcount');
            if (mobToggle) mobToggle.classList.toggle('has-active', activeFoldCount > 0);
            if (mobBadge) {
                mobBadge.textContent = String(activeFoldCount);
                mobBadge.style.display = activeFoldCount > 0 ? 'inline-flex' : 'none';
            }
        }
        function resetAllCollectionFilters() {
            colFilterType = 'all';
            colFilterRank = 'all';
            colFilterElem = 'all';
            colFilterRole = 'all';
            colFavOnly = false;
            colSortMode = 'default';
            colSearchQuery = '';
            colShowLocked = false;
            const inp = document.getElementById('col-search-input');
            if (inp) inp.value = '';
            const sortSel = document.getElementById('col-sort-select');
            if (sortSel) sortSel.value = 'default';
            renderContextualSelects();
            renderCollectionGridOnly();
        }

        function setCollectionType(nextType) {
            if (colFilterType === nextType) return;
            colFilterType = nextType;
            if (nextType !== 'agent') colFilterElem = 'all';
            if (nextType !== 'agent' && nextType !== 'engine') colFilterRole = 'all';
            renderContextualSelects();
            renderCollectionGridOnly();
        }

        function renderCollectionGridOnly() {
            const wrap = document.getElementById('gacha-col-grid-wrap');
            if (!wrap) return;

            const scopeItems = getScopeCatalog();
            let filtered = scopeItems.map(item => {
                const owned = inv[item.id];
                return { ...item, count: owned ? owned.count : 0, unlocked: !!(owned && owned.count > 0) };
            });

            if (colFavOnly) filtered = filtered.filter(i => isGachaFav(i.id));
            if (colFilterRank !== 'all') filtered = filtered.filter(i => i.rank === colFilterRank);
            if (colFilterType === 'agent' && colFilterElem !== 'all') filtered = filtered.filter(i => i.element === colFilterElem);
            if ((colFilterType === 'agent' || colFilterType === 'engine') && colFilterRole !== 'all') filtered = filtered.filter(i => i.role === colFilterRole);
            if (!colShowLocked && !colFavOnly) filtered = filtered.filter(i => i.unlocked);
            if (colSearchQuery.trim()) {
                const q = normSearch(colSearchQuery.trim());
                filtered = filtered.filter(i => (searchIndexById.get(i.id) || '').includes(q));
            }

            filtered.sort((a, b) => {
                const aFav = isGachaFav(a.id) ? 1 : 0;
                const bFav = isGachaFav(b.id) ? 1 : 0;

                if (colSortMode === 'unowned') {
                    if (a.unlocked !== b.unlocked) return a.unlocked ? 1 : -1;
                    if (aFav !== bFav) return bFav - aFav;
                    const rw = (rankWeight[a.rank] ?? 9) - (rankWeight[b.rank] ?? 9);
                    if (rw !== 0) return rw;
                    return (recentById.get(b.id) || 0) - (recentById.get(a.id) || 0);
                }

                if (colSortMode === 'recent') {
                    if (aFav !== bFav) return bFav - aFav;
                    const tw = (typeWeight[a.type] ?? 9) - (typeWeight[b.type] ?? 9);
                    if (tw !== 0) return tw;
                    return (recentById.get(b.id) || 0) - (recentById.get(a.id) || 0);
                }

                if (colSortMode === 'owned') {
                    if (aFav !== bFav) return bFav - aFav;
                    if (b.count !== a.count) return b.count - a.count;
                    const rw = (rankWeight[a.rank] ?? 9) - (rankWeight[b.rank] ?? 9);
                    if (rw !== 0) return rw;
                    return itemName(a).localeCompare(itemName(b));
                }

                if (colSortMode === 'az') {
                    if (aFav !== bFav) return bFav - aFav;
                    return itemName(a).localeCompare(itemName(b));
                }

                if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
                if (aFav !== bFav) return bFav - aFav;
                const rw = (rankWeight[a.rank] ?? 9) - (rankWeight[b.rank] ?? 9);
                if (rw !== 0) return rw;
                const tw = (typeWeight[a.type] ?? 9) - (typeWeight[b.type] ?? 9);
                if (tw !== 0) return tw;
                if (b.count !== a.count) return b.count - a.count;
                return itemName(a).localeCompare(itemName(b));
            });

            updateColToolbarMeta();

            if (filtered.length === 0) {
                wrap.innerHTML = `
                    <div class="gacha-modal-empty">
                        <span class="gacha-modal-empty-ico">${GACHA_HEART_SVG}</span>
                        <span>${colFavOnly
                            ? (isEn ? 'No favorites pinned in this category — tap ♥ on any card.' : 'Aucun favori épinglé ici — cliquez sur le ♥ d\'une carte.')
                            : t.emptyFilter}</span>
                        <button type="button" class="gacha-tb-pill active" id="col-empty-reset">${isEn ? 'Reset filters' : 'Réinitialiser'}</button>
                    </div>`;
                document.getElementById('col-empty-reset')?.addEventListener('click', resetAllCollectionFilters);
                return;
            }

            wrap.innerHTML = `<div class="gacha-col-grid">${filtered.map((it, idx) => {
                const isFav = isGachaFav(it.id);
                let progBadge = '';
                let isMax = false;
                if (it.unlocked) {
                    if (it.type === 'agent') {
                        const mLvl = Math.min(6, it.count - 1);
                        isMax = mLvl >= 6;
                        progBadge = isMax ? `M6 MAX` : `M${mLvl}`;
                    } else {
                        progBadge = `×${it.count}`;
                    }
                } else {
                    progBadge = t.lockedLabel;
                }

                const rankBadgeHTML = it.type !== 'agent' ? `<span class="gacha-col-rank-tag">${it.rank}</span>` : '';

                const elemTxt = acElems[it.element] || it.element || '';
                const roleTxt = tmRoles[it.role] || it.role || typeLabel(it.type);
                const subText = it.type === 'agent'
                    ? `${elemTxt} • ${roleTxt}`
                    : (it.type === 'engine' && it.role ? roleTxt : typeLabel(it.type));

                return `
                <div class="gacha-col-card gacha-modal-card rank-${it.rank} ${it.unlocked ? '' : 'is-locked'} ${isFav ? 'is-fav' : ''}"
                     data-col-type="${it.type}" data-col-key="${it.rawKey}" style="--stagger:${Math.min(idx, 12)};">
                    <div class="gacha-col-visual">
                        ${rankBadgeHTML}
                        <span class="gacha-col-dupe-tag ${isMax ? 'maxed' : ''}">${progBadge}</span>
                        <img src="${it.img}" loading="lazy" decoding="async" alt="${itemName(it)}" class="${it.type === 'agent' ? 'is-agent' : 'is-equip'}">
                    </div>
                    <div class="gacha-col-info has-fav">
                        <div class="gacha-col-info-txt">
                            <span class="gacha-col-name">${itemName(it)}</span>
                            <span class="gacha-col-sub">${subText}</span>
                        </div>
                        ${favHeartBtnHTML(it.id, isFav)}
                    </div>
                </div>`;
            }).join('')}</div>`;

            }

        const colGridWrap = document.getElementById('gacha-col-grid-wrap');
        colGridWrap?.addEventListener('click', (ev) => {
            const favBtn = ev.target.closest('[data-fav-toggle]');
            if (favBtn) {
                ev.stopPropagation();
                ev.preventDefault();
                const id = favBtn.getAttribute('data-fav-toggle');
                const nowFav = toggleGachaFav(id);
                triggerFavHeartAnim(favBtn, nowFav);
                bumpFavCounter(document.getElementById('col-fav-count'), countFavsInScope());
                if (colFavOnly && !nowFav) {
                    const card = favBtn.closest('.gacha-col-card');
                    card?.classList.add('is-fav-leaving');
                    setTimeout(renderCollectionGridOnly, 180);
                }
                return;
            }
            const card = ev.target.closest('[data-col-type]');
            if (!card) return;
            const type = card.getAttribute('data-col-type');
            const key = card.getAttribute('data-col-key');
            const isUnlocked = !card.classList.contains('is-locked');
            if (type === 'agent' && isUnlocked && window.ZZZBuilds?.openAgentBuild) {
                window.ZZZBuilds.openAgentBuild(key);
                return;
            }
            openItemFromGacha(type, key);
        });

        mount.querySelectorAll('[data-col-stat]').forEach(box => {
            box.addEventListener('click', () => setCollectionType(box.getAttribute('data-col-stat')));
        });

        mount.querySelectorAll('[data-cfilter]').forEach(btn => {
            btn.addEventListener('click', () => setCollectionType(btn.getAttribute('data-cfilter')));
        });

        mount.querySelectorAll('[data-rfilter]').forEach(btn => {
            btn.addEventListener('click', () => {
                colFilterRank = btn.getAttribute('data-rfilter');
                renderCollectionGridOnly();
            });
        });

        document.getElementById('col-fav-btn')?.addEventListener('click', () => {
            colFavOnly = !colFavOnly;
            renderCollectionGridOnly();
        });

        document.getElementById('col-sort-select')?.addEventListener('change', (e) => {
            colSortMode = e.target.value;
            if (colSortMode === 'unowned' && !colShowLocked) {
                colShowLocked = true;
            }
            renderCollectionGridOnly();
        });

        document.getElementById('col-locked-toggle')?.addEventListener('click', () => {
            colShowLocked = !colShowLocked;
            renderCollectionGridOnly();
        });

        document.getElementById('col-reset-btn')?.addEventListener('click', resetAllCollectionFilters);

        let colSearchTimer = null;
        const searchInp = document.getElementById('col-search-input');
        searchInp?.addEventListener('input', (e) => {
            colSearchQuery = e.target.value;
            clearTimeout(colSearchTimer);
            colSearchTimer = setTimeout(renderCollectionGridOnly, 110);
        });

        document.getElementById('col-clear-search')?.addEventListener('click', () => {
            colSearchQuery = '';
            if (searchInp) { searchInp.value = ''; searchInp.focus(); }
            renderCollectionGridOnly();
        });

        document.getElementById('col-mob-filter-toggle')?.addEventListener('click', (e) => {
            colMobFiltersOpen = !colMobFiltersOpen;
            const tb = document.getElementById('col-toolbar');
            tb?.classList.toggle('is-mob-open', colMobFiltersOpen);
            e.currentTarget.classList.toggle('active', colMobFiltersOpen);
            e.currentTarget.setAttribute('aria-expanded', colMobFiltersOpen ? 'true' : 'false');
        });

        renderContextualSelects();
        renderCollectionGridOnly();
    }

    // ==========================================
    // 11. MODALE DE SAUVEGARDE / TRANSFERT
    // ==========================================
    function encodeBackupCode(stateObj) {
        try {
            const bytes = new TextEncoder().encode(JSON.stringify(stateObj));
            let bin = '';
            for (let i = 0; i < bytes.length; i += 0x8000) {
                bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            }
            return btoa(bin);
        } catch (e) {
            return '';
        }
    }

    function decodeBackupCode(str) {
        try {
            const bin = atob(str.trim());
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return JSON.parse(new TextDecoder().decode(bytes));
        } catch (e) {
            try {
                return JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
            } catch (e2) {
                return null;
            }
        }
    }

    function showBackupModal() {
        const b = L().backup;
        const code = encodeBackupCode(GState);

        animOverlayEl.classList.add('active');
        animOverlayEl.innerHTML = `
            <div class="gacha-dialog-box" style="max-width:600px;">
                <div class="gacha-dialog-head">
                    <div class="gacha-dialog-head-info">
                        <span class="gacha-patch-tag">${getLang() === 'en' ? 'CLOUD & LOCAL BACKUP' : 'SAUVEGARDE & TRANSFERT'}</span>
                        <h2 class="gacha-panel-title">${b.title}</h2>
                        <p class="gacha-panel-desc">${b.subtitle}</p>
                    </div>
                    ${dialogCloseBtnHTML('close-backup-modal', b.close)}
                </div>

                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button type="button" id="btn-copy-backup" class="gacha-shop-btn primary-yellow" style="flex:1;">${b.copyBtn}</button>
                    <button type="button" id="btn-dl-backup" class="gacha-shop-btn secondary-yellow" style="flex:1;">${b.downloadBtn}</button>
                </div>
                <div id="backup-status-msg" style="font-size:12px;font-weight:800;color:#d7f70c;min-height:18px;"></div>

                <div style="border-top:1px solid #262630;padding-top:12px;display:flex;flex-direction:column;gap:8px;">
                    <label style="font-size:11.5px;font-weight:800;color:#d4d4d8;text-transform:uppercase;">${b.importLabel}</label>
                    <textarea id="backup-import-input" rows="3" placeholder="${b.importPlaceholder}" style="width:100%;background:#09090d;border:1px solid #2e2e3a;border-radius:10px;padding:10px;color:#fff;font-family:monospace;font-size:11px;resize:none;"></textarea>
                    <input type="file" id="backup-file-input" accept=".json,application/json" style="display:none;">
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <button type="button" id="btn-restore-backup" class="gacha-shop-btn primary-purple" style="flex:1;">${b.importBtn}</button>
                        <button type="button" id="btn-upload-backup" class="gacha-shop-btn secondary-purple" style="flex:1;">${b.importFileBtn || 'Importer (.json)'}</button>
                    </div>
                </div>
            </div>
        `;

        const msgEl = document.getElementById('backup-status-msg');

        document.getElementById('btn-copy-backup').addEventListener('click', () => {
            const onDone = () => {
                msgEl.style.color = '#d7f70c';
                msgEl.textContent = b.copiedMsg;
            };
            const fallbackCopy = () => {
                const ta = document.createElement('textarea');
                ta.value = code;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); onDone(); } catch (e) {}
                document.body.removeChild(ta);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(code).then(onDone).catch(fallbackCopy);
            } else {
                fallbackCopy();
            }
        });

        document.getElementById('btn-dl-backup').addEventListener('click', () => {
            const blob = new Blob([JSON.stringify(GState, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ProxyQG_Gacha_Save_${getTodayStr()}.json`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });

        function applyBackupPayload(raw) {
            const clean = String(raw || '').trim();
            if (!clean) return;
            let parsed = decodeBackupCode(clean);
            if (!parsed) {
                try { parsed = JSON.parse(clean); } catch (e) {}
            }
            if (parsed && typeof parsed === 'object' && parsed.inventory && typeof parsed.inventory === 'object' && !Array.isArray(parsed.inventory)) {
                if (scoreState(parsed) < scoreState(GState)) {
                    const warnMsg = b.confirmOverwrite || 'Attention : cette sauvegarde contient moins de progression que votre compte actuel. Continuer ?';
                    if (!window.confirm(warnMsg)) return;
                }
                GState = normalizeState(parsed);
                saveState(GState);
                msgEl.style.color = '#d7f70c';
                msgEl.textContent = b.importSuccess;
                updateTopCurrencies();
                renderCurrentTab();
            } else {
                msgEl.style.color = '#ef4444';
                msgEl.textContent = b.importError;
            }
        }

        document.getElementById('btn-restore-backup').addEventListener('click', () => {
            applyBackupPayload(document.getElementById('backup-import-input').value);
        });

        const fileInp = document.getElementById('backup-file-input');
        document.getElementById('btn-upload-backup').addEventListener('click', () => fileInp?.click());
        fileInp?.addEventListener('change', (ev) => {
            const file = ev.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => applyBackupPayload(reader.result);
            reader.onerror = () => {
                msgEl.style.color = '#ef4444';
                msgEl.textContent = b.importError;
            };
            reader.readAsText(file);
            ev.target.value = '';
        });

        document.getElementById('close-backup-modal').addEventListener('click', () => {
            animOverlayEl.classList.remove('active');
        });
    }

    // Mini-Fiche Agent affichée directement dans le Gacha (sans jamais quitter le Gacha)
    const ELEM_ICON_MAP = {
        Physical: 'physique.webp',
        Fire: 'feu.webp',
        Ice: 'Ice.webp',
        Frost: 'Frost.webp',
        Electric: 'electrique.webp',
        Ether: 'Ether.webp',
        Wind: 'Vent.webp',
        Aurora: 'Lumiflux.webp',
        Lumiflux: 'Lumiflux.webp',
        HonedEdge: 'Honed_Edge.webp',
        Honed_Edge: 'Honed_Edge.webp',
        'Honed Edge': 'Honed_Edge.webp',
        Sepia: 'Auric_Ink.webp',
        Auric_Ink: 'Auric_Ink.webp',
        'Auric Ink': 'Auric_Ink.webp',
        'Genesis Flare': 'Genesis_Flare.webp',
        Genesis_Flare: 'Genesis_Flare.webp'
    };

    function showAgentMiniCard(rawKey) {
        if (!miniCardOverlayEl) return;
        const agent = POOL.allCatalog.find(i => i.type === 'agent' && i.rawKey === rawKey);
        if (!agent) return;

        const ac = L().agentCard || {};
        const tm = L().targetModal || {};
        const owned = GState.inventory[agent.id]?.count || 0;
        const statusStr = owned > 0
            ? `M${Math.min(6, owned - 1)} • ${(ac.copies || '{n} ex.').replace('{n}', owned)}`
            : (ac.unowned || 'Non obtenu');

        const roleLabel = (tm.roles && tm.roles[agent.role]) || agent.role || 'Attack';
        const elemLabel = (ac.elements && ac.elements[agent.element]) || agent.element || 'Physical';
        const factionLabel = (typeof window.translateFactionName === 'function' ? window.translateFactionName(agent.faction) : null)
            || (ac.factions && ac.factions[agent.faction])
            || agent.faction || 'New Eridu';
        const elemIcon = ELEM_ICON_MAP[agent.element] || 'physique.webp';
        const borderCol = agent.rank === 'S' ? '#facc15' : '#c084fc';

        miniCardOverlayEl.innerHTML = `
            <div class="gacha-minicard-box" style="border-color:${borderCol};">
                <div class="gacha-minicard-top">
                    <div class="gacha-minicard-avatar" style="border-color:${borderCol};">
                        <img src="${agent.img}" alt="${itemName(agent)}">
                    </div>
                    <div class="gacha-minicard-meta">
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span class="gacha-rank-emblem rank-${agent.rank}" style="--rk-size:28px;" aria-label="${(ac.rankLabel || 'RANG {r}').replace('{r}', agent.rank)}"><i aria-hidden="true"></i></span>
                            <h3 class="gacha-minicard-name">${itemName(agent)}</h3>
                        </div>
                        <span style="font-family:monospace;font-size:11px;font-weight:800;color:#d7f70c;">${statusStr}</span>
                    </div>
                </div>

                <div class="gacha-minicard-grid">
                    <div class="gacha-minicard-pill full">
                        <span class="gacha-minicard-lbl">${ac.faction || 'Faction'}</span>
                        <div class="gacha-minicard-val">
                            <img src="assets/Faction/${agent.faction}.webp" alt="" onerror="this.style.display='none'">
                            <span>${factionLabel}</span>
                        </div>
                    </div>
                    <div class="gacha-minicard-pill">
                        <span class="gacha-minicard-lbl">${ac.role || 'Rôle'}</span>
                        <div class="gacha-minicard-val">
                            <img src="assets/Rôles/${agent.role}.webp" alt="" onerror="this.style.display='none'">
                            <span>${roleLabel}</span>
                        </div>
                    </div>
                    <div class="gacha-minicard-pill">
                        <span class="gacha-minicard-lbl">${ac.element || 'Élément'}</span>
                        <div class="gacha-minicard-val">
                            <img src="assets/Icone/${elemIcon}" alt="" onerror="this.style.display='none'">
                            <span>${elemLabel}</span>
                        </div>
                    </div>
                </div>

                <div style="display:flex;gap:8px;width:100%;">
                    ${owned > 0 ? `<button type="button" class="gacha-res-btn primary" id="open-agent-build-btn" style="flex:1.3;">${ac.buildBtn || 'Build & Disques'}</button>` : ''}
                    <button type="button" class="gacha-res-btn ${owned > 0 ? '' : 'primary'}" id="close-agent-minicard" style="flex:1;">${ac.close || 'Fermer'}</button>
                </div>
            </div>
        `;

        miniCardOverlayEl.classList.add('active');

        const buildBtn = document.getElementById('open-agent-build-btn');
        if (buildBtn) {
            buildBtn.addEventListener('click', () => {
                miniCardOverlayEl.classList.remove('active');
                if (animOverlayEl) animOverlayEl.classList.remove('active');
                if (window.ZZZBuilds && typeof window.ZZZBuilds.openAgentBuild === 'function') {
                    window.ZZZBuilds.openAgentBuild(rawKey);
                }
            });
        }

        document.getElementById('close-agent-minicard').addEventListener('click', () => {
            miniCardOverlayEl.classList.remove('active');
        });
        miniCardOverlayEl.onclick = (ev) => {
            if (ev.target === miniCardOverlayEl) {
                miniCardOverlayEl.classList.remove('active');
            }
        };
    }

    function openItemFromGacha(type, key) {
        if (!key) return;
        if (type === 'agent') {
            showAgentMiniCard(key);
        } else if (type === 'engine') {
            trackEquipmentInspect(key);
            if (typeof window.showEngineTooltip === 'function') {
                window.showEngineTooltip(key);
            } else {
                const ghost = document.createElement('div');
                ghost.setAttribute('data-engine', key);
                ghost.style.display = 'none';
                document.body.appendChild(ghost);
                ghost.click();
                ghost.remove();
            }
        } else if (type === 'disc') {
            trackEquipmentInspect(key);
            if (typeof window.showDiscTooltip === 'function') {
                window.showDiscTooltip(key);
            } else {
                const ghost = document.createElement('div');
                ghost.setAttribute('data-disc', key);
                ghost.style.display = 'none';
                document.body.appendChild(ghost);
                ghost.click();
                ghost.remove();
            }
        }
    }

    // ==========================================
    // 12. ANIMATION TV ZZZ & SEARCH RESULTS
    // ==========================================
    let isPulling = false;

    async function triggerPull(count) {
        if (isPulling) return;
        isPulling = true;
        try {
            await ensurePoolLoaded();
            if (!poolReady || POOL.S_all.length === 0 || POOL.A_all.length === 0 || POOL.B_all.length === 0) {
                showGachaToast(
                    getLang() === 'en'
                        ? 'Catalog unavailable — check your connection and retry.'
                        : 'Catalogue indisponible — vérifiez votre connexion et réessayez.',
                    'danger'
                );
                return;
            }
            ensureTodayState();

            if (GState.tapes < count) {
                const missingTapes = count - GState.tapes;
                const neededPoly = missingTapes * 160;
                if (GState.polychromes >= neededPoly) {
                    GState.polychromes -= neededPoly;
                    GState.tapes += missingTapes;
                } else {
                    const lacking = neededPoly - GState.polychromes;
                    const msg = getLang() === 'en'
                        ? `Need ${lacking} more Polychromes — complete Quests!`
                        : `Il vous manque ${lacking} Polychromes — complétez vos quêtes !`;
                    activeTab = 'quests';
                    modalEl.querySelectorAll('[data-gtab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-gtab') === 'quests'));
                    renderCurrentTab(true);
                    showGachaToast(msg, 'warn');
                    return;
                }
            }

            GState.tapes -= count;
            const results = [];
            for (let i = 0; i < count; i++) {
                results.push(rollSingleItem());
            }

            // Garantie Multi ×10 : assure toujours au moins 1 Pack de ×5 Disques sur un tirage ×10
            if (count >= 10 && !results.some(r => r.type === 'disc')) {
                const discPool = POOL.A_all.filter(i => i.type === 'disc');
                const bIdx = results.findIndex(r => r.rank === 'B');
                if (discPool.length > 0 && bIdx !== -1) {
                    const oldB = results[bIdx];
                    if (GState.inventory[oldB.id]) {
                        GState.inventory[oldB.id].count -= 1;
                        if (GState.inventory[oldB.id].count <= 0) {
                            delete GState.inventory[oldB.id];
                        }
                        GState.totalGearObtained = Math.max(0, (GState.totalGearObtained || 0) - 1);
                    }
                    const chosenDisc = pickRandom(discPool);
                    GState.residual += 6;
                    GState.totalDupesRes = (GState.totalDupesRes || 0) + 6;
                    GState.totalAPulls = (GState.totalAPulls || 0) + 1;
                    results[bIdx] = registerItemToInventory(chosenDisc);
                }
            }

            saveState(GState);
            updateTopCurrencies();

            if (GState.quickPull) {
                clearTVAnimTimers();
                animOverlayEl.classList.remove('s-rank-flash');
                animOverlayEl.classList.add('active');
                renderSearchResultsScreen(results);
            } else {
                playZZZTVAnimation(results);
            }
        } finally {
            isPulling = false;
        }
    }

    function playZZZTVAnimation(results) {
        const t = L().results;
        const isEn = getLang() === 'en';
        clearTVAnimTimers();
        const mySession = tvAnimSession;
        skipRequested = false;
        animOverlayEl.classList.remove('s-rank-flash');
        animOverlayEl.classList.add('active');

        const tvCount = results.length;
        const makeTv = (idx, style = '') => `
            <div class="gacha-anim-tv" id="gtv-${idx}" ${style ? `style="${style}"` : ''}>
                <span class="gacha-tv-scan" aria-hidden="true"></span>
                <span class="gacha-tv-letter">${results[idx].rank}</span>
            </div>`;

        const rowsHTML = tvCount === 1
            ? `<div class="gacha-tv-row">${makeTv(0, 'width:170px;')}</div>`
            : `
                <div class="gacha-tv-row">${makeTv(0)}${makeTv(1)}</div>
                <div class="gacha-tv-row">${makeTv(2)}${makeTv(3)}${makeTv(4)}</div>
                <div class="gacha-tv-row">${makeTv(5)}${makeTv(6)}${makeTv(7)}${makeTv(8)}${makeTv(9)}</div>
            `;

        animOverlayEl.innerHTML = `
            <button type="button" class="gacha-skip-btn" id="gacha-skip-anim">${t.skip}</button>
            <div class="gacha-tv-stage" id="gacha-tv-stage">
                <div class="gacha-tv-broadcast-tag" id="gacha-tv-status">
                    <i aria-hidden="true"></i>
                    <span>${isEn ? 'RECEIVING SIGNAL...' : 'RÉCEPTION DU SIGNAL...'}</span>
                </div>
                <div class="gacha-tv-shockwave" id="gacha-tv-shock" aria-hidden="true"></div>
                <div class="gacha-tv-pyramid">${rowsHTML}</div>
                <p class="gacha-tv-hint">${t.skipAnywhere || ''}</p>
            </div>
        `;

        const showFinalScreen = () => {
            if (skipRequested || mySession !== tvAnimSession) return;
            skipRequested = true;
            clearTVAnimTimers();
            renderSearchResultsScreen(results);
        };

        document.getElementById('gacha-skip-anim').addEventListener('click', (ev) => {
            ev.stopPropagation();
            showFinalScreen();
        });

        animOverlayEl.onclick = () => {
            showFinalScreen();
        };

        const statusEl = document.getElementById('gacha-tv-status');
        const shockEl = document.getElementById('gacha-tv-shock');
        const stageEl = document.getElementById('gacha-tv-stage');
        let hitS = false;

        results.forEach((item, idx) => {
            tvAnimTimers.push(setTimeout(() => {
                if (skipRequested || mySession !== tvAnimSession) return;
                const tv = document.getElementById(`gtv-${idx}`);
                if (tv) {
                    tv.classList.add(`lit-${item.rank}`);
                    if (item.rank === 'S') {
                        hitS = true;
                        animOverlayEl.classList.remove('s-rank-flash');
                        shockEl?.classList.remove('is-fire');
                        stageEl?.classList.remove('is-s-hit');
                        void animOverlayEl.offsetWidth;
                        animOverlayEl.classList.add('s-rank-flash');
                        shockEl?.classList.add('is-fire');
                        stageEl?.classList.add('is-s-hit');
                        if (statusEl) {
                            statusEl.className = 'gacha-tv-broadcast-tag is-s';
                            statusEl.querySelector('span').textContent = isEn ? '★ S-RANK SIGNAL DETECTED ★' : '★ SIGNAL RANG S DÉTECTÉ ★';
                        }
                    } else if (item.rank === 'A' && !hitS && statusEl) {
                        statusEl.className = 'gacha-tv-broadcast-tag is-a';
                        statusEl.querySelector('span').textContent = isEn ? 'A-RANK SIGNAL LOCKED' : 'SIGNAL RANG A VERROUILLÉ';
                    }
                }
            }, 120 + idx * 125));
        });

        const totalDuration = 120 + results.length * 125 + (results.some(r => r.rank === 'S') ? 850 : 650);
        tvAnimTimers.push(setTimeout(() => {
            if (!skipRequested && mySession === tvAnimSession) showFinalScreen();
        }, totalDuration));
    }

    function renderSearchResultsScreen(results, fromShop = false) {
        animOverlayEl.onclick = null;
        const t = L().results;
        const rankWeight = { S: 0, A: 1, B: 2 };
        const sorted = [...results].sort((a, b) => (rankWeight[a.rank] ?? 9) - (rankWeight[b.rank] ?? 9));

        const cardsHTML = sorted.map((item, idx) => {
            const delay = idx * 45;
            const fitClass = item.type === 'agent' ? 'is-agent' : 'is-equip';
            const dupTag = fromShop
                ? (item.type === 'agent' ? `M${Math.min(6, Math.max(0, (item.count || 1) - 1))}` : `×${item.count || 1}`)
                : `${resIconHTML(12)}<span>+${item.rank === 'S' ? 40 : (item.rank === 'A' ? 8 : 2)}</span>`;
            const topBadge = item.type === 'disc'
                ? `<span class="gacha-res-top-badge is-pack">PACK ×${item.qtyAdded || 3}</span>`
                : (item.isNew
                    ? `<span class="gacha-res-top-badge is-new">${t.newBadge}</span>`
                    : `<span class="gacha-res-top-badge is-res">${dupTag}</span>`);

            return `
            <div class="gacha-result-card rank-${item.rank}" style="animation-delay:${delay}ms;"
                 data-res-type="${item.type}" data-res-key="${item.rawKey}" title="${itemName(item)} (${t.inspectHint})">
                ${topBadge}
                ${item.type !== 'agent' ? `<span class="gacha-res-rank-tag">${item.rank}</span>` : ''}
                <img src="${item.img}" alt="${itemName(item)}" class="gacha-res-img ${fitClass}">
                <div class="gacha-res-bottom">
                    <span class="gacha-res-name">${itemName(item)}</span>
                </div>
            </div>`;
        }).join('');

        const pullCount = results.length;
        const missingTapes = Math.max(0, pullCount - GState.tapes);
        const neededPoly = missingTapes * 160;
        const canAffordAgain = GState.polychromes >= neededPoly;
        const againLabel = missingTapes === 0
            ? (t.pullAgain || 'Relancer')
            : (results.length === 10 ? t.pullAgain10 : t.pullAgain1);
        let againCostHTML = '';
        if (missingTapes === 0) {
            againCostHTML = `<span class="gacha-again-cost"><img src="${ASSETS.tape}" alt="" ${iconFallback('tape')}>×${pullCount}</span>`;
        } else if (GState.tapes === 0) {
            againCostHTML = `<span class="gacha-again-cost ${!canAffordAgain ? 'is-low' : ''}"><img src="${ASSETS.polychrome}" alt="" ${iconFallback('poly')}>${neededPoly}</span>`;
        } else {
            againCostHTML = `<span class="gacha-again-cost ${!canAffordAgain ? 'is-low' : ''}"><img src="${ASSETS.tape}" alt="" ${iconFallback('tape')}>×${GState.tapes}+<img src="${ASSETS.polychrome}" alt="" ${iconFallback('poly')}>${neededPoly}</span>`;
        }

        animOverlayEl.innerHTML = `
            <div class="gacha-results-wrap">
                <h2 class="gacha-results-title">${t.title}</h2>
                <div class="gacha-results-scroll custom-scrollbar">
                    <div class="gacha-results-grid" style="${results.length === 1 ? 'max-width:220px;grid-template-columns:1fr;' : ''}">
                        ${cardsHTML}
                    </div>
                </div>
                <div class="gacha-results-bar">
                    <div class="gacha-results-curr-group">
                        <span class="gacha-res-curr is-res">
                            ${resIconHTML(16)} <strong>${GState.residual}</strong>
                        </span>
                        <span class="gacha-res-curr is-poly">
                            <img src="${ASSETS.polychrome}" alt="Polychromes" ${iconFallback('poly')}> <strong>${GState.polychromes}</strong>
                        </span>
                        <span class="gacha-res-curr is-tape">
                            <img src="${ASSETS.tape}" alt="Bandes" ${iconFallback('tape')}> <strong>${GState.tapes}</strong>
                        </span>
                    </div>
                    ${!fromShop ? `
                    <button type="button" id="gacha-again-btn" class="gacha-res-btn gacha-again-btn">
                        <span>${againLabel}</span>
                        ${againCostHTML}
                    </button>` : ''}
                    <button type="button" id="gacha-confirm-results" class="gacha-res-btn primary" style="${fromShop ? 'grid-column:span 2;' : ''}">
                        ${t.confirm}
                    </button>
                </div>
            </div>
        `;

        const closeResults = () => {
            animOverlayEl.onclick = null;
            animOverlayEl.classList.remove('active');
            renderCurrentTab(false);
        };

        document.getElementById('gacha-confirm-results').addEventListener('click', closeResults);

        document.getElementById('gacha-again-btn')?.addEventListener('click', () => {
            animOverlayEl.onclick = null;
            animOverlayEl.classList.remove('active');
            triggerPull(results.length);
        });

        const resultsShownAt = Date.now();
        animOverlayEl.onclick = (ev) => {
            if (!animOverlayEl.querySelector('.gacha-results-wrap')) {
                animOverlayEl.onclick = null;
                return;
            }
            if (Date.now() - resultsShownAt < 220) return;
            if (ev.target.closest('[data-res-type], .gacha-results-bar')) return;
            closeResults();
        };

        animOverlayEl.querySelectorAll('[data-res-type]').forEach(card => {
            card.addEventListener('click', () => {
                const type = card.getAttribute('data-res-type');
                const key = card.getAttribute('data-res-key');
                openItemFromGacha(type, key);
            });
        });
    }

    let gachaToastTimer = null;
    function showGachaToast(message, tone = 'lime') {
        if (!message) return;
        let box = document.getElementById('gacha-toast-box');
        if (!box) {
            box = document.createElement('div');
            box.id = 'gacha-toast-box';
            document.body.appendChild(box);
        }
        const safeMsg = String(message)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\s*✦/g, `&nbsp;${resIconHTML(14)}`);
        box.innerHTML = safeMsg;
        box.classList.remove('tone-warn', 'tone-danger');
        if (tone === 'warn') box.classList.add('tone-warn');
        else if (tone === 'danger') box.classList.add('tone-danger');

        box.classList.add('visible');
        clearTimeout(gachaToastTimer);
        gachaToastTimer = setTimeout(() => {
            box.classList.remove('visible');
        }, 2200);
    }

    // Pont sécurisé pour le module indépendant gacha-builds.js
    window.ZZZGachaBridge = {
        getState: () => GState,
        saveState: (st) => { GState = st; saveState(GState); updateTopCurrencies(); },
        getPool: () => POOL,
        getExtData: () => SHARED_EXT,
        ensureExtData: ensureExtDataLoaded,
        getLang: getLang,
        itemName: itemName,
        openItemModal: openItemFromGacha,
        showToast: showGachaToast,
        resIconHTML: resIconHTML,
        isFavorite: isGachaFav,
        toggleFavorite: toggleGachaFav,
        favBtnHTML: favHeartBtnHTML,
        triggerFavAnim: triggerFavHeartAnim,
        bumpFavCounter: bumpFavCounter,
        HEART_SVG: GACHA_HEART_SVG,
        SEARCH_SVG: GACHA_SEARCH_SVG,
        CARET_SVG: GACHA_CARET_SVG,
        refreshDots: () => updateQuestNotificationDot(GState),
        pushSubState: pushGachaSubState,
        popSubState: popGachaSubState,
        switchCustomTab: (tabName, renderFn) => {
            activeTab = tabName;
            if (!modalEl) return;
            modalEl.querySelectorAll('[data-gtab]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-gtab') === tabName);
            });
            updateTopCurrencies();
            const mount = document.getElementById('gacha-view-mount');
            if (mount && typeof renderFn === 'function') {
                mount.classList.remove('is-search-stage');
                mount.scrollTop = 0;
                renderFn(mount);
            }
        }
    };

    // Chargement isolé du système de Builds, Disques & Badges
    try {
        const V = window.__gachaVersions || {};
        if (!document.getElementById('zzz-gacha-builds-css')) {
            const link = document.createElement('link');
            link.id = 'zzz-gacha-builds-css';
            link.rel = 'stylesheet';
            link.href = `gacha/gacha-builds.css?v=${V.buildsCss || 39}`;
            document.head.appendChild(link);
        }
        buildsLoadPromise = import(`./gacha-builds.js?v=${V.buildsJs || 47}`).catch(err => console.warn('Module Builds optionnel non chargé:', err));
    } catch (e) {}

    await ensureDictLoaded();
    updateQuestNotificationDot(GState);
})();
