// gacha/combat/combat.js - Moteur de Combat Temps Réel 60fps : Défense de Shiyu (7 Nœuds), Assaut Mortel Hebdo & Défi par Code
(function () {
    const ELEM_ICON = {
        Physical: 'physique.webp', Fire: 'feu.webp', Ice: 'Ice.webp', Frost: 'Frost.webp',
        Electric: 'electrique.webp', Ether: 'Ether.webp', Wind: 'Vent.webp',
        Aurora: 'Lumiflux.webp', Lumiflux: 'Lumiflux.webp',
        HonedEdge: 'Honed_Edge.webp', Honed_Edge: 'Honed_Edge.webp', 'Honed Edge': 'Honed_Edge.webp',
        Sepia: 'Auric_Ink.webp', Auric_Ink: 'Auric_Ink.webp', 'Auric Ink': 'Auric_Ink.webp',
        'Genesis Flare': 'Genesis_Flare.webp', Genesis_Flare: 'Genesis_Flare.webp'
    };

    const ELEM_COLOR = {
        Physical: '#e8a838', Fire: '#f05432', Ice: '#00d5be', Electric: '#3182eb',
        Ether: '#f23c8a', Wind: '#4da2f8'
    };

    const ELEM_FR = {
        Physical: 'Physique', Fire: 'Feu', Ice: 'Glace', Electric: 'Électrique',
        Ether: 'Éther', Wind: 'Vent'
    };

    const ANOMALY_NAMES = {
        fr: { Physical: 'ASSAUT', Fire: 'BRÛLURE', Ice: 'GEL', Electric: 'CHOC', Ether: 'CORRUPTION', Wind: 'TEMPÊTE' },
        en: { Physical: 'ASSAULT', Fire: 'BURN', Ice: 'FREEZE', Electric: 'SHOCK', Ether: 'CORRUPTION', Wind: 'TEMPEST' }
    };

    // Normalise les sous-éléments spéciaux (Givre, Lame affûtée, Sépia, Lumen, Flambeau...) vers les 6 familles de faiblesse
    function baseElem(el) {
        const s = String(el || 'Physical');
        if (s === 'Frost') return 'Ice';
        if (s === 'HonedEdge' || s === 'Honed_Edge' || s === 'Honed Edge') return 'Physical';
        if (s === 'Sepia' || s === 'Auric_Ink' || s === 'Auric Ink' || s === 'Aurora' || s === 'Lumiflux') return 'Ether';
        if (s === 'Genesis Flare' || s === 'Genesis_Flare') return 'Fire';
        return ELEM_COLOR[s] ? s : 'Physical';
    }

    function tEl(el, isEn) {
        const b = baseElem(el);
        return isEn ? b : (ELEM_FR[b] || b);
    }

    // 7 Nœuds progressifs Défense de Shiyu (Nœuds 1-4 : 1 escouade | Nœuds 5-7 : Double escouade A + B)
    const SHIYU_NODES = [
        {
            id: 1, nameFr: 'Secteur 01 • Périmètre Externe', nameEn: 'Frontier 01 • Outer Perimeter',
            double: false, poly: 240, res: 15,
            sides: [{ bossFr: 'Dullahan Éthéré', bossEn: 'Ethereal Dullahan', code: 'DLH', hp: 165000, dazeMax: 100, weak: ['Physical', 'Electric'], resist: [], color: '#38bdf8' }]
        },
        {
            id: 2, nameFr: 'Secteur 02 • Chantier Belobog', nameEn: 'Frontier 02 • Belobog Works',
            double: false, poly: 280, res: 20,
            sides: [{ bossFr: 'Automate Vendredi', bossEn: 'Friday Automaton', code: 'FRD', hp: 255000, dazeMax: 110, weak: ['Electric', 'Fire'], resist: ['Physical'], color: '#f59e0b' }]
        },
        {
            id: 3, nameFr: 'Secteur 03 • Néant de Ballet', nameEn: 'Frontier 03 • Ballet Hollow',
            double: false, poly: 320, res: 25,
            sides: [{ bossFr: 'Marionnette Jumelle', bossEn: 'Twin Marionette', code: 'MRN', hp: 360000, dazeMax: 120, weak: ['Ice', 'Ether'], resist: ['Fire'], color: '#c084fc' }]
        },
        {
            id: 4, nameFr: 'Secteur 04 • Cœur Corrompu', nameEn: 'Frontier 04 • Corrupted Core',
            double: false, poly: 360, res: 30,
            sides: [{ bossFr: 'Boucher Impasse', bossEn: 'Dead End Butcher', code: 'DEB', hp: 480000, dazeMax: 130, weak: ['Ice', 'Ether', 'Wind'], resist: ['Electric'], color: '#f43f5e' }]
        },
        {
            id: 5, nameFr: 'Nœud Critique 05 • Double Front', nameEn: 'Critical Node 05 • Dual Front',
            double: true, poly: 450, res: 40,
            sides: [
                { bossFr: 'Chasseur de Foudre', bossEn: 'Rampant Brute', code: 'BRU', hp: 510000, dazeMax: 135, weak: ['Fire', 'Physical'], resist: ['Ice'], color: '#f05432' },
                { bossFr: 'Spectre Thanatos', bossEn: 'Thanatos Phantom', code: 'THN', hp: 530000, dazeMax: 135, weak: ['Ether', 'Ice'], resist: ['Fire'], color: '#a855f7' }
            ]
        },
        {
            id: 6, nameFr: 'Nœud Critique 06 • Faille Profonde', nameEn: 'Critical Node 06 • Deep Rift',
            double: true, poly: 520, res: 50,
            sides: [
                { bossFr: 'Pompéi Corrompu', bossEn: 'Corrupted Overlord Pompey', code: 'PMP', hp: 640000, dazeMax: 145, weak: ['Fire', 'Wind'], resist: ['Electric'], color: '#fb923c' },
                { bossFr: 'Typhon Destructeur', bossEn: 'Typhon Destroyer', code: 'TYP', hp: 660000, dazeMax: 145, weak: ['Electric', 'Physical'], resist: ['Ice'], color: '#3b82f6' }
            ]
        },
        {
            id: 7, nameFr: 'Nœud Critique 07 • Abysse Zéro', nameEn: 'Critical Node 07 • Zero Abyss',
            double: true, poly: 640, res: 65,
            sides: [
                { bossFr: 'Bringer • Sacrifice', bossEn: 'Sacrifice Bringer', code: 'BRG', hp: 780000, dazeMax: 155, weak: ['Ice', 'Ether'], resist: ['Physical'], color: '#00d5be' },
                { bossFr: 'Nineveh • Reine du Néant', bossEn: 'Hollow Queen Nineveh', code: 'NNV', hp: 820000, dazeMax: 160, weak: ['Fire', 'Wind', 'Electric'], resist: ['Ether'], color: '#f23c8a' }
            ]
        }
    ];

    // Rotation hebdomadaire déterministe Assaut Mortel (identique pour tous sans serveur)
    const ASSAULT_BOSSES = [
        { id: 'bringer', bossFr: 'Sacrifice • Bringer', bossEn: 'Sacrifice • Bringer', code: 'BRG', dazeMax: 150, weak: ['Ice', 'Ether'], resist: ['Physical'], color: '#00d5be', modFr: 'Parade dorée : +20 % DGT escouade (8 s) et +1 400 pts.', modEn: 'Golden Parry: +20% squad DMG (8s) & +1,400 pts.' },
        { id: 'pompey', bossFr: 'Suzerain Corrompu • Pompéi', bossEn: 'Corrupted Overlord • Pompey', code: 'PMP', dazeMax: 145, weak: ['Fire', 'Wind'], resist: ['Electric'], color: '#f05432', modFr: 'Désordre & Anomalies : +35 % DGT et +1 800 pts bonus.', modEn: 'Disorder & Anomalies: +35% DMG & +1,800 bonus pts.' },
        { id: 'butcher', bossFr: 'Boucher Impasse • Surcharge', bossEn: 'Dead End Butcher • Overdrive', code: 'DEB', dazeMax: 140, weak: ['Ether', 'Ice'], resist: ['Fire'], color: '#f23c8a', modFr: 'Boss Étourdi : multiplicateur ×2,00 au lieu de ×1,75.', modEn: 'Stunned Boss: ×2.00 DMG multiplier instead of ×1.75.' },
        { id: 'typhon', bossFr: 'Typhon • Titan Mécanique', bossEn: 'Typhon • Mecha Titan', code: 'TYP', dazeMax: 155, weak: ['Electric', 'Physical'], resist: ['Ice'], color: '#3182eb', modFr: 'Parades plus fréquentes • Compétences EX +25 % DGT.', modEn: 'Faster Parries • EX Specials deal +25% DMG.' }
    ];

    const ASSAULT_STARS = [
        { stars: 1, pts: 6000,  poly: 250, res: 15 },
        { stars: 2, pts: 14000, poly: 350, res: 25 },
        { stars: 3, pts: 20000, poly: 500, res: 40 }
    ];

    function getIsoWeekKey() {
        const now = new Date();
        const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
        const day = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - day);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        return { key: `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`, idx: weekNo };
    }

    function getWeeklyBoss() {
        const wk = getIsoWeekKey();
        return { weekKey: wk.key, boss: ASSAULT_BOSSES[wk.idx % ASSAULT_BOSSES.length] };
    }

    function parseNum(v, fb = 0) {
        if (typeof v === 'number' && Number.isFinite(v)) return v;
        const n = parseFloat(String(v || '').replace(',', '.').replace(/[^0-9.-]/g, ''));
        return Number.isFinite(n) ? n : fb;
    }

    function fmtNum(n) {
        return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    function ensureCombatState(st) {
        if (!st.combatSystem || typeof st.combatSystem !== 'object') {
            st.combatSystem = {
                shiyuBest: {},
                shiyuClaimed: {},
                assaultWeekly: {},
                savedSquadA: [],
                savedSquadB: [],
                autoMode: false
            };
        }
        const cs = st.combatSystem;
        if (!cs.shiyuBest) cs.shiyuBest = {};
        if (!cs.shiyuClaimed) cs.shiyuClaimed = {};
        if (!cs.assaultWeekly) cs.assaultWeekly = {};
        if (!Array.isArray(cs.savedSquadA)) cs.savedSquadA = [];
        if (!Array.isArray(cs.savedSquadB)) cs.savedSquadB = [];
        return cs;
    }

    // Transforme les vraies stats de gacha-builds.js en combattant exploitable par le moteur 60 fps
    function buildFighterProfile(agentKey) {
        const snap = window.ZZZBuilds?.getAgentSnapshot?.(agentKey);
        if (!snap || !snap.agent || !snap.calc) return null;
        const { agent, calc } = snap;
        const elem = baseElem(agent.element);
        const role = agent.role || 'Attack';
        const isArmorer = !!calc.isArmorer;

        // Puissance de base (ATQ ou DÉF pondérée pour les agents Forge)
        const basePower = isArmorer ? Math.max(1200, (calc.def || 1400) * 1.18) : Math.max(1000, calc.atk || 1500);
        const cr = Math.min(100, Math.max(5, parseNum(calc.cr, 5)));
        const cd = Math.max(50, parseNum(calc.cd, 50));
        const imp = Math.max(80, parseNum(calc.imp, 95));
        const am = Math.max(85, parseNum(calc.am, 95));
        const ap = Math.max(85, parseNum(calc.ap, 95));
        const pen = Math.min(60, Math.max(0, parseNum(calc.pen, 0)));
        const er = Math.max(1.2, parseNum(calc.er, 1.2));

        let elemDmg = 0;
        (calc.elemDmgRows || []).forEach(r => { elemDmg = Math.max(elemDmg, r.val || 0); });

        // Bonus réels : Mindscapes (M1..M6 + OC), Moteur du Guide, Sets 4P/2P actifs
        const msMult = 1 + (calc.mindscape || 0) * 0.045 + Math.min(0.15, (calc.overclockLvl || 0) * 0.015);
        const set4Active = Object.values(calc.setCounts || {}).some(c => c >= 4);
        const set2Count = Object.values(calc.setCounts || {}).filter(c => c >= 2).length;
        const setMult = 1 + (set4Active ? 0.14 : 0) + (set2Count >= 2 ? 0.05 : 0);
        const engMult = calc.isBiSEngine ? 1.12 : (calc.isGuideEngine ? 1.07 : 1.0);
        const penMult = 1 + (pen / 100) * 0.65;

        const powerMult = msMult * setMult * engMult * penMult * (1 + elemDmg / 100);

        return {
            key: agent.rawKey,
            name: window.ZZZGachaBridge?.itemName?.(agent) || agent.rawKey,
            img: agent.img,
            rank: agent.rank || 'S',
            role,
            faction: agent.faction || '',
            elem,
            rawElem: agent.element || 'Physical',
            color: ELEM_COLOR[elem] || '#d7f70c',
            grade: calc.grade || 'C',
            score: calc.finalScore || 0,
            mindscape: calc.mindscape || 0,
            basePower,
            powerMult,
            cr,
            cd,
            imp,
            am,
            ap,
            er,
            // État dynamique combat
            energy: 35,
            dmgDealt: 0,
            exCount: 0,
            ultCount: 0
        };
    }

    function computeSquadSynergies(fighters, isEn) {
        const list = fighters.filter(Boolean);
        const badges = [];
        let dmgBonus = 1;
        let dazeBonus = 1;
        let anomBonus = 1;

        if (list.length < 2) return { badges, dmgBonus, dazeBonus, anomBonus };

        const elems = new Set(list.map(f => f.elem));
        const roles = list.map(f => f.role);
        const factions = new Map();
        list.forEach(f => { if (f.faction) factions.set(f.faction, (factions.get(f.faction) || 0) + 1); });

        const hasSameFaction = [...factions.values()].some(c => c >= 2);
        const hasSameElem = elems.size < list.length;
        if (hasSameFaction || hasSameElem) {
            dmgBonus += 0.10;
            badges.push({ ok: true, txt: isEn ? 'Core Synergy (+10% DMG)' : 'Synergie Cœur (+10 % DGT)' });
        }

        if (roles.includes('Stun')) {
            dazeBonus += 0.18;
            badges.push({ ok: true, txt: isEn ? 'Breaker (+18% Daze)' : 'Étourdissement (+18 %)' });
        }
        if (roles.includes('Support') || roles.includes('Defense')) {
            dmgBonus += 0.08;
            badges.push({ ok: true, txt: isEn ? 'Tactical Support (+8% DMG)' : 'Soutien Tactique (+8 % DGT)' });
        }
        const anomCount = roles.filter(r => r === 'Anomaly').length;
        if (anomCount >= 2 && elems.size >= 2) {
            anomBonus += 0.25;
            badges.push({ ok: true, txt: isEn ? 'Disorder Duo (+25% Anomaly)' : 'Duo Désordre (+25 % Anom.)' });
        }

        if (badges.length === 0) {
            badges.push({ ok: false, txt: isEn ? 'Tip: pair a Stun/Support or matching Element' : 'Astuce : associez un Stun/Soutien ou un même Élément' });
        }
        return { badges, dmgBonus, dazeBonus, anomBonus };
    }

    // Encodage / décodage court des Défis par Code (sans serveur)
    function encodeChallengeCode(payload) {
        try {
            const json = JSON.stringify(payload);
            const bytes = new TextEncoder().encode(json);
            let bin = '';
            bytes.forEach(b => { bin += String.fromCharCode(b); });
            return 'ZC1-' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        } catch (e) {
            return '';
        }
    }

    function decodeChallengeCode(codeStr) {
        try {
            const clean = String(codeStr || '').trim().replace(/^ZC1-/, '').replace(/-/g, '+').replace(/_/g, '/');
            if (!clean) return null;
            const bin = atob(clean);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            const obj = JSON.parse(new TextDecoder().decode(bytes));
            if (!obj || typeof obj.s !== 'number' || !Array.isArray(obj.t)) return null;
            return obj;
        } catch (e) {
            return null;
        }
    }

    // ========================================================
    // ÉTAT DE L'INTERFACE & CONTRÔLEUR PRINCIPAL
    // ========================================================
    let overlayEl = null;
    let activeMode = 'shiyu'; // 'shiyu' | 'assault' | 'challenge'
    let activeView = 'hub';   // 'hub' | 'prep' | 'battle' | 'result'
    let activeNode = null;
    let isAssaultRun = false;
    let activePrepSide = 0;   // 0 = Côté A, 1 = Côté B
    let activePrepSlot = 0;   // 0..2
    let squadA = [null, null, null];
    let squadB = [null, null, null];
    let rivalChallenge = null; // { w, b, s, p, t: [keys] }
    let customMatchCfg = null; // Hook futur pour multi.js
    let battleLoopId = 0;
    let battleState = null;
    let lastResult = null;
    let keyListenerBound = false;

    function isEnLang() {
        return (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
    }

    function stopBattleLoop() {
        if (battleLoopId) {
            cancelAnimationFrame(battleLoopId);
            battleLoopId = 0;
        }
        battleState = null;
    }

    function createOverlayDOM() {
        if (overlayEl) return;
        overlayEl = document.createElement('div');
        overlayEl.id = 'zzz-combat-overlay';
        document.body.appendChild(overlayEl);

        if (!keyListenerBound) {
            keyListenerBound = true;
            document.addEventListener('keydown', (e) => {
                if (!overlayEl || !overlayEl.classList.contains('active')) return;
                if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (activeView === 'battle') {
                        stopBattleLoop();
                        activeView = customMatchCfg ? 'hub' : 'prep';
                        customMatchCfg = null;
                        renderAll();
                    } else if (activeView === 'prep' || activeView === 'result') {
                        activeView = 'hub';
                        renderAll();
                    } else {
                        closeCombatOverlay(false);
                    }
                    return;
                }
                if (activeView !== 'battle' || !battleState || battleState.finished) return;
                const tag = document.activeElement?.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;

                if (e.code === 'Space') {
                    e.preventDefault();
                    triggerParryAction();
                } else if (e.key === 'e' || e.key === 'E') {
                    e.preventDefault();
                    triggerExAction();
                } else if (e.key === 'r' || e.key === 'R') {
                    e.preventDefault();
                    triggerUltAction();
                } else if (e.key === '1' || e.key === '2' || e.key === '3') {
                    const idx = parseInt(e.key, 10) - 1;
                    if (battleState.chainOpen) {
                        executeChainPick(idx);
                    } else {
                        switchActiveFighter(idx);
                    }
                }
            }, true);
        }
    }

    function getOwnedList() {
        return window.ZZZBuilds?.getOwnedAgentsList?.() || [];
    }

    function initDefaultSquads(cs, owned) {
        const validKeys = new Set(owned.map(a => a.rawKey));
        const cleanA = cs.savedSquadA.filter(k => validKeys.has(k)).slice(0, 3);
        const cleanB = cs.savedSquadB.filter(k => validKeys.has(k) && !cleanA.includes(k)).slice(0, 3);

        // Si vide, pré-remplit avec les meilleurs agents déjà buildés
        if (cleanA.length === 0 && owned.length > 0) {
            const ranked = [...owned]
                .map(a => ({ key: a.rawKey, sc: window.ZZZBuilds?.getAgentSnapshot?.(a.rawKey)?.calc?.finalScore || 0 }))
                .sort((a, b) => b.sc - a.sc);
            ranked.slice(0, 3).forEach(r => cleanA.push(r.key));
            ranked.slice(3, 6).forEach(r => cleanB.push(r.key));
        }

        squadA = [cleanA[0] || null, cleanA[1] || null, cleanA[2] || null];
        squadB = [cleanB[0] || null, cleanB[1] || null, cleanB[2] || null];
    }

    function persistSquads() {
        const bridge = window.ZZZGachaBridge;
        if (!bridge) return;
        const st = bridge.getState();
        const cs = ensureCombatState(st);
        cs.savedSquadA = squadA.filter(Boolean);
        cs.savedSquadB = squadB.filter(Boolean);
        bridge.saveState(st);
    }

    // ========================================================
    // RENDU SHELL + VUES (HUB / PREP / BATTLE / RESULT)
    // ========================================================
    function renderAll() {
        if (!overlayEl) return;
        const bridge = window.ZZZGachaBridge;
        if (!bridge) return;
        const st = bridge.getState();
        const cs = ensureCombatState(st);
        const isEn = isEnLang();
        const rIco = (sz = 14) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');

        const isBattle = activeView === 'battle';
        const backLbl = isBattle
            ? (isEn ? 'Retreat' : 'Quitter')
            : (activeView === 'hub' ? (isEn ? 'Back' : 'Retour') : (isEn ? 'Arena' : 'Arène'));

        overlayEl.innerHTML = `
            <header class="zc-topbar">
                <div class="zc-top-left">
                    <button type="button" class="zc-back-btn" id="zc-btn-back">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M15 18l-6-6 6-6"/></svg>
                        <span>${backLbl}</span>
                    </button>
                    <div class="zc-brand">
                        <span class="zc-brand-kicker">SCOTT OUTPOST • HOLLOW ZERO</span>
                        <span class="zc-brand-title">${isEn ? 'Combat Terminal' : 'Terminal de Combat'}</span>
                    </div>
                </div>

                ${!isBattle ? `
                <div class="zc-mode-tabs" role="tablist">
                    <button type="button" class="zc-mode-tab ${activeMode === 'shiyu' ? 'active' : ''}" data-zcmode="shiyu">
                        ${isEn ? 'Shiyu Defense' : 'Défense Shiyu'}
                    </button>
                    <button type="button" class="zc-mode-tab is-assault ${activeMode === 'assault' ? 'active' : ''}" data-zcmode="assault">
                        ${isEn ? 'Deadly Assault' : 'Assaut Mortel'}
                    </button>
                    <button type="button" class="zc-mode-tab ${activeMode === 'challenge' ? 'active' : ''}" data-zcmode="challenge">
                        ${isEn ? 'Code Duel' : 'Défi Code'}
                    </button>
                </div>` : ''}

                <div class="zc-top-right">
                    <span class="zc-curr-chip" title="Polychromes">
                        <img src="assets/Gacha/polychrome.webp" alt="">
                        <span>${st.polychromes || 0}</span>
                    </span>
                    <span class="zc-curr-chip" title="${isEn ? 'Residual Signals' : 'Signaux résiduels'}">
                        ${rIco(14)}
                        <span>${st.residual || 0}</span>
                    </span>
                </div>
            </header>

            <div class="zc-body custom-scrollbar ${isBattle ? 'is-battle' : ''}" id="zc-body-mount"></div>
        `;

        document.getElementById('zc-btn-back')?.addEventListener('click', () => {
            if (activeView === 'battle') {
                stopBattleLoop();
                activeView = customMatchCfg ? 'hub' : 'prep';
                customMatchCfg = null;
                renderAll();
            } else if (activeView !== 'hub') {
                activeView = 'hub';
                renderAll();
            } else {
                closeCombatOverlay(false);
            }
        });

        overlayEl.querySelectorAll('[data-zcmode]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeMode = btn.getAttribute('data-zcmode');
                activeView = 'hub';
                renderAll();
            });
        });

        const body = document.getElementById('zc-body-mount');
        if (!body) return;

        if (activeView === 'hub') {
            if (activeMode === 'shiyu') renderShiyuHub(body, st, cs, isEn);
            else if (activeMode === 'assault') renderAssaultHub(body, st, cs, isEn);
            else renderChallengeHub(body, st, cs, isEn);
        } else if (activeView === 'prep') {
            renderSquadPrep(body, st, cs, isEn);
        } else if (activeView === 'battle') {
            mountBattleArena(body, isEn);
        } else if (activeView === 'result') {
            renderResultScreen(body, st, cs, isEn);
        }
    }

    // --- VUE 1A : HUB DÉFENSE DE SHIYU (7 NŒUDS) ---
    function renderShiyuHub(body, st, cs, isEn) {
        const bridge = window.ZZZGachaBridge;
        const rIco = (sz = 13) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');
        const clearedCount = SHIYU_NODES.filter(n => cs.shiyuBest[n.id]).length;
        const sCount = SHIYU_NODES.filter(n => cs.shiyuBest[n.id] === 'S').length;

        let maxUnlocked = 1;
        SHIYU_NODES.forEach(n => {
            if (cs.shiyuBest[n.id]) maxUnlocked = Math.max(maxUnlocked, n.id + 1);
        });

        body.innerHTML = `
            <div class="zc-container">
                <section class="zc-hub-hero">
                    <div class="zc-hub-copy">
                        <span class="zc-hub-tag">${isEn ? '7 PROGRESSIVE NODES' : '7 NŒUDS PROGRESSIFS'}</span>
                        <h2 class="zc-hub-title">${isEn ? 'Shiyu Defense' : 'Défense de Shiyu'}</h2>
                        <p class="zc-hub-desc">
                            ${isEn
                                ? 'Put your equipped Agents, W-Engines and Drive Discs to the test. Nodes 5–7 require 2 distinct squads (Side A + Side B).'
                                : 'Mettez vos Agents, Moteurs-Amplis et Disques à l\'épreuve. Les Nœuds 5 à 7 exigent 2 escouades distinctes (Côté A + Côté B).'}
                        </p>
                    </div>
                    <div class="zc-hub-kpis">
                        <div class="zc-kpi-card">
                            <small>${isEn ? 'Nodes Cleared' : 'Nœuds validés'}</small>
                            <strong>${clearedCount} / 7</strong>
                        </div>
                        <div class="zc-kpi-card">
                            <small>${isEn ? 'S-Ranks' : 'Rangs S'}</small>
                            <strong>${sCount} / 7</strong>
                        </div>
                    </div>
                </section>

                <div class="zc-nodes-grid">
                    ${SHIYU_NODES.map(node => {
                        const rank = cs.shiyuBest[node.id] || '';
                        const claimed = !!cs.shiyuClaimed[node.id];
                        const locked = node.id > maxUnlocked;
                        const mainSide = node.sides[0];
                        const weakAll = [...new Set(node.sides.flatMap(s => s.weak))];
                        const bossLabel = node.double
                            ? `${isEn ? node.sides[0].bossEn : node.sides[0].bossFr}  /  ${isEn ? node.sides[1].bossEn : node.sides[1].bossFr}`
                            : (isEn ? mainSide.bossEn : mainSide.bossFr);

                        return `
                        <button type="button" class="zc-node-card ${node.double ? 'is-double' : ''} ${rank === 'S' ? 'is-cleared-S' : ''} ${locked ? 'is-locked' : ''}" data-pick-node="${node.id}" ${locked ? 'disabled' : ''}>
                            <div class="zc-node-top">
                                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                    <span class="zc-node-num">${isEn ? `Node 0${node.id}` : `Nœud 0${node.id}`}</span>
                                    <span class="zc-node-squad-tag">${node.double ? (isEn ? '2 Squads (A+B)' : '2 Escouades (A+B)') : (isEn ? '1 Squad' : '1 Escouade')}</span>
                                </div>
                                <span class="zc-node-rank ${rank ? `rank-${rank}` : ''}">${rank || (locked ? '🔒' : '—')}</span>
                            </div>

                            <div class="zc-node-boss">${bossLabel}</div>

                            <div class="zc-node-meta">
                                ${weakAll.map(w => `
                                    <span class="zc-elem-pill is-weak">
                                        <img src="assets/Icone/${ELEM_ICON[w]}" alt="">
                                        <span>${isEn ? 'Weak' : 'Faib.'} ${tEl(w, isEn)}</span>
                                    </span>`).join('')}
                            </div>

                            <div class="zc-node-foot">
                                <div class="zc-reward-chips">
                                    <span class="zc-rchip ${claimed ? 'is-claimed' : ''}">
                                        <img src="assets/Gacha/polychrome.webp" alt="">+${node.poly}
                                    </span>
                                    <span class="zc-rchip ${claimed ? 'is-claimed' : ''}" style="color:#38bdf8;">
                                        ${rIco(12)}+${node.res}
                                    </span>
                                </div>
                                <span class="zc-node-go">${locked ? (isEn ? 'Locked' : 'Verrouillé') : (rank ? (isEn ? 'Replay →' : 'Rejouer →') : (isEn ? 'Deploy →' : 'Combattre →'))}</span>
                            </div>
                        </button>`;
                    }).join('')}
                </div>
            </div>
        `;

        body.querySelectorAll('[data-pick-node]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-pick-node'), 10);
                const node = SHIYU_NODES.find(n => n.id === id);
                if (!node) return;
                activeNode = node;
                isAssaultRun = false;
                activePrepSide = 0;
                activePrepSlot = 0;
                activeView = 'prep';
                renderAll();
            });
        });
    }

    // --- VUE 1B : HUB ASSAUT MORTEL HEBDOMADAIRE ---
    function renderAssaultHub(body, st, cs, isEn) {
        const bridge = window.ZZZGachaBridge;
        const rIco = (sz = 13) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');
        const { weekKey, boss } = getWeeklyBoss();
        const wkRec = cs.assaultWeekly[weekKey] || { bestScore: 0, claimedStars: 0, bestSquad: [] };
        const bestStars = ASSAULT_STARS.filter(t => wkRec.bestScore >= t.pts).length;

        body.innerHTML = `
            <div class="zc-container">
                <section class="zc-hub-hero is-assault">
                    <div class="zc-hub-copy">
                        <span class="zc-hub-tag">${isEn ? `WEEKLY BOSS • ${weekKey}` : `BOSS DE LA SEMAINE • ${weekKey}`}</span>
                        <h2 class="zc-hub-title">${isEn ? boss.bossEn : boss.bossFr}</h2>
                        <p class="zc-hub-desc">${isEn ? boss.modEn : boss.modFr}</p>
                    </div>
                    <div class="zc-hub-kpis">
                        <div class="zc-kpi-card">
                            <small>${isEn ? 'Weekly Record' : 'Record Semaine'}</small>
                            <strong>${fmtNum(wkRec.bestScore)}</strong>
                        </div>
                        <div class="zc-kpi-card">
                            <small>${isEn ? 'Rating' : 'Étoiles'}</small>
                            <strong>${'★'.repeat(bestStars)}${'☆'.repeat(3 - bestStars)}</strong>
                        </div>
                    </div>
                </section>

                <div class="zc-assault-grid">
                    <div class="zc-assault-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                            <div class="zc-node-meta">
                                ${boss.weak.map(w => `<span class="zc-elem-pill is-weak"><img src="assets/Icone/${ELEM_ICON[w]}" alt=""><span>${isEn ? 'Weak' : 'Faiblesse'} ${tEl(w, isEn)}</span></span>`).join('')}
                                ${boss.resist.map(r => `<span class="zc-elem-pill is-res"><img src="assets/Icone/${ELEM_ICON[r]}" alt=""><span>${isEn ? 'Resist' : 'Résistance'} ${tEl(r, isEn)}</span></span>`).join('')}
                            </div>
                            <span class="zc-node-squad-tag">30s • ${isEn ? 'Score Attack' : 'Course au Score'}</span>
                        </div>

                        <div class="zc-stars-row">
                            ${ASSAULT_STARS.map(tier => {
                                const reached = wkRec.bestScore >= tier.pts;
                                const claimed = (wkRec.claimedStars || 0) >= tier.stars;
                                return `
                                <div class="zc-star-tier ${reached ? 'is-reached' : ''}">
                                    <span class="zc-star-icons">${'★'.repeat(tier.stars)}</span>
                                    <span class="zc-star-pts">${fmtNum(tier.pts)} pts</span>
                                    <div class="zc-reward-chips">
                                        <span class="zc-rchip ${claimed ? 'is-claimed' : ''}"><img src="assets/Gacha/polychrome.webp" alt="">+${tier.poly}</span>
                                        <span class="zc-rchip ${claimed ? 'is-claimed' : ''}" style="color:#38bdf8;">${rIco(11)}+${tier.res}</span>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>

                        ${rivalChallenge && rivalChallenge.w === weekKey ? `
                        <div class="zc-rival-banner">
                            <div style="display:flex;flex-direction:column;gap:2px;">
                                <span style="font-size:10px;font-weight:900;text-transform:uppercase;color:#38bdf8;">${isEn ? 'Active Rival Target' : 'Défi Rival Actif'}</span>
                                <strong style="font-family:'Montserrat',monospace;font-size:13px;color:#fff;">${rivalChallenge.p || 'Proxy'} — ${fmtNum(rivalChallenge.s)} pts</strong>
                            </div>
                            <button type="button" class="zc-mini-toggle" id="zc-clear-rival">✕</button>
                        </div>` : ''}

                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:auto;">
                            ${wkRec.bestScore > 0 ? `
                            <button type="button" class="zc-btn" id="zc-copy-weekly-code">
                                ${isEn ? 'Copy My Challenge Code' : 'Copier mon Code Défi'}
                            </button>` : '<div></div>'}
                            <button type="button" class="zc-btn is-danger" id="zc-start-assault-prep">
                                ${isEn ? 'Prepare Assault →' : "Préparer l'Assaut →"}
                            </button>
                        </div>
                    </div>

                    <div class="zc-challenge-panel">
                        <span class="zc-hub-tag" style="background:#38bdf8;">${isEn ? 'ASYNC COMMUNITY DUEL' : 'DUEL COMMUNAUTAIRE PAR CODE'}</span>
                        <h3 style="margin:0;font-family:'Montserrat',sans-serif;font-weight:900;font-style:italic;font-size:18px;text-transform:uppercase;color:#fff;">
                            ${isEn ? 'Beat a Friend\'s Score' : 'Battre le record d\'un ami'}
                        </h3>
                        <p class="zc-hub-desc">
                            ${isEn
                                ? 'Paste a friend\'s Deadly Assault code (ZC1-...) to compare your run live on the exact same weekly boss.'
                                : 'Collez le code Assaut Mortel d\'un ami (ZC1-...) pour comparer votre score en direct sur le même boss de la semaine.'}
                        </p>
                        <textarea class="zc-code-input" id="zc-rival-input" placeholder="ZC1-eyJ3IjoiMjAyNi1X..."></textarea>
                        <button type="button" class="zc-btn is-primary" id="zc-load-rival-code">
                            ${isEn ? 'Load Rival & Fight' : 'Charger le Défi & Combattre'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('zc-start-assault-prep')?.addEventListener('click', () => {
            isAssaultRun = true;
            activeNode = { id: 'assault', double: false, sides: [boss], weekKey };
            activePrepSide = 0;
            activePrepSlot = 0;
            activeView = 'prep';
            renderAll();
        });

        document.getElementById('zc-clear-rival')?.addEventListener('click', () => {
            rivalChallenge = null;
            renderAll();
        });

        document.getElementById('zc-copy-weekly-code')?.addEventListener('click', () => {
            const code = encodeChallengeCode({
                w: weekKey, b: boss.id, s: wkRec.bestScore,
                p: 'Proxy', t: wkRec.bestSquad || squadA.filter(Boolean)
            });
            copyToClipboard(code, isEn ? 'Challenge code copied ✓' : 'Code Défi copié ✓');
        });

        document.getElementById('zc-load-rival-code')?.addEventListener('click', () => {
            const raw = document.getElementById('zc-rival-input')?.value || '';
            const parsed = decodeChallengeCode(raw);
            if (!parsed) {
                bridge.showToast?.(isEn ? 'Invalid Challenge Code' : 'Code Défi invalide', 'danger');
                return;
            }
            rivalChallenge = parsed;
            const targetBoss = ASSAULT_BOSSES.find(b => b.id === parsed.b) || boss;
            isAssaultRun = true;
            activeNode = { id: 'assault', double: false, sides: [targetBoss], weekKey: parsed.w || weekKey };
            activePrepSide = 0;
            activePrepSlot = 0;
            activeView = 'prep';
            bridge.showToast?.(isEn ? `Target loaded: ${fmtNum(parsed.s)} pts` : `Défi chargé : ${fmtNum(parsed.s)} pts`);
            renderAll();
        });
    }

    // --- VUE 1C : ONGLET DÉFI CODE / FUTUR SALON MULTI ---
    function renderChallengeHub(body, st, cs, isEn) {
        const { weekKey, boss } = getWeeklyBoss();
        const wkRec = cs.assaultWeekly[weekKey] || { bestScore: 0, bestSquad: [] };

        body.innerHTML = `
            <div class="zc-container">
                <section class="zc-hub-hero">
                    <div class="zc-hub-copy">
                        <span class="zc-hub-tag" style="background:#38bdf8;">${isEn ? 'CHALLENGE CODE & MULTIPLAYER' : 'DÉFI PAR CODE & MULTIJOUEUR'}</span>
                        <h2 class="zc-hub-title">${isEn ? 'Squad Challenge Arena' : 'Arène de Défis'}</h2>
                        <p class="zc-hub-desc">
                            ${isEn
                                ? 'Export your weekly Assault record as a compact code and share it on Discord, or import a rival\'s code to try to beat their run.'
                                : 'Exportez votre record Assaut Mortel en un code court à partager sur Discord, ou collez celui d\'un autre Proxy pour tenter de le battre.'}
                        </p>
                    </div>
                </section>

                <div class="zc-assault-grid">
                    <div class="zc-challenge-panel">
                        <h3 style="margin:0;font-family:'Montserrat',sans-serif;font-weight:900;font-style:italic;font-size:17px;text-transform:uppercase;color:#d7f70c;">
                            ${isEn ? '1. Share My Score' : '1. Partager mon Record'}
                        </h3>
                        <p class="zc-hub-desc">
                            ${wkRec.bestScore > 0
                                ? (isEn ? `Current weekly record (${weekKey}): ${fmtNum(wkRec.bestScore)} pts.` : `Record actuel de la semaine (${weekKey}) : ${fmtNum(wkRec.bestScore)} pts.`)
                                : (isEn ? 'Complete a Deadly Assault run first to generate your challenge code.' : 'Terminez d\'abord un Assaut Mortel cette semaine pour générer votre code.')}
                        </p>
                        <input type="text" id="zc-my-pseudo" class="gacha-col-search" style="width:100%;height:38px;" maxlength="18" placeholder="${isEn ? 'Your Proxy nickname (e.g. Lil)' : 'Votre pseudo Proxy (ex. Lil)'}" value="${(cs.playerName || '').replace(/"/g, '&quot;')}">
                        <button type="button" class="zc-btn is-primary" id="zc-export-my-code" ${wkRec.bestScore <= 0 ? 'disabled' : ''}>
                            ${isEn ? 'Copy My Challenge Code' : 'Copier mon Code Défi'}
                        </button>
                    </div>

                    <div class="zc-challenge-panel">
                        <h3 style="margin:0;font-family:'Montserrat',sans-serif;font-weight:900;font-style:italic;font-size:17px;text-transform:uppercase;color:#38bdf8;">
                            ${isEn ? '2. Challenge a Rival' : '2. Relever un Défi'}
                        </h3>
                        <textarea class="zc-code-input" id="zc-import-code-area" placeholder="ZC1-..."></textarea>
                        <button type="button" class="zc-btn is-danger" id="zc-import-and-play">
                            ${isEn ? 'Accept Challenge →' : 'Relever le Défi →'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('zc-export-my-code')?.addEventListener('click', () => {
            const pseudo = (document.getElementById('zc-my-pseudo')?.value || '').trim() || 'Proxy';
            cs.playerName = pseudo;
            window.ZZZGachaBridge.saveState(st);
            const code = encodeChallengeCode({
                w: weekKey, b: boss.id, s: wkRec.bestScore, p: pseudo, t: wkRec.bestSquad || squadA.filter(Boolean)
            });
            copyToClipboard(code, isEn ? 'Challenge code copied ✓' : 'Code Défi copié ✓');
        });

        document.getElementById('zc-import-and-play')?.addEventListener('click', () => {
            const raw = document.getElementById('zc-import-code-area')?.value || '';
            const parsed = decodeChallengeCode(raw);
            if (!parsed) {
                window.ZZZGachaBridge?.showToast?.(isEn ? 'Invalid Challenge Code' : 'Code Défi invalide', 'danger');
                return;
            }
            rivalChallenge = parsed;
            const targetBoss = ASSAULT_BOSSES.find(b => b.id === parsed.b) || boss;
            isAssaultRun = true;
            activeNode = { id: 'assault', double: false, sides: [targetBoss], weekKey: parsed.w || weekKey };
            activePrepSide = 0;
            activePrepSlot = 0;
            activeView = 'prep';
            renderAll();
        });
    }

    function copyToClipboard(text, toastMsg) {
        const done = () => window.ZZZGachaBridge?.showToast?.(toastMsg);
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
        } else {
            fallbackCopy(text, done);
        }
    }

    function fallbackCopy(text, cb) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); cb(); } catch (e) {}
        document.body.removeChild(ta);
    }

    // --- VUE 2 : PRÉPARATION D'ESCOUADE (3 AGENTS OU DOUBLE A+B) ---
    function renderSquadPrep(body, st, cs, isEn) {
        const bridge = window.ZZZGachaBridge;
        const owned = getOwnedList();
        const isDouble = !!activeNode?.double;
        const curSquad = activePrepSide === 0 ? squadA : squadB;
        const otherSquad = activePrepSide === 0 ? squadB : squadA;
        const sideBoss = activeNode.sides[activePrepSide] || activeNode.sides[0];

        const curFighters = curSquad.map(k => (k ? buildFighterProfile(k) : null));
        const syn = computeSquadSynergies(curFighters, isEn);

        const canLaunch = isDouble
            ? (squadA.some(Boolean) && squadB.some(Boolean))
            : squadA.some(Boolean);

        const renderSlots = (squadArr, sideIdx) => squadArr.map((agKey, idx) => {
            const f = agKey ? buildFighterProfile(agKey) : null;
            const isSel = sideIdx === activePrepSide && idx === activePrepSlot;
            if (!f) {
                return `
                <div class="zc-slot-card ${isSel ? 'is-active-pick' : ''}" data-pside="${sideIdx}" data-pslot="${idx}">
                    <span style="font-size:22px;color:#52525b;font-weight:900;">+</span>
                    <span class="zc-slot-sub" style="color:#71717a;">${isEn ? `Agent ${idx + 1}` : `Agent ${idx + 1}`}</span>
                </div>`;
            }
            return `
            <div class="zc-slot-card is-filled ${isSel ? 'is-active-pick' : ''}" data-pside="${sideIdx}" data-pslot="${idx}">
                <button type="button" class="zc-slot-rm" data-rm-side="${sideIdx}" data-rm-slot="${idx}" aria-label="Retirer">✕</button>
                <div class="zc-slot-ava rank-${f.rank}">
                    <img src="${f.img}" alt="${f.name}">
                </div>
                <span class="zc-slot-name">${f.name}</span>
                <span class="zc-slot-sub">${f.grade} • M${f.mindscape}</span>
            </div>`;
        }).join('');

        // Classe le roster : agents faibles au boss & mieux buildés en premier
        const rosterOrdered = [...owned].map(a => {
            const snap = window.ZZZBuilds?.getAgentSnapshot?.(a.rawKey);
            const weakHit = sideBoss.weak.includes(baseElem(a.element)) ? 1 : 0;
            return { a, grade: snap?.calc?.grade || 'C', score: snap?.calc?.finalScore || 0, weakHit };
        }).sort((x, y) => (y.weakHit - x.weakHit) || (y.score - x.score));

        body.innerHTML = `
            <div class="zc-container">
                <div class="zc-prep-layout">
                    <!-- COLONNE GAUCHE : ESCOUADE(S) & INFOS BOSS -->
                    <div class="zc-prep-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                            <div>
                                <span class="zc-hub-tag" style="${isAssaultRun ? 'background:#f05432;' : ''}">
                                    ${isAssaultRun ? (isEn ? 'DEADLY ASSAULT' : 'ASSAUT MORTEL') : (isEn ? activeNode.nameEn : activeNode.nameFr)}
                                </span>
                                <h3 style="margin:6px 0 0;font-family:'Montserrat',sans-serif;font-weight:900;font-style:italic;font-size:19px;text-transform:uppercase;color:#fff;">
                                    ${isEn ? sideBoss.bossEn : sideBoss.bossFr}
                                </h3>
                            </div>
                            <div class="zc-node-meta">
                                ${sideBoss.weak.map(w => `<span class="zc-elem-pill is-weak"><img src="assets/Icone/${ELEM_ICON[w]}" alt=""><span>${tEl(w, isEn)}</span></span>`).join('')}
                                ${sideBoss.resist.map(r => `<span class="zc-elem-pill is-res"><img src="assets/Icone/${ELEM_ICON[r]}" alt=""><span>-${tEl(r, isEn)}</span></span>`).join('')}
                            </div>
                        </div>

                        ${isDouble ? `
                        <div class="zc-mode-tabs" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
                            <button type="button" class="zc-mode-tab ${activePrepSide === 0 ? 'active' : ''}" data-switch-side="0">
                                ${isEn ? `Side A (${squadA.filter(Boolean).length}/3)` : `Côté A (${squadA.filter(Boolean).length}/3)`}
                            </button>
                            <button type="button" class="zc-mode-tab is-assault ${activePrepSide === 1 ? 'active' : ''}" data-switch-side="1">
                                ${isEn ? `Side B (${squadB.filter(Boolean).length}/3)` : `Côté B (${squadB.filter(Boolean).length}/3)`}
                            </button>
                        </div>` : ''}

                        <div class="zc-squad-slots">
                            ${renderSlots(curSquad, activePrepSide)}
                        </div>

                        <div class="zc-synergy-strip">
                            ${syn.badges.map(b => `<span class="zc-syn-pill ${b.ok ? '' : 'is-warn'}">${b.ok ? '⚡ ' : ''}${b.txt}</span>`).join('')}
                        </div>

                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06);">
                            <button type="button" class="zc-mini-toggle ${cs.autoMode ? 'active' : ''}" id="zc-prep-auto">
                                ${isEn ? 'Auto-Combat:' : 'Combat Auto :'} ${cs.autoMode ? 'ON' : 'OFF'}
                            </button>
                            <div style="display:flex;align-items:center;gap:8px;">
                                <button type="button" class="zc-btn" id="zc-auto-squad" style="height:38px;padding:0 14px;font-size:11px;">
                                    ★ ${isEn ? 'Best Squad' : 'Auto-Équipe'}
                                </button>
                                <button type="button" class="zc-btn ${isAssaultRun ? 'is-danger' : 'is-primary'}" id="zc-launch-battle" ${!canLaunch ? 'disabled' : ''}>
                                    ${isEn ? 'DEPLOY →' : 'LANCER LE COMBAT →'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- COLONNE DROITE : ROSTER D'AGENTS DÉBLOQUÉS -->
                    <div class="zc-prep-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                            <strong style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:12px;text-transform:uppercase;color:#e4e4e7;">
                                ${isEn ? `Your Agents (${owned.length})` : `Vos Agents (${owned.length})`}
                            </strong>
                            <span style="font-size:10.5px;color:#9ca3af;">
                                ${isEn ? 'Sorted by boss weakness & build grade' : 'Triés par faiblesse boss & note build'}
                            </span>
                        </div>

                        <div class="zc-roster-grid custom-scrollbar">
                            ${rosterOrdered.map(({ a, grade, weakHit }) => {
                                const inCur = curSquad.includes(a.rawKey);
                                const inOther = isDouble && otherSquad.includes(a.rawKey);
                                return `
                                <div class="zc-roster-item ${inCur ? 'is-picked' : ''} ${inOther ? 'is-used-other' : ''}" data-pick-agent="${a.rawKey}">
                                    <div class="zc-roster-thumb">
                                        <img src="${a.img}" loading="lazy" decoding="async" alt="">
                                        <span class="zc-roster-grade">${grade}</span>
                                        ${inCur ? `<span class="zc-roster-badge-in">✓</span>` : (weakHit ? `<span class="zc-roster-badge-in" style="background:#4ade80;">▲</span>` : '')}
                                    </div>
                                    <div class="zc-roster-meta">
                                        <strong>${bridge.itemName(a)}</strong>
                                        <span>${tEl(a.element, isEn)}</span>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        body.querySelectorAll('[data-switch-side]').forEach(btn => {
            btn.addEventListener('click', () => {
                activePrepSide = parseInt(btn.getAttribute('data-switch-side'), 10) || 0;
                activePrepSlot = 0;
                renderAll();
            });
        });

        body.querySelectorAll('[data-pslot]').forEach(el => {
            el.addEventListener('click', (ev) => {
                if (ev.target.closest('.zc-slot-rm')) return;
                activePrepSide = parseInt(el.getAttribute('data-pside'), 10) || 0;
                activePrepSlot = parseInt(el.getAttribute('data-pslot'), 10) || 0;
                renderAll();
            });
        });

        body.querySelectorAll('[data-rm-slot]').forEach(btn => {
            btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const s = parseInt(btn.getAttribute('data-rm-side'), 10) || 0;
                const sl = parseInt(btn.getAttribute('data-rm-slot'), 10) || 0;
                if (s === 0) squadA[sl] = null;
                else squadB[sl] = null;
                activePrepSide = s;
                activePrepSlot = sl;
                persistSquads();
                renderAll();
            });
        });

        body.querySelectorAll('[data-pick-agent]').forEach(card => {
            card.addEventListener('click', () => {
                if (card.classList.contains('is-used-other')) return;
                const key = card.getAttribute('data-pick-agent');
                const arr = activePrepSide === 0 ? squadA : squadB;
                const existingIdx = arr.indexOf(key);
                if (existingIdx !== -1) {
                    arr[existingIdx] = null;
                    activePrepSlot = existingIdx;
                } else {
                    arr[activePrepSlot] = key;
                    const nextEmpty = arr.findIndex(x => !x);
                    if (nextEmpty !== -1) activePrepSlot = nextEmpty;
                }
                persistSquads();
                renderAll();
            });
        });

        document.getElementById('zc-prep-auto')?.addEventListener('click', () => {
            cs.autoMode = !cs.autoMode;
            bridge.saveState(st);
            renderAll();
        });

        document.getElementById('zc-auto-squad')?.addEventListener('click', () => {
            const arr = activePrepSide === 0 ? squadA : squadB;
            const other = isDouble ? (activePrepSide === 0 ? squadB : squadA) : [];
            const picks = rosterOrdered.filter(x => !other.includes(x.a.rawKey)).slice(0, 3).map(x => x.a.rawKey);
            arr[0] = picks[0] || null;
            arr[1] = picks[1] || null;
            arr[2] = picks[2] || null;
            persistSquads();
            renderAll();
        });

        document.getElementById('zc-launch-battle')?.addEventListener('click', () => {
            if (!canLaunch) return;
            persistSquads();
            startBattleRun(0, null);
        });
    }

    // ========================================================
    // VUE 3 : MOTEUR DE COMBAT TEMPS RÉEL 60 FPS
    // ========================================================
    function startBattleRun(sideIdx = 0, carrySideA = null) {
        stopBattleLoop();
        const st = window.ZZZGachaBridge.getState();
        const cs = ensureCombatState(st);
        const bossCfg = activeNode.sides[sideIdx] || activeNode.sides[0];
        const rawSquad = sideIdx === 0 ? squadA : squadB;
        const fighters = rawSquad.map(k => (k ? buildFighterProfile(k) : null)).filter(Boolean);
        if (fighters.length === 0) return;

        const syn = computeSquadSynergies(fighters, isEnLang());

        battleState = {
            sideIdx,
            carrySideA,
            boss: bossCfg,
            isAssault: isAssaultRun,
            duration: 30,
            timeLeft: 30,
            elapsed: 0,
            fighters,
            activeIdx: 0,
            syn,
            autoMode: !!cs.autoMode,
            // Boss stats
            hpMax: isAssaultRun ? 2500000 : bossCfg.hp,
            hp: isAssaultRun ? 2500000 : bossCfg.hp,
            daze: 0,
            dazeMax: bossCfg.dazeMax || 120,
            stunLeft: 0,
            anomGauge: 0,
            anomElem: fighters[0].elem,
            lastAnomElem: null,
            lastAnomTime: -99,
            // Ressources escouade
            decibels: 900,
            atkBuffLeft: 0,
            parryBuffLeft: 0,
            combo: 0,
            // Score & télémétrie
            totalDmg: 0,
            perfScore: 0,
            parriesHit: 0,
            stunsTriggered: 0,
            disordersTriggered: 0,
            // Timers boucle
            basicTimer: 0.25,
            parryCooldown: bossCfg.id === 'typhon' ? 3.2 : 4.1,
            qteLeft: 0,
            qteDuration: 1.25,
            chainOpen: false,
            chainTimer: 0,
            lastFrameTs: 0,
            finished: false,
            // Réfs DOM mises en cache au montage (0 querySelector pendant la boucle)
            dom: null
        };

        activeView = 'battle';
        renderAll();
    }

    function mountBattleArena(body, isEn) {
        const bs = battleState;
        if (!bs) return;
        const activeF = bs.fighters[bs.activeIdx];
        const sideBanner = activeNode?.double
            ? (bs.sideIdx === 0 ? (isEn ? 'SIDE A' : 'CÔTÉ A') : (isEn ? 'SIDE B' : 'CÔTÉ B'))
            : (bs.isAssault ? (isEn ? 'DEADLY ASSAULT' : 'ASSAUT MORTEL') : `SHIYU 0${activeNode.id}`);

        body.innerHTML = `
            <div class="zc-arena">
                <!-- HUD SUPÉRIEUR -->
                <div class="zc-hud-top">
                    <div class="zc-hud-row">
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span class="zc-hub-tag" style="${bs.isAssault ? 'background:#f05432;' : ''}">${sideBanner}</span>
                            <span class="zc-timer-pill" id="zc-b-timer">30.0s</span>
                        </div>
                        <div class="zc-score-box">
                            <small>${bs.isAssault ? 'SCORE' : 'DPS'}</small>
                            <strong id="zc-b-score">0</strong>
                        </div>
                        <div class="zc-hud-controls">
                            <button type="button" class="zc-mini-toggle ${bs.autoMode ? 'active' : ''}" id="zc-b-auto">
                                AUTO ${bs.autoMode ? 'ON' : 'OFF'}
                            </button>
                        </div>
                    </div>

                    <div class="zc-boss-bars">
                        <div class="zc-boss-head">
                            <span class="zc-boss-name">${isEn ? bs.boss.bossEn : bs.boss.bossFr}</span>
                            <span class="zc-boss-hp-txt" id="zc-b-hptxt">${bs.isAssault ? (isEn ? 'ENDLESS SCORE' : 'DÉGÂTS CUMULÉS') : `${fmtNum(bs.hp)} / ${fmtNum(bs.hpMax)}`}</span>
                        </div>
                        <div class="zc-hp-track">
                            <div class="zc-hp-fill" id="zc-b-hpfill" style="transform:scaleX(1);"></div>
                        </div>
                        <div class="zc-sub-bars">
                            <div class="zc-meter-block">
                                <div class="zc-meter-lbl">
                                    <span>${isEn ? 'Daze / Stun' : 'Étourdissement'}</span>
                                    <span id="zc-b-dazetxt">0%</span>
                                </div>
                                <div class="zc-meter-track">
                                    <div class="zc-daze-fill" id="zc-b-dazefill" style="transform:scaleX(0);"></div>
                                </div>
                            </div>
                            <div class="zc-meter-block">
                                <div class="zc-meter-lbl">
                                    <span>${isEn ? 'Anomaly' : 'Anomalie'}</span>
                                    <span id="zc-b-anomtxt">0%</span>
                                </div>
                                <div class="zc-meter-track">
                                    <div class="zc-anom-fill" id="zc-b-anomfill" style="transform:scaleX(0);"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SCÈNE CENTRALE -->
                <div class="zc-stage" id="zc-b-stage" style="--zc-boss-col:${bs.boss.color || '#f05432'};--zc-elem-glow:${activeF.color}30;">
                    <div class="zc-stage-wm" id="zc-b-wm">${activeF.name}</div>
                    <img class="zc-active-agent-art" id="zc-b-art" src="assets/splash/${activeF.key}.webp" onerror="this.onerror=null;this.src='${activeF.img}';" alt="">

                    <div class="zc-boss-entity" id="zc-b-boss">
                        <span class="zc-boss-ring r1"></span>
                        <span class="zc-boss-ring r2"></span>
                        <div class="zc-boss-core">${bs.boss.code || 'BOSS'}</div>
                    </div>

                    <div class="zc-status-strip">
                        <div class="zc-buffs-list" id="zc-b-buffs"></div>
                        <div class="zc-combo-box">
                            <span class="zc-combo-num" id="zc-b-combo">0</span>
                            <span class="zc-combo-lbl">COMBO</span>
                        </div>
                    </div>

                    <button type="button" class="zc-qte-prompt" id="zc-b-qte" aria-label="Parade dorée">
                        <span class="zc-qte-ring-outer" id="zc-b-qte-ring"></span>
                        <span class="zc-qte-core">
                            <span>${isEn ? 'PARRY!' : 'PARADE !'}</span>
                            <small>${isEn ? 'SPACE' : 'ESPACE'}</small>
                        </span>
                    </button>

                    <div class="zc-dmg-layer" id="zc-b-dmgs"></div>

                    <div class="zc-chain-overlay" id="zc-b-chain">
                        <span class="zc-chain-title">⚡ ${isEn ? 'CHAIN ATTACK — PICK AGENT' : 'ENCHAÎNEMENT — CHOISIR UN AGENT'}</span>
                        <div class="zc-chain-picks" id="zc-b-chain-picks"></div>
                    </div>
                </div>

                <!-- DECK INFÉRIEUR : 3 AGENTS + 3 BOUTONS D'ACTION -->
                <div class="zc-combat-dock">
                    <div class="zc-squad-hud" id="zc-b-squad">
                        ${bs.fighters.map((f, idx) => `
                        <button type="button" class="zc-agent-hud ${idx === 0 ? 'is-active' : ''}" data-switch-f="${idx}">
                            <img src="${f.img}" alt="${f.name}">
                            <div class="zc-ah-meta">
                                <div class="zc-ah-top">
                                    <span class="zc-ah-name">${f.name}</span>
                                    <span class="zc-ah-key">${idx + 1}</span>
                                </div>
                                <div class="zc-en-track">
                                    <div class="zc-en-fill" id="zc-b-en-${idx}" style="transform:scaleX(${f.energy / 100});"></div>
                                </div>
                            </div>
                        </button>`).join('')}
                    </div>

                    <div class="zc-skills-bar">
                        <button type="button" class="zc-skill-btn is-ex" id="zc-btn-ex" disabled>
                            <strong>${isEn ? 'EX Special' : 'Attaque EX'} [E]</strong>
                            <span id="zc-lbl-ex">35 / 60</span>
                        </button>
                        <button type="button" class="zc-skill-btn is-parry" id="zc-btn-parry" disabled>
                            <strong>${isEn ? 'Golden Parry' : 'Parade Dorée'}</strong>
                            <span id="zc-lbl-parry">${isEn ? 'Watch ring' : 'En attente'}</span>
                        </button>
                        <button type="button" class="zc-skill-btn is-ult" id="zc-btn-ult" disabled>
                            <strong>${isEn ? 'Ultimate' : 'Ultime'} [R]</strong>
                            <span id="zc-lbl-ult">900 / 3000</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        bs.dom = {
            timer: document.getElementById('zc-b-timer'),
            score: document.getElementById('zc-b-score'),
            hpTxt: document.getElementById('zc-b-hptxt'),
            hpFill: document.getElementById('zc-b-hpfill'),
            dazeTxt: document.getElementById('zc-b-dazetxt'),
            dazeFill: document.getElementById('zc-b-dazefill'),
            anomTxt: document.getElementById('zc-b-anomtxt'),
            anomFill: document.getElementById('zc-b-anomfill'),
            stage: document.getElementById('zc-b-stage'),
            wm: document.getElementById('zc-b-wm'),
            art: document.getElementById('zc-b-art'),
            boss: document.getElementById('zc-b-boss'),
            buffs: document.getElementById('zc-b-buffs'),
            combo: document.getElementById('zc-b-combo'),
            qte: document.getElementById('zc-b-qte'),
            qteRing: document.getElementById('zc-b-qte-ring'),
            dmgs: document.getElementById('zc-b-dmgs'),
            chain: document.getElementById('zc-b-chain'),
            chainPicks: document.getElementById('zc-b-chain-picks'),
            btnEx: document.getElementById('zc-btn-ex'),
            lblEx: document.getElementById('zc-lbl-ex'),
            btnParry: document.getElementById('zc-btn-parry'),
            lblParry: document.getElementById('zc-lbl-parry'),
            btnUlt: document.getElementById('zc-btn-ult'),
            lblUlt: document.getElementById('zc-lbl-ult'),
            agentBtns: Array.from(body.querySelectorAll('[data-switch-f]')),
            enFills: bs.fighters.map((_, idx) => document.getElementById(`zc-b-en-${idx}`))
        };

        document.getElementById('zc-b-auto')?.addEventListener('click', (e) => {
            bs.autoMode = !bs.autoMode;
            e.currentTarget.classList.toggle('active', bs.autoMode);
            e.currentTarget.textContent = `AUTO ${bs.autoMode ? 'ON' : 'OFF'}`;
            const st = window.ZZZGachaBridge.getState();
            ensureCombatState(st).autoMode = bs.autoMode;
            window.ZZZGachaBridge.saveState(st);
        });

        bs.dom.agentBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-switch-f'), 10);
                if (bs.chainOpen) executeChainPick(idx);
                else switchActiveFighter(idx);
            });
        });

        bs.dom.btnEx?.addEventListener('click', triggerExAction);
        bs.dom.btnParry?.addEventListener('click', triggerParryAction);
        bs.dom.qte?.addEventListener('click', triggerParryAction);
        bs.dom.btnUlt?.addEventListener('click', triggerUltAction);

        bs.lastFrameTs = performance.now();
        battleLoopId = requestAnimationFrame(battleTick);
    }

    function spawnFloatingText(text, cls = '') {
        const layer = battleState?.dom?.dmgs;
        if (!layer) return;
        if (layer.childElementCount > 18) layer.firstElementChild?.remove();
        const el = document.createElement('span');
        el.className = `zc-dmg-num ${cls}`;
        el.textContent = text;
        const rx = 46 + Math.random() * 34;
        const ry = 22 + Math.random() * 44;
        el.style.left = `${rx.toFixed(1)}%`;
        el.style.top = `${ry.toFixed(1)}%`;
        layer.appendChild(el);
        setTimeout(() => el.remove(), 730);
    }

    function flashStage(cls) {
        const stg = battleState?.dom?.stage;
        if (!stg) return;
        stg.classList.remove('is-shake', 'is-parry-flash', 'is-ult-flash');
        void stg.offsetWidth;
        stg.classList.add(cls);
    }

    function switchActiveFighter(idx) {
        const bs = battleState;
        if (!bs || bs.finished || idx < 0 || idx >= bs.fighters.length || idx === bs.activeIdx) return;
        bs.activeIdx = idx;
        const f = bs.fighters[idx];
        bs.dom.wm.textContent = f.name;
        bs.dom.stage.style.setProperty('--zc-elem-glow', `${f.color}32`);
        bs.dom.art.onerror = function () { this.onerror = null; this.src = f.img; };
        bs.dom.art.src = `assets/splash/${f.key}.webp`;
        bs.dom.agentBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    }

    function applyDamage(fighter, mult, opts = {}) {
        const bs = battleState;
        if (!bs || bs.finished) return 0;

        const weakHit = bs.boss.weak.includes(fighter.elem);
        const resHit = bs.boss.resist.includes(fighter.elem);
        const elemMod = weakHit ? 1.25 : (resHit ? 0.75 : 1.0);

        const stunMult = bs.stunLeft > 0 ? (bs.boss.id === 'butcher' ? 2.0 : 1.75) : 1.0;
        const buffMult = (bs.atkBuffLeft > 0 ? 1.35 : 1.0) * (bs.parryBuffLeft > 0 ? 1.20 : 1.0);
        const exMod = (opts.isEx && bs.boss.id === 'typhon') ? 1.25 : 1.0;

        const isCrit = opts.noCrit ? false : (Math.random() * 100 < fighter.cr);
        const critMult = isCrit ? (1 + fighter.cd / 100) : 1.0;
        const variance = 0.94 + Math.random() * 0.12;

        const dmg = Math.round(fighter.basePower * mult * fighter.powerMult * bs.syn.dmgBonus * elemMod * stunMult * buffMult * exMod * critMult * variance);
        fighter.dmgDealt += dmg;
        bs.totalDmg += dmg;
        bs.combo += 1;

        if (!bs.isAssault) {
            bs.hp = Math.max(0, bs.hp - dmg);
        }

        // Animation de frappe
        bs.dom.art?.classList.add('is-strike');
        bs.dom.boss?.classList.add('is-hit');
        setTimeout(() => {
            bs.dom?.art?.classList.remove('is-strike');
            bs.dom?.boss?.classList.remove('is-hit');
        }, 120);

        const cls = opts.tagCls || (isCrit ? 'is-crit' : '');
        spawnFloatingText(opts.prefix ? `${opts.prefix} ${fmtNum(dmg)}` : fmtNum(dmg), cls);

        // Daze (Étourdissement)
        if (bs.stunLeft <= 0 && (opts.daze || 0) > 0) {
            const roleDaze = fighter.role === 'Stun' ? 1.48 : 1.0;
            const dazeAdd = opts.daze * (fighter.imp / 100) * roleDaze * bs.syn.dazeBonus * (weakHit ? 1.2 : 1.0);
            bs.daze = Math.min(bs.dazeMax, bs.daze + dazeAdd);
            if (bs.daze >= bs.dazeMax) {
                triggerBossStun();
            }
        }

        // Anomalie & Désordre
        if ((opts.anom || 0) > 0) {
            const roleAnom = fighter.role === 'Anomaly' ? 1.55 : 1.0;
            const anomAdd = opts.anom * (fighter.am / 100) * roleAnom * bs.syn.anomBonus * (weakHit ? 1.2 : 1.0);
            bs.anomElem = fighter.elem;
            bs.anomGauge += anomAdd;
            if (bs.anomGauge >= 100) {
                bs.anomGauge -= 100;
                triggerAnomalyProc(fighter);
            }
        }

        // Décibels & fin anticipée Shiyu
        bs.decibels = Math.min(3000, bs.decibels + (opts.decibels || 55));
        if (!bs.isAssault && bs.hp <= 0) {
            finishBattle(true);
        }
        return dmg;
    }

    function triggerAnomalyProc(fighter) {
        const bs = battleState;
        const isEn = isEnLang();
        const label = (ANOMALY_NAMES[isEn ? 'en' : 'fr'] || ANOMALY_NAMES.fr)[fighter.elem] || 'ANOMALY';
        const pompeyMod = bs.boss.id === 'pompey' ? 1.35 : 1.0;
        const anomMult = (2.8 + (fighter.ap / 100) * 1.45) * pompeyMod;
        applyDamage(fighter, anomMult, { noCrit: true, daze: 6, anom: 0, decibels: 180, prefix: label, tagCls: 'is-anom' });

        // DÉSORDRE si élément différent déclenché dans les 10 s
        if (bs.lastAnomElem && bs.lastAnomElem !== fighter.elem && (bs.elapsed - bs.lastAnomTime) <= 10) {
            bs.disordersTriggered += 1;
            bs.perfScore += bs.boss.id === 'pompey' ? 1800 : 1200;
            const disMult = (4.2 + (fighter.ap / 100) * 1.9) * pompeyMod;
            flashStage('is-shake');
            applyDamage(fighter, disMult, { noCrit: true, daze: 14, anom: 0, decibels: 260, prefix: isEn ? 'DISORDER!' : 'DÉSORDRE !', tagCls: 'is-disorder' });
        }
        bs.lastAnomElem = fighter.elem;
        bs.lastAnomTime = bs.elapsed;
    }

    function triggerBossStun() {
        const bs = battleState;
        bs.daze = bs.dazeMax;
        bs.stunLeft = 6.5;
        bs.stunsTriggered += 1;
        bs.perfScore += 1500;
        bs.qteLeft = 0;
        bs.dom.qte?.classList.remove('is-open');
        bs.dom.stage?.classList.add('is-boss-stunned');
        flashStage('is-shake');
        spawnFloatingText(isEnLang() ? 'STUNNED!' : 'ÉTOURDI !', 'is-ult');

        // Propose l'Enchaînement si >= 2 agents dans l'escouade
        if (bs.fighters.length >= 2) {
            if (bs.autoMode) {
                const bestDpsIdx = pickBestDpsIndex(bs.fighters, bs.activeIdx);
                executeChainPick(bestDpsIdx);
            } else {
                bs.chainOpen = true;
                bs.chainTimer = 2.6;
                const others = bs.fighters.map((f, idx) => ({ f, idx })).filter(x => x.idx !== bs.activeIdx);
                bs.dom.chainPicks.innerHTML = others.map(({ f, idx }) => `
                    <button type="button" class="zc-chain-btn" data-chain-idx="${idx}">
                        <img src="${f.img}" alt="${f.name}">
                        <span style="display:flex;flex-direction:column;text-align:left;line-height:1.15;">
                            <strong style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:13px;text-transform:uppercase;">${f.name}</strong>
                            <small style="font-family:monospace;font-size:10px;color:#d7f70c;">[${idx + 1}] ${isEnLang() ? 'Chain Burst' : 'Enchaînement'}</small>
                        </span>
                    </button>`).join('');
                bs.dom.chainPicks.querySelectorAll('[data-chain-idx]').forEach(btn => {
                    btn.addEventListener('click', () => executeChainPick(parseInt(btn.getAttribute('data-chain-idx'), 10)));
                });
                bs.dom.chain.classList.add('is-open');
            }
        }
    }

    function pickBestDpsIndex(fighters, fallbackIdx) {
        let bestIdx = fallbackIdx;
        let bestVal = -1;
        fighters.forEach((f, idx) => {
            const roleW = (f.role === 'Attack' || f.role === 'Rupture' || f.role === 'Armorer' || f.role === 'Anomaly') ? 1.35 : 0.9;
            const v = f.basePower * f.powerMult * roleW;
            if (v > bestVal) { bestVal = v; bestIdx = idx; }
        });
        return bestIdx;
    }

    function executeChainPick(idx) {
        const bs = battleState;
        if (!bs || idx < 0 || idx >= bs.fighters.length) return;
        bs.chainOpen = false;
        bs.dom.chain?.classList.remove('is-open');
        switchActiveFighter(idx);
        const f = bs.fighters[idx];
        f.energy = Math.min(100, f.energy + 18);
        flashStage('is-ult-flash');
        applyDamage(f, 4.4, { daze: 0, anom: 36, decibels: 320, prefix: 'CHAIN', tagCls: 'is-ult' });
    }

    function triggerParryAction() {
        const bs = battleState;
        if (!bs || bs.finished || bs.chainOpen || bs.qteLeft <= 0) return;

        // Bonus Timing Parfait (quand l'anneau est dans la 2e moitié)
        const ratio = bs.qteLeft / bs.qteDuration;
        const perfect = ratio <= 0.65;
        bs.qteLeft = 0;
        bs.dom.qte?.classList.remove('is-open');
        bs.parriesHit += 1;

        const perfPts = bs.boss.id === 'bringer' ? 1400 : 1000;
        bs.perfScore += perfect ? Math.round(perfPts * 1.2) : perfPts;
        if (bs.boss.id === 'bringer') bs.parryBuffLeft = 8.0;

        // Bascule sur l'agent suivant (privilégie un Stun/Défense s'il y en a un hors-terrain)
        if (bs.fighters.length >= 2) {
            const nextPref = bs.fighters.findIndex((f, i) => i !== bs.activeIdx && (f.role === 'Stun' || f.role === 'Defense'));
            const nextIdx = nextPref !== -1 ? nextPref : ((bs.activeIdx + 1) % bs.fighters.length);
            switchActiveFighter(nextIdx);
        }

        const f = bs.fighters[bs.activeIdx];
        f.energy = Math.min(100, f.energy + 22);
        flashStage('is-parry-flash');
        applyDamage(f, perfect ? 3.2 : 2.5, {
            daze: perfect ? 28 : 22,
            anom: 22,
            decibels: 380,
            prefix: perfect ? (isEnLang() ? 'PERFECT PARRY!' : 'PARADE PARFAITE !') : (isEnLang() ? 'PARRY!' : 'PARADE !'),
            tagCls: 'is-parry'
        });
    }

    function triggerExAction() {
        const bs = battleState;
        if (!bs || bs.finished || bs.chainOpen) return;
        const f = bs.fighters[bs.activeIdx];
        if (!f || f.energy < 60) return;
        f.energy -= 60;
        f.exCount += 1;

        let mult = 4.2, daze = 14, anom = 26, decibels = 300;
        if (f.role === 'Stun') {
            mult = 3.1; daze = 34; anom = 18;
        } else if (f.role === 'Anomaly') {
            mult = 3.5; daze = 10; anom = 68;
        } else if (f.role === 'Support' || f.role === 'Defense') {
            mult = 2.7; daze = 16; anom = 24; decibels = 420;
            bs.atkBuffLeft = 12.0;
            bs.fighters.forEach(m => { if (m !== f) m.energy = Math.min(100, m.energy + 14); });
            spawnFloatingText(isEnLang() ? 'SQUAD BUFF +35%' : 'BUFF ESCOUADE +35%', 'is-anom');
        }
        flashStage('is-shake');
        applyDamage(f, mult, { isEx: true, daze, anom, decibels, prefix: 'EX', tagCls: 'is-crit' });
    }

    function triggerUltAction() {
        const bs = battleState;
        if (!bs || bs.finished || bs.chainOpen || bs.decibels < 3000) return;
        bs.decibels = 0;
        const f = bs.fighters[bs.activeIdx];
        f.ultCount += 1;
        bs.perfScore += 800;
        flashStage('is-ult-flash');
        if (f.role === 'Support' || f.role === 'Defense') {
            bs.atkBuffLeft = Math.max(bs.atkBuffLeft, 14.0);
        }
        applyDamage(f, 8.6, {
            daze: f.role === 'Stun' ? 42 : 24,
            anom: f.role === 'Anomaly' ? 85 : 44,
            decibels: 0,
            prefix: 'ULTIMATE',
            tagCls: 'is-ult'
        });
    }

    function battleTick(nowTs) {
        const bs = battleState;
        if (!bs || bs.finished) return;

        const dt = Math.min(0.08, Math.max(0.001, (nowTs - bs.lastFrameTs) / 1000));
        bs.lastFrameTs = nowTs;

        // Pause tactique pendant le choix d'Enchaînement
        if (bs.chainOpen) {
            bs.chainTimer -= dt;
            if (bs.chainTimer <= 0) {
                executeChainPick(pickBestDpsIndex(bs.fighters, bs.activeIdx));
            }
            battleLoopId = requestAnimationFrame(battleTick);
            return;
        }

        bs.elapsed += dt;
        bs.timeLeft = Math.max(0, bs.duration - bs.elapsed);

        if (bs.stunLeft > 0) {
            bs.stunLeft = Math.max(0, bs.stunLeft - dt);
            if (bs.stunLeft === 0) {
                bs.daze = 0;
                bs.dom.stage?.classList.remove('is-boss-stunned');
            }
        }
        if (bs.atkBuffLeft > 0) bs.atkBuffLeft = Math.max(0, bs.atkBuffLeft - dt);
        if (bs.parryBuffLeft > 0) bs.parryBuffLeft = Math.max(0, bs.parryBuffLeft - dt);

        // Régénération d'énergie (basée sur la stat réelle er de chaque agent)
        bs.fighters.forEach((f, i) => {
            const rate = (i === bs.activeIdx ? 5.2 : 2.9) * f.er;
            f.energy = Math.min(100, f.energy + rate * dt);
        });

        // Boucle d'attaques basiques automatiques de l'agent actif
        bs.basicTimer -= dt;
        if (bs.basicTimer <= 0) {
            const f = bs.fighters[bs.activeIdx];
            bs.basicTimer = f.role === 'Anomaly' ? 0.44 : 0.50;
            f.energy = Math.min(100, f.energy + 5.5);
            applyDamage(f, 0.92, {
                daze: f.role === 'Stun' ? 7.5 : 4.2,
                anom: f.role === 'Anomaly' ? 15 : 8,
                decibels: 65
            });
            if (bs.finished) return;
        }

        // Gestion QTE Parade Dorée
        if (bs.qteLeft > 0) {
            bs.qteLeft -= dt;
            if (bs.autoMode && bs.qteLeft <= bs.qteDuration * 0.45) {
                triggerParryAction();
            } else if (bs.qteLeft <= 0) {
                bs.qteLeft = 0;
                bs.dom.qte?.classList.remove('is-open');
                bs.combo = Math.max(0, Math.floor(bs.combo * 0.5));
            }
        } else if (bs.stunLeft <= 0) {
            bs.parryCooldown -= dt;
            if (bs.parryCooldown <= 0 && bs.timeLeft > 2.2) {
                bs.parryCooldown = bs.boss.id === 'typhon' ? 3.5 : 4.6;
                bs.qteLeft = bs.qteDuration;
                bs.dom.qte?.style.setProperty('--qte-dur', `${bs.qteDuration}s`);
                bs.dom.qte?.classList.remove('is-open');
                void bs.dom.qte?.offsetWidth;
                bs.dom.qte?.classList.add('is-open');
            }
        }

        // Pilote Auto optionnel (intelligent mais légèrement moins vif qu'un bon joueur manuel)
        if (bs.autoMode && !bs.finished) {
            const cur = bs.fighters[bs.activeIdx];
            if (bs.decibels >= 3000) {
                const dpsIdx = pickBestDpsIndex(bs.fighters, bs.activeIdx);
                if (dpsIdx !== bs.activeIdx) switchActiveFighter(dpsIdx);
                triggerUltAction();
            } else if (bs.atkBuffLeft <= 0) {
                const supIdx = bs.fighters.findIndex(f => (f.role === 'Support' || f.role === 'Defense') && f.energy >= 60);
                if (supIdx !== -1) {
                    switchActiveFighter(supIdx);
                    triggerExAction();
                }
            }
            if (!bs.finished && cur.energy >= 68) {
                triggerExAction();
            }
            if (!bs.finished && bs.stunLeft > 0) {
                const dpsIdx = pickBestDpsIndex(bs.fighters, bs.activeIdx);
                if (dpsIdx !== bs.activeIdx) switchActiveFighter(dpsIdx);
            }
        }

        updateBattleHUD();

        if (customMatchCfg?.onScoreTick) {
            customMatchCfg.onScoreTick(computeLiveAssaultScore(bs), bs.timeLeft);
        }

        if (bs.timeLeft <= 0) {
            finishBattle(bs.isAssault);
            return;
        }

        battleLoopId = requestAnimationFrame(battleTick);
    }

    function computeLiveAssaultScore(bs) {
        return Math.round(bs.totalDmg / 52) + bs.perfScore;
    }

    function updateBattleHUD() {
        const bs = battleState;
        if (!bs || !bs.dom) return;
        const d = bs.dom;
        const isEn = isEnLang();

        d.timer.textContent = `${bs.timeLeft.toFixed(1)}s`;
        d.timer.classList.toggle('is-urgent', bs.timeLeft <= 6);

        const scoreVal = bs.isAssault
            ? computeLiveAssaultScore(bs)
            : Math.round(bs.totalDmg / Math.max(0.5, bs.elapsed));
        d.score.textContent = fmtNum(scoreVal);

        if (bs.isAssault) {
            const barCycle = 400000;
            const rem = 1 - ((bs.totalDmg % barCycle) / barCycle);
            d.hpFill.style.transform = `scaleX(${rem.toFixed(3)})`;
            d.hpTxt.textContent = `${fmtNum(bs.totalDmg)} DMG`;
        } else {
            const hpRatio = Math.max(0, bs.hp / bs.hpMax);
            d.hpFill.style.transform = `scaleX(${hpRatio.toFixed(3)})`;
            d.hpTxt.textContent = `${fmtNum(bs.hp)} / ${fmtNum(bs.hpMax)}`;
        }

        const dazeRatio = bs.stunLeft > 0 ? (bs.stunLeft / 6.5) : Math.min(1, bs.daze / bs.dazeMax);
        d.dazeFill.style.transform = `scaleX(${dazeRatio.toFixed(3)})`;
        d.dazeFill.classList.toggle('is-stunned', bs.stunLeft > 0);
        d.dazeTxt.textContent = bs.stunLeft > 0
            ? `STUN ${bs.stunLeft.toFixed(1)}s`
            : `${Math.round(dazeRatio * 100)}%`;

        const anomRatio = Math.min(1, bs.anomGauge / 100);
        d.anomFill.style.transform = `scaleX(${anomRatio.toFixed(3)})`;
        d.anomTxt.textContent = `${Math.round(anomRatio * 100)}%`;

        d.combo.textContent = String(bs.combo);

        // Badges buffs actifs
        const tags = [];
        if (bs.stunLeft > 0) tags.push(`<span class="zc-buff-tag is-stun">STUN ×${bs.boss.id === 'butcher' ? '2.0' : '1.75'}</span>`);
        if (bs.atkBuffLeft > 0) tags.push(`<span class="zc-buff-tag is-atk">+35% DMG ${bs.atkBuffLeft.toFixed(0)}s</span>`);
        if (bs.parryBuffLeft > 0) tags.push(`<span class="zc-buff-tag is-anom">PARRY +20% ${bs.parryBuffLeft.toFixed(0)}s</span>`);
        if (rivalChallenge && bs.isAssault) {
            const diff = scoreVal - rivalChallenge.s;
            tags.push(`<span class="zc-buff-tag ${diff >= 0 ? 'is-stun' : 'is-atk'}">${rivalChallenge.p || 'Rival'}: ${diff >= 0 ? '+' : ''}${fmtNum(diff)}</span>`);
        }
        d.buffs.innerHTML = tags.join('');

        // Barres d'énergie escouade
        bs.fighters.forEach((f, idx) => {
            const fill = d.enFills[idx];
            if (fill) {
                fill.style.transform = `scaleX(${Math.min(1, f.energy / 100).toFixed(3)})`;
                fill.classList.toggle('is-ready', f.energy >= 60);
            }
            d.agentBtns[idx]?.classList.toggle('is-ex-ready', f.energy >= 60 && idx !== bs.activeIdx);
        });

        // 3 boutons de compétences
        const curF = bs.fighters[bs.activeIdx];
        const exReady = curF.energy >= 60;
        d.btnEx.disabled = !exReady;
        d.btnEx.classList.toggle('is-ready', exReady);
        d.lblEx.textContent = exReady ? (isEn ? 'READY!' : 'PRÊT !') : `${Math.floor(curF.energy)} / 60`;

        const parryReady = bs.qteLeft > 0;
        d.btnParry.disabled = !parryReady;
        d.btnParry.classList.toggle('is-ready', parryReady);
        d.lblParry.textContent = parryReady ? `${bs.qteLeft.toFixed(1)}s !` : (isEn ? 'Standby' : 'En attente');

        const ultReady = bs.decibels >= 3000;
        d.btnUlt.disabled = !ultReady;
        d.btnUlt.classList.toggle('is-ready', ultReady);
        d.lblUlt.textContent = ultReady ? (isEn ? 'UNLEASH!' : 'PRÊT !') : `${Math.floor(bs.decibels)} / 3000`;
    }

    function finishBattle(won) {
        const bs = battleState;
        if (!bs || bs.finished) return;
        bs.finished = true;
        if (battleLoopId) {
            cancelAnimationFrame(battleLoopId);
            battleLoopId = 0;
        }

        // Mode Double Escouade (Shiyu 5-7) : si Côté A réussi, enchaîne automatiquement sur Côté B
        if (!bs.isAssault && activeNode?.double && bs.sideIdx === 0 && won) {
            const carryA = {
                timeLeft: bs.timeLeft,
                totalDmg: bs.totalDmg,
                parriesHit: bs.parriesHit,
                stunsTriggered: bs.stunsTriggered,
                disordersTriggered: bs.disordersTriggered,
                fighters: bs.fighters.map(f => ({ name: f.name, img: f.img, dmgDealt: f.dmgDealt, side: 'A' }))
            };
            window.ZZZGachaBridge?.showToast?.(isEnLang() ? 'Side A cleared! Deploying Side B...' : 'Côté A validé ! Déploiement du Côté B...');
            setTimeout(() => startBattleRun(1, carryA), 650);
            return;
        }

        const bridge = window.ZZZGachaBridge;
        const st = bridge.getState();
        const cs = ensureCombatState(st);

        let gainedPoly = 0;
        let gainedRes = 0;
        let grade = 'F';
        let finalScore = 0;
        let assaultStars = 0;

        const allFighterStats = [
            ...(bs.carrySideA?.fighters || []),
            ...bs.fighters.map(f => ({ name: f.name, img: f.img, dmgDealt: f.dmgDealt, side: activeNode?.double ? 'B' : '' }))
        ];
        const totalDmgAll = (bs.carrySideA?.totalDmg || 0) + bs.totalDmg;
        const totalParries = (bs.carrySideA?.parriesHit || 0) + bs.parriesHit;
        const totalStuns = (bs.carrySideA?.stunsTriggered || 0) + bs.stunsTriggered;
        const totalDisorders = (bs.carrySideA?.disordersTriggered || 0) + bs.disordersTriggered;

        if (bs.isAssault) {
            finalScore = computeLiveAssaultScore(bs);
            assaultStars = ASSAULT_STARS.filter(t => finalScore >= t.pts).length;
            grade = assaultStars === 3 ? 'S' : (assaultStars === 2 ? 'A' : (assaultStars === 1 ? 'B' : 'C'));

            if (!customMatchCfg) {
                const wkKey = activeNode.weekKey || getWeeklyBoss().weekKey;
                if (!cs.assaultWeekly[wkKey]) cs.assaultWeekly[wkKey] = { bestScore: 0, claimedStars: 0, bestSquad: [] };
                const rec = cs.assaultWeekly[wkKey];
                if (finalScore > rec.bestScore) {
                    rec.bestScore = finalScore;
                    rec.bestSquad = bs.fighters.map(f => f.key);
                }
                ASSAULT_STARS.forEach(tier => {
                    if (assaultStars >= tier.stars && (rec.claimedStars || 0) < tier.stars) {
                        gainedPoly += tier.poly;
                        gainedRes += tier.res;
                        rec.claimedStars = tier.stars;
                    }
                });
            }
        } else if (won) {
            const avgTimeLeft = bs.carrySideA ? ((bs.carrySideA.timeLeft + bs.timeLeft) / 2) : bs.timeLeft;
            grade = avgTimeLeft >= 9 ? 'S' : (avgTimeLeft >= 4 ? 'A' : 'B');
            const prevRank = cs.shiyuBest[activeNode.id];
            const order = { '': 0, B: 1, A: 2, S: 3 };
            if ((order[grade] || 0) > (order[prevRank || ''] || 0)) {
                cs.shiyuBest[activeNode.id] = grade;
            }
            if (!cs.shiyuClaimed[activeNode.id]) {
                cs.shiyuClaimed[activeNode.id] = true;
                gainedPoly = activeNode.poly;
                gainedRes = activeNode.res;
            }
        }

        if (gainedPoly > 0 || gainedRes > 0) {
            st.polychromes += gainedPoly;
            st.residual += gainedRes;
            st.totalDupesRes = (st.totalDupesRes || 0) + gainedRes;
        }
        bridge.saveState(st);

        lastResult = {
            won: bs.isAssault ? assaultStars > 0 : won,
            isAssault: bs.isAssault,
            grade,
            finalScore,
            assaultStars,
            totalDmgAll,
            timeLeft: bs.timeLeft,
            totalParries,
            totalStuns,
            totalDisorders,
            gainedPoly,
            gainedRes,
            fighters: allFighterStats,
            squadKeys: bs.fighters.map(f => f.key),
            boss: bs.boss,
            weekKey: activeNode?.weekKey || getWeeklyBoss().weekKey
        };

        if (customMatchCfg?.onFinish) {
            const cb = customMatchCfg.onFinish;
            customMatchCfg = null;
            cb(lastResult);
            return;
        }

        battleState = null;
        activeView = 'result';
        renderAll();
    }

    // --- VUE 4 : ÉCRAN DE RÉSULTATS & RÉPARTITION DPS ---
    function renderResultScreen(body, st, cs, isEn) {
        const res = lastResult;
        if (!res) { activeView = 'hub'; renderAll(); return; }
        const bridge = window.ZZZGachaBridge;
        const rIco = (sz = 14) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');
        const maxFighterDmg = Math.max(1, ...res.fighters.map(f => f.dmgDealt));
        const rivalBeat = !!(res.isAssault && rivalChallenge && res.finalScore >= rivalChallenge.s);

        body.innerHTML = `
            <div class="zc-result-card ${res.won ? 'is-win' : ''}">
                <div class="zc-res-head">
                    <div>
                        <span class="zc-hub-tag" style="${res.won ? '' : 'background:#ef4444;color:#fff;'}">
                            ${res.isAssault
                                ? `${'★'.repeat(res.assaultStars)}${'☆'.repeat(3 - res.assaultStars)} • ${isEn ? 'ASSAULT COMPLETE' : 'ASSAUT TERMINÉ'}`
                                : (res.won ? (isEn ? 'NODE CLEARED' : 'NŒUD VALIDÉ') : (isEn ? 'TIME EXPIRED' : 'TEMPS ÉCOULÉ'))}
                        </span>
                        <h2 class="zc-hub-title" style="margin-top:6px;">
                            ${res.isAssault ? `${fmtNum(res.finalScore)} PTS` : (isEn ? res.boss.bossEn : res.boss.bossFr)}
                        </h2>
                        <p class="zc-hub-desc">
                            ${isEn ? 'Total DMG:' : 'Dégâts totaux :'} <strong style="color:#fff;">${fmtNum(res.totalDmgAll)}</strong>
                            • ${isEn ? 'Parries' : 'Parades'} : <strong style="color:#facc15;">${res.totalParries}</strong>
                            • ${isEn ? 'Stuns' : 'Stuns'} : <strong style="color:#d7f70c;">${res.totalStuns}</strong>
                            ${res.totalDisorders > 0 ? `• ${isEn ? 'Disorders' : 'Désordres'} : <strong style="color:#38bdf8;">${res.totalDisorders}</strong>` : ''}
                        </p>
                    </div>
                    <span class="zc-res-grade rank-${res.grade}">${res.grade}</span>
                </div>

                ${res.isAssault && rivalChallenge ? `
                <div class="zc-rival-banner" style="border-color:${rivalBeat ? '#4ade80' : '#f87171'};">
                    <span style="font-family:'Montserrat',sans-serif;font-weight:900;font-size:12px;color:${rivalBeat ? '#4ade80' : '#fca5a5'};">
                        ${rivalBeat
                            ? (isEn ? `VICTORY vs ${rivalChallenge.p || 'Rival'} (+${fmtNum(res.finalScore - rivalChallenge.s)} pts)` : `VICTOIRE contre ${rivalChallenge.p || 'Rival'} (+${fmtNum(res.finalScore - rivalChallenge.s)} pts)`)
                            : (isEn ? `DEFEAT vs ${rivalChallenge.p || 'Rival'} (${fmtNum(res.finalScore - rivalChallenge.s)} pts)` : `DÉFAITE contre ${rivalChallenge.p || 'Rival'} (${fmtNum(res.finalScore - rivalChallenge.s)} pts)`)}
                    </span>
                </div>` : ''}

                ${(res.gainedPoly > 0 || res.gainedRes > 0) ? `
                <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:13px;background:rgba(215,247,12,0.1);border:1px solid rgba(215,247,12,0.45);">
                    <strong style="font-family:'Montserrat',sans-serif;font-size:11px;text-transform:uppercase;color:#d7f70c;">${isEn ? 'Rewards Claimed:' : 'Récompenses obtenues :'}</strong>
                    <div class="zc-reward-chips">
                        ${res.gainedPoly > 0 ? `<span class="zc-rchip"><img src="assets/Gacha/polychrome.webp" alt="">+${res.gainedPoly}</span>` : ''}
                        ${res.gainedRes > 0 ? `<span class="zc-rchip" style="color:#38bdf8;">${rIco(13)}+${res.gainedRes}</span>` : ''}
                    </div>
                </div>` : ''}

                <div class="zc-dps-list">
                    ${res.fighters.map(f => {
                        const pct = Math.max(4, Math.round((f.dmgDealt / maxFighterDmg) * 100));
                        const share = res.totalDmgAll > 0 ? Math.round((f.dmgDealt / res.totalDmgAll) * 100) : 0;
                        return `
                        <div class="zc-dps-row">
                            <img src="${f.img}" alt="${f.name}">
                            <div class="zc-dps-info">
                                <div class="zc-dps-top">
                                    <span>${f.side ? `[${f.side}] ` : ''}${f.name}</span>
                                    <span style="color:#d7f70c;">${fmtNum(f.dmgDealt)} <small style="color:#9ca3af;">(${share}%)</small></span>
                                </div>
                                <div class="zc-dps-track"><div class="zc-dps-fill" style="width:${pct}%;"></div></div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>

                <div class="zc-res-actions">
                    ${res.isAssault ? `
                    <button type="button" class="zc-btn" id="zc-res-copy-code">
                        ${isEn ? 'Copy Code' : 'Copier Code'}
                    </button>` : ''}
                    <button type="button" class="zc-btn" id="zc-res-hub">
                        ${isEn ? 'Back to Arena' : 'Retour Arène'}
                    </button>
                    <button type="button" class="zc-btn is-primary" id="zc-res-retry">
                        ↺ ${isEn ? 'Retry' : 'Rejouer'}
                    </button>
                </div>
            </div>
        `;

        document.getElementById('zc-res-hub')?.addEventListener('click', () => {
            activeView = 'hub';
            renderAll();
        });

        document.getElementById('zc-res-retry')?.addEventListener('click', () => {
            startBattleRun(0, null);
        });

        document.getElementById('zc-res-copy-code')?.addEventListener('click', () => {
            const code = encodeChallengeCode({
                w: res.weekKey, b: res.boss.id, s: res.finalScore,
                p: cs.playerName || 'Proxy', t: res.squadKeys
            });
            copyToClipboard(code, isEn ? 'Challenge code copied ✓' : 'Code Défi copié ✓');
        });
    }

    // ========================================================
    // API PUBLIQUE (INCLUANT HOOK POUR FUTUR MULTI.JS)
    // ========================================================
    async function openCombatOverlay(initialMode = 'shiyu') {
        const bridge = window.ZZZGachaBridge;
        if (!bridge) return;
        await window.ZZZBuilds?.ensureCombatData?.();
        const owned = getOwnedList();
        if (owned.length === 0) {
            bridge.showToast?.(isEnLang() ? 'Recruit at least 1 Agent first!' : 'Recrutez au moins 1 Agent dans Invocations !', 'warn');
            return;
        }
        createOverlayDOM();
        const st = bridge.getState();
        const cs = ensureCombatState(st);
        initDefaultSquads(cs, owned);

        activeMode = initialMode || 'shiyu';
        activeView = 'hub';
        customMatchCfg = null;
        renderAll();
        overlayEl.classList.add('active');
        bridge.pushSubState?.('combat');
    }

    function closeCombatOverlay(fromPopState = false) {
        stopBattleLoop();
        customMatchCfg = null;
        if (overlayEl) overlayEl.classList.remove('active');
        if (!fromPopState) window.ZZZGachaBridge?.popSubState?.();
    }

    function hasPendingCombatRewards(st) {
        if (!st) return false;
        const cs = st.combatSystem;
        const { weekKey } = getWeeklyBoss();
        const wkClaimed = cs?.assaultWeekly?.[weekKey]?.claimedStars || 0;
        return wkClaimed < 3;
    }

    window.ZZZCombat = {
        open: openCombatOverlay,
        close: closeCombatOverlay,
        isOpen: () => !!(overlayEl && overlayEl.classList.contains('active')),
        hasPendingRewards: hasPendingCombatRewards,
        getWeeklyBoss,
        // Hook prêt pour l'étape 2 (Salon Kahoot multi.js)
        runCustomMatch: ({ boss, squadKeys, onScoreTick, onFinish }) => {
            createOverlayDOM();
            squadA = [squadKeys[0] || null, squadKeys[1] || null, squadKeys[2] || null];
            isAssaultRun = true;
            activeNode = { id: 'multi', double: false, sides: [boss || getWeeklyBoss().boss], weekKey: getWeeklyBoss().weekKey };
            customMatchCfg = { onScoreTick, onFinish };
            overlayEl.classList.add('active');
            startBattleRun(0, null);
        }
    };
})();
