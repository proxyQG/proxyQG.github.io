// tierlist/tierlist-maker.js — Studio Créateur de Tier List isolé (Drag&Drop + Tap + Export PNG + JSON)
(function () {
    try {
        const STORAGE_KEY = 'zzz_proxyqg_custom_tierlist_v1';
        const COLOR_PALETTE = ['#ff3b5c', '#ff7b1c', '#d7f70c', '#38bdf8', '#a855f7', '#71717a', '#22c55e', '#f43f5e', '#eab308'];

        const I18N = {
            fr: {
                back: 'Tier List',
                defaultTitle: 'MA TIER LIST ZZZ',
                loadOfficial: 'Modèle ProxyQG',
                loadOfficialShort: 'Modèle',
                clearAll: 'Vider',
                confirmClear: 'Confirmer ?',
                copyJson: 'JSON',
                exportPng: 'Image PNG',
                exportPngShort: 'PNG',
                exporting: 'Export...',
                hintDesk: '<strong>Astuce :</strong> Glissez-déposez les agents ou cliquez pour utiliser les touches <strong>1–9</strong>, <strong>← →</strong> et <strong>Suppr</strong> (sauvegarde auto).',
                hintMob: '<strong>Astuce :</strong> Touchez un agent puis son palier cible (sauvegarde auto).',
                emptyRow: 'Déposez un agent ici ou touchez ce palier',
                addTier: '+ Ajouter un palier',
                poolTitle: 'Réserve d’Agents',
                poolLeft: 'non classés',
                poolAllPlaced: 'Tous les agents sont classés !',
                searchPool: 'Filtrer la réserve...',
                allRoles: 'Tous',
                sendPool: 'Réserve',
                toastLoaded: 'Modèle ProxyQG chargé ✓',
                toastCleared: 'Tier List vidée',
                toastPngOk: 'Image PNG téléchargée ✓',
                toastPngErr: 'Export PNG bloqué en mode fichier local (fonctionne en ligne).',
                confirmPreset: 'Remplacer ?',
                colorTitle: 'Couleur du palier',
                jsonTitle: 'Copier le JSON (format ProxyQG)',
                pngFooter: 'Généré sur ProxyQG — proxyqg.github.io',
                moveUp: 'Monter le palier',
                moveDown: 'Descendre le palier',
                delTier: 'Supprimer le palier',
                tierNameLbl: 'Nom du palier',
                confirmShort: 'OK ?',
                undoTitle: 'Annuler (Ctrl+Z)',
                toastUndo: 'Action annulée ↶',
                tierDelOne: 'Palier supprimé — 1 agent renvoyé en réserve',
                tierDelMany: 'Palier supprimé — {n} agents renvoyés en réserve',
                toastJsonOk: 'JSON copié dans le presse-papiers ✓',
                toastEmptyExport: 'Placez au moins un agent avant d’exporter.'
            },
            en: {
                back: 'Tier List',
                defaultTitle: 'MY ZZZ TIER LIST',
                loadOfficial: 'ProxyQG Preset',
                loadOfficialShort: 'Preset',
                clearAll: 'Clear',
                confirmClear: 'Confirm?',
                copyJson: 'JSON',
                exportPng: 'Save PNG',
                exportPngShort: 'PNG',
                exporting: 'Exporting...',
                hintDesk: '<strong>Tip:</strong> Drag & drop agents or click to use keys <strong>1–9</strong>, <strong>← →</strong> & <strong>Del</strong> (auto-saved).',
                hintMob: '<strong>Tip:</strong> Tap an agent, then tap its target tier (auto-saved).',
                emptyRow: 'Drop an agent here or tap this tier',
                addTier: '+ Add Tier',
                poolTitle: 'Unranked Pool',
                poolLeft: 'remaining',
                poolAllPlaced: 'All agents have been ranked!',
                searchPool: 'Filter pool...',
                allRoles: 'All',
                sendPool: 'Pool',
                toastLoaded: 'ProxyQG preset loaded ✓',
                toastCleared: 'Tier List cleared',
                toastPngOk: 'PNG image downloaded ✓',
                toastPngErr: 'PNG export blocked on local file:// (works online).',
                confirmPreset: 'Replace?',
                colorTitle: 'Tier color',
                jsonTitle: 'Copy JSON (ProxyQG format)',
                pngFooter: 'Generated on ProxyQG — proxyqg.github.io',
                moveUp: 'Move tier up',
                moveDown: 'Move tier down',
                delTier: 'Delete tier',
                tierNameLbl: 'Tier name',
                confirmShort: 'OK?',
                undoTitle: 'Undo (Ctrl+Z)',
                toastUndo: 'Action undone ↶',
                tierDelOne: 'Tier removed — 1 agent returned to pool',
                tierDelMany: 'Tier removed — {n} agents returned to pool',
                toastJsonOk: 'JSON copied to clipboard ✓',
                toastEmptyExport: 'Place at least one agent before exporting.'
            }
        };

        let rootEl = null;
        let state = null;
        let selectedAgent = null;
        let draggingAgent = null;
        let poolSearch = '';
        let poolRole = 'all';
        let clearArmed = false;
        let clearTimer = null;
        let presetArmed = false;
        let presetTimer = null;
        let toastTimer = null;
        let shellLang = null;
        let undoStack = [];
        let lastPlacedAgent = null;
        let enterTimer = null;
        let resizeTicking = false;

        function B() {
            return window.ZZZTierListBridge;
        }

        function getLang() {
            return B()?.getLang?.() || 'fr';
        }

        function T() {
            return I18N[getLang()] || I18N.fr;
        }

        function esc(s) {
            return B()?.escapeHtml ? B().escapeHtml(s) : String(s || '');
        }

        function defaultTiers() {
            const defs = B()?.getTierDefs?.() || [];
            if (defs.length > 0) {
                return defs.map((d, i) => ({ id: `t_${i}`, label: d.code, color: d.color, items: [] }));
            }
            return [
                { id: 't_0', label: 'APEX', color: '#ff3b5c', items: [] },
                { id: 't_1', label: 'S+',   color: '#ff7b1c', items: [] },
                { id: 't_2', label: 'S',    color: '#d7f70c', items: [] },
                { id: 't_3', label: 'A',    color: '#38bdf8', items: [] },
                { id: 't_4', label: 'B',    color: '#a855f7', items: [] },
                { id: 't_5', label: 'C',    color: '#71717a', items: [] }
            ];
        }

        function loadSavedState() {
            const validNames = new Set((B()?.getEntries?.() || []).map(e => e.name));
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && Array.isArray(parsed.tiers) && parsed.tiers.length > 0) {
                        const seen = new Set();
                        const tiers = parsed.tiers.map((tr, i) => ({
                            id: String(tr.id || `t_${i}`),
                            label: String(tr.label || `T${i + 1}`).slice(0, 14),
                            color: /^#[0-9a-f]{6}$/i.test(tr.color) ? tr.color : COLOR_PALETTE[i % COLOR_PALETTE.length],
                            items: Array.isArray(tr.items)
                                ? tr.items.filter(n => validNames.has(n) && !seen.has(n) && (seen.add(n), true))
                                : []
                        }));
                        return { title: String(parsed.title || '').slice(0, 42), tiers };
                    }
                }
            } catch (e) {}
            return { title: '', tiers: defaultTiers() };
        }

        function persistState() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (e) {}
        }

        function showToast(msg) {
            const el = document.getElementById('ztlm-toast');
            if (!el || !msg) return;
            el.textContent = msg;
            el.classList.add('visible');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => el.classList.remove('visible'), 2300);
        }

        function getAgentLocation(name) {
            for (const tr of state.tiers) {
                const idx = tr.items.indexOf(name);
                if (idx !== -1) return { tierId: tr.id, index: idx };
            }
            return { tierId: '__pool__', index: -1 };
        }

        function cloneState(s) {
            return {
                title: s.title,
                tiers: s.tiers.map(tr => ({ id: tr.id, label: tr.label, color: tr.color, items: [...tr.items] }))
            };
        }

        function syncActionBtns() {
            const undoBtn = document.getElementById('ztlm-btn-undo');
            if (undoBtn) undoBtn.disabled = undoStack.length === 0;
            const clearBtn = document.getElementById('ztlm-btn-clear');
            if (clearBtn) {
                const hasPlaced = !!(state && state.tiers.some(tr => tr.items.length > 0));
                clearBtn.disabled = !hasPlaced;
                if (!hasPlaced && clearArmed) {
                    clearArmed = false;
                    clearTimeout(clearTimer);
                    clearBtn.classList.remove('is-armed');
                    clearBtn.textContent = T().clearAll;
                }
            }
        }

        function pushUndo() {
            if (!state) return;
            undoStack.push(cloneState(state));
            if (undoStack.length > 25) undoStack.shift();
            syncActionBtns();
        }

        function undoLastAction() {
            if (undoStack.length === 0) return;
            state = undoStack.pop();
            selectedAgent = null;
            persistState();
            const ti = document.getElementById('ztlm-title-inp');
            if (ti) ti.value = state.title || '';
            renderDynamic();
            showToast(T().toastUndo);
        }

        function moveAgent(agentName, targetTierId, refAgentName = null, insertAfter = false) {
            if (!agentName) return;
            if (refAgentName && refAgentName === agentName) return;

            const snap = cloneState(state);
            const prevSig = JSON.stringify(state.tiers);

            state.tiers.forEach(tr => {
                const i = tr.items.indexOf(agentName);
                if (i !== -1) tr.items.splice(i, 1);
            });

            if (targetTierId !== '__pool__') {
                const target = state.tiers.find(tr => tr.id === targetTierId);
                if (target) {
                    if (refAgentName) {
                        const pos = target.items.indexOf(refAgentName);
                        if (pos !== -1) target.items.splice(insertAfter ? pos + 1 : pos, 0, agentName);
                        else target.items.push(agentName);
                    } else {
                        target.items.push(agentName);
                    }
                }
            }
            if (JSON.stringify(state.tiers) === prevSig) return;
            undoStack.push(snap);
            if (undoStack.length > 25) undoStack.shift();
            lastPlacedAgent = agentName;
            persistState();
            renderDynamic();
        }

        function shiftSelectedInTier(delta) {
            if (!selectedAgent) return;
            const loc = getAgentLocation(selectedAgent);
            if (loc.tierId === '__pool__') return;
            const tr = state.tiers.find(t => t.id === loc.tierId);
            if (!tr) return;
            const nextIdx = loc.index + delta;
            if (nextIdx < 0 || nextIdx >= tr.items.length) return;
            pushUndo();
            tr.items.splice(loc.index, 1);
            tr.items.splice(nextIdx, 0, selectedAgent);
            lastPlacedAgent = selectedAgent;
            persistState();
            renderDynamic();
        }

        function loadOfficialPreset() {
            pushUndo();
            const entries = B()?.getEntries?.() || [];
            const tiers = defaultTiers();
            const byCode = new Map(tiers.map(t => [t.label.toUpperCase(), t]));
            entries.forEach(e => {
                const dest = byCode.get(String(e.tier || 'C').toUpperCase()) || tiers[tiers.length - 1];
                dest.items.push(e.name);
            });
            state.tiers = tiers;
            selectedAgent = null;
            persistState();
            renderDynamic();
            showToast(T().toastLoaded);
        }

        function renderShell(force = false) {
            const lang = getLang();
            if (!rootEl) {
                rootEl = document.createElement('div');
                rootEl.id = 'ztlm-root';
                rootEl.setAttribute('role', 'dialog');
                rootEl.setAttribute('aria-modal', 'true');
                document.body.appendChild(rootEl);
            }
            if (!force && shellLang === lang && document.getElementById('ztlm-rows-slot')) {
                const ti = document.getElementById('ztlm-title-inp');
                if (ti) {
                    ti.value = state.title || '';
                    ti.placeholder = T().defaultTitle;
                }
                syncActionBtns();
                return;
            }
            shellLang = lang;
            const t = T();
            const roles = B()?.getRoleDefs?.() || [];
            const hasAnyPlaced = state.tiers.some(tr => tr.items.length > 0);

            rootEl.innerHTML = `
                <div class="ztlm-bg-grid"></div>
                <header class="ztlm-topbar">
                    <div class="ztlm-top-left">
                        <button type="button" class="ztlm-back-btn" id="ztlm-close-btn">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>
                            <span>${t.back}</span>
                        </button>
                        <input type="text" id="ztlm-title-inp" name="tierlist_title" autocomplete="off" class="ztlm-title-input" maxlength="42" value="${esc(state.title)}" placeholder="${esc(t.defaultTitle)}" aria-label="Tier List Title">
                    </div>
                    <div class="ztlm-top-actions">
                        <button type="button" class="ztlm-btn is-icon" id="ztlm-btn-undo" title="${esc(t.undoTitle)}" aria-label="${esc(t.undoTitle)}" ${undoStack.length === 0 ? 'disabled' : ''}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>
                        </button>
                        <button type="button" class="ztlm-btn" id="ztlm-btn-preset" title="${esc(t.loadOfficial)}">
                            <span class="ztlm-lbl-desk">${t.loadOfficial}</span>
                            <span class="ztlm-lbl-mob">${t.loadOfficialShort}</span>
                        </button>
                        <button type="button" class="ztlm-btn is-danger" id="ztlm-btn-clear" ${!hasAnyPlaced ? 'disabled' : ''}>${t.clearAll}</button>
                        <button type="button" class="ztlm-btn" id="ztlm-btn-json" title="${esc(t.jsonTitle)}">${t.copyJson}</button>
                        <button type="button" class="ztlm-btn is-primary" id="ztlm-btn-png">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            <span class="ztlm-lbl-desk">${t.exportPng}</span>
                            <span class="ztlm-lbl-mob">${t.exportPngShort}</span>
                        </button>
                    </div>
                </header>

                <div class="ztlm-body custom-scrollbar" id="ztlm-body-scroll">
                    <div class="ztlm-container">
                        <div class="ztlm-workspace">
                            <div class="ztlm-board-col">
                                <div class="ztlm-hint-bar">
                                    <span class="ztlm-hint-desk">${t.hintDesk}</span>
                                    <span class="ztlm-hint-mob">${t.hintMob}</span>
                                </div>
                                <div class="ztlm-rows" id="ztlm-rows-slot"></div>
                                <button type="button" class="ztlm-add-tier-btn" id="ztlm-add-tier">${t.addTier}</button>
                            </div>

                            <section class="ztlm-pool-card" id="ztlm-pool-drop">
                                <div class="ztlm-pool-head">
                                    <span class="ztlm-pool-title">
                                        <span>${t.poolTitle}</span>
                                        <span class="ztlm-pool-badge" id="ztlm-pool-count">0</span>
                                    </span>
                                </div>
                                <div class="ztlm-pool-progress" aria-hidden="true">
                                    <div class="ztlm-pool-progress-fill" id="ztlm-pool-progress-fill"></div>
                                </div>
                                <div class="ztlm-pool-filters">
                                    <div class="ztlm-pool-search-wrap">
                                        <svg class="ztlm-pool-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
                                        <input type="text" id="ztlm-pool-search" name="pool_search" autocomplete="off" class="ztlm-pool-search" placeholder="${esc(t.searchPool)}" value="${esc(poolSearch)}">
                                        <button type="button" id="ztlm-pool-clear" class="ztlm-pool-clear ${poolSearch ? 'visible' : ''}" aria-label="Clear">✕</button>
                                    </div>
                                    <div class="ztlm-pool-roles" id="ztlm-pool-roles">
                                        <button type="button" class="ztlm-prole-btn ${poolRole === 'all' ? 'active' : ''}" data-mrole="all">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
                                            <span>${t.allRoles}</span>
                                        </button>
                                        ${roles.map(r => `
                                            <button type="button" class="ztlm-prole-btn is-role ${poolRole === r.id ? 'active' : ''}" data-mrole="${r.id}" style="--role-col:${r.color};">
                                                <img src="${r.icon}" alt="">
                                                <span>${lang === 'en' ? r.en : r.fr}</span>
                                            </button>`).join('')}
                                    </div>
                                </div>
                                <div class="ztlm-pool-grid-wrap" id="ztlm-pool-grid-wrap">
                                    <div class="ztlm-pool-grid custom-scrollbar" id="ztlm-pool-grid"></div>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                <div class="ztlm-quickbar" id="ztlm-quickbar"></div>
                <div class="ztlm-toast" id="ztlm-toast"></div>
            `;

            bindShellEvents();
        }

        function bindShellEvents() {
            document.getElementById('ztlm-close-btn')?.addEventListener('click', () => closeMaker(false));
            document.getElementById('ztlm-btn-undo')?.addEventListener('click', undoLastAction);

            document.getElementById('ztlm-title-inp')?.addEventListener('input', (e) => {
                state.title = e.target.value.slice(0, 42);
                persistState();
            });

            document.getElementById('ztlm-btn-preset')?.addEventListener('click', (e) => {
                const btn = e.currentTarget;
                const hasPlaced = state.tiers.some(tr => tr.items.length > 0);
                if (hasPlaced && !presetArmed) {
                    presetArmed = true;
                    btn.classList.add('is-armed');
                    btn.innerHTML = `<span class="ztlm-lbl-desk">${T().confirmPreset}</span><span class="ztlm-lbl-mob">${T().confirmShort}</span>`;
                    clearTimeout(presetTimer);
                    presetTimer = setTimeout(() => {
                        presetArmed = false;
                        btn.classList.remove('is-armed');
                        btn.innerHTML = `<span class="ztlm-lbl-desk">${T().loadOfficial}</span><span class="ztlm-lbl-mob">${T().loadOfficialShort}</span>`;
                    }, 2600);
                    return;
                }
                presetArmed = false;
                clearTimeout(presetTimer);
                btn.classList.remove('is-armed');
                btn.innerHTML = `<span class="ztlm-lbl-desk">${T().loadOfficial}</span><span class="ztlm-lbl-mob">${T().loadOfficialShort}</span>`;
                loadOfficialPreset();
            });

            document.getElementById('ztlm-btn-clear')?.addEventListener('click', (e) => {
                const btn = e.currentTarget;
                if (!clearArmed) {
                    clearArmed = true;
                    btn.classList.add('is-armed');
                    btn.innerHTML = `<span class="ztlm-lbl-desk">${T().confirmClear}</span><span class="ztlm-lbl-mob">${T().confirmShort}</span>`;
                    clearTimeout(clearTimer);
                    clearTimer = setTimeout(() => {
                        clearArmed = false;
                        btn.classList.remove('is-armed');
                        btn.textContent = T().clearAll;
                    }, 2600);
                    return;
                }
                clearArmed = false;
                clearTimeout(clearTimer);
                btn.classList.remove('is-armed');
                btn.textContent = T().clearAll;
                if (state.tiers.some(tr => tr.items.length > 0)) pushUndo();
                state.tiers.forEach(tr => { tr.items = []; });
                selectedAgent = null;
                persistState();
                renderDynamic();
                showToast(T().toastCleared);
            });

            document.getElementById('ztlm-btn-json')?.addEventListener('click', copyAsProxyQGJson);
            document.getElementById('ztlm-btn-png')?.addEventListener('click', exportAsPNG);

            document.getElementById('ztlm-add-tier')?.addEventListener('click', () => {
                if (state.tiers.length >= 10) return;
                pushUndo();
                const idx = state.tiers.length;
                state.tiers.push({
                    id: 't_' + Date.now().toString(36),
                    label: `T${idx + 1}`,
                    color: COLOR_PALETTE[idx % COLOR_PALETTE.length],
                    items: []
                });
                persistState();
                renderDynamic();
            });

            const poolInp = document.getElementById('ztlm-pool-search');
            const poolClr = document.getElementById('ztlm-pool-clear');
            poolInp?.addEventListener('input', (e) => {
                poolSearch = e.target.value;
                poolClr?.classList.toggle('visible', poolSearch.length > 0);
                renderPoolOnly();
            });
            poolClr?.addEventListener('click', () => {
                poolSearch = '';
                if (poolInp) { poolInp.value = ''; poolInp.focus(); }
                poolClr.classList.remove('visible');
                renderPoolOnly();
            });

            rootEl.querySelectorAll('[data-mrole]').forEach(btn => {
                btn.addEventListener('click', () => {
                    poolRole = btn.getAttribute('data-mrole');
                    rootEl.querySelectorAll('[data-mrole]').forEach(b => b.classList.toggle('active', b === btn));
                    renderPoolOnly();
                });
            });

            // Dropzone sur la réserve pour retirer un agent d'un palier par drag & drop
            const poolBox = document.getElementById('ztlm-pool-drop');
            poolBox?.addEventListener('dragover', (e) => {
                if (!draggingAgent) return;
                e.preventDefault();
                poolBox.classList.add('is-drag-over');
            });
            poolBox?.addEventListener('dragleave', (e) => {
                if (!poolBox.contains(e.relatedTarget)) poolBox.classList.remove('is-drag-over');
            });
            poolBox?.addEventListener('drop', (e) => {
                e.preventDefault();
                poolBox.classList.remove('is-drag-over');
                const ag = draggingAgent || e.dataTransfer?.getData('text/plain');
                draggingAgent = null;
                if (ag) moveAgent(ag, '__pool__');
            });

            document.getElementById('ztlm-pool-grid')?.addEventListener('scroll', updatePoolFade, { passive: true });

            document.getElementById('ztlm-body-scroll')?.addEventListener('click', (e) => {
                if (!selectedAgent) return;
                if (e.target.closest('.ztlm-card, .ztlm-row, .ztlm-quickbar, input, button')) return;
                selectedAgent = null;
                renderDynamic();
            });
        }

        function cardHTML(entry, lang) {
            const elMeta = B()?.getElemMeta?.()?.[entry.element] || { color: '#71717a' };
            const name = B()?.displayName?.(entry.name, lang) || entry.name;
            const isSel = selectedAgent === entry.name;
            const isJust = lastPlacedAgent === entry.name;
            return `
                <button type="button" class="ztlm-card ${isSel ? 'is-selected' : ''} ${isJust ? 'is-just-placed' : ''}" draggable="true"
                        data-m-agent="${esc(entry.name)}" style="--el-col:${elMeta.color};" title="${esc(name)}">
                    <span class="ztlm-card-frame">
                        <span class="ztlm-card-inner">
                            <img src="assets/Agents/${encodeURIComponent(entry.name)}.webp" loading="lazy" decoding="async" alt="${esc(name)}">
                            <span class="ztlm-card-grad"></span>
                            <span class="ztlm-card-name">${esc(name)}</span>
                        </span>
                    </span>
                </button>`;
        }

        function renderDynamic() {
            renderRowsOnly();
            renderPoolOnly();
            renderQuickBar();
            syncActionBtns();
            lastPlacedAgent = null;
        }

        function renderRowsOnly() {
            const slot = document.getElementById('ztlm-rows-slot');
            if (!slot) return;
            const lang = getLang();
            const t = T();
            const entriesMap = new Map((B()?.getEntries?.() || []).map(e => [e.name, e]));

            slot.innerHTML = state.tiers.map((tr, idx) => `
                <div class="ztlm-row ${selectedAgent ? 'is-tap-target' : ''}" data-mtier="${esc(tr.id)}" style="--tier-col:${tr.color};--row-i:${idx};">
                    <div class="ztlm-row-head">
                        <div class="ztlm-row-title-wrap">
                            <input type="text" id="ztlm-lbl-${esc(tr.id)}" name="tier_label_${esc(tr.id)}" autocomplete="off" class="ztlm-tier-label-input" data-mtier-lbl="${esc(tr.id)}" maxlength="14" value="${esc(tr.label)}" aria-label="${esc(t.tierNameLbl)}">
                            <span class="ztlm-tier-cnt">${tr.items.length}</span>
                        </div>
                        <div class="ztlm-row-tools">
                            <input type="color" id="ztlm-col-${esc(tr.id)}" name="tier_color_${esc(tr.id)}" class="ztlm-color-pick" data-mtier-col="${esc(tr.id)}" value="${tr.color}" title="${esc(t.colorTitle)}" aria-label="${esc(t.colorTitle)}">
                            <button type="button" class="ztlm-mini-btn" data-mtier-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="${esc(t.moveUp)}" aria-label="${esc(t.moveUp)}">↑</button>
                            <button type="button" class="ztlm-mini-btn" data-mtier-down="${idx}" ${idx === state.tiers.length - 1 ? 'disabled' : ''} title="${esc(t.moveDown)}" aria-label="${esc(t.moveDown)}">↓</button>
                            <button type="button" class="ztlm-mini-btn is-del" data-mtier-del="${esc(tr.id)}" ${state.tiers.length <= 2 ? 'disabled' : ''} title="${esc(t.delTier)}" aria-label="${esc(t.delTier)}">✕</button>
                        </div>
                    </div>
                    <div class="ztlm-row-dropzone" data-mdrop="${esc(tr.id)}">
                        ${tr.items.length > 0
                            ? tr.items.map(name => {
                                const entry = entriesMap.get(name);
                                return entry ? cardHTML(entry, lang) : '';
                            }).join('')
                            : `<div class="ztlm-drop-placeholder">${t.emptyRow}</div>`}
                    </div>
                </div>`).join('');

            // Édition label / couleur / ordre / suppression palier
            slot.querySelectorAll('[data-mtier-lbl]').forEach((inp, idx) => {
                inp.addEventListener('click', (e) => e.stopPropagation());
                inp.addEventListener('input', (e) => {
                    const tr = state.tiers.find(x => x.id === inp.getAttribute('data-mtier-lbl'));
                    if (tr) {
                        tr.label = e.target.value.slice(0, 14);
                        persistState();
                        renderQuickBar();
                    }
                });
                inp.addEventListener('blur', (e) => {
                    const tr = state.tiers.find(x => x.id === inp.getAttribute('data-mtier-lbl'));
                    if (tr && !tr.label.trim()) {
                        tr.label = `T${idx + 1}`;
                        e.target.value = tr.label;
                        persistState();
                        renderQuickBar();
                    }
                });
            });

            slot.querySelectorAll('[data-mtier-col]').forEach(inp => {
                let pushedForColor = false;
                inp.addEventListener('click', (e) => e.stopPropagation());
                inp.addEventListener('input', (e) => {
                    const id = inp.getAttribute('data-mtier-col');
                    const tr = state.tiers.find(x => x.id === id);
                    if (tr && tr.color !== e.target.value) {
                        if (!pushedForColor) {
                            pushUndo();
                            pushedForColor = true;
                        }
                        tr.color = e.target.value;
                        inp.closest('.ztlm-row')?.style.setProperty('--tier-col', tr.color);
                        persistState();
                        renderQuickBar();
                    }
                });
                inp.addEventListener('change', () => { pushedForColor = false; });
                inp.addEventListener('blur', () => { pushedForColor = false; });
            });

            slot.querySelectorAll('[data-mtier-up]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const i = parseInt(btn.getAttribute('data-mtier-up'), 10);
                    if (i > 0) {
                        pushUndo();
                        [state.tiers[i - 1], state.tiers[i]] = [state.tiers[i], state.tiers[i - 1]];
                        persistState();
                        renderDynamic();
                    }
                });
            });

            slot.querySelectorAll('[data-mtier-down]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const i = parseInt(btn.getAttribute('data-mtier-down'), 10);
                    if (i < state.tiers.length - 1) {
                        pushUndo();
                        [state.tiers[i + 1], state.tiers[i]] = [state.tiers[i], state.tiers[i + 1]];
                        persistState();
                        renderDynamic();
                    }
                });
            });

            const addBtn = document.getElementById('ztlm-add-tier');
            if (addBtn) {
                const atMax = state.tiers.length >= 10;
                addBtn.disabled = atMax;
                addBtn.style.display = atMax ? 'none' : '';
            }

            slot.querySelectorAll('[data-mtier-del]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (state.tiers.length <= 2) return;
                    pushUndo();
                    const id = btn.getAttribute('data-mtier-del');
                    const removed = state.tiers.find(x => x.id === id);
                    const movedBack = removed ? removed.items.length : 0;
                    state.tiers = state.tiers.filter(x => x.id !== id);
                    persistState();
                    renderDynamic();
                    if (movedBack > 0) {
                        const msg = movedBack === 1 ? T().tierDelOne : T().tierDelMany.replace('{n}', movedBack);
                        showToast(msg);
                    }
                });
            });

            // Dropzone & tap-to-place sur toute la ligne de palier (en-tête + grille)
            slot.querySelectorAll('.ztlm-row').forEach(rowEl => {
                const tierId = rowEl.getAttribute('data-mtier');

                rowEl.addEventListener('click', (e) => {
                    if (e.target.closest('.ztlm-card, input, button')) return;
                    if (selectedAgent) {
                        const ag = selectedAgent;
                        selectedAgent = null;
                        moveAgent(ag, tierId);
                    }
                });

                rowEl.addEventListener('dragover', (e) => {
                    if (!draggingAgent) return;
                    e.preventDefault();
                    rowEl.classList.add('is-drag-over');
                });

                rowEl.addEventListener('dragleave', (e) => {
                    if (!rowEl.contains(e.relatedTarget)) rowEl.classList.remove('is-drag-over');
                });

                rowEl.addEventListener('drop', (e) => {
                    e.preventDefault();
                    rowEl.classList.remove('is-drag-over');
                    const ag = draggingAgent || e.dataTransfer?.getData('text/plain');
                    draggingAgent = null;
                    const targetCard = e.target.closest('.ztlm-card');
                    const refName = targetCard ? targetCard.getAttribute('data-m-agent') : null;
                    const after = !!(targetCard && targetCard.classList.contains('is-drop-after'));
                    rowEl.querySelectorAll('.is-drop-before, .is-drop-after').forEach(x => {
                        x.classList.remove('is-drop-before', 'is-drop-after');
                    });
                    if (ag) moveAgent(ag, tierId, refName, after);
                });
            });

            bindCards(slot, true);
        }

        function updatePoolFade() {
            const grid = document.getElementById('ztlm-pool-grid');
            const wrap = document.getElementById('ztlm-pool-grid-wrap');
            if (!grid || !wrap) return;
            const hasMore = (grid.scrollHeight - grid.scrollTop - grid.clientHeight) > 12;
            wrap.classList.toggle('has-more-below', hasMore);
        }

        function renderPoolOnly() {
            const grid = document.getElementById('ztlm-pool-grid');
            const cntEl = document.getElementById('ztlm-pool-count');
            if (!grid) return;

            const prevScroll = grid.scrollTop;
            const lang = getLang();
            const t = T();
            const placed = new Set(state.tiers.flatMap(tr => tr.items));
            const allEntries = B()?.getEntries?.() || [];
            const unranked = allEntries.filter(e => !placed.has(e.name));

            const progFill = document.getElementById('ztlm-pool-progress-fill');
            if (progFill) {
                const totalCnt = allEntries.length;
                const pct = totalCnt > 0 ? Math.round(((totalCnt - unranked.length) / totalCnt) * 100) : 0;
                progFill.style.width = `${pct}%`;
                progFill.classList.toggle('is-complete', pct === 100 && totalCnt > 0);
            }

            const q = B()?.norm ? B().norm(poolSearch.trim()) : poolSearch.trim().toLowerCase();
            const visible = unranked.filter(e => {
                if (poolRole !== 'all' && e.role !== poolRole) return false;
                if (q) {
                    const nFn = B()?.norm || (s => String(s || '').toLowerCase());
                    const nm = nFn(B()?.displayName(e.name, lang) || e.name);
                    const elObj = B()?.getElemMeta?.()?.[e.element];
                    const elTxt = nFn(elObj ? elObj[lang] : e.element);
                    const facTxt = nFn(typeof window.translateFactionName === 'function' ? window.translateFactionName(e.faction) : e.faction);
                    if (!nm.includes(q) && !nFn(e.name).includes(q) && !elTxt.includes(q) && !facTxt.includes(q)) return false;
                }
                return true;
            });

            const isFiltered = (poolRole !== 'all' || q.length > 0) && unranked.length > 0;
            if (cntEl) {
                cntEl.textContent = isFiltered
                    ? `${visible.length} / ${unranked.length} ${t.poolLeft}`
                    : `${unranked.length} ${t.poolLeft}`;
            }

            if (unranked.length === 0) {
                grid.innerHTML = `<div class="ztlm-pool-done">${t.poolAllPlaced}</div>`;
                requestAnimationFrame(updatePoolFade);
                return;
            }
            if (visible.length === 0) {
                grid.innerHTML = `<div class="ztlm-drop-placeholder" style="min-height:54px;">—</div>`;
                requestAnimationFrame(updatePoolFade);
                return;
            }

            grid.innerHTML = visible.map(e => cardHTML(e, lang)).join('');
            grid.scrollTop = prevScroll;
            bindCards(grid, false);
            requestAnimationFrame(updatePoolFade);
        }

        function bindCards(container, insideTier) {
            container.querySelectorAll('.ztlm-card').forEach(card => {
                const name = card.getAttribute('data-m-agent');

                card.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectedAgent = selectedAgent === name ? null : name;
                    renderDynamic();
                });

                card.addEventListener('dragstart', (e) => {
                    draggingAgent = name;
                    if (selectedAgent) {
                        selectedAgent = null;
                        rootEl?.querySelectorAll('.ztlm-card.is-selected').forEach(c => c.classList.remove('is-selected'));
                        rootEl?.querySelectorAll('.ztlm-row.is-tap-target').forEach(r => r.classList.remove('is-tap-target'));
                        renderQuickBar();
                    }
                    card.classList.add('is-dragging');
                    try { e.dataTransfer.setData('text/plain', name); } catch (_) {}
                });

                card.addEventListener('dragend', () => {
                    draggingAgent = null;
                    card.classList.remove('is-dragging');
                    rootEl?.querySelectorAll('.is-drag-over, .is-drop-before, .is-drop-after').forEach(x => {
                        x.classList.remove('is-drag-over', 'is-drop-before', 'is-drop-after');
                    });
                });

                if (insideTier) {
                    card.addEventListener('dragover', (e) => {
                        if (!draggingAgent || draggingAgent === name) return;
                        e.preventDefault();
                        const rect = card.getBoundingClientRect();
                        const isAfter = (e.clientX - rect.left) > rect.width / 2;
                        const row = card.closest('.ztlm-row');
                        row?.querySelectorAll('.is-drop-before, .is-drop-after').forEach(x => {
                            if (x !== card) x.classList.remove('is-drop-before', 'is-drop-after');
                        });
                        card.classList.toggle('is-drop-after', isAfter);
                        card.classList.toggle('is-drop-before', !isAfter);
                    });
                    card.addEventListener('dragleave', () => {
                        card.classList.remove('is-drop-before', 'is-drop-after');
                    });
                }
            });
        }

        function renderQuickBar() {
            const bar = document.getElementById('ztlm-quickbar');
            if (!bar) return;
            rootEl?.classList.toggle('has-quickbar', !!selectedAgent);
            if (!selectedAgent) {
                bar.classList.remove('active');
                return;
            }
            const lang = getLang();
            const t = T();
            const disp = B()?.displayName?.(selectedAgent, lang) || selectedAgent;
            const loc = getAgentLocation(selectedAgent);
            const curTier = loc.tierId !== '__pool__' ? state.tiers.find(x => x.id === loc.tierId) : null;
            const atStart = !curTier || loc.index <= 0;
            const atEnd = !curTier || loc.index >= curTier.items.length - 1;

            bar.innerHTML = `
                <div class="ztlm-qb-who">
                    <img src="assets/Agents/${encodeURIComponent(selectedAgent)}.webp" alt="">
                    <span>${esc(disp)}</span>
                </div>
                <div class="ztlm-qb-tiers">
                    ${state.tiers.map(tr => {
                        const isCur = loc.tierId === tr.id;
                        return `
                        <button type="button" class="ztlm-qb-tbtn ${isCur ? 'is-current' : ''}" data-qb-tier="${esc(tr.id)}" style="--tier-col:${tr.color};" ${isCur ? 'disabled aria-current="true"' : ''}>
                            ${esc(tr.label)}
                        </button>`;
                    }).join('')}
                    ${loc.tierId !== '__pool__' ? `
                        <button type="button" class="ztlm-qb-tbtn is-pool" data-qb-shift="-1" title="←" ${atStart ? 'disabled' : ''}>←</button>
                        <button type="button" class="ztlm-qb-tbtn is-pool" data-qb-shift="1" title="→" ${atEnd ? 'disabled' : ''}>→</button>
                        <button type="button" class="ztlm-qb-tbtn is-pool" data-qb-tier="__pool__">${t.sendPool}</button>
                    ` : ''}
                </div>
                <button type="button" class="ztlm-qb-close" id="ztlm-qb-close" aria-label="Close">✕</button>
            `;

            bar.classList.add('active');

            bar.querySelectorAll('[data-qb-tier]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const tid = btn.getAttribute('data-qb-tier');
                    const ag = selectedAgent;
                    selectedAgent = null;
                    moveAgent(ag, tid);
                });
            });

            bar.querySelectorAll('[data-qb-shift]').forEach(btn => {
                btn.addEventListener('click', () => {
                    shiftSelectedInTier(parseInt(btn.getAttribute('data-qb-shift'), 10));
                });
            });

            document.getElementById('ztlm-qb-close')?.addEventListener('click', () => {
                selectedAgent = null;
                renderDynamic();
            });
        }

        function copyAsProxyQGJson() {
            const entriesMap = new Map((B()?.getEntries?.() || []).map(e => [e.name, e]));
            const rankings = {};
            state.tiers.forEach((tr, idx) => {
                const tierCode = (tr.label || '').trim() || `T${idx + 1}`;
                tr.items.forEach(name => {
                    const orig = entriesMap.get(name);
                    const hasTags = !!(orig && Array.isArray(orig.tags) && orig.tags.length > 0);
                    const hasNote = !!(orig && orig.note);
                    if (hasTags || hasNote) {
                        const entryObj = { tier: tierCode };
                        if (hasTags) entryObj.tags = orig.tags;
                        if (hasNote) entryObj.note = orig.note;
                        rankings[name] = entryObj;
                    } else {
                        rankings[name] = tierCode;
                    }
                });
            });
            if (Object.keys(rankings).length === 0) {
                showToast(T().toastEmptyExport);
                return;
            }
            const payload = JSON.stringify({
                _guide: 'Codes valides : APEX, S+, S, A, B, C | Format simple : "Anby": "C" | Format avancé : { "tier": "S+", "tags": ["NEW","BETA","UP","DOWN","EXPERT","P6","M6","M2"], "note": { "fr": "...", "en": "..." } }',
                meta: { patch: B()?.getMeta?.()?.patch || '3.4 • P1', updated: new Date().toISOString().slice(0, 10) },
                rankings
            }, null, 2);

            const onOk = () => showToast(T().toastJsonOk);
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(payload).then(onOk).catch(() => fallbackCopy(payload, onOk));
            } else {
                fallbackCopy(payload, onOk);
            }
        }

        function fallbackCopy(txt, cb) {
            const ta = document.createElement('textarea');
            ta.value = txt;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); cb(); } catch (e) {}
            ta.remove();
        }

        // Export PNG HD 100% natif (Canvas 2D, sans librairie externe)
        function roundedRectPath(ctx, x, y, w, h, r) {
            const rad = Math.min(r, w / 2, h / 2);
            ctx.beginPath();
            ctx.moveTo(x + rad, y);
            ctx.lineTo(x + w - rad, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
            ctx.lineTo(x + w, y + h - rad);
            ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
            ctx.lineTo(x + rad, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
            ctx.lineTo(x, y + rad);
            ctx.quadraticCurveTo(x, y, x + rad, y);
            ctx.closePath();
        }

        function beveledCardPath(ctx, x, y, w, h, r, cut) {
            const rad = Math.min(r, w / 2, h / 2);
            const bev = Math.min(cut, w / 2, h / 2);
            ctx.beginPath();
            ctx.moveTo(x + rad, y);
            ctx.lineTo(x + w - rad, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
            ctx.lineTo(x + w, y + h - bev);
            ctx.lineTo(x + w - bev, y + h);
            ctx.lineTo(x + rad, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
            ctx.lineTo(x, y + rad);
            ctx.quadraticCurveTo(x, y, x + rad, y);
            ctx.closePath();
        }

        function fitText(ctx, text, maxW) {
            const str = String(text || '');
            if (ctx.measureText(str).width <= maxW) return str;
            let lo = 0, hi = str.length;
            while (lo < hi) {
                const mid = (lo + hi + 1) >> 1;
                if (ctx.measureText(str.slice(0, mid) + '…').width <= maxW) lo = mid;
                else hi = mid - 1;
            }
            return str.slice(0, Math.max(1, lo)) + '…';
        }

        function loadImageSafe(src) {
            return new Promise((resolve) => {
                const img = new Image();
                const timer = setTimeout(() => resolve(null), 5000);
                img.onload = () => { clearTimeout(timer); resolve(img); };
                img.onerror = () => { clearTimeout(timer); resolve(null); };
                img.src = src;
            });
        }

        async function exportAsPNG() {
            const activeTiers = state.tiers.filter(tr => tr.items.length > 0);
            if (activeTiers.length === 0) {
                showToast(T().toastEmptyExport);
                return;
            }
            const btn = document.getElementById('ztlm-btn-png');
            const prevBtnHtml = btn ? btn.innerHTML : '';
            if (btn) {
                btn.disabled = true;
                btn.textContent = T().exporting;
            }

            try {
                if (document.fonts && document.fonts.ready) {
                    try { await document.fonts.ready; } catch (_) {}
                }
                const lang = getLang();
                const entriesMap = new Map((B()?.getEntries?.() || []).map(e => [e.name, e]));
                const elemMeta = B()?.getElemMeta?.() || {};
                const W = 1520;
                const PAD = 28;
                const MONO_W = 190;
                const CARD_W = 114;
                const CARD_H = 122;
                const GAP = 10;
                const ROW_PAD = 14;
                const PER_ROW = Math.floor((W - PAD * 2 - MONO_W - ROW_PAD * 2 + GAP) / (CARD_W + GAP));

                const rowMetrics = activeTiers.map(tr => {
                    const lines = Math.max(1, Math.ceil(tr.items.length / PER_ROW));
                    const h = Math.max(150, ROW_PAD * 2 + lines * CARD_H + (lines - 1) * GAP);
                    return { tier: tr, h };
                });

                const HEAD_H = 88;
                const FOOT_H = 44;
                const totalH = HEAD_H + rowMetrics.reduce((a, r) => a + r.h + 14, 0) + FOOT_H;

                const canvas = document.createElement('canvas');
                canvas.width = W;
                canvas.height = totalH;
                const ctx = canvas.getContext('2d');

                // Fond sombre ZZZ + texture grille discrète
                const bgGrad = ctx.createLinearGradient(0, 0, W, totalH);
                bgGrad.addColorStop(0, '#0b0c12');
                bgGrad.addColorStop(1, '#060609');
                ctx.fillStyle = bgGrad;
                ctx.fillRect(0, 0, W, totalH);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
                ctx.lineWidth = 1;
                for (let gx = 0; gx < W; gx += 36) {
                    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, totalH); ctx.stroke();
                }
                for (let gy = 0; gy < totalH; gy += 36) {
                    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
                }

                // Liseré néon sous l'en-tête
                const sepGrad = ctx.createLinearGradient(PAD, 0, W - PAD, 0);
                sepGrad.addColorStop(0, 'rgba(215, 247, 12, 0)');
                sepGrad.addColorStop(0.35, 'rgba(215, 247, 12, 0.5)');
                sepGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.42)');
                sepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = sepGrad;
                ctx.fillRect(PAD, HEAD_H - 14, W - PAD * 2, 1.5);

                // En-tête
                ctx.save();
                ctx.translate(PAD + 8, 24);
                ctx.transform(1, 0, -0.24, 1, 0, 0);
                ctx.fillStyle = '#d7f70c';
                ctx.fillRect(0, 0, 74, 34);
                ctx.restore();

                ctx.fillStyle = '#050507';
                ctx.font = 'italic 900 20px Montserrat, sans-serif';
                ctx.fillText('ZZZ', PAD + 22, 48);

                const titleTxt = (state.title || T().defaultTitle).toUpperCase();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'italic 900 28px Montserrat, sans-serif';
                ctx.fillText(fitText(ctx, titleTxt, W - PAD * 2 - 430), PAD + 98, 50);

                const patchLabel = `PATCH ${B()?.getMeta?.()?.patch || '3.4 • P1'}  •  PROXYQG.GITHUB.IO`;
                ctx.fillStyle = '#a1a1aa';
                ctx.font = '800 13px monospace';
                ctx.textAlign = 'right';
                ctx.fillText(patchLabel, W - PAD, 46);
                ctx.textAlign = 'left';

                // Chargement parallèle des portraits nécessaires
                const uniqueNames = [...new Set(activeTiers.flatMap(tr => tr.items))];
                const loadedPairs = await Promise.all(
                    uniqueNames.map(async n => [n, await loadImageSafe(`assets/Agents/${encodeURIComponent(n)}.webp`)])
                );
                const imgMap = new Map(loadedPairs);

                let y = HEAD_H;
                for (const rm of rowMetrics) {
                    const tr = rm.tier;
                    const rowH = rm.h;

                    // Boîte du palier
                    ctx.save();
                    roundedRectPath(ctx, PAD, y, W - PAD * 2, rowH, 16);
                    ctx.fillStyle = '#11121b';
                    ctx.fill();
                    ctx.lineWidth = 2;
                    ctx.strokeStyle = tr.color + '66';
                    ctx.stroke();
                    ctx.clip();

                    // Fond monolithe gauche
                    const mGrad = ctx.createLinearGradient(PAD, y, PAD + MONO_W, y + rowH);
                    mGrad.addColorStop(0, tr.color + '38');
                    mGrad.addColorStop(1, '#0a0b10');
                    ctx.fillStyle = mGrad;
                    ctx.fillRect(PAD, y, MONO_W, rowH);

                    // Barre néon gauche
                    ctx.fillStyle = tr.color;
                    ctx.fillRect(PAD, y, 5, rowH);

                    // Séparateur monolithe
                    ctx.fillStyle = tr.color + '44';
                    ctx.fillRect(PAD + MONO_W, y, 1, rowH);

                    // Libellé du palier
                    ctx.fillStyle = tr.color;
                    ctx.font = 'italic 900 32px Montserrat, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    const safeTierLbl = ((tr.label || '').trim() || `T${activeTiers.indexOf(tr) + 1}`).toUpperCase();
                    ctx.fillText(fitText(ctx, safeTierLbl, MONO_W - 24), PAD + MONO_W / 2, y + rowH / 2 - 10);

                    const badgeTxt = `${tr.items.length} ${tr.items.length <= 1 ? 'AGENT' : 'AGENTS'}`;
                    ctx.font = '900 10.5px Montserrat, monospace';
                    const bW = Math.min(MONO_W - 36, Math.max(76, ctx.measureText(badgeTxt).width + 22));
                    const bH = 22;
                    const bX = PAD + (MONO_W - bW) / 2;
                    const bY = y + rowH / 2 + 12;
                    roundedRectPath(ctx, bX, bY, bW, bH, 7);
                    ctx.fillStyle = 'rgba(6, 7, 11, 0.78)';
                    ctx.fill();
                    ctx.lineWidth = 1.2;
                    ctx.strokeStyle = tr.color + '77';
                    ctx.stroke();
                    ctx.fillStyle = '#f4f4f5';
                    ctx.fillText(badgeTxt, PAD + MONO_W / 2, bY + bH / 2 + 0.5);
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'alphabetic';

                    // Cartes agents
                    const startX = PAD + MONO_W + ROW_PAD;
                    const startY = y + ROW_PAD;
                    tr.items.forEach((name, idx) => {
                        const col = idx % PER_ROW;
                        const row = Math.floor(idx / PER_ROW);
                        const cx = startX + col * (CARD_W + GAP);
                        const cy = startY + row * (CARD_H + GAP);
                        const img = imgMap.get(name);

                        ctx.save();
                        beveledCardPath(ctx, cx, cy, CARD_W, CARD_H, 11, 13);
                        ctx.fillStyle = '#181924';
                        ctx.fill();
                        ctx.clip();

                        if (img) {
                            const iw = img.naturalWidth || img.width;
                            const ih = img.naturalHeight || img.height;
                            const sc = Math.max(CARD_W / iw, CARD_H / ih);
                            const sw = CARD_W / sc;
                            const sh = CARD_H / sc;
                            ctx.drawImage(img, (iw - sw) / 2, 0, sw, sh, cx, cy, CARD_W, CARD_H);
                        }

                        const vGrad = ctx.createLinearGradient(0, cy + CARD_H * 0.55, 0, cy + CARD_H);
                        vGrad.addColorStop(0, 'rgba(6,7,11,0)');
                        vGrad.addColorStop(1, 'rgba(6,7,11,0.95)');
                        ctx.fillStyle = vGrad;
                        ctx.fillRect(cx, cy, CARD_W, CARD_H);

                        const disp = (B()?.displayName?.(name, lang) || name).toUpperCase();
                        ctx.fillStyle = '#ffffff';
                        ctx.font = 'italic 900 10.5px Montserrat, sans-serif';
                        ctx.fillText(fitText(ctx, disp, CARD_W - 18), cx + 6, cy + CARD_H - 7);
                        ctx.restore();

                        const agEntry = entriesMap.get(name);
                        const elCol = (agEntry && elemMeta[agEntry.element]?.color) || '#343648';
                        beveledCardPath(ctx, cx, cy, CARD_W, CARD_H, 11, 13);
                        ctx.lineWidth = 1.8;
                        ctx.strokeStyle = elCol + 'b3';
                        ctx.stroke();
                    });

                    ctx.restore();
                    y += rowH + 14;
                }

                // Pied de page
                ctx.fillStyle = '#52525b';
                ctx.font = '700 12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(T().pngFooter, W / 2, totalH - 18);

                const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
                if (!blob) {
                    showToast(T().toastPngErr);
                    return;
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `ProxyQG_TierList_${new Date().toISOString().slice(0, 10)}.png`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 1500);
                showToast(T().toastPngOk);
            } catch (e) {
                showToast(T().toastPngErr);
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = prevBtnHtml;
                }
            }
        }

        function openMaker() {
            state = loadSavedState();
            undoStack = [];
            lastPlacedAgent = null;
            selectedAgent = null;
            renderShell(false);
            rootEl.classList.add('is-entering');
            clearTimeout(enterTimer);
            enterTimer = setTimeout(() => rootEl?.classList.remove('is-entering'), 460);
            renderDynamic();
            if (!window.history.state?.tierListMaker) {
                try { window.history.pushState({ tierListOpen: true, tierListMaker: true }, '', window.location.href); } catch (e) {}
            }
            rootEl.classList.add('visible');
        }

        function resetArmedButtons() {
            if (clearArmed) {
                clearArmed = false;
                clearTimeout(clearTimer);
                const cBtn = document.getElementById('ztlm-btn-clear');
                if (cBtn) {
                    cBtn.classList.remove('is-armed');
                    cBtn.textContent = T().clearAll;
                }
            }
            if (presetArmed) {
                presetArmed = false;
                clearTimeout(presetTimer);
                const pBtn = document.getElementById('ztlm-btn-preset');
                if (pBtn) {
                    pBtn.classList.remove('is-armed');
                    pBtn.innerHTML = `<span class="ztlm-lbl-desk">${T().loadOfficial}</span><span class="ztlm-lbl-mob">${T().loadOfficialShort}</span>`;
                }
            }
        }

        function closeMaker(fromPop = false) {
            if (!rootEl || !rootEl.classList.contains('visible')) return;
            resetArmedButtons();
            selectedAgent = null;
            renderQuickBar();
            rootEl.classList.remove('visible');
            if (!fromPop && window.history.state?.tierListMaker) {
                try { window.history.back(); } catch (e) {}
            }
        }

        function handleStudioKey(e) {
            if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                e.stopImmediatePropagation();
                undoLastAction();
                return;
            }
            if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                e.stopImmediatePropagation();
                document.getElementById('ztlm-pool-search')?.focus();
                return;
            }
            if (e.key === 'f' || e.key === 'F') {
                e.stopImmediatePropagation();
                return;
            }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.stopImmediatePropagation();
                if (selectedAgent) {
                    e.preventDefault();
                    shiftSelectedInTier(e.key === 'ArrowLeft' ? -1 : 1);
                }
                return;
            }
            if (!selectedAgent) return;
            if (/^[1-9]$/.test(e.key)) {
                const idx = parseInt(e.key, 10) - 1;
                if (state.tiers[idx]) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    const ag = selectedAgent;
                    selectedAgent = null;
                    moveAgent(ag, state.tiers[idx].id);
                }
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                e.stopImmediatePropagation();
                const ag = selectedAgent;
                selectedAgent = null;
                moveAgent(ag, '__pool__');
            }
        }

        window.addEventListener('resize', () => {
            if (!rootEl || !rootEl.classList.contains('visible') || resizeTicking) return;
            resizeTicking = true;
            requestAnimationFrame(() => {
                updatePoolFade();
                resizeTicking = false;
            });
        }, { passive: true });

        window.ZZZTierListMaker = {
            open: openMaker,
            close: closeMaker,
            isOpen: () => !!(rootEl && rootEl.classList.contains('visible')),
            handleKey: handleStudioKey,
            handleEscape: () => {
                if (selectedAgent) {
                    selectedAgent = null;
                    renderDynamic();
                } else {
                    closeMaker(false);
                }
            },
            onLangChange: () => {
                if (rootEl && rootEl.classList.contains('visible')) {
                    resetArmedButtons();
                    renderShell(true);
                    renderDynamic();
                }
            }
        };
    } catch (err) {
        console.error('[ProxyQG TierList Maker] Erreur isolée :', err);
    }
})();
