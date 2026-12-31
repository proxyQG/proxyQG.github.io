// js/disc-tooltip.js
(function () {
    let DISCS_DB = null;
    let AGENTS_DB = null;
    let discLoadPromise = null;
    let agentsLoadPromise = null;
    let overlayEl = null;
    let modalEl = null;
    let pendingDiscCardsHTML = '';
    let discOpenToken = 0;
    let historyBackTimer = null;

    window.__cancelDiscHistoryBack = () => {
        if (historyBackTimer !== null) {
            clearTimeout(historyBackTimer);
            historyBackTimer = null;
        }
    };

    function getLang() {
        const langSwitcher = document.getElementById('langSwitcher');
        const attr = langSwitcher && langSwitcher.getAttribute('data-active');
        if (attr) return attr;
        try {
            return localStorage.getItem('zzz_lang') || 'fr';
        } catch (e) {
            return 'fr';
        }
    }

    function t(obj) {
        if (!obj) return '';
        if (typeof obj === 'string') return obj;
        const lang = getLang();
        return obj[lang] || obj['fr'] || obj['en'] || '';
    }

    // Colorisation ZZZ des termes clés et des valeurs
    function formatText(text) {
        if (!text) return '';
        return text
            .replace(/\{([^}]+)\}/g, '<span style="color: #d7f70c; font-weight: 700;">$1</span>')
            .replace(/\[([^\]]+)\]/g, '<span style="color: #ffffff; font-weight: 800; background: rgba(255,255,255,0.08); padding: 1px 4px; border-radius: 4px;">$1</span>');
    }

    function createDOM() {
        if (document.getElementById('disc-tooltip-overlay')) return;

        overlayEl = document.createElement('div');
        overlayEl.id = 'disc-tooltip-overlay';

        modalEl = document.createElement('div');
        modalEl.id = 'disc-tooltip-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');

        document.body.appendChild(overlayEl);
        document.body.appendChild(modalEl);

        overlayEl.addEventListener('click', () => hideDiscTooltip());

        modalEl.addEventListener('click', (e) => {
            const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
            if (!targetEl) return;
            // 1. Ouverture / Fermeture fluide du menu déroulant trapézoïdal "Recommandé sur"
            const recTrigger = targetEl.closest('[data-rec-toggle]');
            if (recTrigger) {
                const accordion = modalEl.querySelector('.rec-accordion');
                if (accordion) {
                    const willOpen = !accordion.classList.contains('open');
                    if (willOpen) {
                        const gridEl = accordion.querySelector('.rec-grid');
                        if (gridEl && !gridEl.hasChildNodes() && pendingDiscCardsHTML) {
                            gridEl.innerHTML = pendingDiscCardsHTML;
                            void accordion.offsetHeight;
                        }
                        requestAnimationFrame(() => {
                            accordion.classList.add('open');
                            recTrigger.setAttribute('aria-expanded', 'true');
                            setTimeout(() => {
                                if (!accordion.classList.contains('open')) return;
                                const targetTop = Math.max(0, accordion.offsetTop - 16);
                                modalEl.scrollTo({ top: targetTop, behavior: 'smooth' });
                            }, 140);
                        });
                    } else {
                        accordion.classList.remove('open');
                        recTrigger.setAttribute('aria-expanded', 'false');
                    }
                }
                return;
            }

            // 2. Clic sur un portrait d'agent dans la grille
            const agentBtn = targetEl.closest('[data-disc-agent]');
            if (agentBtn) {
                const targetAgent = agentBtn.getAttribute('data-disc-agent');
                if (!targetAgent) return;

                const gachaModal = document.getElementById('zzz-gacha-modal');
                if (gachaModal && gachaModal.classList.contains('visible')) {
                    hideDiscTooltip(false, true);
                    if (window.ZZZGachaBridge?.openItemModal) {
                        window.ZZZGachaBridge.openItemModal('agent', targetAgent);
                    } else if (typeof window.closeGachaModal === 'function' && typeof window.openAgentDetail === 'function') {
                        window.closeGachaModal();
                        window.openAgentDetail(targetAgent);
                    }
                    return;
                }

                const discAnalyzerModal = document.getElementById('zzz-disc-modal');
                if (discAnalyzerModal && discAnalyzerModal.classList.contains('visible')) {
                    const hadHistory = !!window.history.state?.discTooltipOpen;
                    hideDiscTooltip(true, true);
                    if (typeof window.closeDiscAnalyzerModal === 'function') {
                        window.closeDiscAnalyzerModal({ skipHistoryBack: true });
                    }
                    if (typeof window.openAgentDetail === 'function') {
                        window.openAgentDetail(targetAgent, false, false);
                        const nextUrl = `/agents/${encodeURIComponent(targetAgent)}/`;
                        if (hadHistory || window.history.state?.discModal) {
                            window.history.replaceState({ agentModal: true, teammateDepth: 0 }, '', nextUrl);
                        } else {
                            window.history.pushState({ agentModal: true, teammateDepth: 0 }, '', nextUrl);
                        }
                    }
                    return;
                }

                if (typeof window.openAgentDetail === 'function') {
                    const modal = document.getElementById('agentDetailModal');
                    const isGuideOpen = modal && !modal.classList.contains('hidden');
                    const pathMatch = window.location.pathname.match(/^\/agents\/([^/]+)/i);
                    const currentParam = new URLSearchParams(window.location.search).get('agent')
                        || (pathMatch ? decodeURIComponent(pathMatch[1]) : null);

                    // Si on clique sur l'agent dont le guide est déjà ouvert en arrière-plan, on ferme simplement la popup
                    if (isGuideOpen && currentParam && currentParam.toLowerCase() === targetAgent.toLowerCase()) {
                        hideDiscTooltip();
                        return;
                    }

                    const prevState = window.history.state || {};
                    const hadHistory = !!prevState.discTooltipOpen;
                    const nextDepth = isGuideOpen ? (prevState.prevTeammateDepth || 0) + 1 : 0;
                    const nextAgentModal = isGuideOpen ? (prevState.prevAgentModal ?? true) : true;
                    hideDiscTooltip(true, true);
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

        // --- GESTION DU SWIPE-TO-CLOSE SANS CONFLIT DE SCROLL (MOBILE) ---
        let startY = 0;
        let currentY = 0;
        let gestureState = 'idle'; // 'idle' | 'pending' | 'dragging' | 'scrolling'

        modalEl.addEventListener('touchstart', (e) => {
            if (window.innerWidth > 768) return;
            if (modalEl.scrollTop > 0) {
                gestureState = 'scrolling';
                return;
            }
            startY = e.touches[0].clientY;
            currentY = 0;
            gestureState = 'pending';
        }, { passive: true });

        modalEl.addEventListener('touchmove', (e) => {
            if (gestureState === 'idle' || gestureState === 'scrolling') return;

            const deltaY = e.touches[0].clientY - startY;

            if (gestureState === 'pending') {
                if (deltaY < -5) {
                    gestureState = 'scrolling';
                    return;
                }
                if (deltaY > 5) {
                    gestureState = 'dragging';
                    modalEl.style.transition = 'none';
                    modalEl.classList.add('is-dragging');
                } else {
                    return;
                }
            }

            if (gestureState === 'dragging') {
                currentY = Math.max(0, deltaY);
                if (e.cancelable) e.preventDefault();
                modalEl.classList.toggle('is-close-ready', currentY > 85);
                modalEl.style.transform = `translate3d(0, ${currentY}px, 0)`;
            }
        }, { passive: false });

        const endTouchDrag = () => {
            if (gestureState !== 'dragging') {
                gestureState = 'idle';
                return;
            }
            gestureState = 'idle';
            modalEl.classList.remove('is-dragging', 'is-close-ready');

            modalEl.style.transition = '';
            void modalEl.offsetWidth;

            if (currentY > 85) {
                hideDiscTooltip();
            } else {
                modalEl.style.transform = '';
            }
            currentY = 0;
        };

        modalEl.addEventListener('touchend', endTouchDrag, { passive: true });
        modalEl.addEventListener('touchcancel', endTouchDrag, { passive: true });
        void modalEl.offsetWidth;
    }

    async function loadDatabase() {
        if (DISCS_DB) return DISCS_DB;
        if (discLoadPromise) return discLoadPromise;
        const loader = typeof window.__zzzDbFetch === 'function'
            ? () => window.__zzzDbFetch('js/data/discs.json', 'zzz_discs_db')
            : () => fetch('js/data/discs.json').then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); });
        discLoadPromise = loader()
            .then(data => {
                if (data && typeof data === 'object' && Object.keys(data).length > 0) DISCS_DB = data;
                return DISCS_DB;
            })
            .catch(e => {
                console.error('Erreur chargement discs.json:', e);
                return null;
            })
            .finally(() => { discLoadPromise = null; });
        return discLoadPromise;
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

    function buildRecommendedAccordion(agentsDB, discKey, lang) {
        pendingDiscCardsHTML = '';
        if (!agentsDB) return '';

        const crownSvg = '<svg class="rec-badge-crown" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2L1.5 6.5l5.5 4L12 4l5 6.5 5.5-4L21 16H3z"/></svg>';
        const bis4P = [];
        const alt4P = [];
        const list2P = [];

        Object.keys(agentsDB).forEach(agentName => {
            const discs = agentsDB[agentName]?.discs;
            if (!Array.isArray(discs)) return;
            const isBis4P = discs[0]?.set1 === discKey;
            const isAny4P = discs.some(d => d.set1 === discKey);
            const is2P = discs.some(d => d.set2 === discKey);
            if (isBis4P) bis4P.push({ name: agentName, badge: '4P', isPrimary: true, isBis: true });
            else if (isAny4P) alt4P.push({ name: agentName, badge: '4P', isPrimary: true, isBis: false });
            else if (is2P) list2P.push({ name: agentName, badge: '2P', isPrimary: false, isBis: false });
        });

        const matchingAgents = [...bis4P, ...alt4P, ...list2P];
        if (matchingAgents.length === 0) return '';

        const recTitle = lang === 'en' ? 'Recommended on' : 'Recommandé sur';
        const previewAgents = matchingAgents.slice(0, 4);
        const extraCount = matchingAgents.length - previewAgents.length;

        const previewHTML = previewAgents.map(item => `
            <img src="assets/Agents/${encodeURIComponent(item.name)}.webp" width="22" height="22" loading="lazy" decoding="async" alt="${item.name}" class="rec-preview-avatar">
        `).join('') + (extraCount > 0 ? `<span class="rec-preview-more">+${extraCount}</span>` : '');

        pendingDiscCardsHTML = matchingAgents.map(item => {
            const displayName = item.name === 'Jane'
                ? 'Jane Doe'
                : (item.name === 'Sunbringer' && lang !== 'en' ? "Dame de l'Aurore" : item.name);
            const safeAttr = item.name.replace(/"/g, '&quot;');
            const badgeClass = item.isBis ? 'rec-badge-bis' : (item.isPrimary ? 'rec-badge-primary' : 'rec-badge-secondary');
            const cardCls = item.isBis ? 'is-primary is-bis' : (item.isPrimary ? 'is-primary' : '');
            const badgeContent = item.isBis ? `${crownSvg}<span>${item.badge}</span>` : item.badge;
            const titleSuffix = item.isBis ? 'BiS 4P' : item.badge;
            return `
            <button type="button" data-disc-agent="${safeAttr}" title="${displayName} (${titleSuffix})" class="rec-agent-card ${cardCls}">
                <div class="rec-agent-img-wrap">
                    <span class="rec-agent-badge ${badgeClass}">${badgeContent}</span>
                    <img src="assets/Agents/${encodeURIComponent(item.name)}.webp" width="96" height="96" loading="lazy" decoding="async" alt="${displayName}" class="rec-agent-img">
                </div>
                <span class="rec-agent-name">${displayName}</span>
            </button>`;
        }).join('');

        return `
        <div class="rec-accordion mt-4">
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

    async function showDiscTooltip(discKey) {
        window.__cancelDiscHistoryBack();
        if (typeof window.__cancelTooltipHistoryBack === 'function') window.__cancelTooltipHistoryBack();
        if (typeof window.hideTooltip === 'function') window.hideTooltip(true);
        createDOM();
        const token = ++discOpenToken;
        const wasVisible = !!(modalEl && modalEl.classList.contains('visible'));
        const db = await loadDatabase();
        if (token !== discOpenToken || !db || !db[discKey]) return;

        const disc = db[discKey];
        const lang = getLang();

        const ranksHTML = (disc.ranks || ['S'])
            .map(r => {
                const color = r === 'S' ? '#eab308' : (r === 'A' ? '#a855f7' : '#3b82f6');
                return `<span style="background:${color}20; color:${color}; border:1px solid ${color}40;" class="text-[10px] font-black px-2 py-0.5 rounded shadow-sm">${r}</span>`;
            }).join('');

        const recommendedHTML = AGENTS_DB ? buildRecommendedAccordion(AGENTS_DB, discKey, lang) : '';

        modalEl.innerHTML = `
            <div class="p-5 sm:p-6 relative">
                <!-- Bouton fermer flottant (sticky au scroll, style unifié ZZZ) -->
                <div class="disc-close-sticky">
                    <button type="button" onclick="window.hideDiscTooltip()" aria-label="${lang === 'en' ? 'Close' : 'Fermer'}" class="tt-close-btn disc-close-btn">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </div>

                <!-- Platine Vinyle Centrée -->
                <div class="disc-turntable">
                    <div class="disc-platter-ring"></div>
                    <div class="disc-vinyl-plate">
                        <img src="assets/Disque/${disc.img}" decoding="async" alt="${t(disc.name)}" class="disc-vinyl-img">
                    </div>
                </div>

                <!-- En-tête : Titre & Badge de farm -->
                <div class="text-center mb-5">
                    <div class="flex items-center justify-center gap-1.5 mb-1.5">
                        ${ranksHTML}
                    </div>
                    <h3 class="text-white font-display font-black text-xl uppercase tracking-wider drop-shadow-md">
                        ${t(disc.name)}
                    </h3>
                    
                    <!-- Badge de Nettoyage de routine -->
                    <div class="disc-source-pill">
                        <svg class="w-3.5 h-3.5 text-[#d7f70c] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span class="text-[11px] font-semibold text-zinc-300 tracking-wide">
                            ${t(disc.source)}
                        </span>
                    </div>
                </div>

                <!-- Bonus 2-Pièces -->
                <div class="disc-bonus-box mb-3">
                    <div class="flex items-center gap-2 mb-1.5">
                        <span class="disc-bonus-badge bg-zinc-800 text-zinc-300 border border-zinc-700">2-SET</span>
                        <span class="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                            ${lang === 'en' ? '2-Piece Bonus' : 'Bonus 2 pièces'}
                        </span>
                    </div>
                    <p class="text-xs text-zinc-200 leading-relaxed font-normal">
                        ${formatText(t(disc.twoPiece))}
                    </p>
                </div>

                <!-- Bonus 4-Pièces -->
                <div class="disc-bonus-box">
                    <div class="flex items-center gap-2 mb-1.5">
                        <span class="disc-bonus-badge bg-[#d7f70c] text-black">4-SET</span>
                        <span class="text-[11px] font-bold text-[#d7f70c] uppercase tracking-wide">
                            ${lang === 'en' ? '4-Piece Bonus' : 'Bonus 4 pièces'}
                        </span>
                    </div>
                    <p class="text-xs text-zinc-200 leading-relaxed font-normal">
                        ${formatText(t(disc.fourPiece))}
                    </p>
                </div>

                <div id="disc-recommended-mount">${recommendedHTML}</div>
            </div>
        `;

        modalEl.scrollTop = 0;
        if (!wasVisible && !window.history.state?.discTooltipOpen) {
            const st = window.history.state || {};
            const nextState = {
                discTooltipOpen: true,
                prevAgentModal: st.tooltipOpen ? !!st.prevAgentModal : !!st.agentModal,
                prevTeammateDepth: st.tooltipOpen ? (st.prevTeammateDepth || 0) : (st.teammateDepth || 0)
            };
            if (st.tooltipOpen) {
                window.history.replaceState(nextState, '', window.location.href);
            } else {
                window.history.pushState(nextState, '', window.location.href);
            }
        }

        requestAnimationFrame(() => {
            if (token !== discOpenToken) return;
            overlayEl.classList.add('visible');
            modalEl.classList.add('visible');
        });

        // Hydratation asynchrone de l'accordéon "Recommandé sur" sans bloquer l'ouverture du disque
        if (!AGENTS_DB) {
            getAgentsDB().then(adb => {
                if (!adb || token !== discOpenToken || !modalEl) return;
                const mount = modalEl.querySelector('#disc-recommended-mount');
                if (mount) mount.innerHTML = buildRecommendedAccordion(adb, discKey, getLang());
            });
        }
    }

    let isClosing = false;

    function hideDiscTooltip(fromPopstate = false, instant = false) {
        discOpenToken++;
        window.__cancelDiscHistoryBack();
        if ((!instant && isClosing) || !modalEl || !modalEl.classList.contains('visible')) return;
        if (!instant) isClosing = true;

        if (instant) {
            modalEl.style.transition = 'none';
            if (overlayEl) overlayEl.style.transition = 'none';
        } else {
            modalEl.style.transition = '';
        }

        if (overlayEl) {
            overlayEl.classList.remove('visible');
            overlayEl.style.opacity = '';
        }
        if (modalEl) {
            modalEl.classList.remove('visible', 'is-dragging', 'is-close-ready');
            modalEl.style.transform = '';
        }

        if (instant) {
            void modalEl.offsetWidth;
            modalEl.style.transition = '';
            if (overlayEl) overlayEl.style.transition = '';
            isClosing = false;
        }

        if (fromPopstate !== true && window.history.state?.discTooltipOpen) {
            const delay = instant ? 0 : 260;
            historyBackTimer = setTimeout(() => {
                historyBackTimer = null;
                if (modalEl && !modalEl.classList.contains('visible') && window.history.state?.discTooltipOpen) {
                    window.__ignoreNextPopstate = true;
                    window.history.back();
                }
            }, delay);
        }

        if (!instant) {
            setTimeout(() => {
                isClosing = false;
            }, 280);
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalEl && modalEl.classList.contains('visible')) {
            hideDiscTooltip();
            e.stopImmediatePropagation();
        }
    });
    document.addEventListener('click', (e) => {
        const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
        if (!targetEl) return;
        const trigger = targetEl.closest('[data-disc]');
        if (trigger) {
            e.preventDefault();
            e.stopPropagation();
            const discKey = trigger.getAttribute('data-disc');
            showDiscTooltip(discKey);
        }
    });

    window.showDiscTooltip = showDiscTooltip;
    window.hideDiscTooltip = hideDiscTooltip;
})();
