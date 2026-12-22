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
                importJson: 'Importer',
                importTitle: 'Importer un JSON',
                importDesc: 'Collez un export JSON ProxyQG ou une Tier List partagée pour la charger directement dans le Studio.',
                importPh: '{\n  "rankings": {\n    "Sunbringer": "APEX",\n    ...\n  }\n}',
                importConfirm: 'Charger',
                cancel: 'Annuler',
                toastImportOk: 'Importé : {n} agents classés ✓',
                toastImportErr: 'JSON invalide ou aucun agent reconnu.',
                exportPng: 'Image PNG',
                exportPngShort: 'PNG',
                copyPngTitle: 'Copier l’image PNG (Discord)',
                toastPngCopied: 'Image copiée — Ctrl+V sur Discord ✓',
                toastPngCopyErr: 'Copie d’image bloquée par ce navigateur.',
                exporting: 'Export...',
                hintBadge: 'Astuce',
                autoSave: 'Sauvegarde auto',
                hintDesk: 'Glissez-déposez ou cliquez un agent : <kbd class="ztlm-kbd">1–9</kbd> <kbd class="ztlm-kbd">← → ↑ ↓</kbd> <kbd class="ztlm-kbd">Suppr</kbd> <kbd class="ztlm-kbd">Ctrl+Z</kbd> <kbd class="ztlm-kbd">Ctrl+Y</kbd>',
                hintMob: 'Touchez un agent puis son palier cible.',
                emptyRow: 'Déposez un agent ici ou touchez ce palier',
                addTier: '+ Ajouter un palier',
                poolTitle: 'Réserve d’Agents',
                poolLeft: 'non classés',
                poolAllPlaced: 'Tous les agents sont classés !',
                poolEmptyFilter: 'Aucun agent trouvé dans la réserve.',
                resetPoolFilter: 'Réinitialiser le filtre',
                searchPool: 'Filtrer la réserve...',
                allRoles: 'Tous',
                sendPool: 'Réserve',
                toastLoaded: 'Modèle ProxyQG chargé ✓',
                toastCleared: 'Tier List vidée',
                toastPngOk: 'Image PNG téléchargée ✓',
                toastPngMissing: '⚠ {n} portrait(s) manquant(s) : relance l’export',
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
                redoTitle: 'Rétablir (Ctrl+Y)',
                toastUndo: 'Action annulée ↶',
                toastRedo: 'Action rétablie ↷',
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
                importJson: 'Import',
                importTitle: 'Import JSON',
                importDesc: 'Paste a ProxyQG JSON export or a shared Tier List to load it straight into the Studio.',
                importPh: '{\n  "rankings": {\n    "Sunbringer": "APEX",\n    ...\n  }\n}',
                importConfirm: 'Load',
                cancel: 'Cancel',
                toastImportOk: 'Imported: {n} agents ranked ✓',
                toastImportErr: 'Invalid JSON or no recognized agents.',
                exportPng: 'Save PNG',
                exportPngShort: 'PNG',
                copyPngTitle: 'Copy PNG image (Discord)',
                toastPngCopied: 'Image copied — paste on Discord ✓',
                toastPngCopyErr: 'Image copy blocked by this browser.',
                exporting: 'Exporting...',
                hintBadge: 'Tip',
                autoSave: 'Auto-saved',
                hintDesk: 'Drag & drop or click an agent: <kbd class="ztlm-kbd">1–9</kbd> <kbd class="ztlm-kbd">← → ↑ ↓</kbd> <kbd class="ztlm-kbd">Del</kbd> <kbd class="ztlm-kbd">Ctrl+Z</kbd> <kbd class="ztlm-kbd">Y</kbd>',
                hintMob: 'Tap an agent, then tap its target tier.',
                emptyRow: 'Drop an agent here or tap this tier',
                addTier: '+ Add Tier',
                poolTitle: 'Unranked Pool',
                poolLeft: 'remaining',
                poolAllPlaced: 'All agents have been ranked!',
                poolEmptyFilter: 'No agents match in pool.',
                resetPoolFilter: 'Reset filter',
                searchPool: 'Filter pool...',
                allRoles: 'All',
                sendPool: 'Pool',
                toastLoaded: 'ProxyQG preset loaded ✓',
                toastCleared: 'Tier List cleared',
                toastPngOk: 'PNG image downloaded ✓',
                toastPngMissing: '⚠ {n} portrait(s) missing: export again',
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
                redoTitle: 'Redo (Ctrl+Y)',
                toastUndo: 'Action undone ↶',
                toastRedo: 'Action redone ↷',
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
        let dropTarget = null;
        let poolSearch = '';
        let poolRole = 'all';
        let clearArmed = false;
        let clearTimer = null;
        let presetArmed = false;
        let presetTimer = null;
        let toastTimer = null;
        let shellLang = null;
        let undoStack = [];
        let redoStack = [];
        let lastPlacedAgent = null;
        let enterTimer = null;
        let resizeTicking = false;
        let colorUndoTierId = null;
        let labelUndoTierId = null;
        let dragScrollSpeed = 0;
        let dragScrollRaf = null;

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

        function canCopyPngToClipboard() {
            return typeof ClipboardItem !== 'undefined' && !!(navigator.clipboard && navigator.clipboard.write);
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

        // Texte noir ou blanc selon la luminosité de la couleur du palier
        function inkFor(hex) {
            const v = parseInt(String(hex).slice(1), 16);
            const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
            const lum = 0.2126 * lin(v >> 16) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
            return lum > 0.179 ? '#050507' : '#ffffff';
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
            const redoBtn = document.getElementById('ztlm-btn-redo');
            if (redoBtn) redoBtn.disabled = redoStack.length === 0;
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
            redoStack = [];
            syncActionBtns();
        }

        // Animation FLIP pure GPU pour glisser cartes voisines et paliers sans téléportation
        function runWithFLIP(updateFn, animateRows = false) {
            const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const slot = document.getElementById('ztlm-rows-slot');
            if (reduced || !slot) {
                updateFn();
                return;
            }
            const cardRects = new Map();
            slot.querySelectorAll('.ztlm-card[data-m-agent]').forEach(el => {
                cardRects.set(el.getAttribute('data-m-agent'), el.getBoundingClientRect());
            });
            const rowRects = new Map();
            if (animateRows) {
                slot.querySelectorAll('.ztlm-row[data-mtier]').forEach(el => {
                    rowRects.set(el.getAttribute('data-mtier'), el.getBoundingClientRect());
                });
            }

            updateFn();

            const toAnimate = [];
            if (animateRows) {
                slot.querySelectorAll('.ztlm-row[data-mtier]').forEach(el => {
                    const prev = rowRects.get(el.getAttribute('data-mtier'));
                    if (!prev) return;
                    const dy = prev.top - el.getBoundingClientRect().top;
                    if (Math.abs(dy) > 1) {
                        el.style.transition = 'none';
                        el.style.transform = `translate3d(0, ${dy}px, 0)`;
                        toAnimate.push(el);
                    }
                });
            }
            slot.querySelectorAll('.ztlm-card[data-m-agent]').forEach(el => {
                const prev = cardRects.get(el.getAttribute('data-m-agent'));
                if (!prev) return;
                const next = el.getBoundingClientRect();
                const dx = prev.left - next.left;
                const dy = prev.top - next.top;
                if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
                    el.classList.remove('is-just-placed');
                    el.style.transition = 'none';
                    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
                    toAnimate.push(el);
                }
            });

            if (toAnimate.length === 0) return;
            void slot.offsetWidth;
            requestAnimationFrame(() => {
                toAnimate.forEach(el => {
                    el.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
                    el.style.transform = '';
                    const cleanup = () => { el.style.transition = ''; };
                    el.addEventListener('transitionend', cleanup, { once: true });
                    setTimeout(cleanup, 280);
                });
            });
        }

        function undoLastAction() {
            if (undoStack.length === 0) return;
            redoStack.push(cloneState(state));
            state = undoStack.pop();
            selectedAgent = null;
            persistState();
            const ti = document.getElementById('ztlm-title-inp');
            if (ti) ti.value = state.title || '';
            runWithFLIP(renderDynamic, true);
            showToast(T().toastUndo);
        }

        function redoLastAction() {
            if (redoStack.length === 0) return;
            undoStack.push(cloneState(state));
            state = redoStack.pop();
            selectedAgent = null;
            persistState();
            const ti = document.getElementById('ztlm-title-inp');
            if (ti) ti.value = state.title || '';
            runWithFLIP(renderDynamic, true);
            showToast(T().toastRedo);
        }

        function announceIfHidden(agentName, tierId) {
            const tr = state.tiers.find(x => x.id === tierId);
            const body = document.getElementById('ztlm-body-scroll');
            const row = [...document.querySelectorAll('#ztlm-rows-slot .ztlm-row')].find(r => r.getAttribute('data-mtier') === tierId);
            if (!tr || !body || !row) return;
            const view = body.getBoundingClientRect();
            const r = row.getBoundingClientRect();
            if (r.bottom > view.top + 40 && r.top < view.bottom - 40) return;
            showToast(`${B()?.displayName?.(agentName, getLang()) || agentName} → ${tr.label}`);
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
            redoStack = [];
            lastPlacedAgent = agentName;
            persistState();
            runWithFLIP(renderDynamic, false);
            announceIfHidden(agentName, targetTierId);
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
            runWithFLIP(renderDynamic, false);
        }

        function moveSelectedVertical(delta) {
            if (!selectedAgent) return;
            const loc = getAgentLocation(selectedAgent);
            if (loc.tierId === '__pool__') return;
            const curRowIdx = state.tiers.findIndex(t => t.id === loc.tierId);
            if (curRowIdx === -1) return;
            const nextRowIdx = curRowIdx + delta;
            if (nextRowIdx < 0 || nextRowIdx >= state.tiers.length) return;
            const targetTier = state.tiers[nextRowIdx];
            pushUndo();
            state.tiers[curRowIdx].items.splice(loc.index, 1);
            const insertPos = Math.min(loc.index, targetTier.items.length);
            targetTier.items.splice(insertPos, 0, selectedAgent);
            lastPlacedAgent = selectedAgent;
            persistState();
            runWithFLIP(renderDynamic, false);
        }

        function resetPoolFilters() {
            poolSearch = '';
            poolRole = 'all';
            const poolInp = document.getElementById('ztlm-pool-search');
            const poolClr = document.getElementById('ztlm-pool-clear');
            if (poolInp) poolInp.value = '';
            poolClr?.classList.remove('visible');
            rootEl?.querySelectorAll('[data-mrole]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-mrole') === 'all');
            });
            renderPoolOnly();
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

        function stepDragScroll() {
            const body = document.getElementById('ztlm-body-scroll');
            if (!draggingAgent || !body || dragScrollSpeed === 0) {
                dragScrollRaf = null;
                return;
            }
            body.scrollTop += dragScrollSpeed;
            dragScrollRaf = requestAnimationFrame(stepDragScroll);
        }

        function updateDragAutoScroll(clientY) {
            const body = document.getElementById('ztlm-body-scroll');
            if (!draggingAgent || !body) {
                stopDragAutoScroll();
                return;
            }
            const r = body.getBoundingClientRect();
            const EDGE = 76;
            if (clientY < r.top + EDGE) {
                const ratio = Math.max(0, Math.min(1, (r.top + EDGE - clientY) / EDGE));
                dragScrollSpeed = -Math.ceil(4 + ratio * 14);
            } else if (clientY > r.bottom - EDGE) {
                const ratio = Math.max(0, Math.min(1, (clientY - (r.bottom - EDGE)) / EDGE));
                dragScrollSpeed = Math.ceil(4 + ratio * 14);
            } else {
                dragScrollSpeed = 0;
            }
            if (dragScrollSpeed !== 0 && !dragScrollRaf) {
                dragScrollRaf = requestAnimationFrame(stepDragScroll);
            }
        }

        function stopDragAutoScroll() {
            dragScrollSpeed = 0;
            if (dragScrollRaf) {
                cancelAnimationFrame(dragScrollRaf);
                dragScrollRaf = null;
            }
        }

        function isImportOpen() {
            return !!document.getElementById('ztlm-import-modal')?.classList.contains('active');
        }

        function openImportModal() {
            const m = document.getElementById('ztlm-import-modal');
            const ta = document.getElementById('ztlm-import-area');
            if (!m) return;
            if (ta) ta.value = '';
            m.classList.add('active');
            setTimeout(() => ta?.focus(), 60);
        }

        function closeImportModal() {
            const m = document.getElementById('ztlm-import-modal');
            if (!m || !m.classList.contains('active')) return;
            m.classList.remove('active');
            if (document.activeElement && m.contains(document.activeElement)) {
                document.activeElement.blur();
            }
        }

        function applyImportedJson() {
            const ta = document.getElementById('ztlm-import-area');
            const raw = (ta?.value || '').trim();
            if (!raw) {
                showToast(T().toastImportErr);
                return;
            }
            let parsed = null;
            try { parsed = JSON.parse(raw); } catch (e) {
                showToast(T().toastImportErr);
                return;
            }
            if (!parsed || typeof parsed !== 'object') {
                showToast(T().toastImportErr);
                return;
            }

            const entries = B()?.getEntries?.() || [];
            const nameLookup = new Map();
            entries.forEach(e => {
                nameLookup.set(e.name.toLowerCase(), e.name);
                const frN = B()?.displayName?.(e.name, 'fr');
                const enN = B()?.displayName?.(e.name, 'en');
                if (frN) nameLookup.set(frN.toLowerCase(), e.name);
                if (enN) nameLookup.set(enN.toLowerCase(), e.name);
            });

            const defs = B()?.getTierDefs?.() || [];
            const colorByLabel = new Map(defs.map(d => [d.code.toUpperCase(), d.color]));
            const stamp = Date.now().toString(36);
            const seen = new Set();
            let nextTiers = [];
            let nextTitle = state.title;

            if (Array.isArray(parsed.tiers) && parsed.tiers.length > 0) {
                if (typeof parsed.title === 'string') nextTitle = parsed.title.slice(0, 42);
                nextTiers = parsed.tiers.slice(0, 10).map((tr, i) => ({
                    id: `t_${stamp}_${i}`,
                    label: String(tr.label || `T${i + 1}`).trim().slice(0, 14) || `T${i + 1}`,
                    color: /^#[0-9a-f]{6}$/i.test(tr.color) ? tr.color : (colorByLabel.get(String(tr.label || '').toUpperCase()) || COLOR_PALETTE[i % COLOR_PALETTE.length]),
                    items: Array.isArray(tr.items)
                        ? tr.items.map(n => nameLookup.get(String(n || '').trim().toLowerCase())).filter(n => n && !seen.has(n) && (seen.add(n), true))
                        : []
                }));
            } else {
                const srcRankings = (parsed.rankings && typeof parsed.rankings === 'object') ? parsed.rankings : parsed;
                const stdSet = new Set(defs.map(d => d.code.toUpperCase()));
                const foundByKey = new Map();

                Object.entries(srcRankings).forEach(([rawName, rawVal]) => {
                    const canon = nameLookup.get(String(rawName || '').trim().toLowerCase());
                    if (!canon || seen.has(canon)) return;
                    let code = '';
                    if (typeof rawVal === 'string') code = rawVal.trim();
                    else if (rawVal && typeof rawVal === 'object' && typeof rawVal.tier === 'string') code = rawVal.tier.trim();
                    if (!code) return;
                    if (code.toUpperCase() === 'EX') code = 'S+';
                    const key = code.toUpperCase();
                    if (!foundByKey.has(key)) {
                        if (foundByKey.size >= 10) return;
                        foundByKey.set(key, { label: code.slice(0, 14), items: [] });
                    }
                    seen.add(canon);
                    foundByKey.get(key).items.push(canon);
                });

                const allStandard = foundByKey.size > 0 && [...foundByKey.keys()].every(k => stdSet.has(k));
                if (allStandard && defs.length > 0) {
                    nextTiers = defs.map((d, i) => ({
                        id: `t_${i}`,
                        label: d.code,
                        color: d.color,
                        items: foundByKey.get(d.code.toUpperCase())?.items || []
                    }));
                } else {
                    let idx = 0;
                    foundByKey.forEach((data, key) => {
                        nextTiers.push({
                            id: `t_${stamp}_${idx}`,
                            label: data.label,
                            color: colorByLabel.get(key) || COLOR_PALETTE[idx % COLOR_PALETTE.length],
                            items: data.items
                        });
                        idx++;
                    });
                }
            }

            if (seen.size === 0 || nextTiers.length === 0) {
                showToast(T().toastImportErr);
                return;
            }
            if (nextTiers.length === 1) {
                nextTiers.push({ id: `t_${stamp}_1`, label: 'T2', color: COLOR_PALETTE[1 % COLOR_PALETTE.length], items: [] });
            }

            pushUndo();
            state.title = nextTitle;
            state.tiers = nextTiers;
            selectedAgent = null;
            const ti = document.getElementById('ztlm-title-inp');
            if (ti) ti.value = state.title || '';
            persistState();
            closeImportModal();
            renderDynamic();
            showToast(T().toastImportOk.replace('{n}', seen.size));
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
            const showCopyPng = canCopyPngToClipboard();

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
                        <button type="button" class="ztlm-btn is-icon" id="ztlm-btn-redo" title="${esc(t.redoTitle)}" aria-label="${esc(t.redoTitle)}" ${redoStack.length === 0 ? 'disabled' : ''}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/></svg>
                        </button>
                        <span class="ztlm-top-sep" aria-hidden="true"></span>
                        <button type="button" class="ztlm-btn" id="ztlm-btn-preset" title="${esc(t.loadOfficial)}">
                            <span class="ztlm-lbl-desk">${t.loadOfficial}</span>
                            <span class="ztlm-lbl-mob">${t.loadOfficialShort}</span>
                        </button>
                        <button type="button" class="ztlm-btn is-danger" id="ztlm-btn-clear" ${!hasAnyPlaced ? 'disabled' : ''}>${t.clearAll}</button>
                        <span class="ztlm-top-sep" aria-hidden="true"></span>
                        <button type="button" class="ztlm-btn is-icon" id="ztlm-btn-import" title="${esc(t.importTitle)}" aria-label="${esc(t.importTitle)}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        </button>
                        <button type="button" class="ztlm-btn" id="ztlm-btn-json" title="${esc(t.jsonTitle)}">${t.copyJson}</button>
                        ${showCopyPng ? `
                        <button type="button" class="ztlm-btn is-icon" id="ztlm-btn-copy-png" title="${esc(t.copyPngTitle)}" aria-label="${esc(t.copyPngTitle)}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        </button>` : ''}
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
                                    <div class="ztlm-hint-main">
                                        <span class="ztlm-hint-tag"><span>${t.hintBadge}</span></span>
                                        <span class="ztlm-hint-desk">${t.hintDesk}</span>
                                        <span class="ztlm-hint-mob">${t.hintMob}</span>
                                    </div>
                                    <span class="ztlm-autosave-pill">
                                        <span class="ztlm-autosave-dot" aria-hidden="true"></span>
                                        <span>${t.autoSave}</span>
                                    </span>
                                </div>
                                <div class="ztlm-rows" id="ztlm-rows-slot"></div>
                                <button type="button" class="ztlm-add-tier-btn" id="ztlm-add-tier">${t.addTier}</button>
                            </div>

                            <section class="ztlm-pool-card" id="ztlm-pool-drop">
                                <div class="ztlm-pool-head">
                                    <span class="ztlm-pool-title">${t.poolTitle}</span>
                                    <div class="ztlm-pool-badge" id="ztlm-pool-count"></div>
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

                <div class="ztlm-import-backdrop" id="ztlm-import-modal" role="dialog" aria-modal="true" aria-labelledby="ztlm-import-title">
                    <div class="ztlm-import-box">
                        <div class="ztlm-import-head">
                            <h3 class="ztlm-import-title" id="ztlm-import-title">${t.importTitle}</h3>
                            <button type="button" class="ztlm-qb-close" id="ztlm-import-x" aria-label="Close">✕</button>
                        </div>
                        <p class="ztlm-import-desc">${t.importDesc}</p>
                        <textarea id="ztlm-import-area" name="import_json" class="ztlm-import-area custom-scrollbar" spellcheck="false" placeholder="${esc(t.importPh)}"></textarea>
                        <div class="ztlm-import-actions">
                            <button type="button" class="ztlm-btn" id="ztlm-import-cancel">${t.cancel}</button>
                            <button type="button" class="ztlm-btn is-primary" id="ztlm-import-apply">${t.importConfirm}</button>
                        </div>
                    </div>
                </div>

                <div class="ztlm-quickbar" id="ztlm-quickbar"></div>
                <div class="ztlm-toast" id="ztlm-toast"></div>
            `;

            bindShellEvents();
        }

        function clearDragIndicators() {
            dropTarget = null;
            rootEl?.querySelectorAll('.is-drag-over, .is-drop-before, .is-drop-after').forEach(x => {
                x.classList.remove('is-drag-over', 'is-drop-before', 'is-drop-after');
            });
        }

        function findDropTargetInRow(rowEl, clientX, clientY) {
            const dz = rowEl?.querySelector('.ztlm-row-dropzone');
            if (!dz) return { refName: null, after: false, cardEl: null };
            const cards = [...dz.querySelectorAll('.ztlm-card')].filter(c => c.getAttribute('data-m-agent') !== draggingAgent);
            if (cards.length === 0) return { refName: null, after: false, cardEl: null };

            let bestCard = null;
            let bestScore = Infinity;
            for (const c of cards) {
                const r = c.getBoundingClientRect();
                const dx = clientX < r.left ? r.left - clientX : (clientX > r.right ? clientX - r.right : 0);
                const dy = clientY < r.top ? r.top - clientY : (clientY > r.bottom ? clientY - r.bottom : 0);
                const score = dy * 1000 + dx;
                if (score < bestScore) {
                    bestScore = score;
                    bestCard = c;
                }
            }
            if (!bestCard) return { refName: null, after: false, cardEl: null };
            const rect = bestCard.getBoundingClientRect();
            const after = clientX > rect.left + rect.width / 2;
            return { refName: bestCard.getAttribute('data-m-agent'), after, cardEl: bestCard };
        }

        function bindShellEvents() {
            document.getElementById('ztlm-close-btn')?.addEventListener('click', () => closeMaker(false));
            document.getElementById('ztlm-btn-undo')?.addEventListener('click', undoLastAction);
            document.getElementById('ztlm-btn-redo')?.addEventListener('click', redoLastAction);
            document.getElementById('ztlm-btn-import')?.addEventListener('click', openImportModal);
            document.getElementById('ztlm-btn-json')?.addEventListener('click', copyAsProxyQGJson);
            document.getElementById('ztlm-btn-copy-png')?.addEventListener('click', copyAsPNG);
            document.getElementById('ztlm-btn-png')?.addEventListener('click', exportAsPNG);

            // Modale Import JSON (Ctrl+Entrée valide l'import)
            const impModal = document.getElementById('ztlm-import-modal');
            impModal?.addEventListener('click', (e) => { if (e.target === impModal) closeImportModal(); });
            document.getElementById('ztlm-import-x')?.addEventListener('click', closeImportModal);
            document.getElementById('ztlm-import-cancel')?.addEventListener('click', closeImportModal);
            document.getElementById('ztlm-import-apply')?.addEventListener('click', applyImportedJson);
            document.getElementById('ztlm-import-area')?.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    applyImportedJson();
                }
            });

            const titleInp = document.getElementById('ztlm-title-inp');
            titleInp?.addEventListener('input', (e) => {
                state.title = e.target.value.slice(0, 42);
                persistState();
            });
            titleInp?.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    titleInp.blur();
                }
            });

            document.getElementById('ztlm-btn-preset')?.addEventListener('click', (e) => {
                disarmClear();
                const btn = e.currentTarget;
                const hasPlaced = state.tiers.some(tr => tr.items.length > 0);
                if (hasPlaced && !presetArmed) {
                    presetArmed = true;
                    btn.classList.add('is-armed');
                    btn.innerHTML = `<span class="ztlm-lbl-desk">${T().confirmPreset}</span><span class="ztlm-lbl-mob">${T().confirmShort}</span>`;
                    clearTimeout(presetTimer);
                    presetTimer = setTimeout(disarmPreset, 2600);
                    return;
                }
                disarmPreset();
                loadOfficialPreset();
            });

            document.getElementById('ztlm-btn-clear')?.addEventListener('click', (e) => {
                disarmPreset();
                const btn = e.currentTarget;
                if (!clearArmed) {
                    clearArmed = true;
                    btn.classList.add('is-armed');
                    btn.innerHTML = `<span class="ztlm-lbl-desk">${T().confirmClear}</span><span class="ztlm-lbl-mob">${T().confirmShort}</span>`;
                    clearTimeout(clearTimer);
                    clearTimer = setTimeout(disarmClear, 2600);
                    return;
                }
                disarmClear();
                if (state.tiers.some(tr => tr.items.length > 0)) pushUndo();
                state.tiers.forEach(tr => { tr.items = []; });
                selectedAgent = null;
                persistState();
                renderDynamic();
                showToast(T().toastCleared);
            });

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

            document.getElementById('ztlm-pool-roles')?.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-mrole]');
                if (!btn) return;
                poolRole = btn.getAttribute('data-mrole');
                rootEl.querySelectorAll('[data-mrole]').forEach(b => b.classList.toggle('active', b === btn));
                renderPoolOnly();
            });

            // Auto-scroll + désélection au clic dans le vide
            const bodyScroll = document.getElementById('ztlm-body-scroll');
            bodyScroll?.addEventListener('click', (e) => {
                if (!selectedAgent) return;
                if (e.target.closest('.ztlm-card, .ztlm-row, .ztlm-quickbar, input, button')) return;
                selectedAgent = null;
                renderSelection();
            });
            bodyScroll?.addEventListener('dragover', (e) => {
                if (!draggingAgent) return;
                updateDragAutoScroll(e.clientY);
            });
            bodyScroll?.addEventListener('dragleave', (e) => {
                if (!bodyScroll.contains(e.relatedTarget)) stopDragAutoScroll();
            });
            bodyScroll?.addEventListener('drop', stopDragAutoScroll);

            // Délégation unique : Drag & Drop global sur toutes les cartes (paliers + réserve)
            const onCardDragStart = (e) => {
                const card = e.target.closest('.ztlm-card');
                if (!card) return;
                const name = card.getAttribute('data-m-agent');
                if (!name) return;
                draggingAgent = name;
                if (selectedAgent) {
                    selectedAgent = null;
                    rootEl?.querySelectorAll('.ztlm-card.is-selected').forEach(c => c.classList.remove('is-selected'));
                    rootEl?.querySelectorAll('.ztlm-row.is-tap-target').forEach(r => r.classList.remove('is-tap-target'));
                    renderQuickBar();
                }
                card.classList.add('is-dragging');
                try { e.dataTransfer.setData('text/plain', name); } catch (_) {}
            };

            const onCardDragEnd = (e) => {
                stopDragAutoScroll();
                draggingAgent = null;
                e.target.closest('.ztlm-card')?.classList.remove('is-dragging');
                clearDragIndicators();
            };

            // Délégation unique sur les paliers (#ztlm-rows-slot)
            const rowsSlot = document.getElementById('ztlm-rows-slot');
            rowsSlot?.addEventListener('dragstart', onCardDragStart);
            rowsSlot?.addEventListener('dragend', onCardDragEnd);

            rowsSlot?.addEventListener('click', (e) => {
                const target = e.target;
                if (target.closest('input')) return;

                const upBtn = target.closest('[data-mtier-up]');
                if (upBtn && !upBtn.disabled) {
                    const i = parseInt(upBtn.getAttribute('data-mtier-up'), 10);
                    if (i > 0) {
                        pushUndo();
                        [state.tiers[i - 1], state.tiers[i]] = [state.tiers[i], state.tiers[i - 1]];
                        persistState();
                        runWithFLIP(renderDynamic, true);
                    }
                    return;
                }
                const dnBtn = target.closest('[data-mtier-down]');
                if (dnBtn && !dnBtn.disabled) {
                    const i = parseInt(dnBtn.getAttribute('data-mtier-down'), 10);
                    if (i < state.tiers.length - 1) {
                        pushUndo();
                        [state.tiers[i + 1], state.tiers[i]] = [state.tiers[i], state.tiers[i + 1]];
                        persistState();
                        runWithFLIP(renderDynamic, true);
                    }
                    return;
                }
                const delBtn = target.closest('[data-mtier-del]');
                if (delBtn && !delBtn.disabled) {
                    if (state.tiers.length <= 2) return;
                    pushUndo();
                    const id = delBtn.getAttribute('data-mtier-del');
                    const removed = state.tiers.find(x => x.id === id);
                    const movedBack = removed ? removed.items.length : 0;
                    state.tiers = state.tiers.filter(x => x.id !== id);
                    persistState();
                    runWithFLIP(renderDynamic, true);
                    if (movedBack > 0) {
                        const msg = movedBack === 1 ? T().tierDelOne : T().tierDelMany.replace('{n}', movedBack);
                        showToast(msg);
                    }
                    return;
                }

                const card = target.closest('.ztlm-card');
                if (card) {
                    const name = card.getAttribute('data-m-agent');
                    selectedAgent = selectedAgent === name ? null : name;
                    renderSelection();
                    return;
                }

                const rowEl = target.closest('.ztlm-row');
                if (rowEl && selectedAgent) {
                    const tierId = rowEl.getAttribute('data-mtier');
                    const ag = selectedAgent;
                    selectedAgent = null;
                    moveAgent(ag, tierId);
                }
            });

            rowsSlot?.addEventListener('input', (e) => {
                const lblInp = e.target.closest('[data-mtier-lbl]');
                if (lblInp) {
                    const id = lblInp.getAttribute('data-mtier-lbl');
                    const tr = state.tiers.find(x => x.id === id);
                    const nextVal = lblInp.value.slice(0, 14);
                    if (tr && tr.label !== nextVal) {
                        if (labelUndoTierId !== id) {
                            pushUndo();
                            labelUndoTierId = id;
                        }
                        tr.label = nextVal;
                        persistState();
                        renderQuickBar();
                    }
                    return;
                }
                const colInp = e.target.closest('[data-mtier-col]');
                if (colInp) {
                    const id = colInp.getAttribute('data-mtier-col');
                    const tr = state.tiers.find(x => x.id === id);
                    if (tr && tr.color !== colInp.value) {
                        if (colorUndoTierId !== id) {
                            pushUndo();
                            colorUndoTierId = id;
                        }
                        tr.color = colInp.value;
                        colInp.closest('.ztlm-row')?.style.setProperty('--tier-col', tr.color);
                        persistState();
                        renderQuickBar();
                    }
                }
            });

            rowsSlot?.addEventListener('change', (e) => {
                if (e.target.closest('[data-mtier-col]')) colorUndoTierId = null;
            });

            rowsSlot?.addEventListener('focusout', (e) => {
                if (e.target.closest('[data-mtier-col]')) {
                    colorUndoTierId = null;
                    return;
                }
                const lblInp = e.target.closest('[data-mtier-lbl]');
                if (lblInp) {
                    const id = lblInp.getAttribute('data-mtier-lbl');
                    if (labelUndoTierId === id) labelUndoTierId = null;
                    const idx = state.tiers.findIndex(x => x.id === id);
                    if (idx !== -1 && !state.tiers[idx].label.trim()) {
                        state.tiers[idx].label = `T${idx + 1}`;
                        lblInp.value = state.tiers[idx].label;
                        persistState();
                        renderQuickBar();
                    }
                }
            });

            rowsSlot?.addEventListener('keydown', (e) => {
                const lblInp = e.target.closest('[data-mtier-lbl]');
                if (lblInp && e.key === 'Enter') {
                    e.preventDefault();
                    lblInp.blur();
                }
            });

            rowsSlot?.addEventListener('dragover', (e) => {
                if (!draggingAgent) return;
                const rowEl = e.target.closest('.ztlm-row');
                if (!rowEl) return;
                e.preventDefault();
                const tierId = rowEl.getAttribute('data-mtier');
                rowsSlot.querySelectorAll('.ztlm-row.is-drag-over').forEach(r => {
                    if (r !== rowEl) r.classList.remove('is-drag-over');
                });
                rowEl.classList.add('is-drag-over');

                if (e.target.closest('.ztlm-row-head')) {
                    dropTarget = { tierId, refName: null, after: false };
                    rowsSlot.querySelectorAll('.is-drop-before, .is-drop-after').forEach(x => {
                        x.classList.remove('is-drop-before', 'is-drop-after');
                    });
                    return;
                }

                const hit = findDropTargetInRow(rowEl, e.clientX, e.clientY);
                dropTarget = { tierId, refName: hit.refName, after: hit.after };
                rowsSlot.querySelectorAll('.is-drop-before, .is-drop-after').forEach(x => {
                    if (x !== hit.cardEl) x.classList.remove('is-drop-before', 'is-drop-after');
                });
                if (hit.cardEl) {
                    hit.cardEl.classList.toggle('is-drop-after', hit.after);
                    hit.cardEl.classList.toggle('is-drop-before', !hit.after);
                }
            });

            rowsSlot?.addEventListener('dragleave', (e) => {
                if (!rowsSlot.contains(e.relatedTarget)) {
                    clearDragIndicators();
                }
            });

            rowsSlot?.addEventListener('drop', (e) => {
                stopDragAutoScroll();
                const rowEl = e.target.closest('.ztlm-row');
                if (!rowEl) return;
                e.preventDefault();
                const tierId = rowEl.getAttribute('data-mtier');
                const ag = draggingAgent || e.dataTransfer?.getData('text/plain');
                let refName = null;
                let after = false;
                if (dropTarget && dropTarget.tierId === tierId) {
                    refName = dropTarget.refName;
                    after = dropTarget.after;
                } else if (!e.target.closest('.ztlm-row-head')) {
                    const hit = findDropTargetInRow(rowEl, e.clientX, e.clientY);
                    refName = hit.refName;
                    after = hit.after;
                }
                draggingAgent = null;
                clearDragIndicators();
                if (ag) moveAgent(ag, tierId, refName, after);
            });

            // Délégation unique sur la Réserve (#ztlm-pool-grid + #ztlm-pool-drop)
            const poolGrid = document.getElementById('ztlm-pool-grid');
            poolGrid?.addEventListener('scroll', updatePoolFade, { passive: true });
            poolGrid?.addEventListener('dragstart', onCardDragStart);
            poolGrid?.addEventListener('dragend', onCardDragEnd);
            poolGrid?.addEventListener('click', (e) => {
                if (e.target.closest('#ztlm-pool-reset-btn')) {
                    resetPoolFilters();
                    return;
                }
                const card = e.target.closest('.ztlm-card');
                if (!card) return;
                const name = card.getAttribute('data-m-agent');
                selectedAgent = selectedAgent === name ? null : name;
                renderSelection();
            });

            const poolBox = document.getElementById('ztlm-pool-drop');
            poolBox?.addEventListener('click', (e) => {
                if (!selectedAgent) return;
                if (e.target.closest('.ztlm-card, input, button')) return;
                if (getAgentLocation(selectedAgent).tierId !== '__pool__') {
                    const ag = selectedAgent;
                    selectedAgent = null;
                    moveAgent(ag, '__pool__');
                }
            });
            poolBox?.addEventListener('dragover', (e) => {
                if (!draggingAgent) return;
                e.preventDefault();
                poolBox.classList.add('is-drag-over');
            });
            poolBox?.addEventListener('dragleave', (e) => {
                if (!poolBox.contains(e.relatedTarget)) poolBox.classList.remove('is-drag-over');
            });
            poolBox?.addEventListener('drop', (e) => {
                stopDragAutoScroll();
                e.preventDefault();
                poolBox.classList.remove('is-drag-over');
                const ag = draggingAgent || e.dataTransfer?.getData('text/plain');
                draggingAgent = null;
                clearDragIndicators();
                if (ag) moveAgent(ag, '__pool__');
            });

            // Délégation unique sur la barre rapide (#ztlm-quickbar)
            document.getElementById('ztlm-quickbar')?.addEventListener('click', (e) => {
                if (e.target.closest('#ztlm-qb-close')) {
                    selectedAgent = null;
                    renderSelection();
                    return;
                }
                const shiftBtn = e.target.closest('[data-qb-shift]');
                if (shiftBtn && !shiftBtn.disabled) {
                    shiftSelectedInTier(parseInt(shiftBtn.getAttribute('data-qb-shift'), 10));
                    return;
                }
                const tierBtn = e.target.closest('[data-qb-tier]');
                if (tierBtn && !tierBtn.disabled && selectedAgent) {
                    const tid = tierBtn.getAttribute('data-qb-tier');
                    const ag = selectedAgent;
                    selectedAgent = null;
                    moveAgent(ag, tid);
                }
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

        // Sélection seule : on bascule des classes au lieu de tout reconstruire
        function renderSelection() {
            rootEl?.querySelectorAll('.ztlm-card[data-m-agent]').forEach(c => {
                c.classList.toggle('is-selected', c.getAttribute('data-m-agent') === selectedAgent);
                c.classList.remove('is-just-placed');
            });
            rootEl?.querySelectorAll('.ztlm-row').forEach(r => r.classList.toggle('is-tap-target', !!selectedAgent));
            const canReturn = !!selectedAgent && getAgentLocation(selectedAgent).tierId !== '__pool__';
            document.getElementById('ztlm-pool-drop')?.classList.toggle('is-tap-return', canReturn);
            renderQuickBar();
            requestAnimationFrame(updatePoolFade);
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

            const addBtn = document.getElementById('ztlm-add-tier');
            if (addBtn) {
                const atMax = state.tiers.length >= 10;
                addBtn.disabled = atMax;
                addBtn.style.display = atMax ? 'none' : '';
            }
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
                    const elTxt = nFn(elObj ? elObj[lang] : e.element) + (e.element === 'Frost' ? ' glace ice' : '');
                    const facTxt = nFn(typeof window.translateFactionName === 'function' ? window.translateFactionName(e.faction) : e.faction);
                    if (!nm.includes(q) && !nFn(e.name).includes(q) && !elTxt.includes(q) && !facTxt.includes(q)) return false;
                }
                return true;
            });

            const poolCard = document.getElementById('ztlm-pool-drop');
            if (poolCard) {
                const canTapReturn = !!(selectedAgent && getAgentLocation(selectedAgent).tierId !== '__pool__');
                poolCard.classList.toggle('is-tap-return', canTapReturn);
            }

            const isFiltered = (poolRole !== 'all' || q.length > 0) && unranked.length > 0;
            if (cntEl) {
                cntEl.classList.toggle('is-done', unranked.length === 0);
                cntEl.innerHTML = isFiltered
                    ? `<strong class="ztlm-pb-num">${visible.length}</strong><span class="ztlm-pb-denom">/ ${unranked.length}</span><span class="ztlm-pb-lbl">${t.poolLeft}</span>`
                    : `<strong class="ztlm-pb-num">${unranked.length}</strong><span class="ztlm-pb-lbl">${t.poolLeft}</span>`;
            }

            if (unranked.length === 0) {
                grid.innerHTML = `<div class="ztlm-pool-done">${t.poolAllPlaced}</div>`;
                requestAnimationFrame(updatePoolFade);
                return;
            }
            if (visible.length === 0) {
                grid.innerHTML = `
                    <div class="ztlm-pool-empty">
                        <span>${t.poolEmptyFilter}</span>
                        <button type="button" class="ztlm-btn ztlm-pool-reset-btn" id="ztlm-pool-reset-btn">↺ ${t.resetPoolFilter}</button>
                    </div>`;
                requestAnimationFrame(updatePoolFade);
                return;
            }

            grid.innerHTML = visible.map(e => cardHTML(e, lang)).join('');
            grid.scrollTop = prevScroll;
            requestAnimationFrame(updatePoolFade);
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

            // Colonnes équilibrées : 1 rangée jusqu'à 6 paliers, sinon rangées de 6 max
            const n = state.tiers.length;
            // Noms de paliers longs : moins de colonnes pour les afficher en entier
            const longest = Math.max(0, ...state.tiers.map(tr => tr.label.length));
            const maxCols = longest > 9 ? 2 : longest > 4 ? 3 : 6;
            const cols = n <= maxCols ? n : Math.ceil(n / Math.ceil(n / maxCols));

            bar.innerHTML = `
                <div class="ztlm-qb-who">
                    <img src="assets/Agents/${encodeURIComponent(selectedAgent)}.webp" alt="">
                    <div class="ztlm-qb-id">
                        <span class="ztlm-qb-name">${esc(disp)}</span>
                        <span class="ztlm-qb-loc" style="--tier-col:${curTier ? curTier.color : '#71717a'};">${esc(curTier ? curTier.label : t.sendPool)}</span>
                    </div>
                </div>
                <div class="ztlm-qb-tiers" style="--qb-cols:${cols || 1};">
                    ${state.tiers.map(tr => {
                        const isCur = loc.tierId === tr.id;
                        return `<button type="button" class="ztlm-qb-tbtn ${isCur ? 'is-current' : ''}" data-qb-tier="${esc(tr.id)}" style="--tier-col:${tr.color};--tier-ink:${inkFor(tr.color)};" title="${esc(tr.label)}" ${isCur ? 'disabled aria-current="true"' : ''}>${esc(tr.label)}</button>`;
                    }).join('')}
                </div>
                ${loc.tierId !== '__pool__' ? `
                    <div class="ztlm-qb-actions">
                        <button type="button" class="ztlm-qb-tbtn is-pool" data-qb-shift="-1" aria-label="←" ${atStart ? 'disabled' : ''}>←</button>
                        <button type="button" class="ztlm-qb-tbtn is-pool" data-qb-shift="1" aria-label="→" ${atEnd ? 'disabled' : ''}>→</button>
                        <button type="button" class="ztlm-qb-tbtn is-pool" data-qb-tier="__pool__">${t.sendPool}</button>
                    </div>
                ` : ''}
                <button type="button" class="ztlm-qb-close" id="ztlm-qb-close" aria-label="Close">✕</button>
            `;

            bar.classList.add('active');
            rootEl?.style.setProperty('--qb-h', `${bar.offsetHeight}px`);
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
                const timer = setTimeout(() => resolve(null), 15000);
                img.onload = () => { clearTimeout(timer); resolve(img); };
                img.onerror = () => { clearTimeout(timer); resolve(null); };
                img.src = src;
            });
        }

        async function buildPngBlob() {
            const activeTiers = state.tiers.filter(tr => tr.items.length > 0);
            if (activeTiers.length === 0) return { empty: true, blob: null };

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

            // Fond charbon ZZZ + fines diagonales industrielles (-55deg)
            ctx.fillStyle = '#08080a';
            ctx.fillRect(0, 0, W, totalH);

            const topGlow = ctx.createRadialGradient(W * 0.5, 0, 0, W * 0.5, 0, W * 0.7);
            topGlow.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
            topGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = topGlow;
            ctx.fillRect(0, 0, W, totalH);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.018)';
            ctx.lineWidth = 2;
            const diagDx = totalH * 0.7;
            for (let sx = -diagDx; sx < W + 20; sx += 17) {
                ctx.beginPath();
                ctx.moveTo(sx, totalH);
                ctx.lineTo(sx + diagDx, 0);
                ctx.stroke();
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
            const missing = loadedPairs.filter(([, img]) => !img).length;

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

                const safeTierLbl = ((tr.label || '').trim() || `T${activeTiers.indexOf(tr) + 1}`).toUpperCase();

                // Fond monolithe gauche (dégradé + hachures ZZZ + grand filigrane discret)
                ctx.save();
                ctx.beginPath();
                ctx.rect(PAD, y, MONO_W, rowH);
                ctx.clip();

                const mGrad = ctx.createLinearGradient(PAD, y, PAD + MONO_W, y + rowH);
                mGrad.addColorStop(0, tr.color + '38');
                mGrad.addColorStop(1, '#0a0b10');
                ctx.fillStyle = mGrad;
                ctx.fillRect(PAD, y, MONO_W, rowH);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
                ctx.lineWidth = 3;
                for (let sx = PAD - rowH; sx < PAD + MONO_W + rowH; sx += 14) {
                    ctx.beginPath();
                    ctx.moveTo(sx, y + rowH);
                    ctx.lineTo(sx + rowH * 0.72, y);
                    ctx.stroke();
                }

                ctx.fillStyle = tr.color + '16';
                ctx.font = 'italic 900 66px Montserrat, sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'bottom';
                ctx.fillText(safeTierLbl, PAD + MONO_W + 6, y + rowH + 14);
                ctx.restore();

                // Barre néon gauche
                ctx.fillStyle = tr.color;
                ctx.fillRect(PAD, y, 5, rowH);

                // Séparateur monolithe
                ctx.fillStyle = tr.color + '44';
                ctx.fillRect(PAD + MONO_W, y, 1, rowH);

                // Libellé du palier avec taille de police auto-adaptative (32px -> 18px)
                let lblSize = 32;
                ctx.font = `italic 900 ${lblSize}px Montserrat, sans-serif`;
                while (lblSize > 18 && ctx.measureText(safeTierLbl).width > MONO_W - 26) {
                    lblSize -= 2;
                    ctx.font = `italic 900 ${lblSize}px Montserrat, sans-serif`;
                }
                ctx.save();
                ctx.fillStyle = tr.color;
                ctx.shadowColor = tr.color + '66';
                ctx.shadowBlur = 14;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(fitText(ctx, safeTierLbl, MONO_W - 24), PAD + MONO_W / 2, y + rowH / 2 - 10);
                ctx.restore();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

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

                // Cartes agents biseautées ZZZ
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
            return { empty: false, blob, missing };
        }

        async function exportAsPNG() {
            const btn = document.getElementById('ztlm-btn-png');
            const prevBtnHtml = btn ? btn.innerHTML : '';
            if (btn) {
                btn.disabled = true;
                btn.textContent = T().exporting;
            }
            try {
                const { empty, blob, missing } = await buildPngBlob();
                if (empty) {
                    showToast(T().toastEmptyExport);
                    return;
                }
                if (!blob) {
                    showToast(T().toastPngErr);
                    return;
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `ProxyQG_TierList_${new Date().toISOString().slice(0, 10)}.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1500);
                showToast(missing ? T().toastPngMissing.replace('{n}', missing) : T().toastPngOk);
            } catch (e) {
                showToast(T().toastPngErr);
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = prevBtnHtml;
                }
            }
        }

        async function copyAsPNG() {
            if (!canCopyPngToClipboard()) {
                showToast(T().toastPngCopyErr);
                return;
            }
            const btn = document.getElementById('ztlm-btn-copy-png');
            if (btn) btn.disabled = true;
            try {
                const { empty, blob, missing } = await buildPngBlob();
                if (empty) {
                    showToast(T().toastEmptyExport);
                    return;
                }
                if (!blob) {
                    showToast(T().toastPngErr);
                    return;
                }
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                showToast(missing ? T().toastPngMissing.replace('{n}', missing) : T().toastPngCopied);
            } catch (e) {
                showToast(T().toastPngCopyErr);
            } finally {
                if (btn) btn.disabled = false;
            }
        }

        function openMaker() {
            state = loadSavedState();
            undoStack = [];
            redoStack = [];
            colorUndoTierId = null;
            labelUndoTierId = null;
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

        function disarmClear() {
            if (!clearArmed) return;
            clearArmed = false;
            clearTimeout(clearTimer);
            const cBtn = document.getElementById('ztlm-btn-clear');
            if (cBtn) {
                cBtn.classList.remove('is-armed');
                cBtn.textContent = T().clearAll;
            }
        }

        function disarmPreset() {
            if (!presetArmed) return;
            presetArmed = false;
            clearTimeout(presetTimer);
            const pBtn = document.getElementById('ztlm-btn-preset');
            if (pBtn) {
                pBtn.classList.remove('is-armed');
                pBtn.innerHTML = `<span class="ztlm-lbl-desk">${T().loadOfficial}</span><span class="ztlm-lbl-mob">${T().loadOfficialShort}</span>`;
            }
        }

        function resetArmedButtons() {
            disarmClear();
            disarmPreset();
        }

        function closeMaker(fromPop = false) {
            if (!rootEl || !rootEl.classList.contains('visible')) return;
            stopDragAutoScroll();
            closeImportModal();
            resetArmedButtons();
            selectedAgent = null;
            renderQuickBar();
            rootEl.classList.remove('visible');
            if (!fromPop && window.history.state?.tierListMaker) {
                try { window.history.back(); } catch (e) {}
            }
        }

        function handleStudioKey(e) {
            if (isImportOpen()) return;
            const mod = e.ctrlKey || e.metaKey;
            if (mod && !e.shiftKey && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                e.stopImmediatePropagation();
                undoLastAction();
                return;
            }
            if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
                e.preventDefault();
                e.stopImmediatePropagation();
                redoLastAction();
                return;
            }
            if (e.key === '/' && !mod && !e.altKey) {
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
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                if (selectedAgent && getAgentLocation(selectedAgent).tierId !== '__pool__') {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    moveSelectedVertical(e.key === 'ArrowUp' ? -1 : 1);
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
            isImportOpen,
            handleBack: () => {
                if (isImportOpen()) {
                    closeImportModal();
                } else if (selectedAgent) {
                    selectedAgent = null;
                    renderSelection();
                } else {
                    return false;
                }
                return true;
            },
            handleKey: handleStudioKey,
            handleEscape: () => {
                if (isImportOpen()) {
                    closeImportModal();
                } else if (selectedAgent) {
                    selectedAgent = null;
                    renderSelection();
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
