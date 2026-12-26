// ==========================================================================
// PROXYQG — TERMINAL CODES REDEEM ZZZ (V7 • COCKPIT HUD • 100 % GPU)
// ==========================================================================
(function () {
    const CLAIMED_KEY = 'zzz_proxyqg_claimed_codes_v1';
    const CACHE_KEY = 'zzz_proxyqg_codes_cache_v1';
    const DATA_URL = './js/data/codes.json';
    const POLY_IMG = 'assets/Gacha/polychrome.webp';
    const FETCH_TTL_MS = 15 * 60 * 1000;
    const MANUAL_SYNC_COOLDOWN_MS = 10 * 1000;
    const MAX_STORED_CLAIMED = 80;

    const I18N = {
        fr: {
            back: 'Retour QG',
            titleA: 'CODES',
            titleB: 'REDEEM',
            subDesk: 'AUTO-SYNC • 3H',
            subAvailMob: '{left} À PRENDRE • {poly} POLY',
            subDoneMob: 'TOUT RÉCLAMÉ • {total}/{total}',
            subEmptyMob: '0 CODE ACTIF',
            subOfflineMob: 'HORS LIGNE',
            guideShort: 'Guide',
            portal: 'Portail HoYoverse',
            stateAvail: 'DISPONIBLES',
            stateDone: 'RÉCOLTÉS',
            unitPoly: 'Polychromes',
            subAllFreshSing: '1 code actif disponible',
            subAllFreshPlur: '{total} codes actifs disponibles',
            subRemainSing: '1 code restant sur {total}',
            subRemainPlur: '{left} codes restants sur {total}',
            subDoneSing: 'Le code actif (1/1) a été validé',
            subDonePlur: 'Les {total} codes actifs ont été validés',
            collectedBadge: '{done} récoltés / {total} total',
            liveBanner: 'LIVESTREAM ACTIF • {code} (×{poly})',
            chainTag: 'À activer',
            chainGo: 'Activer',
            chainSkipAria: 'Marquer ce code comme déjà utilisé',
            chainNextUp: 'Ensuite :',
            clearedTitle: '{total}/{total} • {poly} Polychromes sécurisés',
            clearedPortal: 'Portail',
            progLabel: 'Progression',
            syncPrefix: 'Synchro :',
            syncToday: 'auj.',
            syncAgoMin: 'il y a {n} min',
            syncAgoHour: 'il y a {n} h',
            syncNow: 'à l’instant',
            syncTitle: 'Cliquer pour vérifier les nouveaux codes',
            syncUpdatedToast: 'Liste des codes actualisée',
            syncUpToDateToast: 'Codes déjà à jour',
            offlineBadge: '• Hors ligne',
            discordBtn: 'Discord',
            discordTitle: 'Copier tous les codes actifs pour Discord',
            discordCopied: 'Liste des codes copiée pour Discord !',
            discordHead: '**Codes Zenless Zone Zero actifs** ({total} Polychromes)',
            tabUnclaimed: 'À prendre',
            tabAll: 'Tous',
            tabClaimed: 'Réclamés',
            howToAria: 'Comment activer un code ?',
            markAllBtn: 'Tout cocher',
            resetClaimedBtn: 'Réinitialiser',
            confirmResetBtn: 'Confirmer ?',
            tagLive: 'LIVESTREAM',
            tagNew: 'NOUVEAU',
            tagPerm: 'PERMANENT',
            tagActive: 'ACTIF',
            tagClaimed: 'VALIDÉ',
            permMeta: '1× / compte',
            permTitle: 'Utilisable 1 fois par compte, sans date d’expiration',
            copyPill: 'Copier',
            copied: 'Copié !',
            redeemLong: 'Activer sur HoYoverse',
            redeemShort: 'Activer',
            redeemAgainLong: 'Ouvrir sur HoYoverse',
            redeemAgainShort: 'Ouvrir',
            checkLbl: 'Validé',
            checkTodoLbl: 'Valider',
            markAria: 'Marquer comme déjà réclamé',
            unmarkAria: 'Marquer comme non réclamé',
            claimedDivider: 'Déjà réclamés ({n})',
            guideWebTitle: 'Activation en 1 clic (Site officiel)',
            guideWeb1: 'Clique sur « Activer » : la page officielle HoYoverse s’ouvre avec le code pré-rempli (et copié en secours).',
            guideWeb2: 'Connecte ton compte HoYoverse et sélectionne ton serveur.',
            guideWeb3: 'Valide puis récupère tes Polychromes dans ta boîte aux lettres en jeu.',
            guidePortalCta: 'Ouvrir le portail HoYoverse',
            guideGameTitle: 'Activation directe en jeu',
            guideGame1: 'Ouvre le menu principal (Échap sur PC) puis clique sur « Plus ».',
            guideGame2: 'Sélectionne « Code d’échange » et colle le code copié.',
            guideGame3: 'Nécessite un niveau Inter-Nœud 5+ (après le prologue).',
            emptyDoneTitle: 'Tous les Polychromes sont récupérés !',
            emptyDoneDesc: 'Aucun code en attente. La pastille du QG s’allumera automatiquement dès la prochaine sortie.',
            emptyClaimedTitle: 'Aucun code réclamé',
            emptyClaimedDesc: 'Clique sur « Activer » ou coche un code pour suivre ta progression sur cet appareil.',
            emptyNoneTitle: 'Aucun code actif détecté',
            emptyNoneDesc: 'Aucun code Polychrome actif n’est disponible pour le moment. Reviens lors du prochain patch ou livestream.',
            offlineTitle: 'Connexion impossible',
            offlineDesc: 'Impossible de charger la liste des codes. Vérifie ta connexion puis réessaie.',
            retryBtn: 'Réessayer',
            toastCopied: 'Code {code} copié !',
            toastRedeemed: '{code} ouvert sur HoYoverse (et copié) • marqué pris',
            toastMarked: '{code} marqué pris',
            toastUnmarked: '{code} remis dans « À prendre »',
            toastAllMarked: 'Tous les codes actifs marqués pris',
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
            subDesk: 'AUTO-SYNC • 3H',
            subAvailMob: '{left} LEFT • {poly} POLY',
            subDoneMob: 'ALL CLAIMED • {total}/{total}',
            subEmptyMob: '0 ACTIVE CODES',
            subOfflineMob: 'OFFLINE',
            guideShort: 'Guide',
            portal: 'HoYoverse Portal',
            stateAvail: 'AVAILABLE',
            stateDone: 'COLLECTED',
            unitPoly: 'Polychromes',
            subAllFreshSing: '1 active code available',
            subAllFreshPlur: '{total} active codes available',
            subRemainSing: '1 code remaining out of {total}',
            subRemainPlur: '{left} codes remaining out of {total}',
            subDoneSing: 'Active code (1/1) has been claimed',
            subDonePlur: 'All {total} active codes have been claimed',
            collectedBadge: '{done} collected / {total} total',
            liveBanner: 'LIVESTREAM LIVE • {code} (×{poly})',
            chainTag: 'Next up',
            chainGo: 'Redeem',
            chainSkipAria: 'Mark this code as already claimed',
            chainNextUp: 'Then:',
            clearedTitle: '{total}/{total} • {poly} Polychromes secured',
            clearedPortal: 'Portal',
            progLabel: 'Progress',
            syncPrefix: 'Synced:',
            syncToday: 'today',
            syncAgoMin: '{n}m ago',
            syncAgoHour: '{n}h ago',
            syncNow: 'just now',
            syncTitle: 'Click to check for new codes',
            syncUpdatedToast: 'Codes list refreshed',
            syncUpToDateToast: 'Codes already up to date',
            offlineBadge: '• Offline',
            discordBtn: 'Discord',
            discordTitle: 'Copy all active codes for Discord',
            discordCopied: 'Active codes copied for Discord!',
            discordHead: '**Active Zenless Zone Zero Codes** ({total} Polychromes)',
            tabUnclaimed: 'Unclaimed',
            tabAll: 'All',
            tabClaimed: 'Claimed',
            howToAria: 'How to redeem codes?',
            markAllBtn: 'Mark all',
            resetClaimedBtn: 'Reset',
            confirmResetBtn: 'Confirm?',
            tagLive: 'LIVESTREAM',
            tagNew: 'NEW',
            tagPerm: 'PERMANENT',
            tagActive: 'ACTIVE',
            tagClaimed: 'CLAIMED',
            permMeta: '1× / account',
            permTitle: 'Redeemable once per account, never expires',
            copyPill: 'Copy',
            copied: 'Copied!',
            redeemLong: 'Redeem on HoYoverse',
            redeemShort: 'Redeem',
            redeemAgainLong: 'Open on HoYoverse',
            redeemAgainShort: 'Open',
            checkLbl: 'Claimed',
            checkTodoLbl: 'Claim',
            markAria: 'Mark as already claimed',
            unmarkAria: 'Mark as unclaimed',
            claimedDivider: 'Already claimed ({n})',
            guideWebTitle: '1-Click Web Redemption',
            guideWeb1: 'Click "Redeem" to open the official HoYoverse page with the code pre-filled (and copied as backup).',
            guideWeb2: 'Sign in to your HoYoverse account and choose your server.',
            guideWeb3: 'Confirm and collect your Polychromes from your in-game mailbox.',
            guidePortalCta: 'Open HoYoverse Portal',
            guideGameTitle: 'In-Game Redemption',
            guideGame1: 'Open the main menu (Esc on PC) and select "More".',
            guideGame2: 'Choose "Redemption Code" and paste the copied code.',
            guideGame3: 'Requires Inter-Knot Lv. 5+ (after completing the prologue).',
            emptyDoneTitle: 'All Polychromes collected!',
            emptyDoneDesc: 'No unclaimed codes left. The HQ badge will light up automatically as soon as a new code drops.',
            emptyClaimedTitle: 'No claimed codes yet',
            emptyClaimedDesc: 'Click "Redeem" or check off a code to track your rewards locally on this device.',
            emptyNoneTitle: 'No active codes right now',
            emptyNoneDesc: 'There are currently no active Polychrome codes. Check back during the next patch or livestream.',
            offlineTitle: 'Connection failed',
            offlineDesc: 'Could not load the active codes list. Check your connection and try again.',
            retryBtn: 'Retry',
            toastCopied: 'Code {code} copied!',
            toastRedeemed: '{code} opened on HoYoverse (& copied) • marked claimed',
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
        back: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
        ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>',
        copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        sealCheck: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        help: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.5 2.5 0 0 1 5 .7c0 1.4-2.5 1.8-2.5 3.3"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>',
        close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
        clock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
        sync: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
        bolt: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
        reset: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
        doneAll: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>',
        share: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7a2.5 2.5 0 0 0 0-1.4l7.05-4.11A3 3 0 1 0 15 5a2.9 2.9 0 0 0 .09.7L8.04 9.81a3 3 0 1 0 0 4.38l7.12 4.16a2.9 2.9 0 0 0-.08.65 3 3 0 1 0 2.92-2.92z"/></svg>'
    };

    let modalEl = null;
    let toastEl = null;
    let toastTimer = null;
    let toastStartAt = 0;
    let toastRemainingMs = 0;
    let pendingToast = null;
    let countdownTimer = null;
    let tabResizeObs = null;
    let shellBuiltLang = null;
    let lastTopbarStats = null;

    let codesPayload = { updatedAt: '', codes: [] };
    let claimedSet = new Set();
    let filterMode = 'unclaimed';
    let guideOpen = false;
    let openedAt = 0;
    let ignoreNextPop = false;
    let lastShownPoly = null;
    let prevClaimedCount = null;
    let wasAllDone = null;
    let lastFocus = null;
    let isOffline = false;
    let lastManualSyncAt = 0;
    let resetConfirmTimer = null;
    const pendingCardTimers = new Map();

    const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const haptic = () => { try { navigator.vibrate?.(12); } catch (_) {} };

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
        const activeUpper = new Set(getActiveCodes().map(c => c.code));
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

    function parseExpiryMs(expiresAt) {
        if (!expiresAt) return NaN;
        const s = String(expiresAt).trim();
        return Date.parse(s.includes('T') ? s : `${s}T23:59:59Z`);
    }

    function getActiveCodes() {
        const now = Date.now();
        const seen = new Set();
        const out = [];
        const rawList = Array.isArray(codesPayload.codes) ? codesPayload.codes : [];
        for (let i = 0; i < rawList.length; i++) {
            const item = rawList[i];
            if (!item || !item.code) continue;
            const code = String(item.code).trim().toUpperCase();
            if (!code || seen.has(code)) continue;
            const poly = Number(item.polychromes) || 0;
            if (poly <= 0) continue;
            if (item.expiresAt) {
                const expMs = parseExpiryMs(item.expiresAt);
                if (!Number.isNaN(expMs) && expMs <= now) continue;
            }
            seen.add(code);
            out.push({
                code,
                polychromes: poly,
                type: String(item.type || 'patch').trim().toLowerCase(),
                addedAt: item.addedAt || null,
                expiresAt: item.expiresAt || null
            });
        }
        return out;
    }

    function payloadSignature(data) {
        const arr = Array.isArray(data?.codes) ? data.codes : [];
        return `${data?.updatedAt || ''}|${arr.map(c => `${String(c?.code || '').toUpperCase()}:${c?.polychromes || 0}:${c?.expiresAt || ''}`).join(',')}`;
    }

    function syncHeaderBadges() {
        const active = getActiveCodes();
        const unclaimed = active.filter(c => !claimedSet.has(c.code)).length;
        if (typeof window.__setCodesBadgeCount === 'function') {
            window.__setCodesBadgeCount(unclaimed);
        }
    }

    async function fetchCodes(force = false) {
        const fetchedAt = Number(window.__zzzCodesFetchedAt) || 0;
        const isFresh = fetchedAt > 0 && (Date.now() - fetchedAt) < FETCH_TTL_MS;
        if (!force && isFresh && Array.isArray(window.__zzzCodesData?.codes)) {
            codesPayload = window.__zzzCodesData;
            isOffline = false;
            return false;
        }
        const beforeSig = payloadSignature(codesPayload);
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        const abortId = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
        try {
            const res = await fetch(DATA_URL, { cache: 'no-cache', signal: ctrl?.signal });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();
            if (data && Array.isArray(data.codes)) {
                codesPayload = data;
                window.__zzzCodesData = data;
                window.__zzzCodesFetchedAt = Date.now();
                isOffline = false;
                try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (_) {}
                return payloadSignature(data) !== beforeSig;
            }
        } catch (e) {
            isOffline = true;
            if (!codesPayload.codes.length && Array.isArray(window.__zzzCodesData?.codes)) {
                codesPayload = window.__zzzCodesData;
            }
        } finally {
            if (abortId) clearTimeout(abortId);
        }
        return false;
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

    function getExpiryInfo(expiresAt) {
        if (!expiresAt) return null;
        const diff = parseExpiryMs(expiresAt) - Date.now();
        if (Number.isNaN(diff) || diff <= 0) return null;
        const isEn = getLang() === 'en';
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const text = d > 0
            ? `${d}${isEn ? 'd' : 'j'} ${String(h).padStart(2, '0')}h`
            : `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
        const urgency = diff < 6 * 3600000 ? 'critical' : (diff < 48 * 3600000 ? 'soon' : 'normal');
        return { text, urgency };
    }

    function formatShortDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        const locale = getLang() === 'en' ? 'en-US' : 'fr-FR';
        return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
    }

    function formatSyncLabel(iso) {
        const t = T();
        if (!iso) return { short: '—', full: '' };
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return { short: '—', full: '' };
        const locale = getLang() === 'en' ? 'en-US' : 'fr-FR';
        const full = d.toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
        const diffMs = Date.now() - d.getTime();
        if (diffMs >= 0 && diffMs < 120000) return { short: t.syncNow, full };
        if (diffMs >= 0 && diffMs < 3600000) return { short: t.syncAgoMin.replace('{n}', Math.floor(diffMs / 60000)), full };
        if (diffMs >= 0 && diffMs < 12 * 3600000) return { short: t.syncAgoHour.replace('{n}', Math.floor(diffMs / 3600000)), full };
        const now = new Date();
        if (d.toDateString() === now.toDateString()) {
            const hm = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
            return { short: `${t.syncToday} ${hm}`, full };
        }
        return { short: formatShortDate(iso), full };
    }

    function buildDiscordCodesList(active) {
        const t = T();
        const totalPoly = active.reduce((s, c) => s + c.polychromes, 0);
        const lines = [t.discordHead.replace('{total}', totalPoly)];
        active.forEach(c => {
            lines.push(`• \`${c.code}\` — **×${c.polychromes}** Polychromes • [${t.chainGo}](<${redeemUrl(c.code)}>)`);
        });
        lines.push(`ProxyQG — <https://proxyqg.github.io/?codes>`);
        return lines.join('\n');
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

    function startToastCountdown(ms) {
        clearTimeout(toastTimer);
        toastRemainingMs = ms;
        toastStartAt = Date.now();
        toastTimer = setTimeout(() => {
            toastEl?.classList.remove('is-visible', 'is-paused');
        }, ms);
    }

    function showToast(message, undoFn = null) {
        if (!toastEl || !message) return;
        if (document.hidden) {
            pendingToast = { message, undoFn };
            return;
        }
        pendingToast = null;
        const t = T();
        const dur = undoFn ? 5600 : 2200;
        toastEl.classList.remove('is-paused');
        toastEl.style.setProperty('--zc-toast-dur', `${dur}ms`);
        toastEl.innerHTML = `<span>${escapeHTML(message)}</span>${undoFn ? `<button type="button" class="zc-toast-undo" id="zc-toast-undo">${escapeHTML(t.undo)}</button>` : ''}<i class="zc-toast-bar" aria-hidden="true"></i>`;
        if (undoFn) {
            toastEl.querySelector('#zc-toast-undo')?.addEventListener('click', () => {
                undoFn();
                clearTimeout(toastTimer);
                toastEl.classList.remove('is-visible', 'is-paused');
            }, { once: true });
        }
        toastEl.classList.add('is-visible');
        startToastCountdown(dur);
    }

    function triggerVaultScan() {
        const vault = document.getElementById('zc-vault-card');
        if (!vault || prefersReducedMotion()) return;
        vault.classList.remove('is-scanning');
        void vault.offsetWidth;
        vault.classList.add('is-scanning');
    }

    function pulseHousing() {
        const h = document.getElementById('zc-hdd-housing');
        if (!h || prefersReducedMotion()) return;
        h.classList.remove('is-charged');
        void h.offsetWidth;
        h.classList.add('is-charged');
    }

    function celebrateLockIn(vault) {
        if (!vault || prefersReducedMotion() || typeof vault.animate !== 'function') return;
        const colors = ['#34d399', '#d7f70c'];
        for (let i = 0; i < 8; i++) {
            const ray = document.createElement('i');
            ray.className = 'zc-lock-ray';
            ray.style.background = colors[i % 2];
            vault.appendChild(ray);
            const deg = i * 45 + 15;
            const dist = 80 + (i % 2) * 30;
            const anim = ray.animate(
                [
                    { transform: `rotate(${deg}deg) translate3d(12px, 0, 0) scaleX(0.4)`, opacity: 0.95 },
                    { transform: `rotate(${deg}deg) translate3d(${dist}px, 0, 0) scaleX(1.25)`, opacity: 0 }
                ],
                { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
            );
            anim.onfinish = () => ray.remove();
            anim.oncancel = () => ray.remove();
        }
    }

    function animateCounter(el, fromVal, toVal, skipAnim = false) {
        if (!el) return;
        if (skipAnim || fromVal === null || fromVal === toVal || prefersReducedMotion()) {
            el.textContent = String(toVal);
            return;
        }
        const dur = 320;
        const t0 = performance.now();
        el.classList.add('is-bump');
        setTimeout(() => el.classList.remove('is-bump'), 130);
        const step = (now) => {
            const p = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(fromVal + (toVal - fromVal) * eased));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    function moveTabInk(instant = false) {
        const activeBtn = modalEl?.querySelector('[data-zc-filter].is-active');
        const ink = modalEl?.querySelector('.zc-tab-ink');
        if (!activeBtn || !ink) return;
        if (instant) ink.classList.add('no-trans');
        ink.style.width = `${activeBtn.offsetWidth}px`;
        ink.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
        if (instant) {
            void ink.offsetWidth;
            ink.classList.remove('no-trans');
        }
    }

    function syncProgressCells(total, claimed, prevClaimed) {
        const wrap = document.getElementById('zc-prog-cells');
        if (!wrap) return;
        const count = Math.max(1, total);
        if (wrap.children.length !== count) {
            wrap.innerHTML = Array.from({ length: count }, () => '<span class="zc-prog-cell"></span>').join('');
        }
        const cells = wrap.children;
        for (let i = 0; i < cells.length; i++) {
            const filled = total > 0 && i < claimed;
            const justFilled = filled && prevClaimed !== null && i >= prevClaimed;
            cells[i].classList.toggle('is-filled', filled);
            if (justFilled && !prefersReducedMotion()) {
                cells[i].classList.remove('is-just-filled');
                void cells[i].offsetWidth;
                cells[i].classList.add('is-just-filled');
            }
        }
    }

    function createDOM() {
        if (modalEl) return;

        modalEl = document.createElement('div');
        modalEl.id = 'zzz-codes-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-labelledby', 'zc-brand-title');
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.inert = true;
        modalEl.innerHTML = `
            <div class="zc-bg-carbon" aria-hidden="true"></div>
            <header class="zc-topbar" id="zc-topbar">
                <div class="zc-topbar-inner">
                    <div class="zc-top-left">
                        <button type="button" class="zc-back-btn" id="zc-close-btn">
                            ${ICONS.back}
                            <span class="zc-back-lbl" id="zc-lbl-back"></span>
                            <kbd class="zc-kbd" aria-hidden="true">ESC</kbd>
                        </button>
                        <span class="zc-top-sep" aria-hidden="true"></span>
                        <div class="zc-brand">
                            <span class="zc-brand-badge" aria-hidden="true">
                                <span class="zc-brand-badge-in"><img src="${POLY_IMG}" alt="" width="22" height="22"></span>
                            </span>
                            <div class="zc-brand-copy">
                                <h2 class="zc-brand-title" id="zc-brand-title"></h2>
                                <span class="zc-brand-sub"><i class="zc-live-dot" aria-hidden="true"></i><span id="zc-brand-sub"></span></span>
                            </div>
                        </div>
                    </div>

                    <div class="zc-tabs-wrap">
                        <div class="zc-tabs-seg" id="zc-tabs-seg" role="tablist">
                            <i class="zc-tab-ink" aria-hidden="true"></i>
                            <button type="button" role="tab" class="zc-seg-btn" data-zc-filter="unclaimed" aria-selected="false">
                                <span id="zc-tab-lbl-unclaimed"></span>
                                <span class="zc-seg-cnt" id="zc-cnt-unclaimed">0</span>
                            </button>
                            <button type="button" role="tab" class="zc-seg-btn" data-zc-filter="all" aria-selected="false">
                                <span id="zc-tab-lbl-all"></span>
                                <span class="zc-seg-cnt" id="zc-cnt-all">0</span>
                            </button>
                            <button type="button" role="tab" class="zc-seg-btn" data-zc-filter="claimed" aria-selected="false">
                                <span id="zc-tab-lbl-claimed"></span>
                                <span class="zc-seg-cnt" id="zc-cnt-claimed">0</span>
                            </button>
                        </div>
                    </div>

                    <div class="zc-top-right">
                        <div class="zc-top-dock">
                            <button type="button" class="zc-top-guide-btn" id="zc-toggle-guide" aria-expanded="false">
                                <span class="zc-guide-ico-wrap" id="zc-guide-ico">${ICONS.help}</span>
                                <span class="zc-top-guide-lbl" id="zc-lbl-guide"></span>
                            </button>
                            <span class="zc-dock-sep" aria-hidden="true"></span>
                            <a href="https://zenless.hoyoverse.com/redemption" target="_blank" rel="noopener noreferrer" class="zc-portal-btn" id="zc-portal-link">
                                <span id="zc-lbl-portal"></span>
                                ${ICONS.ext}
                            </a>
                        </div>
                    </div>
                </div>
                <div class="zc-top-prog" aria-hidden="true">
                    <span class="zc-top-prog-fill" id="zc-top-prog-fill"></span>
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
            const isScr = scrollEl.scrollTop > 12;
            if (isScr !== lastScr) {
                lastScr = isScr;
                topbarEl?.classList.toggle('is-scrolled', isScr);
            }
        }, { passive: true });

        // ResizeObserver sur la topbar -> recalage instantané du curseur ET du sous-titre mobile/PC
        const segEl = modalEl.querySelector('#zc-tabs-seg');
        if (segEl && typeof ResizeObserver === 'function') {
            tabResizeObs = new ResizeObserver(() => {
                if (!modalEl?.classList.contains('visible')) return;
                moveTabInk(true);
                syncTopbar();
            });
            tabResizeObs.observe(segEl);
        }

        bindEvents();
    }

    function syncTopbar(stats = null) {
        if (stats) lastTopbarStats = stats;
        const st = stats || lastTopbarStats;
        const t = T();
        const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

        const backBtn = document.getElementById('zc-close-btn');
        if (backBtn) {
            backBtn.setAttribute('aria-label', t.back);
            backBtn.setAttribute('title', t.back);
        }
        setTxt('zc-lbl-back', t.back);

        const title = document.getElementById('zc-brand-title');
        if (title) title.innerHTML = `${escapeHTML(t.titleA)} <em>${escapeHTML(t.titleB)}</em>`;

        const sub = document.getElementById('zc-brand-sub');
        if (sub) {
            const isMob = window.innerWidth <= 767;
            if (isMob && st) {
                if (isOffline && st.total === 0) sub.textContent = t.subOfflineMob;
                else if (st.left > 0) sub.textContent = t.subAvailMob.replace('{left}', st.left).replace('{poly}', st.remPoly);
                else if (st.total > 0) sub.textContent = t.subDoneMob.replace(/\{total\}/g, st.total);
                else sub.textContent = t.subEmptyMob;
            } else {
                sub.textContent = t.subDesk;
            }
        }

        setTxt('zc-tab-lbl-unclaimed', t.tabUnclaimed);
        setTxt('zc-tab-lbl-all', t.tabAll);
        setTxt('zc-tab-lbl-claimed', t.tabClaimed);

        const guideBtn = document.getElementById('zc-toggle-guide');
        if (guideBtn) {
            guideBtn.setAttribute('aria-label', t.howToAria);
            guideBtn.setAttribute('title', t.howToAria);
            guideBtn.classList.toggle('is-open', guideOpen);
            guideBtn.setAttribute('aria-expanded', guideOpen ? 'true' : 'false');
        }
        const guideIco = document.getElementById('zc-guide-ico');
        if (guideIco) guideIco.innerHTML = guideOpen ? ICONS.close : ICONS.help;
        setTxt('zc-lbl-guide', t.guideShort);

        setTxt('zc-lbl-portal', t.portal);
        const portalLink = document.getElementById('zc-portal-link');
        if (portalLink) {
            portalLink.href = portalUrl();
            portalLink.setAttribute('title', t.portal);
        }

    }

    function ensureStageShell(force = false) {
        const stage = document.getElementById('zc-stage');
        if (!stage) return;
        const lang = getLang();
        if (!force && shellBuiltLang === lang && document.getElementById('zc-cards-slot')) return;
        shellBuiltLang = lang;
        const t = T();

        stage.innerHTML = `
            <div class="zc-guide-shell ${guideOpen ? 'is-open' : ''}" id="zc-guide-drawer">
                <div class="zc-guide-shell-in">
                    <div class="zc-guide-box">
                        <div class="zc-guide-col">
                            <h4>${ICONS.ext}<span>${escapeHTML(t.guideWebTitle)}</span></h4>
                            <ol class="zc-guide-steps">
                                <li><span class="zc-step-num">01</span><span>${escapeHTML(t.guideWeb1)}</span></li>
                                <li><span class="zc-step-num">02</span><span>${escapeHTML(t.guideWeb2)}</span></li>
                                <li><span class="zc-step-num">03</span><span>${escapeHTML(t.guideWeb3)}</span></li>
                            </ol>
                            <a href="${portalUrl()}" target="_blank" rel="noopener noreferrer" class="zc-guide-portal-link">
                                <span>${escapeHTML(t.guidePortalCta)}</span>${ICONS.ext}
                            </a>
                        </div>
                        <div class="zc-guide-col">
                            <h4>${ICONS.bolt}<span>${escapeHTML(t.guideGameTitle)}</span></h4>
                            <ol class="zc-guide-steps">
                                <li><span class="zc-step-num">01</span><span>${escapeHTML(t.guideGame1)}</span></li>
                                <li><span class="zc-step-num">02</span><span>${escapeHTML(t.guideGame2)}</span></li>
                                <li><span class="zc-step-num">03</span><span>${escapeHTML(t.guideGame3)}</span></li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            <section class="zc-vault" id="zc-vault-card">
                <div class="zc-vault-emerald-layer" aria-hidden="true"></div>
                <div class="zc-vault-scan" aria-hidden="true"></div>

                <div class="zc-live-banner" id="zc-live-banner" hidden>
                    <span class="zc-live-banner-left">${ICONS.bolt}<span id="zc-live-banner-txt"></span></span>
                    <span class="zc-live-banner-timer" id="zc-live-banner-timer"></span>
                </div>

                <div class="zc-vault-main">
                    <div class="zc-vault-left">
                        <div class="zc-hdd-housing" id="zc-hdd-housing" aria-hidden="true">
                            <span class="zc-hdd-core">
                                <img src="${POLY_IMG}" alt="" width="44" height="44">
                            </span>
                        </div>

                        <div class="zc-vault-metrics">
                            <div class="zc-metric-hero">
                                <span class="zc-vault-num" id="zc-vault-num">0</span>
                                <div class="zc-metric-stack">
                                    <span class="zc-vault-unit">${escapeHTML(t.unitPoly)}</span>
                                    <span class="zc-vault-state" id="zc-vault-state"></span>
                                </div>
                            </div>
                            <div class="zc-vault-sub-row">
                                <span class="zc-vault-sub-pill"><i class="zc-sub-dot" aria-hidden="true"></i><span id="zc-vault-sub"></span></span>
                                <span class="zc-vault-collected" id="zc-vault-collected" hidden></span>
                            </div>
                        </div>
                    </div>

                    <div class="zc-vault-right">
                        <div class="zc-prog-block">
                            <div class="zc-prog-head">
                                <span>${escapeHTML(t.progLabel)}</span>
                                <span class="zc-prog-right">
                                    <span class="zc-prog-frac" id="zc-prog-frac">0/0</span>
                                    <span class="zc-prog-pct" id="zc-prog-pct">0%</span>
                                </span>
                            </div>
                            <div class="zc-prog-cells" id="zc-prog-cells" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
                        </div>

                        <div class="zc-chain-bar" id="zc-chain-bar" hidden>
                            <div class="zc-chain-info">
                                <span class="zc-chain-tag"><span>${escapeHTML(t.chainTag)}</span></span>
                                <span class="zc-chain-code" id="zc-chain-code"></span>
                                <span class="zc-chain-poly" id="zc-chain-poly"></span>
                            </div>
                            <div class="zc-chain-actions">
                                <a class="zc-chain-go-btn" id="zc-next-cta" target="_blank" rel="noopener noreferrer">
                                    <span>${escapeHTML(t.chainGo)}</span>${ICONS.ext}
                                </a>
                                <button type="button" class="zc-chain-skip-btn" id="zc-launch-skip" aria-label="${escapeHTML(t.chainSkipAria)}" title="${escapeHTML(t.chainSkipAria)}">
                                    ${ICONS.check}
                                </button>
                            </div>
                        </div>

                        <div class="zc-cleared-bar" id="zc-cleared-bar" hidden>
                            <span class="zc-cleared-left">
                                <span class="zc-cleared-ico" aria-hidden="true">${ICONS.sealCheck}</span>
                                <span class="zc-cleared-txt" id="zc-cleared-title"></span>
                            </span>
                            <a href="${portalUrl()}" target="_blank" rel="noopener noreferrer" class="zc-cleared-portal">
                                <span>${escapeHTML(t.clearedPortal)}</span>${ICONS.ext}
                            </a>
                        </div>
                    </div>
                </div>

                <div class="zc-vault-footer">
                    <div class="zc-vf-left">
                        <button type="button" class="zc-sync-btn" id="zc-sync-btn" title="${escapeHTML(t.syncTitle)}">
                            <i class="zc-sync-dot" aria-hidden="true"></i>${ICONS.sync}<span id="zc-sync-txt"></span>
                        </button>
                        <span class="zc-vf-sep" id="zc-vf-sep" aria-hidden="true" hidden></span>
                        <span class="zc-queue-preview" id="zc-queue-preview" hidden></span>
                    </div>
                    <div class="zc-vf-actions">
                        <button type="button" class="zc-mini-action is-discord" id="zc-copy-discord" title="${escapeHTML(t.discordTitle)}" hidden>
                            ${ICONS.share}<span>${escapeHTML(t.discordBtn)}</span>
                        </button>
                        <button type="button" class="zc-mini-action" id="zc-mark-all" hidden>
                            ${ICONS.doneAll}<span>${escapeHTML(t.markAllBtn)}</span>
                        </button>
                        <button type="button" class="zc-mini-action" id="zc-reset-claimed" hidden>
                            ${ICONS.reset}<span>${escapeHTML(t.resetClaimedBtn)}</span>
                        </button>
                    </div>
                </div>
            </section>

            <div id="zc-cards-slot" role="tabpanel"></div>

            <footer class="zc-footer">
                <span>${escapeHTML(t.footerAuto)}</span>
                <span>${escapeHTML(t.footerSrc)} <a href="https://zenlesscodes.com/" target="_blank" rel="noopener noreferrer">zenlesscodes.com</a> &amp; <a href="https://github.com/seriaati/hoyo-codes" target="_blank" rel="noopener noreferrer">HoYo Codes</a></span>
            </footer>
        `;
    }

    function buildCardHTML(item, idx, isPriority) {
        const t = T();
        const codeUpper = item.code;
        const isClaimed = claimedSet.has(codeUpper);
        const isLive = item.type === 'livestream';
        const isPerm = item.type === 'permanent';
        const isNew = !isLive && !isPerm && isRecentCode(item.addedAt);
        const polyVal = item.polychromes;
        const isHigh = !isClaimed && !isLive && !isPerm && !isNew && polyVal >= 50;
        const expInfo = !isClaimed ? getExpiryInfo(item.expiresAt) : null;
        const serial = String(idx + 1).padStart(2, '0');
        const shortDate = (!isPerm && item.addedAt) ? formatShortDate(item.addedAt) : '';
        const isLongCode = codeUpper.length >= 15;

        const cardCls = [
            'zc-card',
            isClaimed ? 'is-claimed' : (isLive ? 'is-livestream' : (isPerm ? 'is-permanent' : (isNew ? 'is-new' : (isHigh ? 'is-high' : 'is-std')))),
            (!isClaimed && isPriority) ? 'is-priority' : ''
        ].filter(Boolean).join(' ');

        let statusTag = '';
        if (isClaimed) {
            statusTag = `<span class="zc-tag t-claimed"><span class="zc-tag-in">${ICONS.check}<span>${escapeHTML(t.tagClaimed)}</span></span></span>`;
        } else if (isLive) {
            statusTag = `<span class="zc-tag t-live"><span class="zc-tag-in">${ICONS.bolt}<span>${escapeHTML(t.tagLive)}</span></span></span>`;
        } else if (isPerm) {
            statusTag = `<span class="zc-tag t-perm" title="${escapeHTML(t.permTitle)}"><span class="zc-tag-in"><span>${escapeHTML(t.tagPerm)}</span></span></span>`;
        } else if (isNew) {
            statusTag = `<span class="zc-tag t-new"><span class="zc-tag-in"><span>${escapeHTML(t.tagNew)}</span></span></span>`;
        } else {
            statusTag = `<span class="zc-tag t-active"><span class="zc-tag-in"><span>${escapeHTML(t.tagActive)}</span></span></span>`;
        }

        const expChip = expInfo
            ? `<span class="zc-exp-chip" data-zc-exp="${escapeHTML(item.expiresAt)}" data-urgency="${expInfo.urgency}">${ICONS.clock}<span>${escapeHTML(t.expPrefix)} ${escapeHTML(expInfo.text)}</span></span>`
            : '';

        // Inline dans le header pour garantir 100 % la même hauteur sur toutes les cartes (y compris PERMANENT)
        const metaHTML = !expInfo
            ? (isPerm && !isClaimed
                ? `<span class="zc-date-meta is-perm-meta" title="${escapeHTML(t.permTitle)}">${escapeHTML(t.permMeta)}</span>`
                : (shortDate ? `<span class="zc-date-meta">${escapeHTML(shortDate)}</span>` : ''))
            : '';

        const redeemLong = isClaimed ? t.redeemAgainLong : t.redeemLong;
        const redeemShort = isClaimed ? t.redeemAgainShort : t.redeemShort;

        return `
        <article class="${cardCls}" style="--zc-i:${Math.min(idx, 6)};" data-zc-card="${escapeHTML(codeUpper)}">
            <div class="zc-card-head">
                <div class="zc-head-left">
                    <span class="zc-idx">#${serial}</span>
                    ${statusTag}
                    ${expChip}
                    ${metaHTML}
                </div>
                <div class="zc-poly-plate" title="${polyVal} ${escapeHTML(t.unitPoly)}">
                    <span class="zc-pp-ico"><img src="${POLY_IMG}" alt="" width="19" height="19" decoding="async"></span>
                    <span class="zc-pp-val"><small>×</small>${polyVal}</span>
                </div>
            </div>

            <div class="zc-card-body">
                <button type="button" class="zc-code-cartridge${isLongCode ? ' is-long-code' : ''}" data-zc-copy="${escapeHTML(codeUpper)}" aria-label="${escapeHTML(t.copyPill)} ${escapeHTML(codeUpper)}">
                    <span class="zc-code-sweep" aria-hidden="true"></span>
                    <span class="zc-code-core">
                        <span class="zc-code-prefix" aria-hidden="true"><span>CODE</span></span>
                        <span class="zc-code-div" aria-hidden="true"></span>
                        <span class="zc-code-text">${escapeHTML(codeUpper)}</span>
                    </span>
                    <span class="zc-copy-slot">${ICONS.copy}<span>${escapeHTML(t.copyPill)}</span></span>
                </button>

                <div class="zc-card-actions">
                    <a href="${redeemUrl(codeUpper)}" target="_blank" rel="noopener noreferrer" class="zc-btn-redeem" data-zc-redeem="${escapeHTML(codeUpper)}">
                        <span class="zc-redeem-long">${escapeHTML(redeemLong)}</span>
                        <span class="zc-redeem-short">${escapeHTML(redeemShort)}</span>
                        ${ICONS.ext}
                    </a>
                    <button type="button" class="zc-btn-check ${isClaimed ? 'is-checked' : ''}" data-zc-toggle="${escapeHTML(codeUpper)}" aria-pressed="${isClaimed ? 'true' : 'false'}" aria-label="${escapeHTML(isClaimed ? t.unmarkAria : t.markAria)}" title="${escapeHTML(isClaimed ? t.unmarkAria : t.markAria)}">
                        <span class="zc-chk-box" aria-hidden="true">${ICONS.check}</span>
                        <span class="zc-btn-check-lbl">${escapeHTML(isClaimed ? t.checkLbl : t.checkTodoLbl)}</span>
                    </button>
                </div>
            </div>
        </article>`;
    }

    function patchGrid(slot, list, priorityCode, animateMode, dividerBeforeIdx = -1, claimedDividerCount = 0) {
        const t = T();
        let grid = slot.firstElementChild;
        const freshGrid = animateMode !== 'none' || !grid || grid.id !== 'zc-cards-grid';
        const prevSlotH = !freshGrid ? slot.offsetHeight : 0;

        if (freshGrid) {
            slot.innerHTML = `<div class="zc-grid${animateMode === 'switch' ? ' is-tab-switch' : ''}" id="zc-cards-grid"></div>`;
            grid = slot.firstElementChild;
        }

        const activeToggleCode = document.activeElement?.closest?.('[data-zc-toggle]')?.getAttribute('data-zc-toggle');
        const oldMap = new Map();
        if (!freshGrid) {
            [...grid.children].forEach(node => {
                const key = node.getAttribute('data-zc-card');
                if (key) oldMap.set(key, { node, rect: node.getBoundingClientRect() });
            });
        }

        const tpl = document.createElement('template');
        const nextNodes = [];
        list.forEach((item, idx) => {
            if (idx === dividerBeforeIdx && claimedDividerCount > 0) {
                const sep = document.createElement('div');
                sep.className = 'zc-group-sep';
                sep.textContent = t.claimedDivider.replace('{n}', claimedDividerCount);
                nextNodes.push(sep);
            }
            const codeUpper = item.code;
            const html = buildCardHTML(item, idx, codeUpper === priorityCode);
            const prev = oldMap.get(codeUpper);
            if (prev && prev.node._zcSig === html && !prev.node.classList.contains('is-leaving')) {
                nextNodes.push(prev.node);
                return;
            }
            tpl.innerHTML = html.trim();
            const el = tpl.content.firstElementChild;
            el._zcSig = html;
            if (animateMode === 'none') el.style.animation = 'none';
            if (prev && !prev.node.classList.contains('is-claimed') && el.classList.contains('is-claimed') && !prefersReducedMotion()) {
                el.classList.add('is-locking');
                setTimeout(() => el.classList.remove('is-locking'), 420);
            }
            nextNodes.push(el);
        });

        if (prevSlotH > 0 && !prefersReducedMotion()) {
            slot.style.minHeight = `${prevSlotH}px`;
            setTimeout(() => { slot.style.minHeight = ''; }, 290);
        }

        nextNodes.forEach((node, i) => {
            if (grid.children[i] !== node) grid.insertBefore(node, grid.children[i] || null);
        });
        while (grid.children.length > nextNodes.length) {
            grid.lastElementChild.remove();
        }

        if (activeToggleCode) {
            const target = grid.querySelector(`[data-zc-toggle="${CSS.escape(activeToggleCode)}"]`)
                || grid.querySelector('[data-zc-toggle]');
            target?.focus?.({ preventScroll: true });
        }

        if (freshGrid || prefersReducedMotion()) return;
        const vh = window.innerHeight || 900;
        nextNodes.forEach(node => {
            const key = node.getAttribute('data-zc-card');
            if (!key) return;
            const prev = oldMap.get(key);
            if (!prev || typeof node.animate !== 'function') return;
            const nowRect = node.getBoundingClientRect();
            const dx = prev.rect.left - nowRect.left;
            const dy = prev.rect.top - nowRect.top;
            if ((Math.abs(dx) > 1 || Math.abs(dy) > 1) && Math.min(prev.rect.top, nowRect.top) < vh) {
                node.animate(
                    [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
                    { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                );
            }
        });
    }

    function updateStageInPlace(animateMode = 'none', skipCounterAnim = false) {
        ensureStageShell(false);
        const t = T();
        const active = getActiveCodes();

        const unclaimedList = active.filter(c => !claimedSet.has(c.code));
        const claimedList = active.filter(c => claimedSet.has(c.code));
        const totalPoly = active.reduce((s, c) => s + c.polychromes, 0);
        const remainingPoly = unclaimedList.reduce((s, c) => s + c.polychromes, 0);
        const collectedPoly = totalPoly - remainingPoly;
        const claimedCount = claimedList.length;
        const totalCount = active.length;
        const pct = totalCount > 0 ? Math.round((claimedCount / totalCount) * 100) : 0;
        const allDone = totalCount > 0 && unclaimedList.length === 0;
        const priorityCode = unclaimedList[0] ? unclaimedList[0].code : '';

        if (filterMode === 'unclaimed' && allDone && lastShownPoly === null) {
            filterMode = 'all';
        }

        modalEl?.classList.toggle('is-all-claimed', allDone);
        syncTopbar({ left: unclaimedList.length, total: totalCount, remPoly: remainingPoly });

        const topProgFill = document.getElementById('zc-top-prog-fill');
        if (topProgFill) topProgFill.style.transform = `translate3d(${pct - 100}%, 0, 0)`;

        // 1. Hero Console
        const vault = document.getElementById('zc-vault-card');
        if (vault) vault.classList.toggle('is-all-claimed', allDone);

        const liveItem = unclaimedList.find(c => c.type === 'livestream');
        const liveBanner = document.getElementById('zc-live-banner');
        if (liveBanner) {
            liveBanner.hidden = !liveItem;
            if (liveItem) {
                const ltxt = document.getElementById('zc-live-banner-txt');
                if (ltxt) ltxt.textContent = t.liveBanner.replace('{code}', liveItem.code).replace('{poly}', liveItem.polychromes);
                const ltim = document.getElementById('zc-live-banner-timer');
                const exp = getExpiryInfo(liveItem.expiresAt);
                if (ltim) {
                    ltim.hidden = !exp;
                    if (exp) {
                        ltim.setAttribute('data-zc-exp', liveItem.expiresAt);
                        ltim.textContent = `${t.expPrefix} ${exp.text}`;
                    }
                }
            }
        }

        const stateEl = document.getElementById('zc-vault-state');
        if (stateEl) stateEl.textContent = allDone ? t.stateDone : t.stateAvail;

        let heroSub = '';
        if (allDone) {
            heroSub = totalCount === 1 ? t.subDoneSing : t.subDonePlur.replace('{total}', totalCount);
        } else if (claimedCount === 0) {
            heroSub = totalCount === 1 ? t.subAllFreshSing : t.subAllFreshPlur.replace('{total}', totalCount);
        } else {
            heroSub = unclaimedList.length === 1
                ? t.subRemainSing.replace('{total}', totalCount)
                : t.subRemainPlur.replace('{left}', unclaimedList.length).replace('{total}', totalCount);
        }
        const subEl = document.getElementById('zc-vault-sub');
        if (subEl) subEl.textContent = heroSub;

        const colEl = document.getElementById('zc-vault-collected');
        if (colEl) {
            const showCol = !allDone && collectedPoly > 0;
            colEl.hidden = !showCol;
            if (showCol) {
                colEl.textContent = t.collectedBadge.replace('{done}', collectedPoly).replace('{total}', totalPoly);
            }
        }

        const heroTargetVal = allDone ? totalPoly : remainingPoly;
        animateCounter(document.getElementById('zc-vault-num'), lastShownPoly, heroTargetVal, skipCounterAnim);
        lastShownPoly = heroTargetVal;

        const progFrac = document.getElementById('zc-prog-frac');
        if (progFrac) progFrac.textContent = `${claimedCount}/${totalCount}`;
        const progPct = document.getElementById('zc-prog-pct');
        if (progPct) progPct.textContent = `${pct}%`;
        const cellsWrap = document.getElementById('zc-prog-cells');
        if (cellsWrap) cellsWrap.setAttribute('aria-valuenow', String(pct));
        syncProgressCells(totalCount, claimedCount, prevClaimedCount);
        prevClaimedCount = claimedCount;

        // 2. Barre d'enchaînement rapide compacte & footer utilitaire du Hero
        const chainBar = document.getElementById('zc-chain-bar');
        const clearedBar = document.getElementById('zc-cleared-bar');
        const nextItem = unclaimedList[0];
        if (chainBar) {
            chainBar.hidden = !nextItem;
            if (nextItem) {
                const codeEl = document.getElementById('zc-chain-code');
                if (codeEl) codeEl.textContent = nextItem.code;
                const polyEl = document.getElementById('zc-chain-poly');
                if (polyEl) polyEl.innerHTML = `<img src="${POLY_IMG}" alt="" width="15" height="15"><span>×${nextItem.polychromes}</span>`;
                const cta = document.getElementById('zc-next-cta');
                if (cta) {
                    cta.href = redeemUrl(nextItem.code);
                    cta.setAttribute('data-zc-redeem', nextItem.code);
                }
                const skipBtn = document.getElementById('zc-launch-skip');
                if (skipBtn) skipBtn.setAttribute('data-zc-quick-skip', nextItem.code);
            }
        }
        if (clearedBar) {
            clearedBar.hidden = !allDone;
            if (allDone) {
                const ct = document.getElementById('zc-cleared-title');
                if (ct) ct.textContent = t.clearedTitle.replace(/\{total\}/g, totalCount).replace('{poly}', totalPoly);
            }
        }

        const queuePrev = document.getElementById('zc-queue-preview');
        const vfSep = document.getElementById('zc-vf-sep');
        const secondItem = unclaimedList[1];
        if (vfSep) vfSep.hidden = !secondItem;
        if (queuePrev) {
            queuePrev.hidden = !secondItem;
            if (secondItem) {
                queuePrev.innerHTML = `<span>${escapeHTML(t.chainNextUp)}</span><strong>${escapeHTML(secondItem.code)}</strong><span>×${secondItem.polychromes}</span>`;
            }
        }

        const syncInfo = formatSyncLabel(codesPayload.updatedAt);
        const syncTxt = document.getElementById('zc-sync-txt');
        const syncBtn = document.getElementById('zc-sync-btn');
        if (syncTxt) syncTxt.textContent = `${t.syncPrefix} ${syncInfo.short}${isOffline ? ` ${t.offlineBadge}` : ''}`;
        if (syncBtn && syncInfo.full) syncBtn.title = `${t.syncTitle} (${syncInfo.full})`;

        const dcBtn = document.getElementById('zc-copy-discord');
        const markAllBtn = document.getElementById('zc-mark-all');
        const resetBtn = document.getElementById('zc-reset-claimed');
        if (dcBtn) dcBtn.hidden = totalCount === 0;
        if (markAllBtn) markAllBtn.hidden = unclaimedList.length === 0;
        if (resetBtn) {
            resetBtn.hidden = unclaimedList.length > 0 || claimedCount === 0;
            if (resetBtn.hidden) resetBtn.classList.remove('is-confirm');
        }

        if (allDone && wasAllDone === false) {
            triggerVaultScan();
            celebrateLockIn(vault);
        }
        wasAllDone = allDone;

        // 3. Onglets & curseur GPU
        const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
        setTxt('zc-cnt-unclaimed', unclaimedList.length);
        setTxt('zc-cnt-all', totalCount);
        setTxt('zc-cnt-claimed', claimedCount);

        modalEl?.querySelectorAll('[data-zc-filter]').forEach(btn => {
            const isAct = btn.getAttribute('data-zc-filter') === filterMode;
            btn.classList.toggle('is-active', isAct);
            btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        requestAnimationFrame(() => moveTabInk(animateMode === 'entry'));

        // 4. Grille des cartes
        const cardsSlot = document.getElementById('zc-cards-slot');
        if (!cardsSlot) return;

        let visibleList = [];
        let dividerIdx = -1;
        if (filterMode === 'unclaimed') {
            visibleList = unclaimedList;
        } else if (filterMode === 'claimed') {
            visibleList = claimedList;
        } else {
            visibleList = [...unclaimedList, ...claimedList];
            if (unclaimedList.length > 0 && claimedList.length > 0) {
                dividerIdx = unclaimedList.length;
            }
        }

        if (totalCount === 0 && isOffline) {
            cardsSlot.innerHTML = `
                <div class="zc-empty">
                    <div class="zc-empty-ico">${ICONS.clock}</div>
                    <h3>${escapeHTML(t.offlineTitle)}</h3>
                    <p>${escapeHTML(t.offlineDesc)}</p>
                    <button type="button" class="zc-retry-btn" id="zc-retry">${ICONS.reset}<span>${escapeHTML(t.retryBtn)}</span></button>
                </div>`;
        } else if (totalCount === 0) {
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
            patchGrid(cardsSlot, visibleList, priorityCode, animateMode, dividerIdx, claimedList.length);
        }
    }

    function setFilter(next) {
        if (!next || next === filterMode) return;
        filterMode = next;
        updateStageInPlace('switch', true);
    }

    function stepFilter(dir) {
        const order = ['unclaimed', 'all', 'claimed'];
        const next = order[order.indexOf(filterMode) + dir];
        if (next) {
            haptic();
            setFilter(next);
        }
    }

    function pickDefaultFilter() {
        filterMode = getActiveCodes().some(c => !claimedSet.has(c.code)) ? 'unclaimed' : 'all';
    }

    async function refreshCodes(force = false, isColdBoot = false, showFeedback = false) {
        const t = T();
        const syncBtn = document.getElementById('zc-sync-btn');
        if (showFeedback) syncBtn?.classList.add('is-syncing');
        const changed = await fetchCodes(force);
        if (showFeedback) syncBtn?.classList.remove('is-syncing');
        syncHeaderBadges();
        if (!modalEl?.classList.contains('visible')) return;
        if (isColdBoot) {
            pickDefaultFilter();
            updateStageInPlace(getActiveCodes().length > 0 ? 'entry' : 'none');
        } else if (changed || (isOffline && getActiveCodes().length === 0)) {
            updateStageInPlace('none');
            if (showFeedback) showToast(t.syncUpdatedToast);
        } else if (showFeedback) {
            updateStageInPlace('none', true);
            showToast(t.syncUpToDateToast);
        }
    }

    function flashCopyFeedback(code) {
        const card = modalEl?.querySelector(`[data-zc-card="${CSS.escape(code)}"]`);
        const t = T();
        if (card) {
            const cart = card.querySelector('.zc-code-cartridge');
            const slot = cart?.querySelector('.zc-copy-slot');
            card.classList.add('is-flash-copy');
            cart?.classList.add('is-copied');
            if (slot) slot.innerHTML = `${ICONS.check}<span>${escapeHTML(t.copied)}</span>`;
            setTimeout(() => {
                if (!card.isConnected) return;
                card.classList.remove('is-flash-copy');
                cart?.classList.remove('is-copied');
                if (slot) slot.innerHTML = `${ICONS.copy}<span>${escapeHTML(t.copyPill)}</span>`;
            }, 1450);
        }
        showToast(t.toastCopied.replace('{code}', code));
    }

    function clearPendingCardTimer(code) {
        const prev = pendingCardTimers.get(code);
        if (prev) {
            clearTimeout(prev.t1);
            clearTimeout(prev.t2);
            pendingCardTimers.delete(code);
        }
    }

    function commitCardStateChange(code, cardEl, willLeaveCurrentTab, onAfter) {
        clearPendingCardTimer(code);
        const shouldAnimateLeave = Boolean(willLeaveCurrentTab && cardEl && !prefersReducedMotion());
        if (!shouldAnimateLeave) {
            updateStageInPlace('none');
            onAfter?.();
            return;
        }
        const claiming = claimedSet.has(code);
        if (claiming) cardEl.classList.add('is-claimed', 'is-locking');
        const t1 = setTimeout(() => {
            if (cardEl.isConnected) cardEl.classList.add('is-leaving');
        }, claiming ? 150 : 0);
        const t2 = setTimeout(() => {
            pendingCardTimers.delete(code);
            if (modalEl?.classList.contains('visible')) {
                updateStageInPlace('none');
                onAfter?.();
            }
        }, claiming ? 330 : 180);
        pendingCardTimers.set(code, { t1, t2 });
    }

    function tickExpirations() {
        if (!modalEl?.classList.contains('visible') || document.hidden) return;
        const t = T();
        let needsRerender = false;
        modalEl.querySelectorAll('[data-zc-exp]').forEach(el => {
            const iso = el.getAttribute('data-zc-exp');
            const info = getExpiryInfo(iso);
            if (!info) {
                needsRerender = true;
            } else {
                if (el.hasAttribute('data-urgency')) el.setAttribute('data-urgency', info.urgency);
                const span = el.querySelector('span');
                if (span) span.textContent = `${t.expPrefix} ${info.text}`;
                else el.textContent = `${t.expPrefix} ${info.text}`;
            }
        });
        if (needsRerender) {
            syncHeaderBadges();
            updateStageInPlace('none');
        }
    }

    function bindEvents() {
        let swipeStart = null;
        modalEl.addEventListener('touchstart', (e) => {
            const pt = e.touches[0];
            swipeStart = (e.touches.length === 1 && pt.clientX > 28 && pt.clientX < window.innerWidth - 28)
                ? [pt.clientX, pt.clientY]
                : null;
        }, { passive: true });
        modalEl.addEventListener('touchend', (e) => {
            if (!swipeStart) return;
            const pt = e.changedTouches[0];
            const dx = pt.clientX - swipeStart[0];
            const dy = pt.clientY - swipeStart[1];
            swipeStart = null;
            if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 2) {
                stepFilter(dx < 0 ? 1 : -1);
            }
        }, { passive: true });

        const pauseToast = () => {
            if (!toastEl?.classList.contains('is-visible')) return;
            clearTimeout(toastTimer);
            toastRemainingMs = Math.max(800, toastRemainingMs - (Date.now() - toastStartAt));
            toastEl.classList.add('is-paused');
        };
        const resumeToast = () => {
            if (!toastEl?.classList.contains('is-visible')) return;
            toastEl.classList.remove('is-paused');
            startToastCountdown(toastRemainingMs);
        };
        toastEl?.addEventListener('mouseenter', pauseToast);
        toastEl?.addEventListener('mouseleave', resumeToast);
        toastEl?.addEventListener('focusin', pauseToast);
        toastEl?.addEventListener('focusout', resumeToast);

        let toastTouchY = null;
        toastEl?.addEventListener('touchstart', (e) => {
            toastTouchY = e.touches[0]?.clientY ?? null;
        }, { passive: true });
        toastEl?.addEventListener('touchend', (e) => {
            if (toastTouchY === null) return;
            const dy = (e.changedTouches[0]?.clientY ?? toastTouchY) - toastTouchY;
            toastTouchY = null;
            if (dy > 24) {
                clearTimeout(toastTimer);
                toastEl.classList.remove('is-visible', 'is-paused');
            }
        }, { passive: true });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden || !modalEl?.classList.contains('visible')) return;
            loadClaimed();
            syncHeaderBadges();
            tickExpirations();
            if (pendingToast) {
                const pt = pendingToast;
                pendingToast = null;
                showToast(pt.message, pt.undoFn);
            }
            refreshCodes(isOffline, false, false);
        });
        window.addEventListener('online', () => {
            if (modalEl?.classList.contains('visible')) refreshCodes(true, false, false);
        });

        modalEl.addEventListener('click', (e) => {
            const t = T();
            if (e.target.closest('#zc-close-btn')) {
                closeCodesModal(false);
                return;
            }

            const filterBtn = e.target.closest('[data-zc-filter]');
            if (filterBtn) {
                const next = filterBtn.getAttribute('data-zc-filter');
                if (next) setFilter(next);
                return;
            }

            if (e.target.closest('#zc-retry')) {
                refreshCodes(true, true, false);
                return;
            }

            if (e.target.closest('#zc-sync-btn')) {
                const now = Date.now();
                if (now - lastManualSyncAt < MANUAL_SYNC_COOLDOWN_MS) {
                    showToast(t.syncUpToDateToast);
                    return;
                }
                lastManualSyncAt = now;
                refreshCodes(true, false, true);
                return;
            }

            if (e.target.closest('#zc-copy-discord')) {
                const active = getActiveCodes();
                if (active.length > 0) {
                    haptic();
                    copyText(buildDiscordCodesList(active), () => showToast(t.discordCopied));
                }
                return;
            }

            if (e.target.closest('#zc-toggle-guide')) {
                guideOpen = !guideOpen;
                const dr = document.getElementById('zc-guide-drawer');
                dr?.classList.toggle('is-open', guideOpen);
                syncTopbar();
                if (guideOpen) {
                    const sc = document.getElementById('zc-scroll');
                    if (sc && sc.scrollTop > 40) {
                        sc.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
                    }
                }
                return;
            }

            if (e.target.closest('#zc-mark-all')) {
                const prev = new Set(claimedSet);
                const prevFilter = filterMode;
                getActiveCodes().forEach(c => claimedSet.add(c.code));
                saveClaimed();
                filterMode = 'all';
                updateStageInPlace('none');
                pulseHousing();
                showToast(t.toastAllMarked, () => {
                    claimedSet = prev;
                    filterMode = prevFilter;
                    saveClaimed();
                    updateStageInPlace('none');
                });
                return;
            }

            const resetBtn = e.target.closest('#zc-reset-claimed');
            if (resetBtn) {
                if (!resetBtn.classList.contains('is-confirm')) {
                    resetBtn.classList.add('is-confirm');
                    const sp = resetBtn.querySelector('span');
                    if (sp) sp.textContent = t.confirmResetBtn;
                    clearTimeout(resetConfirmTimer);
                    resetConfirmTimer = setTimeout(() => {
                        if (resetBtn.isConnected) {
                            resetBtn.classList.remove('is-confirm');
                            if (sp) sp.textContent = t.resetClaimedBtn;
                        }
                    }, 3000);
                    return;
                }
                clearTimeout(resetConfirmTimer);
                resetBtn.classList.remove('is-confirm');
                const prev = new Set(claimedSet);
                claimedSet.clear();
                saveClaimed();
                filterMode = 'unclaimed';
                updateStageInPlace('switch');
                showToast(t.toastReset, () => {
                    claimedSet = prev;
                    saveClaimed();
                    updateStageInPlace('none');
                });
                return;
            }

            const copyTarget = e.target.closest('[data-zc-copy]');
            if (copyTarget) {
                const code = copyTarget.getAttribute('data-zc-copy');
                haptic();
                if (code) copyText(code, () => flashCopyFeedback(code));
                return;
            }

            const skipBtn = e.target.closest('[data-zc-quick-skip]');
            if (skipBtn) {
                const code = skipBtn.getAttribute('data-zc-quick-skip');
                if (code && !claimedSet.has(code)) {
                    const prevFilter = filterMode;
                    const cardEl = modalEl.querySelector(`[data-zc-card="${CSS.escape(code)}"]`);
                    haptic();
                    claimedSet.add(code);
                    saveClaimed();
                    pulseHousing();
                    commitCardStateChange(code, cardEl, filterMode === 'unclaimed', () => {
                        showToast(t.toastMarked.replace('{code}', code), () => {
                            claimedSet.delete(code);
                            filterMode = prevFilter;
                            saveClaimed();
                            updateStageInPlace('none');
                        });
                    });
                }
                return;
            }

            const redeemBtn = e.target.closest('[data-zc-redeem]');
            if (redeemBtn) {
                const code = redeemBtn.getAttribute('data-zc-redeem');
                if (code) {
                    copyText(code);
                    if (!claimedSet.has(code)) {
                        const prevFilter = filterMode;
                        const cardEl = redeemBtn.closest('.zc-card')
                            || modalEl.querySelector(`[data-zc-card="${CSS.escape(code)}"]`);
                        claimedSet.add(code);
                        saveClaimed();
                        pulseHousing();
                        setTimeout(() => {
                            if (!modalEl?.classList.contains('visible')) return;
                            commitCardStateChange(code, cardEl, filterMode === 'unclaimed', () => {
                                triggerVaultScan();
                                showToast(t.toastRedeemed.replace('{code}', code), () => {
                                    claimedSet.delete(code);
                                    filterMode = prevFilter;
                                    saveClaimed();
                                    updateStageInPlace('none');
                                });
                            });
                        }, 90);
                    }
                }
                return;
            }

            const toggleBtn = e.target.closest('[data-zc-toggle]');
            if (toggleBtn) {
                const code = toggleBtn.getAttribute('data-zc-toggle');
                if (!code) return;
                const cardEl = toggleBtn.closest('.zc-card');
                const prevFilter = filterMode;
                haptic();
                const wasClaimed = claimedSet.has(code);
                if (wasClaimed) claimedSet.delete(code);
                else claimedSet.add(code);
                saveClaimed();
                if (!wasClaimed) pulseHousing();
                const leavesTab = (!wasClaimed && filterMode === 'unclaimed') || (wasClaimed && filterMode === 'claimed');
                commitCardStateChange(code, cardEl, leavesTab, () => {
                    if (!wasClaimed) triggerVaultScan();
                    showToast((wasClaimed ? t.toastUnmarked : t.toastMarked).replace('{code}', code), () => {
                        if (wasClaimed) claimedSet.add(code);
                        else claimedSet.delete(code);
                        filterMode = prevFilter;
                        saveClaimed();
                        updateStageInPlace('none');
                    });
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
            if (e.key === 'Tab') {
                const focusables = [...modalEl.querySelectorAll('button:not([disabled]):not([hidden]), a[href]:not([hidden])')]
                    .filter(el => el.offsetParent !== null);
                if (focusables.length > 0) {
                    const first = focusables[0];
                    const last = focusables[focusables.length - 1];
                    if (e.shiftKey && (document.activeElement === first || document.activeElement === modalEl)) {
                        e.preventDefault();
                        last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
                return;
            }
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                e.stopImmediatePropagation();
                stepFilter(e.key === 'ArrowRight' ? 1 : -1);
                return;
            }
            const tabIdx = ['1', '2', '3'].findIndex(k => e.code === 'Digit' + k || e.code === 'Numpad' + k);
            if (tabIdx >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.stopImmediatePropagation();
                setFilter(['unclaimed', 'all', 'claimed'][tabIdx]);
                return;
            }
            if (e.key === '/' || e.key === 'f' || e.key === 'F') {
                e.stopImmediatePropagation();
            }
        }, true);

        document.addEventListener('click', (e) => {
            if (e.target.closest('#langSwitcher') && modalEl?.classList.contains('visible')) {
                setTimeout(() => {
                    const sc = document.getElementById('zc-scroll');
                    const savedScroll = sc ? sc.scrollTop : 0;
                    ensureStageShell(true);
                    updateStageInPlace('none', true);
                    if (sc) sc.scrollTop = savedScroll;
                    requestAnimationFrame(() => moveTabInk(true));
                }, 40);
            }
        }, true);

        window.addEventListener('storage', (e) => {
            if (e.key !== CLAIMED_KEY) return;
            loadClaimed();
            syncHeaderBadges();
            if (modalEl?.classList.contains('visible')) {
                updateStageInPlace('none');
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
        if (modalEl.classList.contains('visible')) return;
        loadClaimed();

        if (!codesPayload.codes.length) {
            try {
                const cached = window.__zzzCodesData || JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
                if (Array.isArray(cached?.codes)) codesPayload = cached;
            } catch (_) {}
        }

        lastFocus = document.activeElement;
        lastShownPoly = null;
        prevClaimedCount = null;
        wasAllDone = null;
        openedAt = Date.now();

        ensureStageShell(false);
        const hasCached = getActiveCodes().length > 0;
        if (hasCached) {
            pickDefaultFilter();
            updateStageInPlace('entry');
        } else {
            syncTopbar({ left: 0, total: 0, remPoly: 0 });
            const slot = document.getElementById('zc-cards-slot');
            if (slot) slot.innerHTML = '<div class="zc-grid"><i class="zc-skel"></i><i class="zc-skel"></i><i class="zc-skel"></i><i class="zc-skel"></i></div>';
        }

        const sc = document.getElementById('zc-scroll');
        if (sc) sc.scrollTop = 0;
        document.getElementById('zc-topbar')?.classList.remove('is-scrolled');

        document.body.classList.add('modal-open');
        modalEl.inert = false;
        modalEl.setAttribute('aria-hidden', 'false');

        if (!isAutoOpen && !window.history.state?.codesModalOpen) {
            try { window.history.pushState({ codesModalOpen: true }, '', window.location.href); } catch (e) {}
        }

        requestAnimationFrame(() => {
            modalEl.classList.add('visible');
            moveTabInk(true);
            requestAnimationFrame(() => {
                modalEl.tabIndex = -1;
                modalEl.focus({ preventScroll: true });
            });
        });

        refreshCodes(false, !hasCached, false);

        clearInterval(countdownTimer);
        countdownTimer = setInterval(tickExpirations, 30000);
    }

    function closeCodesModal(fromPopstate = false) {
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        clearInterval(countdownTimer);
        countdownTimer = null;
        clearTimeout(resetConfirmTimer);
        clearTimeout(toastTimer);
        toastEl?.classList.remove('is-visible', 'is-paused');
        pendingToast = null;
        pendingCardTimers.forEach(t => { clearTimeout(t.t1); clearTimeout(t.t2); });
        pendingCardTimers.clear();

        if (document.activeElement && modalEl.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        modalEl.classList.remove('visible');
        modalEl.inert = true;
        modalEl.setAttribute('aria-hidden', 'true');
        lastFocus?.focus?.({ preventScroll: true });
        lastFocus = null;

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
