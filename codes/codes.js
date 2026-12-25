// ==========================================================================
// PROXYQG — TERMINAL CODES REDEEM ZZZ V2 (100 % STATIQUE • CHARGEMENT LAZY)
// ==========================================================================
(function () {
    const CLAIMED_KEY = 'zzz_proxyqg_claimed_codes_v1';
    const DATA_URL = './js/data/codes.json';
    const POLY_IMG = 'assets/Gacha/polychrome.webp';
    const FETCH_TTL_MS = 15 * 60 * 1000;
    const MAX_STORED_CLAIMED = 80;

    const I18N = {
        fr: {
            back: 'Retour QG',
            titleA: 'CODES',
            titleB: 'REDEEM',
            sub: 'TERMINAL INTER-NŒUD • AUTO-SYNC',
            portal: 'Portail HoYoverse',
            kickerAvail: 'POLYCHROMES À RÉCUPÉRER',
            kickerDone: 'SIGNAL COMPLET • TOUT RÉCLAMÉ',
            unitPoly: 'Polychromes',
            subAvailSing: '1 code actif à récupérer sur {total}',
            subAvailPlur: '{left} codes actifs à récupérer sur {total}',
            subDoneSing: 'Le code actif (1/1) a été réclamé',
            subDonePlur: 'Tous les codes actifs ({total}) ont été réclamés',
            progLabel: 'Progression',
            updatedPrefix: 'Synchro :',
            tabUnclaimed: 'À prendre',
            tabAll: 'Tous',
            tabClaimed: 'Réclamés',
            howToBtn: 'Comment activer ?',
            markAllBtn: 'Tout cocher',
            resetClaimedBtn: 'Réinitialiser',
            tagLive: 'LIVESTREAM',
            tagNew: 'NOUVEAU',
            tagPerm: 'PERMANENT',
            tagActive: 'ACTIF',
            tagClaimed: 'RÉCLAMÉ',
            copyPill: 'Copier',
            copied: 'Copié !',
            redeemBtn: 'Activer sur HoYoverse',
            redeemAgain: 'Ouvrir sur HoYoverse',
            checkLbl: 'Réclamé',
            checkTodoLbl: 'Fait',
            markAria: 'Marquer comme réclamé',
            unmarkAria: 'Marquer comme non réclamé',
            guideWebTitle: 'Activation en 1 clic (Site officiel)',
            guideWeb1: 'Clique sur « Activer » : la page officielle HoYoverse s’ouvre avec le code déjà saisi.',
            guideWeb2: 'Connecte ton compte HoYoverse et sélectionne ton serveur.',
            guideWeb3: 'Valide puis récupère tes Polychromes dans ta boîte aux lettres en jeu.',
            guidePortalCta: 'Ouvrir le portail HoYoverse',
            guideGameTitle: 'Activation directe en jeu',
            guideGame1: 'Ouvre le menu principal (Échap sur PC) puis clique sur « Plus ».',
            guideGame2: 'Sélectionne « Code d’échange » et colle le code copié.',
            guideGame3: 'Nécessite un niveau Inter-Nœud 5+ (après le prologue).',
            emptyDoneTitle: 'Tous les Polychromes sont pris !',
            emptyDoneDesc: 'Aucun nouveau code en attente. La pastille s’allumera automatiquement dès la prochaine sortie.',
            emptyClaimedTitle: 'Aucun code réclamé',
            emptyClaimedDesc: 'Clique sur « Activer » ou coche un code pour suivre ta progression sur cet appareil.',
            emptyNoneTitle: 'Aucun code actif détecté',
            emptyNoneDesc: 'Aucun code Polychrome actif n’est disponible pour le moment. Reviens lors du prochain patch ou livestream.',
            toastCopied: 'Code {code} copié !',
            toastRedeemed: '{code} ouvert sur HoYoverse et marqué réclamé',
            toastMarked: '{code} marqué réclamé',
            toastUnmarked: '{code} remis dans « À prendre »',
            toastAllMarked: 'Tous les codes actifs marqués réclamés',
            toastReset: 'Suivi des codes réinitialisé',
            undo: 'Annuler',
            expPrefix: 'Expire dans',
            footerAuto: 'Mise à jour auto toutes les 3 h • Suivi 100 % local',
            footerSrc: 'Sources :'
        },
        en: {
            back: 'Back to HQ',
            titleA: 'REDEEM',
            titleB: 'CODES',
            sub: 'INTER-KNOT TERMINAL • AUTO-SYNC',
            portal: 'HoYoverse Portal',
            kickerAvail: 'POLYCHROMES AVAILABLE',
            kickerDone: 'SIGNAL CLEARED • ALL CLAIMED',
            unitPoly: 'Polychromes',
            subAvailSing: '1 unclaimed active code out of {total}',
            subAvailPlur: '{left} unclaimed active codes out of {total}',
            subDoneSing: 'Active code (1/1) has been claimed',
            subDonePlur: 'All {total} active codes have been claimed',
            progLabel: 'Progress',
            updatedPrefix: 'Synced:',
            tabUnclaimed: 'Unclaimed',
            tabAll: 'All',
            tabClaimed: 'Claimed',
            howToBtn: 'How to redeem?',
            markAllBtn: 'Mark all',
            resetClaimedBtn: 'Reset',
            tagLive: 'LIVESTREAM',
            tagNew: 'NEW',
            tagPerm: 'PERMANENT',
            tagActive: 'ACTIVE',
            tagClaimed: 'CLAIMED',
            copyPill: 'Copy',
            copied: 'Copied!',
            redeemBtn: 'Redeem on HoYoverse',
            redeemAgain: 'Open on HoYoverse',
            checkLbl: 'Claimed',
            checkTodoLbl: 'Done',
            markAria: 'Mark as claimed',
            unmarkAria: 'Mark as unclaimed',
            guideWebTitle: '1-Click Web Redemption',
            guideWeb1: 'Click "Redeem" to open the official HoYoverse page with the code pre-filled.',
            guideWeb2: 'Sign in to your HoYoverse account and choose your server.',
            guideWeb3: 'Confirm and collect your Polychromes from your in-game mailbox.',
            guidePortalCta: 'Open HoYoverse Portal',
            guideGameTitle: 'In-Game Redemption',
            guideGame1: 'Open the main menu (Esc on PC) and select "More".',
            guideGame2: 'Choose "Redemption Code" and paste the copied code.',
            guideGame3: 'Requires Inter-Knot Lv. 5+ (after completing the prologue).',
            emptyDoneTitle: 'All Polychromes claimed!',
            emptyDoneDesc: 'No unclaimed codes left. The badge will light up automatically as soon as a new code drops.',
            emptyClaimedTitle: 'No claimed codes yet',
            emptyClaimedDesc: 'Click "Redeem" or check off a code to track your rewards locally on this device.',
            emptyNoneTitle: 'No active codes right now',
            emptyNoneDesc: 'There are currently no active Polychrome codes. Check back during the next patch or livestream.',
            toastCopied: 'Code {code} copied!',
            toastRedeemed: '{code} opened on HoYoverse & marked claimed',
            toastMarked: '{code} marked as claimed',
            toastUnmarked: '{code} moved back to Unclaimed',
            toastAllMarked: 'All active codes marked as claimed',
            toastReset: 'Claimed tracker reset',
            undo: 'Undo',
            expPrefix: 'Ends in',
            footerAuto: 'Auto-synced every 3h • 100% local tracker',
            footerSrc: 'Sources:'
        }
    };

    const ICONS = {
        back: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
        ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>',
        copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        help: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.5 2.5 0 0 1 5 .7c0 1.4-2.5 1.8-2.5 3.3"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>',
        clock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
        bolt: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
        reset: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
        doneAll: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>'
    };

    let modalEl = null;
    let toastEl = null;
    let toastTimer = null;
    let countdownTimer = null;
    let shellBuiltLang = null;

    let codesPayload = { updatedAt: '', codes: [] };
    let claimedSet = new Set();
    let filterMode = 'unclaimed'; // 'unclaimed' | 'all' | 'claimed'
    let guideOpen = false;
    let openedAt = 0;
    let ignoreNextPop = false;
    let lastShownPoly = null;

    function getLang() {
        const sw = document.getElementById('langSwitcher');
        const attr = sw && sw.getAttribute('data-active');
        if (attr) return attr;
        try { return localStorage.getItem('zzz_lang') || 'fr'; } catch (e) { return 'fr'; }
    }

    function T() {
        return I18N[getLang()] || I18N.fr;
    }

    function escapeHTML(str) {
        return String(str ?? '').replace(/[&<>'"]/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[c]));
    }

    function loadClaimed() {
        try {
            const raw = localStorage.getItem(CLAIMED_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            if (Array.isArray(arr)) {
                claimedSet = new Set(arr.map(c => String(c).trim().toUpperCase()).filter(Boolean));
                return;
            }
        } catch (e) {}
        claimedSet = new Set();
    }

    function pruneClaimed() {
        if (claimedSet.size <= MAX_STORED_CLAIMED) return;
        const activeUpper = new Set(getActiveCodes().map(c => String(c.code).toUpperCase()));
        const keptActive = [];
        const older = [];
        claimedSet.forEach(code => {
            if (activeUpper.has(code)) keptActive.push(code);
            else older.push(code);
        });
        const roomForOld = Math.max(0, MAX_STORED_CLAIMED - keptActive.length);
        claimedSet = new Set([...older.slice(-roomForOld), ...keptActive]);
    }

    function saveClaimed() {
        pruneClaimed();
        try {
            localStorage.setItem(CLAIMED_KEY, JSON.stringify([...claimedSet]));
        } catch (e) {}
        syncHeaderBadges();
    }

    function getActiveCodes() {
        const now = Date.now();
        return (codesPayload.codes || []).filter(item => {
            if (!item || !item.code) return false;
            const poly = Number(item.polychromes) || 0;
            if (poly <= 0) return false;
            if (item.expiresAt) {
                const expMs = Date.parse(item.expiresAt);
                if (!Number.isNaN(expMs) && expMs <= now) return false;
            }
            return true;
        });
    }

    function syncHeaderBadges() {
        const active = getActiveCodes();
        const unclaimed = active.filter(c => !claimedSet.has(String(c.code).toUpperCase())).length;
        if (typeof window.__setCodesBadgeCount === 'function') {
            window.__setCodesBadgeCount(unclaimed);
        }
    }

    async function fetchCodes(force = false) {
        const fetchedAt = Number(window.__zzzCodesFetchedAt) || 0;
        const isFresh = fetchedAt > 0 && (Date.now() - fetchedAt) < FETCH_TTL_MS;
        if (!force && isFresh && Array.isArray(window.__zzzCodesData?.codes)) {
            codesPayload = window.__zzzCodesData;
            return;
        }
        try {
            const res = await fetch(DATA_URL, { cache: 'no-cache' });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();
            if (data && Array.isArray(data.codes)) {
                codesPayload = data;
                window.__zzzCodesData = data;
                window.__zzzCodesFetchedAt = Date.now();
            }
        } catch (e) {
            if (Array.isArray(window.__zzzCodesData?.codes)) {
                codesPayload = window.__zzzCodesData;
            }
        }
    }

    function portalUrl() {
        return `https://zenless.hoyoverse.com/redemption?lang=${getLang() === 'en' ? 'en-us' : 'fr-fr'}`;
    }

    function redeemUrl(code) {
        return `https://zenless.hoyoverse.com/redemption?code=${encodeURIComponent(code)}&lang=${getLang() === 'en' ? 'en-us' : 'fr-fr'}`;
    }

    function isRecentCode(addedAt) {
        if (!addedAt) return false;
        const ms = Date.parse(addedAt);
        if (Number.isNaN(ms)) return false;
        return (Date.now() - ms) <= 10 * 86400000;
    }

    function formatRemaining(expiresAt) {
        if (!expiresAt) return '';
        const diff = Date.parse(expiresAt) - Date.now();
        if (Number.isNaN(diff) || diff <= 0) return '';
        const isEn = getLang() === 'en';
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        if (d > 0) return `${d}${isEn ? 'd' : 'j'} ${String(h).padStart(2, '0')}h`;
        return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
    }

    function formatSyncDate(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        const locale = getLang() === 'en' ? 'en-US' : 'fr-FR';
        return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
    }

    function copyText(text, onOk) {
        const fallback = () => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); onOk?.(); } catch (e) {}
            document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => onOk?.()).catch(fallback);
        } else {
            fallback();
        }
    }

    function showToast(message, undoFn = null) {
        if (!toastEl || !message) return;
        const t = T();
        toastEl.innerHTML = `<span>${escapeHTML(message)}</span>${undoFn ? `<button type="button" class="zc-toast-undo" id="zc-toast-undo">${escapeHTML(t.undo)}</button>` : ''}`;
        if (undoFn) {
            toastEl.querySelector('#zc-toast-undo')?.addEventListener('click', () => {
                undoFn();
                toastEl.classList.remove('is-visible');
            }, { once: true });
        }
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), undoFn ? 4200 : 2200);
    }

    function triggerHeroScan() {
        const hero = document.getElementById('zc-hero-card');
        if (!hero) return;
        hero.classList.remove('is-scanning');
        void hero.offsetWidth;
        hero.classList.add('is-scanning');
    }

    function animateCounter(el, fromVal, toVal) {
        if (!el) return;
        if (fromVal === null || fromVal === toVal || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = String(toVal);
            return;
        }
        const dur = 340;
        const t0 = performance.now();
        el.classList.add('is-bump');
        const step = (now) => {
            const p = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(fromVal + (toVal - fromVal) * eased));
            if (p < 1) requestAnimationFrame(step);
            else el.classList.remove('is-bump');
        };
        requestAnimationFrame(step);
    }

    function createDOM() {
        if (modalEl) return;

        modalEl = document.createElement('div');
        modalEl.id = 'zzz-codes-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.inert = true;
        modalEl.innerHTML = `
            <div class="zc-bg-grid" aria-hidden="true"></div>
            <header class="zc-topbar" id="zc-topbar">
                <div class="zc-topbar-inner">
                    <div class="zc-top-left">
                        <button type="button" class="zc-back-btn" id="zc-close-btn">
                            ${ICONS.back}
                            <span id="zc-lbl-back"></span>
                            <kbd class="zc-kbd" aria-hidden="true">ESC</kbd>
                        </button>
                        <span class="zc-top-sep" aria-hidden="true"></span>
                        <div class="zc-brand">
                            <span class="zc-brand-badge" aria-hidden="true"><img src="${POLY_IMG}" alt="" width="22" height="22"></span>
                            <div class="zc-brand-copy">
                                <h2 class="zc-brand-title" id="zc-brand-title"></h2>
                                <span class="zc-brand-sub"><i class="zc-live-dot" aria-hidden="true"></i><span id="zc-brand-sub"></span></span>
                            </div>
                        </div>
                    </div>
                    <div class="zc-top-right">
                        <a href="https://zenless.hoyoverse.com/redemption" target="_blank" rel="noopener noreferrer" class="zc-portal-btn" id="zc-portal-link">
                            <span id="zc-lbl-portal"></span>
                            ${ICONS.ext}
                        </a>
                    </div>
                </div>
            </header>

            <div class="zc-scroll custom-scrollbar" id="zc-scroll">
                <div class="zc-container" id="zc-stage"></div>
            </div>

            <div class="zc-toast" id="zc-toast" role="status" aria-live="polite"></div>
        `;
        document.body.appendChild(modalEl);
        toastEl = modalEl.querySelector('#zc-toast');

        const scrollEl = modalEl.querySelector('#zc-scroll');
        const topbarEl = modalEl.querySelector('#zc-topbar');
        let lastScr = false;
        scrollEl?.addEventListener('scroll', () => {
            const isScr = scrollEl.scrollTop > 8;
            if (isScr !== lastScr) {
                lastScr = isScr;
                topbarEl?.classList.toggle('is-scrolled', isScr);
            }
        }, { passive: true });

        bindEvents();
    }

    function syncTopbar() {
        const t = T();
        const back = document.getElementById('zc-lbl-back');
        if (back) back.textContent = t.back;
        const title = document.getElementById('zc-brand-title');
        if (title) title.innerHTML = `${escapeHTML(t.titleA)} <em>${escapeHTML(t.titleB)}</em>`;
        const sub = document.getElementById('zc-brand-sub');
        if (sub) sub.textContent = t.sub;
        const portal = document.getElementById('zc-lbl-portal');
        if (portal) portal.textContent = t.portal;
        const portalLink = document.getElementById('zc-portal-link');
        if (portalLink) {
            portalLink.href = portalUrl();
            portalLink.setAttribute('title', t.portal);
        }
    }

    // Construit la coque persistante 1 seule fois (préserve les animations GPU du hero & de la barre)
    function ensureStageShell(force = false) {
        const stage = document.getElementById('zc-stage');
        if (!stage) return;
        const lang = getLang();
        if (!force && shellBuiltLang === lang && document.getElementById('zc-cards-slot')) return;
        shellBuiltLang = lang;
        const t = T();

        stage.innerHTML = `
            <section class="zc-hero" id="zc-hero-card">
                <div class="zc-hero-scan" aria-hidden="true"></div>
                <div class="zc-hero-grid">
                    <div class="zc-hero-left">
                        <div class="zc-poly-orb" aria-hidden="true">
                            <img src="${POLY_IMG}" alt="" width="44" height="44">
                        </div>
                        <div class="zc-hero-metrics">
                            <span class="zc-hero-kicker">
                                <span class="zc-kicker-slash" aria-hidden="true"><i></i><i></i></span>
                                <span id="zc-hero-kicker-txt"></span>
                            </span>
                            <div class="zc-hero-counter-row">
                                <span class="zc-hero-num" id="zc-hero-num">0</span>
                                <span class="zc-hero-unit">${escapeHTML(t.unitPoly)}</span>
                            </div>
                            <span class="zc-hero-sub" id="zc-hero-sub"></span>
                        </div>
                    </div>

                    <div class="zc-hero-right">
                        <div class="zc-prog-head">
                            <span id="zc-prog-lbl"></span>
                            <span class="zc-prog-pct" id="zc-prog-pct">0%</span>
                        </div>
                        <div class="zc-prog-track" id="zc-prog-track" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
                            <div class="zc-prog-fill" id="zc-prog-fill" style="width:0%;"></div>
                        </div>
                        <span class="zc-sync-pill" id="zc-sync-pill"></span>
                    </div>
                </div>
            </section>

            <div class="zc-controls">
                <div class="zc-tabs-seg" role="tablist">
                    <button type="button" role="tab" class="zc-seg-btn" data-zc-filter="unclaimed" aria-selected="false">
                        <span>${escapeHTML(t.tabUnclaimed)}</span>
                        <span class="zc-seg-cnt" id="zc-cnt-unclaimed">0</span>
                    </button>
                    <button type="button" role="tab" class="zc-seg-btn" data-zc-filter="all" aria-selected="false">
                        <span>${escapeHTML(t.tabAll)}</span>
                        <span class="zc-seg-cnt" id="zc-cnt-all">0</span>
                    </button>
                    <button type="button" role="tab" class="zc-seg-btn" data-zc-filter="claimed" aria-selected="false">
                        <span>${escapeHTML(t.tabClaimed)}</span>
                        <span class="zc-seg-cnt" id="zc-cnt-claimed">0</span>
                    </button>
                </div>

                <div class="zc-ctrl-actions">
                    <button type="button" class="zc-ghost-btn ${guideOpen ? 'is-open' : ''}" id="zc-toggle-guide" aria-expanded="${guideOpen ? 'true' : 'false'}">
                        ${ICONS.help}<span>${escapeHTML(t.howToBtn)}</span>
                    </button>
                    <button type="button" class="zc-ghost-btn is-hidden" id="zc-mark-all">
                        ${ICONS.doneAll}<span>${escapeHTML(t.markAllBtn)}</span>
                    </button>
                    <button type="button" class="zc-ghost-btn is-hidden" id="zc-reset-claimed">
                        ${ICONS.reset}<span>${escapeHTML(t.resetClaimedBtn)}</span>
                    </button>
                </div>
            </div>

            <div class="zc-guide-drawer ${guideOpen ? 'is-open' : ''}" id="zc-guide-drawer">
                <div class="zc-guide-drawer-inner">
                    <div class="zc-guide-box">
                        <div class="zc-guide-col">
                            <h4>${ICONS.ext}<span>${escapeHTML(t.guideWebTitle)}</span></h4>
                            <ol>
                                <li>${escapeHTML(t.guideWeb1)}</li>
                                <li>${escapeHTML(t.guideWeb2)}</li>
                                <li>${escapeHTML(t.guideWeb3)}</li>
                            </ol>
                            <a href="${portalUrl()}" target="_blank" rel="noopener noreferrer" class="zc-guide-portal-link">
                                <span>${escapeHTML(t.guidePortalCta)}</span>${ICONS.ext}
                            </a>
                        </div>
                        <div class="zc-guide-col">
                            <h4>${ICONS.bolt}<span>${escapeHTML(t.guideGameTitle)}</span></h4>
                            <ol>
                                <li>${escapeHTML(t.guideGame1)}</li>
                                <li>${escapeHTML(t.guideGame2)}</li>
                                <li>${escapeHTML(t.guideGame3)}</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            <div id="zc-cards-slot"></div>

            <footer class="zc-footer">
                <span>${escapeHTML(t.footerAuto)}</span>
                <span>${escapeHTML(t.footerSrc)} <a href="https://zenlesscodes.com/" target="_blank" rel="noopener noreferrer">zenlesscodes.com</a> &amp; <a href="https://github.com/seriaati/hoyo-codes" target="_blank" rel="noopener noreferrer">HoYo Codes</a></span>
            </footer>
        `;
    }

    function buildCardHTML(item, idx) {
        const t = T();
        const codeUpper = String(item.code).toUpperCase();
        const isClaimed = claimedSet.has(codeUpper);
        const isLive = item.type === 'livestream';
        const isPerm = item.type === 'permanent';
        const isNew = !isLive && !isPerm && isRecentCode(item.addedAt);
        const remStr = formatRemaining(item.expiresAt);

        const cardCls = [
            'zc-card',
            isClaimed ? 'is-claimed' : (isLive ? 'is-livestream' : (isPerm ? 'is-permanent' : (isNew ? 'is-new' : '')))
        ].filter(Boolean).join(' ');

        let statusTag = '';
        if (isClaimed) {
            statusTag = `<span class="zc-tag t-claimed">${ICONS.check}<span>${escapeHTML(t.tagClaimed)}</span></span>`;
        } else if (isLive) {
            statusTag = `<span class="zc-tag t-live">${ICONS.bolt}<span>${escapeHTML(t.tagLive)}</span></span>`;
        } else if (isPerm) {
            statusTag = `<span class="zc-tag t-perm"><span>${escapeHTML(t.tagPerm)}</span></span>`;
        } else if (isNew) {
            statusTag = `<span class="zc-tag t-new"><span>${escapeHTML(t.tagNew)}</span></span>`;
        } else {
            statusTag = `<span class="zc-tag t-active"><span>${escapeHTML(t.tagActive)}</span></span>`;
        }

        const expChip = (!isClaimed && remStr)
            ? `<span class="zc-exp-chip" data-zc-exp="${escapeHTML(item.expiresAt)}">${ICONS.clock}<span>${escapeHTML(t.expPrefix)} ${escapeHTML(remStr)}</span></span>`
            : '';

        return `
        <article class="${cardCls}" style="--zc-i:${Math.min(idx, 12)};" data-zc-card="${escapeHTML(codeUpper)}">
            <div class="zc-card-top">
                <div class="zc-badges">
                    ${statusTag}
                    ${expChip}
                </div>
                <div class="zc-poly-pill" title="${escapeHTML(item.polychromes)} ${escapeHTML(t.unitPoly)}">
                    <img src="${POLY_IMG}" alt="" width="22" height="22" decoding="async">
                    <span class="zc-poly-val"><small>×</small>${Number(item.polychromes)}</span>
                </div>
            </div>

            <button type="button" class="zc-code-cartridge" data-zc-copy="${escapeHTML(codeUpper)}" aria-label="${escapeHTML(t.copyPill)} ${escapeHTML(codeUpper)}">
                <span class="zc-code-sweep" aria-hidden="true"></span>
                <span class="zc-code-text">${escapeHTML(codeUpper)}</span>
                <span class="zc-copy-pill">${ICONS.copy}<span>${escapeHTML(t.copyPill)}</span></span>
            </button>

            <div class="zc-card-actions">
                <a href="${redeemUrl(codeUpper)}" target="_blank" rel="noopener noreferrer" class="zc-btn-redeem" data-zc-redeem="${escapeHTML(codeUpper)}">
                    <span>${escapeHTML(isClaimed ? t.redeemAgain : t.redeemBtn)}</span>
                    ${ICONS.ext}
                </a>
                <button type="button" class="zc-btn-check ${isClaimed ? 'is-checked' : ''}" data-zc-toggle="${escapeHTML(codeUpper)}" aria-pressed="${isClaimed ? 'true' : 'false'}" aria-label="${escapeHTML(isClaimed ? t.unmarkAria : t.markAria)}" title="${escapeHTML(isClaimed ? t.unmarkAria : t.markAria)}">
                    ${ICONS.check}
                    <span>${escapeHTML(isClaimed ? t.checkLbl : t.checkTodoLbl)}</span>
                </button>
            </div>
        </article>`;
    }

    function updateStageInPlace(animateCards = false) {
        ensureStageShell(false);
        const t = T();
        const active = getActiveCodes();

        const unclaimedList = active.filter(c => !claimedSet.has(String(c.code).toUpperCase()));
        const claimedList = active.filter(c => claimedSet.has(String(c.code).toUpperCase()));
        const totalPoly = active.reduce((s, c) => s + (Number(c.polychromes) || 0), 0);
        const remainingPoly = unclaimedList.reduce((s, c) => s + (Number(c.polychromes) || 0), 0);
        const claimedCount = claimedList.length;
        const totalCount = active.length;
        const pct = totalCount > 0 ? Math.round((claimedCount / totalCount) * 100) : 0;
        const allDone = totalCount > 0 && unclaimedList.length === 0;

        if (filterMode === 'unclaimed' && allDone && lastShownPoly === null) {
            filterMode = 'all';
        }

        // 1. Mise à jour du Hero en place (la jauge anime fluidement son width, l'orbe ne saute jamais)
        const hero = document.getElementById('zc-hero-card');
        if (hero) hero.classList.toggle('is-all-claimed', allDone);

        const kickerEl = document.getElementById('zc-hero-kicker-txt');
        if (kickerEl) kickerEl.textContent = allDone ? t.kickerDone : t.kickerAvail;

        const heroSub = allDone
            ? (totalCount === 1 ? t.subDoneSing : t.subDonePlur.replace('{total}', totalCount))
            : (unclaimedList.length === 1
                ? t.subAvailSing.replace('{total}', totalCount)
                : t.subAvailPlur.replace('{left}', unclaimedList.length).replace('{total}', totalCount));
        const subEl = document.getElementById('zc-hero-sub');
        if (subEl) subEl.textContent = heroSub;

        const heroTargetVal = allDone ? totalPoly : remainingPoly;
        animateCounter(document.getElementById('zc-hero-num'), lastShownPoly, heroTargetVal);
        lastShownPoly = heroTargetVal;

        const progLbl = document.getElementById('zc-prog-lbl');
        if (progLbl) progLbl.textContent = `${t.progLabel} (${claimedCount}/${totalCount})`;
        const progPct = document.getElementById('zc-prog-pct');
        if (progPct) progPct.textContent = `${pct}%`;
        const progTrack = document.getElementById('zc-prog-track');
        if (progTrack) progTrack.setAttribute('aria-valuenow', String(pct));
        const progFill = document.getElementById('zc-prog-fill');
        if (progFill) progFill.style.width = `${pct}%`;

        const syncPill = document.getElementById('zc-sync-pill');
        if (syncPill) syncPill.innerHTML = `${ICONS.clock} ${escapeHTML(t.updatedPrefix)} ${escapeHTML(formatSyncDate(codesPayload.updatedAt))}`;

        // 2. Compteurs d'onglets & boutons d'action
        const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
        setTxt('zc-cnt-unclaimed', unclaimedList.length);
        setTxt('zc-cnt-all', totalCount);
        setTxt('zc-cnt-claimed', claimedCount);

        modalEl?.querySelectorAll('[data-zc-filter]').forEach(btn => {
            const isAct = btn.getAttribute('data-zc-filter') === filterMode;
            btn.classList.toggle('is-active', isAct);
            btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });

        const markAllBtn = document.getElementById('zc-mark-all');
        const resetBtn = document.getElementById('zc-reset-claimed');
        if (markAllBtn) markAllBtn.classList.toggle('is-hidden', unclaimedList.length === 0);
        if (resetBtn) resetBtn.classList.toggle('is-hidden', unclaimedList.length > 0 || claimedCount === 0);

        // 3. Grille des cartes uniquement
        const cardsSlot = document.getElementById('zc-cards-slot');
        if (!cardsSlot) return;

        let visibleList = [];
        if (filterMode === 'unclaimed') {
            visibleList = unclaimedList;
        } else if (filterMode === 'claimed') {
            visibleList = claimedList;
        } else {
            visibleList = [...unclaimedList, ...claimedList];
        }

        if (totalCount === 0) {
            cardsSlot.innerHTML = `
                <div class="zc-empty">
                    <div class="zc-empty-ico">${ICONS.clock}</div>
                    <h3>${escapeHTML(t.emptyNoneTitle)}</h3>
                    <p>${escapeHTML(t.emptyNoneDesc)}</p>
                </div>`;
        } else if (visibleList.length === 0) {
            const isUnclaimedTab = filterMode === 'unclaimed';
            cardsSlot.innerHTML = `
                <div class="zc-empty">
                    <div class="zc-empty-ico">${ICONS.check}</div>
                    <h3>${escapeHTML(isUnclaimedTab ? t.emptyDoneTitle : t.emptyClaimedTitle)}</h3>
                    <p>${escapeHTML(isUnclaimedTab ? t.emptyDoneDesc : t.emptyClaimedDesc)}</p>
                </div>`;
        } else {
            cardsSlot.innerHTML = `<div class="zc-grid ${animateCards ? '' : 'no-anim'}" id="zc-cards-grid">${visibleList.map((it, idx) => buildCardHTML(it, idx)).join('')}</div>`;
        }
    }

    function flashCopyFeedback(code) {
        const card = modalEl?.querySelector(`[data-zc-card="${CSS.escape(code)}"]`);
        const t = T();
        if (card) {
            const cart = card.querySelector('.zc-code-cartridge');
            const pill = cart?.querySelector('.zc-copy-pill');
            card.classList.add('is-flash-copy');
            cart?.classList.add('is-copied');
            if (pill) pill.innerHTML = `${ICONS.check}<span>${escapeHTML(t.copied)}</span>`;
            setTimeout(() => {
                if (!card.isConnected) return;
                card.classList.remove('is-flash-copy');
                cart?.classList.remove('is-copied');
                if (pill) pill.innerHTML = `${ICONS.copy}<span>${escapeHTML(t.copyPill)}</span>`;
            }, 1450);
        }
        showToast(t.toastCopied.replace('{code}', code));
    }

    function commitCardStateChange(code, cardEl, willLeaveCurrentTab, onAfter) {
        const shouldAnimateLeave = Boolean(
            willLeaveCurrentTab
            && cardEl
            && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
        if (shouldAnimateLeave) {
            cardEl.classList.add('is-leaving');
            setTimeout(() => {
                if (modalEl?.classList.contains('visible')) {
                    updateStageInPlace(false);
                    onAfter?.();
                }
            }, 165);
        } else {
            updateStageInPlace(false);
            onAfter?.();
        }
    }

    function bindEvents() {
        let spotTicking = false;
        modalEl.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch' || spotTicking) return;
            const card = e.target.closest('.zc-card');
            if (!card) return;
            spotTicking = true;
            requestAnimationFrame(() => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
                spotTicking = false;
            });
        }, { passive: true });

        modalEl.addEventListener('click', (e) => {
            const t = T();
            if (e.target.closest('#zc-close-btn')) {
                closeCodesModal(false);
                return;
            }

            const filterBtn = e.target.closest('[data-zc-filter]');
            if (filterBtn) {
                const next = filterBtn.getAttribute('data-zc-filter');
                if (next && next !== filterMode) {
                    filterMode = next;
                    updateStageInPlace(true);
                }
                return;
            }

            if (e.target.closest('#zc-toggle-guide')) {
                guideOpen = !guideOpen;
                const dr = document.getElementById('zc-guide-drawer');
                const btn = document.getElementById('zc-toggle-guide');
                dr?.classList.toggle('is-open', guideOpen);
                btn?.classList.toggle('is-open', guideOpen);
                btn?.setAttribute('aria-expanded', guideOpen ? 'true' : 'false');
                return;
            }

            if (e.target.closest('#zc-mark-all')) {
                const prev = new Set(claimedSet);
                getActiveCodes().forEach(c => claimedSet.add(String(c.code).toUpperCase()));
                saveClaimed();
                updateStageInPlace(false);
                triggerHeroScan();
                showToast(t.toastAllMarked, () => {
                    claimedSet = prev;
                    saveClaimed();
                    updateStageInPlace(false);
                });
                return;
            }

            if (e.target.closest('#zc-reset-claimed')) {
                const prev = new Set(claimedSet);
                claimedSet.clear();
                saveClaimed();
                filterMode = 'unclaimed';
                updateStageInPlace(true);
                showToast(t.toastReset, () => {
                    claimedSet = prev;
                    saveClaimed();
                    updateStageInPlace(false);
                });
                return;
            }

            const copyTarget = e.target.closest('[data-zc-copy]');
            if (copyTarget) {
                const code = copyTarget.getAttribute('data-zc-copy');
                if (code) copyText(code, () => flashCopyFeedback(code));
                return;
            }

            const redeemBtn = e.target.closest('[data-zc-redeem]');
            if (redeemBtn) {
                const code = redeemBtn.getAttribute('data-zc-redeem');
                if (code && !claimedSet.has(code)) {
                    const cardEl = redeemBtn.closest('.zc-card');
                    claimedSet.add(code);
                    saveClaimed();
                    setTimeout(() => {
                        if (!modalEl?.classList.contains('visible')) return;
                        commitCardStateChange(code, cardEl, filterMode === 'unclaimed', () => {
                            triggerHeroScan();
                            showToast(t.toastRedeemed.replace('{code}', code), () => {
                                claimedSet.delete(code);
                                saveClaimed();
                                updateStageInPlace(false);
                            });
                        });
                    }, 90);
                }
                return;
            }

            const toggleBtn = e.target.closest('[data-zc-toggle]');
            if (toggleBtn) {
                const code = toggleBtn.getAttribute('data-zc-toggle');
                if (!code) return;
                const cardEl = toggleBtn.closest('.zc-card');
                const wasClaimed = claimedSet.has(code);
                if (wasClaimed) claimedSet.delete(code);
                else claimedSet.add(code);
                saveClaimed();
                const leavesTab = (!wasClaimed && filterMode === 'unclaimed') || (wasClaimed && filterMode === 'claimed');
                commitCardStateChange(code, cardEl, leavesTab, () => {
                    if (!wasClaimed) triggerHeroScan();
                    showToast((wasClaimed ? t.toastUnmarked : t.toastMarked).replace('{code}', code));
                });
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            if (e.key === 'Escape') {
                e.stopImmediatePropagation();
                closeCodesModal(false);
                return;
            }
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (e.key === '/' || e.key === 'f' || e.key === 'F' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.stopImmediatePropagation();
            }
        }, true);

        document.addEventListener('click', (e) => {
            if (e.target.closest('#langSwitcher') && modalEl?.classList.contains('visible')) {
                setTimeout(() => {
                    syncTopbar();
                    ensureStageShell(true);
                    updateStageInPlace(false);
                }, 40);
            }
        }, true);

        // Synchro multi-onglets en direct si la modale est ouverte
        window.addEventListener('storage', (e) => {
            if (e.key !== CLAIMED_KEY) return;
            loadClaimed();
            syncHeaderBadges();
            if (modalEl?.classList.contains('visible')) {
                updateStageInPlace(false);
            }
        });

        window.addEventListener('popstate', (ev) => {
            if (ignoreNextPop) {
                ignoreNextPop = false;
                return;
            }
            if (Date.now() - openedAt < 400) return;
            if (ev.state?.codesModalOpen) return;
            if (modalEl?.classList.contains('visible')) {
                closeCodesModal(true);
            }
        });
    }

    async function openCodesModal(isAutoOpen = false) {
        createDOM();
        loadClaimed();
        await fetchCodes(false);
        syncHeaderBadges();

        const active = getActiveCodes();
        const hasUnclaimed = active.some(c => !claimedSet.has(String(c.code).toUpperCase()));
        filterMode = hasUnclaimed ? 'unclaimed' : 'all';
        lastShownPoly = null;
        openedAt = Date.now();

        syncTopbar();
        ensureStageShell(false);
        updateStageInPlace(true);

        const sc = document.getElementById('zc-scroll');
        if (sc) sc.scrollTop = 0;
        document.getElementById('zc-topbar')?.classList.remove('is-scrolled');

        document.body.classList.add('modal-open');
        modalEl.inert = false;
        modalEl.setAttribute('aria-hidden', 'false');

        if (!isAutoOpen && !window.history.state?.codesModalOpen) {
            try { window.history.pushState({ codesModalOpen: true }, '', window.location.href); } catch (e) {}
        }

        requestAnimationFrame(() => modalEl.classList.add('visible'));

        clearInterval(countdownTimer);
        countdownTimer = setInterval(() => {
            if (!modalEl?.classList.contains('visible')) return;
            const t = T();
            let needsFullRerender = false;
            modalEl.querySelectorAll('[data-zc-exp]').forEach(el => {
                const iso = el.getAttribute('data-zc-exp');
                const rem = formatRemaining(iso);
                if (!rem) needsFullRerender = true;
                else {
                    const span = el.querySelector('span');
                    if (span) span.textContent = `${t.expPrefix} ${rem}`;
                }
            });
            if (needsFullRerender) {
                syncHeaderBadges();
                updateStageInPlace(false);
            }
        }, 30000);
    }

    function closeCodesModal(fromPopstate = false) {
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        clearInterval(countdownTimer);
        countdownTimer = null;
        if (document.activeElement && modalEl.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        modalEl.classList.remove('visible');
        modalEl.inert = true;
        modalEl.setAttribute('aria-hidden', 'true');

        const aModal = document.getElementById('agentDetailModal');
        const fModal = document.getElementById('factionModal');
        if ((!aModal || aModal.classList.contains('hidden')) && (!fModal || fModal.classList.contains('hidden'))) {
            document.body.classList.remove('modal-open');
            if (typeof window.syncPatchTimer === 'function') window.syncPatchTimer();
        }

        if (/[?&]codes(?:=|&|$)/.test(window.location.search)) {
            try { window.history.replaceState({}, '', window.location.pathname || '/'); } catch (e) {}
        } else if (!fromPopstate && window.history.state?.codesModalOpen) {
            try {
                ignoreNextPop = true;
                window.history.back();
            } catch (e) {}
        }
    }

    window.__realOpenCodesModal = openCodesModal;
    window.closeCodesModal = () => closeCodesModal(false);
})();
