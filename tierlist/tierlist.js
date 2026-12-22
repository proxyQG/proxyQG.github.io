// tierlist/tierlist.js — Module isolé Tier List ProxyQG (v5)
(function () {
    try {
        const TIER_DEFS = [
            {
                id: 'APEX',
                slug: 'apex',
                code: 'APEX',
                color: '#ff3b5c',
                fr: { name: 'Incontournables', desc: 'Au sommet du jeu : domine Shiyu Defense et Deadly Assault sans compromis.' },
                en: { name: 'Unrivaled', desc: 'At the very top: dominates Shiyu Defense and Deadly Assault effortlessly.' }
            },
            {
                id: 'S+',
                slug: 's-plus',
                code: 'S+',
                color: '#ff7b1c',
                fr: { name: 'Avant-Garde', desc: 'Élite du endgame : clears très rapides portés par des synergies de premier plan.' },
                en: { name: 'Vanguard', desc: 'Endgame elite: fast, consistent clears backed by premier team synergies.' }
            },
            {
                id: 'S',
                slug: 's',
                code: 'S',
                color: '#d7f70c',
                fr: { name: 'Valeurs Sûres', desc: 'Pilier fiable : rentabilise largement votre investissement sur tous les modes.' },
                en: { name: 'Core Pillars', desc: 'Dependable performer that comfortably clears all endgame content.' }
            },
            {
                id: 'A',
                slug: 'a',
                code: 'A',
                color: '#38bdf8',
                fr: { name: 'Opérationnels', desc: 'Choix solide qui brille avec de bons disques ou un partenaire dédié.' },
                en: { name: 'Battle-Ready', desc: 'Solid pick that shines with good Drive Discs or a dedicated partner.' }
            },
            {
                id: 'B',
                slug: 'b',
                code: 'B',
                color: '#a855f7',
                fr: { name: 'Situationnels', desc: 'Efficace dans des compositions ciblées ou sur des rotations favorables.' },
                en: { name: 'Situational', desc: 'Effective in specific matchups, niches, or accessible team setups.' }
            },
            {
                id: 'C',
                slug: 'c',
                code: 'C',
                color: '#71717a',
                fr: { name: 'En Retrait', desc: 'Dépassé par les sorties récentes : jouable par passion avec un fort investissement.' },
                en: { name: 'Outpaced', desc: 'Outpaced by newer releases: viable with heavy investment and dedication.' }
            }
        ];

        const TIER_ALIASES = { APEX: 'APEX', 'S+': 'S+', EX: 'S+', S: 'S', A: 'A', B: 'B', C: 'C' };

        const ROLE_DEFS = [
            { id: 'Attack',  color: '#f05432', fr: 'Attaque',  en: 'Attack',  icon: 'assets/Rôles/Attack.webp',  col: 'dps' },
            { id: 'Anomaly', color: '#c084fc', fr: 'Anomalie', en: 'Anomaly', icon: 'assets/Rôles/Anomaly.webp', col: 'anomaly' },
            { id: 'Rupture', color: '#f59e0b', fr: 'Rupture',  en: 'Rupture', icon: 'assets/Rôles/Rupture.webp', col: 'dps' },
            { id: 'Armorer', color: '#38bdf8', fr: 'Forge',    en: 'Armorer', icon: 'assets/Rôles/Armorer.webp', col: 'dps' },
            { id: 'Stun',    color: '#facc15', fr: 'Stun',     en: 'Stun',    icon: 'assets/Rôles/Stun.webp',    col: 'stun' },
            { id: 'Support', color: '#4ade80', fr: 'Soutien',  en: 'Support', icon: 'assets/Rôles/Support.webp', col: 'support' },
            { id: 'Defense', color: '#2dd4bf', fr: 'Défense',  en: 'Defense', icon: 'assets/Rôles/Defense.webp', col: 'support' }
        ];

        const MATRIX_COLS = [
            { id: 'dps',     color: '#f05432', fr: 'Attaque · Rupture · Forge', en: 'Attack · Rupture · Armorer', roles: ['Attack', 'Rupture', 'Armorer'], icons: ['assets/Rôles/Attack.webp', 'assets/Rôles/Rupture.webp', 'assets/Rôles/Armorer.webp'] },
            { id: 'anomaly', color: '#c084fc', fr: 'Anomalie',                  en: 'Anomaly',                    roles: ['Anomaly'],                      icons: ['assets/Rôles/Anomaly.webp'] },
            { id: 'stun',    color: '#facc15', fr: 'Stun',                      en: 'Stun',                       roles: ['Stun'],                         icons: ['assets/Rôles/Stun.webp'] },
            { id: 'support', color: '#4ade80', fr: 'Soutien · Défense',         en: 'Support · Defense',          roles: ['Support', 'Defense'],           icons: ['assets/Rôles/Support.webp', 'assets/Rôles/Defense.webp'] }
        ];

        const TAG_EXPLAIN = {
            NEW:    { cls: 't-new',    label: 'NEW',    fr: 'Nouvel agent de la mise à jour en cours.', en: 'New release from the current patch.' },
            BETA:   { cls: 't-beta',   label: 'BETA',   fr: 'Classement provisoire avant la sortie officielle.', en: 'Provisional placement prior to official release.' },
            UP:     { cls: 't-up',     label: '▲',      fr: 'En hausse suite aux buffs ou synergies récentes.', en: 'Rising due to recent buffs or new synergies.' },
            DOWN:   { cls: 't-down',   label: '▼',      fr: 'En baisse face à l’évolution de la méta.', en: 'Trending down in the current endgame meta.' },
            EXPERT: { cls: 't-expert', label: 'EXPERT', fr: 'Exécution technique exigeante pour atteindre ce rang.', en: 'Requires tight execution to reach this tier.' },
            P6:     { cls: 't-inv',    label: 'P6',     fr: 'Évalué avec son Éveil de Potentiel activé.', en: 'Evaluated with Potential Awakening upgrades active.' },
            M6:     { cls: 't-inv-a',  label: 'M6',     fr: 'Agent de Rang A évalué à Mindscape 6.', en: 'A-Rank Agent evaluated at Mindscape 6.' },
            M2:     { cls: 't-inv',    label: 'M2',     fr: 'Évalué avec son Mindscape 2 pris en compte.', en: 'Evaluated with Mindscape 2 considered.' }
        };

        const STD_ELEMS = ['Physical', 'Fire', 'Ice', 'Electric', 'Ether', 'Wind'];
        const SPEC_ELEMS = ['Frost', 'Lumiflux', 'Honed Edge', 'Auric Ink', 'Genesis Flare'];

        const ELEM_META = {
            Physical:        { color: '#e8a838', icon: 'physique.webp',      fr: 'Physique',              en: 'Physical' },
            Fire:            { color: '#f05432', icon: 'feu.webp',           fr: 'Feu',                   en: 'Fire' },
            Ice:             { color: '#00d5be', icon: 'Ice.webp',           fr: 'Glace',                 en: 'Ice' },
            Electric:        { color: '#3182eb', icon: 'electrique.webp',    fr: 'Électrique',            en: 'Electric' },
            Ether:           { color: '#f23c8a', icon: 'Ether.webp',         fr: 'Éther',                 en: 'Ether' },
            Wind:            { color: '#4da2f8', icon: 'Vent.webp',          fr: 'Vent',                  en: 'Wind' },
            Frost:           { color: '#00d5be', icon: 'Frost.webp',         fr: 'Givre',                 en: 'Frost' },
            Lumiflux:        { color: '#fba2d0', icon: 'Lumiflux.webp',      fr: 'Lumen',                 en: 'Lumiflux' },
            'Honed Edge':    { color: '#e8a838', icon: 'Honed_Edge.webp',    fr: 'Lame affûtée',          en: 'Honed Edge' },
            'Auric Ink':     { color: '#c88e34', icon: 'Auric_Ink.webp',     fr: 'Sépia',                 en: 'Auric Ink' },
            'Genesis Flare': { color: '#38bdf8', icon: 'Genesis_Flare.webp', fr: 'Flambeau de la genèse', en: 'Genesis Flare' }
        };

        const STAT_EN_FALLBACK = [
            [/Force\s*transperçante/gi, 'Sheer Force'],
            [/(?:R[ée]cup(?:[ée]ration)?|R[ée]c)\.?\s*(?:d'?\s*)?[ée]nergie/gi, 'Energy Regen'],
            [/Taux\s*Crit(?:ique)?/gi, 'CRIT Rate'],
            [/(?:D[ée]g[âa]t(?:s)?\s*Crit(?:ique)?|DGT\s*CRIT)/gi, 'CRIT DMG'],
            [/(?:Ma[îi]trise|Ma[îi]\.)\s*(?:d')?Anomalie/gi, 'Anomaly Mastery'],
            [/(?:Adresse|Adre\.)\s*(?:d')?Anomalie/gi, 'Anomaly Prof.'],
            [/Taux\s*de\s*P[EÉ]N/gi, 'PEN Ratio'],
            [/\bAttaque\b/gi, 'ATK'],
            [/\bATQ\b/g, 'ATK'],
            [/\bD[EÉ]F\b/g, 'DEF'],
            [/\bPV\b/g, 'HP']
        ];

        const STAT_FR_FALLBACK = {
            HP: 'PV',
            'HP %': 'PV %',
            'ATK %': 'ATQ %',
            Defense: 'Défense',
            'Energie Regen': "Réc. d'énergie",
            'Pen Ratio': 'Taux de PÉN',
            'PEN Ratio': 'Taux de PÉN',
            'Sheer Force': 'Force Transperçante'
        };

        const UI_TEXT = {
            fr: {
                back: 'Retour QG',
                title: 'Tier List',
                sub: 'CLASSEMENT ENDGAME',
                patchLbl: 'MAJ',
                updatedTitle: 'Mise à jour le',
                viewBands: 'Pistes',
                viewMatrix: 'Matrice',
                createBtn: 'Ma Tier List',
                agentSing: 'Agent',
                agentPlur: 'Agents',
                searchPlaceholder: 'Rechercher un agent, élément, faction...',
                allRoles: 'Toutes',
                legendBtn: 'Légende',
                reset: 'Réinit.',
                empty: 'Aucun agent ne correspond à ces filtres.',
                showAll: 'Tout afficher',
                faction: 'Faction',
                role: 'Spécialité',
                element: 'Élément',
                tierLabel: 'Palier',
                quickBuildTitle: 'Build Recommandé',
                topEngine: 'Moteur',
                topDiscs: 'Disques',
                targetStats: 'Stats cibles',
                topSquad: 'Équipe phare',
                inspectTip: 'Inspecter la fiche',
                openGuide: 'Ouvrir le Guide Complet',
                prevAgent: 'Agent précédent',
                nextAgent: 'Agent suivant',
                scrollTop: 'Haut de page',
                loadErr: 'Impossible de charger les données de la Tier List.',
                retry: 'Réessayer'
            },
            en: {
                back: 'Back to HQ',
                title: 'Tier List',
                sub: 'ENDGAME RANKINGS',
                patchLbl: 'VER',
                updatedTitle: 'Updated on',
                viewBands: 'Tracks',
                viewMatrix: 'Matrix',
                createBtn: 'My Tier List',
                agentSing: 'Agent',
                agentPlur: 'Agents',
                searchPlaceholder: 'Search agent, element, faction...',
                allRoles: 'All',
                legendBtn: 'Legend',
                reset: 'Reset',
                empty: 'No agents match these filters.',
                showAll: 'Show all',
                faction: 'Faction',
                role: 'Specialty',
                element: 'Element',
                tierLabel: 'Tier',
                quickBuildTitle: 'Recommended Build',
                topEngine: 'W-Engine',
                topDiscs: 'Drive Discs',
                targetStats: 'Target Stats',
                topSquad: 'Top Squad',
                inspectTip: 'Inspect details',
                openGuide: 'Open Full Build Guide',
                prevAgent: 'Previous agent',
                nextAgent: 'Next agent',
                scrollTop: 'Back to top',
                loadErr: 'Unable to load Tier List data.',
                retry: 'Retry'
            }
        };

        let modalEl = null;
        let dossierEl = null;
        let dataLoaded = false;
        let loadError = false;
        let ENTRIES = [];
        let META = { patch: '3.4 • P1', updated: '' };

        let metaDBs = { loaded: false, promise: null, agents: {}, engines: {}, discs: {} };
        let dossierToken = 0;
        let currentDossierAgent = null;

        let viewMode = 'bands'; // 'bands' | 'matrix'
        let activeRole = 'all';
        let activeElem = 'all';
        let searchQuery = '';
        let legendOpen = false;
        let ignoreNextPop = false;
        let tooltipGuard = false;
        let tooltipGuardTimer = null;
        let tooltipObs = null;
        let openedAt = 0;
        let shellRenderedLang = null;

        function getLang() {
            const sw = document.getElementById('langSwitcher');
            const attr = sw && sw.getAttribute('data-active');
            if (attr) return attr;
            try { return localStorage.getItem('zzz_lang') || 'fr'; } catch (e) { return 'fr'; }
        }

        function T() {
            return UI_TEXT[getLang()] || UI_TEXT.fr;
        }

        function unitFor(count) {
            const t = T();
            return count <= 1 ? t.agentSing : t.agentPlur;
        }

        function norm(s) {
            return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        }

        function displayName(rawName, lang) {
            if (rawName === 'Jane') return 'Jane Doe';
            if (rawName === 'Sunbringer') return lang === 'en' ? 'Sunbringer' : "Dame de l'Aurore";
            return rawName;
        }

        function normalizeTier(rawCode) {
            const up = String(rawCode || '').trim().toUpperCase();
            return TIER_ALIASES[up] || 'C';
        }

        function getRoleDef(roleId) {
            return ROLE_DEFS.find(r => r.id === roleId) || ROLE_DEFS[0];
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function translateStatLabel(raw, lang) {
            if (!raw) return '';
            if (typeof raw === 'object') return raw[lang] || raw.fr || raw.en || '';
            const str = String(raw);
            if (lang === 'fr') return STAT_FR_FALLBACK[str] || str;
            let out = str;
            for (let i = 0; i < STAT_EN_FALLBACK.length; i++) {
                out = out.replace(STAT_EN_FALLBACK[i][0], STAT_EN_FALLBACK[i][1]);
            }
            return out;
        }

        function isTooltipVisible() {
            const eng = document.getElementById('proxy-tooltip');
            const disc = document.getElementById('disc-tooltip-modal');
            return !!(
                (eng && eng.classList.contains('visible')) ||
                (disc && disc.classList.contains('visible'))
            );
        }

        function armTooltipGuard() {
            tooltipGuard = true;
            clearTimeout(tooltipGuardTimer);
            const attach = () => {
                if (!tooltipObs) {
                    tooltipObs = new MutationObserver(() => {
                        if (tooltipGuard && !isTooltipVisible()) {
                            clearTimeout(tooltipGuardTimer);
                            tooltipGuardTimer = setTimeout(() => { tooltipGuard = false; }, 120);
                        }
                    });
                }
                const eng = document.getElementById('proxy-tooltip');
                const disc = document.getElementById('disc-tooltip-modal');
                if (eng) tooltipObs.observe(eng, { attributes: true, attributeFilter: ['class'] });
                if (disc) tooltipObs.observe(disc, { attributes: true, attributeFilter: ['class'] });
            };
            attach();
            setTimeout(() => {
                attach();
                if (tooltipGuard && !isTooltipVisible()) tooltipGuard = false;
            }, 300);
        }

        async function fetchCachedJson(url, storageKey) {
            try {
                const cached = sessionStorage.getItem(storageKey);
                if (cached) {
                    const parsed = JSON.parse(cached);
                    if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) return parsed;
                }
            } catch (e) {
                try { sessionStorage.removeItem(storageKey); } catch (_) {}
            }
            try {
                const res = await fetch(url);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                if (data && typeof data === 'object' && Object.keys(data).length > 0) {
                    try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch (_) {}
                }
                return data || {};
            } catch (e) {
                return {};
            }
        }

        function loadMetaDBs() {
            if (metaDBs.loaded) return Promise.resolve(metaDBs);
            if (metaDBs.promise) return metaDBs.promise;
            metaDBs.promise = Promise.all([
                fetchCachedJson('js/data/agent_database.json', 'zzz_agent_db'),
                fetchCachedJson('js/data/engines.json', 'zzz_engines_db'),
                fetchCachedJson('js/data/discs.json', 'zzz_discs_db')
            ]).then(([agents, engines, discs]) => {
                metaDBs.agents = agents || {};
                metaDBs.engines = engines || {};
                metaDBs.discs = discs || {};
                metaDBs.loaded = Object.keys(metaDBs.agents).length > 0;
                return metaDBs;
            }).finally(() => { metaDBs.promise = null; });
            return metaDBs.promise;
        }

        async function loadData() {
            if (dataLoaded && ENTRIES.length > 0) return;
            const [agents, tlData] = await Promise.all([
                fetch('js/data/agents.json').then(r => r.ok ? r.json() : []).catch(() => []),
                fetch('tierlist/tierlist-data.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null)
            ]);

            const hasRankings = !!(tlData && tlData.rankings && typeof tlData.rankings === 'object' && Object.keys(tlData.rankings).length > 0);
            if (!Array.isArray(agents) || agents.length === 0 || !hasRankings) {
                loadError = true;
                dataLoaded = false;
                ENTRIES = [];
                return;
            }

            loadError = false;
            if (tlData.meta) {
                META = { ...META, ...tlData.meta };
            }

            const rankings = tlData.rankings;
            const orderMap = new Map(Object.keys(rankings).map((k, idx) => [k.toLowerCase(), idx]));
            const tierRankMap = new Map(TIER_DEFS.map((td, idx) => [td.id, idx]));

            ENTRIES = agents.map((ag, idx) => {
                const rawCfg = rankings[ag.name];
                let tier = 'C';
                let tags = [];
                let note = null;

                if (typeof rawCfg === 'string') {
                    tier = normalizeTier(rawCfg);
                } else if (rawCfg && typeof rawCfg === 'object') {
                    tier = normalizeTier(rawCfg.tier);
                    if (Array.isArray(rawCfg.tags)) tags = rawCfg.tags.map(x => String(x).toUpperCase());
                    if (rawCfg.note) note = rawCfg.note;
                }

                if (ag.status === 'beta' && !tags.includes('BETA')) tags.push('BETA');

                const roleDef = getRoleDef(ag.role);
                return {
                    ...ag,
                    tier,
                    tags,
                    note,
                    matrixCol: roleDef.col,
                    order: orderMap.has(ag.name.toLowerCase()) ? orderMap.get(ag.name.toLowerCase()) : 9999 + idx
                };
            }).sort((a, b) => {
                const ta = tierRankMap.has(a.tier) ? tierRankMap.get(a.tier) : 99;
                const tb = tierRankMap.has(b.tier) ? tierRankMap.get(b.tier) : 99;
                return ta !== tb ? ta - tb : a.order - b.order;
            });

            dataLoaded = ENTRIES.length > 0;
        }

        function createDOM() {
            if (modalEl) return;

            modalEl = document.createElement('div');
            modalEl.id = 'zzz-tierlist-modal';
            modalEl.setAttribute('role', 'dialog');
            modalEl.setAttribute('aria-modal', 'true');
            modalEl.innerHTML = `
                <div class="ztl-bg-grid"></div>
                <header class="ztl-topbar">
                    <div class="ztl-top-left">
                        <button type="button" class="ztl-back-btn" id="ztl-close-btn">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>
                            <span id="ztl-lbl-back"></span>
                        </button>
                        <div class="ztl-brand">
                            <div class="ztl-brand-badge"><span>ZZZ</span></div>
                            <div class="ztl-brand-titles">
                                <h2 class="ztl-brand-title" id="ztl-lbl-title"></h2>
                                <span class="ztl-brand-sub" id="ztl-lbl-sub"></span>
                            </div>
                        </div>
                    </div>
                    <div class="ztl-top-right">
                        <div class="ztl-patch-plate" id="ztl-patch-plate">
                            <span class="ztl-patch-bar" aria-hidden="true"></span>
                            <span class="ztl-patch-pulse" aria-hidden="true"></span>
                            <span class="ztl-patch-k" id="ztl-patch-k">MAJ</span>
                            <span class="ztl-patch-skew"><span id="ztl-patch-ver">3.4</span></span>
                            <span class="ztl-patch-phase" id="ztl-patch-phase">P1</span>
                        </div>
                        <button type="button" class="ztl-create-btn" id="ztl-open-maker-btn">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                            <span id="ztl-lbl-create"></span>
                        </button>
                        <div class="ztl-view-switch" id="ztl-view-switch" data-view="bands">
                            <div class="ztl-view-slider"></div>
                            <button type="button" class="ztl-view-btn active" data-ztl-view="bands">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                                <span id="ztl-lbl-bands"></span>
                            </button>
                            <button type="button" class="ztl-view-btn" data-ztl-view="matrix">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                                <span id="ztl-lbl-matrix"></span>
                            </button>
                        </div>
                    </div>
                </header>
                <div class="ztl-scroll-area custom-scrollbar" id="ztl-scroll-mount"></div>
                <button type="button" class="ztl-scrolltop-btn" id="ztl-scrolltop-btn" aria-label="Haut de page">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>
                </button>
            `;
            document.body.appendChild(modalEl);

            dossierEl = document.createElement('div');
            dossierEl.className = 'ztl-dossier-backdrop';
            dossierEl.id = 'ztl-dossier-backdrop';
            modalEl.appendChild(dossierEl);

            document.getElementById('ztl-close-btn').addEventListener('click', () => closeTierListModal(false));
            document.getElementById('ztl-open-maker-btn').addEventListener('click', openTierListMakerLazy);

            const scrollMount = document.getElementById('ztl-scroll-mount');
            const topBtn = document.getElementById('ztl-scrolltop-btn');
            scrollMount?.addEventListener('scroll', () => {
                topBtn?.classList.toggle('visible', scrollMount.scrollTop > 360);
            }, { passive: true });
            topBtn?.addEventListener('click', () => {
                scrollMount?.scrollTo({ top: 0, behavior: 'smooth' });
            });

            modalEl.querySelectorAll('[data-ztl-view]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const next = btn.getAttribute('data-ztl-view');
                    if (next === viewMode) return;
                    viewMode = next;
                    syncViewSwitchUI();
                    renderDynamicContent(true);
                });
            });

            dossierEl.addEventListener('click', (ev) => {
                if (ev.target === dossierEl) closeDossier();
            });

            let spotTicking = false;
            modalEl.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'touch' || spotTicking) return;
                const inner = e.target.closest('.ztl-card-inner');
                if (!inner) return;
                spotTicking = true;
                requestAnimationFrame(() => {
                    const rect = inner.getBoundingClientRect();
                    inner.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                    inner.style.setProperty('--my', `${e.clientY - rect.top}px`);
                    spotTicking = false;
                });
            }, { passive: true });
        }

        function getPatchParts() {
            const parts = String(META.patch || '3.4 • P1').split(/[•\-–|]/).map(s => s.trim()).filter(Boolean);
            return { ver: parts[0] || '3.4', phase: parts[1] || '' };
        }

        function syncHeaderLabels() {
            if (!modalEl) return;
            const t = T();
            const { ver, phase } = getPatchParts();
            document.getElementById('ztl-lbl-back').textContent = t.back;
            document.getElementById('ztl-lbl-title').textContent = t.title;
            document.getElementById('ztl-lbl-sub').textContent = t.sub;
            document.getElementById('ztl-lbl-bands').textContent = t.viewBands;
            document.getElementById('ztl-lbl-matrix').textContent = t.viewMatrix;
            const createLbl = document.getElementById('ztl-lbl-create');
            if (createLbl) createLbl.textContent = t.createBtn;
            const makerBtn = document.getElementById('ztl-open-maker-btn');
            if (makerBtn) {
                makerBtn.setAttribute('title', t.createBtn);
                makerBtn.setAttribute('aria-label', t.createBtn);
                makerBtn.disabled = !dataLoaded || ENTRIES.length === 0;
            }
            document.getElementById('ztl-scrolltop-btn')?.setAttribute('title', t.scrollTop);
            document.getElementById('ztl-scrolltop-btn')?.setAttribute('aria-label', t.scrollTop);
            document.getElementById('ztl-patch-k').textContent = t.patchLbl;
            document.getElementById('ztl-patch-ver').textContent = ver;

            const phaseEl = document.getElementById('ztl-patch-phase');
            if (phase) {
                phaseEl.textContent = phase;
                phaseEl.style.display = '';
            } else {
                phaseEl.style.display = 'none';
            }
            const plateEl = document.getElementById('ztl-patch-plate');
            if (plateEl && META.updated) {
                plateEl.setAttribute('title', `${t.updatedTitle} ${META.updated}`);
            }
            syncViewSwitchUI();
        }

        function syncViewSwitchUI() {
            const sw = document.getElementById('ztl-view-switch');
            if (sw) sw.setAttribute('data-view', viewMode);
            modalEl?.querySelectorAll('[data-ztl-view]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-ztl-view') === viewMode);
            });
        }

        function renderShell(force = false) {
            const mount = document.getElementById('ztl-scroll-mount');
            if (!mount) return;
            const lang = getLang();
            if (!force && shellRenderedLang === lang && document.getElementById('ztl-content-slot')) {
                syncFilterControlsUI();
                return;
            }
            shellRenderedLang = ENTRIES.length > 0 ? lang : null;
            const t = T();
            const { ver, phase } = getPatchParts();
            const presentElems = new Set(ENTRIES.map(e => e.element));
            const stdKeys = STD_ELEMS.filter(k => presentElems.has(k));
            const specKeys = SPEC_ELEMS.filter(k => presentElems.has(k));

            const renderElemBtn = (ek) => {
                const meta = ELEM_META[ek] || { color: '#d7f70c', icon: 'physique.webp', fr: ek, en: ek };
                return `
                    <button type="button" class="ztl-elem-btn ${activeElem === ek ? 'active' : ''}" data-ztl-elem="${escapeHtml(ek)}" style="--el-col:${meta.color};" title="${escapeHtml(meta[lang] || ek)}" aria-label="${escapeHtml(meta[lang] || ek)}">
                        <img src="assets/Icone/${meta.icon}" alt="">
                    </button>`;
            };

            const legendItemsHTML = Object.entries(TAG_EXPLAIN).map(([, info]) => `
                <div class="ztl-leg-item">
                    <span class="ztl-tag ${info.cls}">${info.label}</span>
                    <span>${info[lang] || info.fr}</span>
                </div>`).join('');

            const tilesSkeletonHTML = TIER_DEFS.map(td => `
                <button type="button" class="ztl-spec-tile" data-spec-tile="${td.id}" data-jump-tier="${td.slug}" data-hl-tier="${td.slug}" style="--tier-color:${td.color};">
                    <span class="ztl-st-code">${td.code}</span>
                    <span class="ztl-st-vals">
                        <span class="ztl-st-pct">0%</span>
                        <span class="ztl-st-num">0</span>
                    </span>
                </button>`).join('');

            const segsSkeletonHTML = TIER_DEFS.map(td => `
                <button type="button" class="ztl-spec-seg is-zero" data-spec-seg="${td.id}" data-jump-tier="${td.slug}" data-hl-tier="${td.slug}" style="--tier-color:${td.color};"></button>`).join('');

            mount.innerHTML = `
                <div class="ztl-container">
                    <div id="ztl-spectrum-slot">
                        <div class="ztl-telemetry-console">
                            <div class="ztl-tc-top">
                                <div class="ztl-tc-lead">
                                    <div class="ztl-tc-total">
                                        <span class="ztl-tc-num" id="ztl-tc-num">0</span>
                                        <span class="ztl-tc-denom" id="ztl-tc-denom" style="display:none;"></span>
                                        <span class="ztl-tc-lbl" id="ztl-tc-lbl">${t.agentPlur}</span>
                                    </div>
                                    <div class="ztl-patch-plate is-mob-inline">
                                        <span class="ztl-patch-bar" aria-hidden="true"></span>
                                        <span class="ztl-patch-pulse" aria-hidden="true"></span>
                                        <span class="ztl-patch-k">${t.patchLbl}</span>
                                        <span class="ztl-patch-skew"><span>${escapeHtml(ver)}</span></span>
                                        ${phase ? `<span class="ztl-patch-phase">${escapeHtml(phase)}</span>` : ''}
                                    </div>
                                </div>
                                <div class="ztl-tc-tiles">${tilesSkeletonHTML}</div>
                            </div>
                            <div class="ztl-tc-bar-wrap">
                                <div class="ztl-tc-bar">${segsSkeletonHTML}</div>
                            </div>
                        </div>
                    </div>

                    <div class="ztl-controls">
                        <div class="ztl-ctrl-row is-top">
                            <div class="ztl-search-wrap">
                                <svg class="ztl-search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
                                <input type="text" id="ztl-search-input" name="ztl_search" autocomplete="off" class="ztl-search-input" placeholder="${escapeHtml(t.searchPlaceholder)}" value="${escapeHtml(searchQuery)}">
                                <button type="button" id="ztl-search-clear" class="ztl-search-clear ${searchQuery ? 'visible' : ''}" aria-label="Clear">✕</button>
                            </div>

                            <div class="ztl-seg-box ztl-roles-rail" id="ztl-roles-rail">
                                <button type="button" class="ztl-pill is-all-role ${activeRole === 'all' ? 'active' : ''}" data-ztl-role="all">
                                    <svg class="ztl-all-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
                                    <span>${t.allRoles}</span>
                                </button>
                                ${ROLE_DEFS.map(r => `
                                    <button type="button" class="ztl-pill is-role ${activeRole === r.id ? 'active' : ''}" data-ztl-role="${r.id}" style="--role-col:${r.color};">
                                        <img class="ztl-cat-ico" src="${r.icon}" alt="">
                                        <span>${lang === 'en' ? r.en : r.fr}</span>
                                    </button>`).join('')}
                            </div>
                        </div>

                        <div class="ztl-ctrl-row is-sub">
                            <div class="ztl-elem-strip">
                                <div class="ztl-elem-box">
                                    ${stdKeys.map(renderElemBtn).join('')}
                                    ${specKeys.length > 0 ? `<span class="ztl-elem-sep" aria-hidden="true"></span>` : ''}
                                    ${specKeys.map(renderElemBtn).join('')}
                                </div>
                                <button type="button" id="ztl-legend-toggle" class="ztl-legend-btn ${legendOpen ? 'active' : ''}" aria-expanded="${legendOpen ? 'true' : 'false'}" title="${escapeHtml(t.legendBtn)}">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .8c0 1.5-2.5 1.8-2.5 3.4"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>
                                    <span class="ztl-leg-lbl">${t.legendBtn}</span>
                                </button>
                            </div>
                            <button type="button" id="ztl-reset-btn" class="ztl-reset-btn">↺ ${t.reset}</button>
                        </div>

                        <div class="ztl-legend-drawer ${legendOpen ? 'open' : ''}" id="ztl-legend-drawer">
                            <div class="ztl-legend-grid">${legendItemsHTML}</div>
                        </div>
                    </div>

                    <div id="ztl-content-slot"></div>
                </div>
            `;

            bindShellEvents(mount);
            syncFilterControlsUI();
        }

        function syncFilterControlsUI() {
            const mount = document.getElementById('ztl-scroll-mount');
            if (!mount) return;
            const hasFilter = !!(searchQuery.trim() || activeRole !== 'all' || activeElem !== 'all');

            document.getElementById('ztl-search-clear')?.classList.toggle('visible', searchQuery.length > 0);
            document.getElementById('ztl-reset-btn')?.classList.toggle('visible', hasFilter);

            mount.querySelectorAll('[data-ztl-role]').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-ztl-role') === activeRole);
            });
            mount.querySelectorAll('[data-ztl-elem]').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-ztl-elem') === activeElem);
            });
            const legBtn = document.getElementById('ztl-legend-toggle');
            const legBox = document.getElementById('ztl-legend-drawer');
            if (legBtn) {
                legBtn.classList.toggle('active', legendOpen);
                legBtn.setAttribute('aria-expanded', legendOpen ? 'true' : 'false');
            }
            if (legBox) legBox.classList.toggle('open', legendOpen);
        }

        function bindShellEvents(mount) {
            const container = mount.querySelector('.ztl-container');
            const inp = document.getElementById('ztl-search-input');

            inp?.addEventListener('input', (e) => {
                searchQuery = e.target.value;
                syncFilterControlsUI();
                renderDynamicContent(false);
            });

            // Délégation globale sur le conteneur (filtres, saut de paliers, cartes agents, reset/retry)
            container?.addEventListener('click', async (e) => {
                const target = e.target;
                if (target.closest('#ztl-search-clear')) {
                    searchQuery = '';
                    if (inp) { inp.value = ''; inp.focus(); }
                    syncFilterControlsUI();
                    renderDynamicContent(false);
                    return;
                }
                if (target.closest('#ztl-reset-btn') || target.closest('#ztl-empty-reset')) {
                    resetFilters();
                    return;
                }
                if (target.closest('#ztl-legend-toggle')) {
                    legendOpen = !legendOpen;
                    syncFilterControlsUI();
                    return;
                }
                if (target.closest('#ztl-retry-btn')) {
                    loadError = false;
                    await loadData();
                    syncHeaderLabels();
                    renderShell(true);
                    renderDynamicContent(true);
                    return;
                }
                const roleBtn = target.closest('[data-ztl-role]');
                if (roleBtn) {
                    const next = roleBtn.getAttribute('data-ztl-role');
                    activeRole = (activeRole === next && next !== 'all') ? 'all' : next;
                    syncFilterControlsUI();
                    renderDynamicContent(true);
                    return;
                }
                const elemBtn = target.closest('[data-ztl-elem]');
                if (elemBtn) {
                    const ek = elemBtn.getAttribute('data-ztl-elem');
                    activeElem = activeElem === ek ? 'all' : ek;
                    syncFilterControlsUI();
                    renderDynamicContent(true);
                    return;
                }
                const jumpBtn = target.closest('[data-jump-tier]');
                if (jumpBtn && !jumpBtn.disabled) {
                    const band = document.getElementById(`ztl-tier-${jumpBtn.getAttribute('data-jump-tier')}`);
                    if (!band) return;
                    band.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    band.classList.remove('is-flash-target');
                    void band.offsetWidth;
                    band.classList.add('is-flash-target');
                    band.addEventListener('animationend', () => band.classList.remove('is-flash-target'), { once: true });
                    return;
                }
                const card = target.closest('[data-ztl-agent]');
                if (card) {
                    openDossier(card.getAttribute('data-ztl-agent'));
                }
            });

            // Survol lié tuiles <-> segments sur le spectre (délégation unique, souris uniquement)
            const specSlot = document.getElementById('ztl-spectrum-slot');
            let hoveredSlug = null;
            specSlot?.addEventListener('pointerover', (e) => {
                if (e.pointerType === 'touch') return;
                const el = e.target.closest('[data-hl-tier]');
                const slug = el ? el.getAttribute('data-hl-tier') : null;
                if (slug === hoveredSlug) return;
                if (hoveredSlug) {
                    specSlot.querySelectorAll(`[data-hl-tier="${hoveredSlug}"]`).forEach(x => x.classList.remove('is-linked-hover'));
                }
                hoveredSlug = slug;
                if (slug) {
                    specSlot.querySelectorAll(`[data-hl-tier="${slug}"]`).forEach(x => x.classList.add('is-linked-hover'));
                }
            });
            specSlot?.addEventListener('pointerleave', () => {
                if (!hoveredSlug) return;
                specSlot.querySelectorAll(`[data-hl-tier="${hoveredSlug}"]`).forEach(x => x.classList.remove('is-linked-hover'));
                hoveredSlug = null;
            });
        }

        function resetFilters() {
            activeRole = 'all';
            activeElem = 'all';
            searchQuery = '';
            const inp = document.getElementById('ztl-search-input');
            if (inp) inp.value = '';
            syncFilterControlsUI();
            renderDynamicContent(true);
        }

        function getFilteredEntries() {
            const lang = getLang();
            const q = norm(searchQuery.trim());
            return ENTRIES.filter(e => {
                if (activeRole !== 'all' && e.role !== activeRole) return false;
                if (activeElem !== 'all') {
                    if (activeElem === 'Ice') {
                        if (e.element !== 'Ice' && e.element !== 'Frost') return false;
                    } else if (e.element !== activeElem) {
                        return false;
                    }
                }
                if (q) {
                    const nm = norm(displayName(e.name, lang));
                    const raw = norm(e.name);
                    const fac = norm(typeof window.translateFactionName === 'function' ? window.translateFactionName(e.faction) : e.faction);
                    const elObj = ELEM_META[e.element];
                    const elTxt = norm(elObj ? elObj[lang] : e.element) + (e.element === 'Frost' ? ' glace ice' : '');
                    const roObj = getRoleDef(e.role);
                    const roTxt = norm(roObj ? roObj[lang] : e.role);
                    if (!nm.includes(q) && !raw.includes(q) && !fac.includes(q) && !elTxt.includes(q) && !roTxt.includes(q)) {
                        return false;
                    }
                }
                return true;
            });
        }

        function renderCardHTML(ag, idx, lang) {
            const el = ELEM_META[ag.element] || { color: '#d7f70c', icon: 'physique.webp' };
            const name = displayName(ag.name, lang);

            const statusTags = ag.tags.filter(tg => Object.prototype.hasOwnProperty.call(TAG_EXPLAIN, tg));
            const topTagsHTML = statusTags.slice(0, 2).map(tg => {
                const info = TAG_EXPLAIN[tg];
                return `<span class="ztl-tag ${info.cls}">${info.label}</span>`;
            }).join('');

            return `
                <button type="button" class="ztl-card" data-ztl-agent="${escapeHtml(ag.name)}" style="--el-col:${el.color};--card-i:${Math.min(idx, 14)};" aria-label="${escapeHtml(name)}">
                    <div class="ztl-card-frame">
                        <div class="ztl-card-inner">
                            <img class="ztl-card-img" src="assets/Agents/${encodeURIComponent(ag.name)}.webp" loading="lazy" decoding="async" alt="${escapeHtml(name)}">
                            <div class="ztl-card-vignette"></div>
                            ${topTagsHTML ? `<div class="ztl-card-toptags">${topTagsHTML}</div>` : ''}
                            <div class="ztl-card-bottom">
                                <span class="ztl-card-name">${escapeHtml(name)}</span>
                            </div>
                        </div>
                    </div>
                </button>`;
        }

        function renderMonolithHTML(tier, count, lang) {
            const loc = tier[lang] || tier.fr;
            return `
                <div class="ztl-tier-monolith">
                    <span class="ztl-tier-watermark" aria-hidden="true">${tier.code}</span>
                    <div class="ztl-tier-meta">
                        <span class="ztl-tier-code">${tier.code}</span>
                        <span class="ztl-tier-name">${loc.name}</span>
                    </div>
                    <div class="ztl-tier-counter">
                        <strong>${count}</strong>
                        <span>${unitFor(count)}</span>
                    </div>
                </div>`;
        }

        function updateSpectrumUI(filtered, lang) {
            const specSlot = document.getElementById('ztl-spectrum-slot');
            if (!specSlot) return;

            const totalFiltered = filtered.length;
            const totalAll = ENTRIES.length;
            const isFiltered = totalFiltered !== totalAll;

            const numEl = document.getElementById('ztl-tc-num');
            const denomEl = document.getElementById('ztl-tc-denom');
            const lblEl = document.getElementById('ztl-tc-lbl');
            if (numEl) numEl.textContent = String(totalFiltered);
            if (denomEl) {
                denomEl.textContent = `/ ${totalAll}`;
                denomEl.style.display = isFiltered ? '' : 'none';
            }
            if (lblEl) lblEl.textContent = unitFor(totalFiltered);

            const countsByTier = {};
            TIER_DEFS.forEach(td => { countsByTier[td.id] = 0; });
            filtered.forEach(e => { countsByTier[e.tier] = (countsByTier[e.tier] || 0) + 1; });

            TIER_DEFS.forEach(td => {
                const cnt = countsByTier[td.id];
                const pct = totalFiltered > 0 ? Math.round((cnt / totalFiltered) * 100) : 0;
                const isZero = cnt === 0;

                const tile = specSlot.querySelector(`[data-spec-tile="${td.id}"]`);
                if (tile) {
                    tile.classList.toggle('is-empty', isZero);
                    tile.disabled = isZero;
                    tile.title = `${td[lang]?.name || td.code} (${pct}%)`;
                    const pEl = tile.querySelector('.ztl-st-pct');
                    const nEl = tile.querySelector('.ztl-st-num');
                    if (pEl) pEl.textContent = `${pct}%`;
                    if (nEl) nEl.textContent = String(cnt);
                }

                const seg = specSlot.querySelector(`[data-spec-seg="${td.id}"]`);
                if (seg) {
                    seg.classList.toggle('is-zero', isZero);
                    seg.disabled = isZero;
                    seg.style.flexGrow = isZero ? '0' : String(Math.max(4, (cnt / (totalFiltered || 1)) * 100));
                    seg.title = `${td.code} — ${cnt} ${unitFor(cnt)}`;
                }
            });
        }

        function renderDynamicContent(animate = true) {
            const contentSlot = document.getElementById('ztl-content-slot');
            if (!contentSlot) return;

            contentSlot.classList.toggle('ztl-no-anim', !animate);

            const lang = getLang();
            const t = T();
            const filtered = getFilteredEntries();
            const totalFiltered = filtered.length;

            updateSpectrumUI(filtered, lang);

            if (loadError) {
                contentSlot.innerHTML = `
                    <div class="ztl-empty">
                        <span>${t.loadErr}</span>
                        <button type="button" class="ztl-pill active" id="ztl-retry-btn">${t.retry}</button>
                    </div>`;
                return;
            }
            if (totalFiltered === 0) {
                contentSlot.innerHTML = `
                    <div class="ztl-empty">
                        <span>${t.empty}</span>
                        <button type="button" class="ztl-pill active" id="ztl-empty-reset">${t.showAll}</button>
                    </div>`;
                return;
            }
            if (viewMode === 'bands') {
                contentSlot.innerHTML = `<div class="ztl-bands-list">` + TIER_DEFS.map((td, bIdx) => {
                    const list = filtered.filter(e => e.tier === td.id);
                    if (list.length === 0) return '';
                    return `
                        <section class="ztl-tier-band" id="ztl-tier-${td.slug}" style="--tier-color:${td.color};--band-i:${bIdx};">
                            ${renderMonolithHTML(td, list.length, lang)}
                            <div class="ztl-band-grid">
                                ${list.map((ag, idx) => renderCardHTML(ag, idx, lang)).join('')}
                            </div>
                        </section>`;
                }).join('') + `</div>`;
                return;
            }

            const activeCols = activeRole !== 'all'
                ? MATRIX_COLS.filter(c => c.roles.includes(activeRole))
                : MATRIX_COLS;
            const isSingleCol = activeCols.length === 1;

            const deskHead = `
                <div class="ztl-matrix-head ${isSingleCol ? 'is-single-col' : ''}">
                    <div class="ztl-mh-spacer"></div>
                    ${activeCols.map(c => {
                        const roleObj = activeRole !== 'all' ? getRoleDef(activeRole) : null;
                        const headIcons = roleObj ? [roleObj.icon] : c.icons;
                        const headTitle = roleObj ? (lang === 'en' ? roleObj.en : roleObj.fr) : (lang === 'en' ? c.en : c.fr);
                        const headColor = roleObj ? roleObj.color : c.color;
                        return `
                        <div class="ztl-mh-slot">
                            <div class="ztl-mh-col" style="--cat-color:${headColor};">
                                <span class="ztl-mh-icons">${headIcons.map(ic => `<img class="ztl-cat-ico" src="${ic}" alt="">`).join('')}</span>
                                <span>${headTitle}</span>
                            </div>
                        </div>`;
                    }).join('')}
                </div>`;

            const rows = TIER_DEFS.map((td, bIdx) => {
                const rowItems = filtered.filter(e => e.tier === td.id);
                if (rowItems.length === 0) return '';
                const cells = activeCols.map(c => {
                    const cellList = rowItems.filter(e => e.matrixCol === c.id);
                    const isHiddenOnMob = !isSingleCol && cellList.length === 0;
                    return `
                        <div class="ztl-matrix-cell ${isHiddenOnMob ? 'is-mob-hidden' : ''}" style="--cat-color:${c.color};">
                            ${cellList.length > 0 && !isSingleCol ? `
                            <div class="ztl-mob-cell-head">
                                <span class="ztl-mh-icons">${c.icons.map(ic => `<img class="ztl-cat-ico" src="${ic}" alt="">`).join('')}</span>
                                <span>${lang === 'en' ? c.en : c.fr}</span>
                                <em>${cellList.length}</em>
                            </div>` : ''}
                            ${cellList.length > 0
                                ? cellList.map((ag, idx) => renderCardHTML(ag, idx, lang)).join('')
                                : `<div class="ztl-cell-empty">—</div>`}
                        </div>`;
                }).join('');
                return `
                    <section class="ztl-matrix-row ${isSingleCol ? 'is-single-col' : ''}" id="ztl-tier-${td.slug}" style="--tier-color:${td.color};--band-i:${bIdx};">
                        ${renderMonolithHTML(td, rowItems.length, lang)}
                        ${cells}
                    </section>`;
            }).join('');

            contentSlot.innerHTML = `<div class="ztl-bands-list">${deskHead}${rows}</div>`;
        }

        function buildQuickBuildHTML(ag, dbs, lang, t) {
            const guide = dbs.agents?.[ag.name];
            if (!guide) return '';

            const topEng = Array.isArray(guide.engines) ? guide.engines.find(e => e && e.name && e.name.toLowerCase() !== 'nothing') : null;
            let engHTML = '';
            if (topEng) {
                const engMeta = dbs.engines?.[topEng.name];
                const engName = (engMeta?.name && (engMeta.name[lang] || engMeta.name.en)) || topEng.name;
                const engImg = `assets/W-Engine/${String(topEng.img || engMeta?.img || '').replace(/\.png$/i, '.webp')}`;
                const canInspect = !!(engMeta && typeof window.showEngineTooltip === 'function');
                engHTML = `
                    <div class="ztl-qb-row">
                        <span class="ztl-qb-k">${t.topEngine}</span>
                        <button type="button" class="ztl-qb-item-btn" ${canInspect ? `data-dos-engine="${escapeHtml(topEng.name)}"` : 'disabled'} title="${escapeHtml(t.inspectTip)}">
                            <img class="ztl-qb-eng-img" src="${engImg}" alt="" loading="lazy" onerror="this.style.display='none'">
                            <span class="ztl-qb-item-txt">${escapeHtml(engName)}</span>
                            ${canInspect ? `<span class="ztl-qb-chev" aria-hidden="true">›</span>` : ''}
                        </button>
                    </div>`;
            }

            const topDisc = Array.isArray(guide.discs) ? guide.discs[0] : null;
            let discHTML = '';
            if (topDisc && topDisc.set1 && topDisc.set1.toLowerCase() !== 'nothing') {
                const discEntries = [
                    { key: topDisc.set1, badge: lang === 'en' ? '4pc' : '4P' },
                    ...(topDisc.set2 && topDisc.set2.toLowerCase() !== 'nothing'
                        ? [{ key: topDisc.set2, badge: lang === 'en' ? '2pc' : '2P' }]
                        : [])
                ];
                discHTML = `
                    <div class="ztl-qb-row">
                        <span class="ztl-qb-k">${t.topDiscs}</span>
                        <div class="ztl-qb-discs-grid ${discEntries.length === 1 ? 'is-single' : ''}">
                            ${discEntries.map(de => {
                                const dm = dbs.discs?.[de.key];
                                const dName = (dm?.name && (dm.name[lang] || dm.name.en)) || de.key;
                                const canInspect = !!(dm && typeof window.showDiscTooltip === 'function');
                                return `
                                <button type="button" class="ztl-qb-disc-btn" ${canInspect ? `data-dos-disc="${escapeHtml(de.key)}"` : 'disabled'} title="${escapeHtml(t.inspectTip)}">
                                    <img src="assets/Disque/${de.key}.webp" alt="" loading="lazy" onerror="this.style.display='none'">
                                    <span class="ztl-qb-disc-tag">${de.badge}</span>
                                    <span class="ztl-qb-disc-name">${escapeHtml(dName)}</span>
                                    ${canInspect ? `<span class="ztl-qb-chev is-sm" aria-hidden="true">›</span>` : ''}
                                </button>`;
                            }).join('')}
                        </div>
                    </div>`;
            }

            let statsHTML = '';
            if (Array.isArray(guide.stats) && guide.stats.length > 0) {
                const cleanStats = guide.stats.slice(0, 3).map(st => {
                    const lbl = translateStatLabel(st.label, lang);
                    const val = typeof st.value === 'object' ? (st.value[lang] || st.value.fr || st.value.en || '') : String(st.value || '');
                    return { lbl, val };
                }).filter(x => x.lbl && x.val);
                if (cleanStats.length > 0) {
                    statsHTML = `
                        <div class="ztl-qb-row">
                            <span class="ztl-qb-k">${t.targetStats}</span>
                            <div class="ztl-qb-stats-grid">
                                ${cleanStats.map(s => `
                                    <div class="ztl-qb-stat">
                                        <span class="ztl-qb-stat-lbl">${escapeHtml(s.lbl)}</span>
                                        <strong class="ztl-qb-stat-val">${escapeHtml(s.val)}</strong>
                                    </div>`).join('')}
                            </div>
                        </div>`;
                }
            }

            const topTeam = Array.isArray(guide.teams) ? guide.teams[0] : null;
            let teamHTML = '';
            if (topTeam && Array.isArray(topTeam.members)) {
                const validMembers = topTeam.members
                    .filter(m => m && m.img)
                    .map(m => m.img.replace(/\.webp$/i, '').trim())
                    .filter(n => n && n.toLowerCase() !== 'nothing');
                if (validMembers.length > 0) {
                    teamHTML = `
                        <div class="ztl-qb-row">
                            <span class="ztl-qb-k">${t.topSquad}</span>
                            <div class="ztl-qb-team-list">
                                ${validMembers.map(mName => {
                                    const isSelf = mName.toLowerCase() === ag.name.toLowerCase();
                                    const mDisp = displayName(mName, lang);
                                    const mEntry = ENTRIES.find(x => x.name.toLowerCase() === mName.toLowerCase());
                                    return `
                                    <button type="button" class="ztl-qb-member ${isSelf ? 'is-self' : ''}" ${mEntry && !isSelf ? `data-dos-jump="${escapeHtml(mEntry.name)}"` : 'disabled'} title="${escapeHtml(mDisp)}">
                                        <img src="assets/Agents/${encodeURIComponent(mName)}.webp" alt="${escapeHtml(mDisp)}" loading="lazy">
                                        <span>${escapeHtml(mDisp)}</span>
                                    </button>`;
                                }).join('')}
                            </div>
                        </div>`;
                }
            }

            if (!engHTML && !discHTML && !statsHTML && !teamHTML) return '';
            return `
                <div class="ztl-qb-card">
                    <div class="ztl-qb-head">${t.quickBuildTitle}</div>
                    ${engHTML}
                    ${discHTML}
                    ${statsHTML}
                    ${teamHTML}
                </div>`;
        }

        const preloadedSplashes = new Set();

        function preloadSplash(ag) {
            if (!ag || !ag.name) return;
            const url = `assets/splash/${encodeURIComponent(ag.name)}.webp`;
            if (preloadedSplashes.has(url)) return;
            preloadedSplashes.add(url);
            const img = new Image();
            img.decoding = 'async';
            img.src = url;
        }

        function openDossier(agentName, dir = null) {
            if (!dossierEl) return;
            const visibleList = getFilteredEntries();
            const navPool = visibleList.some(e => e.name.toLowerCase() === String(agentName || '').toLowerCase()) ? visibleList : ENTRIES;
            const curIdx = navPool.findIndex(e => e.name.toLowerCase() === String(agentName || '').toLowerCase());
            const ag = navPool[curIdx];
            if (!ag) return;

            currentDossierAgent = ag.name;
            const myToken = ++dossierToken;

            const prevAg = navPool.length > 1 ? navPool[(curIdx - 1 + navPool.length) % navPool.length] : null;
            const nextAg = navPool.length > 1 ? navPool[(curIdx + 1) % navPool.length] : null;

            const lang = getLang();
            const t = T();
            const tier = TIER_DEFS.find(td => td.id === ag.tier) || TIER_DEFS[TIER_DEFS.length - 1];
            const tierLoc = tier[lang] || tier.fr;
            const el = ELEM_META[ag.element] || { color: '#d7f70c', icon: 'physique.webp', fr: ag.element, en: ag.element };
            const roleDef = getRoleDef(ag.role);
            const roleLbl = lang === 'en' ? roleDef.en : roleDef.fr;
            const facLbl = (typeof window.translateFactionName === 'function' ? window.translateFactionName(ag.faction) : ag.faction) || ag.faction;
            const name = displayName(ag.name, lang);

            const customNote = ag.note
                ? String(typeof ag.note === 'object' ? (ag.note[lang] || ag.note.fr || ag.note.en || '') : ag.note).trim()
                : '';

            const noteBlockHTML = customNote
                ? `<div class="ztl-dos-note">${escapeHtml(customNote)}</div>`
                : `
                    <div class="ztl-dos-note is-tier-summary">
                        <span class="ztl-dos-note-k">${escapeHtml(tierLoc.name)}</span>
                        <span>${escapeHtml(tierLoc.desc)}</span>
                    </div>`;

            const scaleHTML = TIER_DEFS.map(td => `
                <span class="ztl-dos-scale-step ${td.id === tier.id ? 'active' : ''}" style="--step-col:${td.color};">
                    ${td.code}
                </span>`).join('');

            const tagsHTML = ag.tags.length > 0 ? `
                <div class="ztl-dos-tags-list">
                    ${ag.tags.map(tg => {
                        const info = TAG_EXPLAIN[tg];
                        if (!info) return '';
                        return `
                            <div class="ztl-dos-tag-item">
                                <span class="ztl-tag ${info.cls}">${info.label}</span>
                                <span>${info[lang] || info.fr}</span>
                            </div>`;
                    }).join('')}
                </div>` : '';

            const quickBuildInitial = metaDBs.loaded
                ? buildQuickBuildHTML(ag, metaDBs, lang, t)
                : `<div class="ztl-qb-skeleton" aria-hidden="true"></div>`;

            const wasActive = dossierEl.classList.contains('active');
            const dirCls = wasActive && dir === 'next' ? ' dir-next' : (wasActive && dir === 'prev' ? ' dir-prev' : '');

            let panelEl = dossierEl.querySelector('.ztl-dossier-panel');
            if (!panelEl) {
                panelEl = document.createElement('div');
                panelEl.className = 'ztl-dossier-panel';
                dossierEl.appendChild(panelEl);
            }

            panelEl.className = `ztl-dossier-panel${dirCls}`;
            panelEl.style.transform = '';
            panelEl.style.setProperty('--el-col', el.color);
            panelEl.style.setProperty('--tier-color', tier.color);

            panelEl.innerHTML = `
                <div class="ztl-dos-hero" id="ztl-dos-hero">
                    <div class="ztl-dos-handle" aria-hidden="true"></div>
                    <div class="ztl-dos-watermark" aria-hidden="true">${escapeHtml(name)}</div>
                    <img class="ztl-dos-splash" src="assets/splash/${encodeURIComponent(ag.name)}.webp"
                         alt="${escapeHtml(name)}"
                         onerror="this.onerror=null;this.src='assets/Agents/${encodeURIComponent(ag.name)}.webp';this.classList.add('is-portrait');">
                    <div class="ztl-dos-top-controls">
                        ${prevAg && nextAg ? `
                        <div class="ztl-dos-nav-group">
                            <button type="button" class="ztl-dos-nav-btn" id="ztl-dos-prev" title="${t.prevAgent} (${escapeHtml(displayName(prevAg.name, lang))})" aria-label="${t.prevAgent}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>
                            </button>
                            <button type="button" class="ztl-dos-nav-btn" id="ztl-dos-next" title="${t.nextAgent} (${escapeHtml(displayName(nextAg.name, lang))})" aria-label="${t.nextAgent}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
                            </button>
                        </div>` : '<div></div>'}
                        <button type="button" class="ztl-dos-close" id="ztl-dos-close-btn" aria-label="Close">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        </button>
                    </div>
                    <div class="ztl-dos-hero-title">
                        <div class="ztl-dos-name-wrap">
                            <span class="ztl-dos-rank-badge r-${ag.rank}">${ag.rank}</span>
                            <h3 class="ztl-dos-name">${escapeHtml(name)}</h3>
                        </div>
                        <span class="ztl-dos-tier-pill">${tier.code}</span>
                    </div>
                </div>

                <div class="ztl-dos-body custom-scrollbar">
                    <div class="ztl-dos-scale" aria-label="${t.tierLabel}">${scaleHTML}</div>

                    ${noteBlockHTML}

                    <div class="ztl-dos-spec-strip">
                        <div class="ztl-dos-spec-item">
                            <span class="ztl-dos-chip-lbl">${t.element}</span>
                            <div class="ztl-dos-chip-val">
                                <img src="assets/Icone/${el.icon}" alt="">
                                <span>${escapeHtml(el[lang] || ag.element)}</span>
                            </div>
                        </div>
                        <div class="ztl-dos-spec-item">
                            <span class="ztl-dos-chip-lbl">${t.role}</span>
                            <div class="ztl-dos-chip-val">
                                <img src="${roleDef.icon}" alt="">
                                <span>${escapeHtml(roleLbl)}</span>
                            </div>
                        </div>
                        <div class="ztl-dos-spec-item is-full">
                            <span class="ztl-dos-chip-lbl">${t.faction}</span>
                            <div class="ztl-dos-chip-val">
                                <img src="assets/Faction/${encodeURIComponent(ag.faction)}.webp" alt="" onerror="this.style.display='none'">
                                <span>${escapeHtml(facLbl)}</span>
                            </div>
                        </div>
                    </div>

                    <div id="ztl-dos-quickbuild">${quickBuildInitial}</div>

                    ${tagsHTML}
                </div>

                <div class="ztl-dos-footer">
                    <button type="button" class="ztl-dos-guide-btn" id="ztl-open-full-guide">
                        <span>${t.openGuide}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>
                    </button>
                </div>
            `;

            if (!wasActive) {
                void dossierEl.offsetWidth;
                dossierEl.classList.add('active');
            }

            // Préchargement silencieux des 2 splash arts voisins après priorité à l'agent affiché
            if (prevAg || nextAg) {
                setTimeout(() => {
                    if (myToken !== dossierToken) return;
                    preloadSplash(nextAg);
                    preloadSplash(prevAg);
                }, 120);
            }

            document.getElementById('ztl-dos-close-btn')?.addEventListener('click', closeDossier);
            document.getElementById('ztl-dos-prev')?.addEventListener('click', () => prevAg && openDossier(prevAg.name, 'prev'));
            document.getElementById('ztl-dos-next')?.addEventListener('click', () => nextAg && openDossier(nextAg.name, 'next'));
            document.getElementById('ztl-open-full-guide')?.addEventListener('click', () => openGuideFromTierList(ag.name));

            // Gestes tactiles avec suivi direct sous le doigt (horizontal = feuilletage, vertical bas = fermeture mobile)
            const heroEl = document.getElementById('ztl-dos-hero');
            const splashEl = heroEl?.querySelector('.ztl-dos-splash');
            const wmEl = heroEl?.querySelector('.ztl-dos-watermark');
            if (heroEl && panelEl) {
                let sx = 0, sy = 0, lastDx = 0, lastDy = 0, lock = null;
                heroEl.addEventListener('touchstart', (ev) => {
                    if (ev.touches.length !== 1 || ev.target.closest('button')) return;
                    sx = ev.touches[0].clientX;
                    sy = ev.touches[0].clientY;
                    lastDx = 0; lastDy = 0; lock = null;
                }, { passive: true });

                heroEl.addEventListener('touchmove', (ev) => {
                    if (ev.touches.length !== 1 || (sx === 0 && sy === 0)) return;
                    const dx = ev.touches[0].clientX - sx;
                    const dy = ev.touches[0].clientY - sy;
                    lastDx = dx; lastDy = dy;
                    if (!lock && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                        if (prevAg && nextAg && Math.abs(dx) > Math.abs(dy) * 1.15) lock = 'h';
                        else if (window.innerWidth <= 639 && dy > 10) lock = 'v';
                    }
                    if (lock === 'v' && dy > 0) {
                        ev.preventDefault();
                        panelEl.classList.add('is-swiping');
                        panelEl.style.transform = `translate3d(0, ${dy}px, 0)`;
                    } else if (lock === 'h') {
                        ev.preventDefault();
                        const damp = dx * 0.42;
                        const op = Math.max(0.35, 1 - Math.abs(dx) / 260);
                        if (splashEl) {
                            splashEl.style.animation = 'none';
                            splashEl.style.transition = 'none';
                            splashEl.style.transform = `translate3d(${damp}px, 0, 0)`;
                            splashEl.style.opacity = String(op);
                        }
                        if (wmEl) {
                            wmEl.style.transition = 'none';
                            wmEl.style.transform = `translate3d(calc(-50% + ${damp * 0.55}px), -50%, 0) skewX(-10deg)`;
                        }
                    }
                }, { passive: false });

                const endSwipe = () => {
                    if (lock === 'v') {
                        panelEl.classList.remove('is-swiping');
                        panelEl.style.transform = '';
                        if (lastDy > 82) closeDossier();
                    } else if (lock === 'h') {
                        if (lastDx < -48 && nextAg) {
                            openDossier(nextAg.name, 'next');
                        } else if (lastDx > 48 && prevAg) {
                            openDossier(prevAg.name, 'prev');
                        } else {
                            if (splashEl) {
                                splashEl.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease';
                                splashEl.style.transform = 'translate3d(0, 0, 0)';
                                splashEl.style.opacity = '1';
                            }
                            if (wmEl) {
                                wmEl.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
                                wmEl.style.transform = '';
                            }
                        }
                    }
                    sx = 0; sy = 0; lock = null;
                };
                heroEl.addEventListener('touchend', endSwipe, { passive: true });
                heroEl.addEventListener('touchcancel', endSwipe, { passive: true });
            }

            const bindQuickBuildInteractions = () => {
                dossierEl.querySelectorAll('[data-dos-jump]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const target = btn.getAttribute('data-dos-jump');
                        if (target) openDossier(target);
                    });
                });
                dossierEl.querySelectorAll('[data-dos-engine]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const key = btn.getAttribute('data-dos-engine');
                        if (key && typeof window.showEngineTooltip === 'function') {
                            window.showEngineTooltip(key);
                            armTooltipGuard();
                        }
                    });
                });
                dossierEl.querySelectorAll('[data-dos-disc]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const key = btn.getAttribute('data-dos-disc');
                        if (key && typeof window.showDiscTooltip === 'function') {
                            window.showDiscTooltip(key);
                            armTooltipGuard();
                        }
                    });
                });
            };
            bindQuickBuildInteractions();

            if (!metaDBs.loaded) {
                loadMetaDBs().then(dbs => {
                    if (myToken !== dossierToken || !dossierEl.classList.contains('active')) return;
                    const qbMount = document.getElementById('ztl-dos-quickbuild');
                    if (qbMount) {
                        qbMount.innerHTML = buildQuickBuildHTML(ag, dbs, getLang(), T());
                        bindQuickBuildInteractions();
                    }
                });
            }
        }

        function closeDossier() {
            dossierToken++;
            currentDossierAgent = null;
            tooltipGuard = false;
            clearTimeout(tooltipGuardTimer);
            if (dossierEl) dossierEl.classList.remove('active');
        }

        function openGuideFromTierList(agentName) {
            closeDossier();
            if (modalEl) modalEl.classList.remove('visible');
            document.body.classList.remove('modal-open');
            if (window.history.state?.tierListOpen) {
                try { window.history.replaceState(null, '', window.location.href); } catch (e) {}
            }
            if (typeof window.openAgentDetail === 'function') {
                window.openAgentDetail(agentName);
            }
        }

        let makerPromise = null;

        window.ZZZTierListBridge = {
            getEntries: () => ENTRIES,
            getTierDefs: () => TIER_DEFS,
            getRoleDefs: () => ROLE_DEFS,
            getElemMeta: () => ELEM_META,
            getStdElems: () => STD_ELEMS,
            getSpecElems: () => SPEC_ELEMS,
            getMeta: () => META,
            getLang,
            displayName,
            escapeHtml,
            norm
        };

        async function openTierListMakerLazy() {
            if (!dataLoaded || ENTRIES.length === 0) return;
            const btn = document.getElementById('ztl-open-maker-btn');
            if (btn) btn.classList.add('is-loading');
            try {
                if (!makerPromise) {
                    const cssReady = document.getElementById('zzz-tierlist-maker-css')
                        ? Promise.resolve()
                        : new Promise((res) => {
                            const l = document.createElement('link');
                            l.id = 'zzz-tierlist-maker-css';
                            l.rel = 'stylesheet';
                            l.href = 'tierlist/tierlist-maker.css?v=18';
                            l.onload = res;
                            l.onerror = res;
                            document.head.appendChild(l);
                        });
                    const jsReady = new Promise((resolve, reject) => {
                        const s = document.createElement('script');
                        s.src = 'tierlist/tierlist-maker.js?v=18';
                        s.onload = resolve;
                        s.onerror = (err) => { s.remove(); makerPromise = null; reject(err); };
                        document.body.appendChild(s);
                    });
                    makerPromise = Promise.all([cssReady, jsReady]);
                }
                await makerPromise;
                closeDossier();
                window.ZZZTierListMaker?.open?.();
            } catch (e) {
                makerPromise = null;
            } finally {
                if (btn) btn.classList.remove('is-loading');
            }
        }

        function closeTierListModal(fromPopState = false) {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            window.ZZZTierListMaker?.close?.(true);
            closeDossier();
            modalEl.classList.remove('visible');
            document.body.classList.remove('modal-open');
            if (!fromPopState && window.history.state?.tierListOpen) {
                try {
                    ignoreNextPop = true;
                    window.history.back();
                } catch (e) {}
            }
        }
        window.closeTierListModal = () => closeTierListModal(false);

        window.__realOpenTierListModal = window.openTierListModal = async function () {
            openedAt = Date.now();
            await new Promise(r => setTimeout(r, 45));
            openedAt = Date.now();

            createDOM();
            await loadData();
            syncHeaderLabels();
            renderShell(false);
            renderDynamicContent(true);

            const mount = document.getElementById('ztl-scroll-mount');
            if (mount) mount.scrollTop = 0;
            document.getElementById('ztl-scrolltop-btn')?.classList.remove('visible');

            openedAt = Date.now();
            document.body.classList.add('modal-open');
            if (!window.history.state?.tierListOpen) {
                try { window.history.pushState({ tierListOpen: true }, '', window.location.href); } catch (e) {}
            }
            modalEl.classList.add('visible');

            setTimeout(() => {
                if (modalEl && modalEl.classList.contains('visible')) {
                    document.body.classList.add('modal-open');
                }
            }, 320);
        };

        window.addEventListener('popstate', (ev) => {
            if (ignoreNextPop) {
                ignoreNextPop = false;
                return;
            }
            if (Date.now() - openedAt < 500) return;
            if (isTooltipVisible() || tooltipGuard) {
                tooltipGuard = false;
                return;
            }
            if (window.ZZZTierListMaker?.isOpen?.()) {
                if (window.ZZZTierListMaker.handleBack?.()) {
                    try { window.history.pushState({ tierListOpen: true, tierListMaker: true }, '', window.location.href); } catch (e) {}
                    return;
                }
                window.ZZZTierListMaker.close(true);
                return;
            }
            if (ev.state?.tierListOpen) return;
            if (dossierEl && dossierEl.classList.contains('active')) {
                closeDossier();
                if (!window.history.state?.tierListOpen) {
                    try { window.history.pushState({ tierListOpen: true }, '', window.location.href); } catch (e) {}
                }
                return;
            }
            if (modalEl && modalEl.classList.contains('visible')) {
                closeTierListModal(true);
            }
        });

        // Isolation clavier totale (capture avant app.js pour bloquer /, F, flèches en arrière-plan)
        document.addEventListener('keydown', (e) => {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            if (isTooltipVisible()) return;
            const tag = document.activeElement?.tagName;

            if (e.key === 'Escape') {
                e.stopImmediatePropagation();
                if (window.ZZZTierListMaker?.isImportOpen?.()) {
                    window.ZZZTierListMaker.handleEscape();
                    return;
                }
                if (tag === 'INPUT' || tag === 'TEXTAREA') {
                    document.activeElement.blur();
                    return;
                }
                if (window.ZZZTierListMaker?.isOpen?.()) {
                    window.ZZZTierListMaker.handleEscape();
                } else if (dossierEl && dossierEl.classList.contains('active')) {
                    closeDossier();
                } else {
                    closeTierListModal(false);
                }
                return;
            }
            if (window.ZZZTierListMaker?.isOpen?.()) {
                if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
                    window.ZZZTierListMaker.handleKey?.(e);
                }
                return;
            }
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;

            if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (dossierEl?.classList.contains('active')) closeDossier();
                document.getElementById('ztl-search-input')?.focus();
                return;
            }

            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (dossierEl && dossierEl.classList.contains('active')) {
                    document.getElementById(e.key === 'ArrowLeft' ? 'ztl-dos-prev' : 'ztl-dos-next')?.click();
                }
                return;
            }

            if (e.key === 'f' || e.key === 'F') {
                e.stopImmediatePropagation();
            }
        }, true);

        // Interception propre des agents recommandés cliqués dans une infobulle Moteur/Disque ouverte depuis la Tier List
        document.addEventListener('click', (e) => {
            if (modalEl && modalEl.classList.contains('visible')) {
                const ttAgent = e.target.closest('#proxy-tooltip [data-tt-agent], #disc-tooltip-modal [data-disc-agent]');
                if (ttAgent) {
                    const targetName = ttAgent.getAttribute('data-tt-agent') || ttAgent.getAttribute('data-disc-agent');
                    if (targetName) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        window.hideTooltip?.(false, true);
                        window.hideDiscTooltip?.(false, true);
                        openDossier(targetName);
                        return;
                    }
                }
            }

            if (e.target.closest('#langSwitcher')) {
                setTimeout(() => {
                    if (modalEl && modalEl.classList.contains('visible')) {
                        syncHeaderLabels();
                        renderShell(true);
                        renderDynamicContent(false);
                        if (currentDossierAgent && dossierEl?.classList.contains('active')) {
                            openDossier(currentDossierAgent);
                        }
                        window.ZZZTierListMaker?.onLangChange?.();
                    }
                }, 50);
            }
        }, true);
    } catch (err) {
        console.error('[ProxyQG TierList] Erreur isolée :', err);
    }
})();
