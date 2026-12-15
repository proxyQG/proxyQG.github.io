// ==========================================================================
// PROXYQG × HIIUK — ACADÉMIE INTER-NŒUD (MOTEUR ISOLÉ • CHARGEMENT À LA DEMANDE)
// ==========================================================================
// INTERRUPTEUR PRINCIPAL :
//   'On'  -> Académie ouverte (Tableau Inter-Nœud + guides interactifs)
//   'Off' -> Page de maintenance affichée au clic sur le bouton
const ACADEMIE_STATUS = 'On';
// ==========================================================================

(function () {
    const READ_STORAGE_KEY = 'zzz_proxyqg_academie_read_v1';
    const PROG_STORAGE_KEY = 'zzz_proxyqg_academie_prog_v1';
    const SEEN_STORAGE_KEY = 'zzz_proxyqg_academie_seen_v1';

    const FALLBACK_COLLAB = {
        creator: 'Hiiuk',
        seriesTitle: 'Bien débuter sur Zenless Zone Zero',
        tagline: 'La série vidéo de Hiiuk transformée en cours interactifs.',
        logo: 'assets/Icone/hiiuk-logo.webp',
        socials: {
            youtube: 'https://www.youtube.com/@Hiiuk01',
            playlist: 'https://youtube.com/playlist?list=PLXEKpL4OHypI&si=f8tOCtgVqRcVJxhL',
            discord: 'https://discordapp.com/invite/Nk98Huc',
            twitch: 'https://www.twitch.tv/hiiuk',
            twitter: 'https://x.com/Hiiuk_Officiel',
            patreon: 'https://www.patreon.com/Hiiuk'
        }
    };
    // Couleurs d'éléments par agent (contours de portraits harmonisés avec ProxyQG)
    const AGENT_COLORS = {
        Sunbringer: '#38bdf8', Robin: '#f23c8a', Claret: '#3182eb', Roxy: '#4da2f8',
        Dialyn: '#e8a838', Nicole: '#f23c8a', Miyabi: '#7c8cff', 'Nangong Yu': '#f23c8a',
        Yuzuha: '#e8a838', Yixuan: '#c88e34', Lucia: '#f23c8a', Yanagi: '#3182eb',
        Seed: '#3182eb', 'Orphie and Magus': '#f05432', Astra: '#f23c8a', Sunna: '#e8a838',
        Zhao: '#00d5be', Rina: '#3182eb', Caesar: '#e8a838', 'Ye Shunguang': '#e8a838',
        Remielle: '#fba2d0', Norma: '#f05432', Sigrid: '#00d5be', Trigger: '#3182eb',
        Phoenix: '#f05432', Kafka: '#3182eb', Cecilia: '#4da2f8', Hugie: '#00d5be'
    };

    // Métadonnées d'icône et de famille de couleur par spécialisation
    const ROLE_META = {
        Attack:    { icon: 'Attack',  tone: 'is-dps' },
        Attaque:   { icon: 'Attack',  tone: 'is-dps' },
        Anomaly:   { icon: 'Anomaly', tone: 'is-dps' },
        Anomalie:  { icon: 'Anomaly', tone: 'is-dps' },
        Armorer:   { icon: 'Armorer', tone: 'is-dps' },
        Forge:     { icon: 'Armorer', tone: 'is-dps' },
        Rupture:   { icon: 'Rupture', tone: 'is-dps' },
        Stun:      { icon: 'Stun',    tone: 'is-stun' },
        Confusion: { icon: 'Stun',    tone: 'is-stun' },
        Support:   { icon: 'Support', tone: 'is-sup' },
        Soutien:   { icon: 'Support', tone: 'is-sup' },
        Defense:   { icon: 'Defense', tone: 'is-sup' },
        'Défense': { icon: 'Defense', tone: 'is-sup' }
    };

    // Bac à sable "Test libre" du Simulateur de synergie 3/3 (12 agents couvrant les 7 spécialisations)
    const SANDBOX_AGENTS = {
        Sunbringer:         { role: 'Armorer', roleFr: 'Forge',     element: 'Fire',     elemIcon: 'Genesis_Flare.webp', faction: 'None',  condText: 'Confusion, Défense ou Forge',    check: (o) => o.some(a => ['Stun', 'Defense', 'Armorer'].includes(a.role)) },
        Claret:             { role: 'Armorer', roleFr: 'Forge',     element: 'Electric', elemIcon: 'electrique.webp',    faction: 'None',  condText: 'Confusion, Forge ou Électrique', check: (o) => o.some(a => ['Stun', 'Armorer'].includes(a.role) || a.element === 'Electric') },
        Seed:               { role: 'Attack',  roleFr: 'Attaque',   element: 'Electric', elemIcon: 'electrique.webp',    faction: 'Obol',  condText: 'Attaque ou Escouade Obol',       check: (o) => o.some(a => a.role === 'Attack' || a.faction === 'Obol') },
        'Orphie and Magus': { role: 'Attack',  roleFr: 'Attaque',   element: 'Fire',     elemIcon: 'feu.webp',           faction: 'Obol',  condText: 'Soutien, Confusion ou Obol',     check: (o) => o.some(a => ['Support', 'Stun'].includes(a.role) || a.faction === 'Obol') },
        Miyabi:             { role: 'Anomaly', roleFr: 'Anomalie',  element: 'Ice',      elemIcon: 'Frost.webp',         faction: 'Sec6',  condText: 'Soutien ou Anomalie',            check: (o) => o.some(a => ['Support', 'Anomaly'].includes(a.role)) },
        Yixuan:             { role: 'Rupture', roleFr: 'Rupture',   element: 'Ether',    elemIcon: 'Auric_Ink.webp',     faction: 'Yunk',  condText: 'Confusion, Soutien ou Défense',  check: (o) => o.some(a => ['Stun', 'Support', 'Defense'].includes(a.role)) },
        Roxy:               { role: 'Stun',    roleFr: 'Confusion', element: 'Wind',     elemIcon: 'Vent.webp',          faction: 'None',  condText: 'Attaque, Rupture ou Forge',      check: (o) => o.some(a => ['Attack', 'Rupture', 'Armorer'].includes(a.role)) },
        Dialyn:             { role: 'Stun',    roleFr: 'Confusion', element: 'Physical', elemIcon: 'physique.webp',      faction: 'None',  condText: 'Attaque ou Rupture',             check: (o) => o.some(a => ['Attack', 'Rupture'].includes(a.role)) },
        Robin:              { role: 'Defense', roleFr: 'Défense',   element: 'Ether',    elemIcon: 'Ether.webp',         faction: 'None',  condText: 'Forge ou Confusion',             check: (o) => o.some(a => ['Armorer', 'Stun'].includes(a.role)) },
        Lucia:              { role: 'Support', roleFr: 'Soutien',   element: 'Ether',    elemIcon: 'Ether.webp',         faction: 'None',  condText: 'Rupture ou Confusion',           check: (o) => o.some(a => ['Rupture', 'Stun'].includes(a.role)) },
        Yuzuha:             { role: 'Support', roleFr: 'Soutien',   element: 'Physical', elemIcon: 'physique.webp',      faction: 'None',  condText: 'Anomalie ou Physique',           check: (o) => o.some(a => a.role === 'Anomaly' || a.element === 'Physical') },
        Nicole:             { role: 'Support', roleFr: 'Soutien',   element: 'Ether',    elemIcon: 'Ether.webp',         faction: 'Hares', condText: 'Allié Éther',                    check: (o) => o.some(a => a.element === 'Ether') }
    };

    // Glossaire débutant intégré (termes balisés via {{terme}} dans guides.json)
    const DEFAULT_GLOSSARY = {
        'void hunter':       { term: 'Chasseur du Néant (Void Hunter)', def: 'Titre réservé aux agents les plus puissants du jeu, dotés d’un élément amélioré et de mécaniques uniques.' },
        'chasseur du néant': { term: 'Chasseur du Néant (Void Hunter)', def: 'Titre réservé aux agents les plus puissants du jeu, dotés d’un élément amélioré et de mécaniques uniques.' },
        'dps':               { term: 'DPS (Dégâts par seconde)', def: 'Le personnage principal chargé d’infliger la majorité des dégâts de votre équipe.' },
        'box':               { term: 'Box', def: 'L’ensemble des personnages (agents) que vous possédez sur votre compte.' },
        'dot':               { term: 'Dégâts continus (DoT)', def: 'Dégâts qui s’appliquent régulièrement pendant quelques secondes (ex. Brûlure).' },
        'burst':             { term: 'Burst (Pic de dégâts)', def: 'Grosse rafale de dégâts concentrée sur une courte fenêtre, souvent pendant l’étourdissement ou un multiplicateur.' },
        'désordre':          { term: 'Désordre', def: 'Réaction explosive déclenchée quand vous appliquez une seconde anomalie élémentaire sur un ennemi déjà affecté par une autre.' },
        'polychromes':       { term: 'Polychromes', def: 'Monnaie principale du jeu servant à acheter des bandes maîtresses pour invoquer de nouveaux agents.' },
        'endgame':           { term: 'Endgame', def: 'Modes de défi avancés débloqués après l’histoire (Défense de Shiyu, Assaut mortel) offrant des récompenses régulières.' },
        'reset':             { term: 'Reset (Réinitialisation)', def: 'Renouvellement périodique d’un mode de jeu avec de nouveaux ennemis et de nouvelles récompenses à récupérer.' },
        'f2p':               { term: 'F2P (Free-to-Play)', def: 'Façon de jouer sans dépenser d’argent réel, en s’appuyant sur les personnages gratuits et les Polychromes gagnés en jeu.' },
        'stun':              { term: 'Stun / Confusion', def: 'État d’étourdissement déclenché quand la jauge jaune sous les PV ennemis atteint 100 % : le boss ne bouge plus et subit plus de dégâts.' },
        'confusion':         { term: 'Confusion (Stun)', def: 'Spécialisation dédiée à remplir rapidement la jauge jaune d’étourdissement des ennemis.' },
        'anomalie':          { term: 'Anomalie élémentaire', def: 'Effet spécial (Brûlure, Gel, Assaut...) qui se déclenche dès que la jauge circulaire d’un élément atteint 100 % sur l’ennemi.' },
        'réfraction':        { term: 'Réfraction (Refringe)', def: 'Effet unique de l’élément Lumen : une fois 4 segments chargés, la prochaine anomalie alliée inflige des dégâts fortement amplifiés.' },
        'ex':                { term: 'Attaque spéciale EX', def: 'Version renforcée de l’attaque spéciale d’un agent lorsque sa jauge d’énergie est suffisante.' },
        'parade':            { term: 'Soutien défensif (Parade)', def: 'Changement d’agent au moment d’un flash doré ennemi pour parer l’attaque et infliger beaucoup de Confusion.' },
        'bis':               { term: 'BiS (Best-in-Slot)', def: 'Meilleur choix possible pour un emplacement donné (équipe, moteur, disque ou Bangbou).' }
    };

    // État interne du module
    let modalEl = null;
    let scrollEl = null;
    let glossaryPopEl = null;
    let glossaryBackdropEl = null;
    let returnPillEl = null;
    let guidesData = null;
    let dataPromise = null;

    let currentView = 'board'; // 'board' | 'reader' | 'maintenance' | 'error'
    let currentCategory = 'all';
    let searchQuery = '';
    let onlyUnread = false;
    let sortMode = 'course'; // 'course' | 'recent'
    let mobileSearchOpen = false;
    let currentGuideId = null;
    let historyDepth = 0;
    let isSyncingHistory = false;
    let historySyncToken = 0;
    let originalDocTitle = document.title;
    let lastFocusedEl = null;
    let returnContext = null;
    let resetConfirmTimer = null;

    let widgetState = {};
    let sandboxSelection = ['Sunbringer', 'Robin', null];
    let elemViewMode = {};
    let bridgeActiveState = {};
    let shiyuSliderSec = {};
    let quizAnswers = {};
    let seenChapters = new Set();

    let scrollTicking = false;
    let readSet = loadSet(READ_STORAGE_KEY);
    let seenSet = loadSet(SEEN_STORAGE_KEY);
    let progMap = loadMap(PROG_STORAGE_KEY);

    // --- UTILITAIRES ---
    function isAcademieOn() {
        return String(ACADEMIE_STATUS).trim().toLowerCase() === 'on';
    }

    function escapeHTML(str) {
        if (typeof str !== 'string') return str ?? '';
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[tag] || tag));
    }

    function formatFr(str) {
        return escapeHTML(str)
            .replace(/ ([?!:;%»])/g, '&nbsp;$1')
            .replace(/« /g, '«&nbsp;')
            .replace(/(\d) ([%s×])/g, '$1&nbsp;$2');
    }

    // Parseur riche sûr : supporte <strong>/<em> hérités ET **gras**, *italique*, {{terme}} / {{terme|label}}
    function renderRichText(raw) {
        if (!raw) return '';
        let txt = String(raw);
        if (/<\/?(strong|em)\b/i.test(txt)) {
            txt = txt
                .replace(/<strong>([\s\S]*?)<\/strong>/gi, '**$1**')
                .replace(/<em>([\s\S]*?)<\/em>/gi, '*$1*');
        }
        let out = formatFr(txt);
        out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
        out = out.replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (_m, keyRaw, labelRaw) => {
            const key = keyRaw.trim().toLowerCase();
            const label = (labelRaw || keyRaw).trim();
            const entry = getGlossaryEntry(key);
            if (!entry) return `<strong>${label}</strong>`;
            return `<button type="button" class="acd-gloss-term" data-acd-gloss="${escapeHTML(key)}" aria-haspopup="dialog">${label}</button>`;
        });
        return out;
    }

    function getGlossaryEntry(key) {
        const k = String(key || '').trim().toLowerCase();
        if (guidesData?.glossary && guidesData.glossary[k]) return guidesData.glossary[k];
        return DEFAULT_GLOSSARY[k] || null;
    }

    function difficultyClass(diff) {
        const d = String(diff || '').toLowerCase();
        if (d.includes('interm')) return 'is-diff-mid';
        if (d.includes('+')) return 'is-diff-plus';
        return 'is-diff-easy';
    }

    function displayAgentName(key) {
        if (key === 'Sunbringer') return "Dame de l'Aurore";
        if (key === 'Jane') return 'Jane Doe';
        if (key === 'Orphie and Magus') return 'Orphie & Magus';
        return key || '';
    }

    function agentColor(key) {
        return AGENT_COLORS[key] || '#3b415e';
    }

    function deriveBadgeBg(guide) {
        if (guide.badgeColor) return guide.badgeColor;
        const c = guide.accent || '#38bdf8';
        return `linear-gradient(95deg, ${c} 0%, color-mix(in srgb, ${c} 90%, #ffffff) 100%)`;
    }
    function ytThumb(videoId) {
        return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/maxresdefault.jpg`;
    }

    function ytThumbFallback(videoId) {
        return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
    }

    // Détecte aussi le faux placeholder 120×90 renvoyé par YouTube sans erreur HTTP
    function thumbAttrs(videoId, eager = false) {
        const fb = ytThumbFallback(videoId);
        const loadingAttr = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
        return `src="${ytThumb(videoId)}" ${loadingAttr} decoding="async" onload="if(!this.dataset.fb&&this.naturalWidth<=120){this.dataset.fb='1';this.src='${fb}';}" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fb}';}"`;
    }

    function formatTimestamp(sec) {
        const s = Math.max(0, parseInt(sec, 10) || 0);
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function parseMinutes(str) {
        const m = String(str || '').match(/\d+/);
        return m ? parseInt(m[0], 10) : 5;
    }

    function loadSet(key) {
        try {
            const raw = localStorage.getItem(key);
            const arr = raw ? JSON.parse(raw) : [];
            return new Set(Array.isArray(arr) ? arr : []);
        } catch (e) {
            return new Set();
        }
    }

    function saveSet(key, set) {
        try { localStorage.setItem(key, JSON.stringify([...set])); } catch (e) {}
    }

    function loadMap(key) {
        try {
            const raw = localStorage.getItem(key);
            const obj = raw ? JSON.parse(raw) : {};
            return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
        } catch (e) {
            return {};
        }
    }

    function saveMap(key, obj) {
        try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
    }

    function loadGuidesData(forceReload = false) {
        if (guidesData && !forceReload) return Promise.resolve(guidesData);
        if (dataPromise && !forceReload) return dataPromise;
        dataPromise = fetch('./academie/guides.json', { cache: 'no-cache' })
            .then(r => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.json();
            })
            .then(json => {
                guidesData = json;
                syncNewEpisodeDot();
                return guidesData;
            })
            .catch(err => {
                console.error('Erreur chargement academie/guides.json :', err);
                dataPromise = null;
                return null;
            });
        return dataPromise;
    }

    function syncNewEpisodeDot() {
        if (!guidesData) return;
        const hasUnseenNew = (guidesData.guides || []).some(g => g.isNew && !seenSet.has(g.id));
        document.querySelectorAll('.hdr-dock-btn.is-academie').forEach(btn => {
            let dot = btn.querySelector('.acd-nav-new-dot');
            if (hasUnseenNew && !dot) {
                dot = document.createElement('span');
                dot.className = 'acd-nav-new-dot';
                dot.setAttribute('aria-hidden', 'true');
                btn.appendChild(dot);
            } else if (!hasUnseenNew && dot) {
                dot.remove();
            }
        });
    }

    function normalizeSearch(s) {
        return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function chapterDomId(rawId) {
        const s = String(rawId || 'sec');
        return s.startsWith('acd-ch-') ? s : `acd-ch-${s}`;
    }

    // --- ICÔNES SVG INLINE ---
    const ICONS = {
        back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>',
        play: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
        playBig: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;"><path d="M8 5v14l11-7z"/></svg>',
        youtube: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
        discord: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.2a18.2 18.2 0 0 0-5.6 0L8.6 3a19.8 19.8 0 0 0-4.9 1.4C.6 9.1-.2 13.6.2 18a20 20 0 0 0 6.1 3l1.3-2.1a13 13 0 0 1-2-.9l.5-.4a14.2 14.2 0 0 0 11.8 0l.5.4a13 13 0 0 1-2 .9L17.7 21a20 20 0 0 0 6.1-3c.5-5.1-.8-9.6-3.5-13.6zM8 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z"/></svg>',
        twitch: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M4.3 2L2 6.3V20h5v2.5L9.5 20H13l6.5-6.5V2H4.3zm13.2 10.6L14.8 15H11l-2.3 2.3V15H5.5V4h12v8.6zM15 6.8h-1.8v4.8H15V6.8zm-4.2 0H9v4.8h1.8V6.8z"/></svg>',
        patreon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M14.82 2.41C18.78 2.41 22 5.65 22 9.62c0 3.96-3.22 7.18-7.18 7.18-3.95 0-7.17-3.22-7.17-7.18 0-3.97 3.22-7.21 7.17-7.21zM2 21.6h3.5V2.41H2V21.6z"/></svg>',
        x: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.2 2.2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9L1 2.2h7l4.8 6.4 5.4-6.4zm-1.2 17.8h1.9L7.1 4.1H5.1L17 20z"/></svg>',
        clock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        arrowLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
        arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
        arrowUp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>',
        external: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M9 7h8v8"/></svg>',
        sort: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15l5 5 5-5"/><path d="M7 9l5-5 5 5"/></svg>',
        check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        cross: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        book: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
        lock: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
        share: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7a2.5 2.5 0 0 0 0-1.4l7.05-4.11A3 3 0 1 0 15 5a2.9 2.9 0 0 0 .09.7L8.04 9.81a3 3 0 1 0 0 4.38l7.12 4.16a2.9 2.9 0 0 0-.08.65 3 3 0 1 0 2.92-2.92z"/></svg>',
        link: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        reset: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
        layers: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
        users: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        warn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        table: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
        sparkles: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>',
        memo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
    };

    function buildSocialButtons(socials, compact = false) {
        if (!socials) return '';
        const list = [
            socials.youtube ? `<a href="${escapeHTML(socials.youtube)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-yt ${compact ? 'is-icon-only' : ''}" title="Chaîne YouTube de Hiiuk (nouvel onglet)" aria-label="Chaîne YouTube de Hiiuk">${ICONS.youtube}${compact ? '' : '<span>YouTube</span>'}</a>` : '',
            socials.discord ? `<a href="${escapeHTML(socials.discord)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-dc ${compact ? 'is-icon-only' : ''}" title="Serveur Discord de Hiiuk (nouvel onglet)" aria-label="Discord de Hiiuk">${ICONS.discord}${compact ? '' : '<span>Discord</span>'}</a>` : '',
            socials.twitch  ? `<a href="${escapeHTML(socials.twitch)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-tw ${compact ? 'is-icon-only' : ''}" title="Twitch de Hiiuk (nouvel onglet)" aria-label="Twitch de Hiiuk">${ICONS.twitch}${compact ? '' : '<span>Twitch</span>'}</a>` : '',
            socials.patreon ? `<a href="${escapeHTML(socials.patreon)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-pt ${compact ? 'is-icon-only' : ''}" title="Patreon de Hiiuk (nouvel onglet)" aria-label="Patreon de Hiiuk">${ICONS.patreon}${compact ? '' : '<span>Patreon</span>'}</a>` : '',
            socials.twitter ? `<a href="${escapeHTML(socials.twitter)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-x ${compact ? 'is-icon-only' : ''}" title="X (Twitter) de Hiiuk (nouvel onglet)" aria-label="X (Twitter) de Hiiuk">${ICONS.x}${compact ? '' : '<span>X</span>'}</a>` : ''
        ];
        return `<div class="acd-socials ${compact ? 'is-compact' : ''}">${list.join('')}</div>`;
    }

    // --- CRÉATION DU SQUELETTE DOM ---
    function ensureDOM() {
        if (modalEl) return;

        modalEl = document.createElement('div');
        modalEl.id = 'zzz-academie-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.setAttribute('aria-label', 'Académie ProxyQG × Hiiuk');
        modalEl.innerHTML = `
            <div class="acd-bg-grid" aria-hidden="true"></div>
            <header class="acd-topbar">
                <div class="acd-topbar-inner">
                    <div class="acd-topbar-left">
                        <button type="button" class="acd-back-btn" data-acd-back aria-label="Fermer l'Académie" title="Retour (Échap)">
                            ${ICONS.back}
                            <span class="acd-back-label" id="acd-back-label">Fermer</span>
                        </button>
                        <button type="button" class="acd-collab-pill" data-acd-brand-home title="Retour au tableau des cours">
                            <span class="acd-collab-logos">
                                <span class="acd-logo-chip"><img src="assets/Icone/logo-topbar.webp" alt="ProxyQG"></span>
                                <span class="acd-collab-x" aria-hidden="true">×</span>
                                <span class="acd-logo-chip is-hiiuk"><img id="acd-topbar-hiiuk-logo" src="assets/Icone/hiiuk-logo.webp" alt="Hiiuk"></span>
                            </span>
                            <span class="acd-collab-titles">
                                <span class="acd-collab-main">ACADÉMIE <em>PROXY</em></span>
                                <span class="acd-collab-sub" id="acd-topbar-sub">COLLAB • PROXYQG × HIIUK</span>
                            </span>
                        </button>
                        <button type="button" class="acd-mob-search-btn" id="acd-mob-search-btn" data-acd-toggle-mob-search aria-label="Rechercher ou filtrer les cours" aria-expanded="false" title="Rechercher un cours">
                            ${ICONS.search}
                            <span class="acd-mob-search-dot" aria-hidden="true"></span>
                        </button>
                    </div>
                    <nav class="acd-tabs-bar" id="acd-tabs-bar" aria-label="Navigation Académie"></nav>
                </div>
                <div class="acd-read-progress-track" id="acd-progress-track">
                    <div class="acd-read-progress-bar" id="acd-progress-bar"></div>
                </div>
            </header>
            <div class="acd-scroll-body custom-scrollbar" id="acd-scroll-body">
                <div class="acd-container" id="acd-stage"></div>
            </div>
            <button type="button" class="acd-scroll-top-btn" id="acd-scroll-top-btn" data-acd-scroll-top aria-label="Retour en haut" title="Retour en haut">
                ${ICONS.arrowUp}
            </button>
            <div class="acd-gloss-backdrop" id="acd-gloss-backdrop" aria-hidden="true"></div>
            <div class="acd-gloss-popover" id="acd-gloss-popover" role="dialog" aria-hidden="true"></div>
            <div class="acd-memo-overlay" id="acd-memo-overlay" aria-hidden="true"></div>
        `;
        document.body.appendChild(modalEl);
        scrollEl = modalEl.querySelector('#acd-scroll-body');
        glossaryPopEl = modalEl.querySelector('#acd-gloss-popover');
        glossaryBackdropEl = modalEl.querySelector('#acd-gloss-backdrop');

        bindEvents();
    }

    // --- CURSEUR COULISSANT GPU SUR LA TOPBAR + RECENTRAGE MOBILE ---
    function syncTopbarSlider(scrollActiveIntoView = false) {
        const bar = modalEl?.querySelector('#acd-tabs-bar');
        if (!bar) return;
        const active = bar.querySelector('.acd-tab-btn.is-active');
        let slider = bar.querySelector('.acd-tabs-slider');
        if (!active) {
            if (slider) slider.style.opacity = '0';
            return;
        }
        if (!slider) {
            slider = document.createElement('span');
            slider.className = 'acd-tabs-slider';
            slider.setAttribute('aria-hidden', 'true');
            bar.insertBefore(slider, bar.firstChild);
        }
        requestAnimationFrame(() => {
            slider.style.opacity = '1';
            slider.style.width = `${active.offsetWidth}px`;
            slider.style.transform = `translate3d(${active.offsetLeft}px, 0, 0) skewX(-14deg)`;
            if (scrollActiveIntoView && window.innerWidth < 768) {
                try { active.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (e) {}
            }
        });
    }

    function syncMobileSearchBtn() {
        const btn = modalEl?.querySelector('#acd-mob-search-btn');
        if (!btn) return;
        const isBoard = currentView === 'board';
        const hasFilter = Boolean(searchQuery.trim() || onlyUnread || sortMode !== 'course');
        btn.classList.toggle('is-hidden', !isBoard);
        btn.classList.toggle('is-open', isBoard && mobileSearchOpen);
        btn.classList.toggle('has-filter', isBoard && hasFilter);
        btn.setAttribute('aria-expanded', isBoard && mobileSearchOpen ? 'true' : 'false');
    }

    function updateBackLabel(text) {
        const lbl = modalEl?.querySelector('#acd-back-label');
        const btn = modalEl?.querySelector('[data-acd-back]');
        if (lbl) lbl.textContent = text;
        if (btn) btn.setAttribute('aria-label', text === 'Tableau' ? 'Retour au tableau des cours' : "Fermer l'Académie");
    }

    // --- ÉCRANS SPÉCIAUX : SKELETON, MAINTENANCE, ERREUR RÉSEAU ---
    function renderSkeleton() {
        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-skel-hero"></div>
            <div class="acd-cards-grid">
                <div class="acd-skel-card"></div>
                <div class="acd-skel-card"></div>
                <div class="acd-skel-card"></div>
            </div>
        `;
    }

    function renderMaintenance() {
        currentView = 'maintenance';
        currentGuideId = null;
        const collab = guidesData?.collab || FALLBACK_COLLAB;

        updateBackLabel('Fermer');
        syncMobileSearchBtn();
        toggleProgressBar(false);
        hideScrollTop();

        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        if (tabsBar) tabsBar.innerHTML = `<span class="acd-tab-btn is-active" style="cursor:default;">Maintenance</span>`;
        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = 'CALIBRAGE EN COURS • HIIUK';
        syncTopbarSlider();

        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-maint-wrap">
                <div class="acd-maint-card">
                    <div class="acd-hazard-stripe" aria-hidden="true"></div>
                    <div class="acd-maint-inner">
                        <div class="acd-maint-logos">
                            <div class="acd-maint-logo-box"><img src="assets/Icone/logo-topbar.webp" alt="ProxyQG"></div>
                            <span class="acd-maint-x" aria-hidden="true">×</span>
                            <div class="acd-maint-logo-box is-hiiuk"><img src="${escapeHTML(collab.logo)}" alt="Hiiuk"></div>
                        </div>
                        <div class="acd-maint-pill">
                            <span class="acd-maint-pulse" aria-hidden="true"></span>
                            <span>Signal en maintenance</span>
                        </div>
                        <h2 class="acd-maint-title">Académie Proxy en préparation</h2>
                        <p class="acd-maint-desc">
                            Nous préparons de nouveaux cours interactifs en collaboration avec <strong>Hiiuk</strong> pour bien débuter sur Zenless Zone Zero. Retrouvez déjà ses vidéos sur sa chaîne&nbsp;!
                        </p>
                        ${buildSocialButtons(collab.socials)}
                    </div>
                    <div class="acd-hazard-stripe" aria-hidden="true"></div>
                </div>
            </div>
        `;
        if (scrollEl) scrollEl.scrollTop = 0;
    }

    function renderNetworkError() {
        currentView = 'error';
        currentGuideId = null;
        updateBackLabel('Fermer');
        syncMobileSearchBtn();
        toggleProgressBar(false);
        hideScrollTop();

        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        if (tabsBar) tabsBar.innerHTML = '';
        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = 'SIGNAL INTERROMPU';

        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-maint-wrap">
                <div class="acd-maint-card">
                    <div class="acd-maint-inner">
                        <div class="acd-maint-pill is-error">
                            ${ICONS.warn}
                            <span>Signal Inter-Nœud interrompu</span>
                        </div>
                        <h2 class="acd-maint-title">Impossible de charger les cours</h2>
                        <p class="acd-maint-desc">
                            La connexion au fichier des guides a échoué. Vérifiez votre réseau et relancez le chargement.
                        </p>
                        <button type="button" class="acd-btn-primary is-lime" data-acd-retry>
                            ${ICONS.reset}<span>Réessayer</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- RENDU : TABLEAU D'INFORMATIONS (SÉPARATION STRUCTURE / RÉSULTATS) ---
    
    function extractGuideSearchText(g) {
        const parts = [g.title, g.shortDesc, g.categoryLabel, g.difficulty, ...(g.keywords || [])];
        (g.chapters || []).forEach(ch => {
            parts.push(ch.title);
            (ch.blocks || []).forEach(b => {
                if (b.html) parts.push(b.html);
                if (b.text) parts.push(b.text);
                if (b.agents) b.agents.forEach(a => parts.push(a.key, displayAgentName(a.key)));
                if (b.items) b.items.forEach(it => parts.push(it.agent || '', it.spec || '', it.boostedName || ''));
            });
        });
        return normalizeSearch(parts.join(' '));
    }

    function getFilteredGuides() {
        const allGuides = guidesData?.guides || [];
        const q = normalizeSearch(searchQuery.trim());
        let filtered = allGuides.filter(g => {
            if (currentCategory !== 'all' && g.category !== currentCategory) return false;
            if (onlyUnread && readSet.has(g.id)) return false;
            if (q && !extractGuideSearchText(g).includes(q)) return false;
            return true;
        });
        if (sortMode === 'recent') filtered = [...filtered].reverse();
        return filtered;
    }

    function formatResultsCountLabel(count) {
        const isFiltered = Boolean(searchQuery.trim() || onlyUnread || currentCategory !== 'all');
        if (isFiltered) return `${count} ${count > 1 ? 'résultats' : 'résultat'}`;
        return `${count} cours`;
    }

    function buildBoardResultsHTML() {
        const collab = guidesData.collab || FALLBACK_COLLAB;
        const allGuides = guidesData.guides || [];
        const readCount = allGuides.filter(g => readSet.has(g.id)).length;
        const uniquePatches = [...new Set(allGuides.map(g => g.patch).filter(Boolean))];
        const sharedPatch = uniquePatches.length === 1 ? uniquePatches[0] : null;

        const q = normalizeSearch(searchQuery.trim());
        const filtered = getFilteredGuides();

        const upcoming = (guidesData.upcoming || []).filter(u =>
            !q && !onlyUnread && (currentCategory === 'all' || u.category === currentCategory)
        );

        const cardsHTML = filtered.map((g, i) => {
            const isRead = readSet.has(g.id);
            const prog = progMap[g.id] || {};
            const savedPct = isRead ? 100 : Math.min(99, Math.max(0, Number(prog.pct) || 0));
            const isInProgress = !isRead && savedPct > 5;
            const isStartHere = readCount === 0 && !isInProgress && g.episode === '01';
            const showNew = !isRead && !isInProgress && g.isNew && !seenSet.has(g.id);
            const href = `/?academie=${encodeURIComponent(g.id)}`;
            const chapCount = (g.chapters || []).length;
            const delayIdx = Math.min(i, 5);

            // Un seul badge d'état cohérent à droite (Lu > En cours > Débuter > Nouveau)
            let rightBadge = '';
            if (isRead) rightBadge = `<span class="acd-read-chip">${ICONS.check}<span>Lu</span></span>`;
            else if (isInProgress) rightBadge = `<span class="acd-inprog-chip">En cours • ${savedPct}&nbsp;%</span>`;
            else if (isStartHere) rightBadge = '<span class="acd-start-tag">Débuter</span>';
            else if (showNew) rightBadge = '<span class="acd-new-tag">Nouveau</span>';

            const ctaText = isRead ? 'Revoir' : (isInProgress ? 'Reprendre' : 'Lire');
            const ctaCls = isInProgress ? 'is-resume' : (isRead ? 'is-revisit' : '');

            return `
            <a href="${href}"
                class="acd-card ${isRead ? 'is-read' : ''}"
                data-acd-open="${escapeHTML(g.id)}"
                style="--acd-i:${delayIdx}; --card-accent:${escapeHTML(g.accent || '#38bdf8')}; --card-badge-bg:${escapeHTML(deriveBadgeBg(g))};">
                <div class="acd-card-sheen" aria-hidden="true"></div>
                <div class="acd-card-topbar">
                    <span class="acd-cat-pill">
                        <span class="acd-cat-dot">${escapeHTML(g.episode)}</span>
                        <span>${escapeHTML(g.categoryLabel)}</span>
                    </span>
                    <div class="acd-card-top-right">${rightBadge}</div>
                </div>
                <div class="acd-card-media">
                    <img class="acd-card-thumb"
                         ${thumbAttrs(g.videoId, i < 3)}
                         alt="${escapeHTML(g.title)}">
                    ${(isRead || isInProgress) ? `
                        <div class="acd-card-resume-bar ${isRead ? 'is-complete' : ''}" title="${isRead ? 'Cours terminé' : `Lu à ${savedPct} %`}">
                            <span style="width:${isRead ? 100 : savedPct}%;"></span>
                        </div>` : ''}
                </div>
                <div class="acd-card-body">
                    <div class="acd-card-info-strip">
                        <span class="acd-dur-item" title="Durée de la vidéo YouTube">${ICONS.play}<span>Vidéo ${escapeHTML(g.videoDuration)}</span></span>
                        <span class="acd-dur-dot" aria-hidden="true">•</span>
                        <span class="acd-dur-item" title="Temps de lecture estimé">${ICONS.book}<span>Lecture ${escapeHTML(g.readTime)}</span></span>
                    </div>
                    <h3 class="acd-card-title">${formatFr(g.title)}</h3>
                    <p class="acd-card-desc">${formatFr(g.shortDesc)}</p>
                    <div class="acd-card-footer">
                        <div class="acd-card-meta-chips">
                            ${!sharedPatch && g.patch ? `<span class="acd-meta-chip">v${escapeHTML(g.patch)}</span>` : ''}
                            <span class="acd-meta-chip ${difficultyClass(g.difficulty)}">${escapeHTML(g.difficulty)}</span>
                            <span class="acd-meta-chip">${chapCount} chap.</span>
                        </div>
                        <span class="acd-card-cta ${ctaCls}">
                            <span>${ctaText}</span>
                            ${ICONS.arrowRight}
                        </span>
                    </div>
                </div>
            </a>`;
        }).join('');

        const emptyStateHTML = `
            <div class="acd-empty-state">
                <p class="acd-empty-title">Aucun cours trouvé</p>
                <p class="acd-empty-desc">Essayez un autre mot-clé ou réinitialisez les filtres actifs.</p>
                <button type="button" class="acd-btn-secondary acd-empty-reset" data-acd-reset-filters>
                    ${ICONS.reset}<span>Afficher tous les cours</span>
                </button>
            </div>
        `;

        const upcomingSectionHTML = upcoming.length ? `
            <section class="acd-upcoming-section" aria-label="Prochains cours à venir">
                <div class="acd-upcoming-head">
                    <span class="acd-upcoming-title-bar">
                        <span class="acd-hero-dot is-muted" aria-hidden="true"></span>
                        <span>Prochains cours sur la chaîne</span>
                    </span>
                    ${(collab.socials?.playlist || collab.socials?.youtube) ? `
                        <a href="${escapeHTML(collab.socials.playlist || collab.socials.youtube)}" target="_blank" rel="noopener noreferrer" class="acd-upcoming-yt-link">
                            ${ICONS.youtube}<span>Suivre la série sur YouTube</span>${ICONS.arrowRight}
                        </a>` : ''}
                </div>
                <div class="acd-upcoming-grid">
                    ${upcoming.map(u => `
                        <div class="acd-upcoming-card">
                            <div class="acd-upcoming-ico" aria-hidden="true">${ICONS.lock}</div>
                            <div class="acd-upcoming-info">
                                <div class="acd-upcoming-ep">
                                    <span class="acd-ep-num">EP. ${escapeHTML(u.episode)}</span>
                                    <span class="acd-upcoming-soon">À venir</span>
                                </div>
                                <h3 class="acd-upcoming-name">${formatFr(u.title)}</h3>
                                <p class="acd-upcoming-desc">${formatFr(u.shortDesc)}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>
        ` : '';

        return `
            ${filtered.length
                ? `<section class="acd-cards-grid" aria-label="Liste des cours débutants">${cardsHTML}</section>`
                : emptyStateHTML}
            ${upcomingSectionHTML}
        `;
    }

    // Met à jour uniquement la grille sans reconstruire l'input recherche (zéro fermeture du clavier sur mobile)
    function refreshBoardResultsOnly() {
        const resEl = modalEl?.querySelector('#acd-board-results');
        if (!resEl || !guidesData) return;
        resEl.innerHTML = buildBoardResultsHTML();

        const clearBtn = modalEl.querySelector('[data-acd-clear-search]');
        if (clearBtn) clearBtn.classList.toggle('is-hidden', !searchQuery);

        const unreadBtn = modalEl.querySelector('[data-acd-toggle-unread]');
        if (unreadBtn) {
            unreadBtn.classList.toggle('is-active', onlyUnread);
            unreadBtn.setAttribute('aria-pressed', onlyUnread ? 'true' : 'false');
        }

        const sortBtn = modalEl.querySelector('[data-acd-toggle-sort] span');
        if (sortBtn) {
            const total = (guidesData.guides || []).length;
            sortBtn.textContent = sortMode === 'course'
                ? `Parcours 01 → ${String(total).padStart(2, '0')}`
                : 'Plus récents';
        }

        const countEl = modalEl.querySelector('#acd-results-count');
        if (countEl) countEl.textContent = formatResultsCountLabel(getFilteredGuides().length);

        const heroEl = modalEl.querySelector('.acd-hero-strip');
        if (heroEl) heroEl.classList.toggle('is-filtering', Boolean(searchQuery.trim()));

        syncMobileSearchBtn();
    }

    function renderBoard(animate = true) {
        if (!guidesData) return;
        currentView = 'board';
        currentGuideId = null;
        document.title = 'Académie × Hiiuk — ProxyQG';
        updateBackLabel('Fermer');
        toggleProgressBar(false);
        hideScrollTop();
        closeGlossary();
        closeMemo();

        const collab = guidesData.collab || FALLBACK_COLLAB;
        const logoImg = modalEl.querySelector('#acd-topbar-hiiuk-logo');
        if (logoImg && collab.logo) logoImg.src = collab.logo;
        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = 'BIEN DÉBUTER • HIIUK';

        const allGuides = guidesData.guides || [];
        const cats = guidesData.categories || [];

        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        tabsBar.innerHTML = cats.map(cat => {
            const count = cat.id === 'all'
                ? allGuides.length
                : allGuides.filter(g => g.category === cat.id).length;
            const labelHTML = cat.id === 'all'
                ? `<span class="acd-lbl-desk">${escapeHTML(cat.label)}</span><span class="acd-lbl-mob">Tous</span>`
                : `<span>${escapeHTML(cat.label)}</span>`;
            return `
            <button type="button"
                data-acd-cat="${escapeHTML(cat.id)}"
                class="acd-tab-btn ${currentCategory === cat.id ? 'is-active' : ''}">
                ${labelHTML}
                <span class="acd-tab-count">${count}</span>
            </button>`;
        }).join('');
        syncTopbarSlider(!animate);

        const readCount = allGuides.filter(g => readSet.has(g.id)).length;
        const unreadCount = Math.max(0, allGuides.length - readCount);
        const allDone = allGuides.length > 0 && readCount === allGuides.length;
        const inProgressGuide = allGuides.find(g => !readSet.has(g.id) && (Number(progMap[g.id]?.pct) || 0) > 5) || null;
        const hasAnyProgress = readCount > 0 || Boolean(inProgressGuide);
        const targetGuide = inProgressGuide || allGuides.find(g => !readSet.has(g.id)) || allGuides[0] || null;
        const totalMin = allGuides.reduce((sum, g) => sum + parseMinutes(g.readTime), 0);
        const latestPatch = allGuides
            .map(g => g.patch)
            .filter(Boolean)
            .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0] || null;

        let ctaMain = '';
        let ctaCtx = '';
        if (targetGuide) {
            if (inProgressGuide) {
                const p = Math.min(99, Math.max(1, Number(progMap[inProgressGuide.id]?.pct) || 0));
                ctaMain = `Reprendre Ép. ${inProgressGuide.episode}`;
                ctaCtx = `— ${inProgressGuide.categoryLabel} (${p}\u00A0%)`;
            } else if (allDone) {
                ctaMain = `Revoir l'Ép. ${allGuides[0].episode}`;
                ctaCtx = '— Parcours terminé';
            } else if (readCount === 0) {
                ctaMain = `Commencer l'Ép. ${targetGuide.episode}`;
                ctaCtx = `— ${targetGuide.categoryLabel}`;
            } else {
                ctaMain = `Continuer Ép. ${targetGuide.episode}`;
                ctaCtx = `— ${targetGuide.categoryLabel}`;
            }
        }

        const heroTitleHTML = formatFr(collab.seriesTitle).replace(
            /(Zenless Zone Zero)/i,
            '<span class="acd-hero-title-accent">$1</span>'
        );

        const segsHTML = allGuides.map(g => {
            const isRead = readSet.has(g.id);
            const pct = isRead ? 100 : Math.min(99, Math.max(0, Number(progMap[g.id]?.pct) || 0));
            const isInProg = !isRead && pct > 5;
            const stateTxt = isRead ? 'Terminé' : (isInProg ? `En cours • ${pct} %` : 'À découvrir');
            const fillStyle = isRead
                ? 'width:100%;'
                : (isInProg ? `width:${pct}%;background:${escapeHTML(g.accent || '#38bdf8')};` : 'width:0%;');
            return `
                <button type="button"
                    class="acd-dock-seg ${isRead ? 'is-done' : (isInProg ? 'is-inprog' : '')}"
                    data-acd-open="${escapeHTML(g.id)}"
                    title="Ép. ${escapeHTML(g.episode)} — ${escapeHTML(g.title)} (${stateTxt})"
                    aria-label="Épisode ${escapeHTML(g.episode)} : ${escapeHTML(g.title)}, ${stateTxt}">
                    <span class="acd-dock-seg-fill" style="${fillStyle}"></span>
                </button>`;
        }).join('');

        const hasActiveToolbar = Boolean(searchQuery.trim() || onlyUnread || sortMode !== 'course');
        if (hasActiveToolbar) mobileSearchOpen = true;
        syncMobileSearchBtn();

        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-view-wrap ${animate ? 'is-anim' : ''}">
                <section class="acd-hero-strip ${readCount > 0 ? 'is-compact' : ''} ${searchQuery.trim() ? 'is-filtering' : ''}" aria-labelledby="acd-hero-title">
                    <div class="acd-hero-left">
                        <div class="acd-hero-head">
                            <div class="acd-hero-emblem">
                                <img src="${escapeHTML(collab.logo)}" alt="${escapeHTML(collab.creator)}" width="52" height="52">
                            </div>
                            <div class="acd-hero-head-text">
                                <div class="acd-hero-kicker">
                                    <span class="acd-hero-summary-tag">${allGuides.length}&nbsp;cours • ~${totalMin}&nbsp;min<span class="acd-lbl-desk"> • Quiz &amp; simulateurs</span></span>
                                    ${latestPatch ? `<span class="acd-hero-patch">Patch ${escapeHTML(latestPatch)}</span>` : ''}
                                </div>
                                <h2 class="acd-hero-title" id="acd-hero-title">${heroTitleHTML}</h2>
                            </div>
                        </div>
                        ${collab.tagline ? `<p class="acd-hero-desc">${formatFr(collab.tagline)}</p>` : ''}
                        <div class="acd-hero-cta-row">
                            ${targetGuide ? `
                                <button type="button" class="acd-btn-primary is-lime acd-hero-cta" data-acd-open="${escapeHTML(targetGuide.id)}">
                                    <span class="acd-hero-cta-txt">
                                        <strong>${escapeHTML(ctaMain)}</strong>
                                        ${ctaCtx ? `<span class="acd-hero-cta-ctx">${escapeHTML(ctaCtx)}</span>` : ''}
                                    </span>
                                    ${ICONS.arrowRight}
                                </button>` : ''}
                            <button type="button" class="acd-btn-secondary acd-hero-share" data-acd-share-board title="Copier le lien de l'Académie" aria-label="Partager l'Académie">
                                ${ICONS.share}<span class="acd-share-lbl">Partager</span>
                            </button>
                        </div>
                    </div>

                    <div class="acd-hero-dock">
                        <div class="acd-dock-prog">
                            <div class="acd-dock-prog-head">
                                <span class="acd-dock-label">Ta progression</span>
                                <div class="acd-dock-prog-right">
                                    <strong class="acd-dock-count ${allDone ? 'is-done' : ''}">${readCount} / ${allGuides.length}${allDone ? ' • Terminé' : ''}</strong>
                                    ${hasAnyProgress ? `
                                        <button type="button" class="acd-icon-ghost-btn is-xs" data-acd-reset-progress title="Réinitialiser la progression" aria-label="Réinitialiser la progression">
                                            ${ICONS.reset}
                                        </button>` : ''}
                                </div>
                            </div>
                            <div class="acd-dock-segs" role="group" aria-label="Progression : ${readCount} sur ${allGuides.length} cours terminés">${segsHTML}</div>
                        </div>
                        <div class="acd-dock-socials">
                            <span class="acd-dock-label">Suivre ${escapeHTML(collab.creator)}</span>
                            ${buildSocialButtons(collab.socials)}
                        </div>
                    </div>
                </section>

                <div class="acd-board-toolbar ${mobileSearchOpen ? 'is-mob-open' : ''}" id="acd-board-toolbar">
                    <div class="acd-search-box">
                        <span class="acd-search-ico" aria-hidden="true">${ICONS.search}</span>
                        <input type="search" id="acd-board-search" class="acd-search-input" value="${escapeHTML(searchQuery)}" placeholder="Rechercher un cours, agent, terme..." enterkeyhint="search" autocomplete="off">
                        <button type="button" class="acd-search-clear ${searchQuery ? '' : 'is-hidden'}" data-acd-clear-search aria-label="Effacer la recherche">${ICONS.cross}</button>
                    </div>
                    <div class="acd-toolbar-actions">
                        <span class="acd-results-count" id="acd-results-count" aria-live="polite">${formatResultsCountLabel(getFilteredGuides().length)}</span>
                        ${readCount > 0 ? `
                            <button type="button" class="acd-tool-pill ${onlyUnread ? 'is-active' : ''}" data-acd-toggle-unread aria-pressed="${onlyUnread ? 'true' : 'false'}">
                                <span>Non lus (${unreadCount})</span>
                            </button>` : ''}
                        <button type="button" class="acd-tool-pill" data-acd-toggle-sort title="Changer l'ordre d'affichage">
                            ${ICONS.sort}<span>${sortMode === 'course' ? 'Parcours 01 → ' + String(allGuides.length).padStart(2, '0') : 'Plus récents'}</span>
                        </button>
                    </div>
                </div>

                <div id="acd-board-results">${buildBoardResultsHTML()}</div>
            </div>
        `;

        if (scrollEl && animate) scrollEl.scrollTop = 0;
    }

    // --- RENDU DES BLOCS PÉDAGOGIQUES DU LECTEUR ---
    function renderBlock(block, guide, chIdx, blkIdx) {
        const wKey = `${chIdx}-${blkIdx}`;
        switch (block.type) {
            case 'text':
                return `<p class="acd-prose">${renderRichText(block.html || block.text || '')}</p>`;

            case 'callout': {
                const tone = ['lime', 'amber', 'info'].includes(block.tone) ? block.tone : 'lime';
                const formulaHTML = Array.isArray(block.formula) && block.formula.length
                    ? `<div class="acd-formula-row">${block.formula.map((f, idx, arr) => `
                        <span class="acd-formula-pill" style="--fm-col:${escapeHTML(f.color || '#38bdf8')};">
                            ${f.icon ? `<img src="assets/Rôles/${escapeHTML(f.icon)}.webp" alt="" loading="lazy">` : ''}
                            <span>${escapeHTML(f.label)}</span>
                        </span>${idx < arr.length - 1 ? '<span class="acd-formula-plus" aria-hidden="true">+</span>' : ''}`).join('')}</div>`
                    : '';
                return `
                <div class="acd-callout is-${tone}">
                    ${block.label ? `<div class="acd-callout-label">${escapeHTML(block.label)}</div>` : ''}
                    ${block.title ? `<div class="acd-callout-title">${formatFr(block.title)}</div>` : ''}
                    ${formulaHTML}
                    <p class="acd-callout-text">${renderRichText(block.text)}</p>
                </div>`;
            }

            case 'objectives': {
                const items = (block.items || []).map(it =>
                    `<li><span class="acd-obj-ico" aria-hidden="true">${ICONS.check}</span><span>${renderRichText(it)}</span></li>`
                ).join('');
                return `
                <div class="acd-objectives-card">
                    <div class="acd-strip-title">${escapeHTML(block.title || 'Ce que vous allez apprendre')}</div>
                    <ul class="acd-objectives-list">${items}</ul>
                </div>`;
            }

            case 'takeaways': {
                const items = (block.items || []).map((it, i) => `
                    <div class="acd-takeaway-item">
                        <span class="acd-takeaway-num">${String(i + 1).padStart(2, '0')}</span>
                        <span>${renderRichText(it)}</span>
                    </div>
                `).join('');
                return `
                <div class="acd-takeaways-card">
                    <div class="acd-strip-title">${escapeHTML(block.title || "L'essentiel à retenir")}</div>
                    <div class="acd-takeaways-list">${items}</div>
                </div>`;
            }

            case 'mistakes': {
                const items = (block.items || []).map(it => `
                    <div class="acd-mistake-card">
                        <div class="acd-mistake-head">
                            <span class="acd-mistake-ico" aria-hidden="true">${ICONS.cross}</span>
                            <strong>${formatFr(it.bad)}</strong>
                        </div>
                        <p class="acd-mistake-fix">
                            <span class="acd-mistake-ok" aria-hidden="true">${ICONS.check}</span>
                            <span>${renderRichText(it.fix)}</span>
                        </p>
                    </div>
                `).join('');
                return `
                <div class="acd-mistakes-wrap">
                    <div class="acd-strip-title">${escapeHTML(block.title || 'Erreurs de débutant à éviter')}</div>
                    <div class="acd-mistakes-grid">${items}</div>
                </div>`;
            }

            case 'crossLink': {
                const target = (guidesData?.guides || []).find(g => g.id === block.guideId);
                if (!target) return '';
                return `
                <button type="button" class="acd-cross-link" data-acd-open="${escapeHTML(target.id)}" ${block.chapterId ? `data-acd-target-ch="${escapeHTML(block.chapterId)}"` : ''}>
                    <span class="acd-ep-num">EP. ${escapeHTML(target.episode)}</span>
                    <span class="acd-cross-copy">
                        <strong>${formatFr(block.label || target.title)}</strong>
                        ${block.desc ? `<span>${formatFr(block.desc)}</span>` : ''}
                    </span>
                    <span class="acd-chip-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
                </button>`;
            }

            case 'agentStrip': {
                const cleanTitle = String(block.title || '').replace(/\s*\(cliquables[^)]*\)/i, '').trim();
                const chips = (block.agents || []).map(a => {
                    const name = displayAgentName(a.key);
                    const col = agentColor(a.key);
                    return `
                    <button type="button" class="acd-agent-chip" data-acd-agent="${escapeHTML(a.key)}" title="Ouvrir le guide de build de ${escapeHTML(name)}">
                        <img src="assets/Agents/${escapeHTML(a.key)}.webp" alt="${escapeHTML(name)}" style="border-color:${col}80;" loading="lazy" decoding="async">
                        <span class="acd-agent-chip-copy">
                            <span class="acd-agent-chip-name">${escapeHTML(name)}</span>
                            <span class="acd-agent-chip-note">${formatFr(a.note || '')}</span>
                        </span>
                        <span class="acd-chip-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
                    </button>`;
                }).join('');
                return `
                <div>
                    ${cleanTitle ? `<div class="acd-strip-title">${escapeHTML(cleanTitle)}</div>` : ''}
                    <div class="acd-agent-strip">${chips}</div>
                </div>`;
            }

            case 'roleGroups': {
                const groupsHTML = (block.groups || []).map((g, idx) => {
                    const cleanTitle = String(g.title || '').replace(/^\d+\.\s*/, '');
                    const m = cleanTitle.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
                    const mainTitle = m ? m[1].trim() : cleanTitle;
                    const subTitle = m ? m[2].trim() : '';
                    const roles = g.roles || [];
                    const countLbl = `${roles.length} ${roles.length > 1 ? 'spés' : 'spé'}`;

                    return `
                    <div class="acd-role-group" style="--rg-accent:${escapeHTML(g.accent || '#d7f70c')};">
                        <div class="acd-role-head">
                            <span class="acd-role-num">0${idx + 1}</span>
                            <div class="acd-role-titles">
                                <h4>${formatFr(mainTitle)}</h4>
                                ${subTitle ? `<span class="acd-role-sub">${formatFr(subTitle)}</span>` : ''}
                            </div>
                            <span class="acd-role-count">${countLbl}</span>
                        </div>
                        <p class="acd-role-desc">${renderRichText(g.desc)}</p>
                        ${g.details ? `<ul class="acd-role-details">${g.details.map(d => `<li>${renderRichText(d)}</li>`).join('')}</ul>` : ''}
                        <div class="acd-role-pills-wrap">
                            <span class="acd-role-pills-kicker">Filtrer sur ProxyQG</span>
                            <div class="acd-role-pills ${roles.length === 1 ? 'is-single' : ''}">
                                ${roles.map(r => `
                                    <button type="button" class="acd-role-pill" data-acd-role-filter="${escapeHTML(r.key)}" title="${escapeHTML(r.hint || `Voir les agents ${r.label} sur ProxyQG`)}">
                                        <img src="assets/Rôles/${escapeHTML(r.key)}.webp" alt="" loading="lazy">
                                        <span>${escapeHTML(r.label)}</span>
                                        <span class="acd-role-pill-arr" aria-hidden="true">${ICONS.external}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>`;
                }).join('');
                return `<div class="acd-role-groups">${groupsHTML}</div>`;
            }

            case 'synergySim':
                return `<div class="acd-interactive-box" data-acd-widget="synergySim" data-acd-ch="${chIdx}" data-acd-blk="${blkIdx}">${renderSynergySimInner(block, widgetState[wKey] || 0)}</div>`;

            case 'supportMatrix': {
                const cards = (block.items || []).map(it => {
                    const mainName = displayAgentName(it.agent);
                    const altsHTML = (it.alts && it.alts.length)
                        ? `<div class="acd-support-alts">
                               <span class="acd-alts-label">Alternatives :</span>
                               ${it.alts.map(ak => `
                                   <button type="button" class="acd-alt-btn" data-acd-agent="${escapeHTML(ak)}" title="Voir le build de ${escapeHTML(displayAgentName(ak))}">
                                       <img src="assets/Agents/${escapeHTML(ak)}.webp" alt="" loading="lazy">
                                       <span>${escapeHTML(displayAgentName(ak))}</span>
                                   </button>
                               `).join('')}
                           </div>`
                        : '';
                    return `
                    <div class="acd-support-card" style="--sp-accent:${escapeHTML(it.accent || '#d7f70c')};">
                        <div class="acd-support-spec">
                            <img src="assets/Rôles/${escapeHTML(it.roleIcon)}.webp" alt="" loading="lazy">
                            <span>Pour ${escapeHTML(it.spec)}</span>
                        </div>
                        <button type="button" class="acd-support-main" data-acd-agent="${escapeHTML(it.agent)}" title="Ouvrir le guide de ${escapeHTML(mainName)}">
                            <img src="assets/Agents/${escapeHTML(it.agent)}.webp" alt="${escapeHTML(mainName)}" loading="lazy">
                            <span class="acd-agent-chip-copy">
                                <span class="acd-agent-chip-name">${escapeHTML(mainName)}</span>
                                <span class="acd-agent-chip-note is-bright">${formatFr(it.verdict)}</span>
                            </span>
                            <span class="acd-chip-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
                        </button>
                        ${altsHTML}
                    </div>`;
                }).join('');
                return `<div class="acd-support-grid">${cards}</div>`;
            }

            case 'bridgeDiagram': {
                const isActive = bridgeActiveState[wKey] !== false;
                return `<div class="acd-bridge-box" data-acd-widget="bridgeDiagram" data-acd-ch="${chIdx}" data-acd-blk="${blkIdx}">${renderBridgeInner(block, isActive)}</div>`;
            }

            case 'teamShowcase': {
                const cards = (block.teams || []).map(tm => `
                    <div class="acd-team-card" style="--tm-accent:${escapeHTML(tm.accent || '#d7f70c')};">
                        <div class="acd-team-head">
                            <h4>${formatFr(tm.title)}</h4>
                            <span class="acd-team-tag">${escapeHTML(tm.tag)}</span>
                        </div>
                        <div class="acd-team-avatars">
                            ${(tm.members || []).map((mk, mIdx, arr) => {
                                const nm = displayAgentName(mk);
                                const col = agentColor(mk);
                                const plus = mIdx < arr.length - 1 ? '<span class="acd-team-plus" aria-hidden="true">+</span>' : '';
                                return `
                                <button type="button" class="acd-team-mini-member" data-acd-agent="${escapeHTML(mk)}" title="Voir le build de ${escapeHTML(nm)}">
                                    <img src="assets/Agents/${escapeHTML(mk)}.webp" alt="${escapeHTML(nm)}" style="border-color:${col};" loading="lazy">
                                    <span>${escapeHTML(nm)}</span>
                                </button>${plus}`;
                            }).join('')}
                        </div>
                        <p class="acd-prose is-compact">${renderRichText(tm.note)}</p>
                    </div>
                `).join('');
                return `<div class="acd-teams-grid">${cards}</div>`;
            }

            case 'boostedElements': {
                const cards = (block.items || []).map(it => {
                    const nm = displayAgentName(it.agent);
                    const sameIcon = it.boostedIcon === it.baseIcon;
                    return `
                    <button type="button" class="acd-boosted-card" data-acd-agent="${escapeHTML(it.agent)}" style="--el-col:${escapeHTML(it.color || '#38bdf8')};" title="Voir le build de ${escapeHTML(nm)}">
                        <img class="acd-boosted-avatar" src="assets/Agents/${escapeHTML(it.agent)}.webp" alt="${escapeHTML(nm)}" loading="lazy">
                        <span class="acd-agent-chip-copy">
                            <span class="acd-agent-chip-name">${escapeHTML(nm)}</span>
                            <span class="acd-boosted-flow">
                                <span class="acd-el-pill is-boosted" style="--pill-col:${escapeHTML(it.color)};">
                                    <img src="assets/Icone/${escapeHTML(it.boostedIcon)}" alt="" class="${sameIcon ? 'is-frost-glow' : ''}">
                                    <span>${escapeHTML(it.boostedName)}</span>
                                </span>
                                <span class="acd-flow-arrow" aria-hidden="true">→</span>
                                <span class="acd-el-pill">
                                    <img src="assets/Icone/${escapeHTML(it.baseIcon)}" alt="">
                                    <span>${escapeHTML(it.baseName)}</span>
                                </span>
                            </span>
                        </span>
                        <span class="acd-chip-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
                    </button>`;
                }).join('');
                return `<div class="acd-boosted-grid">${cards}</div>`;
            }

            case 'anomalyGauge':
                return `
                <div class="acd-visual-schema">
                    <div class="acd-schema-enemy">
                        <div class="acd-schema-hp-wrap">
                            <span class="acd-schema-label">Barre de PV ennemie</span>
                            <div class="acd-schema-hp-bar"><span></span></div>
                        </div>
                        <div class="acd-schema-ring-wrap">
                            <div class="acd-schema-ring" style="--ring-col:#f05432;">
                                <img src="assets/Icone/feu.webp" alt="Feu">
                            </div>
                            <span class="acd-schema-pct">100&nbsp;%</span>
                        </div>
                        <span class="acd-flow-arrow" aria-hidden="true">→</span>
                        <span class="acd-proc-badge" style="--proc-col:#f05432;">BRÛLURE&nbsp;!</span>
                    </div>
                    <p class="acd-schema-caption">${renderRichText(block.caption || 'Chaque coup élémentaire remplit le cercle à droite de la barre de PV ennemie. À **100 %**, l’anomalie se déclenche automatiquement !')}</p>
                </div>`;

            case 'lumenSegments':
                return `
                <div class="acd-visual-schema">
                    <div class="acd-lumen-row">
                        <div class="acd-lumen-dial" aria-label="4 segments de Lumen">
                            <span class="acd-lumen-seg is-1"></span>
                            <span class="acd-lumen-seg is-2"></span>
                            <span class="acd-lumen-seg is-3"></span>
                            <span class="acd-lumen-seg is-4"></span>
                            <img src="assets/Icone/Lumiflux.webp" alt="Lumen">
                        </div>
                        <span class="acd-lumen-op">+</span>
                        <div class="acd-schema-ring" style="--ring-col:#f05432;">
                            <img src="assets/Icone/feu.webp" alt="Élément allié">
                        </div>
                        <span class="acd-flow-arrow" aria-hidden="true">→</span>
                        <span class="acd-proc-badge" style="--proc-col:#fba2d0;">RÉFRACTION (REFRINGE)</span>
                    </div>
                    <p class="acd-schema-caption">${renderRichText(block.caption || 'Chargez les **4 segments** de Lumen via les déclencheurs de Remielle, puis appliquez l’anomalie copiée pour déclencher **Réfraction**.')}</p>
                </div>`;

            case 'shiyuPath':
                return `
                <div class="acd-visual-schema acd-shiyu-path-card">
                    <div class="acd-path-block">
                        <div class="acd-path-kicker">Accès en jeu</div>
                        <ol class="acd-path-steps">
                            <li class="acd-path-step">
                                <span class="acd-path-num">01</span>
                                <span class="acd-path-txt">Carte</span>
                            </li>
                            <li class="acd-path-sep" aria-hidden="true">${ICONS.arrowRight}</li>
                            <li class="acd-path-step">
                                <span class="acd-path-num">02</span>
                                <span class="acd-path-txt">Avant-poste Scott</span>
                            </li>
                            <li class="acd-path-sep" aria-hidden="true">${ICONS.arrowRight}</li>
                            <li class="acd-path-step is-accent">
                                <span class="acd-path-num">03</span>
                                <span class="acd-path-txt">Défense de Shiyu</span>
                            </li>
                        </ol>
                    </div>
                    <div class="acd-rewards-block">
                        <div class="acd-path-kicker">Récompenses à la clé</div>
                        <div class="acd-rewards-row">
                            <span class="acd-reward-chip is-poly">Polychromes</span>
                            <span class="acd-reward-chip is-denny">Denny</span>
                            <span class="acd-reward-chip is-mats">Matériaux</span>
                        </div>
                    </div>
                </div>`;

            case 'elementLab':
                return `<div class="acd-interactive-box" data-acd-widget="elementLab" data-acd-ch="${chIdx}" data-acd-blk="${blkIdx}">${renderElementLabInner(block, guide, widgetState[wKey] || 0, wKey)}</div>`;

            case 'stepsRow': {
                const cards = (block.steps || []).map(s => `
                    <div class="acd-step-card">
                        <span class="acd-step-num-pill">${escapeHTML(s.num)}</span>
                        <h4>${formatFr(s.title)}</h4>
                        <p>${renderRichText(s.desc)}</p>
                    </div>
                `).join('');
                return `<div class="acd-steps-row">${cards}</div>`;
            }

            case 'shiyuNodes':
                return `<div class="acd-interactive-box" data-acd-widget="shiyuNodes" data-acd-ch="${chIdx}" data-acd-blk="${blkIdx}">${renderShiyuNodesInner(block, guide, widgetState[wKey] || 0)}</div>`;

            case 'shiyuScoreWidget':
                return `<div class="acd-interactive-box" data-acd-widget="shiyuScoreWidget" data-acd-ch="${chIdx}" data-acd-blk="${blkIdx}">${renderShiyuScoreInner(block, shiyuSliderSec[wKey] ?? 10)}</div>`;

            case 'quiz':
                return `<div class="acd-interactive-box acd-quiz-box" data-acd-widget="quiz" data-acd-ch="${chIdx}" data-acd-blk="${blkIdx}">${renderQuizInner(block, wKey)}</div>`;

            default:
                return '';
        }
    }

    // --- WIDGET 1 : SIMULATEUR DE SYNERGIE 3/3 (+ TEST LIBRE) ---
    function renderRoleTagHTML(roleLabel, agentKey = null) {
        const meta = ROLE_META[roleLabel] || { icon: 'Attack', tone: 'is-dps' };
        const elemIcon = agentKey && SANDBOX_AGENTS[agentKey]?.elemIcon;
        return `
            <span class="acd-sim-role-row">
                <span class="acd-sim-role-tag ${meta.tone}"><img src="assets/Rôles/${meta.icon}.webp" alt="" loading="lazy"><span>${escapeHTML(roleLabel)}</span></span>
                ${elemIcon ? `<img class="acd-sim-elem-ico" src="assets/Icone/${escapeHTML(elemIcon)}" alt="" loading="lazy">` : ''}
            </span>`;
    }

    function formatSimCondHTML(raw) {
        const clean = String(raw || '').replace(/\s*[✓✗]\s*$/, '').trim();
        const m = clean.match(/^(Veut|Demande)\s*:\s*(.+)$/i);
        if (!m) return formatFr(clean);
        return `<span class="acd-cond-lbl">${escapeHTML(m[1])}&nbsp;:</span> <span>${formatFr(m[2])}</span>`;
    }

    function renderSimPipsHTML(states) {
        return `<div class="acd-sim-pips" aria-hidden="true">${[0, 1, 2].map(i => {
            const st = states[i] || 'empty';
            return `<span class="acd-sim-pip is-${st}"></span>`;
        }).join('')}</div>`;
    }

    function renderSynergySimInner(block, activeIdx) {
        const steps = block.steps || [];
        const safeIdx = Math.max(0, Math.min(activeIdx, steps.length));
        const isSandbox = safeIdx === steps.length;
        const canPrev = !isSandbox && safeIdx > 0;
        const canNext = !isSandbox && safeIdx < steps.length - 1;

        const tabs = steps.map((s, i) => `
            <button type="button" role="tab" aria-selected="${i === safeIdx ? 'true' : 'false'}" class="acd-sim-tab ${i === safeIdx ? 'is-active' : ''}" data-acd-sim="${i}">
                ${escapeHTML(s.label)}
            </button>`).join('');

        let stageHTML = '';
        if (!isSandbox) {
            const st = steps[safeIdx];
            const membersList = st.members || [];
            const isPartial = st.valid && membersList.length < 3;
            const badgeTone = st.valid ? (isPartial ? 'is-partial' : 'is-ok') : 'is-ko';
            const badgeText = st.statusLabel || (isPartial
                ? `Base valide • ${membersList.length} / 3 (1 place libre)`
                : (st.valid ? `Synergie complète • ${st.score}` : `Synergie incomplète • ${st.score}`));

            const pipStates = [0, 1, 2].map(i => {
                const m = membersList[i];
                return m ? (m.active ? 'ok' : 'ko') : 'empty';
            });

            const membersCards = membersList.map((m) => {
                const nm = displayAgentName(m.key);
                const cleanCond = String(m.cond || '').replace(/\s*[✓✗]\s*$/, '');
                const col = agentColor(m.key);
                return `
                <div class="acd-sim-member ${m.active ? 'is-ok' : 'is-ko'}">
                    <div class="acd-sim-member-top">
                        <img class="acd-sim-avatar" src="assets/Agents/${escapeHTML(m.key)}.webp" alt="${escapeHTML(nm)}" style="border-color:${col};" loading="lazy">
                        <div class="acd-sim-member-id">
                            <span class="acd-sim-member-name">${escapeHTML(nm)}</span>
                            ${renderRoleTagHTML(m.role, m.key)}
                        </div>
                        <button type="button" class="acd-sim-card-act" data-acd-agent="${escapeHTML(m.key)}" title="Voir le build de ${escapeHTML(nm)}" aria-label="Voir le build de ${escapeHTML(nm)}">
                            ${ICONS.external}
                        </button>
                    </div>
                    <div class="acd-sim-member-foot">
                        <span class="acd-sim-member-cond">${formatSimCondHTML(cleanCond)}</span>
                        <span class="acd-sim-state-pill ${m.active ? 'is-ok' : 'is-ko'}">
                            ${m.active ? ICONS.check : ICONS.cross}
                            <span>${m.active ? 'Active' : 'Bloquée'}</span>
                        </span>
                    </div>
                </div>`;
            }).join('');

            const nextStepIdx = Math.min(safeIdx + 1, steps.length);
            const emptySlot = membersList.length < 3
                ? `<button type="button" class="acd-sim-empty-slot is-interactive" data-acd-sim="${nextStepIdx}">
                       <span>Emplacement 3 • Libre</span>
                       <small>Tester un 3e agent →</small>
                   </button>`
                : '';

            stageHTML = `
                <div class="acd-sim-stage is-anim" role="tabpanel">
                    <div class="acd-sim-status-bar">
                        <span class="acd-sim-badge ${badgeTone}">
                            ${st.valid ? ICONS.check : ICONS.cross}
                            <span>${escapeHTML(badgeText)}</span>
                        </span>
                        <div class="acd-sim-status-right">
                            ${renderSimPipsHTML(pipStates)}
                        </div>
                    </div>
                    <div class="acd-sim-members-row">${membersCards}${emptySlot}</div>
                    <p class="acd-sim-summary ${badgeTone}">${renderRichText(st.summary)}</p>
                </div>`;
        } else {
            const chosenKeys = sandboxSelection.filter(Boolean);
            const chosenObjs = chosenKeys.map(k => ({ key: k, ...SANDBOX_AGENTS[k] }));
            const activeCount = chosenObjs.filter(me => {
                const others = chosenObjs.filter(o => o.key !== me.key);
                return others.length > 0 && me.check(others);
            }).length;
            const totalChosen = chosenObjs.length;
            const isFull = totalChosen >= 3;
            const isNeutral = totalChosen < 2;
            const allValid = !isNeutral && activeCount === totalChosen;
            const badgeTone = isNeutral ? 'is-neutral' : (allValid ? (totalChosen < 3 ? 'is-partial' : 'is-ok') : 'is-ko');
            const badgeText = isNeutral
                ? (totalChosen === 0 ? 'Choisissez 2 ou 3 agents ci-dessous' : 'Ajoutez au moins 1 allié (1 / 3)')
                : (allValid
                    ? (totalChosen === 3 ? 'Synergie complète • 3 / 3' : 'Base valide • 2 / 3 (1 place libre)')
                    : `Synergie incomplète • ${activeCount} / ${totalChosen}`);

            const pipStates = sandboxSelection.map(k => {
                if (!k) return 'empty';
                const info = SANDBOX_AGENTS[k];
                const others = chosenObjs.filter(o => o.key !== k);
                return (others.length > 0 && info.check(others)) ? 'ok' : 'ko';
            });

            const slotsHTML = sandboxSelection.map((k, slotIdx) => {
                if (!k) {
                    return `<div class="acd-sim-empty-slot"><span>Emplacement ${slotIdx + 1}</span><small>Sélectionnez ci-dessous</small></div>`;
                }
                const info = SANDBOX_AGENTS[k];
                const others = chosenObjs.filter(o => o.key !== k);
                const ok = others.length > 0 && info.check(others);
                const nm = displayAgentName(k);
                return `
                <div class="acd-sim-member ${isNeutral ? 'is-neutral' : (ok ? 'is-ok' : 'is-ko')}">
                    <div class="acd-sim-member-top">
                        <img class="acd-sim-avatar" src="assets/Agents/${escapeHTML(k)}.webp" alt="${escapeHTML(nm)}" style="border-color:${agentColor(k)};">
                        <div class="acd-sim-member-id">
                            <span class="acd-sim-member-name">${escapeHTML(nm)}</span>
                            ${renderRoleTagHTML(info.roleFr, k)}
                        </div>
                        <button type="button" class="acd-sim-card-act is-remove" data-acd-sb-remove="${slotIdx}" title="Retirer ${escapeHTML(nm)}" aria-label="Retirer ${escapeHTML(nm)}">
                            ${ICONS.cross}
                        </button>
                    </div>
                    <div class="acd-sim-member-foot">
                        <span class="acd-sim-member-cond">${formatSimCondHTML(`Veut : ${info.condText}`)}</span>
                        <span class="acd-sim-state-pill ${isNeutral ? 'is-neutral' : (ok ? 'is-ok' : 'is-ko')}">
                            ${isNeutral ? 'En attente' : `${ok ? ICONS.check : ICONS.cross}<span>${ok ? 'Active' : 'Bloquée'}</span>`}
                        </span>
                    </div>
                </div>`;
            }).join('');

            const poolHTML = Object.keys(SANDBOX_AGENTS).map(k => {
                const info = SANDBOX_AGENTS[k];
                const roleMeta = ROLE_META[info.role] || { icon: 'Attack', tone: 'is-dps' };
                const isPicked = sandboxSelection.includes(k);
                const isLocked = isFull && !isPicked;
                const nm = displayAgentName(k);
                return `
                <button type="button" class="acd-sb-pick ${isPicked ? 'is-picked' : ''} ${isLocked ? 'is-locked' : ''}" data-acd-sb-pick="${escapeHTML(k)}" aria-pressed="${isPicked ? 'true' : 'false'}" ${isLocked ? 'disabled' : ''}>
                    <img class="acd-sb-avatar" src="assets/Agents/${escapeHTML(k)}.webp" alt="" style="border-color:${agentColor(k)}88;">
                    <span class="acd-sb-meta">
                        <span class="acd-sb-name">${escapeHTML(nm)}</span>
                        <span class="acd-sb-sub">
                            <img src="assets/Rôles/${roleMeta.icon}.webp" alt="">
                            <span>${escapeHTML(info.roleFr)}</span>
                            <img class="acd-sb-elem" src="assets/Icone/${escapeHTML(info.elemIcon)}" alt="">
                        </span>
                    </span>
                </button>`;
            }).join('');

            stageHTML = `
                <div class="acd-sim-stage is-anim" role="tabpanel">
                    <div class="acd-sim-status-bar">
                        <span class="acd-sim-badge ${badgeTone}">
                            ${isNeutral ? '' : (allValid ? ICONS.check : ICONS.cross)}
                            <span>${escapeHTML(badgeText)}</span>
                        </span>
                        <div class="acd-sim-status-right">
                            ${renderSimPipsHTML(pipStates)}
                            ${totalChosen > 0 ? `<button type="button" class="acd-mini-reset-btn" data-acd-sb-clear>${ICONS.reset}<span>Vider</span></button>` : ''}
                        </div>
                    </div>
                    <div class="acd-sim-members-row">${slotsHTML}</div>
                    <div class="acd-sb-pool-title">${isFull ? 'Équipe complète (3/3) — retirez un agent pour en tester un autre :' : 'Cliquez sur un agent pour composer votre équipe (max 3) :'}</div>
                    <div class="acd-sb-pool">${poolHTML}</div>
                </div>`;
        }

        const stepNavHTML = isSandbox
            ? `<button type="button" class="acd-mini-reset-btn" data-acd-sim="0">${ICONS.arrowLeft}<span>4 étapes</span></button>`
            : `<div class="acd-sim-nav">
                   <span class="acd-sim-counter">${String(safeIdx + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}</span>
                   <button type="button" class="acd-sim-nav-btn" data-acd-sim="${safeIdx - 1}" ${canPrev ? '' : 'disabled'} aria-label="Étape précédente">${ICONS.arrowLeft}</button>
                   <button type="button" class="acd-sim-nav-btn" data-acd-sim="${safeIdx + 1}" ${canNext ? '' : 'disabled'} aria-label="Étape suivante">${ICONS.arrowRight}</button>
               </div>`;

        const sandboxBtnHTML = `
            <button type="button" aria-pressed="${isSandbox ? 'true' : 'false'}" class="acd-sim-tab is-sandbox ${isSandbox ? 'is-active' : ''}" data-acd-sim="${steps.length}">
                <span>Test libre</span>
            </button>`;

        return `
            <div class="acd-ibox-head">
                <div>
                    <h4 class="acd-ibox-title">${formatFr(block.title)}</h4>
                    <p class="acd-ibox-sub">${formatFr(block.subtitle || '')}</p>
                </div>
                <div class="acd-sim-controls">
                    ${stepNavHTML}
                    ${sandboxBtnHTML}
                </div>
            </div>
            <div class="acd-sim-tabs" role="tablist">${tabs}</div>
            ${stageHTML}`;
    }

    // --- WIDGET 2 : PONT DE SYNERGIE INTERACTIF (SANS / AVEC ROBIN) ---
    function renderBridgeInner(block, isActive) {
        const lName = displayAgentName(block.left.key);
        const cName = displayAgentName(block.center.key);
        const rName = displayAgentName(block.right.key);

        return `
            <div class="acd-bridge-head">
                <span class="acd-sim-badge ${isActive ? 'is-ok' : 'is-ko'}">
                    ${isActive ? ICONS.check : ICONS.cross}
                    <span>${isActive ? 'Avec ' + cName + ' : 3 / 3 actif' : 'Sans ' + cName + ' : 0 / 2 bloqué'}</span>
                </span>
                <div class="acd-seg-switch" role="tablist">
                    <button type="button" role="tab" aria-selected="${!isActive}" class="acd-seg-btn ${!isActive ? 'is-active' : ''}" data-acd-bridge="0">Sans ${escapeHTML(cName)}</button>
                    <button type="button" role="tab" aria-selected="${isActive}" class="acd-seg-btn ${isActive ? 'is-active' : ''}" data-acd-bridge="1">Avec ${escapeHTML(cName)}</button>
                </div>
            </div>
            <div class="acd-bridge-row ${isActive ? 'is-active' : 'is-broken'}">
                <button type="button" class="acd-bridge-node ${isActive ? 'is-ok' : 'is-ko'}" data-acd-agent="${escapeHTML(block.left.key)}">
                    <img src="assets/Agents/${escapeHTML(block.left.key)}.webp" alt="${escapeHTML(lName)}" style="border-color:${agentColor(block.left.key)};" loading="lazy">
                    <span class="acd-bridge-node-copy">
                        <span class="acd-agent-chip-name">${escapeHTML(lName)}</span>
                        <span class="acd-agent-chip-note">${escapeHTML(block.left.tag)}</span>
                        <span class="acd-meta-chip">${escapeHTML(block.left.needs)}</span>
                    </span>
                </button>
                <span class="acd-bridge-link ${isActive ? 'is-ok' : 'is-ko'}">${isActive ? escapeHTML(block.leftLink) : 'Aucun lien'}</span>
                ${isActive ? `
                    <button type="button" class="acd-bridge-node is-center" data-acd-agent="${escapeHTML(block.center.key)}">
                        <img src="assets/Agents/${escapeHTML(block.center.key)}.webp" alt="${escapeHTML(cName)}" loading="lazy">
                        <span class="acd-bridge-node-copy">
                            <span class="acd-new-tag">${escapeHTML(block.center.role)}</span>
                            <span class="acd-agent-chip-name">${escapeHTML(cName)}</span>
                            <span class="acd-agent-chip-note">${escapeHTML(block.center.tag)}</span>
                        </span>
                    </button>
                    <span class="acd-bridge-link is-ok">${escapeHTML(block.rightLink)}</span>` : ''}
                <button type="button" class="acd-bridge-node ${isActive ? 'is-ok' : 'is-ko'}" data-acd-agent="${escapeHTML(block.right.key)}">
                    <img src="assets/Agents/${escapeHTML(block.right.key)}.webp" alt="${escapeHTML(rName)}" style="border-color:${agentColor(block.right.key)};" loading="lazy">
                    <span class="acd-bridge-node-copy">
                        <span class="acd-agent-chip-name">${escapeHTML(rName)}</span>
                        <span class="acd-agent-chip-note">${escapeHTML(block.right.tag)}</span>
                        <span class="acd-meta-chip">${escapeHTML(block.right.needs)}</span>
                    </span>
                </button>
            </div>
            <p class="acd-prose is-compact acd-bridge-caption">${renderRichText(isActive ? block.caption : `Seules, **${lName}** et **${rName}** n’ont ni spécialisation ni élément en commun (**0/2**). Cliquez sur « Avec ${cName} » pour activer le pont !`)}</p>
        `;
    }

    // --- WIDGET 3 : ENCYCLOPÉDIE 7 ÉLÉMENTS (DÉTAIL / TABLEAU + SIMULER 100 %) ---
    function renderElementLabInner(block, guide, activeIdx, wKey) {
        const elems = block.elements || [];
        const safeIdx = Math.max(0, Math.min(activeIdx, elems.length - 1));
        const el = elems[safeIdx];
        if (!el) return '';

        const mode = elemViewMode[wKey] || 'detail';
        const prevIdx = (safeIdx - 1 + elems.length) % elems.length;
        const nextIdx = (safeIdx + 1) % elems.length;

        const headerBar = `
            <div class="acd-ibox-head">
                <div class="acd-seg-switch" role="tablist">
                    <button type="button" role="tab" aria-selected="${mode === 'detail'}" class="acd-seg-btn ${mode === 'detail' ? 'is-active' : ''}" data-acd-elem-mode="detail">Fiche détaillée</button>
                    <button type="button" role="tab" aria-selected="${mode === 'table'}" class="acd-seg-btn ${mode === 'table' ? 'is-active' : ''}" data-acd-elem-mode="table">${ICONS.table}<span>Tableau</span></button>
                </div>
                ${mode === 'detail' ? `
                    <div class="acd-sim-nav">
                        <span class="acd-sim-counter">${String(safeIdx + 1).padStart(2, '0')} / ${String(elems.length).padStart(2, '0')}</span>
                        <button type="button" class="acd-sim-nav-btn" data-acd-elem="${prevIdx}" aria-label="Élément précédent">${ICONS.arrowLeft}</button>
                        <button type="button" class="acd-sim-nav-btn" data-acd-elem="${nextIdx}" aria-label="Élément suivant">${ICONS.arrowRight}</button>
                    </div>` : ''}
            </div>`;

        if (mode === 'table') {
            const rows = elems.map((e, i) => `
                <tr data-acd-elem-pick="${i}" title="Voir la fiche ${escapeHTML(e.name)}">
                    <td>
                        <span class="acd-tbl-elem" style="--el-col:${escapeHTML(e.color)};">
                            <img src="assets/Icone/${escapeHTML(e.icon)}" alt="">
                            <strong>${escapeHTML(e.name)}</strong>
                        </span>
                    </td>
                    <td><strong>${escapeHTML(e.effectFr)}</strong><span class="acd-tbl-sub">${escapeHTML(e.effectEn)}</span></td>
                    <td class="acd-tbl-desc">${formatFr(e.summary)}</td>
                </tr>
            `).join('');
            return `
                ${headerBar}
                <div class="acd-elem-table-wrap is-anim">
                    <table class="acd-elem-table">
                        <thead><tr><th>Élément</th><th>Anomalie</th><th>Effet principal</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>`;
        }

        const tabs = elems.map((e, i) => `
            <button type="button" role="tab"
                class="acd-elem-tab ${i === safeIdx ? 'is-active' : ''}"
                aria-selected="${i === safeIdx ? 'true' : 'false'}"
                data-acd-elem="${i}"
                style="--el-col:${escapeHTML(e.color)};">
                <img src="assets/Icone/${escapeHTML(e.icon)}" alt="">
                <span>${escapeHTML(e.name)}</span>
            </button>
        `).join('');

        const procName = String(el.effectEn || el.effectFr).split('/')[0].trim().toUpperCase();
        const roleTag = el.roleTag ? `<span class="acd-meta-chip" style="border-color:${escapeHTML(el.color)}55;color:${escapeHTML(el.color)};">${escapeHTML(el.roleTag)}</span>` : '';
        const exampleAgent = el.exampleAgent ? `
            <button type="button" class="acd-alt-btn" data-acd-agent="${escapeHTML(el.exampleAgent)}" title="Voir le build de ${escapeHTML(displayAgentName(el.exampleAgent))}">
                <img src="assets/Agents/${escapeHTML(el.exampleAgent)}.webp" alt="">
                <span>Ex. ${escapeHTML(displayAgentName(el.exampleAgent))}</span>
            </button>` : '';

        return `
            ${headerBar}
            <div class="acd-elem-tabs" role="tablist">${tabs}</div>
            <div class="acd-elem-panel is-anim" role="tabpanel" style="--el-col:${escapeHTML(el.color)};">
                <div class="acd-elem-panel-head">
                    <div class="acd-elem-title-group">
                        <button type="button" class="acd-elem-ring-trigger" data-acd-sim-proc="${escapeHTML(procName)}" title="Simuler 100 %">
                            <img src="assets/Icone/${escapeHTML(el.icon)}" alt="">
                        </button>
                        <div>
                            <div class="acd-elem-main-title">${escapeHTML(el.name)} — ${escapeHTML(el.effectFr)}</div>
                            <div class="acd-elem-en-sub">Affiché en jeu : ${escapeHTML(el.effectEn)}</div>
                        </div>
                    </div>
                    <div class="acd-elem-head-actions">
                        <button type="button" class="acd-sim-proc-btn" data-acd-sim-proc="${escapeHTML(procName)}">
                            ${ICONS.sparkles}<span>Simuler 100&nbsp;%</span>
                        </button>
                        ${el.timestamp ? `
                            <button type="button" class="acd-ts-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="${Number(el.timestamp)}">
                                ${ICONS.play}<span><span class="acd-ts-lbl">Vidéo </span>${formatTimestamp(el.timestamp)}</span>
                            </button>` : ''}
                    </div>
                </div>
                <div class="acd-proc-stage" aria-live="polite"></div>
                <p class="acd-prose is-bright">${renderRichText(el.summary)}</p>
                <ul class="acd-elem-bullets">
                    ${(el.mechanics || []).map(m => `<li>${renderRichText(m)}</li>`).join('')}
                </ul>
                ${(roleTag || exampleAgent) ? `<div class="acd-elem-footer-meta">${roleTag}${exampleAgent}</div>` : ''}
            </div>`;
    }

    // --- WIDGET 4 : COMPARATEUR DES 3 NŒUDS SHIYU ---
    function renderShiyuNodesInner(block, guide, activeIdx) {
        const nodes = block.nodes || [];
        const safeIdx = Math.max(0, Math.min(activeIdx, nodes.length - 1));
        const nd = nodes[safeIdx];
        if (!nd) return '';

        const defaultDiff = nd.id === 'stable' ? 1 : (nd.id === 'disputed' ? 4 : 5);
        const diffLevel = Math.min(5, Math.max(1, Number(nd.difficultyLevel) || defaultDiff));
        const diffBars = Array.from({ length: 5 }, (_, i) =>
            `<span class="acd-diff-bar ${i < diffLevel ? 'is-on' : ''}"></span>`
        ).join('');

        const tabs = nodes.map((n, i) => {
            const shortName = String(n.name || '').replace(/^Nœud\s+/i, '');
            return `
            <button type="button" role="tab"
                class="acd-shiyu-tab ${i === safeIdx ? 'is-active' : ''}"
                aria-selected="${i === safeIdx ? 'true' : 'false'}"
                data-acd-shiyu="${i}"
                style="--nd-col:${escapeHTML(n.accent)};">
                <span class="acd-lbl-desk">${escapeHTML(n.name)}</span>
                <span class="acd-lbl-mob">${escapeHTML(shortName)}</span>
                <span class="acd-shiyu-tab-sub">${escapeHTML(n.tag)}</span>
            </button>`;
        }).join('');

        return `
            <div class="acd-shiyu-tabs" role="tablist">${tabs}</div>
            <div class="acd-elem-panel is-anim" role="tabpanel" style="--el-col:${escapeHTML(nd.accent)};">
                <div class="acd-elem-panel-head">
                    <div>
                        <h4 class="acd-shiyu-panel-title">${escapeHTML(nd.name)}</h4>
                        <div class="acd-diff-meter" aria-label="Difficulté ${diffLevel} sur 5">
                            <span class="acd-diff-lbl">Difficulté</span>
                            <span class="acd-diff-bars">${diffBars}</span>
                            <span class="acd-diff-num">${diffLevel}/5</span>
                        </div>
                    </div>
                    ${nd.timestamp ? `
                        <button type="button" class="acd-ts-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="${Number(nd.timestamp)}">
                            ${ICONS.play}<span><span class="acd-ts-lbl">Vidéo </span>${formatTimestamp(nd.timestamp)}</span>
                        </button>` : ''}
                </div>
                <div class="acd-shiyu-specs">
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">${ICONS.reset}<span>Réinitialisation</span></span><span class="acd-shiyu-spec-val">${formatFr(nd.reset)}</span></div>
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">${ICONS.layers}<span>Étages & Niveaux</span></span><span class="acd-shiyu-spec-val">${formatFr(nd.floors)}</span></div>
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">${ICONS.users}<span>Équipes requises</span></span><span class="acd-shiyu-spec-val">${formatFr(nd.teams)}</span></div>
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">${ICONS.star}<span>Objectif Rang S</span></span><span class="acd-shiyu-spec-val">${formatFr(nd.goal)}</span></div>
                </div>
                <p class="acd-prose is-compact">${renderRichText(nd.desc)}</p>
            </div>`;
    }

    // --- WIDGET 5 : SCORE & SLIDER CHRONO SHIYU (×5 → ×1 + PRÉRÉGLAGES 1-TAP) ---
    function computeShiyuMult(sec) {
        if (sec <= 25) return 5.0;
        if (sec >= 145) return 1.0;
        const ratio = (sec - 25) / 120;
        return Math.max(1.0, +(5.0 - ratio * 4.0).toFixed(1));
    }

    function multColor(mult) {
        if (mult >= 4.2) return '#d7f70c';
        if (mult >= 3.0) return '#fbbf24';
        if (mult >= 1.8) return '#f97316';
        return '#ef4444';
    }

    function applyShiyuSliderUI(box, sec) {
        const mult = computeShiyuMult(sec);
        const col = multColor(mult);
        const pts = Math.round(5000 * mult);
        const pct = Math.min(100, Math.round((pts / 25000) * 100));
        box.style.setProperty('--m-col', col);
        const slider = box.querySelector('[data-acd-shiyu-slider]');
        if (slider) slider.value = String(sec);
        const tEl = box.querySelector('.acd-chrono-time');
        const mEl = box.querySelector('.acd-chrono-mult');
        const cEl = box.querySelector('.acd-chrono-compare');
        if (tEl) tEl.textContent = formatTimestamp(sec);
        if (mEl) mEl.textContent = `×${mult.toFixed(1)}`;
        if (cEl) cEl.innerHTML = `<span>Un Ultime lancé à <strong>${formatTimestamp(sec)}</strong> rapporte</span> <strong class="acd-chrono-pts">${pts.toLocaleString('fr-FR')} pts</strong> <span>(${pct}&nbsp;% du Rang S)</span>`;
        box.querySelectorAll('[data-acd-shiyu-preset]').forEach(p => {
            p.classList.toggle('is-active', parseInt(p.getAttribute('data-acd-shiyu-preset'), 10) === sec);
        });
    }

    function renderShiyuScoreInner(block, secVal) {
        const sec = Math.max(0, Math.min(150, Number(secVal) || 0));
        const mult = computeShiyuMult(sec);
        const col = multColor(mult);
        const samplePts = Math.round(5000 * mult);
        const samplePct = Math.min(100, Math.round((samplePts / 25000) * 100));

        const ranksHTML = (block.ranks || []).map(r => `
            <div class="acd-rank-tile" style="--rk-col:${escapeHTML(r.color)};">
                <span class="acd-rank-letter">${escapeHTML(r.rank)}</span>
                <span class="acd-rank-pts">${formatFr(r.pts)}</span>
                <span class="acd-rank-note">${formatFr(r.note)}</span>
            </div>
        `).join('');

        const curveColors = ['#d7f70c', '#fbbf24', '#f97316', '#ef4444'];
        const curveHTML = (block.curve || []).map((c, idx) => {
            const barCol = curveColors[idx] || '#ef4444';
            return `
            <div class="acd-mult-row" style="--m-col:${barCol};">
                <div class="acd-mult-top">
                    <span class="acd-mult-val">${escapeHTML(c.mult)}</span>
                    <span class="acd-mult-phase">${escapeHTML(c.phase)}</span>
                </div>
                <div class="acd-mult-track">
                    <div class="acd-mult-fill" style="width:${Number(c.pct) || 20}%;background:${barCol};"></div>
                </div>
                <p class="acd-prose is-compact">${renderRichText(c.tip)}</p>
            </div>`;
        }).join('');

        return `
            <div class="acd-strip-title">Paliers de score (Étage 5 Critique)</div>
            <div class="acd-rank-grid">${ranksHTML}</div>

            <div class="acd-chrono-sim" style="--m-col:${col};">
                <div class="acd-chrono-top">
                    <div>
                        <div class="acd-strip-title" style="margin-bottom:2px;">Simulateur de chrono (Étage 5)</div>
                        <span class="acd-chrono-sub">Glissez le curseur ou testez un instant ci-dessous</span>
                    </div>
                    <div class="acd-chrono-readout">
                        <span class="acd-chrono-time">${formatTimestamp(sec)}</span>
                        <span class="acd-chrono-mult">×${mult.toFixed(1)}</span>
                    </div>
                </div>
                <input type="range" class="acd-chrono-slider" data-acd-shiyu-slider min="0" max="150" step="5" value="${sec}" aria-label="Temps écoulé en combat (secondes)">
                <div class="acd-chrono-presets">
                    <button type="button" class="acd-chrono-preset ${sec === 10 ? 'is-active' : ''}" data-acd-shiyu-preset="10">0:10 • ×5.0</button>
                    <button type="button" class="acd-chrono-preset ${sec === 60 ? 'is-active' : ''}" data-acd-shiyu-preset="60">1:00 • ×3.8</button>
                    <button type="button" class="acd-chrono-preset ${sec === 145 ? 'is-active' : ''}" data-acd-shiyu-preset="145">2:25 • ×1.0</button>
                </div>
                <div class="acd-chrono-compare">
                    <span>Un Ultime lancé à <strong>${formatTimestamp(sec)}</strong> rapporte</span>
                    <strong class="acd-chrono-pts">${samplePts.toLocaleString('fr-FR')} pts</strong>
                    <span>(${samplePct}&nbsp;% du Rang S)</span>
                </div>
            </div>

            <div class="acd-strip-title" style="margin-top:16px;">Les 4 phases du multiplicateur</div>
            <div class="acd-mult-list">${curveHTML}</div>
        `;
    }

    // --- WIDGET 6 : MINI-QUIZ EXPRESS DÉBUTANT ---
    function renderQuizInner(block, wKey) {
        const qs = block.questions || [];
        const answers = quizAnswers[wKey] || {};
        const answeredCount = Object.keys(answers).length;
        const goodCount = qs.filter((q, i) => answers[i] === q.answer).length;

        const qHTML = qs.map((q, qi) => {
            const chosen = answers[qi];
            const isAnswered = chosen !== undefined;
            const opts = (q.options || []).map((opt, oi) => {
                let cls = '';
                if (isAnswered) {
                    if (oi === q.answer) cls = 'is-correct';
                    else if (oi === chosen) cls = 'is-wrong';
                }
                return `
                <button type="button" class="acd-quiz-opt ${cls}" data-acd-quiz-q="${qi}" data-acd-quiz-o="${oi}" ${isAnswered ? 'disabled' : ''}>
                    <span class="acd-quiz-letter">${String.fromCharCode(65 + oi)}</span>
                    <span>${formatFr(opt)}</span>
                </button>`;
            }).join('');

            return `
            <div class="acd-quiz-q">
                <div class="acd-quiz-q-title"><span class="acd-quiz-q-num">Q${qi + 1}</span><span>${formatFr(q.q)}</span></div>
                <div class="acd-quiz-opts">${opts}</div>
                ${isAnswered && q.explain ? `<p class="acd-quiz-explain ${chosen === q.answer ? 'is-ok' : 'is-ko'}">${renderRichText(q.explain)}</p>` : ''}
            </div>`;
        }).join('');

        return `
            <div class="acd-ibox-head">
                <div>
                    <h4 class="acd-ibox-title">${escapeHTML(block.title || 'Quiz express (15 secondes)')}</h4>
                    <p class="acd-ibox-sub">Vérifiez que vous avez retenu l’essentiel de ce cours</p>
                </div>
                ${answeredCount === qs.length && qs.length > 0 ? `
                    <div class="acd-quiz-score">
                        <span>Score : <strong>${goodCount} / ${qs.length}</strong></span>
                        <button type="button" class="acd-mini-reset-btn" data-acd-quiz-reset>${ICONS.reset}<span>Refaire</span></button>
                    </div>` : ''}
            </div>
            <div class="acd-quiz-list">${qHTML}</div>`;
    }

    // --- RENDU : LECTEUR DE GUIDE ---
    function renderReader(guideId, targetChapterId = null) {
        if (!guidesData) return;
        const allGuides = guidesData.guides || [];
        const guideIdx = allGuides.findIndex(g => g.id === guideId);
        if (guideIdx === -1) {
            renderBoard(true);
            return;
        }

        const guide = allGuides[guideIdx];
        const prevGuide = allGuides[guideIdx - 1] || null;
        const nextGuide = allGuides[guideIdx + 1] || null;
        const collab = guidesData.collab || FALLBACK_COLLAB;
        const isDone = readSet.has(guide.id);

        if (!seenSet.has(guide.id)) {
            seenSet.add(guide.id);
            saveSet(SEEN_STORAGE_KEY, seenSet);
            syncNewEpisodeDot();
        }

        currentView = 'reader';
        currentGuideId = guide.id;
        document.title = `EP. ${guide.episode} : ${guide.title} — Académie ProxyQG`;
        widgetState = {};
        seenChapters = new Set();
        updateBackLabel('Tableau');
        syncMobileSearchBtn();
        toggleProgressBar(true);
        closeGlossary();
        closeMemo();

        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = `EP. ${guide.episode} • ${guide.categoryLabel.toUpperCase()}`;

        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        if (allGuides.length <= 5) {
            tabsBar.innerHTML = allGuides.map(g => {
                const isCurr = g.id === guide.id;
                return `<button type="button"
                    class="acd-tab-btn ${isCurr ? 'is-active' : ''}"
                    ${isCurr ? 'aria-current="page"' : `data-acd-open="${escapeHTML(g.id)}"`}
                    title="${escapeHTML(g.title)}">EP. ${escapeHTML(g.episode)}</button>`;
            }).join('');
        } else {
            tabsBar.innerHTML = `
                <button type="button" class="acd-tab-btn" ${prevGuide ? `data-acd-open="${escapeHTML(prevGuide.id)}"` : 'disabled'} aria-label="Épisode précédent">${ICONS.arrowLeft}</button>
                <select class="acd-ep-select" data-acd-ep-select aria-label="Changer d'épisode">
                    ${allGuides.map(g => `<option value="${escapeHTML(g.id)}" ${g.id === guide.id ? 'selected' : ''}>EP. ${escapeHTML(g.episode)} — ${escapeHTML(g.title)}</option>`).join('')}
                </select>
                <button type="button" class="acd-tab-btn" ${nextGuide ? `data-acd-open="${escapeHTML(nextGuide.id)}"` : 'disabled'} aria-label="Épisode suivant">${ICONS.arrowRight}</button>
            `;
        }
        syncTopbarSlider(true);

        const chapters = guide.chapters || [];
        const totalReadMin = parseMinutes(guide.readTime);

        const tocDesktopHTML = chapters.map((ch, i) => `
            <button type="button" class="acd-toc-btn ${i === 0 ? 'is-active' : ''}" data-acd-jump="${escapeHTML(chapterDomId(ch.id))}">
                <span class="acd-toc-num">${escapeHTML(ch.num)}</span>
                <span class="acd-toc-lbl">${formatFr(String(ch.title || '').replace(/\s*\(Interactif\)\s*/i, ''))}</span>
                <span class="acd-toc-done" aria-hidden="true">${ICONS.check}</span>
            </button>
        `).join('');

        const tocMobileHTML = chapters.map((ch, i) => `
            <button type="button" class="acd-toc-pill-m ${i === 0 ? 'is-active' : ''}" data-acd-jump="${escapeHTML(chapterDomId(ch.id))}">
                <span class="acd-toc-m-num">${escapeHTML(ch.num)}</span>
                <span class="acd-toc-m-lbl">${formatFr(String(ch.title || '').replace(/\s*\(Interactif\)\s*/i, ''))}</span>
            </button>
        `).join('');

        const chaptersHTML = chapters.map((ch, chIdx) => {
            const domId = chapterDomId(ch.id);
            const cleanTitle = String(ch.title || '').replace(/\s*\(Interactif\)\s*/i, '').trim();
            return `
            <section class="acd-chapter" id="${escapeHTML(domId)}" data-acd-chapter>
                <div class="acd-chapter-head">
                    <div class="acd-chapter-title-wrap">
                        <span class="acd-chapter-num">${escapeHTML(ch.num)}</span>
                        <h3 class="acd-chapter-title">${formatFr(cleanTitle)}</h3>
                    </div>
                    <div class="acd-chapter-actions">
                        <button type="button" class="acd-anchor-btn" data-acd-share-ch="${escapeHTML(ch.id)}" title="Copier le lien vers ce chapitre" aria-label="Copier le lien vers ce chapitre">
                            ${ICONS.link}
                        </button>
                        ${ch.timestamp != null ? `
                            <button type="button" class="acd-ts-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="${Number(ch.timestamp)}" title="Lancer la vidéo de Hiiuk à ${escapeHTML(ch.timestampLabel || formatTimestamp(ch.timestamp))}">
                                ${ICONS.play}<span><span class="acd-ts-lbl">Vidéo </span>${escapeHTML(ch.timestampLabel || formatTimestamp(ch.timestamp))}</span>
                            </button>` : ''}
                    </div>
                </div>
                <div class="acd-chapter-body">
                    ${(ch.blocks || []).map((b, blkIdx) => renderBlock(b, guide, chIdx, blkIdx)).join('')}
                </div>
            </section>`;
        }).join('');

        const prereqHTML = guide.prerequisite
            ? `<span class="acd-prereq-chip">${escapeHTML(guide.prerequisite)}</span>`
            : '';

        const objectivesHTML = Array.isArray(guide.objectives) && guide.objectives.length
            ? renderBlock({ type: 'objectives', items: guide.objectives }, guide, -1, 0)
            : '';

        const takeawaysHTML = Array.isArray(guide.takeaways) && guide.takeaways.length
            ? renderBlock({ type: 'takeaways', items: guide.takeaways }, guide, -1, 1)
            : '';

        const ytUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(guide.videoId)}`;
        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-reader-layout" style="--reader-accent:${escapeHTML(guide.accent || '#d7f70c')};">
                <aside class="acd-toc-aside">
                    <div class="acd-toc-card">
                        <div class="acd-toc-header">
                            <span class="acd-hero-dot is-reader" aria-hidden="true"></span>
                            <span>Sommaire</span>
                            <span class="acd-toc-eta" id="acd-toc-eta">~${totalReadMin} min</span>
                        </div>
                        <div class="acd-toc-list">${tocDesktopHTML}</div>
                    </div>
                    <div class="acd-toc-card acd-author-card">
                        <div class="acd-author-card-top">
                            <div class="acd-author-avatar is-sm">
                                <img src="${escapeHTML(collab.logo)}" alt="${escapeHTML(collab.creator)}">
                            </div>
                            <div>
                                <div class="acd-author-card-name">Cours par ${escapeHTML(collab.creator)}</div>
                                <div class="acd-author-card-date">Publié le ${escapeHTML(guide.date)}</div>
                            </div>
                        </div>
                        <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-yt acd-full-btn">
                            ${ICONS.youtube}<span>Voir sur YouTube</span>
                        </a>
                        ${buildSocialButtons(collab.socials, true)}
                    </div>
                </aside>

                <article class="acd-article-col">
                    <div class="acd-toc-mobile-wrap">
                        <div class="acd-toc-mobile" id="acd-toc-mobile">${tocMobileHTML}</div>
                        <span class="acd-mob-eta" id="acd-mob-eta">~${totalReadMin}m</span>
                    </div>

                    <div class="acd-article-hero">
                        <div class="acd-article-hero-grid">
                            <div class="acd-article-hero-copy">
                                <div class="acd-hero-meta-row">
                                    <span class="acd-cat-pill" style="--card-badge-bg:${escapeHTML(deriveBadgeBg(guide))};">
                                        <span class="acd-cat-dot">${escapeHTML(guide.episode)}</span>
                                        <span>${escapeHTML(guide.categoryLabel)}</span>
                                    </span>
                                    <span class="acd-meta-chip ${difficultyClass(guide.difficulty)}">${escapeHTML(guide.difficulty)}</span>
                                    ${prereqHTML}
                                </div>
                                <h2 class="acd-article-title">${formatFr(guide.title)}</h2>
                                <div class="acd-mob-author-bar">
                                    <img src="${escapeHTML(collab.logo)}" alt="${escapeHTML(collab.creator)}">
                                    <span>Par <strong>${escapeHTML(collab.creator)}</strong> • ${escapeHTML(guide.date)}</span>
                                    <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="acd-mob-yt-mini" aria-label="Ouvrir sur YouTube">${ICONS.youtube}<span>YouTube</span></a>
                                </div>
                                <p class="acd-article-intro">${renderRichText(guide.intro)}</p>
                                <div class="acd-hero-actions">
                                    <button type="button" class="acd-btn-primary acd-hero-vid-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="0">
                                        ${ICONS.play}<span>Regarder la vidéo (${escapeHTML(guide.videoDuration)})</span>
                                    </button>
                                    <button type="button" class="acd-btn-secondary" data-acd-open-memo title="Résumé condensé à garder sous la main">
                                        ${ICONS.memo}<span>Mémo express</span>
                                    </button>
                                    <button type="button" class="acd-btn-secondary" data-acd-share="${escapeHTML(guide.id)}" title="Copier le lien direct de ce cours">
                                        ${ICONS.share}<span>Partager</span>
                                    </button>
                                </div>
                            </div>

                            <button type="button" class="acd-video-preview" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="0" aria-label="Lire la vidéo de Hiiuk">
                                <img ${thumbAttrs(guide.videoId, true)} alt="${escapeHTML(guide.title)}">
                                <span class="acd-video-play-overlay">
                                    <span class="acd-play-circle">${ICONS.playBig}</span>
                                </span>
                            </button>
                        </div>
                    </div>

                    ${objectivesHTML}
                    <div class="acd-chapters-stack">${chaptersHTML}</div>
                    ${takeawaysHTML}

                    ${collab.socials?.discord ? `
                        <div class="acd-discord-help">
                            <div class="acd-discord-help-copy">
                                <strong>Une question sur ce cours&nbsp;?</strong>
                                <span>Venez poser vos questions sur le serveur Discord de ${escapeHTML(collab.creator)}.</span>
                            </div>
                            <a href="${escapeHTML(collab.socials.discord)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-dc acd-discord-cta">
                                ${ICONS.discord}<span>Rejoindre le Discord</span>
                            </a>
                        </div>` : ''}

                    <footer class="acd-reader-footer">
                        <button type="button" class="acd-done-btn ${isDone ? 'is-done' : ''}" data-acd-toggle-read="${escapeHTML(guide.id)}">
                            ${ICONS.check}
                            <span>${isDone ? 'Cours terminé' : 'Marquer comme lu'}</span>
                        </button>
                        <div class="acd-footer-nav">
                            ${prevGuide ? `
                                <button type="button" class="acd-btn-secondary" data-acd-open="${escapeHTML(prevGuide.id)}">
                                    ${ICONS.arrowLeft}<span>ÉP. ${escapeHTML(prevGuide.episode)}</span>
                                </button>` : ''}
                            ${nextGuide ? `
                                <button type="button" class="acd-btn-primary" data-acd-next-guide="${escapeHTML(nextGuide.id)}">
                                    <span>Suivant : ÉP. ${escapeHTML(nextGuide.episode)}</span>${ICONS.arrowRight}
                                </button>` : ''}
                        </div>
                    </footer>
                </article>
            </div>
        `;

        if (scrollEl) {
            if (targetChapterId) {
                requestAnimationFrame(() => scrollToChapter(targetChapterId, 'auto'));
            } else if (progMap[guide.id]?.scrollTop > 120 && !isDone) {
                scrollEl.scrollTop = progMap[guide.id].scrollTop;
            } else {
                scrollEl.scrollTop = 0;
            }
        }
        updateReadProgress();
    }

    function scrollToChapter(rawId, behavior = 'smooth') {
        if (!scrollEl || !modalEl) return;
        const sec = modalEl.querySelector(`#${CSS.escape(chapterDomId(rawId))}`) || modalEl.querySelector(`#${CSS.escape(rawId)}`);
        if (!sec) return;
        const stickyMob = modalEl.querySelector('.acd-toc-mobile-wrap');
        const extraOffset = (stickyMob && window.innerWidth < 1080) ? stickyMob.offsetHeight + 12 : 20;
        const topOffset = sec.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top + scrollEl.scrollTop - extraOffset;
        scrollEl.scrollTo({ top: Math.max(0, topOffset), behavior });
    }

    // --- MÉMO EXPRESS (FEUILLE DE TRICHE SCREENSHOTABLE) ---
    function openMemo() {
        const guide = findCurrentGuide();
        const ov = modalEl?.querySelector('#acd-memo-overlay');
        if (!guide || !ov) return;

        const points = (guide.takeaways && guide.takeaways.length)
            ? guide.takeaways
            : (guide.chapters || []).map(ch => `**${ch.num}. ${String(ch.title || '').replace(/\s*\(Interactif\)\s*/i, '')}**`);

        ov.innerHTML = `
            <div class="acd-memo-card" role="dialog" aria-label="Mémo express">
                <div class="acd-memo-head">
                    <div>
                        <span class="acd-ep-num">MÉMO • EP. ${escapeHTML(guide.episode)}</span>
                        <h3>${formatFr(guide.title)}</h3>
                    </div>
                    <button type="button" class="acd-icon-ghost-btn" data-acd-close-memo aria-label="Fermer le mémo">${ICONS.cross}</button>
                </div>
                <ul class="acd-memo-list">
                    ${points.map((p, i) => `<li><span class="acd-takeaway-num">${String(i + 1).padStart(2, '0')}</span><span>${renderRichText(p)}</span></li>`).join('')}
                </ul>
                <div class="acd-memo-foot">ProxyQG × Hiiuk — Bien débuter sur ZZZ</div>
            </div>`;
        ov.setAttribute('aria-hidden', 'false');
        ov.classList.add('is-open');
    }

    function closeMemo() {
        const ov = modalEl?.querySelector('#acd-memo-overlay');
        if (!ov) return;
        ov.classList.remove('is-open');
        ov.setAttribute('aria-hidden', 'true');
    }

    // --- POPOVER / BOTTOM SHEET GLOSSAIRE DÉBUTANT ---
    function openGlossary(triggerBtn) {
        if (!glossaryPopEl || !triggerBtn) return;
        const key = triggerBtn.getAttribute('data-acd-gloss');
        const entry = getGlossaryEntry(key);
        if (!entry) return;

        const isMobile = window.innerWidth < 640;
        glossaryPopEl.innerHTML = `
            <div class="acd-gloss-handle" aria-hidden="true"></div>
            <div class="acd-gloss-head">
                <strong>${escapeHTML(entry.term)}</strong>
                <button type="button" class="acd-gloss-close" data-acd-close-gloss aria-label="Fermer">${ICONS.cross}</button>
            </div>
            <p>${formatFr(entry.def)}</p>
        `;
        glossaryPopEl.classList.toggle('is-sheet', isMobile);
        glossaryPopEl.setAttribute('aria-hidden', 'false');

        if (isMobile) {
            glossaryPopEl.style.width = '';
            glossaryPopEl.style.left = '';
            glossaryPopEl.style.top = '';
            if (glossaryBackdropEl) {
                glossaryBackdropEl.classList.add('is-open');
                glossaryBackdropEl.setAttribute('aria-hidden', 'false');
            }
            glossaryPopEl.classList.add('is-open');
        } else {
            glossaryPopEl.classList.add('is-open');
            const rect = triggerBtn.getBoundingClientRect();
            const popW = Math.min(310, window.innerWidth - 24);
            const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
            const showBelow = rect.top < 150;
            glossaryPopEl.style.width = `${popW}px`;
            glossaryPopEl.style.left = `${left}px`;
            glossaryPopEl.style.top = showBelow ? `${rect.bottom + 8}px` : `${Math.max(12, rect.top - glossaryPopEl.offsetHeight - 8)}px`;
        }
    }

    function closeGlossary() {
        if (glossaryPopEl) {
            glossaryPopEl.classList.remove('is-open');
            glossaryPopEl.setAttribute('aria-hidden', 'true');
        }
        if (glossaryBackdropEl) {
            glossaryBackdropEl.classList.remove('is-open');
            glossaryBackdropEl.setAttribute('aria-hidden', 'true');
        }
    }

    // --- PILULE FLOTTANTE "RETOUR À L'ACADÉMIE" (AVEC BOUTON FERMER) ---
    function showReturnPill(ctx) {
        returnContext = ctx;
        if (!returnPillEl) {
            returnPillEl = document.createElement('div');
            returnPillEl.id = 'acd-return-pill';
            returnPillEl.className = 'acd-return-pill';
            returnPillEl.addEventListener('click', (e) => {
                if (e.target.closest('[data-acd-dismiss-return]')) {
                    hideReturnPill();
                    return;
                }
                const saved = returnContext;
                hideReturnPill();
                if (typeof window.closeModal === 'function') window.closeModal('agentDetailModal');
                if (saved && saved.guideId) {
                    openAcademieModal(saved.guideId).then(() => {
                        if (scrollEl && saved.scrollTop) {
                            requestAnimationFrame(() => { scrollEl.scrollTop = saved.scrollTop; });
                        }
                    });
                } else {
                    openAcademieModal(null);
                }
            });
            document.body.appendChild(returnPillEl);
        }
        returnPillEl.innerHTML = `
            <button type="button" class="acd-return-pill-main">
                ${ICONS.back}<span>Retour Académie • EP. ${escapeHTML(ctx.episode || '01')}</span>
            </button>
            <button type="button" class="acd-return-pill-close" data-acd-dismiss-return aria-label="Masquer le bouton de retour">${ICONS.cross}</button>
        `;
        requestAnimationFrame(() => returnPillEl.classList.add('is-visible'));
    }

    function hideReturnPill() {
        returnContext = null;
        if (returnPillEl) returnPillEl.classList.remove('is-visible');
    }

    // --- PROGRESSION DE LECTURE, SOMMAIRE ACTIF & SCROLL-TO-TOP ---
    function toggleProgressBar(show) {
        const track = modalEl?.querySelector('#acd-progress-track');
        const bar = modalEl?.querySelector('#acd-progress-bar');
        if (track) track.classList.toggle('is-visible', !!show);
        if (bar && !show) bar.style.transform = 'scaleX(0)';
    }

    function hideScrollTop() {
        const btn = modalEl?.querySelector('#acd-scroll-top-btn');
        if (btn) btn.classList.remove('is-visible');
    }

    function updateReadProgress() {
        if (!scrollEl || currentView !== 'reader') return;
        const max = scrollEl.scrollHeight - scrollEl.clientHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, scrollEl.scrollTop / max)) : 0;
        const bar = modalEl.querySelector('#acd-progress-bar');
        if (bar) bar.style.transform = `scaleX(${ratio.toFixed(4)})`;

        // Masque le bouton retour en haut près du footer pour ne jamais gêner "Suivant"
        const topBtn = modalEl.querySelector('#acd-scroll-top-btn');
        if (topBtn) {
            const nearBottom = max > 0 && scrollEl.scrollTop >= max - 120;
            topBtn.classList.toggle('is-visible', scrollEl.scrollTop > 420 && !nearBottom);
        }

        const guide = findCurrentGuide();
        if (guide) {
            const totalMin = parseMinutes(guide.readTime);
            const rem = Math.max(1, Math.ceil(totalMin * (1 - ratio)));
            const etaEl = modalEl.querySelector('#acd-toc-eta');
            const mobEtaEl = modalEl.querySelector('#acd-mob-eta');
            if (etaEl) etaEl.textContent = ratio >= 0.94 ? 'Terminé' : `~${rem} min`;
            if (mobEtaEl) mobEtaEl.textContent = ratio >= 0.94 ? '✓' : `~${rem}m`;
        }

        if (currentGuideId) {
            progMap[currentGuideId] = { pct: Math.round(ratio * 100), scrollTop: Math.round(scrollEl.scrollTop) };
            saveMap(PROG_STORAGE_KEY, progMap);
        }

        const sections = modalEl.querySelectorAll('[data-acd-chapter]');
        if (!sections.length) return;

        let activeId = sections[0].id;
        let activeIdx = 0;
        if (max > 0 && scrollEl.scrollTop >= max - 28) {
            activeIdx = sections.length - 1;
            activeId = sections[activeIdx].id;
        } else {
            const containerTop = scrollEl.getBoundingClientRect().top;
            sections.forEach((sec, idx) => {
                if (sec.getBoundingClientRect().top - containerTop <= 155) {
                    activeId = sec.id;
                    activeIdx = idx;
                }
            });
        }

        for (let i = 0; i < activeIdx; i++) seenChapters.add(sections[i].id);

        modalEl.querySelectorAll('.acd-toc-btn').forEach(btn => {
            const jid = btn.getAttribute('data-acd-jump');
            btn.classList.toggle('is-active', jid === activeId);
            btn.classList.toggle('is-seen', seenChapters.has(jid) && jid !== activeId);
        });

        const mobileToc = modalEl.querySelector('#acd-toc-mobile');
        if (mobileToc) {
            mobileToc.querySelectorAll('.acd-toc-pill-m').forEach(btn => {
                const isAct = btn.getAttribute('data-acd-jump') === activeId;
                const wasAct = btn.classList.contains('is-active');
                btn.classList.toggle('is-active', isAct);
                if (isAct && !wasAct) {
                    try { btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (e) {}
                }
            });
        }
    }

    // --- PARTAGE DE LIEN DIRECT ---
    function copyLink(url, triggerBtn = null) {
        const feedback = () => {
            if (triggerBtn) {
                const span = triggerBtn.querySelector('span');
                triggerBtn.classList.add('is-copied');
                if (span && !triggerBtn.dataset.prevTxt) {
                    triggerBtn.dataset.prevTxt = span.textContent;
                    span.textContent = 'Copié !';
                }
                setTimeout(() => {
                    if (span && triggerBtn.dataset.prevTxt) {
                        span.textContent = triggerBtn.dataset.prevTxt;
                        delete triggerBtn.dataset.prevTxt;
                    }
                    triggerBtn.classList.remove('is-copied');
                }, 1800);
            }
            const toast = document.getElementById('toastNotification');
            if (!toast) return;
            toast.classList.remove('-translate-y-32', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');
            clearTimeout(window.__toastTimer);
            window.__toastTimer = setTimeout(() => {
                toast.classList.remove('translate-y-0', 'opacity-100');
                toast.classList.add('-translate-y-32', 'opacity-0');
            }, 2600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(feedback).catch(() => {});
        } else {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); feedback(); } catch (e) {}
            document.body.removeChild(ta);
        }
    }

    // --- NAVIGATION INTERNE, SYNCHRO HISTORIQUE MOBILE & OUVERTURE / FERMETURE ---
    function findCurrentGuide() {
        if (!guidesData || !currentGuideId) return null;
        return (guidesData.guides || []).find(g => g.id === currentGuideId) || null;
    }

    function waitForPendingBack() {
        return new Promise((resolve) => {
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                window.removeEventListener('popstate', onPop, true);
                clearTimeout(timer);
                setTimeout(resolve, 0);
            };
            const onPop = () => finish();
            window.addEventListener('popstate', onPop, true);
            const timer = setTimeout(finish, 120);
        });
    }

    function openGuideInReader(guideId, pushHistory = true, chapterId = null) {
        historySyncToken++;
        isSyncingHistory = false;
        const wasReader = currentView === 'reader';
        renderReader(guideId, chapterId);
        const hash = chapterId ? `#${encodeURIComponent(chapterId)}` : '';
        const url = `/?academie=${encodeURIComponent(guideId)}${hash}`;
        const st = { academieModal: true, academieView: 'reader', guideId, chapterId };

        if (pushHistory && !wasReader) {
            window.history.pushState(st, '', url);
            historyDepth = Math.max(historyDepth, 1) + 1;
        } else {
            window.history.replaceState(st, '', url);
        }
    }

    function returnToBoard(fromPopstate = false) {
        if (!fromPopstate && historyDepth >= 2) {
            window.history.back();
            return;
        }
        renderBoard(true);
        if (!fromPopstate) {
            window.history.replaceState({ academieModal: true, academieView: 'board' }, '', '/?academie');
        }
    }

    async function openAcademieModal(initialGuideId = null, isAutoOpen = false) {
        ensureDOM();
        hideReturnPill();

        const myToken = ++historySyncToken;
        const wasVisible = modalEl.classList.contains('visible');
        const noUserGesture = isAutoOpen || (navigator.userActivation ? !navigator.userActivation.hasBeenActive : false);
        const waitBack = !wasVisible && !noUserGesture && (Boolean(window.history.state) || window.innerWidth < 768);

        if (!wasVisible) {
            lastFocusedEl = document.activeElement;
            originalDocTitle = document.title;
        }

        document.body.classList.add('modal-open');
        modalEl.setAttribute('aria-hidden', 'false');

        if (!isAcademieOn()) {
            renderMaintenance();
            requestAnimationFrame(() => modalEl.classList.add('visible'));
            if (!wasVisible) {
                if (noUserGesture) {
                    window.history.replaceState({ academieModal: true, academieView: 'maintenance' }, '', window.location.href);
                    historyDepth = 0;
                } else {
                    isSyncingHistory = true;
                    if (waitBack) await waitForPendingBack();
                    if (myToken === historySyncToken && !window.history.state?.academieModal) {
                        window.history.pushState({ academieModal: true, academieView: 'maintenance' }, '', window.location.href);
                        historyDepth = 1;
                    }
                    isSyncingHistory = false;
                }
            }
            return;
        }

        if (!guidesData) {
            renderSkeleton();
            requestAnimationFrame(() => modalEl.classList.add('visible'));
        }

        isSyncingHistory = waitBack;
        const [data] = await Promise.all([
            loadGuidesData(),
            waitBack ? waitForPendingBack() : Promise.resolve()
        ]);

        if (myToken !== historySyncToken) return;

        if (!data) {
            isSyncingHistory = false;
            renderNetworkError();
            requestAnimationFrame(() => modalEl.classList.add('visible'));
            return;
        }

        const hashCh = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : null;
        const validInitial = initialGuideId && (data.guides || []).some(g => g.id === initialGuideId);

        if (validInitial) {
            if (!wasVisible) {
                const readerUrl = `/?academie=${encodeURIComponent(initialGuideId)}${hashCh ? '#' + encodeURIComponent(hashCh) : ''}`;
                const readerState = { academieModal: true, academieView: 'reader', guideId: initialGuideId, chapterId: hashCh };
                if (noUserGesture) {
                    window.history.replaceState(readerState, '', readerUrl);
                    historyDepth = 0;
                } else {
                    window.history.replaceState({ academieModal: true, academieView: 'board' }, '', '/?academie');
                    window.history.pushState(readerState, '', readerUrl);
                    historyDepth = 2;
                }
            }
            renderReader(initialGuideId, hashCh);
        } else {
            if (!wasVisible && !window.history.state?.academieModal) {
                if (noUserGesture) {
                    window.history.replaceState({ academieModal: true, academieView: 'board' }, '', '/?academie');
                    historyDepth = 0;
                } else {
                    window.history.pushState({ academieModal: true, academieView: 'board' }, '', '/?academie');
                    historyDepth = 1;
                }
            }
            renderBoard(true);
        }

        isSyncingHistory = false;

        requestAnimationFrame(() => {
            modalEl.classList.add('visible');
            const backBtn = modalEl.querySelector('[data-acd-back]');
            if (backBtn && !wasVisible) backBtn.focus({ preventScroll: true });
        });
    }

    function closeAcademieModal(fromPopstate = false) {
        historySyncToken++;
        isSyncingHistory = false;
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        closeGlossary();
        closeMemo();
        modalEl.classList.remove('visible');
        modalEl.setAttribute('aria-hidden', 'true');
        historyDepth = 0;
        document.title = originalDocTitle;

        const aModal = document.getElementById('agentDetailModal');
        const fModal = document.getElementById('factionModal');
        if ((!aModal || aModal.classList.contains('hidden')) && (!fModal || fModal.classList.contains('hidden'))) {
            document.body.classList.remove('modal-open');
        }

        if (fromPopstate !== true) {
            if (window.history.state?.academieModal || window.location.search.includes('academie')) {
                window.history.replaceState({}, '', '/');
            }
        }

        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            try { lastFocusedEl.focus({ preventScroll: true }); } catch (e) {}
            lastFocusedEl = null;
        }
    }

    // --- MISE À JOUR CIBLÉE DES WIDGETS (SANS SAUT DE BARRE SUR MOBILE) ---
    function updateWidget(btn, attrName, renderer) {
        const root = btn.closest('[data-acd-widget]');
        const guide = findCurrentGuide();
        if (!root || !guide) return;

        const chIdx = parseInt(root.getAttribute('data-acd-ch'), 10);
        const blkIdx = parseInt(root.getAttribute('data-acd-blk'), 10);
        const nextIdx = parseInt(btn.getAttribute(attrName), 10) || 0;
        const block = guide.chapters?.[chIdx]?.blocks?.[blkIdx];
        if (!block) return;

        const wasTabClick = btn.getAttribute('role') === 'tab';
        const prevRail = root.querySelector('.acd-sim-tabs, .acd-elem-tabs');
        const prevScrollLeft = prevRail ? prevRail.scrollLeft : 0;

        const wKey = `${chIdx}-${blkIdx}`;
        widgetState[wKey] = nextIdx;
        root.innerHTML = renderer(block, guide, nextIdx, wKey);

        const newRail = root.querySelector('.acd-sim-tabs, .acd-elem-tabs');
        if (newRail) newRail.scrollLeft = prevScrollLeft;

        const activeBtn = root.querySelector(`[role="tab"][${attrName}="${nextIdx}"]`) || root.querySelector(`[${attrName}="${nextIdx}"]`);
        if (activeBtn) {
            if (window.matchMedia('(hover: hover)').matches) {
                activeBtn.focus({ preventScroll: true });
            }
            if (!wasTabClick && newRail && newRail.contains(activeBtn)) {
                const railRect = newRail.getBoundingClientRect();
                const btnRect = activeBtn.getBoundingClientRect();
                if (btnRect.left < railRect.left) {
                    newRail.scrollLeft += (btnRect.left - railRect.left) - 8;
                } else if (btnRect.right > railRect.right) {
                    newRail.scrollLeft += (btnRect.right - railRect.right) + 8;
                }
            }
        }
    }

    function rerenderWidgetRoot(root, renderer) {
        const guide = findCurrentGuide();
        if (!root || !guide) return;
        const chIdx = parseInt(root.getAttribute('data-acd-ch'), 10);
        const blkIdx = parseInt(root.getAttribute('data-acd-blk'), 10);
        const block = guide.chapters?.[chIdx]?.blocks?.[blkIdx];
        if (!block) return;

        const prevRail = root.querySelector('.acd-sim-tabs, .acd-elem-tabs');
        const prevScrollLeft = prevRail ? prevRail.scrollLeft : 0;

        const wKey = `${chIdx}-${blkIdx}`;
        root.innerHTML = renderer(block, guide, widgetState[wKey] || 0, wKey);

        const newRail = root.querySelector('.acd-sim-tabs, .acd-elem-tabs');
        if (newRail) newRail.scrollLeft = prevScrollLeft;
    }

    // --- ÉVÉNEMENTS DÉLÉGUÉS ---
    function bindEvents() {
        modalEl.addEventListener('click', (e) => {
            if (!e.target.closest('.acd-gloss-term') && !e.target.closest('#acd-gloss-popover')) {
                closeGlossary();
            }

            if (e.target.closest('[data-acd-close-gloss]') || e.target.id === 'acd-gloss-backdrop') { closeGlossary(); return; }
            if (e.target.closest('[data-acd-close-memo]') || e.target.id === 'acd-memo-overlay') { closeMemo(); return; }

            const glossBtn = e.target.closest('.acd-gloss-term');
            if (glossBtn) { openGlossary(glossBtn); return; }

            if (e.target.closest('[data-acd-back]')) {
                if (currentView === 'reader') returnToBoard(false);
                else closeAcademieModal(false);
                return;
            }

            if (e.target.closest('[data-acd-brand-home]')) {
                if (currentView === 'reader') returnToBoard(false);
                else if (scrollEl) scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            // Bouton loupe mobile (déplie/replie la barre recherche + filtres)
            if (e.target.closest('[data-acd-toggle-mob-search]')) {
                mobileSearchOpen = !mobileSearchOpen;
                const tb = modalEl.querySelector('#acd-board-toolbar');
                if (tb) tb.classList.toggle('is-mob-open', mobileSearchOpen);
                syncMobileSearchBtn();
                if (mobileSearchOpen) {
                    const inp = modalEl.querySelector('#acd-board-search');
                    if (inp) {
                        requestAnimationFrame(() => {
                            try { tb?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_e) {}
                            inp.focus();
                        });
                    }
                }
                return;
            }

            if (e.target.closest('[data-acd-retry]')) {
                renderSkeleton();
                loadGuidesData(true).then(d => d ? renderBoard(true) : renderNetworkError());
                return;
            }

            if (e.target.closest('[data-acd-scroll-top]')) {
                if (scrollEl) scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            if (e.target.closest('[data-acd-open-memo]')) { openMemo(); return; }

            const catBtn = e.target.closest('[data-acd-cat]');
            if (catBtn) {
                currentCategory = catBtn.getAttribute('data-acd-cat') || 'all';
                modalEl.querySelectorAll('[data-acd-cat]').forEach(b =>
                    b.classList.toggle('is-active', b.getAttribute('data-acd-cat') === currentCategory)
                );
                syncTopbarSlider(true);
                refreshBoardResultsOnly();
                return;
            }

            if (e.target.closest('[data-acd-clear-search]')) {
                searchQuery = '';
                const inp = modalEl.querySelector('#acd-board-search');
                if (inp) { inp.value = ''; inp.focus(); }
                refreshBoardResultsOnly();
                return;
            }
            if (e.target.closest('[data-acd-toggle-unread]')) {
                onlyUnread = !onlyUnread;
                refreshBoardResultsOnly();
                return;
            }
            if (e.target.closest('[data-acd-toggle-sort]')) {
                sortMode = sortMode === 'course' ? 'recent' : 'course';
                refreshBoardResultsOnly();
                return;
            }
            if (e.target.closest('[data-acd-reset-filters]')) {
                currentCategory = 'all'; searchQuery = ''; onlyUnread = false;
                const inp = modalEl.querySelector('#acd-board-search');
                if (inp) inp.value = '';
                modalEl.querySelectorAll('[data-acd-cat]').forEach(b =>
                    b.classList.toggle('is-active', b.getAttribute('data-acd-cat') === 'all')
                );
                syncTopbarSlider(true);
                refreshBoardResultsOnly();
                return;
            }

            // Reset progression sécurisé en 2 taps (évite l'effacement accidentel au doigt)
            const resetProgBtn = e.target.closest('[data-acd-reset-progress]');
            if (resetProgBtn) {
                if (!resetProgBtn.classList.contains('is-confirm')) {
                    resetProgBtn.classList.add('is-confirm');
                    resetProgBtn.innerHTML = '<span>Confirmer&nbsp;?</span>';
                    clearTimeout(resetConfirmTimer);
                    resetConfirmTimer = setTimeout(() => {
                        if (resetProgBtn.isConnected) {
                            resetProgBtn.classList.remove('is-confirm');
                            resetProgBtn.innerHTML = ICONS.reset;
                        }
                    }, 3000);
                    return;
                }
                clearTimeout(resetConfirmTimer);
                readSet.clear(); progMap = {};
                onlyUnread = false;
                saveSet(READ_STORAGE_KEY, readSet);
                saveMap(PROG_STORAGE_KEY, progMap);
                renderBoard(false);
                return;
            }

            const openBtn = e.target.closest('[data-acd-open]');
            if (openBtn) {
                if (openBtn.tagName === 'A' && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)) return;
                e.preventDefault();
                const gid = openBtn.getAttribute('data-acd-open');
                const targetCh = openBtn.getAttribute('data-acd-target-ch') || null;
                if (gid) openGuideInReader(gid, currentView === 'board', targetCh);
                return;
            }

            const nextBtn = e.target.closest('[data-acd-next-guide]');
            if (nextBtn) {
                if (currentGuideId && !readSet.has(currentGuideId)) {
                    readSet.add(currentGuideId);
                    saveSet(READ_STORAGE_KEY, readSet);
                }
                const nid = nextBtn.getAttribute('data-acd-next-guide');
                if (nid) openGuideInReader(nid, false);
                return;
            }

            const jumpBtn = e.target.closest('[data-acd-jump]');
            if (jumpBtn) { scrollToChapter(jumpBtn.getAttribute('data-acd-jump'), 'smooth'); return; }

            const vidBtn = e.target.closest('[data-acd-video]');
            if (vidBtn) {
                const vidId = vidBtn.getAttribute('data-acd-video');
                const ts = parseInt(vidBtn.getAttribute('data-acd-ts') || '0', 10) || 0;
                if (vidId) {
                    if (typeof window.openVideoModal === 'function') window.openVideoModal(vidId, ts, e);
                    else window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(vidId)}&t=${ts}s`, '_blank', 'noopener,noreferrer');
                }
                return;
            }

            const shareBoardBtn = e.target.closest('[data-acd-share-board]');
            if (shareBoardBtn) { copyLink(`${window.location.origin}/?academie`, shareBoardBtn); return; }

            const shareBtn = e.target.closest('[data-acd-share]');
            if (shareBtn) {
                const gid = shareBtn.getAttribute('data-acd-share');
                copyLink(`${window.location.origin}/?academie=${encodeURIComponent(gid)}`, shareBtn);
                return;
            }

            const shareChBtn = e.target.closest('[data-acd-share-ch]');
            if (shareChBtn && currentGuideId) {
                const cid = shareChBtn.getAttribute('data-acd-share-ch');
                copyLink(`${window.location.origin}/?academie=${encodeURIComponent(currentGuideId)}#${encodeURIComponent(cid)}`, shareChBtn);
                return;
            }

            const readBtn = e.target.closest('[data-acd-toggle-read]');
            if (readBtn) {
                const gid = readBtn.getAttribute('data-acd-toggle-read');
                if (!gid) return;
                if (readSet.has(gid)) readSet.delete(gid);
                else readSet.add(gid);
                saveSet(READ_STORAGE_KEY, readSet);
                const isDone = readSet.has(gid);
                readBtn.classList.toggle('is-done', isDone);
                readBtn.classList.remove('is-pop');
                if (isDone) {
                    void readBtn.offsetWidth;
                    readBtn.classList.add('is-pop');
                }
                const lbl = readBtn.querySelector('span');
                if (lbl) lbl.textContent = isDone ? 'Cours terminé' : 'Marquer comme lu';
                return;
            }

            const agentBtn = e.target.closest('[data-acd-agent]');
            if (agentBtn) {
                const agentKey = agentBtn.getAttribute('data-acd-agent');
                if (agentKey && typeof window.openAgentDetail === 'function') {
                    const g = findCurrentGuide();
                    const savedCtx = { guideId: currentGuideId, episode: g?.episode, scrollTop: scrollEl ? scrollEl.scrollTop : 0 };
                    closeAcademieModal(false);
                    window.openAgentDetail(agentKey);
                    showReturnPill(savedCtx);
                }
                return;
            }

            const roleBtn = e.target.closest('[data-acd-role-filter]');
            if (roleBtn) {
                const roleKey = roleBtn.getAttribute('data-acd-role-filter');
                if (roleKey && typeof window.filterByRoleFromGuide === 'function') {
                    const g = findCurrentGuide();
                    const savedCtx = { guideId: currentGuideId, episode: g?.episode, scrollTop: scrollEl ? scrollEl.scrollTop : 0 };
                    closeAcademieModal(false);
                    window.filterByRoleFromGuide(roleKey);
                    showReturnPill(savedCtx);
                }
                return;
            }

            const simBtn = e.target.closest('[data-acd-sim]');
            if (simBtn) { updateWidget(simBtn, 'data-acd-sim', (blk, _g, idx) => renderSynergySimInner(blk, idx)); return; }

            const sbPick = e.target.closest('[data-acd-sb-pick]');
            if (sbPick) {
                const key = sbPick.getAttribute('data-acd-sb-pick');
                const existingIdx = sandboxSelection.indexOf(key);
                if (existingIdx !== -1) sandboxSelection[existingIdx] = null;
                else {
                    const freeIdx = sandboxSelection.indexOf(null);
                    if (freeIdx === -1) return;
                    sandboxSelection[freeIdx] = key;
                }
                rerenderWidgetRoot(sbPick.closest('[data-acd-widget]'), (blk, _g, idx) => renderSynergySimInner(blk, idx));
                return;
            }

            const sbRem = e.target.closest('[data-acd-sb-remove]');
            if (sbRem) {
                const idx = parseInt(sbRem.getAttribute('data-acd-sb-remove'), 10);
                if (idx >= 0 && idx < 3) sandboxSelection[idx] = null;
                rerenderWidgetRoot(sbRem.closest('[data-acd-widget]'), (blk, _g, i) => renderSynergySimInner(blk, i));
                return;
            }

            const sbClear = e.target.closest('[data-acd-sb-clear]');
            if (sbClear) {
                sandboxSelection = [null, null, null];
                rerenderWidgetRoot(sbClear.closest('[data-acd-widget]'), (blk, _g, i) => renderSynergySimInner(blk, i));
                return;
            }

            const bridgeBtn = e.target.closest('[data-acd-bridge]');
            if (bridgeBtn) {
                const root = bridgeBtn.closest('[data-acd-widget]');
                const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                bridgeActiveState[wKey] = bridgeBtn.getAttribute('data-acd-bridge') === '1';
                rerenderWidgetRoot(root, (blk) => renderBridgeInner(blk, bridgeActiveState[wKey]));
                return;
            }

            const elemBtn = e.target.closest('[data-acd-elem]');
            if (elemBtn) { updateWidget(elemBtn, 'data-acd-elem', renderElementLabInner); return; }

            const elemModeBtn = e.target.closest('[data-acd-elem-mode]');
            if (elemModeBtn) {
                const root = elemModeBtn.closest('[data-acd-widget]');
                const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                elemViewMode[wKey] = elemModeBtn.getAttribute('data-acd-elem-mode');
                rerenderWidgetRoot(root, renderElementLabInner);
                return;
            }

            const elemRow = e.target.closest('[data-acd-elem-pick]');
            if (elemRow) {
                const root = elemRow.closest('[data-acd-widget]');
                const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                elemViewMode[wKey] = 'detail';
                widgetState[wKey] = parseInt(elemRow.getAttribute('data-acd-elem-pick'), 10) || 0;
                rerenderWidgetRoot(root, renderElementLabInner);
                return;
            }

            const procBtn = e.target.closest('[data-acd-sim-proc]');
            if (procBtn) {
                const panel = procBtn.closest('.acd-elem-panel');
                const stage = panel?.querySelector('.acd-proc-stage');
                const label = procBtn.getAttribute('data-acd-sim-proc') || 'ANOMALIE';
                if (stage) {
                    stage.innerHTML = `
                        <div class="acd-proc-sim-run">
                            <div class="acd-proc-bar"><span></span></div>
                            <span class="acd-proc-flash">${escapeHTML(label)}&nbsp;!</span>
                        </div>`;
                }
                return;
            }

            const shiyuBtn = e.target.closest('[data-acd-shiyu]');
            if (shiyuBtn) { updateWidget(shiyuBtn, 'data-acd-shiyu', renderShiyuNodesInner); return; }

            const shiyuPreset = e.target.closest('[data-acd-shiyu-preset]');
            if (shiyuPreset) {
                const root = shiyuPreset.closest('[data-acd-widget]');
                const box = shiyuPreset.closest('.acd-chrono-sim');
                const sec = parseInt(shiyuPreset.getAttribute('data-acd-shiyu-preset'), 10) || 0;
                if (root && box) {
                    const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                    shiyuSliderSec[wKey] = sec;
                    applyShiyuSliderUI(box, sec);
                }
                return;
            }

            const quizOpt = e.target.closest('[data-acd-quiz-q]');
            if (quizOpt) {
                const root = quizOpt.closest('[data-acd-widget]');
                const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                const qi = parseInt(quizOpt.getAttribute('data-acd-quiz-q'), 10);
                const oi = parseInt(quizOpt.getAttribute('data-acd-quiz-o'), 10);
                if (!quizAnswers[wKey]) quizAnswers[wKey] = {};
                quizAnswers[wKey][qi] = oi;
                rerenderWidgetRoot(root, (blk) => renderQuizInner(blk, wKey));
                return;
            }

            const quizReset = e.target.closest('[data-acd-quiz-reset]');
            if (quizReset) {
                const root = quizReset.closest('[data-acd-widget]');
                const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                delete quizAnswers[wKey];
                rerenderWidgetRoot(root, (blk) => renderQuizInner(blk, wKey));
            }
        });

        // Recherche fluide sans détruire l'input + slider Shiyu
        modalEl.addEventListener('input', (e) => {
            if (e.target.id === 'acd-board-search') {
                searchQuery = e.target.value;
                refreshBoardResultsOnly();
                return;
            }
            if (e.target.matches('[data-acd-shiyu-slider]')) {
                const root = e.target.closest('[data-acd-widget]');
                const box = e.target.closest('.acd-chrono-sim');
                const sec = parseInt(e.target.value, 10) || 0;
                if (root && box) {
                    const wKey = `${root.getAttribute('data-acd-ch')}-${root.getAttribute('data-acd-blk')}`;
                    shiyuSliderSec[wKey] = sec;
                    applyShiyuSliderUI(box, sec);
                }
            }
        });

        modalEl.addEventListener('change', (e) => {
            if (e.target.matches('[data-acd-ep-select]')) {
                const gid = e.target.value;
                if (gid) openGuideInReader(gid, false);
            }
        });

        scrollEl.addEventListener('scroll', () => {
            if (!glossaryPopEl?.classList.contains('is-sheet')) closeGlossary();
            if (scrollTicking || currentView !== 'reader') return;
            scrollTicking = true;
            requestAnimationFrame(() => {
                updateReadProgress();
                scrollTicking = false;
            });
        }, { passive: true });

        window.addEventListener('resize', () => {
            if (modalEl && modalEl.classList.contains('visible')) {
                syncTopbarSlider(false);
                closeGlossary();
            }
        }, { passive: true });

        // Clavier : Échap (hiérarchie propre), Focus Trap (Tab), Flèches dans tablists
        document.addEventListener('keydown', (e) => {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            const videoModal = document.getElementById('videoModal');
            if (videoModal && !videoModal.classList.contains('hidden')) return;

            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (glossaryPopEl?.classList.contains('is-open')) { closeGlossary(); return; }
                if (modalEl.querySelector('#acd-memo-overlay')?.classList.contains('is-open')) { closeMemo(); return; }
                if (currentView === 'reader') returnToBoard(false);
                else closeAcademieModal(false);
                return;
            }

            if (e.key === 'Tab') {
                const focusables = [...modalEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
                    .filter(el => el.offsetParent !== null);
                if (!focusables.length) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
                return;
            }

            if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement?.getAttribute('role') === 'tab') {
                const list = document.activeElement.closest('[role="tablist"]');
                if (!list) return;
                const tabs = [...list.querySelectorAll('[role="tab"]')];
                const idx = tabs.indexOf(document.activeElement);
                if (idx === -1) return;
                e.preventDefault();
                const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
                next.click();
                next.focus();
            }
        });

        // Bouton Retour navigateur / mobile (protégé contre la course mobileFilterModal)
        window.addEventListener('popstate', (e) => {
            if (isSyncingHistory || !modalEl || !modalEl.classList.contains('visible')) return;
            const st = e.state || {};
            if (st.academieModal) {
                if (st.academieView === 'reader' && st.guideId) {
                    renderReader(st.guideId, st.chapterId || null);
                } else if (st.academieView === 'board') {
                    historyDepth = 1;
                    renderBoard(true);
                } else {
                    renderMaintenance();
                }
            } else {
                closeAcademieModal(true);
            }
        });
    }

    window.__realOpenAcademieModal = openAcademieModal;
    window.closeAcademieModal = closeAcademieModal;
})();
