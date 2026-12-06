// tierlist/tierlist.js — Module isolé H.D.D. Signal Matrix (Tier List ProxyQG)
(function () {
    try {
        const TIER_DEFS = [
            {
                id: 'APEX',
                code: 'APEX',
                color: '#ff3b5c',
                freq: '99.9 GHz',
                fr: { name: 'Chasseur du Néant', desc: 'Définit la méta actuelle — performances dominantes en Shiyu & Deadly Assault.' },
                en: { name: 'Void Sovereign', desc: 'Meta-defining powerhouse — dominates Shiyu Defense & Deadly Assault.' },
                wave: 'M2 12 L8 12 L13 3 L19 19 L25 2 L31 20 L37 4 L43 18 L49 6 L54 14 L60 12 L66 12'
            },
            {
                id: 'EX',
                code: 'EX',
                color: '#ff7b1c',
                freq: '85.0 GHz',
                fr: { name: 'Overdrive', desc: 'Élite de la méta — clears rapides et constants avec des synergies de premier plan.' },
                en: { name: 'Overdrive', desc: 'Top-tier elite — fast, reliable clears with premier team synergies.' },
                wave: 'M2 12 L10 12 L16 5 L23 18 L30 5 L37 18 L44 6 L50 16 L56 12 L66 12'
            },
            {
                id: 'S',
                code: 'PRIME',
                color: '#d7f70c',
                freq: '70.0 GHz',
                fr: { name: 'Cœur Méta', desc: 'Excellents agents très compétitifs dans les contenus endgame.' },
                en: { name: 'Meta Core', desc: 'Strong, dependable endgame performers with solid damage or utility.' },
                wave: 'M2 12 L12 12 L19 7 L27 16 L35 7 L43 16 L51 8 L58 12 L66 12'
            },
            {
                id: 'A',
                code: 'STABLE',
                color: '#38bdf8',
                freq: '55.0 GHz',
                fr: { name: 'Fiable', desc: 'Agents solides qui brillent avec de bons disques ou un partenaire dédié.' },
                en: { name: 'Reliable', desc: 'Solid picks that clear comfortably with good builds or dedicated partners.' },
                wave: 'M2 12 L14 12 L22 9 L32 15 L42 9 L52 15 L60 12 L66 12'
            },
            {
                id: 'B',
                code: 'NICHE',
                color: '#a855f7',
                freq: '35.0 GHz',
                fr: { name: 'Spécialisé', desc: 'Utiles dans des compositions ciblées ou sur des rotations favorables.' },
                en: { name: 'Situational', desc: 'Effective in specific matchups, niches, or budget setups.' },
                wave: 'M2 12 L20 12 L28 10 L36 14 L44 10 L52 12 L66 12'
            },
            {
                id: 'C',
                code: 'STATIC',
                color: '#71717a',
                freq: '12.0 GHz',
                fr: { name: 'Hors-Méta', desc: 'Dépassés par les sorties récentes — jouables par passion avec fort investissement.' },
                en: { name: 'Off-Meta', desc: 'Outpaced by newer releases — viable with heavy investment and dedication.' },
                wave: 'M2 12 L24 12 L29 11 L35 13 L41 11 L46 12 L66 12'
            }
        ];

        const CAT_DEFS = [
            {
                id: 'crit',
                color: '#f05432',
                fr: 'DPS Crit',
                en: 'CRIT DPS',
                shortFr: 'Crit',
                shortEn: 'CRIT',
                icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
            },
            {
                id: 'anomaly',
                color: '#c084fc',
                fr: 'Anomalie',
                en: 'Anomaly',
                shortFr: 'Anom.',
                shortEn: 'Anom.',
                icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83"/></svg>`
            },
            {
                id: 'stun',
                color: '#facc15',
                fr: 'Stun',
                en: 'Stun',
                shortFr: 'Stun',
                shortEn: 'Stun',
                icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m14.5 9.5-5 5M9.5 9.5l5 5"/></svg>`
            },
            {
                id: 'support',
                color: '#4ade80',
                fr: 'Soutien',
                en: 'Support',
                shortFr: 'Soutien',
                shortEn: 'Supp.',
                icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
            }
        ];

        const TAG_EXPLAIN = {
            NEW:    { cls: 't-new',    fr: 'Nouvel agent de la mise à jour en cours.', en: 'New release from the current patch.' },
            BETA:   { cls: 't-beta',   fr: 'Classement provisoire (avant la sortie officielle de la bannière).', en: 'Provisional placement prior to official banner release.' },
            UP:     { cls: 't-up',     fr: 'En hausse suite aux buffs / synergies récentes.', en: 'Rising due to recent buffs or new synergies.' },
            DOWN:   { cls: 't-down',   fr: 'En baisse face à l’évolution de la méta actuelle.', en: 'Trending down in the current endgame environment.' },
            EXPERT: { cls: 't-expert', fr: 'Demande une exécution technique poussée pour atteindre ce rang.', en: 'Requires tight execution and routing to reach this tier.' },
            P6:     { cls: 't-inv',    fr: 'Évalué avec son Éveil de Potentiel activé.', en: 'Evaluated with Potential Awakening upgrades active.' },
            M6:     { cls: 't-inv-a',  fr: 'Agent de Rang A évalué à Mindscape 6.', en: 'A-Rank Agent evaluated at Mindscape 6.' },
            M2:     { cls: 't-inv',    fr: 'Évalué avec son Mindscape 2 pris en compte.', en: 'Evaluated with Mindscape 2 considered.' }
        };

        const ELEM_META = {
            Physical:        { color: '#e8a838', icon: 'physique.webp',      fr: 'Physique',              en: 'Physical' },
            Fire:            { color: '#f05432', icon: 'feu.webp',           fr: 'Feu',                   en: 'Fire' },
            Ice:             { color: '#00d5be', icon: 'Ice.webp',           fr: 'Glace',                 en: 'Ice' },
            Frost:           { color: '#00d5be', icon: 'Frost.webp',         fr: 'Givre',                 en: 'Frost' },
            Electric:        { color: '#3182eb', icon: 'electrique.webp',    fr: 'Électrique',            en: 'Electric' },
            Ether:           { color: '#f23c8a', icon: 'Ether.webp',         fr: 'Éther',                 en: 'Ether' },
            Wind:            { color: '#4da2f8', icon: 'Vent.webp',          fr: 'Vent',                  en: 'Wind' },
            Lumiflux:        { color: '#fba2d0', icon: 'Lumiflux.webp',      fr: 'Lumen',                 en: 'Lumiflux' },
            'Honed Edge':    { color: '#e8a838', icon: 'Honed_Edge.webp',    fr: 'Lame affûtée',          en: 'Honed Edge' },
            'Auric Ink':     { color: '#c88e34', icon: 'Auric_Ink.webp',     fr: 'Sépia',                 en: 'Auric Ink' },
            'Genesis Flare': { color: '#38bdf8', icon: 'Genesis_Flare.webp', fr: 'Flambeau de la genèse', en: 'Genesis Flare' }
        };

        const ROLE_LABELS = {
            Attack:  { fr: 'Attaque',  en: 'Attack' },
            Stun:    { fr: 'Stun',     en: 'Stun' },
            Anomaly: { fr: 'Anomalie', en: 'Anomaly' },
            Support: { fr: 'Soutien',  en: 'Support' },
            Defense: { fr: 'Défense',  en: 'Defense' },
            Armorer: { fr: 'Forge',    en: 'Armorer' },
            Rupture: { fr: 'Rupture',  en: 'Rupture' }
        };

        const UI_TEXT = {
            fr: {
                back: 'Retour QG',
                title: 'Tier List',
                sub: 'H.D.D. SIGNAL MATRIX',
                viewBands: 'Pistes',
                viewMatrix: 'Matrice',
                spectrumLbl: 'Spectre de répartition',
                agentsUnit: 'agents',
                searchPlaceholder: 'Rechercher un agent, élément, faction...',
                allCats: 'Toutes classes',
                allRanks: 'S + A',
                rankS: 'Rang S',
                rankA: 'Rang A',
                reset: 'Réinit.',
                empty: 'Aucun agent ne correspond à ces filtres.',
                showAll: 'Tout afficher',
                faction: 'Faction',
                role: 'Rôle',
                element: 'Élément',
                category: 'Catégorie',
                openGuide: 'Ouvrir le Guide Complet',
                noNoteFallback: 'Classé en {tier} ({desc})'
            },
            en: {
                back: 'Back to HQ',
                title: 'Tier List',
                sub: 'H.D.D. SIGNAL MATRIX',
                viewBands: 'Tracks',
                viewMatrix: 'Matrix',
                spectrumLbl: 'Signal Distribution',
                agentsUnit: 'agents',
                searchPlaceholder: 'Search agent, element, faction...',
                allCats: 'All Classes',
                allRanks: 'S + A',
                rankS: 'S-Rank',
                rankA: 'A-Rank',
                reset: 'Reset',
                empty: 'No agents match these filters.',
                showAll: 'Show all',
                faction: 'Faction',
                role: 'Role',
                element: 'Element',
                category: 'Category',
                openGuide: 'Open Full Build Guide',
                noNoteFallback: 'Ranked {tier} ({desc})'
            }
        };

        let modalEl = null;
        let dossierEl = null;
        let dataLoaded = false;
        let ENTRIES = [];
        let META = { patch: '3.4 • P1', updated: '' };

        let viewMode = 'bands'; // 'bands' | 'matrix'
        let activeCat = 'all';
        let activeMobMatrixCat = 'crit';
        let activeElem = 'all';
        let activeRank = 'all';
        let searchQuery = '';
        let ignoreNextPop = false;
        let openedAt = 0;

        function getLang() {
            const sw = document.getElementById('langSwitcher');
            const attr = sw && sw.getAttribute('data-active');
            if (attr) return attr;
            try { return localStorage.getItem('zzz_lang') || 'fr'; } catch (e) { return 'fr'; }
        }

        function T() {
            return UI_TEXT[getLang()] || UI_TEXT.fr;
        }

        function norm(s) {
            return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        }

        function displayName(rawName, lang) {
            if (rawName === 'Jane') return 'Jane Doe';
            if (rawName === 'Sunbringer') return lang === 'en' ? 'Sunbringer' : "Dame de l'Aurore";
            return rawName;
        }

        function inferCategory(role) {
            if (role === 'Anomaly') return 'anomaly';
            if (role === 'Stun') return 'stun';
            if (role === 'Support' || role === 'Defense') return 'support';
            return 'crit'; // Attack, Rupture, Armorer
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        async function loadData() {
            if (dataLoaded && ENTRIES.length > 0) return;
            const [agents, tlData] = await Promise.all([
                fetch('js/data/agents.json').then(r => r.json()).catch(() => []),
                fetch('tierlist/tierlist-data.json?v=1').then(r => r.json()).catch(() => null)
            ]);

            if (tlData && tlData.meta) {
                META = { ...META, ...tlData.meta };
            }

            const rankings = (tlData && tlData.rankings && typeof tlData.rankings === 'object') ? tlData.rankings : {};
            const orderMap = new Map(Object.keys(rankings).map((k, idx) => [k.toLowerCase(), idx]));
            const validTiers = new Set(TIER_DEFS.map(t => t.id));

            ENTRIES = agents.map((ag, idx) => {
                const rawCfg = rankings[ag.name];
                let tier = 'C';
                let tags = [];
                let note = null;
                let cat = inferCategory(ag.role);

                if (typeof rawCfg === 'string') {
                    const up = rawCfg.trim().toUpperCase();
                    if (validTiers.has(up)) tier = up;
                } else if (rawCfg && typeof rawCfg === 'object') {
                    const up = String(rawCfg.tier || '').trim().toUpperCase();
                    if (validTiers.has(up)) tier = up;
                    if (Array.isArray(rawCfg.tags)) tags = rawCfg.tags.map(x => String(x).toUpperCase());
                    if (rawCfg.note) note = rawCfg.note;
                    if (rawCfg.cat && CAT_DEFS.some(c => c.id === rawCfg.cat)) cat = rawCfg.cat;
                }

                if (ag.status === 'beta' && !tags.includes('BETA')) tags.push('BETA');

                return {
                    ...ag,
                    tier,
                    tags,
                    note,
                    cat,
                    order: orderMap.has(ag.name.toLowerCase()) ? orderMap.get(ag.name.toLowerCase()) : 9999 + idx
                };
            }).sort((a, b) => a.order - b.order);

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
                            <div class="ztl-brand-badge"><span>H.D.D.</span></div>
                            <div class="ztl-brand-titles">
                                <h2 class="ztl-brand-title" id="ztl-lbl-title"></h2>
                                <span class="ztl-brand-sub" id="ztl-lbl-sub"></span>
                            </div>
                        </div>
                    </div>
                    <div class="ztl-top-right">
                        <div class="ztl-patch-chip" id="ztl-patch-chip">
                            <span class="ztl-patch-dot"></span>
                            <span id="ztl-patch-val"></span>
                        </div>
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
            `;
            document.body.appendChild(modalEl);

            dossierEl = document.createElement('div');
            dossierEl.className = 'ztl-dossier-backdrop';
            dossierEl.id = 'ztl-dossier-backdrop';
            modalEl.appendChild(dossierEl);

            document.getElementById('ztl-close-btn').addEventListener('click', () => closeTierListModal(false));

            modalEl.querySelectorAll('[data-ztl-view]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const next = btn.getAttribute('data-ztl-view');
                    if (next === viewMode) return;
                    viewMode = next;
                    syncViewSwitchUI();
                    renderBody(false);
                });
            });

            dossierEl.addEventListener('mousedown', (ev) => {
                if (ev.target === dossierEl) closeDossier();
            });

            // Spotlight curseur GPU (1 seul listener délégué)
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

        function syncHeaderLabels() {
            if (!modalEl) return;
            const t = T();
            document.getElementById('ztl-lbl-back').textContent = t.back;
            document.getElementById('ztl-lbl-title').textContent = t.title;
            document.getElementById('ztl-lbl-sub').textContent = t.sub;
            document.getElementById('ztl-lbl-bands').textContent = t.viewBands;
            document.getElementById('ztl-lbl-matrix').textContent = t.viewMatrix;
            document.getElementById('ztl-patch-val').textContent = `PATCH ${META.patch}`;
            syncViewSwitchUI();
        }

        function syncViewSwitchUI() {
            const sw = document.getElementById('ztl-view-switch');
            if (sw) sw.setAttribute('data-view', viewMode);
            modalEl?.querySelectorAll('[data-ztl-view]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-ztl-view') === viewMode);
            });
        }

        function getFilteredEntries() {
            const lang = getLang();
            const q = norm(searchQuery.trim());
            return ENTRIES.filter(e => {
                if (viewMode === 'bands' && activeCat !== 'all' && e.cat !== activeCat) return false;
                if (activeElem !== 'all' && e.element !== activeElem) return false;
                if (activeRank !== 'all' && e.rank !== activeRank) return false;
                if (q) {
                    const nm = norm(displayName(e.name, lang));
                    const raw = norm(e.name);
                    const fac = norm(typeof window.translateFactionName === 'function' ? window.translateFactionName(e.faction) : e.faction);
                    const elObj = ELEM_META[e.element];
                    const elTxt = norm(elObj ? elObj[lang] : e.element);
                    const roObj = ROLE_LABELS[e.role];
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

            const statusTags = ag.tags.filter(tg => ['NEW', 'BETA', 'UP', 'DOWN', 'EXPERT', 'P6', 'M6', 'M2'].includes(tg));
            const topTagsHTML = statusTags.slice(0, 2).map(tg => {
                const info = TAG_EXPLAIN[tg];
                const label = tg === 'UP' ? '▲' : (tg === 'DOWN' ? '▼' : tg);
                return `<span class="ztl-tag ${info ? info.cls : ''}">${label}</span>`;
            }).join('');

            return `
                <button type="button" class="ztl-card" data-ztl-agent="${escapeHtml(ag.name)}" style="--el-col:${el.color};--card-i:${Math.min(idx, 16)};" aria-label="${escapeHtml(name)}">
                    <div class="ztl-card-frame">
                        <div class="ztl-card-inner">
                            <img class="ztl-card-img" src="assets/Agents/${encodeURIComponent(ag.name)}.webp" loading="lazy" decoding="async" alt="${escapeHtml(name)}">
                            <div class="ztl-card-vignette"></div>
                            <div class="ztl-card-icons">
                                <span class="ztl-mini-ico"><img src="assets/Icone/${el.icon}" alt="" loading="lazy"></span>
                                <span class="ztl-mini-ico"><img src="assets/Rôles/${ag.role}.webp" alt="" loading="lazy"></span>
                            </div>
                            ${topTagsHTML ? `<div class="ztl-card-toptags">${topTagsHTML}</div>` : ''}
                            <div class="ztl-card-bottom">
                                <span class="ztl-card-name">${escapeHtml(name)}</span>
                                <div class="ztl-card-subrow">
                                    <span class="ztl-card-rank r-${ag.rank}">${ag.rank}</span>
                                    ${ag.note ? `<span class="ztl-card-note-dot" title="Note"></span>` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </button>`;
        }

        function renderMonolithHTML(tier, count, lang) {
            const loc = tier[lang] || tier.fr;
            return `
                <div class="ztl-tier-monolith">
                    <div class="ztl-tier-meta">
                        <div class="ztl-tier-code-row">
                            <span class="ztl-tier-code">${tier.code}</span>
                        </div>
                        <span class="ztl-tier-name">${loc.name}</span>
                        <span class="ztl-tier-freq">${tier.freq}</span>
                    </div>
                    <div class="ztl-tier-wave-wrap">
                        <svg class="ztl-tier-wave" viewBox="0 0 68 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="${tier.wave}"/>
                        </svg>
                        <span class="ztl-tier-count">${count}</span>
                    </div>
                </div>`;
        }

        function renderBody(resetScroll = false) {
            const mount = document.getElementById('ztl-scroll-mount');
            if (!mount) return;
            const prevScroll = mount.scrollTop;
            const lang = getLang();
            const t = T();
            const filtered = getFilteredEntries();
            const totalFiltered = filtered.length;
            const hasFilter = !!(searchQuery.trim() || (viewMode === 'bands' && activeCat !== 'all') || activeElem !== 'all' || activeRank !== 'all');

            const countsByTier = {};
            TIER_DEFS.forEach(td => { countsByTier[td.id] = 0; });
            filtered.forEach(e => { countsByTier[e.tier] = (countsByTier[e.tier] || 0) + 1; });

            const spectrumSegsHTML = TIER_DEFS.filter(td => countsByTier[td.id] > 0).map(td => {
                const pct = Math.max(4, (countsByTier[td.id] / (totalFiltered || 1)) * 100);
                return `<button type="button" class="ztl-spec-seg" data-jump-tier="${td.id}" style="flex:${pct} 0 0;--tier-color:${td.color};" title="${td.code} — ${countsByTier[td.id]} ${t.agentsUnit}"></button>`;
            }).join('');

            const spectrumPillsHTML = TIER_DEFS.map(td => `
                <button type="button" class="ztl-spec-jump" data-jump-tier="${td.id}" style="--tier-color:${td.color};${countsByTier[td.id] === 0 ? 'opacity:0.35;' : ''}">
                    <span class="ztl-spec-dot"></span>
                    <span>${td.code}</span>
                    <em>${countsByTier[td.id]}</em>
                </button>`).join('');

            const elemKeys = [...new Set(ENTRIES.map(e => e.element))];

            let contentHTML = '';
            if (totalFiltered === 0) {
                contentHTML = `
                    <div class="ztl-empty">
                        <span>${t.empty}</span>
                        <button type="button" class="ztl-pill active" id="ztl-empty-reset">${t.showAll}</button>
                    </div>`;
            } else if (viewMode === 'bands') {
                contentHTML = `<div class="ztl-bands-list">` + TIER_DEFS.map((td, bIdx) => {
                    const list = filtered.filter(e => e.tier === td.id);
                    if (list.length === 0) return '';
                    return `
                        <section class="ztl-tier-band" id="ztl-tier-${td.id}" style="--tier-color:${td.color};--band-i:${bIdx};">
                            ${renderMonolithHTML(td, list.length, lang)}
                            <div class="ztl-band-grid">
                                ${list.map((ag, idx) => renderCardHTML(ag, idx, lang)).join('')}
                            </div>
                        </section>`;
                }).join('') + `</div>`;
            } else {
                const mobCatTabs = `
                    <div class="ztl-matrix-mob-tabs">
                        ${CAT_DEFS.map(c => `
                            <button type="button" class="ztl-mm-tab ${activeMobMatrixCat === c.id ? 'active' : ''}" data-mm-cat="${c.id}" style="--cat-color:${c.color};">
                                ${c.icon}
                                <span>${lang === 'en' ? c.shortEn : c.shortFr}</span>
                            </button>`).join('')}
                    </div>`;

                const deskHead = `
                    <div class="ztl-matrix-head">
                        <div></div>
                        ${CAT_DEFS.map(c => `
                            <div class="ztl-mh-col" style="--cat-color:${c.color};">
                                ${c.icon}
                                <span>${lang === 'en' ? c.en : c.fr}</span>
                            </div>`).join('')}
                    </div>`;

                const rows = TIER_DEFS.map((td, bIdx) => {
                    const rowItems = filtered.filter(e => e.tier === td.id);
                    if (rowItems.length === 0) return '';
                    const cells = CAT_DEFS.map(c => {
                        const cellList = rowItems.filter(e => e.cat === c.id);
                        const hiddenMob = activeMobMatrixCat !== c.id ? 'is-mob-hidden' : '';
                        return `
                            <div class="ztl-matrix-cell ${hiddenMob}">
                                ${cellList.length > 0
                                    ? cellList.map((ag, idx) => renderCardHTML(ag, idx, lang)).join('')
                                    : `<div class="ztl-cell-empty">—</div>`}
                            </div>`;
                    }).join('');
                    return `
                        <section class="ztl-matrix-row" id="ztl-tier-${td.id}" style="--tier-color:${td.color};--band-i:${bIdx};">
                            ${renderMonolithHTML(td, rowItems.length, lang)}
                            ${cells}
                        </section>`;
                }).join('');

                contentHTML = `<div class="ztl-bands-list">${mobCatTabs}${deskHead}${rows}</div>`;
            }

            mount.innerHTML = `
                <div class="ztl-container">
                    <div class="ztl-spectrum-card">
                        <div class="ztl-spectrum-head">
                            <span class="ztl-spectrum-label">
                                <span>${t.spectrumLbl}</span>
                                <span class="ztl-spectrum-count">${totalFiltered} / ${ENTRIES.length}</span>
                            </span>
                            <div class="ztl-spectrum-pills">${spectrumPillsHTML}</div>
                        </div>
                        <div class="ztl-spectrum-bar">${spectrumSegsHTML}</div>
                    </div>

                    <div class="ztl-controls">
                        <div class="ztl-ctrl-row">
                            <div class="ztl-search-wrap">
                                <svg class="ztl-search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
                                <input type="text" id="ztl-search-input" class="ztl-search-input" placeholder="${escapeHtml(t.searchPlaceholder)}" value="${escapeHtml(searchQuery)}">
                                <button type="button" id="ztl-search-clear" class="ztl-search-clear ${searchQuery ? 'visible' : ''}" aria-label="Clear">✕</button>
                            </div>

                            ${viewMode === 'bands' ? `
                            <div class="ztl-pill-group">
                                <button type="button" class="ztl-pill ${activeCat === 'all' ? 'active' : ''}" data-ztl-cat="all">${t.allCats}</button>
                                ${CAT_DEFS.map(c => `
                                    <button type="button" class="ztl-pill is-cat ${activeCat === c.id ? 'active' : ''}" data-ztl-cat="${c.id}" style="--cat-color:${c.color};">
                                        ${c.icon}
                                        <span>${lang === 'en' ? c.en : c.fr}</span>
                                    </button>`).join('')}
                            </div>` : ''}

                            <div class="ztl-pill-group">
                                <button type="button" class="ztl-pill ${activeRank === 'all' ? 'active' : ''}" data-ztl-rank="all">${t.allRanks}</button>
                                <button type="button" class="ztl-pill ${activeRank === 'S' ? 'active' : ''}" data-ztl-rank="S">${t.rankS}</button>
                                <button type="button" class="ztl-pill ${activeRank === 'A' ? 'active' : ''}" data-ztl-rank="A">${t.rankA}</button>
                            </div>
                        </div>

                        <div class="ztl-ctrl-row is-sub">
                            <div class="ztl-elem-strip">
                                ${elemKeys.map(ek => {
                                    const meta = ELEM_META[ek] || { color: '#d7f70c', icon: 'physique.webp', fr: ek, en: ek };
                                    return `
                                    <button type="button" class="ztl-elem-btn ${activeElem === ek ? 'active' : ''}" data-ztl-elem="${escapeHtml(ek)}" style="--el-col:${meta.color};" title="${escapeHtml(meta[lang] || ek)}">
                                        <img src="assets/Icone/${meta.icon}" alt="${escapeHtml(meta[lang] || ek)}">
                                    </button>`;
                                }).join('')}
                            </div>
                            <button type="button" id="ztl-reset-btn" class="ztl-reset-btn ${hasFilter ? 'visible' : ''}">↺ ${t.reset}</button>
                        </div>
                    </div>

                    <div id="ztl-content-slot">${contentHTML}</div>
                </div>
            `;

            mount.scrollTop = resetScroll ? 0 : prevScroll;
            bindBodyEvents(mount);
        }

        function resetFilters() {
            activeCat = 'all';
            activeElem = 'all';
            activeRank = 'all';
            searchQuery = '';
            renderBody(false);
        }

        function bindBodyEvents(mount) {
            const inp = document.getElementById('ztl-search-input');
            inp?.addEventListener('input', (e) => {
                searchQuery = e.target.value;
                const pos = inp.selectionStart;
                renderBody(false);
                const newInp = document.getElementById('ztl-search-input');
                if (newInp) {
                    newInp.focus();
                    try { newInp.setSelectionRange(pos, pos); } catch (_) {}
                }
            });

            document.getElementById('ztl-search-clear')?.addEventListener('click', () => {
                searchQuery = '';
                renderBody(false);
                document.getElementById('ztl-search-input')?.focus();
            });

            document.getElementById('ztl-reset-btn')?.addEventListener('click', resetFilters);
            document.getElementById('ztl-empty-reset')?.addEventListener('click', resetFilters);

            mount.querySelectorAll('[data-ztl-cat]').forEach(btn => {
                btn.addEventListener('click', () => {
                    activeCat = btn.getAttribute('data-ztl-cat');
                    renderBody(false);
                });
            });

            mount.querySelectorAll('[data-ztl-rank]').forEach(btn => {
                btn.addEventListener('click', () => {
                    activeRank = btn.getAttribute('data-ztl-rank');
                    renderBody(false);
                });
            });

            mount.querySelectorAll('[data-ztl-elem]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const ek = btn.getAttribute('data-ztl-elem');
                    activeElem = activeElem === ek ? 'all' : ek;
                    renderBody(false);
                });
            });

            mount.querySelectorAll('[data-mm-cat]').forEach(btn => {
                btn.addEventListener('click', () => {
                    activeMobMatrixCat = btn.getAttribute('data-mm-cat');
                    renderBody(false);
                });
            });

            mount.querySelectorAll('[data-jump-tier]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const target = document.getElementById(`ztl-tier-${btn.getAttribute('data-jump-tier')}`);
                    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });

            mount.querySelectorAll('[data-ztl-agent]').forEach(card => {
                card.addEventListener('click', () => {
                    openDossier(card.getAttribute('data-ztl-agent'));
                });
            });
        }

        function openDossier(agentName) {
            if (!dossierEl) return;
            const ag = ENTRIES.find(e => e.name === agentName);
            if (!ag) return;

            const lang = getLang();
            const t = T();
            const tier = TIER_DEFS.find(td => td.id === ag.tier) || TIER_DEFS[TIER_DEFS.length - 1];
            const tierLoc = tier[lang] || tier.fr;
            const cat = CAT_DEFS.find(c => c.id === ag.cat) || CAT_DEFS[0];
            const el = ELEM_META[ag.element] || { color: '#d7f70c', icon: 'physique.webp', fr: ag.element, en: ag.element };
            const roleLbl = (ROLE_LABELS[ag.role] && ROLE_LABELS[ag.role][lang]) || ag.role;
            const facLbl = (typeof window.translateFactionName === 'function' ? window.translateFactionName(ag.faction) : ag.faction) || ag.faction;
            const name = displayName(ag.name, lang);

            let noteTxt = '';
            if (ag.note) {
                noteTxt = typeof ag.note === 'object' ? (ag.note[lang] || ag.note.fr || ag.note.en || '') : String(ag.note);
            } else {
                noteTxt = t.noNoteFallback.replace('{tier}', `${tier.code} — ${tierLoc.name}`).replace('{desc}', tierLoc.desc);
            }

            const tagsHTML = ag.tags.length > 0 ? `
                <div class="ztl-dos-tags-list">
                    ${ag.tags.map(tg => {
                        const info = TAG_EXPLAIN[tg];
                        if (!info) return '';
                        return `
                            <div class="ztl-dos-tag-item">
                                <span class="ztl-tag ${info.cls}">${tg}</span>
                                <span>${info[lang] || info.fr}</span>
                            </div>`;
                    }).join('')}
                </div>` : '';

            dossierEl.innerHTML = `
                <div class="ztl-dossier-panel" style="--el-col:${el.color};--tier-color:${tier.color};">
                    <div class="ztl-dos-hero">
                        <img class="ztl-dos-splash" src="assets/splash/${encodeURIComponent(ag.name)}.webp"
                             alt="${escapeHtml(name)}"
                             onerror="this.onerror=null;this.src='assets/Agents/${encodeURIComponent(ag.name)}.webp';this.classList.add('is-portrait');">
                        <button type="button" class="ztl-dos-close" id="ztl-dos-close-btn" aria-label="Close">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        </button>
                        <div class="ztl-dos-hero-title">
                            <h3 class="ztl-dos-name">${escapeHtml(name)}</h3>
                            <span class="ztl-dos-tier-pill">${tier.code}</span>
                        </div>
                    </div>

                    <div class="ztl-dos-body custom-scrollbar">
                        <div class="ztl-dos-note">${escapeHtml(noteTxt)}</div>

                        <div class="ztl-dos-chips">
                            <div class="ztl-dos-chip">
                                <span class="ztl-dos-chip-lbl">${t.element}</span>
                                <div class="ztl-dos-chip-val">
                                    <img src="assets/Icone/${el.icon}" alt="">
                                    <span>${escapeHtml(el[lang] || ag.element)}</span>
                                </div>
                            </div>
                            <div class="ztl-dos-chip">
                                <span class="ztl-dos-chip-lbl">${t.role}</span>
                                <div class="ztl-dos-chip-val">
                                    <img src="assets/Rôles/${ag.role}.webp" alt="">
                                    <span>${escapeHtml(roleLbl)}</span>
                                </div>
                            </div>
                            <div class="ztl-dos-chip">
                                <span class="ztl-dos-chip-lbl">${t.category}</span>
                                <div class="ztl-dos-chip-val" style="color:${cat.color};">
                                    ${cat.icon}
                                    <span>${lang === 'en' ? cat.en : cat.fr}</span>
                                </div>
                            </div>
                            <div class="ztl-dos-chip">
                                <span class="ztl-dos-chip-lbl">Signal</span>
                                <div class="ztl-dos-chip-val" style="color:${tier.color};">
                                    <span>${tierLoc.name} (${tier.freq})</span>
                                </div>
                            </div>
                            <div class="ztl-dos-chip full">
                                <span class="ztl-dos-chip-lbl">${t.faction}</span>
                                <div class="ztl-dos-chip-val">
                                    <img src="assets/Faction/${encodeURIComponent(ag.faction)}.webp" alt="" onerror="this.style.display='none'">
                                    <span>${escapeHtml(facLbl)}</span>
                                </div>
                            </div>
                        </div>

                        ${tagsHTML}
                    </div>

                    <div class="ztl-dos-footer">
                        <button type="button" class="ztl-dos-guide-btn" id="ztl-open-full-guide" data-guide-agent="${escapeHtml(ag.name)}">
                            <span>${t.openGuide}</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>
                        </button>
                    </div>
                </div>
            `;

            dossierEl.classList.add('active');

            document.getElementById('ztl-dos-close-btn')?.addEventListener('click', closeDossier);
            document.getElementById('ztl-open-full-guide')?.addEventListener('click', () => {
                openGuideFromTierList(ag.name);
            });
        }

        function closeDossier() {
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

        function closeTierListModal(fromPopState = false) {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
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
            renderBody(true);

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

        window.addEventListener('popstate', () => {
            if (ignoreNextPop) {
                ignoreNextPop = false;
                return;
            }
            if (Date.now() - openedAt < 500) return;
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

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalEl && modalEl.classList.contains('visible')) {
                e.stopImmediatePropagation();
                if (dossierEl && dossierEl.classList.contains('active')) {
                    closeDossier();
                } else {
                    closeTierListModal(false);
                }
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.closest('#langSwitcher')) {
                setTimeout(() => {
                    if (modalEl && modalEl.classList.contains('visible')) {
                        syncHeaderLabels();
                        renderBody(false);
                    }
                }, 50);
            }
        }, true);
    } catch (err) {
        console.error('[ProxyQG TierList] Erreur isolée :', err);
    }
})();
