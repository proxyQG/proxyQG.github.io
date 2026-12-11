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
    const FALLBACK_COLLAB = {
        creator: 'Hiiuk',
        seriesTitle: 'Bien débuter sur Zenless Zone Zero',
        tagline: 'Cours vidéo de Hiiuk retranscrits en fiches interactives sur ProxyQG',
        logo: 'assets/Icone/hiiuk-logo.webp',
        socials: {
            youtube: 'https://www.youtube.com/watch?v=nBn_fG_Bppw',
            discord: 'https://discordapp.com/invite/Nk98Huc',
            twitch: 'https://www.twitch.tv/hiiuk',
            twitter: 'https://x.com/Hiiuk_Officiel'
        }
    };

    let modalEl = null;
    let scrollEl = null;
    let guidesData = null;
    let dataPromise = null;
    let currentView = 'board'; // 'board' | 'reader' | 'maintenance'
    let currentCategory = 'all';
    let currentGuideId = null;
    let simStepIndex = 0;
    let elemTabIndex = 0;
    let shiyuNodeIndex = 0;
    let scrollTicking = false;
    let readSet = loadReadSet();

    function isAcademieOn() {
        return String(ACADEMIE_STATUS).trim().toLowerCase() === 'on';
    }

    function escapeHTML(str) {
        if (typeof str !== 'string') return str ?? '';
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
    }

    function displayAgentName(key) {
        if (key === 'Sunbringer') return "Dame de l'Aurore";
        if (key === 'Jane') return 'Jane Doe';
        if (key === 'Orphie and Magus') return 'Orphie & Magus';
        return key || '';
    }

    function ytThumb(videoId) {
        return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/maxresdefault.jpg`;
    }

    function ytThumbFallback(videoId) {
        return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
    }

    function formatTimestamp(sec) {
        const s = Math.max(0, parseInt(sec, 10) || 0);
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function loadReadSet() {
        try {
            const raw = localStorage.getItem(READ_STORAGE_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return new Set(Array.isArray(arr) ? arr : []);
        } catch (e) {
            return new Set();
        }
    }

    function saveReadSet() {
        try {
            localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...readSet]));
        } catch (e) {}
    }

    function loadGuidesData() {
        if (guidesData) return Promise.resolve(guidesData);
        if (dataPromise) return dataPromise;
        dataPromise = fetch('./academie/guides.json', { cache: 'no-cache' })
            .then(r => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.json();
            })
            .then(json => {
                guidesData = json;
                return guidesData;
            })
            .catch(err => {
                console.error('Erreur chargement academie/guides.json :', err);
                dataPromise = null;
                return null;
            });
        return dataPromise;
    }

    // --- ICÔNES SVG INLINE ---
    const ICONS = {
        back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>',
        play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
        playBig: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;"><path d="M8 5v14l11-7z"/></svg>',
        youtube: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
        discord: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.2a18.2 18.2 0 0 0-5.6 0L8.6 3a19.8 19.8 0 0 0-4.9 1.4C.6 9.1-.2 13.6.2 18a20 20 0 0 0 6.1 3l1.3-2.1a13 13 0 0 1-2-.9l.5-.4a14.2 14.2 0 0 0 11.8 0l.5.4a13 13 0 0 1-2 .9L17.7 21a20 20 0 0 0 6.1-3c.5-5.1-.8-9.6-3.5-13.6zM8 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z"/></svg>',
        twitch: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M4.3 2L2 6.3V20h5v2.5L9.5 20H13l6.5-6.5V2H4.3zm13.2 10.6L14.8 15H11l-2.3 2.3V15H5.5V4h12v8.6zM15 6.8h-1.8v4.8H15V6.8zm-4.2 0H9v4.8h1.8V6.8z"/></svg>',
        x: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M18.2 2.2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9L1 2.2h7l4.8 6.4 5.4-6.4zm-1.2 17.8h1.9L7.1 4.1H5.1L17 20z"/></svg>',
        clock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
        check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        lock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
        share: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7a2.5 2.5 0 0 0 0-1.4l7.05-4.11A3 3 0 1 0 15 5a2.9 2.9 0 0 0 .09.7L8.04 9.81a3 3 0 1 0 0 4.38l7.12 4.16a2.9 2.9 0 0 0-.08.65 3 3 0 1 0 2.92-2.92z"/></svg>'
    };

    function buildSocialButtons(socials) {
        if (!socials) return '';
        const list = [
            socials.youtube ? `<a href="${escapeHTML(socials.youtube)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-yt">${ICONS.youtube}<span>YouTube</span></a>` : '',
            socials.discord ? `<a href="${escapeHTML(socials.discord)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-dc">${ICONS.discord}<span>Discord</span></a>` : '',
            socials.twitch  ? `<a href="${escapeHTML(socials.twitch)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-tw">${ICONS.twitch}<span>Twitch</span></a>` : '',
            socials.twitter ? `<a href="${escapeHTML(socials.twitter)}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-x">${ICONS.x}<span>X</span></a>` : ''
        ];
        return `<div class="acd-socials">${list.join('')}</div>`;
    }

    // --- CRÉATION DU SQUELETTE DOM ---
    function ensureDOM() {
        if (modalEl) return;

        modalEl = document.createElement('div');
        modalEl.id = 'zzz-academie-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-label', 'Académie ProxyQG × Hiiuk');
        modalEl.innerHTML = `
            <div class="acd-bg-watermark" aria-hidden="true">
                <span>INTER-NOEUD • PROXYQG × HIIUK • BIEN DÉBUTER • ZENLESS ZONE ZERO</span>
                <span>ACADÉMIE PROXY • GUIDES INTERACTIFS • NEW ERIDU • INTER-NOEUD</span>
                <span>PROXYQG × HIIUK • BIEN DÉBUTER • ZENLESS ZONE ZERO • INTER-NOEUD</span>
            </div>
            <header class="acd-topbar">
                <div class="acd-topbar-left">
                    <button type="button" class="acd-back-btn" data-acd-back aria-label="Retour" title="Retour (Échap)">
                        ${ICONS.back}
                    </button>
                    <div class="acd-collab-pill">
                        <div class="acd-collab-logos">
                            <span class="acd-logo-chip"><img src="assets/Icone/logo-topbar.webp" alt="ProxyQG"></span>
                            <span class="acd-collab-x">×</span>
                            <span class="acd-logo-chip is-hiiuk"><img id="acd-topbar-hiiuk-logo" src="assets/Icone/hiiuk-logo.webp" alt="Hiiuk"></span>
                        </div>
                        <div class="acd-collab-titles">
                            <span class="acd-collab-main">ACADÉMIE <em>PROXY</em></span>
                            <span class="acd-collab-sub" id="acd-topbar-sub">COLLAB • PROXYQG × HIIUK</span>
                        </div>
                    </div>
                </div>
                <nav class="acd-tabs-bar" id="acd-tabs-bar" aria-label="Catégories de cours"></nav>
                <div class="acd-read-progress-track" id="acd-progress-track">
                    <div class="acd-read-progress-bar" id="acd-progress-bar"></div>
                </div>
            </header>
            <div class="acd-scroll-body custom-scrollbar" id="acd-scroll-body">
                <div class="acd-container" id="acd-stage"></div>
            </div>
        `;
        document.body.appendChild(modalEl);
        scrollEl = modalEl.querySelector('#acd-scroll-body');

        bindEvents();
    }

    // --- RENDU : ÉCRAN DE MAINTENANCE (ACADEMIE_STATUS = 'Off') ---
    function renderMaintenance() {
        currentView = 'maintenance';
        currentGuideId = null;
        const collab = guidesData?.collab || FALLBACK_COLLAB;

        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        if (tabsBar) {
            tabsBar.innerHTML = `<span class="acd-tab-btn is-active" style="cursor:default;">Maintenance</span>`;
        }
        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = 'CALIBRAGE EN COURS • HIIUK';

        toggleProgressBar(false);

        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-maint-wrap">
                <div class="acd-maint-card">
                    <div class="acd-hazard-stripe" aria-hidden="true"></div>
                    <div class="acd-maint-inner">
                        <div class="acd-maint-logos">
                            <div class="acd-maint-logo-box"><img src="assets/Icone/logo-topbar.webp" alt="ProxyQG"></div>
                            <span style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:18px;color:#52525b;">×</span>
                            <div class="acd-maint-logo-box is-hiiuk"><img src="${escapeHTML(collab.logo)}" alt="Hiiuk"></div>
                        </div>
                        <div class="acd-maint-pill">
                            <span class="acd-maint-pulse" aria-hidden="true"></span>
                            <span>SIGNAL EN MAINTENANCE</span>
                        </div>
                        <h2 class="acd-maint-title">Académie Proxy en préparation</h2>
                        <p class="acd-maint-desc">
                            Nous préparons de nouveaux cours interactifs en collaboration avec <strong style="color:#fff;">Hiiuk</strong> pour bien débuter sur Zenless Zone Zero. Revenez très vite — ou retrouvez déjà la série vidéo sur sa chaîne !
                        </p>
                        ${buildSocialButtons(collab.socials)}
                    </div>
                    <div class="acd-hazard-stripe" aria-hidden="true"></div>
                </div>
            </div>
        `;
        if (scrollEl) scrollEl.scrollTop = 0;
    }

    // --- RENDU : TABLEAU D'INFORMATIONS MASONRY (VUE PRINCIPALE) ---
    function renderBoard() {
        if (!guidesData) return;
        currentView = 'board';
        currentGuideId = null;
        toggleProgressBar(false);

        const collab = guidesData.collab || FALLBACK_COLLAB;
        const logoImg = modalEl.querySelector('#acd-topbar-hiiuk-logo');
        if (logoImg && collab.logo) logoImg.src = collab.logo;
        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = 'TABLEAU D’INFORMATIONS • HIIUK';

        // Onglets inclinés façon ZZZ
        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        const cats = guidesData.categories || [];
        tabsBar.innerHTML = cats.map(cat => `
            <button type="button"
                data-acd-cat="${escapeHTML(cat.id)}"
                class="acd-tab-btn ${currentCategory === cat.id ? 'is-active' : ''}">
                ${escapeHTML(cat.label)}
            </button>
        `).join('');

        const allGuides = guidesData.guides || [];
        const filtered = currentCategory === 'all'
            ? allGuides
            : allGuides.filter(g => g.category === currentCategory);

        const upcoming = (guidesData.upcoming || []).filter(u =>
            currentCategory === 'all' || u.category === currentCategory
        );

        const readCount = allGuides.filter(g => readSet.has(g.id)).length;

        let cardIndex = 0;
        const cardsHTML = filtered.map(g => {
            const isRead = readSet.has(g.id);
            const tallCls = g.cardHeight === 'tall' ? 'is-tall' : '';
            const i = cardIndex++;
            return `
            <button type="button"
                class="acd-card ${tallCls}"
                data-acd-open="${escapeHTML(g.id)}"
                style="--acd-i:${i}; --card-accent:${escapeHTML(g.accent || '#38bdf8')}; --card-badge-bg:${escapeHTML(g.badgeColor || 'linear-gradient(90deg,#0ea5e9,#38bdf8)')};">
                <div class="acd-card-media">
                    <img class="acd-card-thumb"
                         src="${ytThumb(g.videoId)}"
                         onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${ytThumbFallback(g.videoId)}';}"
                         alt="${escapeHTML(g.title)}"
                         loading="lazy" decoding="async">
                    <div class="acd-card-top-badges">
                        <span class="acd-cat-pill">
                            <span class="acd-cat-dot">${escapeHTML(g.episode)}</span>
                            <span>${escapeHTML(g.categoryLabel)}</span>
                        </span>
                        <div class="acd-time-row">
                            <span class="acd-time-pill">${ICONS.clock}<span>${escapeHTML(g.videoDuration)} • ${escapeHTML(g.readTime)} lecture</span></span>
                            ${g.isNew ? '<span class="acd-new-tag">NOUVEAU</span>' : ''}
                        </div>
                    </div>
                </div>
                <div class="acd-card-body">
                    <div class="acd-card-author-row">
                        <div class="acd-card-author-left">
                            <div class="acd-author-avatar">
                                <img src="${escapeHTML(collab.logo)}" alt="${escapeHTML(collab.creator)}">
                            </div>
                            <span class="acd-author-name">${escapeHTML(collab.creator)}</span>
                        </div>
                        <span class="acd-ep-num">EP. ${escapeHTML(g.episode)}</span>
                    </div>
                    <div class="acd-card-title-row">
                        <span class="acd-bang-ico" aria-hidden="true">!</span>
                        <h3 class="acd-card-title">${escapeHTML(g.title)}</h3>
                    </div>
                    <p class="acd-card-desc">${escapeHTML(g.shortDesc)}</p>
                    <div class="acd-card-footer">
                        <div class="acd-card-meta-chips">
                            <span class="acd-meta-chip">v${escapeHTML(g.patch)}</span>
                            <span class="acd-meta-chip">${escapeHTML(g.difficulty)}</span>
                            ${isRead ? `<span class="acd-read-chip">${ICONS.check}<span>LU</span></span>` : ''}
                        </div>
                        <span class="acd-open-arrow" aria-hidden="true">${ICONS.arrowRight}</span>
                    </div>
                </div>
            </button>`;
        }).join('');

        const lockedHTML = upcoming.map(u => {
            const i = cardIndex++;
            return `
            <div class="acd-card is-locked" style="--acd-i:${i};">
                <div class="acd-locked-visual">
                    ${ICONS.lock}
                    <span class="acd-locked-pill">EP. ${escapeHTML(u.episode)} • PROCHAINEMENT</span>
                </div>
                <div class="acd-card-body" style="padding-top:14px;">
                    <div class="acd-card-title-row">
                        <span class="acd-bang-ico" style="background:#334155;color:#cbd5e1;box-shadow:none;" aria-hidden="true">?</span>
                        <h3 class="acd-card-title" style="color:#94a3b8;">${escapeHTML(u.title)}</h3>
                    </div>
                    <p class="acd-card-desc">${escapeHTML(u.shortDesc)}</p>
                    <div class="acd-card-footer">
                        <span class="acd-meta-chip">${escapeHTML(u.categoryLabel)}</span>
                    </div>
                </div>
            </div>`;
        }).join('');

        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <section class="acd-hero-strip">
                <div class="acd-hero-left">
                    <div class="acd-hero-emblem">
                        <img src="${escapeHTML(collab.logo)}" alt="${escapeHTML(collab.creator)}">
                    </div>
                    <div class="acd-hero-copy">
                        <span class="acd-hero-kicker">
                            <span class="acd-hero-dot" aria-hidden="true"></span>
                            <span>COLLABORATION OFFICIELLE • PROXYQG × ${escapeHTML(collab.creator)}</span>
                        </span>
                        <h2 class="acd-hero-title">${escapeHTML(collab.seriesTitle)}</h2>
                        <p class="acd-hero-desc">${escapeHTML(collab.tagline)}</p>
                    </div>
                </div>
                <div class="acd-hero-right">
                    <div class="acd-progress-badge">
                        <span>Progression :</span>
                        <strong>${readCount} / ${allGuides.length}</strong>
                        <span>cours lus</span>
                    </div>
                    ${buildSocialButtons(collab.socials)}
                </div>
            </section>
            <section class="acd-masonry-grid" aria-label="Liste des cours débutants">
                ${cardsHTML}
                ${lockedHTML}
            </section>
        `;

        if (scrollEl) scrollEl.scrollTop = 0;
    }

    // --- RENDU DES BLOCS PÉDAGOGIQUES DU LECTEUR ---
    function renderBlock(block, guide) {
        switch (block.type) {
            case 'text':
                return `<p class="acd-prose">${block.html || ''}</p>`;

            case 'callout': {
                const tone = ['lime', 'amber', 'info'].includes(block.tone) ? block.tone : 'lime';
                return `
                <div class="acd-callout is-${tone}">
                    ${block.label ? `<div class="acd-callout-label">${escapeHTML(block.label)}</div>` : ''}
                    ${block.title ? `<div class="acd-callout-title">${escapeHTML(block.title)}</div>` : ''}
                    <p class="acd-callout-text">${escapeHTML(block.text)}</p>
                </div>`;
            }

            case 'agentStrip': {
                const chips = (block.agents || []).map(a => {
                    const name = displayAgentName(a.key);
                    return `
                    <button type="button" class="acd-agent-chip" data-acd-agent="${escapeHTML(a.key)}" title="Voir le build de ${escapeHTML(name)} sur ProxyQG">
                        <img src="assets/Agents/${escapeHTML(a.key)}.webp" alt="${escapeHTML(name)}" loading="lazy" decoding="async">
                        <span style="min-width:0;flex:1;">
                            <span class="acd-agent-chip-name">${escapeHTML(name)}</span>
                            <span class="acd-agent-chip-note">${escapeHTML(a.note || '')}</span>
                        </span>
                    </button>`;
                }).join('');
                return `
                <div>
                    ${block.title ? `<div class="acd-strip-title">${escapeHTML(block.title)}</div>` : ''}
                    <div class="acd-agent-strip">${chips}</div>
                </div>`;
            }

            case 'roleGroups': {
                const groupsHTML = (block.groups || []).map(g => `
                    <div class="acd-role-group" style="--rg-accent:${escapeHTML(g.accent || '#d7f70c')};">
                        <h4>${escapeHTML(g.title)}</h4>
                        <p>${escapeHTML(g.desc)}</p>
                        <div class="acd-role-pills">
                            ${(g.roles || []).map(r => `
                                <span class="acd-role-pill">
                                    <img src="assets/Rôles/${escapeHTML(r.key)}.webp" alt="" loading="lazy">
                                    <span>${escapeHTML(r.label)}</span>
                                </span>
                            `).join('')}
                        </div>
                    </div>
                `).join('');
                return `<div class="acd-role-groups">${groupsHTML}</div>`;
            }

            case 'synergySim':
                return renderSynergySim(block);

            case 'supportMatrix': {
                const cards = (block.items || []).map(it => {
                    const mainName = displayAgentName(it.agent);
                    const altsHTML = (it.alts && it.alts.length)
                        ? `<div class="acd-support-alts">
                               <span style="font-size:9.5px;font-weight:800;text-transform:uppercase;color:#71717a;margin-right:2px;">Alts :</span>
                               ${it.alts.map(ak => `
                                   <button type="button" class="acd-alt-btn" data-acd-agent="${escapeHTML(ak)}">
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
                            <span style="min-width:0;flex:1;">
                                <span class="acd-agent-chip-name">${escapeHTML(mainName)}</span>
                                <span class="acd-agent-chip-note" style="color:#cbd5e1;">${escapeHTML(it.verdict)}</span>
                            </span>
                        </button>
                        ${altsHTML}
                    </div>`;
                }).join('');
                return `<div class="acd-support-grid">${cards}</div>`;
            }

            case 'bridgeDiagram': {
                const lName = displayAgentName(block.left.key);
                const cName = displayAgentName(block.center.key);
                const rName = displayAgentName(block.right.key);
                return `
                <div class="acd-bridge-box">
                    <div class="acd-bridge-row">
                        <button type="button" class="acd-bridge-node" data-acd-agent="${escapeHTML(block.left.key)}">
                            <img src="assets/Agents/${escapeHTML(block.left.key)}.webp" alt="${escapeHTML(lName)}" loading="lazy">
                            <span class="acd-agent-chip-name">${escapeHTML(lName)}</span>
                            <span class="acd-agent-chip-note">${escapeHTML(block.left.tag)}</span>
                            <span class="acd-meta-chip">${escapeHTML(block.left.needs)}</span>
                        </button>
                        <span class="acd-bridge-link">${escapeHTML(block.leftLink)}</span>
                        <button type="button" class="acd-bridge-node is-center" data-acd-agent="${escapeHTML(block.center.key)}">
                            <span class="acd-new-tag" style="margin-bottom:2px;">${escapeHTML(block.center.role)}</span>
                            <img src="assets/Agents/${escapeHTML(block.center.key)}.webp" alt="${escapeHTML(cName)}" loading="lazy">
                            <span class="acd-agent-chip-name">${escapeHTML(cName)}</span>
                            <span class="acd-agent-chip-note">${escapeHTML(block.center.tag)}</span>
                        </button>
                        <span class="acd-bridge-link">${escapeHTML(block.rightLink)}</span>
                        <button type="button" class="acd-bridge-node" data-acd-agent="${escapeHTML(block.right.key)}">
                            <img src="assets/Agents/${escapeHTML(block.right.key)}.webp" alt="${escapeHTML(rName)}" loading="lazy">
                            <span class="acd-agent-chip-name">${escapeHTML(rName)}</span>
                            <span class="acd-agent-chip-note">${escapeHTML(block.right.tag)}</span>
                            <span class="acd-meta-chip">${escapeHTML(block.right.needs)}</span>
                        </button>
                    </div>
                    <p class="acd-prose" style="margin-top:14px;text-align:center;font-size:12px;">${escapeHTML(block.caption)}</p>
                </div>`;
            }

            case 'teamShowcase': {
                const cards = (block.teams || []).map(tm => `
                    <div class="acd-team-card" style="--tm-accent:${escapeHTML(tm.accent || '#d7f70c')};">
                        <div class="acd-team-head">
                            <h4>${escapeHTML(tm.title)}</h4>
                            <span class="acd-team-tag">${escapeHTML(tm.tag)}</span>
                        </div>
                        <div class="acd-team-avatars">
                            ${(tm.members || []).map(mk => {
                                const nm = displayAgentName(mk);
                                return `
                                <button type="button" class="acd-team-mini-member" data-acd-agent="${escapeHTML(mk)}" title="Voir le build de ${escapeHTML(nm)}">
                                    <img src="assets/Agents/${escapeHTML(mk)}.webp" alt="${escapeHTML(nm)}" loading="lazy">
                                    <span>${escapeHTML(nm)}</span>
                                </button>`;
                            }).join('')}
                        </div>
                        <p class="acd-prose" style="font-size:12px;color:#a1a1aa;">${escapeHTML(tm.note)}</p>
                    </div>
                `).join('');
                return `<div class="acd-teams-grid">${cards}</div>`;
            }

            case 'boostedElements': {
                const cards = (block.items || []).map(it => {
                    const nm = displayAgentName(it.agent);
                    return `
                    <button type="button" class="acd-boosted-card" data-acd-agent="${escapeHTML(it.agent)}" style="--el-col:${escapeHTML(it.color || '#38bdf8')};">
                        <img class="acd-boosted-avatar" src="assets/Agents/${escapeHTML(it.agent)}.webp" alt="${escapeHTML(nm)}" loading="lazy">
                        <span style="min-width:0;flex:1;">
                            <span class="acd-agent-chip-name">${escapeHTML(nm)}</span>
                            <span class="acd-boosted-flow">
                                <img src="assets/Icone/${escapeHTML(it.boostedIcon)}" alt="">
                                <span style="color:${escapeHTML(it.color)};">${escapeHTML(it.boostedName)}</span>
                                <span style="color:#71717a;">=</span>
                                <img src="assets/Icone/${escapeHTML(it.baseIcon)}" alt="">
                                <span style="color:#d4d4d8;">${escapeHTML(it.baseName)}</span>
                            </span>
                        </span>
                    </button>`;
                }).join('');
                return `<div class="acd-boosted-grid">${cards}</div>`;
            }

            case 'elementLab':
                return renderElementLab(block, guide);

            case 'stepsRow': {
                const cards = (block.steps || []).map(s => `
                    <div class="acd-step-card">
                        <span class="acd-step-num-pill">${escapeHTML(s.num)}</span>
                        <h4>${escapeHTML(s.title)}</h4>
                        <p>${escapeHTML(s.desc)}</p>
                    </div>
                `).join('');
                return `<div class="acd-steps-row">${cards}</div>`;
            }

            case 'shiyuNodes':
                return renderShiyuNodes(block, guide);

            case 'shiyuScoreWidget': {
                const ranksHTML = (block.ranks || []).map(r => `
                    <div class="acd-rank-tile" style="--rk-col:${escapeHTML(r.color)};">
                        <span class="acd-rank-letter">${escapeHTML(r.rank)}</span>
                        <span class="acd-rank-pts">${escapeHTML(r.pts)}</span>
                        <span class="acd-rank-note">${escapeHTML(r.note)}</span>
                    </div>
                `).join('');
                const curveHTML = (block.curve || []).map(c => `
                    <div class="acd-mult-row">
                        <div class="acd-mult-top">
                            <span class="acd-mult-val">${escapeHTML(c.mult)}</span>
                            <span class="acd-mult-phase">${escapeHTML(c.phase)}</span>
                        </div>
                        <div class="acd-mult-track">
                            <div class="acd-mult-fill" style="width:${Number(c.pct) || 20}%;"></div>
                        </div>
                        <p class="acd-prose" style="font-size:12px;">${escapeHTML(c.tip)}</p>
                    </div>
                `).join('');
                return `
                <div class="acd-interactive-box">
                    <div class="acd-strip-title">Paliers de score (Étage 5 Critique)</div>
                    <div class="acd-rank-grid">${ranksHTML}</div>
                    <div class="acd-strip-title" style="margin-top:6px;">Décroissance du multiplicateur en combat</div>
                    <div class="acd-mult-list">${curveHTML}</div>
                </div>`;
            }

            default:
                return '';
        }
    }

    function renderSynergySim(block) {
        const steps = block.steps || [];
        const safeIdx = Math.max(0, Math.min(simStepIndex, steps.length - 1));
        const st = steps[safeIdx];
        if (!st) return '';

        const tabs = steps.map((s, i) => `
            <button type="button" class="acd-sim-tab ${i === safeIdx ? 'is-active' : ''}" data-acd-sim="${i}">
                ${escapeHTML(s.label)}
            </button>
        `).join('');

        const members = (st.members || []).map(m => {
            const nm = displayAgentName(m.key);
            return `
            <button type="button" class="acd-sim-member ${m.active ? 'is-ok' : 'is-ko'}" data-acd-agent="${escapeHTML(m.key)}" title="Ouvrir le guide de ${escapeHTML(nm)}">
                <img src="assets/Agents/${escapeHTML(m.key)}.webp" alt="${escapeHTML(nm)}" loading="lazy">
                <span class="acd-sim-member-info">
                    <span class="acd-sim-member-name">${escapeHTML(nm)}</span>
                    <span class="acd-sim-member-role">${escapeHTML(m.role)}</span>
                    <span class="acd-sim-member-cond" style="display:block;">${escapeHTML(m.cond)}</span>
                </span>
            </button>`;
        }).join('');

        return `
        <div class="acd-interactive-box" data-acd-sim-root>
            <div class="acd-ibox-head">
                <div>
                    <h4 class="acd-ibox-title">${escapeHTML(block.title)}</h4>
                    <p class="acd-ibox-sub">${escapeHTML(block.subtitle || '')}</p>
                </div>
            </div>
            <div class="acd-sim-tabs">${tabs}</div>
            <div class="acd-sim-stage">
                <div class="acd-sim-status-bar">
                    <span class="acd-sim-badge ${st.valid ? 'is-ok' : 'is-ko'}">
                        <span>${st.valid ? '✓ SYNERGIE ACTIVE' : '✗ SYNERGIE INCOMPLÈTE'}</span>
                        <span>• ${escapeHTML(st.score)}</span>
                    </span>
                </div>
                <div class="acd-sim-members">${members}</div>
                <p class="acd-prose" style="margin-top:12px;font-size:12.5px;">${escapeHTML(st.summary)}</p>
            </div>
        </div>`;
    }

    function renderElementLab(block, guide) {
        const elems = block.elements || [];
        const safeIdx = Math.max(0, Math.min(elemTabIndex, elems.length - 1));
        const el = elems[safeIdx];
        if (!el) return '';

        const tabs = elems.map((e, i) => `
            <button type="button"
                class="acd-elem-tab ${i === safeIdx ? 'is-active' : ''}"
                data-acd-elem="${i}"
                style="--el-col:${escapeHTML(e.color)};">
                <img src="assets/Icone/${escapeHTML(e.icon)}" alt="">
                <span>${escapeHTML(e.name)}</span>
            </button>
        `).join('');

        return `
        <div class="acd-interactive-box" data-acd-elem-root>
            <div class="acd-elem-tabs">${tabs}</div>
            <div class="acd-elem-panel" style="--el-col:${escapeHTML(el.color)};">
                <div class="acd-elem-panel-head">
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                        <img src="assets/Icone/${escapeHTML(el.icon)}" alt="" style="width:28px;height:28px;object-fit:contain;filter:drop-shadow(0 0 8px ${escapeHTML(el.color)});">
                        <div>
                            <div style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:15px;text-transform:uppercase;color:${escapeHTML(el.color)};">
                                ${escapeHTML(el.name)} — ${escapeHTML(el.effectFr)}
                            </div>
                            <div style="font-family:ui-monospace,monospace;font-size:10px;font-weight:800;color:#9ca3af;text-transform:uppercase;letter-spacing:0.1em;">
                                En jeu : ${escapeHTML(el.effectEn)}
                            </div>
                        </div>
                    </div>
                    ${el.timestamp ? `
                        <button type="button" class="acd-ts-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="${Number(el.timestamp)}">
                            ${ICONS.play}<span>Voir en jeu (${formatTimestamp(el.timestamp)})</span>
                        </button>` : ''}
                </div>
                <p class="acd-prose" style="font-size:13px;color:#f4f4f5;">${escapeHTML(el.summary)}</p>
                <ul class="acd-elem-bullets">
                    ${(el.mechanics || []).map(m => `<li>${escapeHTML(m)}</li>`).join('')}
                </ul>
            </div>
        </div>`;
    }

    function renderShiyuNodes(block, guide) {
        const nodes = block.nodes || [];
        const safeIdx = Math.max(0, Math.min(shiyuNodeIndex, nodes.length - 1));
        const nd = nodes[safeIdx];
        if (!nd) return '';

        const tabs = nodes.map((n, i) => `
            <button type="button"
                class="acd-shiyu-tab ${i === safeIdx ? 'is-active' : ''}"
                data-acd-shiyu="${i}"
                style="--nd-col:${escapeHTML(n.accent)};">
                ${escapeHTML(n.name)}
            </button>
        `).join('');

        return `
        <div class="acd-interactive-box" data-acd-shiyu-root>
            <div class="acd-shiyu-tabs">${tabs}</div>
            <div class="acd-elem-panel" style="--el-col:${escapeHTML(nd.accent)};">
                <div class="acd-elem-panel-head">
                    <div>
                        <span class="acd-team-tag" style="--tm-accent:${escapeHTML(nd.accent)};">${escapeHTML(nd.tag)}</span>
                        <h4 style="margin:6px 0 0 0;font-family:'Montserrat',sans-serif;font-weight:900;font-size:16px;text-transform:uppercase;color:#ffffff;">${escapeHTML(nd.name)}</h4>
                    </div>
                    ${nd.timestamp ? `
                        <button type="button" class="acd-ts-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="${Number(nd.timestamp)}">
                            ${ICONS.play}<span>Extrait vidéo (${formatTimestamp(nd.timestamp)})</span>
                        </button>` : ''}
                </div>
                <div class="acd-shiyu-specs">
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">Réinitialisation</span><span class="acd-shiyu-spec-val">${escapeHTML(nd.reset)}</span></div>
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">Étages & Niveaux</span><span class="acd-shiyu-spec-val">${escapeHTML(nd.floors)}</span></div>
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">Équipes requises</span><span class="acd-shiyu-spec-val">${escapeHTML(nd.teams)}</span></div>
                    <div class="acd-shiyu-spec-cell"><span class="acd-shiyu-spec-lbl">Objectif Rang S</span><span class="acd-shiyu-spec-val">${escapeHTML(nd.goal)}</span></div>
                </div>
                <p class="acd-prose" style="font-size:12.5px;">${escapeHTML(nd.desc)}</p>
            </div>
        </div>`;
    }

    // --- RENDU : LECTEUR DE GUIDE ---
    function renderReader(guideId) {
        if (!guidesData) return;
        const allGuides = guidesData.guides || [];
        const guideIdx = allGuides.findIndex(g => g.id === guideId);
        if (guideIdx === -1) {
            renderBoard();
            return;
        }

        const guide = allGuides[guideIdx];
        const nextGuide = allGuides[guideIdx + 1] || null;
        const collab = guidesData.collab || FALLBACK_COLLAB;
        const isDone = readSet.has(guide.id);

        currentView = 'reader';
        currentGuideId = guide.id;
        simStepIndex = 0;
        elemTabIndex = 0;
        shiyuNodeIndex = 0;
        toggleProgressBar(true);

        const sub = modalEl.querySelector('#acd-topbar-sub');
        if (sub) sub.textContent = `EP. ${guide.episode} • ${guide.categoryLabel.toUpperCase()}`;

        // Onglet topbar : retour tableau + épisode courant
        const tabsBar = modalEl.querySelector('#acd-tabs-bar');
        tabsBar.innerHTML = `
            <button type="button" class="acd-tab-btn" data-acd-to-board>Tableau des cours</button>
            <span class="acd-tab-btn is-active" style="cursor:default;">EP. ${escapeHTML(guide.episode)}</span>
        `;

        const chapters = guide.chapters || [];
        const tocDesktopHTML = chapters.map((ch, i) => `
            <button type="button" class="acd-toc-btn ${i === 0 ? 'is-active' : ''}" data-acd-jump="${escapeHTML(ch.id)}">
                <span class="acd-toc-num">${escapeHTML(ch.num)}</span>
                <span>${escapeHTML(ch.title)}</span>
            </button>
        `).join('');

        const tocMobileHTML = chapters.map(ch => `
            <button type="button" class="acd-toc-pill-m" data-acd-jump="${escapeHTML(ch.id)}">
                <span style="color:${escapeHTML(guide.accent)};font-style:italic;">${escapeHTML(ch.num)}</span>
                <span>${escapeHTML(ch.title)}</span>
            </button>
        `).join('');

        const chaptersHTML = chapters.map(ch => `
            <section class="acd-chapter" id="${escapeHTML(ch.id)}" data-acd-chapter>
                <div class="acd-chapter-head">
                    <div class="acd-chapter-title-wrap">
                        <span class="acd-chapter-num">${escapeHTML(ch.num)}</span>
                        <h3 class="acd-chapter-title">${escapeHTML(ch.title)}</h3>
                    </div>
                    ${ch.timestamp != null ? `
                        <button type="button" class="acd-ts-btn" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="${Number(ch.timestamp)}" title="Lancer la vidéo de Hiiuk à ${escapeHTML(ch.timestampLabel)}">
                            ${ICONS.play}<span>${escapeHTML(ch.timestampLabel || formatTimestamp(ch.timestamp))}</span>
                        </button>` : ''}
                </div>
                <div class="acd-chapter-body">
                    ${(ch.blocks || []).map(b => renderBlock(b, guide)).join('')}
                </div>
            </section>
        `).join('');

        const ytUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(guide.videoId)}`;
        const stage = modalEl.querySelector('#acd-stage');
        stage.innerHTML = `
            <div class="acd-reader-layout" style="--reader-accent:${escapeHTML(guide.accent || '#d7f70c')};">
                <aside class="acd-toc-aside">
                    <div class="acd-toc-card">
                        <div class="acd-toc-header">
                            <span class="acd-hero-dot" style="background:${escapeHTML(guide.accent)};box-shadow:0 0 8px ${escapeHTML(guide.accent)};"></span>
                            <span>Sommaire du cours</span>
                        </div>
                        <div class="acd-toc-list">${tocDesktopHTML}</div>
                    </div>
                    <div class="acd-toc-card">
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                            <div class="acd-author-avatar" style="width:38px;height:38px;">
                                <img src="${escapeHTML(collab.logo)}" alt="${escapeHTML(collab.creator)}">
                            </div>
                            <div>
                                <div style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:12px;color:#fff;">Cours par ${escapeHTML(collab.creator)}</div>
                                <div style="font-size:10px;color:#9ca3af;">Publié le ${escapeHTML(guide.date)}</div>
                            </div>
                        </div>
                        <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="acd-social-btn is-yt" style="width:100%;justify-content:center;">
                            ${ICONS.youtube}<span>Ouvrir sur YouTube</span>
                        </a>
                    </div>
                </aside>

                <article style="min-width:0;">
                    <div class="acd-toc-mobile">${tocMobileHTML}</div>

                    <div class="acd-article-hero">
                        <div class="acd-article-hero-grid">
                            <div>
                                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                    <span class="acd-cat-pill" style="--card-badge-bg:${escapeHTML(guide.badgeColor)};">
                                        <span class="acd-cat-dot">${escapeHTML(guide.episode)}</span>
                                        <span>${escapeHTML(guide.categoryLabel)}</span>
                                    </span>
                                    <span class="acd-meta-chip">Patch ${escapeHTML(guide.patch)}</span>
                                    <span class="acd-meta-chip">${escapeHTML(guide.difficulty)}</span>
                                </div>
                                <h2 class="acd-article-title">${escapeHTML(guide.title)}</h2>
                                <p class="acd-article-intro">${escapeHTML(guide.intro)}</p>
                                <div class="acd-hero-actions">
                                    <button type="button" class="acd-btn-primary" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="0">
                                        ${ICONS.play}<span>Regarder la vidéo (${escapeHTML(guide.videoDuration)})</span>
                                    </button>
                                    <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="acd-btn-secondary">
                                        ${ICONS.youtube}<span>YouTube</span>
                                    </a>
                                    <button type="button" class="acd-btn-secondary" data-acd-share="${escapeHTML(guide.id)}" title="Copier le lien direct de ce cours">
                                        ${ICONS.share}<span>Partager</span>
                                    </button>
                                </div>
                            </div>

                            <button type="button" class="acd-video-preview" data-acd-video="${escapeHTML(guide.videoId)}" data-acd-ts="0" aria-label="Lire la vidéo de Hiiuk">
                                <img src="${ytThumb(guide.videoId)}"
                                     onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${ytThumbFallback(guide.videoId)}';}"
                                     alt="${escapeHTML(guide.title)}">
                                <div class="acd-video-play-overlay">
                                    <span class="acd-play-circle">${ICONS.playBig}</span>
                                    <span class="acd-video-play-label">Vidéo originale • ${escapeHTML(collab.creator)}</span>
                                </div>
                            </button>
                        </div>
                    </div>

                    <div class="acd-chapters-stack">${chaptersHTML}</div>

                    <footer class="acd-reader-footer">
                        <button type="button" class="acd-done-btn ${isDone ? 'is-done' : ''}" data-acd-toggle-read="${escapeHTML(guide.id)}">
                            ${ICONS.check}
                            <span>${isDone ? 'Cours terminé ✓' : 'Marquer comme lu'}</span>
                        </button>
                        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                            <button type="button" class="acd-btn-secondary" data-acd-to-board>Tous les cours</button>
                            ${nextGuide ? `
                                <button type="button" class="acd-btn-primary" data-acd-open="${escapeHTML(nextGuide.id)}">
                                    <span>Épisode suivant : EP. ${escapeHTML(nextGuide.episode)}</span>
                                    ${ICONS.arrowRight}
                                </button>` : ''}
                        </div>
                    </footer>
                </article>
            </div>
        `;

        if (scrollEl) scrollEl.scrollTop = 0;
        updateReadProgress();
    }

    // --- BARRE DE PROGRESSION & SOMMAIRE ACTIF ---
    function toggleProgressBar(show) {
        const track = modalEl && modalEl.querySelector('#acd-progress-track');
        const bar = modalEl && modalEl.querySelector('#acd-progress-bar');
        if (track) track.classList.toggle('is-visible', !!show);
        if (bar && !show) bar.style.transform = 'scaleX(0)';
    }

    function updateReadProgress() {
        if (!scrollEl || currentView !== 'reader') return;
        const max = scrollEl.scrollHeight - scrollEl.clientHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, scrollEl.scrollTop / max)) : 0;
        const bar = modalEl.querySelector('#acd-progress-bar');
        if (bar) bar.style.transform = `scaleX(${ratio.toFixed(4)})`;

        const sections = modalEl.querySelectorAll('[data-acd-chapter]');
        if (!sections.length) return;
        const threshold = scrollEl.scrollTop + 140;
        let activeId = sections[0].id;
        sections.forEach(sec => {
            if (sec.offsetTop <= threshold) activeId = sec.id;
        });
        modalEl.querySelectorAll('.acd-toc-btn').forEach(btn => {
            btn.classList.toggle('is-active', btn.getAttribute('data-acd-jump') === activeId);
        });
    }

    // --- PARTAGE DE LIEN DIRECT ---
    function shareGuide(guideId) {
        const url = `${window.location.origin}/?academie=${encodeURIComponent(guideId)}`;
        const showToast = () => {
            const toast = document.getElementById('toastNotification');
            if (!toast) return;
            toast.classList.remove('-translate-y-32', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');
            clearTimeout(window.__toastTimer);
            window.__toastTimer = setTimeout(() => {
                toast.classList.remove('translate-y-0', 'opacity-100');
                toast.classList.add('-translate-y-32', 'opacity-0');
            }, 2800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(showToast).catch(() => {});
        } else {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); showToast(); } catch (e) {}
            document.body.removeChild(ta);
        }
    }

    // --- NAVIGATION INTERNE & OUVERTURE / FERMETURE ---
    function findCurrentGuide() {
        if (!guidesData || !currentGuideId) return null;
        return (guidesData.guides || []).find(g => g.id === currentGuideId) || null;
    }

    function openGuideInReader(guideId, pushHistory = true) {
        renderReader(guideId);
        if (pushHistory) {
            window.history.pushState(
                { academieModal: true, academieView: 'reader', guideId },
                '',
                `/?academie=${encodeURIComponent(guideId)}`
            );
        }
    }

    function returnToBoard(fromPopstate = false) {
        if (!fromPopstate && window.history.state?.academieView === 'reader') {
            window.history.back();
            return;
        }
        renderBoard();
    }

    async function openAcademieModal(initialGuideId = null) {
        ensureDOM();

        const wasVisible = modalEl.classList.contains('visible');
        document.body.classList.add('modal-open');

        if (!isAcademieOn()) {
            renderMaintenance();
            if (!wasVisible && !window.history.state?.academieModal) {
                window.history.pushState({ academieModal: true, academieView: 'maintenance' }, '', window.location.href);
            }
            requestAnimationFrame(() => modalEl.classList.add('visible'));
            return;
        }

        const data = await loadGuidesData();
        if (!data) {
            renderMaintenance();
            requestAnimationFrame(() => modalEl.classList.add('visible'));
            return;
        }

        const validInitial = initialGuideId && (data.guides || []).some(g => g.id === initialGuideId);

        if (validInitial) {
            if (!wasVisible) {
                window.history.replaceState({ academieModal: true, academieView: 'reader', guideId: initialGuideId }, '', `/?academie=${encodeURIComponent(initialGuideId)}`);
            }
            renderReader(initialGuideId);
        } else {
            if (!wasVisible && !window.history.state?.academieModal) {
                window.history.pushState({ academieModal: true, academieView: 'board' }, '', '/?academie');
            }
            renderBoard();
        }

        requestAnimationFrame(() => modalEl.classList.add('visible'));
    }

    function closeAcademieModal(fromPopstate = false) {
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        modalEl.classList.remove('visible');

        const aModal = document.getElementById('agentDetailModal');
        const fModal = document.getElementById('factionModal');
        if ((!aModal || aModal.classList.contains('hidden')) && (!fModal || fModal.classList.contains('hidden'))) {
            document.body.classList.remove('modal-open');
        }

        if (fromPopstate !== true) {
            if (window.history.state?.academieModal) {
                const steps = window.history.state.academieView === 'reader' && window.location.search.includes('academie=') ? 1 : 1;
                window.__ignoreNextPopstate = true;
                window.history.replaceState({}, '', '/');
                if (steps && !window.location.search) { /* déjà nettoyé */ }
            } else if (window.location.search.includes('academie')) {
                window.history.replaceState({}, '', '/');
            }
        }
    }

    // --- ÉVÉNEMENTS DÉLÉGUÉS ---
    function bindEvents() {
        modalEl.addEventListener('click', (e) => {
            // 1. Bouton Retour (orange)
            if (e.target.closest('[data-acd-back]')) {
                if (currentView === 'reader') {
                    returnToBoard(false);
                } else {
                    closeAcademieModal(false);
                }
                return;
            }

            // 2. Retour au tableau depuis les onglets ou le pied d'article
            if (e.target.closest('[data-acd-to-board]')) {
                returnToBoard(false);
                return;
            }

            // 3. Filtre catégorie sur le tableau
            const catBtn = e.target.closest('[data-acd-cat]');
            if (catBtn) {
                currentCategory = catBtn.getAttribute('data-acd-cat') || 'all';
                renderBoard();
                return;
            }

            // 4. Ouvrir un cours
            const openBtn = e.target.closest('[data-acd-open]');
            if (openBtn) {
                const gid = openBtn.getAttribute('data-acd-open');
                if (gid) openGuideInReader(gid, true);
                return;
            }

            // 5. Saut vers un chapitre du sommaire
            const jumpBtn = e.target.closest('[data-acd-jump]');
            if (jumpBtn) {
                const targetId = jumpBtn.getAttribute('data-acd-jump');
                const sec = targetId && modalEl.querySelector(`#${CSS.escape(targetId)}`);
                if (sec && scrollEl) {
                    scrollEl.scrollTo({ top: Math.max(0, sec.offsetTop - 16), behavior: 'smooth' });
                }
                return;
            }

            // 6. Lancer la vidéo (lecteur intégré ProxyQG au timestamp exact)
            const vidBtn = e.target.closest('[data-acd-video]');
            if (vidBtn) {
                const vidId = vidBtn.getAttribute('data-acd-video');
                const ts = parseInt(vidBtn.getAttribute('data-acd-ts') || '0', 10) || 0;
                if (vidId) {
                    if (typeof window.openVideoModal === 'function') {
                        window.openVideoModal(vidId, ts, e);
                    } else {
                        window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(vidId)}&t=${ts}s`, '_blank', 'noopener,noreferrer');
                    }
                }
                return;
            }

            // 7. Partager le lien du cours
            const shareBtn = e.target.closest('[data-acd-share]');
            if (shareBtn) {
                shareGuide(shareBtn.getAttribute('data-acd-share'));
                return;
            }

            // 8. Marquer comme lu / non lu
            const readBtn = e.target.closest('[data-acd-toggle-read]');
            if (readBtn) {
                const gid = readBtn.getAttribute('data-acd-toggle-read');
                if (!gid) return;
                if (readSet.has(gid)) readSet.delete(gid);
                else readSet.add(gid);
                saveReadSet();
                const isDone = readSet.has(gid);
                readBtn.classList.toggle('is-done', isDone);
                const lbl = readBtn.querySelector('span');
                if (lbl) lbl.textContent = isDone ? 'Cours terminé ✓' : 'Marquer comme lu';
                return;
            }

            // 9. Ouvrir un agent directement sur ProxyQG
            const agentBtn = e.target.closest('[data-acd-agent]');
            if (agentBtn) {
                const agentKey = agentBtn.getAttribute('data-acd-agent');
                if (agentKey && typeof window.openAgentDetail === 'function') {
                    closeAcademieModal(false);
                    window.openAgentDetail(agentKey);
                }
                return;
            }

            // 10. Simulateur de synergie 3/3 (Ep. 01)
            const simBtn = e.target.closest('[data-acd-sim]');
            if (simBtn) {
                simStepIndex = parseInt(simBtn.getAttribute('data-acd-sim'), 10) || 0;
                const guide = findCurrentGuide();
                const root = simBtn.closest('[data-acd-sim-root]');
                if (guide && root) {
                    const block = findBlockByType(guide, 'synergySim');
                    if (block) root.outerHTML = renderSynergySim(block);
                }
                return;
            }

            // 11. Encyclopédie des 7 éléments (Ep. 02)
            const elemBtn = e.target.closest('[data-acd-elem]');
            if (elemBtn) {
                elemTabIndex = parseInt(elemBtn.getAttribute('data-acd-elem'), 10) || 0;
                const guide = findCurrentGuide();
                const root = elemBtn.closest('[data-acd-elem-root]');
                if (guide && root) {
                    const block = findBlockByType(guide, 'elementLab');
                    if (block) root.outerHTML = renderElementLab(block, guide);
                }
                return;
            }

            // 12. Comparateur des 3 Nœuds Shiyu (Ep. 03)
            const shiyuBtn = e.target.closest('[data-acd-shiyu]');
            if (shiyuBtn) {
                shiyuNodeIndex = parseInt(shiyuBtn.getAttribute('data-acd-shiyu'), 10) || 0;
                const guide = findCurrentGuide();
                const root = shiyuBtn.closest('[data-acd-shiyu-root]');
                if (guide && root) {
                    const block = findBlockByType(guide, 'shiyuNodes');
                    if (block) root.outerHTML = renderShiyuNodes(block, guide);
                }
            }
        });

        // Suivi de lecture GPU-friendly
        scrollEl.addEventListener('scroll', () => {
            if (scrollTicking || currentView !== 'reader') return;
            scrollTicking = true;
            requestAnimationFrame(() => {
                updateReadProgress();
                scrollTicking = false;
            });
        }, { passive: true });

        // Touche Échap (laisse la priorité à la modale vidéo si elle est ouverte)
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || !modalEl || !modalEl.classList.contains('visible')) return;
            const videoModal = document.getElementById('videoModal');
            if (videoModal && !videoModal.classList.contains('hidden')) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            if (currentView === 'reader') {
                returnToBoard(false);
            } else {
                closeAcademieModal(false);
            }
        });

        // Bouton Retour navigateur / mobile
        window.addEventListener('popstate', (e) => {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            const st = e.state || {};
            if (st.academieModal) {
                if (st.academieView === 'reader' && st.guideId) {
                    renderReader(st.guideId);
                } else if (st.academieView === 'board') {
                    renderBoard();
                } else {
                    renderMaintenance();
                }
            } else {
                closeAcademieModal(true);
            }
        });
    }

    function findBlockByType(guide, type) {
        for (const ch of (guide.chapters || [])) {
            for (const b of (ch.blocks || [])) {
                if (b.type === type) return b;
            }
        }
        return null;
    }

    window.__realOpenAcademieModal = openAcademieModal;
    window.closeAcademieModal = closeAcademieModal;
})();
