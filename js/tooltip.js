// js/tooltip.js
(function() {
    let tooltipEl = null;
    let overlayEl = null;
    let agentModalEl = null;
    let currentEngineKey = null;
    let currentTier = 0;
    const REC_CROWN_SVG = '<svg class="rec-badge-crown" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2L1.5 6.5l5.5 4L12 4l5 6.5 5.5-4L21 16H3z"/></svg>';
    let W_ENGINES_DB = null;
    let AGENTS_DB = null;
    let enginesLoadPromise = null;
    let agentsLoadPromise = null;
    let engineOpenToken = 0;
    let historyBackTimer = null;

    window.__cancelTooltipHistoryBack = () => {
        if (historyBackTimer !== null) {
            clearTimeout(historyBackTimer);
            historyBackTimer = null;
        }
    };
    
    // Dictionnaire local pour traduire Rôle et Attribut
    const ttDict = {
        'Physical': { fr: 'Physique', en: 'Physical' },
        'Fire': { fr: 'Feu', en: 'Fire' },
        'Genesis Flare': { fr: 'Flambeau de la genèse', en: 'Genesis Flare' },
        'Ice': { fr: 'Glace', en: 'Ice' },
        'Frost': { fr: 'Givre', en: 'Frost' },
        'Electric': { fr: 'Électrique', en: 'Electric' },
        'Ether': { fr: 'Éther', en: 'Ether' },
        'Wind': { fr: 'Vent', en: 'Wind' },
        'Lumiflux': { fr: 'Lumen', en: 'Lumiflux' },
        'Honed Edge': { fr: 'Lame affûtée', en: 'Honed Edge' },
        'Auric Ink': { fr: 'Sépia', en: 'Auric Ink' },
        'Attack': { fr: 'Attaque', en: 'Attack' },
        'Stun': { fr: 'Stun', en: 'Stun' },
        'Anomaly': { fr: 'Anomalie', en: 'Anomaly' },
        'Support': { fr: 'Soutien', en: 'Support' },
        'Defense': { fr: 'Défense', en: 'Defense' },
        'Armorer': { fr: 'Forge', en: 'Armorer' },
        'Rupture': { fr: 'Rupture', en: 'Rupture' }
    };

    function ttTranslate(term, lang) {
        if (!term) return '';
        if (ttDict[term]) return ttDict[term][lang] || term;
        return term;
    }

    function getSafeLang() {
        const langSwitcher = document.getElementById('langSwitcher');
        const attr = langSwitcher && langSwitcher.getAttribute('data-active');
        if (attr) return attr;
        try { return localStorage.getItem('zzz_lang') || 'fr'; } catch (e) { return 'fr'; }
    }

    async function loadEnginesDB() {
        if (W_ENGINES_DB) return W_ENGINES_DB;
        if (enginesLoadPromise) return enginesLoadPromise;
        const loader = typeof window.__zzzDbFetch === 'function'
            ? () => window.__zzzDbFetch('js/data/engines.json', 'zzz_engines_db')
            : () => fetch('js/data/engines.json').then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); });
        enginesLoadPromise = loader()
            .then(data => {
                if (data && typeof data === 'object' && Object.keys(data).length > 0) W_ENGINES_DB = data;
                return W_ENGINES_DB;
            })
            .catch(error => {
                console.error("Erreur chargement des moteurs :", error);
                return null;
            })
            .finally(() => { enginesLoadPromise = null; });
        return enginesLoadPromise;
    }

    async function getAgentsDB() {
        if (AGENTS_DB) return AGENTS_DB;
        if (agentsLoadPromise) return agentsLoadPromise;
        const loader = typeof window.__zzzDbFetch === 'function'
            ? () => window.__zzzDbFetch('js/data/agent_database.json', 'zzz_agent_db')
            : () => fetch('js/data/agent_database.json').then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); });
        agentsLoadPromise = loader()
            .then(data => {
                if (data && typeof data === 'object' && Object.keys(data).length > 0) AGENTS_DB = data;
                return AGENTS_DB;
            })
            .catch(() => null)
            .finally(() => { agentsLoadPromise = null; });
        return agentsLoadPromise;
    }

    let pendingCardsHTML = '';

    // Création à la demande uniquement au 1er clic sur un moteur (Zéro FOUC au démarrage)
    function createDOM() {
        if (tooltipEl) return;

        overlayEl = document.createElement('div');
        overlayEl.id = 'proxy-tooltip-overlay';
        document.body.appendChild(overlayEl);

        tooltipEl = document.createElement('div');
        tooltipEl.id = 'proxy-tooltip';
        tooltipEl.setAttribute('role', 'dialog');
        tooltipEl.setAttribute('aria-modal', 'true');
        tooltipEl.setAttribute('aria-labelledby', 'tt-name');
        tooltipEl.innerHTML = `
            <div class="tt-header">
                <span id="tt-name"></span>
                <button type="button" class="tt-close-btn" aria-label="Fermer l'infobulle">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
            <div class="tt-body" id="tt-body-scroll">
                <div class="tt-img-wrap"><img id="tt-img" decoding="async" alt=""></div>
                <div class="tt-tags" id="tt-tags"></div>
                <div class="tt-stats-grid">
                    <div class="tt-stat-card"><div class="lbl" id="tt-stat-base-lbl">ATQ de base</div><div class="val" id="tt-stat-base"></div></div>
                    <div class="tt-stat-card"><div class="lbl" id="tt-stat-adv-lbl"></div><div class="val" id="tt-stat-adv"></div></div>
                </div>
                <div class="tt-oc-container">
                    <div class="tt-oc-tabs" id="tt-oc-tabs">
                        ${[1,2,3,4,5].map(i => `<button class="tt-oc-btn" data-tier="${i-1}">${i}</button>`).join('')}
                    </div>
                    <div class="tt-desc-box">
                        <div class="tt-desc-title" id="tt-passive-title"></div>
                        <div class="tt-desc-text" id="tt-passive-text"></div>
                    </div>
                </div>
                <div id="tt-recommended-mount"></div>
            </div>
        `;
        document.body.appendChild(tooltipEl);

        const bodyScrollEl = document.getElementById('tt-body-scroll');

        tooltipEl.addEventListener('click', e => {
            const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
            if (!targetEl) return;
            const ocBtn = targetEl.closest('.tt-oc-btn');
            if (ocBtn) {
                const nextTier = parseInt(ocBtn.dataset.tier, 10);
                if (!Number.isNaN(nextTier)) {
                    populateTooltip(currentEngineKey, nextTier, nextTier !== currentTier);
                }
                return;
            }
            if (targetEl.closest('.tt-close-btn')) {
                hideTooltip();
                return;
            }
            const recTrigger = targetEl.closest('[data-rec-toggle]');
            if (recTrigger) {
                const accordion = tooltipEl.querySelector('.rec-accordion');
                if (accordion) {
                    const willOpen = !accordion.classList.contains('open');
                    if (willOpen) {
                        const gridEl = accordion.querySelector('.rec-grid');
                        if (gridEl && !gridEl.hasChildNodes() && pendingCardsHTML) {
                            gridEl.innerHTML = pendingCardsHTML;
                            void accordion.offsetHeight;
                        }
                        requestAnimationFrame(() => {
                            accordion.classList.add('open');
                            recTrigger.setAttribute('aria-expanded', 'true');
                            if (bodyScrollEl) {
                                setTimeout(() => {
                                    if (!accordion.classList.contains('open')) return;
                                    const targetTop = Math.max(0, accordion.offsetTop - 12);
                                    bodyScrollEl.scrollTo({ top: targetTop, behavior: 'smooth' });
                                }, 140);
                            }
                        });
                    } else {
                        accordion.classList.remove('open');
                        recTrigger.setAttribute('aria-expanded', 'false');
                    }
                }
                return;
            }
            const agentBtn = targetEl.closest('[data-tt-agent]');
            if (agentBtn) {
                const targetAgent = agentBtn.getAttribute('data-tt-agent');
                if (!targetAgent) return;

                const gachaModal = document.getElementById('zzz-gacha-modal');
                if (gachaModal && gachaModal.classList.contains('visible')) {
                    hideTooltip(false, true);
                    if (window.ZZZGachaBridge?.openItemModal) {
                        window.ZZZGachaBridge.openItemModal('agent', targetAgent);
                    } else if (typeof window.closeGachaModal === 'function' && typeof window.openAgentDetail === 'function') {
                        window.closeGachaModal();
                        window.openAgentDetail(targetAgent);
                    }
                    return;
                }

                if (typeof window.openAgentDetail === 'function') {
                    const modal = document.getElementById('agentDetailModal');
                    const isGuideOpen = modal && !modal.classList.contains('hidden');
                    const pathMatch = window.location.pathname.match(/^\/agents\/([^/]+)/i);
                    const currentParam = new URLSearchParams(window.location.search).get('agent')
                        || (pathMatch ? decodeURIComponent(pathMatch[1]) : null);

                    if (isGuideOpen && currentParam && currentParam.toLowerCase() === targetAgent.toLowerCase()) {
                        hideTooltip();
                        return;
                    }

                    const prevState = window.history.state || {};
                    const hadHistory = !!prevState.tooltipOpen;
                    const nextDepth = isGuideOpen ? (prevState.prevTeammateDepth || 0) + 1 : 0;
                    const nextAgentModal = isGuideOpen ? (prevState.prevAgentModal ?? true) : true;
                    hideTooltip(true, true);
                    window.openAgentDetail(targetAgent, false, isGuideOpen);
                    if (hadHistory) {
                        window.history.replaceState(
                            { agentModal: nextAgentModal, teammateDepth: nextDepth },
                            '',
                            `/agents/${encodeURIComponent(targetAgent)}/`
                        );
                    } else {
                        window.history.pushState(
                            { agentModal: nextAgentModal, teammateDepth: nextDepth },
                            '',
                            `/agents/${encodeURIComponent(targetAgent)}/`
                        );
                    }
                }
            }
        });

        overlayEl.addEventListener('click', () => hideTooltip());

        // --- GESTION DU SWIPE-TO-CLOSE SANS CONFLIT DE SCROLL (MOBILE) ---
        let startY = 0;
        let currentY = 0;
        let gestureState = 'idle'; // 'idle' | 'pending' | 'dragging' | 'scrolling'
        let startedInBody = false;

        tooltipEl.addEventListener('touchstart', e => {
            if (window.innerWidth > 768) return;
            startedInBody = !!(bodyScrollEl && bodyScrollEl.contains(e.target));
            if (startedInBody && bodyScrollEl.scrollTop > 0) {
                gestureState = 'scrolling';
                return;
            }
            startY = e.touches[0].clientY;
            currentY = 0;
            gestureState = 'pending';
        }, { passive: true });

        tooltipEl.addEventListener('touchmove', e => {
            if (gestureState === 'idle' || gestureState === 'scrolling') return;

            const deltaY = e.touches[0].clientY - startY;

            if (gestureState === 'pending') {
                if (deltaY < -5) {
                    // L'utilisateur fait défiler le contenu vers le bas : laisse le scroll natif 120Hz agir
                    gestureState = 'scrolling';
                    return;
                }
                if (deltaY > 5) {
                    // L'utilisateur tire le tiroir vers le bas : active le drag
                    gestureState = 'dragging';
                    tooltipEl.style.transition = 'none';
                    tooltipEl.classList.add('is-dragging');
                } else {
                    return;
                }
            }

            if (gestureState === 'dragging') {
                currentY = Math.max(0, deltaY);
                if (e.cancelable) e.preventDefault();
                tooltipEl.classList.toggle('is-close-ready', currentY > 90);
                tooltipEl.style.transform = `translate3d(0, ${currentY}px, 0)`;
            }
        }, { passive: false });

        const endTouchDrag = () => {
            if (gestureState !== 'dragging') {
                gestureState = 'idle';
                return;
            }
            gestureState = 'idle';
            tooltipEl.classList.remove('is-dragging', 'is-close-ready');

            tooltipEl.style.transition = '';
            void tooltipEl.offsetWidth;

            if (currentY > 90) {
                hideTooltip();
            } else {
                tooltipEl.style.transform = '';
            }
            currentY = 0;
        };

        tooltipEl.addEventListener('touchend', endTouchDrag, { passive: true });
        tooltipEl.addEventListener('touchcancel', endTouchDrag, { passive: true });

        void tooltipEl.offsetWidth;
    }
    
    function init() {
        agentModalEl = document.getElementById('agentDetailModal');
        bindEvents();
    }

    function parseText(text) {
        if (!text) return "";
        return text
            .replace(/\[(.*?)\]/g, '<span class="tt-hl">$1</span>')
            .replace(/\{(.*?)\}/g, '<strong>$1</strong>');
    }

    function hideTooltip(fromPopstate = false, instant = false) {
        engineOpenToken++;
        window.__cancelTooltipHistoryBack();
        if (!tooltipEl || !tooltipEl.classList.contains('visible')) return;

        if (instant) {
            tooltipEl.style.transition = 'none';
            if (overlayEl) overlayEl.style.transition = 'none';
        } else {
            tooltipEl.style.transition = '';
        }

        tooltipEl.classList.remove('visible', 'is-dragging', 'is-close-ready');
        tooltipEl.style.transform = '';
        if (overlayEl) {
            overlayEl.classList.remove('visible');
            overlayEl.style.opacity = '';
        }
        currentEngineKey = null;

        if (instant) {
            void tooltipEl.offsetWidth;
            tooltipEl.style.transition = '';
            if (overlayEl) overlayEl.style.transition = '';
        }

        if (fromPopstate !== true && window.history.state?.tooltipOpen) {
            const delay = instant ? 0 : 260;
            historyBackTimer = setTimeout(() => {
                historyBackTimer = null;
                if (!tooltipEl.classList.contains('visible') && window.history.state?.tooltipOpen) {
                    window.__ignoreNextPopstate = true;
                    window.history.back();
                }
            }, delay);
        }
    }
    window.hideTooltip = hideTooltip;

    function renderRecommendedAgents(engineKey, lang) {
        const mount = document.getElementById('tt-recommended-mount');
        if (!mount) return;
        mount.innerHTML = '';
        pendingCardsHTML = '';

        const db = AGENTS_DB;
        if (!db || currentEngineKey !== engineKey) return;

        const bisList = [];
        const altList = [];

        Object.keys(db).forEach(agentName => {
            const engines = db[agentName]?.engines;
            if (!Array.isArray(engines)) return;
            const idx = engines.findIndex(e => e.name === engineKey);
            if (idx === 0) bisList.push({ name: agentName, badge: '#1', isPrimary: true });
            else if (idx > 0) altList.push({ name: agentName, badge: 'ALT', isPrimary: false });
        });

        const matchingAgents = [...bisList, ...altList];
        if (matchingAgents.length === 0) return;

        const recTitle = lang === 'en' ? 'Recommended on' : 'Recommandé sur';
        const previewAgents = matchingAgents.slice(0, 4);
        const extraCount = matchingAgents.length - previewAgents.length;

        const previewHTML = previewAgents.map(item => `
            <img src="assets/Agents/${encodeURIComponent(item.name)}.webp" width="22" height="22" loading="lazy" decoding="async" alt="${item.name}" class="rec-preview-avatar">
        `).join('') + (extraCount > 0 ? `<span class="rec-preview-more">+${extraCount}</span>` : '');

        // Stocke le HTML des cartes en mémoire pour ne l'injecter que si l'utilisateur ouvre l'accordéon
        pendingCardsHTML = matchingAgents.map(item => {
            const displayName = item.name === 'Jane'
                ? 'Jane Doe'
                : (item.name === 'Sunbringer' && lang !== 'en' ? "Dame de l'Aurore" : item.name);
            const safeAttr = item.name.replace(/"/g, '&quot;');
            const badgeClass = item.isPrimary ? 'rec-badge-bis' : 'rec-badge-secondary';
            const cardCls = item.isPrimary ? 'is-primary is-bis' : '';
            const badgeContent = item.isPrimary ? `${REC_CROWN_SVG}<span>${item.badge}</span>` : item.badge;
            const titleSuffix = item.isPrimary ? 'BiS #1' : item.badge;
            return `
            <button type="button" data-tt-agent="${safeAttr}" title="${displayName} (${titleSuffix})" class="rec-agent-card ${cardCls}">
                <div class="rec-agent-img-wrap">
                    <span class="rec-agent-badge ${badgeClass}">${badgeContent}</span>
                    <img src="assets/Agents/${encodeURIComponent(item.name)}.webp" width="96" height="96" loading="lazy" decoding="async" alt="${displayName}" class="rec-agent-img">
                </div>
                <span class="rec-agent-name">${displayName}</span>
            </button>`;
        }).join('');

        mount.innerHTML = `
        <div class="rec-accordion">
            <button type="button" data-rec-toggle="true" aria-expanded="false" class="rec-trigger">
                <div class="rec-trigger-inner">
                    <div class="rec-trigger-top">
                        <div class="rec-trigger-left">
                            <span class="rec-trigger-dot"></span>
                            <span class="rec-trigger-title">${recTitle}</span>
                            <span class="rec-trigger-count">${matchingAgents.length}</span>
                        </div>
                        <div class="rec-preview-stack">
                            ${previewHTML}
                        </div>
                    </div>
                    <div class="rec-trigger-tab">
                        <svg class="rec-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7"/>
                        </svg>
                    </div>
                </div>
            </button>
            <div class="rec-panel">
                <div class="rec-panel-inner">
                    <div class="rec-grid"></div>
                </div>
            </div>
        </div>`;
    }

    function populateTooltip(engineKey, tier = 0, animateChange = false) {
        if (!W_ENGINES_DB) return false;
        const data = W_ENGINES_DB[engineKey];
        if (!data) return false; 

        createDOM();

        const lang = getSafeLang();
        const rankLabel = lang === 'en' ? 'Rank' : 'Rang';
        const isArmorer = (data.specialty || '').toLowerCase() === 'armorer';
        const baseAtkLabel = isArmorer
            ? (lang === 'en' ? 'Base DEF' : 'DÉF de base')
            : (lang === 'en' ? 'Base ATK' : 'ATQ de base');
        
        if (currentEngineKey !== engineKey) {
            document.getElementById('tt-name').textContent = data.name[lang] || data.name.en;
            const ttImg = document.getElementById('tt-img');
            const nextSrc = `assets/W-Engine/${data.img.replace('.png', '.webp')}`;
            ttImg.style.opacity = '0';
            ttImg.onload = () => { ttImg.style.opacity = '1'; };
            ttImg.onerror = () => { ttImg.style.opacity = '1'; };
            ttImg.src = nextSrc;
            if (ttImg.complete && ttImg.naturalWidth > 0) ttImg.style.opacity = '1';
            
            const tagsHtml = `<span class="tt-tag rank-${data.rank}">${rankLabel} ${data.rank}</span>
                              <span class="tt-tag dyn-term" data-term="${data.specialty}">${ttTranslate(data.specialty, lang)}</span>
                              ${data.element ? `<span class="tt-tag dyn-term" data-term="${data.element}">${ttTranslate(data.element, lang)}</span>` : ''}`;
            document.getElementById('tt-tags').innerHTML = tagsHtml;
            
            document.getElementById('tt-stat-base-lbl').textContent = baseAtkLabel;
            document.getElementById('tt-stat-base').textContent = data.stats.base;
            
            const advLbl = data.stats.advancedLabel[lang] || data.stats.advancedLabel.en || data.stats.advancedLabel;
            document.getElementById('tt-stat-adv-lbl').textContent = advLbl;
            document.getElementById('tt-stat-adv').textContent = data.stats.advanced;
            document.getElementById('tt-passive-title').textContent = data.passiveName[lang] || data.passiveName.en;
            
            currentEngineKey = engineKey;
            const bodyScroll = document.getElementById('tt-body-scroll');
            if (bodyScroll) bodyScroll.scrollTop = 0;
            tooltipEl.scrollTop = 0;
            renderRecommendedAgents(engineKey, lang);
        }

        const maxTier = Math.max(0, (data.overclocks?.length || 1) - 1);
        const safeTier = Math.max(0, Math.min(tier, maxTier));
        currentTier = safeTier;

        let passiveRaw = "";
        if (data.overclocks && data.overclocks[safeTier]) {
            passiveRaw = data.overclocks[safeTier][lang] || data.overclocks[safeTier].en || "";
        }
        const passiveEl = document.getElementById('tt-passive-text');
        passiveEl.innerHTML = parseText(passiveRaw);

        if (animateChange) {
            const descBox = passiveEl.closest('.tt-desc-box');
            if (descBox) {
                descBox.classList.remove('is-tier-flash');
                void descBox.offsetWidth;
                descBox.classList.add('is-tier-flash');
            }
        }

        tooltipEl.querySelectorAll('.tt-oc-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.tier, 10) === safeTier);
        });
        
        return true; 
    }

    function stepEngineTooltipTier(delta) {
        if (!tooltipEl || !tooltipEl.classList.contains('visible') || !currentEngineKey || !W_ENGINES_DB) return false;
        const data = W_ENGINES_DB[currentEngineKey];
        const total = data?.overclocks?.length || 0;
        if (total < 2) return false;
        const nextTier = (currentTier + delta + total) % total;
        populateTooltip(currentEngineKey, nextTier, nextTier !== currentTier);
        return true;
    }
    window.stepEngineTooltipTier = stepEngineTooltipTier;

    async function showEngineTooltip(engineKey) {
        window.__cancelTooltipHistoryBack();
        if (typeof window.__cancelDiscHistoryBack === 'function') window.__cancelDiscHistoryBack();
        if (typeof window.hideDiscTooltip === 'function') window.hideDiscTooltip(true);
        const token = ++engineOpenToken;
        if (!W_ENGINES_DB) {
            await loadEnginesDB();
        }
        if (token !== engineOpenToken) return;
        const wasVisible = !!(tooltipEl && tooltipEl.classList.contains('visible'));
        const isValid = populateTooltip(engineKey, 0, false);
        if (isValid) {
            if (!wasVisible && !window.history.state?.tooltipOpen) {
                const st = window.history.state || {};
                const nextState = {
                    tooltipOpen: true,
                    prevAgentModal: st.discTooltipOpen ? !!st.prevAgentModal : !!st.agentModal,
                    prevTeammateDepth: st.discTooltipOpen ? (st.prevTeammateDepth || 0) : (st.teammateDepth || 0)
                };
                if (st.discTooltipOpen) {
                    window.history.replaceState(nextState, '', window.location.href);
                } else {
                    window.history.pushState(nextState, '', window.location.href);
                }
            }
            requestAnimationFrame(() => {
                if (token !== engineOpenToken) return;
                tooltipEl.classList.add('visible');
                overlayEl.classList.add('visible');
            });
            // Hydratation asynchrone de l'accordéon "Recommandé sur" sans bloquer l'ouverture du moteur
            if (!AGENTS_DB) {
                getAgentsDB().then(db => {
                    if (db && token === engineOpenToken && currentEngineKey === engineKey) {
                        renderRecommendedAgents(engineKey, getSafeLang());
                    }
                });
            }
        }
    }
    window.showEngineTooltip = showEngineTooltip;

    function bindEvents() {
        let spotlightTicking = false;
        document.addEventListener('pointermove', e => {
            if (e.pointerType === 'touch' || spotlightTicking) return;
            if (!agentModalEl) agentModalEl = document.getElementById('agentDetailModal');
            if (!agentModalEl || agentModalEl.classList.contains('hidden')) return;

            const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
            if (!targetEl) return;
            const card = targetEl.closest('[data-engine]'); 
            if (!card) return;
            if (!W_ENGINES_DB) loadEnginesDB();

            spotlightTicking = true;
            window.requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
                spotlightTicking = false;
            });
        }, { passive: true });

        document.addEventListener('click', e => {
            const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
            if (!targetEl) return;
            const trigger = targetEl.closest('[data-engine]');
            if (!trigger) return;

            e.preventDefault();
            e.stopPropagation();

            const engineName = trigger.getAttribute('data-engine') || trigger.dataset.engine;
            showEngineTooltip(engineName);
        });

        document.addEventListener('keydown', e => {
            if (!tooltipEl || !tooltipEl.classList.contains('visible')) return;
            if (e.key === 'Escape') {
                hideTooltip();
                e.stopImmediatePropagation();
                return;
            }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                const tag = document.activeElement?.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;
                e.preventDefault();
                e.stopImmediatePropagation();
                stepEngineTooltipTier(e.key === 'ArrowRight' ? 1 : -1);
            }
        }, true);

        }

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
