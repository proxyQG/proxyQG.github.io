// ==========================================================================
// PROXYQG — DISK SCANNER / ANALYSEUR DE DISQUES ZZZ (V13 • PROXYQG HUD • FILTRE RANG S • SCAN AUTOMATIQUE • SVG LIMPIDES)
// Aligné 100 % sur le Design System ProxyQG (Profil Proxy • Codes Redeem •
// Tier List • Académie) — Moteur 100 % client OCR + Maths ZZZ + 65+ Agents.
// ==========================================================================
(function () {
    if (window.__zzzDiscAnalyzerInit) return;
    window.__zzzDiscAnalyzerInit = true;

    const HISTORY_KEY = 'zzz_disc_scanner_history_v1';
    const TIP_DISMISS_KEY = 'zzz_disc_tip_dismissed_v1';
    const FAV_KEY = 'zzz_favorites';
    const MAX_HISTORY = 12;
    const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

    // ======================================================================
    // 1. RÉFÉRENTIEL MATHÉMATIQUE OFFICIEL ZZZ (DISQUES RANG S • NIV. 15)
    // ======================================================================
    const STATS = {
        hp_flat:      { id: 'hp_flat',      fr: 'PV',                     en: 'HP',                  shortFr: 'PV',          shortEn: 'HP',        isPct: false, subStep: 112,  mainVal15: 2200, color: '#86efac' },
        atk_flat:     { id: 'atk_flat',     fr: 'ATQ',                    en: 'ATK',                 shortFr: 'ATQ',         shortEn: 'ATK',       isPct: false, subStep: 19,   mainVal15: 316,  color: '#fb923c' },
        def_flat:     { id: 'def_flat',     fr: 'DÉF',                    en: 'DEF',                 shortFr: 'DÉF',         shortEn: 'DEF',       isPct: false, subStep: 15,   mainVal15: 184,  color: '#94a3b8' },
        hp_pct:       { id: 'hp_pct',       fr: 'PV %',                   en: 'HP %',                shortFr: 'PV %',        shortEn: 'HP %',      isPct: true,  subStep: 3,    mainVal15: 30,   color: '#22c55e' },
        atk_pct:      { id: 'atk_pct',      fr: 'ATQ %',                  en: 'ATK %',               shortFr: 'ATQ %',       shortEn: 'ATK %',     isPct: true,  subStep: 3,    mainVal15: 30,   color: '#f97316' },
        def_pct:      { id: 'def_pct',      fr: 'DÉF %',                  en: 'DEF %',               shortFr: 'DÉF %',       shortEn: 'DEF %',     isPct: true,  subStep: 4.8,  mainVal15: 48,   color: '#64748b' },
        cr:           { id: 'cr',           fr: 'Taux CRIT',              en: 'CRIT Rate',           shortFr: 'Taux CRIT',   shortEn: 'CRIT %',    isPct: true,  subStep: 2.4,  mainVal15: 24,   color: '#facc15' },
        cd:           { id: 'cd',           fr: 'DGT CRIT',               en: 'CRIT DMG',            shortFr: 'DGT CRIT',    shortEn: 'CRIT DMG',  isPct: true,  subStep: 4.8,  mainVal15: 48,   color: '#fde047' },
        ap:           { id: 'ap',           fr: "Adresse d'anomalie",     en: 'Anomaly Proficiency', shortFr: 'Anom. AP',    shortEn: 'AP',        isPct: false, subStep: 9,    mainVal15: 92,   color: '#ec4899' },
        pen:          { id: 'pen',          fr: 'PÉN',                    en: 'PEN',                 shortFr: 'PÉN',         shortEn: 'PEN',       isPct: false, subStep: 9,    mainVal15: 0,    color: '#a78bfa' },
        pen_ratio:    { id: 'pen_ratio',    fr: 'Taux de PÉN',            en: 'PEN Ratio',           shortFr: 'Taux PÉN',    shortEn: 'PEN %',     isPct: true,  subStep: 0,    mainVal15: 24,   color: '#a78bfa' },
        impact:       { id: 'impact',       fr: 'Impact',                 en: 'Impact',              shortFr: 'Impact',      shortEn: 'Impact',    isPct: true,  subStep: 0,    mainVal15: 18,   color: '#eab308' },
        er:           { id: 'er',           fr: "Récupération d'énergie", en: 'Energy Regen',        shortFr: 'Réc. Énerg.', shortEn: 'ER',        isPct: true,  subStep: 0,    mainVal15: 60,   color: '#2dd4bf' },
        am:           { id: 'am',           fr: "Maîtrise d'anomalie",    en: 'Anomaly Mastery',     shortFr: 'Maîtr. Anom.',shortEn: 'AM',        isPct: true,  subStep: 0,    mainVal15: 30,   color: '#f472b6' },
        dmg_physical: { id: 'dmg_physical', fr: 'DGT Physique',           en: 'Physical DMG',        shortFr: 'DGT Phys.',   shortEn: 'Phys DMG',  isPct: true,  subStep: 0,    mainVal15: 30,   color: '#e8a838' },
        dmg_fire:     { id: 'dmg_fire',     fr: 'DGT Feu',                en: 'Fire DMG',            shortFr: 'DGT Feu',     shortEn: 'Fire DMG',  isPct: true,  subStep: 0,    mainVal15: 30,   color: '#f05432' },
        dmg_ice:      { id: 'dmg_ice',      fr: 'DGT Glace',              en: 'Ice DMG',             shortFr: 'DGT Glace',   shortEn: 'Ice DMG',   isPct: true,  subStep: 0,    mainVal15: 30,   color: '#00d5be' },
        dmg_electric: { id: 'dmg_electric', fr: 'DGT Électrique',         en: 'Electric DMG',        shortFr: 'DGT Élec.',   shortEn: 'Elec DMG',  isPct: true,  subStep: 0,    mainVal15: 30,   color: '#3182eb' },
        dmg_ether:    { id: 'dmg_ether',    fr: 'DGT Éther',              en: 'Ether DMG',           shortFr: 'DGT Éther',   shortEn: 'Ether DMG', isPct: true,  subStep: 0,    mainVal15: 30,   color: '#f23c8a' },
        dmg_wind:     { id: 'dmg_wind',     fr: 'DGT Vent',               en: 'Wind DMG',            shortFr: 'DGT Vent',    shortEn: 'Wind DMG',  isPct: true,  subStep: 0,    mainVal15: 30,   color: '#4da2f8' }
    };

    const SLOT_MAIN_STATS = {
        1: ['hp_flat'],
        2: ['atk_flat'],
        3: ['def_flat'],
        4: ['cr', 'cd', 'ap', 'atk_pct', 'hp_pct', 'def_pct'],
        5: ['dmg_physical', 'dmg_fire', 'dmg_ice', 'dmg_electric', 'dmg_ether', 'dmg_wind', 'pen_ratio', 'atk_pct', 'hp_pct', 'def_pct'],
        6: ['atk_pct', 'hp_pct', 'def_pct', 'impact', 'er', 'am']
    };

    const SUBSTAT_LIST = ['cr', 'cd', 'atk_pct', 'ap', 'hp_pct', 'def_pct', 'pen', 'atk_flat', 'hp_flat', 'def_flat'];

    const ELEMENT_ICONS = {
        Physical: 'physique.webp',
        Fire: 'feu.webp',
        Ice: 'Ice.webp',
        Electric: 'electrique.webp',
        Ether: 'Ether.webp',
        Wind: 'Vent.webp',
        Frost: 'Frost.webp',
        Lumiflux: 'Lumiflux.webp',
        'Auric Ink': 'Auric_Ink.webp',
        'Honed Edge': 'Honed_Edge.webp',
        'Genesis Flare': 'Genesis_Flare.webp'
    };

    const ELEMENT_TO_DMG = {
        Physical: 'dmg_physical',
        'Honed Edge': 'dmg_physical',
        Fire: 'dmg_fire',
        'Genesis Flare': 'dmg_fire',
        Ice: 'dmg_ice',
        Frost: 'dmg_ice',
        Electric: 'dmg_electric',
        Ether: 'dmg_ether',
        'Auric Ink': 'dmg_ether',
        Lumiflux: 'dmg_ether',
        Wind: 'dmg_wind'
    };

    function roleLabel(r) {
        const lang = getLang();
        const found = ROLES.find((x) => x.id === r);
        return found ? (lang === 'en' ? found.en : found.fr) : r;
    }

    const ELEMENT_COLORS = {
        Physical: '#e8a838',
        Fire: '#f05432',
        Ice: '#00d5be',
        Electric: '#3182eb',
        Ether: '#f23c8a',
        Wind: '#4da2f8',
        Frost: '#6d67f8',
        Lumiflux: '#fba2d0',
        'Auric Ink': '#c88e34',
        'Honed Edge': '#e8a838',
        'Genesis Flare': '#38bdf8'
    };

    const ROLES = [
        { id: 'All',      fr: 'Tous les rôles', en: 'All roles' },
        { id: 'Attack',   fr: 'Attaque',        en: 'Attack' },
        { id: 'Anomaly',  fr: 'Anomalie',       en: 'Anomaly' },
        { id: 'Stun',     fr: 'Stun',           en: 'Stun' },
        { id: 'Support',  fr: 'Soutien',        en: 'Support' },
        { id: 'Defense',  fr: 'Défense',        en: 'Defense' },
        { id: 'Rupture',  fr: 'Rupture',        en: 'Rupture' },
        { id: 'Armorer',  fr: 'Forge',          en: 'Armorer' }
    ];



    const SLOT_HINTS = {
        fr: { 1: 'PV', 2: 'ATQ', 3: 'DÉF', 4: 'Libre', 5: 'Libre', 6: 'Libre' },
        en: { 1: 'HP', 2: 'ATK', 3: 'DEF', 4: 'Any',   5: 'Any',   6: 'Any' }
    };

    const I18N = {
        fr: {
            back: 'Retour QG',
            titleA: 'DISK',
            titleB: 'SCANNER',
            deckTitle: 'Mon Disque',
            tabEditor: 'Mon Disque',
            tabResults: 'Agents',
            reset: 'Réinitialiser',
            helpTitle: 'Guide rapide débutant',
            scanTitleDesk: 'Scan automatique',
                        scanSubDesk: 'Capture en jeu ZZZ (plein écran ou recadrée) · FR / EN',
            scanTitleMob: 'Scan automatique',
            scanSubMob: 'Capture en jeu ZZZ · FR / EN',
            scanBtnFull: 'Importer une capture',
            dropOverlayTitle: 'Relâche la capture ici',
            dropOverlaySub: 'Détection auto du set, emplacement, stat principale et +N',
            scanningCrop: 'Recadrage automatique du panneau...',
            scanningEngine: 'Chargement OCR (1re fois, mis en cache)...',
            scanningRead: 'Lecture des stats et bonus +N...',
            scanningMath: 'Validation des paliers ZZZ...',
            scanDone: 'Scan réussi',
            scanPartial: 'Scan partiel — vérifie les champs',
            scanError: 'Lecture impossible. Essaie une capture nette du disque.',
            scanPreviewBtn: 'Aperçu',
            mobEditDisc: 'Modifier',
            slotLabel: 'Emplacement',
                        setLabel: 'Ensemble (Set)',
            setPlaceholder: 'Rechercher un set ou un bonus...',
            mainStatLabel: 'Stat principale',
            mainFixedHint: 'Fixe (1–3)',
            fixedBadge: 'FIXE',
            subStatsLabel: 'Stats secondaires',
                        subUpgradesMob: 'Bonus',
            addSubBtn: '+ Ajouter une substat',
            rollsLabel: 'AMÉLIORATIONS',
            rollsMaxed: 'Max atteint',
            rollsRem: 'Reste +{n}',
            
                        tipTitle: 'Nouveau sur les disques ?',
            tipBody: 'Importe une capture (ou fais Ctrl+V) puis laisse le mode « Recommandé » : le classement te dit tout de suite sur quel agent équiper ce disque.',
            menuTitleSet: 'Choisir l’ensemble',
            menuTitleMain: 'Choisir la stat principale',
            menuTitleSub: 'Choisir une stat secondaire',
            menuTitleRole: 'Filtrer par rôle',
            menuUsed: 'Utilisée',
            menuEmpty: 'Aucun résultat',
            historyTitle: 'Historique',
            historyEmpty: 'Tes disques scannés ou enregistrés apparaissent ici.',
            historySaveNow: '+ Enregistrer ce disque',
            historySaved: 'Disque enregistré dans l’historique !',
            modeBalanced: 'Recommandé',
            modeStrict: 'Ce set',
            modeStatsOnly: 'Sans le set',
            modeTipBalanced: 'Classement global (set + stats)',
            modeTipStrict: 'Uniquement les agents qui jouent ce set',
            modeTipStats: 'Ignore le set (utile en 2-pièces ou dépannage)',
            modeHintBalanced: 'Classe les meilleurs agents en combinant le set du disque et ses stats.',
            modeHintStrict: 'N’affiche que les agents qui utilisent exactement ce set dans leur build.',
            modeHintStats: 'Ignore l’ensemble — idéal pour compléter un 2-pièces ou un disque temporaire.',
            favOnly: 'Favoris uniquement',
            rankSOnlyLbl: 'Rang S',
            rankSOnlyTip: 'Exclure les agents Rang A (Rang S uniquement)',
            searchAgentPh: 'Agent...',
            heroEyebrow: 'Agent recommandé',
            tiedCount: '+{n} ex æquo',
            compatUnit: 'Compatibilité',
            subTrayTitle: 'Détail des substats',
            subTrayTitleRow: 'Tes substats sur {name}',
            contendersTitle: 'Autres agents compatibles',
            showMoreBtn: 'Voir {n} autres options',
            showLessBtn: 'Réduire la liste',
            actionKeep: 'À équiper',
            actionGreat: 'Très bon',
            actionGood: 'Bonne option',
            actionMid: 'Dépannage',
            actionRecycle: 'À recycler',
            adviceGod: 'Excellente pièce pour <strong>{name}</strong> : son set recommandé, la bonne stat principale et <strong>{good}/{tot} substats utiles</strong>.',
            adviceGoodSet: 'Très solide sur <strong>{name}</strong> : set adapté et <strong>{good}/{tot} substats utiles</strong> pour son build.',
            adviceOffSet: 'Les stats plaisent à <strong>{name}</strong> ({good}/{tot} substats utiles), mais le set n’est pas son 1er choix — utile en 2-pièces ou dépannage.',
            adviceBadMain: 'La stat principale (<strong>{main}</strong>) ne convient pas à <strong>{name}</strong> — teste un autre emplacement ou le mode <strong>Sans le set</strong>.',
            adviceMid: 'Pièce correcte en attendant mieux sur <strong>{name}</strong> ({good}/{tot} substats utiles).',
            adviceTrash: 'Peu rentable sur <strong>{name}</strong> : stats trop faibles ou mal réparties, tu peux recycler ce disque.',
            legendTop: 'Prioritaire',
            legendGood: 'Utile',
            legendMinor: 'Bonus',
            legendDead: 'Inutile',
            noMatchTitle: 'Aucun agent optimal',
            noMatchDesc: 'Aucun agent ne profite bien de ce set avec cette stat principale. Essaie le mode « Sans le set » pour voir les options compatibles.',
            noMatchSwitch: 'Passer en « Sans le set »',
            badgeBis4: '4P Idéal',
            badgeBis2: '2P Idéal',
            badgeAlt4: '4P Alt',
            badgeAlt2: '2P Alt',
            badgeOpt: 'Option',
            badgeFlex2: '2P Flex',
            badgeOffSet: 'Hors set',
            badgeBis4Tip: 'Meilleur ensemble 4-pièces pour cet agent',
            badgeBis2Tip: 'Meilleur ensemble 2-pièces pour cet agent',
            mainBis: 'Stat idéale',
            mainAlt: 'Stat alt',
            mainOk: 'Stat OK',
            mainBad: 'Stat inadaptée',
            rollsShort: '{u}/{t} rolls utiles',
            rollsUnit: 'rolls utiles',
            openGuide: 'Ouvrir le guide',
            buildDetail: 'Voir le build',
            hideDetail: 'Masquer le build',
            recSets: 'Sets recommandés',
            recMains: 'Stats principales',
            recSubs: 'Priorité substats',
            slotCurrent: 'Ton slot',
            mainFootFixed: 'Slot {s} · Stat principale toujours fixe',
            mainFootBis: 'Slot {s} ({m}) · Stat principale idéale',
            mainFootAlt: 'Slot {s} ({m}) · Stat principale viable',
            mainFootBad: 'Slot {s} ({m}) · Stat principale inadaptée',
            subFootMatch: '{g} / {t} substats de ton disque utiles',
            setFootMatch1: 'Ton set est utilisé sur 1 build ({pc})',
            setFootMatchN: 'Ton set est utilisé sur {n} builds ({pc})',
            setFootFlex: 'Hors set principal · Utile en 2P flex',
            setFootOff: 'Ensemble hors builds recommandés',
            chkSet: 'Set',
            chkMain: 'Main',
            chkSubs: '{g}/{t} subs',
            yourDiscMatch: 'Ton set',
            mobSeeResults: 'Résultats',
            helpTitle1: 'Scanner en 1 clic',
            helpLine1: 'Clique sur « Importer une capture d’écran » ou fais simplement Ctrl+V après une capture (Win+Maj+S ou plein écran 16:9).',
            helpTitle2: 'Saisie manuelle',
            helpLine2: 'Choisis l’ensemble, l’emplacement [1–6] (1–3 sont toujours PV/ATQ/DÉF fixes, 4–6 sont au choix) et les bonus +1/+2.',
            helpTitle3: 'Choisir le bon mode',
            helpLine3: '« Recommandé » combine set + stats, « Ce set » filtre strictement ce set, « Sans le set » cherche selon les stats seules.',
            helpTitle4: 'Comparer les builds',
            helpLine4: 'Clique sur « Voir le build » ou sur n’importe quel agent : les éléments verts indiquent ce que ton disque valide déjà.',
            gloss4p: 'Set principal (4 disques) ou bonus secondaire (2 disques).',
            glossMain: 'La grosse stat du disque (fixe sur 1–3, variable sur 4–6).',
            glossRolls: 'Les +1/+2/+3 gagnés en améliorant le disque au niveau 15.'
        },
        en: {
            back: 'Back HQ',
            titleA: 'DISK',
            titleB: 'SCANNER',
            deckTitle: 'My Drive Disc',
            tabEditor: 'My Disc',
            tabResults: 'Agents',
            reset: 'Reset',
            helpTitle: 'Beginner Quick Guide',
            scanTitleDesk: 'Auto Scan',
                        scanSubDesk: 'In-game ZZZ screenshot (full screen or cropped) · EN / FR',
            scanTitleMob: 'Auto Scan',
            scanSubMob: 'In-game ZZZ screenshot · EN / FR',
            scanBtnFull: 'Import screenshot',
            dropOverlayTitle: 'Drop screenshot here',
            dropOverlaySub: 'Auto-detects set, slot, main stat, substats & +N rolls',
            scanningCrop: 'Auto-cropping stat panel...',
            scanningEngine: 'Loading OCR engine (1st time, cached)...',
            scanningRead: 'Reading stats & +N upgrades...',
            scanningMath: 'Validating ZZZ roll steps...',
            scanDone: 'Scan complete',
            scanPartial: 'Partial scan — check fields',
            scanError: 'Could not read image. Try a clearer disc screenshot.',
            scanPreviewBtn: 'Preview',
            mobEditDisc: 'Edit',
            slotLabel: 'Disc Slot',
                        setLabel: 'Disc Set',
            setPlaceholder: 'Search a set or bonus...',
            mainStatLabel: 'Main Stat',
            mainFixedHint: 'Fixed (1–3)',
            fixedBadge: 'FIXED',
            subStatsLabel: 'Sub-Stats',
                        subUpgradesMob: 'Upgrades',
            addSubBtn: '+ Add sub-stat',
            rollsLabel: 'UPGRADES',
            rollsMaxed: 'Maxed out',
            rollsRem: '+{n} left',
            
                        tipTitle: 'New to Drive Discs?',
            tipBody: 'Import a screenshot (or press Ctrl+V) and stay on "Recommended": the ranking instantly tells you which agent should equip it.',
            menuTitleSet: 'Select Disc Set',
            menuTitleMain: 'Select Main Stat',
            menuTitleSub: 'Select Sub-Stat',
            menuTitleRole: 'Filter by Role',
            menuUsed: 'Used',
            menuEmpty: 'No match found',
            historyTitle: 'History',
            historyEmpty: 'Your scanned or saved discs appear here.',
            historySaveNow: '+ Save current disc',
            historySaved: 'Disc saved to history!',
            modeBalanced: 'Recommended',
            modeStrict: 'This Set',
            modeStatsOnly: 'Any Set',
            modeTipBalanced: 'Best overall ranking (set + stats)',
            modeTipStrict: 'Only agents using this exact set',
            modeTipStats: 'Ignores set (great for 2-piece flex)',
            modeHintBalanced: 'Ranks the best holders by combining both disc set synergy and stats.',
            modeHintStrict: 'Only shows agents who actively run this exact set in their build.',
            modeHintStats: 'Ignores the set — great for 2-piece flex slots or temporary discs.',
            favOnly: 'Favorites only',
            rankSOnlyLbl: 'S-Rank',
            rankSOnlyTip: 'Exclude A-Rank agents (S-Rank only)',
            searchAgentPh: 'Agent...',
            heroEyebrow: 'Top recommended',
            tiedCount: '+{n} tied',
            compatUnit: 'Compatibility',
            subTrayTitle: 'Substat breakdown',
            subTrayTitleRow: 'Your substats on {name}',
            contendersTitle: 'Other matching agents',
            showMoreBtn: 'Show {n} more options',
            showLessBtn: 'Show less',
            actionKeep: 'Equip Now',
            actionGreat: 'Great Roll',
            actionGood: 'Solid Pick',
            actionMid: 'Placeholder',
            actionRecycle: 'Dismantle',
            adviceGod: 'Top-tier piece for <strong>{name}</strong>: recommended set, ideal main stat, and <strong>{good}/{tot} useful substats</strong>.',
            adviceGoodSet: 'Strong match for <strong>{name}</strong>: compatible set with <strong>{good}/{tot} useful substats</strong>.',
            adviceOffSet: 'Stats fit <strong>{name}</strong> well ({good}/{tot} useful substats), though the set isn’t their #1 pick — great as a 2-piece or placeholder.',
            adviceBadMain: 'Main stat (<strong>{main}</strong>) does not fit <strong>{name}</strong> — try another slot or switch to <strong>Any Set</strong>.',
            adviceMid: 'Decent placeholder piece for <strong>{name}</strong> ({good}/{tot} useful substats) until you farm an upgrade.',
            adviceTrash: 'Low value for <strong>{name}</strong>: stats are too weak or mismatched, safe to dismantle.',
            legendTop: 'Priority',
            legendGood: 'Useful',
            legendMinor: 'Bonus',
            legendDead: 'Dead',
            noMatchTitle: 'No optimal agent',
            noMatchDesc: 'No agent wants this set + main stat combo. Switch to "Any Set" to check off-set matches.',
            noMatchSwitch: 'Try "Any Set"',
            badgeBis4: '4pc BiS',
            badgeBis2: '2pc BiS',
            badgeAlt4: '4pc Alt',
            badgeAlt2: '2pc Alt',
            badgeOpt: 'Option',
            badgeFlex2: '2pc Flex',
            badgeOffSet: 'Off-set',
            badgeBis4Tip: 'Best-in-slot 4-piece set for this agent',
            badgeBis2Tip: 'Best-in-slot 2-piece set for this agent',
            mainBis: 'Ideal Main',
            mainAlt: 'Alt Main',
            mainOk: 'Main OK',
            mainBad: 'Main mismatch',
            rollsShort: '{u}/{t} useful rolls',
            rollsUnit: 'useful rolls',
            openGuide: 'Open Guide',
            buildDetail: 'View Build',
            hideDetail: 'Hide Build',
            recSets: 'Recommended Sets',
            recMains: 'Target Mains',
            recSubs: 'Sub-stat Priority',
            slotCurrent: 'Active',
            mainFootFixed: 'Slot {s} · Always a fixed main stat',
            mainFootBis: 'Slot {s} ({m}) · Ideal main stat',
            mainFootAlt: 'Slot {s} ({m}) · Viable main stat',
            mainFootBad: 'Slot {s} ({m}) · Main stat mismatch',
            subFootMatch: '{g} / {t} of your substats are useful',
            setFootMatch1: 'Your set matches 1 build ({pc})',
            setFootMatchN: 'Your set matches {n} builds ({pc})',
            setFootFlex: 'Off-set · Viable as 2pc flex',
            setFootOff: 'Not in recommended builds',
            chkSet: 'Set',
            chkMain: 'Main',
            chkSubs: '{g}/{t} subs',
            yourDiscMatch: 'Your set',
            mobSeeResults: 'Results',
            helpTitle1: '1-Click Scan',
            helpLine1: 'Click "Import a screenshot" or press Ctrl+V anywhere here after taking a screenshot (full 16:9 or cropped).',
            helpTitle2: 'Manual Entry',
            helpLine2: 'Pick the set, slot [1–6] (1–3 are always fixed HP/ATK/DEF, 4–6 are variable), main stat and +1/+2 upgrades.',
            helpTitle3: 'Pick a Mode',
            helpLine3: '"Recommended" combines set + stats, "This Set" filters strictly by set, "Any Set" ranks by stats alone.',
            helpTitle4: 'Compare Builds',
            helpLine4: 'Click "View Build" or any agent row: green highlights show exactly what your disc already matches.',
            gloss4p: 'Main 4-piece set or secondary 2-piece bonus.',
            glossMain: 'The main top stat (fixed on slots 1–3, variable on 4–6).',
            glossRolls: 'The +1/+2/+3 upgrades gained when leveling to 15.'
        }
    };

    // ======================================================================
    // 2. UTILITAIRES LANGUE, TEXTE, FORMATTAGE ET FUZZY MATCHING
    // ======================================================================
    function safeStorageGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function safeStorageSet(key, val) {
        try { localStorage.setItem(key, val); } catch (e) {}
    }

    function getLang() {
        const stored = safeStorageGet('zzz_lang');
        if (stored === 'en' || stored === 'fr') return stored;
        const htmlLang = (document.documentElement.lang || '').toLowerCase();
        return htmlLang.startsWith('en') ? 'en' : 'fr';
    }

    function T(key, vars) {
        const lang = getLang();
        let str = (I18N[lang] && I18N[lang][key]) || I18N.fr[key] || key;
        if (vars) {
            for (const k in vars) str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
        }
        return str;
    }

    function escapeHTML(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normStr(str) {
        return String(str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[’'`]/g, "'")
            .replace(/[^a-z0-9%+' .]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function diceCoeff(a, b) {
        const s1 = normStr(a).replace(/[^a-z0-9]/g, '');
        const s2 = normStr(b).replace(/[^a-z0-9]/g, '');
        if (!s1 || !s2) return 0;
        if (s1 === s2) return 1;
        if (s1.length < 2 || s2.length < 2) return s1 === s2 ? 1 : 0;
        const bigrams = new Map();
        for (let i = 0; i < s1.length - 1; i++) {
            const bg = s1.slice(i, i + 2);
            bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
        }
        let inter = 0;
        for (let i = 0; i < s2.length - 1; i++) {
            const bg = s2.slice(i, i + 2);
            const cnt = bigrams.get(bg) || 0;
            if (cnt > 0) {
                bigrams.set(bg, cnt - 1);
                inter++;
            }
        }
        return (2 * inter) / ((s1.length - 1) + (s2.length - 1));
    }

    function formatStatValue(statId, rolls, isMain) {
        const meta = STATS[statId];
        if (!meta) return '';
        const lang = getLang();
        const val = isMain ? meta.mainVal15 : meta.subStep * (1 + Math.max(0, Math.min(5, rolls || 0)));
        if (!val) return '';
        const rounded = Math.round(val * 10) / 10;
        let numStr;
        if (Number.isInteger(rounded)) {
            numStr = rounded >= 1000
                ? (lang === 'fr' ? rounded.toLocaleString('fr-FR') : rounded.toLocaleString('en-US'))
                : String(rounded);
        } else {
            numStr = lang === 'fr' ? rounded.toFixed(1).replace('.', ',') : rounded.toFixed(1);
        }
        return meta.isPct ? `${numStr} %` : numStr;
    }

    function statLabel(statId, short) {
        const meta = STATS[statId];
        if (!meta) return statId;
        const lang = getLang();
        if (short) return lang === 'en' ? meta.shortEn : meta.shortFr;
        return lang === 'en' ? meta.en : meta.fr;
    }

    function discName(setKey) {
        const d = state.discsData && state.discsData[setKey];
        if (!d) return setKey || '';
        const lang = getLang();
        if (typeof d.name === 'object') return d.name[lang] || d.name.fr || d.name.en || setKey;
        return d.name || setKey;
    }

    function disc2pcShort(setKey) {
        const d = state.discsData && state.discsData[setKey];
        if (!d) return '';
        const lang = getLang();
        const tp = d.twoPiece || d['2pc'];
        const raw = typeof tp === 'object' ? (tp[lang] || tp.fr || '') : String(tp || '');
        return raw.replace(/[{}[\]]/g, '').trim();
    }

    function agentDisplayName(name) {
        const lang = getLang();
        if (name === 'Jane') return 'Jane Doe';
        if (name === 'Sunbringer' && lang !== 'en') return "Dame de l'Aurore";
        if (name === 'Orphie and Magus' && lang !== 'en') return 'Orphie et Magus';
        return name;
    }

    function formatUsefulNum(v, totalRolls) {
        const n = Math.round(Number(v) || 0);
        if (typeof totalRolls === 'number' && totalRolls > 0) {
            return String(Math.max(0, Math.min(totalRolls, n)));
        }
        return String(Math.max(0, n));
    }

    // ======================================================================
    // 3. COMPILATION DES 65+ PROFILS D'AGENTS (DYNAMIQUE DEPUIS JSON)
    // ======================================================================
    function parse2pcStat(discEntry) {
        if (!discEntry) return null;
        const tp = discEntry.twoPiece || discEntry['2pc'];
        const txt = normStr(
            (typeof tp === 'object' ? ((tp.fr || '') + ' ' + (tp.en || '')) : String(tp || ''))
        );
        if (/taux crit|crit rate/.test(txt)) return 'cr';
        if (/dgt crit|crit dmg/.test(txt)) return 'cd';
        if (/adresse d'anomalie|anomaly proficiency/.test(txt)) return 'ap';
        if (/maitrise d'anomalie|anomaly mastery/.test(txt)) return 'am';
        if (/energie|energy regen/.test(txt)) return 'er';
        if (/impact|stupeur|daze/.test(txt)) return 'impact';
        if (/taux de pen|pen ratio/.test(txt)) return 'pen_ratio';
        if (/dgt physiques|physical dmg/.test(txt)) return 'dmg_physical';
        if (/dgt de feu|fire dmg/.test(txt)) return 'dmg_fire';
        if (/dgt de glace|ice dmg/.test(txt)) return 'dmg_ice';
        if (/dgt electriques|electric dmg/.test(txt)) return 'dmg_electric';
        if (/dgt d'ether|ether dmg/.test(txt)) return 'dmg_ether';
        if (/dgt de vent|wind dmg/.test(txt)) return 'dmg_wind';
        if (/bouclier|shield/.test(txt)) return 'shield';
        if (/pv max|max hp|hp\b/.test(txt)) return 'hp_pct';
        if (/def\b/.test(txt)) return 'def_pct';
        if (/atq|atk/.test(txt)) return 'atk_pct';
        return null;
    }

    function extractStatTokensFromSegment(segRaw, isMainContext) {
        const s = normStr(segRaw);
        const found = [];
        const add = (id) => { if (id && !found.includes(id)) found.push(id); };

        if (/toutes les autres|any other substat/.test(s)) return found;

        if (/taux\s*\/\s*dgt\s*crit|crit\s*rate\s*\/\s*(?:crit\s*)?dmg/.test(s)) {
            add('cr');
            add('cd');
        } else {
            if (/taux\s*crit|crit\s*rate/.test(s)) add('cr');
            if (/(?:dgt|degats?)\s*crit|crit\s*dmg/.test(s)) add('cd');
        }

        if (/adre(?:sse)?\.?\s*(?:d')?anomalie|anomaly\s*proficiency|\bap\b/.test(s)) add('ap');
        if (/maitrise\s*(?:d')?anomalie|anomaly\s*mastery|\bam\b/.test(s)) add('am');
        if (/rec\.?\s*d'energie|recup(?:eration)?\.?\s*d'energie|energy\s*regen/.test(s)) add('er');
        if (/impact/.test(s)) add('impact');

        if (/dgt\s*(?:de\s*)?physique|physical\s*dmg/.test(s)) add('dmg_physical');
        if (/dgt\s*(?:de\s*)?feu|fire\s*dmg/.test(s)) add('dmg_fire');
        if (/dgt\s*(?:de\s*)?glace|ice\s*dmg/.test(s)) add('dmg_ice');
        if (/dgt\s*(?:d')?electrique|electric\s*dmg/.test(s)) add('dmg_electric');
        if (/dgt\s*(?:d')?ether|ether\s*dmg/.test(s)) add('dmg_ether');
        if (/dgt\s*(?:de\s*)?vent|wind\s*dmg/.test(s)) add('dmg_wind');

        if (/taux\s*de\s*pen|pen\s*ratio/.test(s)) {
            add('pen_ratio');
        } else if (/\bpen\b/.test(s)) {
            add(isMainContext ? 'pen_ratio' : 'pen');
        }

        const hasFlatAtk = /flat\s*(?:atq|atk)|(?:atq|atk)\s*(?:flat|fixe)/.test(s);
        const hasPctAtk  = /(?:atq|atk|attaque)\s*%/.test(s);
        if (hasFlatAtk) add('atk_flat');
        if (hasPctAtk || (!hasFlatAtk && /\b(?:atq|atk|attaque)\b/.test(s))) add('atk_pct');

        const hasFlatHp = /flat\s*(?:pv|hp)|(?:pv|hp)\s*(?:flat|fixe)/.test(s);
        const hasPctHp  = /(?:pv|hp)\s*%/.test(s);
        if (hasFlatHp) add('hp_flat');
        if (hasPctHp || (!hasFlatHp && /\b(?:pv|hp)\b/.test(s))) add('hp_pct');

        const hasFlatDef = /flat\s*def|def\s*(?:flat|fixe)/.test(s);
        const hasPctDef  = /\bdef\s*%/.test(s);
        if (hasFlatDef) add('def_flat');
        if (hasPctDef || (!hasFlatDef && /\bdef\b/.test(s))) add('def_pct');

        return found;
    }

    function parseMainPriority(labelObj) {
        const raw = typeof labelObj === 'object' ? (labelObj.fr || labelObj.en || '') : String(labelObj || '');
        const clean = raw.replace(/\([^)]*\)/g, (m) => {
            const inner = m.slice(1, -1);
            const toks = extractStatTokensFromSegment(inner, true);
            return toks.length > 0 ? ' > ' + inner + ' ' : ' ';
        });
        const tiers = clean.split(/>|≥/);
        const result = {};
        tiers.forEach((tierStr, idx) => {
            const rank = Math.min(3, idx + 1);
            const parts = tierStr.split(/\s*(?:=|\/|\bou\b|\bor\b)\s*/i);
            parts.forEach((part) => {
                const toks = extractStatTokensFromSegment(part, true);
                toks.forEach((id) => {
                    if (!result[id] || rank < result[id]) result[id] = rank;
                });
            });
        });
        return result;
    }

    function parseSubPriority(subArray) {
        const weights = {};
        if (!Array.isArray(subArray)) return weights;
        let rankOrder = 0;
        subArray.forEach((entry, entryIdx) => {
            const raw = typeof entry.label === 'object' ? (entry.label.fr || entry.label.en || '') : String(entry.label || '');
            const isHighlight = Boolean(entry.highlight);
            const clean = raw.replace(/\([^)]*\)/g, (m) => {
                if (/(?:dgt|taux)\s*crit|crit\s*(?:dmg|rate)/i.test(m)) return ' > ' + m.slice(1, -1);
                return ' ';
            });
            const segments = clean.split(/>|≥/);
            segments.forEach((seg, segIdx) => {
                const parts = seg.split(/\s*(?:=|\/|\bou\b|\bor\b)\s*/i);
                parts.forEach((part) => {
                    const toks = extractStatTokensFromSegment(part, false);
                    toks.forEach((id) => {
                        if (id === 'pen_ratio') id = 'pen';
                        if (!STATS[id] || !STATS[id].subStep) return;
                        let w, tier;
                        const isFlat = (id === 'atk_flat' || id === 'hp_flat' || id === 'def_flat');
                        const isPen = (id === 'pen');
                        if (isHighlight && segIdx === 0) {
                            w = isFlat ? 0.45 : (isPen ? 0.55 : 1.00);
                            tier = isFlat ? 'minor' : (isPen ? 'good' : 'top');
                        } else if (entryIdx <= 1 && segIdx === 0) {
                            w = isFlat ? 0.24 : (isPen ? 0.36 : 0.78);
                            tier = (isFlat || isPen) ? 'minor' : 'good';
                        } else if (entryIdx === 2 && !isFlat && !isPen) {
                            w = 0.62;
                            tier = 'good';
                        } else {
                            w = isFlat ? 0.20 : (isPen ? 0.28 : 0.42);
                            tier = 'minor';
                        }
                        if (!weights[id] || w > weights[id].weight) {
                            weights[id] = { weight: w, tier, order: rankOrder++ };
                        }
                    });
                });
            });
        });
        return weights;
    }

    function compileAgentProfiles(agentsList, dbObj, discsObj) {
        const set2pcMap = {};
        for (const k in discsObj) {
            set2pcMap[k] = parse2pcStat(discsObj[k]);
        }
        state.set2pcMap = set2pcMap;

        const metaByName = {};
        (agentsList || []).forEach((a) => { metaByName[a.name] = a; });

        const profiles = [];
        for (const name in dbObj) {
            const entry = dbObj[name];
            if (!entry || !entry.statPriority) continue;
            const meta = metaByName[name] || {};
            const element = meta.element || entry.element || 'Physical';
            const role = meta.role || 'Attack';
            const rank = meta.rank || entry.rank || 'S';
            const color = entry.color || ELEMENT_COLORS[element] || '#d7f70c';

            const mains = { 4: {}, 5: {}, 6: {} };
            const mainRaw = {};
            ((entry.statPriority && entry.statPriority.main) || []).forEach((m) => {
                const sl = Number(m.slot);
                if (sl === 4 || sl === 5 || sl === 6) {
                    mains[sl] = parseMainPriority(m.label);
                    mainRaw[sl] = m.label;
                }
            });

            const subs = parseSubPriority(entry.statPriority.sub);
            const wantsCrit = Boolean((subs.cr && subs.cr.weight >= 0.65) && (subs.cd && subs.cd.weight >= 0.65));

            const setMatches = {};
            const discBuilds = Array.isArray(entry.discs) ? entry.discs : [];
            discBuilds.forEach((b, idx) => {
                const s1 = b.set1;
                const s2 = b.set2;
                const score4 = idx === 0 ? 24 : (idx === 1 ? 18 : 13);
                const score2 = idx === 0 ? 21 : (idx === 1 ? 15 : 11);
                const kind4 = idx === 0 ? 'bis4' : (idx === 1 ? 'alt4' : 'opt');
                const kind2 = idx === 0 ? 'bis2' : (idx === 1 ? 'alt2' : 'opt');

                if (s1 && (!setMatches[s1] || score4 > setMatches[s1].score)) {
                    setMatches[s1] = { score: score4, kind: kind4, buildIdx: idx, tag: b.tag };
                }
                if (s2 && (!setMatches[s2] || score2 > setMatches[s2].score)) {
                    setMatches[s2] = { score: score2, kind: kind2, buildIdx: idx, tag: b.tag };
                }
            });

            profiles.push({
                name,
                searchKey: normStr(agentDisplayName(name) + ' ' + name + (name === 'Sunbringer' ? " dame de l'aurore" : '')),
                element,
                role,
                rank,
                color,
                dmgStat: ELEMENT_TO_DMG[element] || 'dmg_physical',
                mains,
                mainRaw,
                subs,
                subRaw: entry.statPriority.sub || [],
                wantsCrit,
                setMatches,
                discBuilds
            });
        }
        return profiles;
    }

    // ======================================================================
    // 4. MOTEUR DE SCORING ZZZ CALIBRÉ (HONNÊTE & DISCRIMINANT)
    // ======================================================================
    function evaluateFlexible2pc(setKey, profile) {
        const bonusStat = state.set2pcMap[setKey];
        if (!bonusStat) return 0;
        if (bonusStat.startsWith('dmg_')) {
            if (profile.mains[5] && profile.mains[5][bonusStat]) return 12;
            if (bonusStat === profile.dmgStat && profile.role !== 'Support' && profile.role !== 'Defense') return 9;
            return 0;
        }
        if (bonusStat === 'shield') return profile.role === 'Defense' ? 11 : 0;
        if (bonusStat === 'er') return (profile.mains[6] && profile.mains[6].er) ? 12 : (profile.role === 'Support' || profile.role === 'Stun' ? 8 : 3);
        if (bonusStat === 'impact') return (profile.mains[6] && profile.mains[6].impact) ? 13 : (profile.role === 'Stun' ? 10 : 0);
        if (bonusStat === 'am') return (profile.mains[6] && profile.mains[6].am) ? 13 : (profile.role === 'Anomaly' ? 10 : 0);
        if (bonusStat === 'pen_ratio') return (profile.mains[5] && profile.mains[5].pen_ratio) ? 12 : ((profile.role === 'Attack' || profile.role === 'Anomaly') ? 7 : 0);
        const sw = profile.subs[bonusStat];
        if (sw) {
            if (sw.weight >= 0.85) return 12;
            if (sw.weight >= 0.60) return 9;
            if (sw.weight >= 0.35) return 5;
        }
        return 0;
    }

    function scoreAgentForDisc(profile, disc, matchMode) {
        const slot = disc.slot;
        const mainStat = disc.mainStat;
        const validSubs = (disc.subs || []).filter((s) => s && s.stat && STATS[s.stat]);

        let setScore = 0;
        let setKind = 'off';
        let setDirect = false;
        if (disc.setKey && profile.setMatches[disc.setKey]) {
            const sm = profile.setMatches[disc.setKey];
            setScore = sm.score;
            setKind = sm.kind;
            setDirect = true;
        } else if (disc.setKey) {
            const flex = evaluateFlexible2pc(disc.setKey, profile);
            if (flex > 0) {
                setScore = flex;
                setKind = 'flex2';
            }
        }

        if (matchMode === 'strict' && !setDirect) {
            return null;
        }

        let mainScore = 0;
        let mainKind = 'bad';
        let mainCompatible = true;
        if (slot <= 3) {
            mainScore = 22;
            mainKind = 'univ';
        } else {
            const slotPrefs = profile.mains[slot] || {};
            const rank = slotPrefs[mainStat];
            if (rank === 1) {
                mainScore = 22;
                mainKind = 'bis';
            } else if (rank === 2) {
                mainScore = 17;
                mainKind = 'alt';
            } else if (rank === 3) {
                mainScore = 12;
                mainKind = 'ok';
            } else {
                mainScore = 0;
                mainKind = 'bad';
                mainCompatible = false;
            }
        }

        let totalRolls = 0;
        let totalEffort = 0;
        let weightedEffort = 0;
        let usefulRolls = 0;
        let topRolls = 0;
        let hasCR = false;
        let hasCD = false;

        const subBreakdown = validSubs.map((s) => {
            const upg = Math.max(0, Math.min(5, Number(s.rolls) || 0));
            const rolls = 1 + upg;
            const effort = 1 + upg * 1.15;
            totalRolls += rolls;
            totalEffort += effort;
            const info = profile.subs[s.stat];
            const w = info ? info.weight : 0;
            const tier = info ? info.tier : 'dead';
            weightedEffort += effort * w;
            if (w >= 0.85) { usefulRolls += rolls; topRolls += rolls; }
            else if (w >= 0.55) { usefulRolls += rolls; }
            if (s.stat === 'cr') hasCR = true;
            if (s.stat === 'cd') hasCD = true;
            return {
                stat: s.stat,
                rolls: upg,
                totalLineRolls: rolls,
                weight: w,
                tier
            };
        });

        const realisticCap = Math.max(3.6, Math.max(4, totalEffort) * 0.85);
        let subRatio = Math.min(1, weightedEffort / realisticCap);

        if (profile.wantsCrit && hasCR && hasCD) {
            subRatio = Math.min(1, subRatio + 0.04);
        }
        if (totalRolls >= 9 && subRatio >= 0.55) {
            subRatio = Math.min(1, subRatio + 0.03);
        }

        let finalScore;
        if (matchMode === 'stats') {
            if (slot <= 3) {
                finalScore = Math.round(subRatio * 100);
            } else {
                const mNorm = (mainScore / 22) * 34;
                const sNorm = subRatio * 66;
                finalScore = Math.round(mNorm + sNorm);
                if (!mainCompatible) finalScore = Math.min(22, Math.round(sNorm * 0.38));
            }
        } else {
            if (slot <= 3) {
                const setScaled = (setScore / 24) * 32;
                const subScaled = subRatio * 68;
                finalScore = Math.round(setScaled + subScaled);
            } else {
                finalScore = Math.round(setScore + mainScore + subRatio * 54);
                if (!mainCompatible) {
                    finalScore = Math.min(22, Math.round((setScore * 0.35) + (subRatio * 20)));
                }
            }
        }

        finalScore = Math.max(0, Math.min(100, finalScore));

        let grade = 'C';
        if (finalScore >= 88) grade = 'S+';
        else if (finalScore >= 80) grade = 'S';
        else if (finalScore >= 72) grade = 'S-';
        else if (finalScore >= 60) grade = 'A';
        else if (finalScore >= 46) grade = 'B';

        return {
            profile,
            score: finalScore,
            grade,
            setScore,
            setKind,
            setDirect,
            mainScore,
            mainKind,
            mainCompatible,
            subRatio,
            usefulRolls: Math.round(usefulRolls * 10) / 10,
            totalRolls,
            topRolls,
            subBreakdown
        };
    }

    function computeDiscMetrics(disc) {
        const subs = (disc.subs || []).filter((s) => s && s.stat && STATS[s.stat]);
        const totalUpgrades = subs.reduce((acc, s) => acc + (Number(s.rolls) || 0), 0);
        const totalRolls = subs.length + totalUpgrades;
        let cv = 0;
        subs.forEach((s) => {
            const val = STATS[s.stat].subStep * (1 + (Number(s.rolls) || 0));
            if (s.stat === 'cr') cv += val * 2;
            if (s.stat === 'cd') cv += val;
        });
        cv = Math.round(cv * 10) / 10;
        return { totalUpgrades, totalRolls, cv, subCount: subs.length };
    }

    // ======================================================================
    // 5. MOTEUR CV CANVAS & OCR TESSERACT.JS V9 (100 % CAPTURES EN JEU ZZZ)
    // Ultra-fiable & dédié exclusivement aux captures en jeu Zenless Zone Zero :
    // - Fiche disque recadrée (1 colonne)
    // - Panneau comparaison / amélioration en jeu (2 colonnes recomposé)
    // - Plein écran en jeu (16:9, 16:10, 20:9 mobile, 21:9 — Équipement, Sac, Accordage)
    // ======================================================================
    let tesseractPromise = null;
    let ocrWorkerPromise = null;
    let ocrWorkerLang = null;
    let ocrIdleTimer = null;

    function cancelOcrIdleTerminate() {
        if (ocrIdleTimer) {
            clearTimeout(ocrIdleTimer);
            ocrIdleTimer = null;
        }
    }

    function scheduleOcrIdleTerminate() {
        cancelOcrIdleTerminate();
        if (!ocrWorkerPromise) return;
        ocrIdleTimer = setTimeout(() => {
            ocrIdleTimer = null;
            if (modalEl && modalEl.classList.contains('visible')) return;
            const p = ocrWorkerPromise;
            ocrWorkerPromise = null;
            ocrWorkerLang = null;
            if (p) p.then((w) => w && typeof w.terminate === 'function' && w.terminate()).catch(() => {});
        }, 45000);
    }

    function loadTesseractScript() {
        if (window.Tesseract) return Promise.resolve(window.Tesseract);
        if (tesseractPromise) return tesseractPromise;
        tesseractPromise = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = TESSERACT_CDN;
            s.async = true;
            s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error('Tesseract unavailable')));
            s.onerror = () => { tesseractPromise = null; reject(new Error('Failed to load Tesseract.js')); };
            document.head.appendChild(s);
        });
        return tesseractPromise;
    }

    async function getOcrWorker(onStatus) {
        cancelOcrIdleTerminate();
        // 1 seule langue au lieu de fra+eng (-50 % téléchargement & RAM WASM ; 'fra' lit aussi ATK/CRIT/HP/DEF/PEN)
        const targetLang = getLang() === 'en' ? 'eng' : 'fra';
        if (ocrWorkerPromise && ocrWorkerLang === targetLang) return ocrWorkerPromise;
        if (ocrWorkerPromise && ocrWorkerLang !== targetLang) {
            const oldP = ocrWorkerPromise;
            ocrWorkerPromise = null;
            oldP.then((w) => w && typeof w.terminate === 'function' && w.terminate()).catch(() => {});
        }
        if (onStatus) onStatus(T('scanningEngine'), 22);
        ocrWorkerLang = targetLang;
        ocrWorkerPromise = (async () => {
            const Tess = await loadTesseractScript();
            const worker = await Tess.createWorker(targetLang, 1, {
                logger: (m) => {
                    if (!onStatus || !m) return;
                    if (m.status === 'loading language traineddata') {
                        onStatus(T('scanningEngine'), Math.min(58, 25 + Math.round((m.progress || 0) * 32)));
                    } else if (m.status === 'recognizing text') {
                        onStatus(T('scanningRead'), Math.min(90, 60 + Math.round((m.progress || 0) * 28)));
                    }
                }
            });
            await worker.setParameters({
                tessedit_pageseg_mode: '6',
                preserve_interword_spaces: '1'
            });
            return worker;
        })();
        try {
            return await ocrWorkerPromise;
        } catch (err) {
            ocrWorkerPromise = null;
            ocrWorkerLang = null;
            throw err;
        }
    }

    // Binarisation cristalline calibrée sur les polices et pilules du jeu ZZZ (0.2 % de bruit de fond)
    function applyGameBinarize(ctx, x, y, w, h, softMode) {
        const imgData = ctx.getImageData(x, y, w, h);
        const d = imgData.data;
        const lo = softMode ? 80 : 102;
        const hi = softMode ? 128 : 148;
        const invSpan = 255 / (hi - lo);
        for (let i = 0; i < d.length; i += 4) {
            const r = d[i], g = d[i + 1], b = d[i + 2];
            const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
            const v = mx >= hi ? 0 : (mx <= lo ? 255 : ((hi - mx) * invSpan + 0.5) | 0);
            d[i] = d[i + 1] = d[i + 2] = v;
            d[i + 3] = 255;
        }
        ctx.putImageData(imgData, x, y);
    }

    function preprocessDiscImage(img, softMode, cachedGeom) {
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        const aspect = srcW / Math.max(1, srcH);

        let sx = 0, sy = 0, sw = srcW, sh = srcH;
        let detectedLayout = 'ingame-cropped';
        let previewUrl = '';

        if (cachedGeom && Array.isArray(cachedGeom.crop)) {
            [sx, sy, sw, sh] = cachedGeom.crop;
            detectedLayout = cachedGeom.detectedLayout || 'ingame-cropped';
            previewUrl = cachedGeom.previewUrl || '';
        } else {
            const probeW = Math.min(480, srcW);
            const probeH = Math.max(60, Math.round(probeW * (srcH / Math.max(1, srcW))));
            const pc = document.createElement('canvas');
            pc.width = probeW;
            pc.height = probeH;
            const pctx = pc.getContext('2d', { willReadFrequently: true });
            pctx.drawImage(img, 0, 0, probeW, probeH);
            const pdata = pctx.getImageData(0, 0, probeW, probeH).data;

            if (srcW >= 960 && srcH >= 500 && aspect > 1.28) {
                // Plein écran en jeu — Sommes préfixes 1D (Integral Image) : résultat identique au pixel près, ~50× plus rapide
                const cardMinFrac = Math.min(0.24, Math.max(0.11, (0.28 * srcH) / srcW));
                const cardMaxFrac = Math.min(0.36, Math.max(0.18, (0.50 * srcH) / srcW));
                const yStart = Math.floor(probeH * 0.11);
                const yEnd = Math.floor(probeH * 0.89);
                const rowCount = Math.max(1, yEnd - yStart);
                const stride = probeW + 1;

                const pDark = new Int32Array(rowCount * stride);
                const pCard = new Int32Array(rowCount * stride);
                const pBright = new Int32Array(rowCount * stride);
                const ry0 = Math.floor(probeH * 0.16);
                const ry1 = Math.floor(probeH * 0.86);
                const colCardCnt = new Int32Array(probeW);

                for (let py = yStart; py < yEnd; py++) {
                    const rOff = (py - yStart) * stride;
                    const pRowOff = py * probeW;
                    const inRef = py >= ry0 && py < ry1;
                    let dSum = 0, cSum = 0, bSum = 0;
                    for (let px = 0; px < probeW; px++) {
                        const idx = (pRowOff + px) * 4;
                        const r = pdata[idx], g = pdata[idx + 1], b = pdata[idx + 2];
                        const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
                        if (mx <= 22) dSum++;
                        if (mx <= 50) cSum++;
                        if (mx >= 135) bSum++;
                        if (inRef && mx <= 52) colCardCnt[px]++;
                        pDark[rOff + px + 1] = dSum;
                        pCard[rOff + px + 1] = cSum;
                        pBright[rOff + px + 1] = bSum;
                    }
                }

                let bestScore = -1, bx0 = 0, bx1 = Math.floor(probeW * 0.25);
                for (let s = 0; s < 4; s++) {
                    const wf = cardMinFrac + ((cardMaxFrac - cardMinFrac) * s) / 3;
                    const ww = Math.max(40, Math.round(probeW * wf));
                    const invWw = 1 / ww;
                    const step = Math.max(2, Math.round(probeW * 0.01));
                    for (let x0 = 0; x0 <= probeW - ww; x0 += step) {
                        const x1 = x0 + ww;
                        let pillRows = 0, trans = 0, prevPill = false, textRows = 0, cardDensitySum = 0;
                        for (let r = 0; r < rowCount; r++) {
                            const rOff = r * stride;
                            const dr = (pDark[rOff + x1] - pDark[rOff + x0]) * invWw;
                            const cr = (pCard[rOff + x1] - pCard[rOff + x0]) * invWw;
                            const br = (pBright[rOff + x1] - pBright[rOff + x0]) * invWw;
                            cardDensitySum += cr;
                            const isPill = dr >= 0.34 && (dr + br) >= 0.52;
                            if (isPill) pillRows++;
                            if (isPill && !prevPill) trans++;
                            prevPill = isPill;
                            if (br >= 0.03 && br <= 0.45 && cr >= 0.55) textRows++;
                        }
                        const fillDensity = cardDensitySum / rowCount;
                        const sc = (trans >= 4 && textRows >= 14)
                            ? (trans * 18 + pillRows * 0.7 + textRows * 2.5) * (0.5 + 0.5 * fillDensity)
                            : textRows * 0.2;
                        if (sc > bestScore) { bestScore = sc; bx0 = x0; bx1 = x1; }
                    }
                }

                const rSpan = Math.max(1, ry1 - ry0);
                const colCard = new Float32Array(probeW);
                for (let px = 0; px < probeW; px++) colCard[px] = colCardCnt[px] / rSpan;
                let cx = bx0, bestCol = -1;
                for (let px = bx0; px < bx1; px++) {
                    if (colCard[px] > bestCol) { bestCol = colCard[px]; cx = px; }
                }
                let rx0 = cx;
                while (rx0 > 0 && colCard[rx0 - 1] >= 0.55 && (cx - rx0) < probeW * cardMaxFrac * 0.65) rx0--;
                let rx1 = cx;
                while (rx1 < probeW - 1 && colCard[rx1 + 1] >= 0.55 && (rx1 - rx0) < probeW * cardMaxFrac * 1.05) rx1++;

                detectedLayout = 'ingame-fullscreen';
                sx = Math.max(0, Math.floor((rx0 / probeW) * srcW));
                sy = Math.floor(srcH * 0.08);
                sw = Math.min(srcW - sx, Math.ceil(((rx1 + 1 - rx0) / probeW) * srcW));
                sh = Math.ceil(srcH * 0.88);
            } else if (aspect >= 0.82 && aspect <= 1.50) {
                // Panneau 2 colonnes en jeu (Stat principale | EMPTY, Stats secondaires 2x2)
                const by0 = Math.floor(probeH * 0.26);
                const by1 = Math.floor(probeH * 0.54);
                let lDark = 0, lTot = 0, mDark = 0, mTot = 0, rDark = 0, rTot = 0;
                const lx0 = Math.floor(probeW * 0.08), lx1 = Math.floor(probeW * 0.44);
                const mx0 = Math.floor(probeW * 0.485), mx1 = Math.floor(probeW * 0.515);
                const rx0 = Math.floor(probeW * 0.56), rx1 = Math.floor(probeW * 0.92);
                for (let py = by0; py < by1; py++) {
                    for (let px = lx0; px < rx1; px++) {
                        const idx = (py * probeW + px) * 4;
                        const r = pdata[idx], g = pdata[idx + 1], b = pdata[idx + 2];
                        const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
                        const vd = mx < 20 ? 1 : 0;
                        if (px < lx1) { lDark += vd; lTot++; }
                        else if (px >= mx0 && px < mx1) { mDark += vd; mTot++; }
                        else if (px >= rx0) { rDark += vd; rTot++; }
                    }
                }
                if ((lDark / Math.max(1, lTot)) >= 0.30 && (rDark / Math.max(1, rTot)) >= 0.30 && (mDark / Math.max(1, mTot)) <= 0.16) {
                    detectedLayout = 'ingame-2col';
                }
            }

            const thumbC = document.createElement('canvas');
            const tw = 240;
            const th = Math.max(96, Math.min(340, Math.round((sh / Math.max(1, sw)) * tw)));
            thumbC.width = tw;
            thumbC.height = th;
            thumbC.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
            previewUrl = thumbC.toDataURL('image/jpeg', 0.84);
        }

        const pad = 24;
        let c;

        if (detectedLayout === 'ingame-2col') {
            const halfW = Math.floor(srcW * 0.50);
            const subTop = Math.floor(srcH * 0.26);
            const subBot = Math.floor(srcH * 0.56);
            const setTop = Math.floor(srcH * 0.54);
            const targetW = 900;
            const scHalf = targetW / Math.max(1, halfW);
            const scFull = targetW / Math.max(1, srcW);

            const h1 = Math.round(subBot * scHalf);
            const h2 = Math.round((subBot - subTop) * scHalf);
            const h3 = Math.round((srcH - setTop) * scFull);
            const gap = 18;

            c = document.createElement('canvas');
            c.width = targetW + pad * 2;
            c.height = pad * 2 + h1 + gap + h2 + gap + h3;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            ctx.drawImage(img, 0, 0, halfW, subBot, pad, pad, targetW, h1);
            ctx.drawImage(img, halfW, subTop, srcW - halfW, subBot - subTop, pad, pad + h1 + gap, targetW, h2);
            ctx.drawImage(img, 0, setTop, srcW, srcH - setTop, pad, pad + h1 + gap + h2 + gap, targetW, h3);

            applyGameBinarize(ctx, pad, pad, targetW, h1, softMode);
            applyGameBinarize(ctx, pad, pad + h1 + gap, targetW, h2, softMode);
            applyGameBinarize(ctx, pad, pad + h1 + gap + h2 + gap, targetW, h3, softMode);
        } else {
            const targetW = Math.max(820, Math.min(1150, Math.round(sw * 1.8)));
            const scale = targetW / Math.max(1, sw);
            const targetH = Math.round(sh * scale);

            c = document.createElement('canvas');
            c.width = targetW + pad * 2;
            c.height = targetH + pad * 2;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, sx, sy, sw, sh, pad, pad, targetW, targetH);

            applyGameBinarize(ctx, pad, pad, targetW, targetH, softMode);
        }

        return { canvas: c, previewUrl, detectedLayout, crop: [sx, sy, sw, sh] };
    }

    function repairOcrNumberToken(tok) {
        if (!tok) return { val: NaN, hasPct: false };
        const hasPct = tok.includes('%');
        let cleaned = tok
            .replace(/%/g, '')
            .replace(/[sS]/g, '5')
            .replace(/[oO]/g, '0')
            .replace(/[lI|]/g, '1')
            .replace(/B/g, '8')
            .replace(/Z/g, '2')
            .replace(/,/g, '.')
            .replace(/\s+/g, '')
            .replace(/[^0-9.]/g, '');
        if (!cleaned) return { val: NaN, hasPct };
        const val = parseFloat(cleaned);
        return { val, hasPct };
    }

    // Recolle les noms de stats en jeu coupés sur 2 lignes (ex: "Adresse" + "d'anomalie +1 18")
    function stitchWrappedStatLines(lines) {
        const out = [];
        for (let i = 0; i < lines.length; i++) {
            const cur = lines[i];
            const next = lines[i + 1];
            const nc = normStr(cur);
            const nn = next ? normStr(next) : '';
            const isHalfLabel = next && (
                (/^adresse$/.test(nc) && /anomalie/.test(nn)) ||
                (/^maitrise$/.test(nc) && /anomalie/.test(nn)) ||
                (/^recup(?:eration)?$/.test(nc) && /energie/.test(nn)) ||
                (/^anomaly$/.test(nc) && /prof|mast/.test(nn)) ||
                (/^energy$/.test(nc) && /regen/.test(nn)) ||
                (/^taux\s*de$/.test(nc) && /pen/.test(nn)) ||
                (/^dgt$/.test(nc) && /phys|feu|glace|elec|ether|vent|crit/.test(nn))
            );
            if (isHalfLabel) {
                out.push(cur + ' ' + next);
                i++;
            } else {
                out.push(cur);
            }
        }
        return out;
    }

    function parseOcrStatLine(rawLine, isMain) {
        const line = String(rawLine || '').replace(/^[|[\](){}\s•·]+/, '').trim();
        if (!line || line.length < 2) return null;
        if (/\[\s*[1-6iIlLsSbB]\s*\]/.test(line)) return null;

        const nRaw = normStr(line);
        if (/^(?:empty\b|renforcer\b|retour\b|ensemble\s*de\s*[24]|2-piece|4-piece)|\b(?:niv\.?|lv\.?)\s*\d/.test(nRaw)) {
            return null;
        }

        const rightMatch = line.match(/([0-9sSoOlIBZ][0-9sSoOlIBZ\s,.]{0,8}%?)\s*$/);
        let rightVal = NaN, hasPct = false;
        let leftPart = line;
        if (rightMatch && /\d/.test(rightMatch[1])) {
            const parsed = repairOcrNumberToken(rightMatch[1]);
            if (!Number.isNaN(parsed.val)) {
                rightVal = parsed.val;
                hasPct = parsed.hasPct;
                leftPart = line.slice(0, rightMatch.index).trim();
            }
        }

        let explicitRolls = null;
        const rollMatch = leftPart.match(/\+\s*([1-5iIlLsS])\b/);
        if (rollMatch) {
            const ch = rollMatch[1].toLowerCase();
            explicitRolls = (ch === 'i' || ch === 'l') ? 1 : (ch === 's' ? 5 : parseInt(ch, 10));
            leftPart = leftPart.slice(0, rollMatch.index).trim();
        }

        const nLeft = normStr(leftPart);
        if (!nLeft) return null;

        let statId = null;
        if (/taux\s*crit|crit\s*rate/.test(nLeft)) statId = 'cr';
        else if (/(?:dgt|degat)\s*crit|crit\s*dmg/.test(nLeft)) statId = 'cd';
        else if (/adresse|anomalie.*prof|anomaly\s*prof/.test(nLeft)) statId = 'ap';
        else if (/maitrise|anomaly\s*mast/.test(nLeft)) statId = 'am';
        else if (/recuperation|rec\.?\s*d'en|energy\s*reg/.test(nLeft)) statId = 'er';
        else if (/impact/.test(nLeft)) statId = 'impact';
        else if (/taux\s*de\s*pen|pen\s*ratio/.test(nLeft)) statId = 'pen_ratio';
        else if (/(?:dgt|dmg).*phys|phys.*(?:dgt|dmg)/.test(nLeft)) statId = 'dmg_physical';
        else if (/(?:dgt|dmg).*feu|fire.*(?:dgt|dmg)/.test(nLeft)) statId = 'dmg_fire';
        else if (/(?:dgt|dmg).*glace|ice.*(?:dgt|dmg)/.test(nLeft)) statId = 'dmg_ice';
        else if (/(?:dgt|dmg).*elec|elec.*(?:dgt|dmg)/.test(nLeft)) statId = 'dmg_electric';
        else if (/(?:dgt|dmg).*ether|ether.*(?:dgt|dmg)/.test(nLeft)) statId = 'dmg_ether';
        else if (/(?:dgt|dmg).*vent|wind.*(?:dgt|dmg)/.test(nLeft)) statId = 'dmg_wind';
        else if (/\bpen\b/.test(nLeft)) statId = isMain ? 'pen_ratio' : 'pen';
        else if (/^(?:atq|atk|attaque)/.test(nLeft) || /\b(?:atq|atk)\b/.test(nLeft)) {
            if (isMain) {
                statId = (hasPct || (!Number.isNaN(rightVal) && rightVal <= 60)) ? 'atk_pct' : 'atk_flat';
            } else {
                if (hasPct) statId = 'atk_pct';
                else if (!Number.isNaN(rightVal) && rightVal >= 19) statId = 'atk_flat';
                else if (!Number.isNaN(rightVal) && rightVal > 0 && rightVal <= 18 && rightVal % 3 === 0) statId = 'atk_pct';
                else statId = 'atk_flat';
            }
        } else if (/^(?:pv|hp)/.test(nLeft) || /\b(?:pv|hp)\b/.test(nLeft)) {
            if (isMain) {
                statId = (hasPct || (!Number.isNaN(rightVal) && rightVal <= 60)) ? 'hp_pct' : 'hp_flat';
            } else {
                if (hasPct) statId = 'hp_pct';
                else if (!Number.isNaN(rightVal) && rightVal >= 80) statId = 'hp_flat';
                else if (!Number.isNaN(rightVal) && rightVal > 0 && rightVal <= 18) statId = 'hp_pct';
                else statId = 'hp_flat';
            }
        } else if (/^(?:def)/.test(nLeft) || /\bdef\b/.test(nLeft)) {
            if (isMain) {
                statId = (hasPct || (!Number.isNaN(rightVal) && rightVal <= 60)) ? 'def_pct' : 'def_flat';
            } else {
                if (hasPct) statId = 'def_pct';
                else if (!Number.isNaN(rightVal) && !Number.isInteger(rightVal)) statId = 'def_pct';
                else if (!Number.isNaN(rightVal) && rightVal >= 15 && Math.abs(rightVal % 15) <= 1) statId = 'def_flat';
                else statId = 'def_flat';
            }
        }

        if (!statId) return null;

        let rolls = explicitRolls != null ? explicitRolls : 0;
        let mathVerified = false;
        if (!isMain && STATS[statId] && STATS[statId].subStep > 0 && !Number.isNaN(rightVal) && rightVal > 0) {
            const step = STATS[statId].subStep;
            let v = rightVal;
            if (STATS[statId].isPct && v > step * 6.5 && v / 10 <= step * 6.2) {
                v = v / 10;
            }
            const inferredCount = Math.round(v / step);
            const expectedVal = inferredCount * step;
            const relErr = Math.abs(v - expectedVal) / Math.max(1, expectedVal);
            if (inferredCount >= 1 && inferredCount <= 6 && relErr <= 0.08) {
                rolls = inferredCount - 1;
                mathVerified = true;
            }
        }

        return { stat: statId, rolls: Math.max(0, Math.min(5, rolls)), rawVal: rightVal, mathVerified };
    }

    function matchDiscSetFromText(candidates) {
        if (!state.discsData) return { key: null, score: 0 };
        let bestKey = null;
        let bestScore = 0;
        const cleanCands = candidates
            .map((c) => String(c || '').replace(/\[[1-6ilsb]\]/gi, '').replace(/^[|[\](){}\s]+/, '').trim())
            .filter((c) => c.length >= 4);

        for (const key in state.discsData) {
            const d = state.discsData[key];
            const names = [];
            if (typeof d.name === 'object') {
                if (d.name.fr) names.push(d.name.fr);
                if (d.name.en) names.push(d.name.en);
            } else if (d.name) {
                names.push(d.name);
            }
            names.push(key.replace(/_/g, ' '));

            for (const cand of cleanCands) {
                for (const nm of names) {
                    const sc = diceCoeff(cand, nm);
                    if (sc > bestScore) {
                        bestScore = sc;
                        bestKey = key;
                    }
                }
            }
        }
        return bestScore >= 0.56 ? { key: bestKey, score: bestScore } : { key: null, score: bestScore };
    }

    function parseDiscOcrText(rawText) {
        const rawLines = String(rawText || '')
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
        const lines = stitchWrappedStatLines(rawLines);

        let idxMainHdr = -1;
        let idxSubHdr = -1;
        let idxSetHdr = -1;

        lines.forEach((l, i) => {
            const n = normStr(l);
            if (idxMainHdr === -1 && (/stat\s*principale|main\s*stat/.test(n))) idxMainHdr = i;
            if (idxSubHdr === -1 && (/stats?\s*secondaires?|sub[\s-]*stats?/.test(n))) idxSubHdr = i;
            if (idxSetHdr === -1 && (/effets?\s*de\s*l'ensemble|set\s*effect/.test(n))) idxSetHdr = i;
        });

        let slot = null;
        const titleEnd = idxMainHdr > 0 ? idxMainHdr : Math.min(4, lines.length);
        const titleLines = lines.slice(0, titleEnd).filter((l) => !/niv\.?|lv\.?\s*\d/i.test(l));
        const titleJoined = titleLines.join(' ');
        const slotMatch = titleJoined.match(/[\[(]\s*([1-6iIlLsSbB])\s*[\])]/);
        if (slotMatch) {
            const ch = slotMatch[1].toLowerCase();
            if (ch === 'i' || ch === 'l') slot = 1;
            else if (ch === 's') slot = 5;
            else if (ch === 'b') slot = 6;
            else slot = parseInt(ch, 10);
        }

        let mainStat = null;
        const mainStart = idxMainHdr >= 0 ? idxMainHdr + 1 : 0;
        const mainEnd = idxSubHdr > mainStart ? idxSubHdr : Math.min(lines.length, mainStart + 3);
        for (let i = mainStart; i < mainEnd; i++) {
            const parsed = parseOcrStatLine(lines[i], true);
            if (parsed) { mainStat = parsed.stat; break; }
        }

        const subs = [];
        const subStart = idxSubHdr >= 0 ? idxSubHdr + 1 : mainEnd;
        const subEnd = idxSetHdr > subStart ? idxSetHdr : Math.min(lines.length, subStart + 8);
        let verifiedSubs = 0;
        for (let i = subStart; i < subEnd && subs.length < 4; i++) {
            const parsed = parseOcrStatLine(lines[i], false);
            if (parsed && STATS[parsed.stat] && STATS[parsed.stat].subStep > 0) {
                if (!subs.some((x) => x.stat === parsed.stat)) {
                    subs.push({ stat: parsed.stat, rolls: parsed.rolls });
                    if (parsed.mathVerified) verifiedSubs++;
                }
            }
        }

        if (!slot && mainStat) {
            if (mainStat === 'hp_flat') slot = 1;
            else if (mainStat === 'atk_flat') slot = 2;
            else if (mainStat === 'def_flat') slot = 3;
            else if (mainStat === 'cr' || mainStat === 'cd' || mainStat === 'ap') slot = 4;
            else if (mainStat === 'pen_ratio' || mainStat.startsWith('dmg_')) slot = 5;
            else if (mainStat === 'impact' || mainStat === 'er' || mainStat === 'am') slot = 6;
            else slot = (state.disc && state.disc.slot >= 4 && state.disc.slot <= 6) ? state.disc.slot : 5;
        }
        if (mainStat === 'hp_flat') slot = 1;
        else if (mainStat === 'atk_flat') slot = 2;
        else if (mainStat === 'def_flat') slot = 3;

        if (!slot) slot = 4;
        if (!mainStat || !SLOT_MAIN_STATS[slot].includes(mainStat)) {
            mainStat = SLOT_MAIN_STATS[slot][0];
        }

        const setCandidates = [];
        if (idxSetHdr >= 0 && lines[idxSetHdr + 1]) {
            setCandidates.push(lines[idxSetHdr + 1]);
            if (lines[idxSetHdr + 2] && !/ensemble de 2|2-piece/i.test(lines[idxSetHdr + 2])) {
                setCandidates.push(lines[idxSetHdr + 1] + ' ' + lines[idxSetHdr + 2]);
            }
        }
        if (titleJoined) setCandidates.push(titleJoined);
        titleLines.forEach((tl) => setCandidates.push(tl));
        if (titleLines.length >= 2) setCandidates.push(titleLines[0] + ' ' + titleLines[1]);

        const setMatch = matchDiscSetFromText(setCandidates);

        let conf = 0;
        if (setMatch.key) conf += Math.round(setMatch.score * 25);
        if (mainStat) conf += 25;
        conf += Math.min(50, subs.length * 10 + verifiedSubs * 2.5);
        conf = Math.min(99, Math.round(conf));

        return {
            setKey: setMatch.key,
            setScore: setMatch.score,
            slot,
            mainStat,
            subs,
            verifiedSubs,
            confidence: conf,
            rawText
        };
    }

    async function scanImageElement(img, onStatus) {
        const t0 = performance.now();
        // Démarre le téléchargement/init Tesseract en parallèle du prétraitement image
        const workerPromise = getOcrWorker(onStatus);
        if (onStatus) onStatus(T('scanningCrop'), 12);
        const prep = preprocessDiscImage(img, false);
        const worker = await workerPromise;
        if (onStatus) onStatus(T('scanningRead'), 62);
        const { data } = await worker.recognize(prep.canvas);
        if (onStatus) onStatus(T('scanningMath'), 90);
        let parsed = parseDiscOcrText(data.text || '');

        // Repli automatique en seuil doux uniquement si la 1re passe a lu < 3 substats (réutilise le crop calculé)
        if (parsed.subs.length < 3) {
            const altPrep = preprocessDiscImage(img, true, prep);
            const altRes = await worker.recognize(altPrep.canvas);
            const altParsed = parseDiscOcrText((altRes.data && altRes.data.text) || '');
            if (altParsed.subs.length > parsed.subs.length || (altParsed.subs.length === parsed.subs.length && altParsed.confidence > parsed.confidence)) {
                parsed = altParsed;
            }
        }

        const dt = Math.round(performance.now() - t0);
        if (onStatus) onStatus(T('scanDone'), 100);
        return { ...parsed, previewUrl: prep.previewUrl, detectedLayout: prep.detectedLayout, durationMs: dt };
    }

    // ======================================================================
    // 6. ÉTAT GLOBAL DU MODULE, CACHE MÉMOÏSÉ & SYNCHRONISATION PROXYQG
    // ======================================================================
    function isTipDismissed() {
        try { return localStorage.getItem(TIP_DISMISS_KEY) === '1'; } catch (e) { return false; }
    }

    const state = {
        loaded: false,
        discsData: {},
        profiles: [],
        set2pcMap: {},
        disc: {
            setKey: 'Woodpecker_Electro',
            slot: 5,
            mainStat: 'atk_pct',
            subs: [
                { stat: 'pen', rolls: 0 },
                { stat: 'cr', rolls: 1 },
                { stat: 'atk_flat', rolls: 1 },
                { stat: 'cd', rolls: 2 }
            ]
        },
        matchMode: 'balanced',
        roleFilter: 'All',
        excludeRankA: false,
        favOnly: false,
        agentQuery: '',
        mobileTab: 'editor',
        historyOpen: false,
        helpOpen: false,
        tipDismissed: isTipDismissed(),
        expandedAgent: null,
        heroBuildOpen: false,
        showAllContenders: false,
        scanning: false,
        lastScan: null,
        history: [],
        lastHeroScore: null,
        lastHeroAgent: null
    };

    let stateRev = 1;
    let rankedCacheRev = 0;
    let rankedCacheData = null;
    let favSetCache = null;
    let sortedSetEntries = null;
    let sortedSetLang = null;
    let menuSetImgObs = null;
    let searchDebounceTimer = null;
    let scoreRafId = null;

    const menuState = {
        open: false,
        type: null,
        subIdx: -1,
        triggerEl: null,
        search: '',
        kbdIdx: -1
    };

    let modalEl = null;
    let toastEl = null;
    let toastTimer = null;
    let shellLang = null;
    let dragCounter = 0;

    function loadFavoritesSet() {
        try {
            const arr = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
            return new Set(Array.isArray(arr) ? arr : []);
        } catch (e) {
            return new Set();
        }
    }

    function getFavoritesSetCached() {
        if (!favSetCache) favSetCache = loadFavoritesSet();
        return favSetCache;
    }

    function loadHistory() {
        try {
            const arr = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
            return Array.isArray(arr) ? arr.slice(0, MAX_HISTORY) : [];
        } catch (e) {
            return [];
        }
    }

    function saveHistoryItem(disc, topAgent, topScore, sourceTag) {
        const entry = {
            id: Date.now(),
            setKey: disc.setKey,
            slot: disc.slot,
            mainStat: disc.mainStat,
            subs: disc.subs.map((s) => ({ stat: s.stat, rolls: s.rolls })),
            topAgent: topAgent || '',
            topScore: topScore || 0,
            source: sourceTag || 'manual'
        };
        const sig = JSON.stringify([entry.setKey, entry.slot, entry.mainStat, entry.subs]);
        state.history = [entry, ...state.history.filter((h) => JSON.stringify([h.setKey, h.slot, h.mainStat, h.subs]) !== sig)].slice(0, MAX_HISTORY);
        try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
        } catch (e) {}
    }

    function invalidateRankCache() {
        stateRev++;
    }

    function readWarmSessionJSON(key) {
        try {
            const raw = sessionStorage.getItem(key);
            return raw && raw.length > 2 ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    async function ensureDataLoaded() {
        if (state.loaded) return;
        const fetcher = typeof window.__zzzDbFetch === 'function'
            ? (url, key) => window.__zzzDbFetch(url, key)
            : (url) => fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });

        const agentsPromise = window.__initialData
            ? window.__initialData.then((pair) => (Array.isArray(pair) && Array.isArray(pair[0]) ? pair[0] : fetcher('./js/data/agents.json', 'zzz_agents_db'))).catch(() => fetcher('./js/data/agents.json', 'zzz_agents_db'))
            : fetcher('./js/data/agents.json', 'zzz_agents_db');

        // 1. Zéro requête si l'utilisateur a déjà les bases en sessionStorage (guide ouvert avant)
        let discs = readWarmSessionJSON('zzz_discs_db');
        let db = readWarmSessionJSON('zzz_agent_db');
        let agents;

        if (discs && db) {
            agents = await agentsPromise;
        } else {
            // 2. Voie éclair : consomme discs/disc-data.json (~7,5 Ko gz) lancé en parallèle au clic
            const slimPromise = window.__zzzDiscDataPromise
                || fetch('./discs/disc-data.json?v=1', { priority: 'high' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
            const [agentsRes, slim] = await Promise.all([agentsPromise, slimPromise]);
            agents = agentsRes;
            if (slim && slim.discs && slim.agents) {
                discs = slim.discs;
                db = slim.agents;
            } else {
                // 3. Repli transparent si disc-data.json est indisponible
                [discs, db] = await Promise.all([
                    fetcher('./js/data/discs.json', 'zzz_discs_db'),
                    fetcher('./js/data/agent_database.json', 'zzz_agent_db')
                ]);
            }
        }

        // Ne conserve pas les 516 Ko de db brut sur `state` (libérable immédiatement par le GC)
        state.discsData = discs && typeof discs === 'object' ? discs : {};
        state.profiles = compileAgentProfiles(Array.isArray(agents) ? agents : [], db && typeof db === 'object' ? db : {}, state.discsData);
        sortedSetEntries = null;
        sortedSetLang = null;
        state.history = loadHistory();
        state.loaded = true;
        invalidateRankCache();
    }

    function showToast(msg, tone) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.className = 'zd-toast visible' + (tone ? ' is-' + tone : '');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            if (toastEl) toastEl.classList.remove('visible');
        }, 2800);
    }

    // ======================================================================
    // 7. ICÔNES SVG (DRIVE DISC ZZZ + UI HUD)
    // ======================================================================
    const SVG = {
        back: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
        driveDisc: `
            <svg class="zd-drive-svg" width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <g transform="rotate(-10 20 20)">
                    <rect x="4.5" y="4.5" width="30" height="30" rx="5.2" fill="#090b12" stroke="#f4f4f6" stroke-width="2"/>
                    <circle cx="9" cy="9" r="1.4" fill="#d7f70c"/>
                    <path d="M27.8 7H32V11.2Z" fill="#d7f70c"/>
                    <circle cx="19" cy="19.5" r="10.2" fill="#05060a" stroke="#f4f4f6" stroke-width="1.8"/>
                    <path d="M12.2 17.1A7.3 7.3 0 0 1 22.8 13.1" stroke="#d7f70c" stroke-width="1.35" stroke-linecap="round"/>
                    <path d="M25.1 22.4A7.1 7.1 0 0 1 15.8 25.9" stroke="rgba(255,255,255,0.45)" stroke-width="1.1" stroke-linecap="round"/>
                    <circle cx="19" cy="19.5" r="3.6" fill="#0c0f18" stroke="#f4f4f6" stroke-width="1.4"/>
                    <circle cx="19" cy="19.5" r="1.3" fill="#d7f70c"/>
                    <rect x="30.2" y="16" width="4.4" height="7" rx="1.2" fill="#090b12" stroke="#f4f4f6" stroke-width="1.4"/>
                    <polygon points="33.1,18.2 31.1,19.5 33.1,20.8" fill="#d7f70c"/>
                    <rect x="22.8" y="24" width="12.2" height="11" rx="2.6" fill="#05060a" stroke="#d7f70c" stroke-width="1.7"/>
                    <path d="M31.6 27.2H27.1C26.4 27.2 26 27.6 26 28.2C26 28.8 26.4 29.1 27.1 29.2L30.2 29.5C31.4 29.6 32.1 30.2 32.1 31.3C32.1 32.4 31.3 33.1 29.9 33.1H25.7V31.5H29.8C30.4 31.5 30.7 31.2 30.7 30.8C30.7 30.3 30.4 30.1 29.7 30L26.7 29.7C25.5 29.6 24.8 28.9 24.8 27.9C24.8 26.7 25.6 25.9 27 25.9H31.6V27.2Z" fill="#d7f70c"/>
                </g>
            </svg>
        `,
        scan: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>',
        upload: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
        history: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
        bookmark: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
        reset: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
        help: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.5 2.5 0 0 1 5 .7c0 1.4-2.5 1.8-2.5 3.3"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>',
        heart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
        search: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        arrow: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
        chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
        check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
        crown: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v2H3v-2zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3z"/></svg>',
        lock: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
        grid: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
        spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.4 2.5h7.2l5.9 5.9v7.2l-5.9 5.9H8.4l-5.9-5.9V8.4l5.9-5.9Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><path d="M12 5.6 13.7 10.3 18.4 12 13.7 13.7 12 18.4 10.3 13.7 5.6 12 10.3 10.3 12 5.6Z" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="#07080e"/></svg>',
        disc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.2" stroke="currentColor" stroke-width="2"/><path d="M7.8 9.2A5.5 5.5 0 0 1 14.6 7.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M16.2 14.8A5.5 5.5 0 0 1 9.4 16.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="2.6" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="0.9" fill="currentColor"/></svg>',
        setLock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="15.2" r="1.4" fill="currentColor"/><path d="M12 16.4v1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        sliders: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 4v16M12 4v16M18.5 4v16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.35"/><path d="M5.5 14v6M12 8.5V20M18.5 11.5V20" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M5.5 10.6 8.3 13.4 5.5 16.2 2.7 13.4Z" fill="currentColor"/><path d="M12 5.1 14.8 7.9 12 10.7 9.2 7.9Z" fill="currentColor"/><path d="M18.5 8.6 21.3 11.4 18.5 14.2 15.7 11.4Z" fill="currentColor"/></svg>',
        layers: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
        vinylWm: '<svg class="zd-deck-vinyl-wm" viewBox="0 0 180 180" fill="none" aria-hidden="true"><circle cx="90" cy="90" r="82" stroke="currentColor" stroke-width="1.2" stroke-dasharray="14 6"/><circle cx="90" cy="90" r="68" stroke="currentColor" stroke-width="1"/><circle cx="90" cy="90" r="54" stroke="currentColor" stroke-width="0.9" stroke-dasharray="28 10"/><circle cx="90" cy="90" r="40" stroke="currentColor" stroke-width="0.9"/><circle cx="90" cy="90" r="24" stroke="currentColor" stroke-width="1.3"/><circle cx="90" cy="90" r="7" stroke="currentColor" stroke-width="1.4"/></svg>'
    };

    // ======================================================================
    // 8. INTERFACE V5 — COCKPIT RAFFINÉ • CAPTURE LARGE • BUILD VISUEL
    // ======================================================================
    function buildShell() {
        const lang = getLang();
        if (modalEl && shellLang === lang) return;
        shellLang = lang;
        const slotHints = SLOT_HINTS[lang] || SLOT_HINTS.fr;

        if (!modalEl) {
            modalEl = document.createElement('div');
            modalEl.id = 'zzz-disc-modal';
            modalEl.setAttribute('role', 'dialog');
            modalEl.setAttribute('aria-modal', 'true');
            modalEl.setAttribute('aria-label', 'ProxyQG Disk Scanner');
            modalEl.tabIndex = -1;
            document.body.appendChild(modalEl);
        }

        modalEl.innerHTML = `
            <div class="zd-bg-carbon" aria-hidden="true"></div>
            <input type="file" id="zdFileInput" name="disc_screenshot" accept="image/*" class="zd-sr-only" aria-label="${escapeHTML(T('scanBtnFull'))}">

            <!-- Full-screen Drag & Drop Overlay -->
            <div class="zd-drop-overlay" id="zdDropOverlay" aria-hidden="true">
                <div class="zd-drop-overlay-box">
                    <div class="zd-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                    <div class="zd-drop-overlay-ico">${SVG.scan}</div>
                    <div class="zd-drop-overlay-title">${escapeHTML(T('dropOverlayTitle'))}</div>
                    <div class="zd-drop-overlay-sub">${escapeHTML(T('dropOverlaySub'))}</div>
                </div>
            </div>

            <!-- TOPBAR COCKPIT UNIFIÉE PROXYQG V5 -->
            <header class="zd-topbar">
                <div class="zd-topbar-inner">
                    <div class="zd-tb-left">
                        <button type="button" class="zd-back-btn" id="zdCloseBtn" aria-label="${escapeHTML(T('back'))}">
                            ${SVG.back}<span>${escapeHTML(T('back'))}</span><kbd class="zd-esc-kbd">ESC</kbd>
                        </button>
                        <span class="zd-top-sep" aria-hidden="true"></span>
                        <div class="zd-brand">
                            <span class="zd-brand-badge" aria-hidden="true">
                                <span class="zd-brand-badge-in"><img src="assets/Icone/logo-topbar.webp" alt="" width="28" height="28" decoding="sync" class="zd-brand-logo-img"></span>
                            </span>
                            <div class="zd-brand-copy">
                                <div class="zd-brand-title"><span>${escapeHTML(T('titleA'))}</span><em>${escapeHTML(T('titleB'))}</em></div>
                                <div class="zd-brand-sub"><i class="zd-live-dot" aria-hidden="true"></i><span id="zdMetaStats">65 AGENTS · 32 SETS</span></div>
                            </div>
                        </div>
                    </div>

                    <!-- Switch 3 modes clairs avec icônes & capsule HUD coulissante GPU (PC) -->
                    <div class="zd-top-center">
                        <div class="zd-top-tabs" id="zdTopTabs" role="group" aria-label="Mode">
                            <span class="zd-top-ink no-trans" id="zdTopInk" aria-hidden="true"></span>
                            <button type="button" class="zd-top-seg active" data-mode="balanced" title="${escapeHTML(T('modeTipBalanced'))}">${SVG.spark}<span>${escapeHTML(T('modeBalanced'))}</span></button>
                            <button type="button" class="zd-top-seg" data-mode="strict" title="${escapeHTML(T('modeTipStrict'))}">${SVG.setLock}<span>${escapeHTML(T('modeStrict'))}</span></button>
                            <button type="button" class="zd-top-seg" data-mode="stats" title="${escapeHTML(T('modeTipStats'))}">${SVG.sliders}<span>${escapeHTML(T('modeStatsOnly'))}</span></button>
                        </div>
                    </div>

                    <!-- Dock unifié droite usiné (Historique | Reset | Guide Débutant) -->
                    <div class="zd-tb-right">
                        <div class="zd-top-dock">
                            <button type="button" class="zd-dock-btn" id="zdHistoryBtn" aria-expanded="false" title="${escapeHTML(T('historyTitle'))}">
                                ${SVG.history}<span class="zd-dock-lbl">${escapeHTML(T('historyTitle'))}</span><span class="zd-tb-badge" id="zdHistoryCount">0</span>
                            </button>
                            <span class="zd-dock-sep" aria-hidden="true"></span>
                            <button type="button" class="zd-dock-ico-btn zd-ico-reset" id="zdResetBtn" aria-label="${escapeHTML(T('reset'))}" title="${escapeHTML(T('reset'))}">${SVG.reset}</button>
                            <span class="zd-dock-sep" aria-hidden="true"></span>
                            <button type="button" class="zd-dock-ico-btn zd-ico-help" id="zdHelpBtn" aria-label="${escapeHTML(T('helpTitle'))}" title="${escapeHTML(T('helpTitle'))}">${SVG.help}</button>
                        </div>
                    </div>
                </div>

                <!-- Mobile 2-tab segmented switcher avec curseur coulissant GPU -->
                <div class="zd-mob-tabs-wrap">
                    <div class="zd-mob-tabs" role="tablist">
                        <span class="zd-mob-ink" aria-hidden="true"></span>
                        <button type="button" role="tab" class="zd-mob-tab active" data-mob-tab="editor" aria-selected="true">
                            ${SVG.disc}<span>${escapeHTML(T('tabEditor'))}</span>
                        </button>
                        <button type="button" role="tab" class="zd-mob-tab" data-mob-tab="results" aria-selected="false">
                            <span>${escapeHTML(T('tabResults'))}</span>
                            <span class="zd-mob-tab-count" id="zdMobCount">0</span>
                        </button>
                    </div>
                </div>
            </header>

            <!-- Tiroir Guide Débutant + Glossaire -->
            <div class="zd-drawer-shell" id="zdHelpDrawer">
                <div class="zd-drawer-in">
                    <div class="zd-drawer-inner">
                        <div class="zd-drawer-head">
                            <span class="zd-sec-title">${escapeHTML(T('helpTitle'))}</span>
                            <button type="button" class="zd-drawer-close" data-close-drawer="help" aria-label="Close">${SVG.close}</button>
                        </div>
                        <div class="zd-help-grid">
                            <div class="zd-help-item">
                                <div class="zd-help-item-head"><span class="zd-help-num">01</span><strong>${escapeHTML(T('helpTitle1'))}</strong></div>
                                <p>${escapeHTML(T('helpLine1'))}</p>
                            </div>
                            <div class="zd-help-item">
                                <div class="zd-help-item-head"><span class="zd-help-num">02</span><strong>${escapeHTML(T('helpTitle2'))}</strong></div>
                                <p>${escapeHTML(T('helpLine2'))}</p>
                            </div>
                            <div class="zd-help-item">
                                <div class="zd-help-item-head"><span class="zd-help-num">03</span><strong>${escapeHTML(T('helpTitle3'))}</strong></div>
                                <p>${escapeHTML(T('helpLine3'))}</p>
                            </div>
                            <div class="zd-help-item">
                                <div class="zd-help-item-head"><span class="zd-help-num">04</span><strong>${escapeHTML(T('helpTitle4'))}</strong></div>
                                <p>${escapeHTML(T('helpLine4'))}</p>
                            </div>
                        </div>
                        <div class="zd-help-glossary">
                            <span><b>4P / 2P :</b> ${escapeHTML(T('gloss4p'))}</span>
                            <span><b>Main :</b> ${escapeHTML(T('glossMain'))}</span>
                            <span><b>Rolls :</b> ${escapeHTML(T('glossRolls'))}</span>
                            
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tiroir Historique -->
            <div class="zd-drawer-shell" id="zdHistoryDrawer">
                <div class="zd-drawer-in">
                    <div class="zd-drawer-inner">
                        <div class="zd-drawer-head">
                            <span class="zd-sec-title">${escapeHTML(T('historyTitle'))}</span>
                            <div class="zd-drawer-head-right">
                                <button type="button" class="zd-hist-save-btn" id="zdSaveBtn">${escapeHTML(T('historySaveNow'))}</button>
                                <button type="button" class="zd-drawer-close" data-close-drawer="history" aria-label="Close">${SVG.close}</button>
                            </div>
                        </div>
                        <div class="zd-history-list" id="zdHistoryList"></div>
                    </div>
                </div>
            </div>

            <!-- MAIN WORKSPACE -->
            <div class="zd-workspace" id="zdWorkspace">
                <aside class="zd-workbench" id="zdWorkbench">
                    <section class="zd-disc-card" id="zdDiscCard">
                        <div class="zd-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                        ${SVG.vinylWm}
                        <div class="zd-deck-top">
                            <span class="zd-sec-title is-sm">${escapeHTML(T('deckTitle'))}</span>
                        </div>

                        <!-- Baie Scanner Tactique V9 (100 % captures en jeu ZZZ) -->
                        <div class="zd-scan-zone" id="zdScanZone" tabindex="0" role="button" aria-label="${escapeHTML(T('scanBtnFull'))}">
                            <div class="zd-scan-laser" aria-hidden="true"></div>
                            <div class="zd-scan-idle" id="zdScanIdle">
                                <div class="zd-scan-meta-row">
                                    <span class="zd-scan-meta-title">${SVG.scan}<span>${escapeHTML(T('scanTitleDesk'))}</span></span>
                                </div>
                                <span class="zd-scan-cta">
                                    <span class="zd-scan-cta-ico">${SVG.upload}</span>
                                    <span class="zd-scan-cta-txt">${escapeHTML(T('scanBtnFull'))}</span>
                                    <kbd class="zd-scan-cta-kbd">Ctrl+V</kbd>
                                </span>
                                <div class="zd-scan-sub" id="zdScanSub">
                                    <span class="zd-scan-sub-desk">${escapeHTML(T('scanSubDesk'))}</span>
                                    <span class="zd-scan-sub-mob">${escapeHTML(T('scanSubMob'))}</span>
                                </div>
                            </div>
                            <div class="zd-scan-progress" id="zdScanProgress" hidden>
                                <div class="zd-scan-prog-top">
                                    <span class="zd-scan-prog-lbl" id="zdScanProgLbl">...</span>
                                    <span class="zd-scan-prog-pct" id="zdScanProgPct">0%</span>
                                </div>
                                <div class="zd-scan-prog-track"><div class="zd-scan-prog-fill" id="zdScanProgFill"></div></div>
                            </div>
                        </div>

                        <!-- Caisson Ensemble unifié (Vinyle + Sélecteur Set + Badge 2P) -->
                        <div class="zd-set-bay">
                            <div class="zd-vinyl-deck" id="zdVinylWrap">
                                <div class="zd-vinyl-ring" aria-hidden="true"></div>
                                <img id="zdVinylImg" src="" alt="" width="56" height="56" decoding="async" class="zd-vinyl-img">
                                <span class="zd-vinyl-slot-badge" id="zdVinylSlotBadge"><span>5</span></span>
                            </div>
                            <div class="zd-set-ctrl">
                                <div class="zd-field-lbl zd-set-lbl">${escapeHTML(T('setLabel'))}</div>
                                <button type="button" class="zd-set-trigger" id="zdSetTrigger" aria-haspopup="listbox" aria-expanded="false" aria-label="${escapeHTML(T('setLabel'))}">
                                    <span class="zd-set-trigger-name" id="zdSetTriggerName">...</span>
                                    <span class="zd-set-trigger-chev">${SVG.chevron}</span>
                                </button>
                                <div class="zd-set-2pc-row">
                                    <span class="zd-set-2pc-tag">2P</span>
                                    <span class="zd-set-2pc" id="zdSet2pc"></span>
                                </div>
                            </div>
                        </div>

                        <!-- 6 Slots [1..6] : 1-3 fixes (PV/ATQ/DÉF), 4-6 variables (VAR) -->
                        <div class="zd-stat-block">
                            <div class="zd-field-head">
                                <span class="zd-field-title">${escapeHTML(T('slotLabel'))}</span>
                            </div>
                            <div class="zd-slot-grid" id="zdSlotGrid" role="radiogroup" aria-label="${escapeHTML(T('slotLabel'))}">
                                ${[1, 2, 3, 4, 5, 6].map((n) => `<button type="button" class="zd-slot-btn${n <= 3 ? ' is-fixed-slot' : ' is-var-slot'}" data-slot="${n}" aria-pressed="false"><span class="zd-slot-num">${n}</span><span class="zd-slot-hint">${escapeHTML(slotHints[n])}</span></button>`).join('')}
                            </div>
                        </div>

                        <!-- Stat Principale (custom HUD dropdown sur 4–6, fixe sur 1–3) -->
                        <div class="zd-stat-block">
                            <div class="zd-field-head">
                                <span class="zd-field-title">${escapeHTML(T('mainStatLabel'))}</span>
                                <span class="zd-ftag is-fix" id="zdMainFixedHint" hidden>${escapeHTML(T('mainFixedHint'))}</span>
                            </div>
                            <div class="zd-zzz-pill is-main" id="zdMainPill">
                                <button type="button" class="zd-csel-btn" id="zdMainTrigger" aria-haspopup="listbox" aria-expanded="false" aria-label="${escapeHTML(T('mainStatLabel'))}">
                                    <i class="zd-stat-dot" id="zdMainDot" aria-hidden="true"></i>
                                    <span class="zd-csel-lbl" id="zdMainLbl">ATQ %</span>
                                    <span class="zd-csel-chev" id="zdMainChev">${SVG.chevron}</span>
                                </button>
                                <span class="zd-fixed-badge" id="zdMainFixedBadge" hidden>${SVG.lock}<span>${escapeHTML(T('fixedBadge'))}</span></span>
                                <span class="zd-pill-val" id="zdMainVal">30 %</span>
                            </div>
                        </div>

                        <!-- 4 Substats (custom HUD dropdowns + steppers) -->
                        <div class="zd-stat-block">
                            <div class="zd-field-head zd-sub-head">
                                <span class="zd-field-title">${escapeHTML(T('subStatsLabel'))}</span>
                            </div>
                            <div class="zd-subs-list" id="zdSubsList"></div>
                            <button type="button" class="zd-add-sub-btn" id="zdAddSubBtn" hidden>${escapeHTML(T('addSubBtn'))}</button>
                        </div>

                        <!-- Jauge 5 améliorations (+N/5) -->
                        <div class="zd-rolls-bar" id="zdRollsBar"></div>
                    </section>

                    <!-- Astuce débutant compacte -->
                    <aside class="zd-beginner-tip" id="zdBeginnerTip"${state.tipDismissed ? ' hidden' : ''}>
                        <span class="zd-bt-ico" aria-hidden="true">${SVG.spark}</span>
                        <div class="zd-bt-copy">
                            <strong>${escapeHTML(T('tipTitle'))}</strong>
                            <span>${escapeHTML(T('tipBody'))}</span>
                        </div>
                        <button type="button" class="zd-bt-close" id="zdTipClose" aria-label="Fermer">${SVG.close}</button>
                    </aside>
                </aside>

                <!-- DROITE : HERO LICENCE PROXY + LISTE CLASSÉE HUD -->
                <main class="zd-results-col" id="zdResultsCol">
                    <!-- Bandeau rappel Disque actif (Mobile, 1 tap pour modifier) -->
                    <button type="button" class="zd-mob-disc-recap" id="zdMobDiscRecap"></button>

                    <!-- Switch Mode Mobile-only (en tête pour basculer Recommandé / Ce set / Sans le set en 1 tap) -->
                    <div class="zd-mob-mode-bar" role="group" aria-label="Mode">
                        <button type="button" class="zd-mob-mode-btn active" data-mode="balanced">${SVG.spark}<span>${escapeHTML(T('modeBalanced'))}</span></button>
                        <button type="button" class="zd-mob-mode-btn" data-mode="strict">${SVG.setLock}<span>${escapeHTML(T('modeStrict'))}</span></button>
                        <button type="button" class="zd-mob-mode-btn" data-mode="stats">${SVG.sliders}<span>${escapeHTML(T('modeStatsOnly'))}</span></button>
                    </div>

                    <!-- 1. HERO CARD MEILLEUR PORTEUR -->
                    <section class="zd-hero-wrap" id="zdHeroWrap"></section>

                    <!-- Micro-barre explicative du mode actif -->
                    <div class="zd-mode-hint-bar" id="zdModeHintBar">
                        <span class="zd-mode-hint-ico" id="zdModeHintIco" aria-hidden="true">${SVG.spark}</span>
                        <span id="zdModeHintTxt"></span>
                    </div>

                    <!-- 2. EN-TÊTE LISTE & FILTRES -->
                    <section class="zd-list-toolbar">
                        <div class="zd-list-title-wrap">
                            <span class="zd-sec-title">${escapeHTML(T('contendersTitle'))}</span>
                            <span class="zd-rank-count"><i class="zd-rc-dot" aria-hidden="true"></i><span id="zdContendersCount">0</span></span>
                        </div>
                        <div class="zd-filter-right">
                            <button type="button" class="zd-role-trigger" id="zdRoleTrigger" aria-haspopup="listbox" aria-expanded="false" aria-label="${escapeHTML(T('menuTitleRole'))}">
                                <span id="zdRoleIco">${SVG.grid}</span>
                                <span id="zdRoleLbl">${escapeHTML(lang === 'en' ? ROLES[0].en : ROLES[0].fr)}</span>
                                <span class="zd-csel-chev">${SVG.chevron}</span>
                            </button>
                            <button type="button" class="zd-rank-s-btn" id="zdRankSBtn" aria-pressed="false" aria-label="${escapeHTML(T('rankSOnlyTip'))}" title="${escapeHTML(T('rankSOnlyTip'))}">
                                <span class="zd-ag-rank-glyph is-s" aria-hidden="true"></span>
                                <span class="zd-rank-s-lbl">${escapeHTML(T('rankSOnlyLbl'))}</span>
                            </button>
                            <button type="button" class="zd-fav-btn" id="zdFavBtn" aria-pressed="false" aria-label="${escapeHTML(T('favOnly'))}" title="${escapeHTML(T('favOnly'))}">
                                ${SVG.heart}
                            </button>
                            <div class="zd-agent-search">
                                ${SVG.search}
                                <input type="text" id="zdAgentSearch" name="agent_name_search" placeholder="${escapeHTML(T('searchAgentPh'))}" autocomplete="off" aria-label="${escapeHTML(T('searchAgentPh'))}">
                            </div>
                        </div>
                    </section>

                    <!-- 3. LISTE CLASSÉE HUD (#2..#N) -->
                    <section class="zd-rank-section" id="zdRankSection"></section>
                </main>
            </div>

            <!-- Mobile Floating Top-Match Bar -->
            <button type="button" class="zd-mob-jump" id="zdMobJump" hidden></button>

            <!-- PORTAL UNIFIÉ POUR TOUS LES MENUS DÉROULANTS (PC POPOVER / MOBILE BOTTOM SHEET) -->
            <div class="zd-menu-backdrop" id="zdMenuBackdrop"></div>
            <div class="zd-menu-portal" id="zdMenuPortal" role="listbox" aria-hidden="true">
                <div class="zd-menu-handle" aria-hidden="true"></div>
                <div class="zd-menu-header">
                    <span class="zd-menu-title" id="zdMenuTitle"></span>
                    <button type="button" class="zd-drawer-close" id="zdMenuCloseBtn" aria-label="Close">${SVG.close}</button>
                </div>
                <div class="zd-menu-search-wrap" id="zdMenuSearchWrap" hidden>
                    ${SVG.search}
                    <input type="text" id="zdMenuSearchInput" class="zd-menu-search" autocomplete="off" placeholder="${escapeHTML(T('setPlaceholder'))}" aria-label="${escapeHTML(T('setPlaceholder'))}">
                </div>
                <div class="zd-menu-list" id="zdMenuList"></div>
            </div>

            <!-- Scan Preview Lightbox -->
            <div class="zd-preview-pop" id="zdPreviewPop" hidden>
                <div class="zd-preview-inner">
                    <div class="zd-preview-head">
                        <span id="zdPreviewTitle">${escapeHTML(T('scanPreviewBtn'))}</span>
                        <button type="button" class="zd-drawer-close" id="zdPreviewClose" aria-label="Close">${SVG.close}</button>
                    </div>
                    <img id="zdPreviewImg" src="" alt="" class="zd-preview-img">
                </div>
            </div>

            <!-- Toast -->
            <div class="zd-toast" id="zdToast" role="status" aria-live="polite"></div>
        `;

        toastEl = modalEl.querySelector('#zdToast');
        bindShellEvents();
        requestAnimationFrame(() => syncTopTabInk(true));
    }

    // ======================================================================
    // 8B. SYSTÈME UNIFIÉ DE MENUS DÉROULANTS HUD (PC POPOVER + MOBILE SHEET)
    // ======================================================================
    function isMobileSheetViewport() {
        return window.innerWidth <= 767;
    }

    function closeMenuPortal(restoreFocus) {
        if (!menuState.open || !modalEl) return;
        const prevTrigger = menuState.triggerEl;
        menuState.open = false;
        menuState.type = null;
        menuState.subIdx = -1;
        menuState.triggerEl = null;
        menuState.search = '';
        menuState.kbdIdx = -1;

        const portal = modalEl.querySelector('#zdMenuPortal');
        const backdrop = modalEl.querySelector('#zdMenuBackdrop');
        if (portal) {
            portal.classList.remove('is-open', 'is-flip-up', 'has-scroll-top', 'has-scroll-bot');
            portal.setAttribute('aria-hidden', 'true');
            portal.style.maxHeight = '';
        }
        if (backdrop) backdrop.classList.remove('is-open');

        modalEl.querySelectorAll('.is-open[aria-haspopup="listbox"]').forEach((el) => {
            el.classList.remove('is-open');
            el.setAttribute('aria-expanded', 'false');
        });
        modalEl.querySelectorAll('.zd-zzz-pill.is-menu-open').forEach((el) => el.classList.remove('is-menu-open'));

        if (restoreFocus && !isMobileSheetViewport() && prevTrigger && prevTrigger.isConnected) {
            prevTrigger.focus({ preventScroll: true });
        }
    }

    function syncMenuScrollHints(listEl) {
        if (!listEl) return;
        const portal = listEl.closest('#zdMenuPortal');
        if (!portal) return;
        const hasTop = listEl.scrollTop > 4;
        const hasBot = (listEl.scrollHeight - listEl.clientHeight - listEl.scrollTop) > 4;
        portal.classList.toggle('has-scroll-top', hasTop);
        portal.classList.toggle('has-scroll-bot', hasBot);
    }

    function scrollMenuOptionIntoView(listEl, optEl, center) {
        if (!listEl) return;
        const viewH = listEl.clientHeight;
        if (viewH <= 0) return;
        if (!optEl || listEl.scrollHeight <= viewH + 2) {
            listEl.scrollTop = 0;
            syncMenuScrollHints(listEl);
            return;
        }
        const itemTop = optEl.offsetTop;
        const itemH = optEl.offsetHeight;
        const itemBottom = itemTop + itemH;
        if (center) {
            if (itemBottom <= viewH - 6) {
                listEl.scrollTop = 0;
            } else {
                listEl.scrollTop = Math.max(0, Math.round(itemTop - (viewH - itemH) / 2));
            }
            syncMenuScrollHints(listEl);
            return;
        }
        const viewTop = listEl.scrollTop;
        const viewBottom = viewTop + viewH;
        if (itemTop < viewTop) {
            listEl.scrollTop = Math.max(0, itemTop - 8);
        } else if (itemBottom > viewBottom) {
            listEl.scrollTop = itemBottom - viewH + 8;
        }
        syncMenuScrollHints(listEl);
    }

    function positionMenuPortal(triggerEl, minW) {
        const portal = modalEl.querySelector('#zdMenuPortal');
        if (!portal || isMobileSheetViewport()) return;

        const anchor = triggerEl.closest('.zd-zzz-pill') || triggerEl;
        const rect = anchor.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const width = Math.min(380, Math.max(minW || 220, Math.round(rect.width)));
        let left = Math.round(rect.left);
        if (left + width > vw - 12) left = Math.max(12, vw - width - 12);

        const listEl = portal.querySelector('#zdMenuList');
        const headEl = portal.querySelector('.zd-menu-header');
        const searchEl = portal.querySelector('#zdMenuSearchWrap');
        const chromeH = (headEl ? headEl.offsetHeight : 34) + (searchEl && !searchEl.hidden ? searchEl.offsetHeight : 0) + 14;
        const naturalListH = listEl ? listEl.scrollHeight : 280;
        const desiredH = Math.min(380, Math.max(180, chromeH + naturalListH));

        const margin = 12;
        const gap = 6;
        const spaceBelow = Math.max(0, Math.floor(vh - rect.bottom - margin - gap));
        const spaceAbove = Math.max(0, Math.floor(rect.top - margin - gap));
        const flipUp = spaceBelow < desiredH && spaceAbove > spaceBelow;
        const availSpace = flipUp ? spaceAbove : spaceBelow;
        const maxH = Math.max(148, Math.min(380, availSpace));

        portal.style.width = width + 'px';
        portal.style.left = left + 'px';
        portal.style.maxHeight = maxH + 'px';
        portal.classList.toggle('is-flip-up', flipUp);

        if (flipUp) {
            portal.style.top = 'auto';
            portal.style.bottom = Math.round(vh - rect.top + gap) + 'px';
        } else {
            portal.style.bottom = 'auto';
            portal.style.top = Math.round(rect.bottom + gap) + 'px';
        }
    }

    function getSortedSetEntries() {
        const lang = getLang();
        if (sortedSetEntries && sortedSetLang === lang) return sortedSetEntries;
        const discs = state.discsData || {};
        sortedSetEntries = Object.keys(discs)
            .sort((a, b) => discName(a).localeCompare(discName(b)))
            .map((k) => {
                const d = discs[k];
                const nm = discName(k);
                const sub = disc2pcShort(k);
                return {
                    key: k,
                    name: nm,
                    sub,
                    img: (d && d.img) || (k + '.webp'),
                    hay: normStr(((d && d.name && d.name.fr) || '') + ' ' + ((d && d.name && d.name.en) || '') + ' ' + k.replace(/_/g, ' ') + ' ' + sub)
                };
            });
        sortedSetLang = lang;
        return sortedSetEntries;
    }

    function filterSetMenuOptionsInPlace(rawQuery) {
        const listEl = modalEl && modalEl.querySelector('#zdMenuList');
        if (!listEl) return;
        const q = normStr(rawQuery);
        let visibleCount = 0;
        const opts = listEl.querySelectorAll('.zd-menu-opt');
        for (let i = 0; i < opts.length; i++) {
            const btn = opts[i];
            const show = !q || (btn.dataset.hay || '').includes(q);
            btn.hidden = !show;
            if (show) {
                visibleCount++;
                if (q && visibleCount <= 12) {
                    const im = btn.querySelector('img[data-src]');
                    if (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); }
                }
            }
        }
        let emptyEl = listEl.querySelector('#zdMenuEmptyMsg');
        if (visibleCount === 0) {
            if (!emptyEl) {
                emptyEl = document.createElement('div');
                emptyEl.id = 'zdMenuEmptyMsg';
                emptyEl.className = 'zd-hist-empty';
                emptyEl.style.cssText = 'padding:14px;text-align:center;';
                emptyEl.textContent = T('menuEmpty');
                listEl.appendChild(emptyEl);
            }
            emptyEl.hidden = false;
        } else if (emptyEl) {
            emptyEl.hidden = true;
        }
    }

    function renderMenuPortalOptions() {
        const listEl = modalEl.querySelector('#zdMenuList');
        if (!listEl) return;
        const lang = getLang();
        let html = '';

        if (menuState.type === 'set') {
            const entries = getSortedSetEntries();
            const hasIO = typeof IntersectionObserver === 'function';
            html = entries.map((e, idx) => {
                const sel = e.key === state.disc.setKey;
                const imgUrl = `assets/Disque/${escapeHTML(e.img)}`;
                const eager = idx < 10 || sel || !hasIO;
                return `
                    <button type="button" role="option" aria-selected="${sel}" class="zd-menu-opt${sel ? ' is-selected' : ''}" data-menu-val="${escapeHTML(e.key)}" data-hay="${escapeHTML(e.hay)}">
                        <img class="zd-menu-ico-set" ${eager ? `src="${imgUrl}"` : `data-src="${imgUrl}"`} alt="" width="28" height="28" decoding="async" fetchpriority="low">
                        <span class="zd-menu-opt-body">
                            <span class="zd-menu-opt-lbl">${escapeHTML(e.name)}</span>
                            <span class="zd-menu-opt-sub">${escapeHTML(e.sub)}</span>
                        </span>
                        ${sel ? `<span class="zd-menu-opt-check">${SVG.check}</span>` : ''}
                    </button>
                `;
            }).join('');
            listEl.innerHTML = html;
            listEl.scrollTop = 0;
            if (hasIO) {
                if (menuSetImgObs) menuSetImgObs.disconnect();
                menuSetImgObs = new IntersectionObserver((obsEntries, obs) => {
                    for (let i = 0; i < obsEntries.length; i++) {
                        if (!obsEntries[i].isIntersecting) continue;
                        const im = obsEntries[i].target;
                        const ds = im.getAttribute('data-src');
                        if (ds) { im.src = ds; im.removeAttribute('data-src'); }
                        obs.unobserve(im);
                    }
                }, { root: listEl, rootMargin: '80px 0px' });
                listEl.querySelectorAll('img[data-src]').forEach((im) => menuSetImgObs.observe(im));
            }
            if (menuState.search) {
                filterSetMenuOptionsInPlace(menuState.search);
                requestAnimationFrame(() => syncMenuScrollHints(listEl));
            } else {
                const activeSet = listEl.querySelector('.zd-menu-opt.is-selected');
                requestAnimationFrame(() => scrollMenuOptionIntoView(listEl, activeSet, true));
            }
            return;
        } else if (menuState.type === 'main') {
            const legal = SLOT_MAIN_STATS[state.disc.slot] || ['atk_pct'];
            html = legal.map((id) => {
                const st = STATS[id];
                const sel = id === state.disc.mainStat;
                return `
                    <button type="button" role="option" aria-selected="${sel}" class="zd-menu-opt${sel ? ' is-selected' : ''}" data-menu-val="${escapeHTML(id)}">
                        <i class="zd-stat-dot" style="--st-col:${st.color};" aria-hidden="true"></i>
                        <span class="zd-menu-opt-lbl">${escapeHTML(statLabel(id, false))}</span>
                        <span class="zd-menu-opt-right">
                            <span class="zd-menu-opt-meta">${escapeHTML(formatStatValue(id, 0, true))}</span>
                            <span class="zd-menu-opt-check${sel ? ' is-on' : ''}">${sel ? SVG.check : ''}</span>
                        </span>
                    </button>
                `;
            }).join('');
        } else if (menuState.type === 'sub') {
            const idx = menuState.subIdx;
            const cur = state.disc.subs[idx] ? state.disc.subs[idx].stat : '';
            const forbidden = new Set([state.disc.mainStat]);
            state.disc.subs.forEach((s, i) => { if (i !== idx) forbidden.add(s.stat); });

            html = SUBSTAT_LIST.map((id) => {
                const st = STATS[id];
                const sel = id === cur;
                const dis = forbidden.has(id) && !sel;
                return `
                    <button type="button" role="option" aria-selected="${sel}" class="zd-menu-opt${sel ? ' is-selected' : ''}" data-menu-val="${escapeHTML(id)}"${dis ? ' disabled' : ''}>
                        <i class="zd-stat-dot" style="--st-col:${st.color};" aria-hidden="true"></i>
                        <span class="zd-menu-opt-lbl">${escapeHTML(statLabel(id, false))}</span>
                        <span class="zd-menu-opt-right">
                            ${dis ? `<span class="zd-menu-opt-meta is-used">${escapeHTML(T('menuUsed'))}</span>` : ''}
                            <span class="zd-menu-opt-check${sel ? ' is-on' : ''}">${sel ? SVG.check : ''}</span>
                        </span>
                    </button>
                `;
            }).join('');
        } else if (menuState.type === 'role') {
            html = ROLES.map((r) => {
                const sel = r.id === state.roleFilter;
                const ico = r.id === 'All'
                    ? SVG.grid
                    : `<img class="zd-menu-ico-role" src="assets/Rôles/${encodeURIComponent(r.id)}.webp" alt="" width="18" height="18" decoding="async">`;
                return `
                    <button type="button" role="option" aria-selected="${sel}" class="zd-menu-opt${sel ? ' is-selected' : ''}" data-menu-val="${escapeHTML(r.id)}">
                        ${ico}
                        <span class="zd-menu-opt-lbl">${escapeHTML(lang === 'en' ? r.en : r.fr)}</span>
                        ${sel ? `<span class="zd-menu-opt-check">${SVG.check}</span>` : ''}
                    </button>
                `;
            }).join('');
        }

        listEl.innerHTML = html;
        listEl.scrollTop = 0;
        menuState.kbdIdx = -1;
        const activeItem = listEl.querySelector('.zd-menu-opt.is-selected');
        requestAnimationFrame(() => scrollMenuOptionIntoView(listEl, activeItem, true));
    }

    function openMenuPortal(type, triggerEl, opts) {
        if (!modalEl || !triggerEl) return;
        const subIdx = opts && typeof opts.subIdx === 'number' ? opts.subIdx : -1;

        if (menuState.open && menuState.type === type && menuState.subIdx === subIdx) {
            closeMenuPortal(false);
            return;
        }
        closeMenuPortal(false);

        menuState.open = true;
        menuState.type = type;
        menuState.subIdx = subIdx;
        menuState.triggerEl = triggerEl;
        menuState.search = '';

        triggerEl.classList.add('is-open');
        triggerEl.setAttribute('aria-expanded', 'true');
        const parentPill = triggerEl.closest('.zd-zzz-pill');
        if (parentPill) parentPill.classList.add('is-menu-open');

        const titleMap = {
            set: T('menuTitleSet'),
            main: T('menuTitleMain'),
            sub: T('menuTitleSub'),
            role: T('menuTitleRole')
        };
        modalEl.querySelector('#zdMenuTitle').textContent = titleMap[type] || '';

        const searchWrap = modalEl.querySelector('#zdMenuSearchWrap');
        const searchInp = modalEl.querySelector('#zdMenuSearchInput');
        searchWrap.hidden = type !== 'set';
        searchInp.value = '';

        renderMenuPortalOptions();

        const portal = modalEl.querySelector('#zdMenuPortal');
        const backdrop = modalEl.querySelector('#zdMenuBackdrop');
        const minW = type === 'set' ? 300 : (type === 'role' ? 200 : 235);
        positionMenuPortal(triggerEl, minW);

        backdrop.classList.add('is-open');
        portal.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => {
            portal.classList.add('is-open');
            if (type === 'set' && !isMobileSheetViewport()) {
                setTimeout(() => searchInp.focus({ preventScroll: true }), 40);
            }
        });
    }

    function applyMenuSelection(val) {
        const type = menuState.type;
        const subIdx = menuState.subIdx;
        closeMenuPortal(true);

        if (type === 'set') {
            if (val && state.disc.setKey !== val) {
                state.disc.setKey = val;
                state.showAllContenders = false;
                invalidateRankCache();
                renderAll(true);
            }
        } else if (type === 'main') {
            if (val && state.disc.mainStat !== val) {
                state.disc.mainStat = val;
                dedupeSubsAgainstMain();
                state.showAllContenders = false;
                invalidateRankCache();
                renderAll(true);
            }
        } else if (type === 'sub' && subIdx >= 0 && state.disc.subs[subIdx]) {
            if (val && state.disc.subs[subIdx].stat !== val) {
                state.disc.subs[subIdx].stat = val;
                invalidateRankCache();
                renderAll(true);
            }
        } else if (type === 'role') {
            if (val && state.roleFilter !== val) {
                state.roleFilter = val;
                state.expandedAgent = null;
                invalidateRankCache();
                renderRoleTrigger();
                renderResults(true);
            }
        }
    }

    function renderRoleTrigger() {
        const btn = modalEl && modalEl.querySelector('#zdRoleTrigger');
        if (!btn) return;
        const lang = getLang();
        const roleObj = ROLES.find((r) => r.id === state.roleFilter) || ROLES[0];
        const icoEl = btn.querySelector('#zdRoleIco');
        const lblEl = btn.querySelector('#zdRoleLbl');
        btn.classList.toggle('is-filtered', state.roleFilter !== 'All');
        if (icoEl) {
            icoEl.innerHTML = roleObj.id === 'All'
                ? SVG.grid
                : `<img src="assets/Rôles/${encodeURIComponent(roleObj.id)}.webp" alt="" width="15" height="15" decoding="async">`;
        }
        if (lblEl) lblEl.textContent = lang === 'en' ? roleObj.en : roleObj.fr;
    }

    function renderModeHint() {
        const txt = modalEl && modalEl.querySelector('#zdModeHintTxt');
        const ico = modalEl && modalEl.querySelector('#zdModeHintIco');
        if (!txt) return;
        const map = {
            balanced: { lbl: T('modeBalanced'), desc: T('modeHintBalanced'), svg: SVG.spark },
            strict:   { lbl: T('modeStrict'),   desc: T('modeHintStrict'),   svg: SVG.setLock },
            stats:    { lbl: T('modeStatsOnly'),desc: T('modeHintStats'),    svg: SVG.sliders }
        };
        const cur = map[state.matchMode] || map.balanced;
        if (ico) ico.innerHTML = cur.svg;
        txt.innerHTML = `<strong>${escapeHTML(cur.lbl)} :</strong> ${escapeHTML(cur.desc)}`;
    }

    function syncTopTabInk(instant) {
        if (!modalEl) return;
        const bar = modalEl.querySelector('#zdTopTabs');
        const ink = modalEl.querySelector('#zdTopInk');
        if (!bar || !ink) return;
        const activeBtn = bar.querySelector(`.zd-top-seg[data-mode="${state.matchMode}"]`);
        if (!activeBtn) return;
        const w = activeBtn.offsetWidth;
        if (w <= 0) return;
        const left = activeBtn.offsetLeft;
        if (instant) ink.classList.add('no-trans');
        ink.style.width = w + 'px';
        ink.style.transform = `translate3d(${left}px, 0, 0)`;
        if (instant) {
            requestAnimationFrame(() => ink.classList.remove('no-trans'));
        }
    }

    function setMatchMode(mode) {
        if (state.matchMode === mode) return;
        state.matchMode = mode;
        modalEl.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
        syncTopTabInk(false);
        renderModeHint();
        state.showAllContenders = false;
        state.expandedAgent = null;
        invalidateRankCache();
        renderResults(true);
    }

    function triggerHeroPulse() {
        const shell = modalEl && modalEl.querySelector('.zd-hero-shell');
        if (!shell) return;
        shell.classList.remove('is-scanning');
        requestAnimationFrame(() => {
            if (!shell.isConnected) return;
            shell.classList.add('is-scanning');
            const num = shell.querySelector('.zd-hero-num');
            if (num) {
                num.classList.add('is-bump');
                setTimeout(() => num.classList.remove('is-bump'), 180);
            }
            setTimeout(() => shell.classList.remove('is-scanning'), 660);
        });
    }

    function animateHeroScore(numEl, fromScore, toScore) {
        if (!numEl) return;
        if (scoreRafId) cancelAnimationFrame(scoreRafId);
        let valEl = numEl.querySelector('.zd-hero-num-val');
        if (!valEl) {
            numEl.innerHTML = `<span class="zd-hero-num-val">${toScore}</span><em>%</em>`;
            valEl = numEl.querySelector('.zd-hero-num-val');
        }
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || fromScore == null || fromScore === toScore) {
            valEl.textContent = String(toScore);
            return;
        }
        let lastShown = fromScore;
        valEl.textContent = String(fromScore);
        const dur = 220;
        const t0 = performance.now();
        const step = (now) => {
            const p = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            const cur = Math.round(fromScore + (toScore - fromScore) * eased);
            if (cur !== lastShown) {
                lastShown = cur;
                valEl.textContent = String(cur);
            }
            if (p < 1) scoreRafId = requestAnimationFrame(step);
            else scoreRafId = null;
        };
        scoreRafId = requestAnimationFrame(step);
    }

    function saveCurrentDiscToHistory() {
        const ranked = getRankedCached();
        const top = ranked[0];
        saveHistoryItem(state.disc, top ? top.profile.name : '', top ? top.score : 0, state.lastScan ? 'ocr' : 'manual');
        modalEl.querySelector('#zdHistoryCount').textContent = String(state.history.length);
        if (state.historyOpen) renderHistory();
        showToast(T('historySaved'), 'ok');
    }

    function bindShellEvents() {
        modalEl.querySelector('#zdCloseBtn').addEventListener('click', () => closeDiscAnalyzerModal());
        modalEl.querySelector('#zdResetBtn').addEventListener('click', () => {
            closeMenuPortal(false);
            state.disc = {
                setKey: 'Woodpecker_Electro',
                slot: 4,
                mainStat: 'cr',
                subs: [
                    { stat: 'cd', rolls: 0 },
                    { stat: 'atk_pct', rolls: 0 },
                    { stat: 'ap', rolls: 0 },
                    { stat: 'pen', rolls: 0 }
                ]
            };
            state.lastScan = null;
            state.expandedAgent = null;
            state.heroBuildOpen = false;
            state.showAllContenders = false;
            invalidateRankCache();
            renderAll(true);
            triggerHeroPulse();
        });

        modalEl.querySelector('#zdSaveBtn').addEventListener('click', saveCurrentDiscToHistory);

        const tipClose = modalEl.querySelector('#zdTipClose');
        if (tipClose) {
            tipClose.addEventListener('click', () => {
                state.tipDismissed = true;
                try { localStorage.setItem(TIP_DISMISS_KEY, '1'); } catch (e) {}
                const tip = modalEl.querySelector('#zdBeginnerTip');
                if (tip) tip.hidden = true;
            });
        }

        const toggleDrawer = (which) => {
            closeMenuPortal(false);
            if (which === 'help') {
                state.helpOpen = !state.helpOpen;
                if (state.helpOpen) state.historyOpen = false;
            } else {
                state.historyOpen = !state.historyOpen;
                if (state.historyOpen) state.helpOpen = false;
            }
            modalEl.querySelector('#zdHelpDrawer').classList.toggle('is-open', state.helpOpen);
            modalEl.querySelector('#zdHistoryDrawer').classList.toggle('is-open', state.historyOpen);
            modalEl.querySelector('#zdHelpBtn').classList.toggle('is-open', state.helpOpen);
            modalEl.querySelector('#zdHistoryBtn').classList.toggle('is-open', state.historyOpen);
            modalEl.querySelector('#zdHistoryBtn').setAttribute('aria-expanded', String(state.historyOpen));
            if (state.historyOpen) renderHistory();
        };
        modalEl.querySelector('#zdHelpBtn').addEventListener('click', () => toggleDrawer('help'));
        modalEl.querySelector('#zdHistoryBtn').addEventListener('click', () => toggleDrawer('history'));
        modalEl.querySelectorAll('[data-close-drawer]').forEach((b) => {
            b.addEventListener('click', () => {
                state.helpOpen = false;
                state.historyOpen = false;
                modalEl.querySelector('#zdHelpDrawer').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryDrawer').classList.remove('is-open');
                modalEl.querySelector('#zdHelpBtn').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryBtn').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryBtn').setAttribute('aria-expanded', 'false');
            });
        });

        modalEl.querySelectorAll('[data-mode]').forEach((btn) => {
            btn.addEventListener('click', () => setMatchMode(btn.dataset.mode));
        });

        modalEl.querySelectorAll('.zd-mob-tab').forEach((btn) => {
            btn.addEventListener('click', () => switchMobileTab(btn.dataset.mobTab));
        });
        modalEl.querySelector('#zdMobJump').addEventListener('click', () => switchMobileTab('results'));
        modalEl.querySelector('#zdMobDiscRecap').addEventListener('click', () => switchMobileTab('editor'));


        const workspace = modalEl.querySelector('#zdWorkspace');
        let touchStartX = 0, touchStartY = 0, touchTracking = false;
        workspace.addEventListener('touchstart', (e) => {
            if (window.innerWidth > 1023 || menuState.open || e.touches.length !== 1) return;
            if (e.target.closest('input, button, .zd-history-list')) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            touchTracking = true;
        }, { passive: true });
        workspace.addEventListener('touchend', (e) => {
            if (!touchTracking || !e.changedTouches.length) return;
            touchTracking = false;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
            if (Math.abs(dx) > 64 && Math.abs(dx) > dy * 1.6) {
                if (dx < 0 && state.mobileTab === 'editor') switchMobileTab('results');
                else if (dx > 0 && state.mobileTab === 'results') switchMobileTab('editor');
            }
        }, { passive: true });

        modalEl.querySelector('#zdMenuBackdrop').addEventListener('click', () => closeMenuPortal(true));
        modalEl.querySelector('#zdMenuCloseBtn').addEventListener('click', () => closeMenuPortal(true));

        ['#zdWorkbench', '#zdResultsCol', '#zdWorkspace'].forEach((sel) => {
            const scEl = modalEl.querySelector(sel);
            if (scEl) {
                scEl.addEventListener('scroll', () => {
                    if (menuState.open && !isMobileSheetViewport()) closeMenuPortal(false);
                }, { passive: true });
            }
        });

        const menuPortal = modalEl.querySelector('#zdMenuPortal');
        const menuListEl = modalEl.querySelector('#zdMenuList');
        if (menuListEl) {
            menuListEl.addEventListener('scroll', () => syncMenuScrollHints(menuListEl), { passive: true });
        }
        let sheetStartX = 0, sheetStartY = 0, sheetDy = 0, sheetDragging = false;
        menuPortal.addEventListener('touchstart', (e) => {
            if (!isMobileSheetViewport() || !menuState.open || e.touches.length !== 1) return;
            const onHeader = Boolean(e.target.closest('.zd-menu-handle, .zd-menu-header'));
            if (!onHeader && menuListEl && menuListEl.scrollTop > 2) return;
            sheetStartX = e.touches[0].clientX;
            sheetStartY = e.touches[0].clientY;
            sheetDy = 0;
            sheetDragging = true;
        }, { passive: true });
        menuPortal.addEventListener('touchmove', (e) => {
            if (!sheetDragging || !e.touches.length) return;
            const dx = Math.abs(e.touches[0].clientX - sheetStartX);
            const dy = e.touches[0].clientY - sheetStartY;
            if (dy > 10 && dy > dx * 1.35) {
                sheetDy = dy;
                menuPortal.style.transition = 'none';
                menuPortal.style.transform = `translate3d(0, ${Math.min(260, dy)}px, 0)`;
            }
        }, { passive: true });
        menuPortal.addEventListener('touchend', () => {
            if (!sheetDragging) return;
            sheetDragging = false;
            menuPortal.style.transition = '';
            menuPortal.style.transform = '';
            if (sheetDy > 72) closeMenuPortal(false);
            sheetDy = 0;
        }, { passive: true });
        modalEl.querySelector('#zdMenuSearchInput').addEventListener('input', (e) => {
            menuState.search = e.target.value;
            if (menuState.type === 'set') {
                filterSetMenuOptionsInPlace(menuState.search);
            } else {
                renderMenuPortalOptions();
                if (menuState.triggerEl) positionMenuPortal(menuState.triggerEl, 300);
            }
        });
        modalEl.querySelector('#zdMenuList').addEventListener('click', (e) => {
            const opt = e.target.closest('.zd-menu-opt');
            if (!opt || opt.disabled) return;
            applyMenuSelection(opt.dataset.menuVal);
        });

        modalEl.querySelector('#zdSetTrigger').addEventListener('click', (e) => {
            openMenuPortal('set', e.currentTarget);
        });
        modalEl.querySelector('#zdMainTrigger').addEventListener('click', (e) => {
            if (e.currentTarget.disabled) return;
            openMenuPortal('main', e.currentTarget);
        });
        modalEl.querySelector('#zdRoleTrigger').addEventListener('click', (e) => {
            openMenuPortal('role', e.currentTarget);
        });

        const fileInput = modalEl.querySelector('#zdFileInput');
        const scanZone = modalEl.querySelector('#zdScanZone');
        scanZone.addEventListener('click', (e) => {
            if (e.target.closest('#zdPreviewTrigger')) {
                e.stopPropagation();
                openScanPreview();
                return;
            }
            if (!state.scanning) fileInput.click();
        });
        scanZone.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !state.scanning) {
                e.preventDefault();
                fileInput.click();
            }
        });
        fileInput.addEventListener('change', () => {
            if (fileInput.files && fileInput.files[0]) {
                handleImageFile(fileInput.files[0]);
                fileInput.value = '';
            }
        });

        modalEl.querySelector('#zdPreviewClose').addEventListener('click', () => {
            modalEl.querySelector('#zdPreviewPop').hidden = true;
        });
        modalEl.querySelector('#zdPreviewPop').addEventListener('click', (e) => {
            if (e.target.id === 'zdPreviewPop') e.target.hidden = true;
        });

        modalEl.querySelector('#zdSlotGrid').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-slot]');
            if (!btn) return;
            selectSlot(Number(btn.dataset.slot));
        });

        modalEl.querySelector('#zdAddSubBtn').addEventListener('click', () => {
            if (state.disc.subs.length >= 4) return;
            const used = new Set([state.disc.mainStat, ...state.disc.subs.map((s) => s.stat)]);
            const nextStat = SUBSTAT_LIST.find((id) => !used.has(id));
            if (nextStat) {
                state.disc.subs.push({ stat: nextStat, rolls: 0 });
                invalidateRankCache();
                renderAll(true);
            }
        });

        modalEl.querySelector('#zdSubsList').addEventListener('click', (e) => {
            const subTrigger = e.target.closest('[data-sub-trigger]');
            if (subTrigger) {
                openMenuPortal('sub', subTrigger, { subIdx: Number(subTrigger.dataset.subTrigger) });
                return;
            }
            const stepBtn = e.target.closest('[data-roll-delta]');
            if (stepBtn) {
                const idx = Number(stepBtn.dataset.subIdx);
                const delta = Number(stepBtn.dataset.rollDelta);
                const item = state.disc.subs[idx];
                if (!item) return;
                const cur = Math.max(0, Number(item.rolls) || 0);
                const totalOthers = state.disc.subs.reduce((acc, s, i) => (i === idx ? acc : acc + Math.max(0, Number(s.rolls) || 0)), 0);
                const maxForLine = Math.max(0, MAX_TOTAL_UPGRADES - totalOthers);
                const next = Math.max(0, Math.min(maxForLine, cur + delta));
                if (next !== cur) {
                    item.rolls = next;
                    invalidateRankCache();
                    renderAll(false);
                }
                return;
            }
            const remBtn = e.target.closest('[data-sub-remove]');
            if (remBtn) {
                const idx = Number(remBtn.dataset.subRemove);
                if (state.disc.subs.length > 1) {
                    state.disc.subs.splice(idx, 1);
                    invalidateRankCache();
                    renderAll(true);
                }
            }
        });

        modalEl.querySelector('#zdRankSBtn').addEventListener('click', (e) => {
            state.excludeRankA = !state.excludeRankA;
            const btn = e.currentTarget;
            btn.classList.toggle('active', state.excludeRankA);
            btn.setAttribute('aria-pressed', String(state.excludeRankA));
            state.expandedAgent = null;
            state.showAllContenders = false;
            invalidateRankCache();
            renderResults(true);
        });

        modalEl.querySelector('#zdFavBtn').addEventListener('click', (e) => {
            state.favOnly = !state.favOnly;
            const btn = e.currentTarget;
            btn.classList.toggle('active', state.favOnly);
            btn.setAttribute('aria-pressed', String(state.favOnly));
            state.expandedAgent = null;
            invalidateRankCache();
            renderResults(true);
        });

        modalEl.querySelector('#zdAgentSearch').addEventListener('input', (e) => {
            const val = e.target.value;
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                state.agentQuery = val;
                state.expandedAgent = null;
                invalidateRankCache();
                renderResults(false);
            }, 80);
        });

        const handleResultClick = (e) => {
            const discChip = e.target.closest('.zd-set-card-chip[data-disc]');
            if (discChip) {
                e.preventDefault();
                e.stopPropagation();
                const discKey = discChip.getAttribute('data-disc');
                if (discKey && typeof window.showDiscTooltip === 'function') {
                    window.showDiscTooltip(discKey);
                }
                return;
            }
            const switchStatsBtn = e.target.closest('[data-switch-stats-only]');
            if (switchStatsBtn) {
                setMatchMode('stats');
                return;
            }
            const guideBtn = e.target.closest('[data-open-guide]');
            if (guideBtn) {
                e.stopPropagation();
                const agName = guideBtn.dataset.openGuide;
                if (typeof window.openAgentDetail === 'function') {
                    if (window.history.state && window.history.state.discModal) {
                        window.history.replaceState({}, '', window.location.pathname + window.location.search);
                    }
                    closeDiscAnalyzerModal({ skipHistoryBack: true });
                    setTimeout(() => window.openAgentDetail(agName), 60);
                } else {
                    const toggleBtn = guideBtn.closest('.zd-hero-card')
                        ? modalEl.querySelector('[data-toggle-hero-build]')
                        : modalEl.querySelector(`[data-toggle-row="${CSS.escape(agName)}"]`);
                    if (toggleBtn) toggleBtn.click();
                }
                return;
            }
            const heroToggle = e.target.closest('[data-toggle-hero-build]');
            if (heroToggle) {
                state.heroBuildOpen = !state.heroBuildOpen;
                const card = modalEl.querySelector('.zd-hero-card');
                const drawer = modalEl.querySelector('#zdHeroDrawerShell');
                if (card && drawer) {
                    if (state.heroBuildOpen) {
                        const mount = drawer.querySelector('#zdHeroDrawerMount');
                        if (mount && !mount.dataset.hydrated) {
                            const ranked = getRankedCached();
                            if (ranked[0]) {
                                mount.innerHTML = buildDetailHudCardsHTML(ranked[0].profile, getLang());
                                mount.dataset.hydrated = '1';
                            }
                        }
                    }
                    card.classList.toggle('is-build-open', state.heroBuildOpen);
                    drawer.classList.toggle('is-open', state.heroBuildOpen);
                    heroToggle.setAttribute('aria-expanded', String(state.heroBuildOpen));
                    const lbl = heroToggle.querySelector('.zd-hb-lbl');
                    if (lbl) lbl.textContent = state.heroBuildOpen ? T('hideDetail') : T('buildDetail');
                }
                return;
            }
            const moreBtn = e.target.closest('#zdShowMoreBtn');
            if (moreBtn) {
                state.showAllContenders = !state.showAllContenders;
                renderResults(false);
                return;
            }
            const rowTrigger = e.target.closest('[data-toggle-row]');
            if (rowTrigger) {
                const agName = rowTrigger.dataset.toggleRow;
                const itemEl = rowTrigger.closest('.zd-row-item');
                const wasOpen = state.expandedAgent === agName;

                modalEl.querySelectorAll('.zd-row-item.is-open').forEach((openEl) => {
                    openEl.classList.remove('is-open');
                    const b = openEl.querySelector('.zd-row-btn');
                    if (b) b.setAttribute('aria-expanded', 'false');
                    const sh = openEl.querySelector('.zd-row-drawer-shell');
                    if (sh) sh.classList.remove('is-open');
                });

                if (wasOpen) {
                    state.expandedAgent = null;
                } else {
                    state.expandedAgent = agName;
                    if (itemEl) {
                        const shell = itemEl.querySelector('.zd-row-drawer-shell');
                        const slot = itemEl.querySelector('.zd-row-drawer-mount');
                        if (slot && !slot.dataset.hydrated) {
                            const ranked = getRankedCached();
                            const match = ranked.find((x) => x.profile.name === agName);
                            if (match) {
                                slot.innerHTML = buildExpandedRowContentHTML(match, getLang());
                                slot.dataset.hydrated = '1';
                            }
                        }
                        itemEl.classList.add('is-open');
                        rowTrigger.setAttribute('aria-expanded', 'true');
                        if (shell) shell.classList.add('is-open');
                    }
                }
            }
        };
        modalEl.querySelector('#zdHeroWrap').addEventListener('click', handleResultClick);
        modalEl.querySelector('#zdRankSection').addEventListener('click', handleResultClick);

        modalEl.addEventListener('dragenter', (e) => {
            if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
            e.preventDefault();
            dragCounter++;
            modalEl.querySelector('#zdDropOverlay').classList.add('active');
        });
        modalEl.addEventListener('dragover', (e) => {
            if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
        });
        modalEl.addEventListener('dragleave', () => {
            dragCounter = Math.max(0, dragCounter - 1);
            if (dragCounter === 0) modalEl.querySelector('#zdDropOverlay').classList.remove('active');
        });
        modalEl.addEventListener('drop', (e) => {
            e.preventDefault();
            dragCounter = 0;
            modalEl.querySelector('#zdDropOverlay').classList.remove('active');
            const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
            if (f && f.type.startsWith('image/')) handleImageFile(f);
        });
    }

    function selectSlot(newSlot) {
        if (newSlot < 1 || newSlot > 6 || newSlot === state.disc.slot) return;
        closeMenuPortal(false);
        state.disc.slot = newSlot;
        const legal = SLOT_MAIN_STATS[newSlot];
        if (!legal.includes(state.disc.mainStat)) {
            state.disc.mainStat = legal[0];
        }
        dedupeSubsAgainstMain();
        state.showAllContenders = false;
        invalidateRankCache();
        renderAll(true);
    }

    const MAX_TOTAL_UPGRADES = 5;

    function clampTotalUpgrades(subs) {
        if (!Array.isArray(subs)) return;
        let remaining = MAX_TOTAL_UPGRADES;
        for (let i = 0; i < subs.length; i++) {
            const raw = Math.max(0, Math.min(MAX_TOTAL_UPGRADES, Number(subs[i].rolls) || 0));
            const clamped = Math.min(raw, remaining);
            subs[i].rolls = clamped;
            remaining -= clamped;
        }
    }

    function dedupeSubsAgainstMain() {
        const main = state.disc.mainStat;
        const used = new Set([main]);
        state.disc.subs.forEach((s) => {
            if (used.has(s.stat)) {
                const repl = SUBSTAT_LIST.find((id) => !used.has(id));
                if (repl) s.stat = repl;
            }
            used.add(s.stat);
        });
        clampTotalUpgrades(state.disc.subs);
    }

    function switchMobileTab(tab) {
        if (state.mobileTab === tab) return;
        closeMenuPortal(false);
        state.mobileTab = tab;
        modalEl.classList.toggle('is-mob-results', tab === 'results');
        modalEl.querySelectorAll('.zd-mob-tab').forEach((b) => {
            const act = b.dataset.mobTab === tab;
            b.classList.toggle('active', act);
            b.setAttribute('aria-selected', String(act));
        });
        const ws = modalEl.querySelector('#zdWorkspace');
        if (ws) ws.scrollTop = 0;
    }

    function openScanPreview() {
        if (!state.lastScan || !state.lastScan.previewUrl) return;
        const pop = modalEl.querySelector('#zdPreviewPop');
        modalEl.querySelector('#zdPreviewImg').src = state.lastScan.previewUrl;
        modalEl.querySelector('#zdPreviewTitle').textContent = `${T('scanPreviewBtn')} • ${state.lastScan.confidence}% (${state.lastScan.durationMs} ms)`;
        pop.hidden = false;
    }

    function applyScannedResult(result, saveToHist) {
        if (result.setKey) state.disc.setKey = result.setKey;
        state.disc.slot = result.slot;
        state.disc.mainStat = result.mainStat;
        if (result.subs.length > 0) {
            state.disc.subs = result.subs.map((s) => ({ ...s }));
        }
        dedupeSubsAgainstMain();

        state.lastScan = {
            confidence: result.confidence,
            durationMs: result.durationMs,
            previewUrl: result.previewUrl,
            verifiedSubs: result.verifiedSubs,
            subCount: result.subs.length,
            detectedLayout: result.detectedLayout
        };
        state.expandedAgent = null;
        state.heroBuildOpen = false;
        state.showAllContenders = false;
        invalidateRankCache();

        renderAll(true);
        triggerHeroPulse();

        if (saveToHist) {
            const ranked = getRankedCached();
            const top = ranked[0];
            saveHistoryItem(state.disc, top ? top.profile.name : '', top ? top.score : 0, 'ocr');
            modalEl.querySelector('#zdHistoryCount').textContent = String(state.history.length);
            renderHistory();
        }
    }

    async function handleImageFile(fileOrBlob) {
        if (state.scanning) return;
        closeMenuPortal(false);
        state.scanning = true;
        const scanZone = modalEl.querySelector('#zdScanZone');
        const idleEl = modalEl.querySelector('#zdScanIdle');
        const progEl = modalEl.querySelector('#zdScanProgress');
        const lblEl = modalEl.querySelector('#zdScanProgLbl');
        const pctEl = modalEl.querySelector('#zdScanProgPct');
        const fillEl = modalEl.querySelector('#zdScanProgFill');

        scanZone.classList.add('is-scanning');
        idleEl.hidden = true;
        progEl.hidden = false;

        const updateProgress = (label, pct) => {
            lblEl.textContent = label;
            pctEl.textContent = pct + '%';
            fillEl.style.transform = `scaleX(${Math.max(0.04, Math.min(1, pct / 100))})`;
        };

        try {
            const url = URL.createObjectURL(fileOrBlob);
            const img = new Image();
            await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
            const result = await scanImageElement(img, updateProgress);
            URL.revokeObjectURL(url);
            applyScannedResult(result, true);
            showToast(result.subs.length >= 3 ? `${T('scanDone')} (${result.confidence}% • ${result.durationMs} ms)` : T('scanPartial'), result.subs.length >= 3 ? 'ok' : 'warn');
        } catch (err) {
            console.error('[DiskScanner OCR]', err);
            showToast(T('scanError'), 'err');
        } finally {
            state.scanning = false;
            scanZone.classList.remove('is-scanning');
            progEl.hidden = true;
            idleEl.hidden = false;
            renderScanStatus();
        }
    }

    function renderScanStatus() {
        const subEl = modalEl.querySelector('#zdScanSub');
        const zone = modalEl.querySelector('#zdScanZone');
        if (!state.lastScan) {
            zone.classList.remove('has-scan');
            subEl.innerHTML = `<span class="zd-scan-sub-desk">${escapeHTML(T('scanSubDesk'))}</span><span class="zd-scan-sub-mob">${escapeHTML(T('scanSubMob'))}</span>`;
            return;
        }
        const s = state.lastScan;
        const okCls = s.confidence >= 80 ? 'is-ok' : 'is-warn';
        zone.classList.add('has-scan');
        subEl.innerHTML = `<span class="zd-scan-inline-ok ${okCls}">● ${s.confidence}% · ${s.subCount}/4 · ${s.durationMs} ms</span> <button type="button" class="zd-scan-inline-link" id="zdPreviewTrigger">${escapeHTML(T('scanPreviewBtn'))}</button>`;
    }

    function renderEditor() {
        const d = state.disc;
        const setObj = state.discsData[d.setKey];
        const imgFile = (setObj && setObj.img) || (d.setKey + '.webp');

        const vinylImg = modalEl.querySelector('#zdVinylImg');
        const targetSrc = `assets/Disque/${imgFile}`;
        if (vinylImg.getAttribute('src') !== targetSrc) {
            vinylImg.src = targetSrc;
            if (typeof vinylImg.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                vinylImg.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
            }
        }
        modalEl.querySelector('#zdVinylSlotBadge').innerHTML = `<span>${d.slot}</span>`;
        modalEl.querySelector('#zdSetTriggerName').textContent = discName(d.setKey);
        modalEl.querySelector('#zdSet2pc').textContent = disc2pcShort(d.setKey);

        modalEl.querySelectorAll('.zd-slot-btn').forEach((b) => {
            const isAct = Number(b.dataset.slot) === d.slot;
            b.classList.toggle('active', isAct);
            b.setAttribute('aria-pressed', String(isAct));
        });

        const legalMains = SLOT_MAIN_STATS[d.slot] || ['atk_pct'];
        const isFixedMain = d.slot <= 3 || legalMains.length <= 1;
        if (!legalMains.includes(d.mainStat)) {
            d.mainStat = legalMains[0];
        }
        const mainMeta = STATS[d.mainStat] || STATS.atk_pct;
        const mainPill = modalEl.querySelector('#zdMainPill');
        const mainBtn = modalEl.querySelector('#zdMainTrigger');
        const mainDot = modalEl.querySelector('#zdMainDot');
        const mainLbl = modalEl.querySelector('#zdMainLbl');
        const mainChev = modalEl.querySelector('#zdMainChev');
        const fixedBadge = modalEl.querySelector('#zdMainFixedBadge');
        const fixedHint = modalEl.querySelector('#zdMainFixedHint');

        mainPill.classList.toggle('is-fixed', isFixedMain);
        mainBtn.disabled = isFixedMain;
        mainBtn.setAttribute('aria-disabled', String(isFixedMain));
        mainDot.style.setProperty('--st-col', mainMeta.color);
        mainLbl.textContent = statLabel(d.mainStat, false);
        mainChev.hidden = isFixedMain;
        if (fixedBadge) fixedBadge.hidden = !isFixedMain;
        if (fixedHint) fixedHint.hidden = !isFixedMain;
        modalEl.querySelector('#zdMainVal').textContent = formatStatValue(d.mainStat, 0, true);

        clampTotalUpgrades(d.subs);
        const m = computeDiscMetrics(d);
        const upg = Math.min(MAX_TOTAL_UPGRADES, m.totalUpgrades);
        const canAddUpgrade = upg < MAX_TOTAL_UPGRADES;

        const subsList = modalEl.querySelector('#zdSubsList');
        subsList.innerHTML = d.subs.map((item, idx) => {
            const st = STATS[item.stat] || STATS.cr;
            const hasRolls = item.rolls > 0;
            const pips = [1, 2, 3, 4, 5].map((n) => `<i${n <= item.rolls ? ' class="is-on"' : ''}></i>`).join('');

            return `
                <div class="zd-zzz-pill is-sub${hasRolls ? ' has-rolls' : ''}">
                    <button type="button" class="zd-csel-btn" data-sub-trigger="${idx}" aria-haspopup="listbox" aria-expanded="false" aria-label="Substat ${idx + 1}">
                        <i class="zd-stat-dot" style="--st-col:${st.color};" aria-hidden="true"></i>
                        <span class="zd-csel-lbl">${escapeHTML(statLabel(item.stat, false))}</span>
                        <span class="zd-csel-chev">${SVG.chevron}</span>
                    </button>
                    <div class="zd-sub-ctrl-row">
                        <span class="zd-sub-mob-lbl">
                            <span>${escapeHTML(T('subUpgradesMob'))}</span>
                            <span class="zd-sub-pips" aria-hidden="true">${pips}</span>
                        </span>
                        <div class="zd-stepper">
                            <button type="button" class="zd-step-btn" data-sub-idx="${idx}" data-roll-delta="-1" ${item.rolls <= 0 ? 'disabled' : ''} aria-label="-1">−</button>
                            <span class="zd-roll-tag${hasRolls ? ' is-amber' : ''}">${hasRolls ? '+' + item.rolls : '+0'}</span>
                            <button type="button" class="zd-step-btn" data-sub-idx="${idx}" data-roll-delta="1" ${(!canAddUpgrade || item.rolls >= MAX_TOTAL_UPGRADES) ? 'disabled' : ''} aria-label="+1">+</button>
                        </div>
                    </div>
                    <span class="zd-pill-val">${escapeHTML(formatStatValue(item.stat, item.rolls, false))}</span>
                    ${d.subs.length > 1 ? `<button type="button" class="zd-sub-rm" data-sub-remove="${idx}" aria-label="Remove">×</button>` : ''}
                </div>
            `;
        }).join('');

        modalEl.querySelector('#zdAddSubBtn').hidden = d.subs.length >= 4;

        const barState = upg >= MAX_TOTAL_UPGRADES ? 'is-max' : (upg > 0 ? 'is-mid' : 'is-zero');
        const segs = [1, 2, 3, 4, 5].map((n) => {
            const cls = n <= upg ? (upg >= MAX_TOTAL_UPGRADES ? ' is-max' : ' is-on') : '';
            return `<span class="zd-seg-cell${cls}"></span>`;
        }).join('');
        const statusPillHTML = upg >= MAX_TOTAL_UPGRADES
            ? `<span class="zd-rolls-pill is-max">✓ ${escapeHTML(T('rollsMaxed'))}</span>`
            : `<span class="zd-rolls-pill is-rem">${escapeHTML(T('rollsRem', { n: MAX_TOTAL_UPGRADES - upg }))}</span>`;

        const rollsBarEl = modalEl.querySelector('#zdRollsBar');
        rollsBarEl.className = `zd-rolls-bar ${barState}`;
        rollsBarEl.innerHTML = `
            <div class="zd-rolls-top">
                <span class="zd-rolls-left">
                    <span class="zd-rolls-title">${escapeHTML(T('rollsLabel'))}</span>
                    <span class="zd-rolls-count">+${upg} / 5</span>
                </span>
                ${statusPillHTML}
            </div>
            <div class="zd-rolls-segs">${segs}</div>
        `;

        modalEl.querySelector('#zdMetaStats').textContent = `${state.profiles.length} AGENTS · ${Object.keys(state.discsData).length} SETS`;
        modalEl.querySelector('#zdHistoryCount').textContent = String(state.history.length);
        const recapEl = modalEl.querySelector('#zdMobDiscRecap');
        if (recapEl) {
            recapEl.innerHTML = `
                <img src="${targetSrc}" alt="" width="24" height="24" decoding="async">
                <span class="zd-mdr-slot">${d.slot}</span>
                <span class="zd-mdr-txt"><strong>${escapeHTML(discName(d.setKey))}</strong> · ${escapeHTML(statLabel(d.mainStat, true))}</span>
                <span class="zd-mdr-edit">${escapeHTML(T('mobEditDisc'))}</span>
            `;
        }
        renderRoleTrigger();
        renderModeHint();
        renderScanStatus();
    }

    function getRankedCached() {
        if (rankedCacheRev === stateRev && rankedCacheData) return rankedCacheData;

        const favs = state.favOnly ? getFavoritesSetCached() : null;
        const q = state.agentQuery ? normStr(state.agentQuery) : '';
        const results = [];

        for (let i = 0; i < state.profiles.length; i++) {
            const p = state.profiles[i];
            if (state.roleFilter !== 'All' && p.role !== state.roleFilter) continue;
            if (state.excludeRankA && p.rank === 'A') continue;
            if (favs && !favs.has(p.name)) continue;
            if (q && !p.searchKey.includes(q)) continue;

            const scored = scoreAgentForDisc(p, state.disc, state.matchMode);
            if (!scored) continue;
            if (!q && !state.favOnly && state.matchMode !== 'strict') {
                if (!scored.mainCompatible && scored.score < 35) continue;
                if (scored.score < 42) continue;
            }
            results.push(scored);
        }

        results.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            // Ex æquo : toujours placer les agents Rang S avant les Rang A
            const ra = a.profile.rank === 'A' ? 1 : 0;
            const rb = b.profile.rank === 'A' ? 1 : 0;
            if (ra !== rb) return ra - rb;
            if (b.setScore !== a.setScore) return b.setScore - a.setScore;
            if (b.usefulRolls !== a.usefulRolls) return b.usefulRolls - a.usefulRolls;
            return a.profile.name.localeCompare(b.profile.name);
        });

        // Priorité au meilleur Rang S pour l'Agent affiché en grand (Hero Card), sauf recherche par nom
        if (!q && results.length > 1 && results[0].profile.rank === 'A') {
            const bestSIdx = results.findIndex((r) => r.profile.rank !== 'A');
            if (bestSIdx > 0) {
                const [heroS] = results.splice(bestSIdx, 1);
                results.unshift(heroS);
            }
        }

        rankedCacheRev = stateRev;
        rankedCacheData = results;
        return results;
    }

    function setBadgeMeta(kind) {
        switch (kind) {
            case 'bis4':  return { txt: T('badgeBis4'),  cls: 'is-gold', crown: true,  tip: T('badgeBis4Tip') };
            case 'bis2':  return { txt: T('badgeBis2'),  cls: 'is-gold', crown: true,  tip: T('badgeBis2Tip') };
            case 'alt4':  return { txt: T('badgeAlt4'),  cls: 'is-cyan', crown: false, tip: '' };
            case 'alt2':  return { txt: T('badgeAlt2'),  cls: 'is-cyan', crown: false, tip: '' };
            case 'opt':   return { txt: T('badgeOpt'),   cls: 'is-soft', crown: false, tip: '' };
            case 'flex2': return { txt: T('badgeFlex2'), cls: 'is-soft', crown: false, tip: '' };
            default:      return { txt: T('badgeOffSet'),cls: 'is-dim',  crown: false, tip: '' };
        }
    }

    function mainBadgeMeta(kind) {
        switch (kind) {
            case 'bis':  return { txt: T('mainBis'),  cls: 'is-ok' };
            case 'alt':  return { txt: T('mainAlt'),  cls: 'is-cyan' };
            case 'ok':   return { txt: T('mainOk'),   cls: 'is-soft' };
            case 'univ': return null;
            default:     return { txt: T('mainBad'),  cls: 'is-bad' };
        }
    }

    function gradeMeta(score) {
        if (score >= 88) return { grade: 'S+', cls: 'is-splus',  act: T('actionKeep'),    actCls: 'is-keep' };
        if (score >= 80) return { grade: 'S',  cls: 'is-s',      act: T('actionGreat'),   actCls: 'is-good' };
        if (score >= 72) return { grade: 'S-', cls: 'is-sminus', act: T('actionGreat'),   actCls: 'is-good' };
        if (score >= 60) return { grade: 'A',  cls: 'is-a',      act: T('actionGood'),    actCls: 'is-ok' };
        if (score >= 46) return { grade: 'B',  cls: 'is-b',      act: T('actionMid'),     actCls: 'is-mid' };
        return                  { grade: 'C',  cls: 'is-c',      act: T('actionRecycle'), actCls: 'is-recycle' };
    }

    // Médaillons de notes vectoriels exacts (copie conforme ZFAE : S+ chrome holographique irisé, S orange feu, S- bronze, A violet, B bleu, C olive)
    let zfaeDialUid = 0;
    function buildZfaeGradeDialHTML(grade, cls) {
        const gid = 'zfg_' + (++zfaeDialUid);
        const palettes = {
            'S+': ['#f2fbff', '#9be2ff', '#c9c5ff'],
            'S':  ['#ffbe4d', '#fe8930', '#f55005'],
            'S-': ['#f5d79f', '#d9a964', '#b57625'],
            'A':  ['#f79cff', '#d63af9', '#7d18d6'],
            'B':  ['#b8e6ff', '#45a8ff', '#1c6ee8'],
            'C':  ['#c4de96', '#89a364', '#4d6647']
        };
        const pal = palettes[grade] || palettes.C;
        const base = grade.charAt(0);
        const mod = grade.length > 1 ? grade.charAt(1) : '';
        const tx = mod ? -1.8 : 0;

        const S_PATH = 'M 27.6 17.6 H 49.4 L 47.6 25.4 H 31.8 C 30.2 25.4 29.8 28.8 31.5 28.8 H 40.8 C 46.8 28.8 49.2 33.4 48.0 39.2 C 46.9 44.6 42.8 47.4 36.4 47.4 H 17.6 L 19.4 39.6 H 35.8 C 37.5 39.6 38.0 36.0 36.2 36.0 H 26.8 C 20.8 36.0 18.6 31.4 19.8 25.6 C 20.9 20.4 23.6 17.6 27.6 17.6 Z';
        const A_PATH = 'M 28.2 17.6 H 40.6 L 46.4 47.4 H 37.0 L 36.0 41.4 H 25.2 L 22.4 47.4 H 13.4 L 28.2 17.6 Z M 34.8 34.4 L 33.4 25.4 L 28.4 34.4 H 34.8 Z';
        const B_PATH = 'M 21.8 17.6 H 39.4 C 45.2 17.6 47.8 20.8 46.8 25.4 C 46.1 28.5 44.0 30.6 41.0 31.6 C 44.4 32.6 46.0 35.4 45.1 39.6 C 44.0 44.8 39.8 47.4 33.4 47.4 H 16.0 L 21.8 17.6 Z M 28.6 29.2 H 35.0 C 37.0 29.2 38.2 28.2 38.6 26.4 C 38.9 24.8 37.9 23.8 35.8 23.8 H 29.7 L 28.6 29.2 Z M 26.0 41.2 H 32.8 C 35.1 41.2 36.4 40.1 36.8 38.1 C 37.2 36.2 36.0 35.1 33.7 35.1 H 27.2 L 26.0 41.2 Z';
        const C_PATH = 'M 31.4 17.4 H 47.8 L 46.0 25.4 H 33.2 C 29.2 25.4 27.1 27.6 26.2 32.4 C 25.3 37.2 26.8 39.4 30.8 39.4 H 43.4 L 41.6 47.4 H 26.8 C 18.8 47.4 15.6 41.8 17.2 32.4 C 18.8 23.0 23.8 17.4 31.4 17.4 Z';
        const letterD = base === 'S' ? S_PATH : base === 'A' ? A_PATH : base === 'B' ? B_PATH : C_PATH;

        let extraDefs = '';
        let fillRef = `url(#${gid}_g)`;
        let extraOverlay = '';
        if (grade === 'S+') {
            extraDefs = `
                <linearGradient id="${gid}_holo" x1="8%" y1="0%" x2="95%" y2="100%">
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="22%" stop-color="#9be0ff"/>
                    <stop offset="46%" stop-color="#d8ccff"/>
                    <stop offset="68%" stop-color="#87e5ff"/>
                    <stop offset="86%" stop-color="#e8fbff"/>
                    <stop offset="100%" stop-color="#8cf0da"/>
                </linearGradient>
                <radialGradient id="${gid}_sheen" cx="35%" cy="28%" r="55%">
                    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
                    <stop offset="45%" stop-color="#b4d4ff" stop-opacity="0.22"/>
                    <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="${gid}_plus" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#a7f3d0"/>
                    <stop offset="44%" stop-color="#f2fdff"/>
                    <stop offset="100%" stop-color="#7dd3fc"/>
                </linearGradient>
            `;
            fillRef = `url(#${gid}_holo)`;
            extraOverlay = `<path d="${letterD}" fill="url(#${gid}_sheen)" opacity="0.9"/>`;
        }

        let modSVG = '';
        if (mod === '+') {
            const plusD = 'M 42.4 37.8 H 47.4 L 46.7 42.2 H 51.2 L 50.4 46.8 H 45.9 L 45.1 51.2 H 40.1 L 40.9 46.8 H 36.4 L 37.2 42.2 H 41.7 Z';
            modSVG = `
                <path d="${plusD}" fill="#050608" stroke="#050608" stroke-width="3.6" stroke-linejoin="round"/>
                <path d="${plusD}" fill="url(#${gid}_plus)" stroke="#38c89c" stroke-opacity="0.48" stroke-width="0.7" stroke-linejoin="round"/>
            `;
        } else if (mod === '-') {
            const minusD = 'M 37.4 42.4 H 50.4 L 49.5 47.0 H 36.5 Z';
            modSVG = `
                <path d="${minusD}" fill="#050608" stroke="#050608" stroke-width="3.4" stroke-linejoin="round"/>
                <path d="${minusD}" fill="${fillRef}"/>
            `;
        }

        return `
            <div class="zd-zfae-dial ${cls}" aria-label="Note ${escapeHTML(grade)}">
                <svg class="zd-zfae-dial-svg" viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">
                    <defs>
                        <linearGradient id="${gid}_g" x1="12%" y1="6%" x2="86%" y2="96%">
                            <stop offset="0%" stop-color="${pal[0]}"/>
                            <stop offset="50%" stop-color="${pal[1]}"/>
                            <stop offset="100%" stop-color="${pal[2]}"/>
                        </linearGradient>
                        <radialGradient id="${gid}_bg" cx="50%" cy="46%" r="54%">
                            <stop offset="0%" stop-color="#1d2027"/>
                            <stop offset="76%" stop-color="#13151b"/>
                            <stop offset="100%" stop-color="#0b0d11"/>
                        </radialGradient>
                        ${extraDefs}
                    </defs>
                    <circle cx="32" cy="32" r="31" fill="#050608"/>
                    <circle cx="32" cy="32" r="28.6" fill="#171920" stroke="#262934" stroke-width="1"/>
                    <circle cx="32" cy="32" r="25.2" fill="#06070a"/>
                    <circle cx="32" cy="32" r="23.4" fill="url(#${gid}_bg)" stroke="#232630" stroke-width="0.9"/>
                    <line x1="9.8" y1="32" x2="14.2" y2="32" stroke="#07080b" stroke-width="2" stroke-linecap="round"/>
                    <line x1="49.8" y1="32" x2="54.2" y2="32" stroke="#07080b" stroke-width="2" stroke-linecap="round"/>
                    <g transform="translate(${tx}, 0)">
                        <path d="${letterD}" fill="${fillRef}" stroke="#050608" stroke-width="4.2" stroke-linejoin="round" paint-order="stroke fill"/>
                        ${extraOverlay}
                    </g>
                    ${modSVG}
                </svg>
            </div>
        `;
    }

    function buildBeginnerAdviceHTML(top, compact) {
        const disp = escapeHTML(agentDisplayName(top.profile.name));
        const goodCount = top.subBreakdown.filter((s) => s.tier === 'top' || s.tier === 'good').length;
        const totCount = Math.max(1, top.subBreakdown.length);
        const gm = gradeMeta(top.score);

        let sentence;
        if (!top.mainCompatible) {
            sentence = T('adviceBadMain', { name: disp, main: escapeHTML(statLabel(state.disc.mainStat, false)) });
        } else if (top.score >= 86 && top.setDirect) {
            sentence = T('adviceGod', { name: disp, good: goodCount, tot: totCount });
        } else if (top.score >= 62 && !top.setDirect) {
            sentence = T('adviceOffSet', { name: disp, good: goodCount, tot: totCount });
        } else if (top.score >= 68) {
            sentence = T('adviceGoodSet', { name: disp, good: goodCount, tot: totCount });
        } else if (top.score >= 46) {
            sentence = T('adviceMid', { name: disp, good: goodCount, tot: totCount });
        } else {
            sentence = T('adviceTrash', { name: disp });
        }

        return `
            <div class="zd-hero-advice ${gm.actCls}${compact ? ' is-compact' : ''}">
                <span class="zd-advice-pill ${gm.actCls}">${escapeHTML(gm.act)}</span>
                <p>${sentence}</p>
            </div>
        `;
    }

    function buildSegmentedBarHTML(score, totalCells, cls) {
        const filled = Math.max(0, Math.min(totalCells, Math.round((score / 100) * totalCells)));
        if (cls && cls.indexOf('is-row') !== -1) {
            const pct = Math.round((filled / Math.max(1, totalCells)) * 100);
            return `<span class="zd-gauge-bar ${cls}" style="--zd-fill:${pct}%" aria-hidden="true"></span>`;
        }
        let out = '';
        for (let i = 0; i < totalCells; i++) {
            out += `<span class="zd-g-cell${i < filled ? ' is-filled' : ''}" style="--ci:${i}"></span>`;
        }
        return `<div class="zd-gauge ${cls}" aria-hidden="true">${out}</div>`;
    }

    function localizeBuildLabel(rawStr, lang) {
        let s = String(rawStr || '').trim();
        if (!s || lang === 'en') return s;
        s = s
            .replace(/\bFlat\s+(?:ATK|ATQ|Attaque)\b/gi, 'ATQ flat')
            .replace(/\b(?:ATK|ATQ|Attaque)\s+Flat\b/gi, 'ATQ flat')
            .replace(/\bFlat\s+(?:HP|PV)\b/gi, 'PV flat')
            .replace(/\b(?:HP|PV)\s+Flat\b/gi, 'PV flat')
            .replace(/\bFlat\s+(?:DEF|DÉF)\b/gi, 'DÉF flat')
            .replace(/\b(?:DEF|DÉF)\s+Flat\b/gi, 'DÉF flat')
            .replace(/\bFlat\s+(?:PEN|PÉN)\b/gi, 'PÉN')
            .replace(/\b(?:PEN|PÉN)\s+(?:Flat|fixe)\b/gi, 'PÉN')
            .replace(/\bPEN\s+Ratio\b/gi, 'Taux de PÉN')
            .replace(/\bTaux\s+de\s+PEN\b/gi, 'Taux de PÉN')
            .replace(/\b(?:ATK|ATQ|Attaque)\s*%/gi, 'ATQ %')
            .replace(/\b(?:HP|PV)\s*%/gi, 'PV %')
            .replace(/\b(?:DEF|DÉF)\s*%/gi, 'DÉF %')
            .replace(/\bAttaque\b/g, 'ATQ')
            .replace(/\bATK\b/g, 'ATQ')
            .replace(/\bHP\b/g, 'PV')
            .replace(/\bDEF\b/g, 'DÉF')
            .replace(/\bPEN\b/g, 'PÉN')
            .replace(/\bTaux\s+Crit\b/g, 'Taux CRIT')
            .replace(/\bD[ée]g[âa]ts?\s+Crit\b/gi, 'DGT CRIT')
            .replace(/\bAdre\.?\s*(?:d')?[Aa]nomalie\b/g, "Adresse d'anomalie")
            .replace(/\bAdresse\s+d'Anomalie\b/g, "Adresse d'anomalie")
            .replace(/\bMa[îi]trise\s+d'Anomalie\b/g, "Maîtrise d'anomalie");
        return s.replace(/\s+/g, ' ').trim();
    }

    function splitTopLevelStats(str) {
        const tokens = [];
        let buf = '';
        let depth = 0;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (ch === '(') { depth++; buf += ch; }
            else if (ch === ')') { depth = Math.max(0, depth - 1); buf += ch; }
            else if (depth === 0 && (ch === '>' || ch === '≥' || ch === '/' || ch === '=')) {
                const piece = buf.trim();
                if (piece) tokens.push({ type: 'val', text: piece });
                tokens.push({ type: 'op', text: ch });
                buf = '';
            } else {
                buf += ch;
            }
        }
        const tail = buf.trim();
        if (tail) tokens.push({ type: 'val', text: tail });
        return tokens;
    }

    // Formate les stats principales avec pastille couleur + surbrillance directe si ton disque correspond!
    function formatMainChipsHTML(rawStr, lang, isActiveSlot) {
        const cleaned = localizeBuildLabel(rawStr, lang)
            .replace(/^[\s>≥\/=›]+/, '')
            .replace(/[\s>≥\/=›]+$/, '');
        if (!cleaned || cleaned === '—') return '<span class="zd-mc-chip is-dim">—</span>';

        const tokens = splitTopLevelStats(cleaned);
        const items = [];
        let pendingOp = null;
        let tierIndex = 0;
        for (let i = 0; i < tokens.length; i++) {
            const tok = tokens[i];
            if (tok.type === 'op') { pendingOp = tok.text; continue; }
            if (items.length > 0 && (pendingOp === '>' || pendingOp === '≥')) tierIndex++;
            const statIds = extractStatTokensFromSegment(tok.text, true);
            const matched = Boolean(isActiveSlot && statIds.includes(state.disc.mainStat));
            const firstCol = (statIds[0] && STATS[statIds[0]] && STATS[statIds[0]].color) || null;
            items.push({
                text: tok.text,
                opBefore: items.length > 0 ? pendingOp : null,
                isTop: tierIndex === 0,
                matched,
                color: firstCol
            });
            pendingOp = null;
        }
        if (items.length === 0) return '<span class="zd-mc-chip is-dim">—</span>';

        return items.map((it) => {
            const cls = it.matched ? ' is-match' : (it.isTop ? ' is-top' : '');
            const dot = it.color ? `<i class="zd-mc-dot" style="--st-col:${it.color};" aria-hidden="true"></i>` : '';
            const chk = it.matched ? `<i class="zd-mc-chk" aria-hidden="true">✓</i>` : '';
            return `<span class="zd-mc-chip${cls}">${dot}<span>${escapeHTML(it.text)}</span>${chk}</span>`;
        }).join('');
    }

    function discImgPath(setKey) {
        const d = state.discsData && state.discsData[setKey];
        const file = (d && d.img) || (setKey + '.webp');
        return `assets/Disque/${escapeHTML(file)}`;
    }

    // 3 SOUS-CARTES HUD V5 : VRAIES ICÔNES DE DISQUES + SURBRILLANCE EN DIRECT + TIERS SUBSTATS VERTICAUX
    function buildDetailHudCardsHTML(p, lang) {
        const curSet = state.disc.setKey;
        const userSubMap = new Map();
        (state.disc.subs || []).forEach((s) => {
            if (s && s.stat) userSubMap.set(s.stat, s.rolls || 0);
        });

        // Carte 1 : Sets recommandés (icône couronne vectorielle propre, zéro emoji brut + pied de statut cohérent!)
        const buildsShown = p.discBuilds.slice(0, 3);
        let matchedBuildsCount = 0;
        const matchedPcTypes = new Set();
        const setsList = buildsShown.map((b, bi) => {
            const rawTag = typeof b.tag === 'object' ? (b.tag[lang] || b.tag.fr || '') : (b.tag || `Build ${bi + 1}`);
            const tagTxt = String(rawTag).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').trim();
            const m1 = b.set1 === curSet;
            const m2 = b.set2 === curSet;
            if (m1 || m2) {
                matchedBuildsCount++;
                if (m1) matchedPcTypes.add('4P');
                if (m2) matchedPcTypes.add('2P');
            }
            const has1 = Boolean(b.set1 && state.discsData && state.discsData[b.set1]);
            const has2 = Boolean(b.set2 && state.discsData && state.discsData[b.set2]);
            const nm1 = discName(b.set1);
            const nm2 = discName(b.set2);
            const openTipLbl = lang === 'en' ? 'View set bonuses' : 'Voir les bonus du set';
            return `
                <div class="zd-hud-set-row${bi === 0 ? ' is-bis' : ''}${m1 || m2 ? ' has-match' : ''}">
                    <div class="zd-hud-set-head">
                        <span class="zd-hud-set-rank">${bi === 0 ? SVG.crown : '#' + (bi + 1)}</span>
                        <span class="zd-hud-set-tag">${escapeHTML(tagTxt)}</span>
                    </div>
                    <div class="zd-hud-set-pair">
                        <${has1 ? 'button type="button"' : 'div'} class="zd-set-card-chip is-4p${m1 ? ' is-match' : ''}${has1 ? ' is-clickable' : ''}"${has1 ? ` data-disc="${escapeHTML(b.set1)}" title="${escapeHTML(nm1)} — ${openTipLbl}" aria-label="${escapeHTML(nm1)} — ${openTipLbl}"` : ''}>
                            <img src="${discImgPath(b.set1)}" alt="" width="22" height="22" loading="lazy" decoding="async" onerror="this.style.display='none'">
                            <span class="zd-set-pc">4P</span>
                            <span class="zd-set-nm">${escapeHTML(nm1)}</span>
                            ${m1 ? '<i class="zd-set-hit-chk" aria-hidden="true">✓</i>' : (has1 ? '<span class="zd-set-info-ico" aria-hidden="true">›</span>' : '')}
                        </${has1 ? 'button' : 'div'}>
                        <${has2 ? 'button type="button"' : 'div'} class="zd-set-card-chip is-2p${m2 ? ' is-match' : ''}${has2 ? ' is-clickable' : ''}"${has2 ? ` data-disc="${escapeHTML(b.set2)}" title="${escapeHTML(nm2)} — ${openTipLbl}" aria-label="${escapeHTML(nm2)} — ${openTipLbl}"` : ''}>
                            <img src="${discImgPath(b.set2)}" alt="" width="22" height="22" loading="lazy" decoding="async" onerror="this.style.display='none'">
                            <span class="zd-set-pc">2P</span>
                            <span class="zd-set-nm">${escapeHTML(nm2)}</span>
                            ${m2 ? '<i class="zd-set-hit-chk" aria-hidden="true">✓</i>' : (has2 ? '<span class="zd-set-info-ico" aria-hidden="true">›</span>' : '')}
                        </${has2 ? 'button' : 'div'}>
                    </div>
                </div>
            `;
        }).join('');

        const flexScore = evaluateFlexible2pc(curSet, p);
        let setFootCls = 'is-fix', setFootIco = '●', setFootTxt = T('setFootOff');
        if (matchedBuildsCount > 0) {
            const pcStr = Array.from(matchedPcTypes).join(' / ');
            setFootCls = 'is-ok';
            setFootIco = '✓';
            setFootTxt = matchedBuildsCount === 1
                ? T('setFootMatch1', { pc: pcStr })
                : T('setFootMatchN', { n: matchedBuildsCount, pc: pcStr });
        } else if (flexScore > 0) {
            setFootCls = 'is-alt';
            setFootIco = '●';
            setFootTxt = T('setFootFlex');
        }

        // Carte 2 : Stats principales 4 · 5 · 6 + pied de statut en direct (0 vide bas!)
        const mainsList = [4, 5, 6].map((sl) => {
            const raw = p.mainRaw[sl];
            const lbl = typeof raw === 'object' ? (raw[lang] || raw.fr || '') : (raw || '—');
            const isActiveSlot = sl === state.disc.slot;
            return `
                <div class="zd-hud-main-row${isActiveSlot ? ' is-cur' : ''}">
                    <span class="zd-slot-tile" title="${isActiveSlot ? escapeHTML(T('slotCurrent')) : ''}">${sl}</span>
                    <div class="zd-hud-main-chips">${formatMainChipsHTML(lbl, lang, isActiveSlot)}</div>
                </div>
            `;
        }).join('');

        let mainFootCls = 'is-fix', mainFootIco = '●', mainFootTxt = '';
        if (state.disc.slot <= 3) {
            mainFootTxt = T('mainFootFixed', { s: state.disc.slot });
        } else {
            const mRank = (p.mains[state.disc.slot] || {})[state.disc.mainStat];
            const mLbl = statLabel(state.disc.mainStat, true);
            if (mRank === 1) { mainFootCls = 'is-ok'; mainFootIco = '✓'; mainFootTxt = T('mainFootBis', { s: state.disc.slot, m: mLbl }); }
            else if (mRank === 2 || mRank === 3) { mainFootCls = 'is-alt'; mainFootIco = '●'; mainFootTxt = T('mainFootAlt', { s: state.disc.slot, m: mLbl }); }
            else { mainFootCls = 'is-bad'; mainFootIco = '×'; mainFootTxt = T('mainFootBad', { s: state.disc.slot, m: mLbl }); }
        }

        // Carte 3 : Priorité substats (somme réelle des rolls, distinction utile ✓ vs bonus ·, seuil unifié >= 0.55)
        const cleanSubs = (p.subRaw || [])
            .map((s) => {
                const rawLbl = typeof s.label === 'object' ? (s.label[lang] || s.label.fr || '') : (s.label || '');
                const lbl = localizeBuildLabel(rawLbl, lang);
                const toks = Array.from(new Set(extractStatTokensFromSegment(rawLbl, false).map((t) => (t === 'pen_ratio' ? 'pen' : t))));
                const matchedSubs = toks.filter((id) => userSubMap.has(id));
                let sumRolls = 0;
                let maxMatchedW = 0;
                matchedSubs.forEach((id) => {
                    sumRolls += (userSubMap.get(id) || 0);
                    const pw = (p.subs[id] && p.subs[id].weight) || 0;
                    if (pw > maxMatchedW) maxMatchedW = pw;
                });
                const isUsefulHit = matchedSubs.length > 0 && maxMatchedW >= 0.55;
                const isBonusHit = matchedSubs.length > 0 && !isUsefulHit;
                return {
                    highlight: Boolean(s.highlight),
                    lbl,
                    isUsefulHit,
                    isBonusHit,
                    sumRolls
                };
            })
            .filter((s) => s.lbl);

        const subsTiersHTML = cleanSubs.map((s, si) => {
            const tierCls = s.highlight ? ' is-hi' : (si === 1 ? ' is-mid' : '');
            const hitCls = s.isUsefulHit ? ' is-hit' : (s.isBonusHit ? ' is-bonus-hit' : '');
            const matchBadge = s.isUsefulHit
                ? `<span class="zd-sub-tier-hit">✓${s.sumRolls > 0 ? ` +${s.sumRolls}` : ''}</span>`
                : (s.isBonusHit ? `<span class="zd-sub-tier-hit is-bonus">·${s.sumRolls > 0 ? ` +${s.sumRolls}` : ''}</span>` : '');
            return `
                <div class="zd-sub-tier${tierCls}${hitCls}">
                    <span class="zd-sub-tier-num">${si + 1}</span>
                    <span class="zd-sub-tier-lbl">${s.highlight ? '<i class="zd-tier-star" aria-hidden="true">★</i>' : ''}${escapeHTML(s.lbl)}</span>
                    ${matchBadge}
                </div>
            `;
        }).join('');

        const totalDiscSubs = Math.max(1, (state.disc.subs || []).length);
        const usefulDiscSubs = (state.disc.subs || []).filter((s) => s && s.stat && p.subs[s.stat] && p.subs[s.stat].weight >= 0.55).length;
        const subRatioPct = Math.round((usefulDiscSubs / totalDiscSubs) * 100);
        const subFootCls = usefulDiscSubs >= 3 ? 'is-ok' : (usefulDiscSubs >= 2 ? 'is-alt' : 'is-fix');

        return `
            <div class="zd-hud-subcards">
                <div class="zd-hud-subcard">
                    <div class="zd-sec-title is-xs">${escapeHTML(T('recSets'))}</div>
                    <div class="zd-hud-sets-list">${setsList}</div>
                    <div class="zd-card-foot ${setFootCls}">
                        <span class="zd-cf-ico" aria-hidden="true">${setFootIco}</span>
                        <span>${escapeHTML(setFootTxt)}</span>
                    </div>
                </div>
                <div class="zd-hud-subcard">
                    <div class="zd-sec-title is-xs">${escapeHTML(T('recMains'))}</div>
                    <div class="zd-hud-mains-list">${mainsList}</div>
                    <div class="zd-card-foot ${mainFootCls}">
                        <span class="zd-cf-ico" aria-hidden="true">${mainFootIco}</span>
                        <span>${escapeHTML(mainFootTxt)}</span>
                    </div>
                </div>
                <div class="zd-hud-subcard">
                    <div class="zd-sec-title is-xs">${escapeHTML(T('recSubs'))}</div>
                    <div class="zd-sub-tiers">${subsTiersHTML}</div>
                    <div class="zd-card-foot is-meter ${subFootCls}">
                        <div class="zd-cf-row">
                            <span>${escapeHTML(T('subFootMatch', { g: usefulDiscSubs, t: totalDiscSubs }))}</span>
                            <b>${subRatioPct}%</b>
                        </div>
                        <div class="zd-cf-track"><span style="transform:scaleX(${(usefulDiscSubs / totalDiscSubs).toFixed(2)});"></span></div>
                    </div>
                </div>
            </div>
        `;
    }

    function buildSubChipsHTML(subBreakdown) {
        const tierOrder = { top: 0, good: 1, minor: 2, dead: 3 };
        const tierNames = {
            top: T('legendTop'),
            good: T('legendGood'),
            minor: T('legendMinor'),
            dead: T('legendDead')
        };
        const ordered = [...subBreakdown].sort((a, b) => {
            const ta = tierOrder[a.tier] ?? 9;
            const tb = tierOrder[b.tier] ?? 9;
            if (ta !== tb) return ta - tb;
            return (b.rolls || 0) - (a.rolls || 0);
        });
        return ordered.map((s) => {
            const tCls = s.tier === 'top' ? 'is-top' : s.tier === 'good' ? 'is-good' : s.tier === 'minor' ? 'is-minor' : 'is-dead';
            const mark = s.tier === 'top' ? '★' : s.tier === 'good' ? '✓' : s.tier === 'minor' ? '·' : '×';
            const tip = tierNames[s.tier] || '';
            return `
                <span class="zd-sc-chip ${tCls}" title="${escapeHTML(tip)}">
                    <span class="zd-sc-left">
                        <i class="zd-sc-mark">${mark}</i>
                        <span class="zd-sc-name">${escapeHTML(statLabel(s.stat, true))}</span>
                    </span>
                    ${s.rolls > 0 ? `<b class="zd-sc-roll">+${s.rolls}</b>` : ''}
                </span>
            `;
        }).join('');
    }

    function buildSubLegendHTML() {
        return `
            <div class="zd-sub-legend" aria-hidden="true">
                <span class="zd-lg-pill lg-top"><i>★</i>${escapeHTML(T('legendTop'))}</span>
                <span class="zd-lg-pill lg-good"><i>✓</i>${escapeHTML(T('legendGood'))}</span>
                <span class="zd-lg-pill lg-min"><i>•</i>${escapeHTML(T('legendMinor'))}</span>
                <span class="zd-lg-pill lg-dead"><i>×</i>${escapeHTML(T('legendDead'))}</span>
            </div>
        `;
    }

    function buildExpandedRowContentHTML(match, lang) {
        const hasGuideFn = typeof window.openAgentDetail === 'function';
        const disp = agentDisplayName(match.profile.name);
        return `
            <div class="zd-row-drawer-summary">
                ${buildBeginnerAdviceHTML(match, true)}
                ${hasGuideFn ? `<button type="button" class="zd-hero-btn is-primary" data-open-guide="${escapeHTML(match.profile.name)}">${escapeHTML(T('openGuide'))} ${SVG.arrow}</button>` : ''}
            </div>
            <div class="zd-sub-tray is-row-tray">
                <div class="zd-sub-tray-head">
                    <span class="zd-sub-tray-lbl">${escapeHTML(T('subTrayTitleRow', { name: disp }))}</span>
                </div>
                <div class="zd-sub-tray-chips">${buildSubChipsHTML(match.subBreakdown)}</div>
            </div>
            ${buildDetailHudCardsHTML(match.profile, lang)}
        `;
    }

    const loadedSplashSet = new Set();
    function hydrateHeroSplash(agentName, instant) {
        const img = modalEl && modalEl.querySelector('#zdHeroSplashImg');
        if (!img) return;
        const splashUrl = `assets/splash/${encodeURIComponent(agentName)}.webp`;
        const portraitUrl = `assets/Agents/${encodeURIComponent(agentName)}.webp`;
        img.style.display = '';
        img.dataset.fb = '0';
        if (instant && loadedSplashSet.has(splashUrl)) {
            img.classList.add('is-no-fade', 'is-loaded');
            img.src = splashUrl;
            return;
        }
        img.classList.remove('is-loaded', 'is-portrait-fb', 'is-no-fade');
        img.onload = () => {
            loadedSplashSet.add(img.getAttribute('src') || splashUrl);
            img.classList.add('is-loaded');
        };
        img.onerror = () => {
            if (img.dataset.fb === '0') {
                img.dataset.fb = '1';
                img.classList.add('is-portrait-fb');
                img.src = portraitUrl;
            } else {
                img.style.display = 'none';
            }
        };
        img.src = splashUrl;
        if (img.complete && img.naturalWidth > 0) {
            loadedSplashSet.add(splashUrl);
            img.classList.add('is-loaded');
        }
    }

    function renderResults(animateRows) {
        const ranked = getRankedCached();
        const top = ranked[0] || null;
        const lang = getLang();
        const hasGuideFn = typeof window.openAgentDetail === 'function';

        modalEl.querySelector('#zdMobCount').textContent = String(ranked.length);

        const mobJump = modalEl.querySelector('#zdMobJump');
        if (top) {
            mobJump.hidden = false;
            mobJump.innerHTML = `
                <img src="assets/Agents/${encodeURIComponent(top.profile.name)}.webp" alt="" width="34" height="34" decoding="async" onerror="this.style.visibility='hidden'">
                <span class="zd-mob-jump-txt"><strong>#1 ${escapeHTML(agentDisplayName(top.profile.name))}</strong> · <em>${top.score}%</em></span>
                <span class="zd-mob-jump-cta">${escapeHTML(T('mobSeeResults', { n: ranked.length }))} ${SVG.arrow}</span>
            `;
        } else {
            mobJump.hidden = true;
        }

        const heroWrap = modalEl.querySelector('#zdHeroWrap');
        const rankSec = modalEl.querySelector('#zdRankSection');
        const cntEl = modalEl.querySelector('#zdContendersCount');

        if (!top) {
            state.lastHeroScore = null;
            state.lastHeroAgent = null;
            heroWrap.innerHTML = `
                <div class="zd-empty">
                    <div class="zd-empty-ico">${SVG.driveDisc}</div>
                    <div class="zd-empty-title">${escapeHTML(T('noMatchTitle'))}</div>
                    <p class="zd-empty-desc">${escapeHTML(T('noMatchDesc'))}</p>
                    ${state.matchMode !== 'stats' ? `<button type="button" class="zd-empty-cta" data-switch-stats-only="1">${escapeHTML(T('noMatchSwitch'))}</button>` : ''}
                </div>
            `;
            cntEl.textContent = '0';
            rankSec.innerHTML = '';
            return;
        }

        // --- 1. HERO CARD V5 (FOOTER RÉAGENCÉ EN PLATEAU SUBSTATS + BARRE D'ACTIONS PROPRE) ---
        const p1 = top.profile;
        const gm = gradeMeta(top.score);
        const sb1 = setBadgeMeta(top.setKind);
        const mb1 = mainBadgeMeta(top.mainKind);
        const tiedOthers = ranked.slice(1).filter((r) => r.score === top.score).length;
        const disp1 = agentDisplayName(p1.name);
        const prevScore = state.lastHeroScore;
        const existingCard = heroWrap.querySelector('.zd-hero-card');
        const agentChanged = state.lastHeroAgent !== p1.name || !existingCard;
        state.lastHeroScore = top.score;
        state.lastHeroAgent = p1.name;

        const tagsHTML = `<span class="zd-skew-tag ${sb1.cls}"${sb1.tip ? ` title="${escapeHTML(sb1.tip)}"` : ''}><span>${sb1.crown ? SVG.crown : ''}${escapeHTML(sb1.txt)}</span></span>${mb1 ? `<span class="zd-skew-tag ${mb1.cls}"><span>${escapeHTML(mb1.txt)}</span></span>` : ''}`;
        const rollsTxt = `${formatUsefulNum(top.usefulRolls, top.totalRolls)}/${top.totalRolls}`;

        if (!agentChanged && existingCard) {
            const shellEl = heroWrap.querySelector('.zd-hero-shell');
            if (shellEl) shellEl.className = `zd-hero-shell ${gm.cls}`;
            existingCard.className = `zd-hero-card ${gm.cls}${state.heroBuildOpen ? ' is-build-open' : ''}`;
            const topBar = existingCard.querySelector('.zd-hero-top');
            if (topBar) {
                let tiedEl = topBar.querySelector('.zd-hero-tied');
                if (tiedOthers > 0) {
                    const tTxt = T('tiedCount', { n: tiedOthers });
                    if (!tiedEl) {
                        tiedEl = document.createElement('span');
                        tiedEl.className = 'zd-hero-tied';
                        topBar.appendChild(tiedEl);
                    }
                    tiedEl.textContent = tTxt;
                } else if (tiedEl) {
                    tiedEl.remove();
                }
            }
            const tagsEl = existingCard.querySelector('.zd-hero-tags');
            if (tagsEl) tagsEl.innerHTML = tagsHTML;
            const metricEl = existingCard.querySelector('.zd-hero-metric');
            if (metricEl) metricEl.className = `zd-hero-metric ${gm.cls}`;
            const rollsB = existingCard.querySelector('.zd-hero-rolls-chip b');
            if (rollsB) rollsB.textContent = rollsTxt;
            const gaugeWrap = existingCard.querySelector('.zd-hero-gauge-wrap');
            if (gaugeWrap) gaugeWrap.innerHTML = buildSegmentedBarHTML(top.score, 10, `is-hero ${gm.cls}`);
            const gradeWrap = existingCard.querySelector('.zd-hero-grade-wrap');
            if (gradeWrap && gradeWrap.dataset.grade !== gm.grade) {
                gradeWrap.dataset.grade = gm.grade;
                gradeWrap.innerHTML = buildZfaeGradeDialHTML(gm.grade, gm.cls);
            }
            const adviceSlot = existingCard.querySelector('#zdHeroAdviceSlot');
            if (adviceSlot) adviceSlot.innerHTML = buildBeginnerAdviceHTML(top, false);
            const chipsEl = existingCard.querySelector('.zd-sub-tray-chips');
            if (chipsEl) chipsEl.innerHTML = buildSubChipsHTML(top.subBreakdown);
            const drawerMount = existingCard.querySelector('#zdHeroDrawerMount');
            if (drawerMount) {
                if (state.heroBuildOpen) {
                    drawerMount.innerHTML = buildDetailHudCardsHTML(p1, lang);
                    drawerMount.dataset.hydrated = '1';
                } else if (drawerMount.dataset.hydrated) {
                    drawerMount.dataset.hydrated = '';
                }
            }
            animateHeroScore(existingCard.querySelector('#zdHeroNum'), prevScore, top.score);
        } else {
            const heroDrawerHTML = state.heroBuildOpen ? buildDetailHudCardsHTML(p1, lang) : '';
            heroWrap.innerHTML = `
                <div class="zd-hero-shell ${gm.cls}" style="--ag-col: ${escapeHTML(p1.color)};">
                    <article class="zd-hero-card ${gm.cls}${state.heroBuildOpen ? ' is-build-open' : ''}">
                        <div class="zd-hero-upper">
                            <div class="zd-hero-tex" aria-hidden="true"></div>
                            <div class="zd-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                            <div class="zd-hero-wm" aria-hidden="true">${escapeHTML(disp1)}</div>
                            <div class="zd-hero-splash" aria-hidden="true">
                                <img id="zdHeroSplashImg" src="" alt="" decoding="async">
                            </div>
                            <div class="zd-hero-scan" aria-hidden="true"></div>

                            <div class="zd-hero-top">
                                <div class="zd-hero-top-left">
                                    <span class="zd-sec-title">${escapeHTML(T('heroEyebrow'))}</span>
                                </div>
                                ${tiedOthers > 0 ? `<span class="zd-hero-tied">${escapeHTML(T('tiedCount', { n: tiedOthers }))}</span>` : ''}
                            </div>

                            <div class="zd-hero-main">
                                <div class="zd-hero-left">
                                    <div class="zd-hero-ava">
                                        <div class="zd-hero-ava-in">
                                            <img src="assets/Agents/${encodeURIComponent(p1.name)}.webp" alt="${escapeHTML(disp1)}" width="80" height="80" decoding="async" onerror="this.style.opacity='0'">
                                            <span class="zd-ag-ava-fb">${escapeHTML(p1.name.charAt(0))}</span>
                                        </div>
                                    </div>

                                    <div class="zd-hero-info">
                                        <div class="zd-hero-name-row">
                                            <h2 class="zd-hero-name">${escapeHTML(disp1)}</h2>
                                            <span class="zd-hero-role-pill">
                                                <img src="assets/Rôles/${encodeURIComponent(p1.role)}.webp" alt="" width="14" height="14" decoding="async">
                                                <span>${escapeHTML(roleLabel(p1.role))}</span>
                                            </span>
                                        </div>
                                        <div class="zd-hero-tags">${tagsHTML}</div>
                                    </div>
                                </div>

                                <div class="zd-hero-metric ${gm.cls}">
                                    <div class="zd-hero-metric-body">
                                        <div class="zd-hero-metric-left">
                                            <div class="zd-hero-metric-top">
                                                <span class="zd-hero-num" id="zdHeroNum"><span class="zd-hero-num-val">${top.score}</span><em>%</em></span>
                                                <div class="zd-hero-stack">
                                                    <span class="zd-hero-unit">${escapeHTML(T('compatUnit'))}</span>
                                                    <span class="zd-hero-rolls-chip"><b>${rollsTxt}</b> <span>${escapeHTML(T('rollsUnit'))}</span></span>
                                                </div>
                                            </div>
                                            <div class="zd-hero-gauge-wrap">
                                                ${buildSegmentedBarHTML(top.score, 10, `is-hero ${gm.cls}`)}
                                            </div>
                                        </div>
                                        <div class="zd-hero-grade-wrap" data-grade="${escapeHTML(gm.grade)}">
                                            ${buildZfaeGradeDialHTML(gm.grade, gm.cls)}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Conseil clair en langage courant -->
                            <div id="zdHeroAdviceSlot">${buildBeginnerAdviceHTML(top, false)}</div>

                            <!-- Footer V5 réagencé : Plateau Substats structuré + Actions dédiées -->
                            <div class="zd-hero-foot">
                                <div class="zd-sub-tray">
                                    <div class="zd-sub-tray-head">
                                        <span class="zd-sub-tray-lbl">${escapeHTML(T('subTrayTitle'))}</span>
                                        ${buildSubLegendHTML()}
                                    </div>
                                    <div class="zd-sub-tray-chips">${buildSubChipsHTML(top.subBreakdown)}</div>
                                </div>
                                <div class="zd-hero-actions">
                                    <button type="button" class="zd-hero-btn zd-hero-build-btn" data-toggle-hero-build="1" aria-expanded="${String(state.heroBuildOpen)}">
                                        ${SVG.layers}
                                        <span class="zd-hb-lbl">${escapeHTML(state.heroBuildOpen ? T('hideDetail') : T('buildDetail'))}</span>
                                        <span class="zd-chev">${SVG.chevron}</span>
                                    </button>
                                    ${hasGuideFn ? `<button type="button" class="zd-hero-btn is-primary" data-open-guide="${escapeHTML(p1.name)}"><span>${escapeHTML(T('openGuide'))}</span> ${SVG.arrow}</button>` : ''}
                                </div>
                            </div>
                        </div>

                        <!-- Tiroir 3 Sous-Cartes HUD (hydraté à la demande au clic) -->
                        <div class="zd-row-drawer-shell zd-hero-drawer-shell${state.heroBuildOpen ? ' is-open' : ''}" id="zdHeroDrawerShell">
                            <div class="zd-row-drawer-in">
                                <div class="zd-hero-drawer" id="zdHeroDrawerMount"${state.heroBuildOpen ? ' data-hydrated="1"' : ''}>${heroDrawerHTML}</div>
                            </div>
                        </div>
                    </article>
                </div>
            `;

            hydrateHeroSplash(p1.name, false);
            animateHeroScore(heroWrap.querySelector('#zdHeroNum'), prevScore, top.score);
            if (prevScore != null) triggerHeroPulse();
        }

        // --- 2. LISTE CLASSÉE HUD (#2..#N) ---
        const rest = ranked.slice(1);
        cntEl.textContent = String(rest.length);
        if (rest.length === 0) {
            rankSec.innerHTML = '';
            return;
        }

        const isFiltered = Boolean(state.agentQuery.trim() || state.roleFilter !== 'All' || state.excludeRankA || state.favOnly);
        let defaultVisibleCount = rest.length;
        if (!isFiltered && !state.showAllContenders && rest.length > 6) {
            const strongCount = rest.filter((r) => r.score >= 62).length;
            defaultVisibleCount = Math.max(5, Math.min(8, strongCount || 5));
            if (rest.length - defaultVisibleCount <= 1) defaultVisibleCount = rest.length;
        }
        const visibleRows = rest.slice(0, defaultVisibleCount);
        const hiddenCount = rest.length - visibleRows.length;

        const rowsHTML = visibleRows.map((r, i) => {
            const p = r.profile;
            const rankNum = i + 2;
            const sb = setBadgeMeta(r.setKind);
            const mb = mainBadgeMeta(r.mainKind);
            const gmRow = gradeMeta(r.score);
            const elIcon = ELEMENT_ICONS[p.element] || 'physique.webp';
            const isOpen = state.expandedAgent === p.name;
            const preHydrated = isOpen ? buildExpandedRowContentHTML(r, lang) : '';

            return `
                <div class="zd-row-item ${gmRow.cls}${isOpen ? ' is-open' : ''}" style="--ag-col: ${escapeHTML(p.color)}; --ri: ${Math.min(i, 8)};">
                    <button type="button" class="zd-row-btn" data-toggle-row="${escapeHTML(p.name)}" aria-expanded="${String(isOpen)}">
                        <span class="zd-row-rank">#${rankNum}</span>
                        <span class="zd-row-ava">
                            <img src="assets/Agents/${encodeURIComponent(p.name)}.webp" alt="" width="44" height="44" loading="lazy" decoding="async" onerror="this.style.opacity='0'">
                            <span class="zd-ag-ava-fb">${escapeHTML(p.name.charAt(0))}</span>
                            <span class="zd-row-ava-bar" aria-hidden="true"></span>
                        </span>
                        <span class="zd-row-id">
                            <span class="zd-row-name-line">
                                <strong class="zd-row-name">${escapeHTML(agentDisplayName(p.name))}</strong>
                                <span class="zd-ag-rank-glyph is-${p.rank === 'A' ? 'a' : 's'}" aria-hidden="true"></span>
                            </span>
                            <span class="zd-row-meta">
                                <img src="assets/Icone/${elIcon}" alt="" width="13" height="13" loading="lazy" decoding="async">
                                <img src="assets/Rôles/${encodeURIComponent(p.role)}.webp" alt="" width="13" height="13" loading="lazy" decoding="async" class="zd-role-ico">
                                <span>${escapeHTML(T('rollsShort', { u: formatUsefulNum(r.usefulRolls, r.totalRolls), t: r.totalRolls }))}</span>
                            </span>
                        </span>
                        <span class="zd-row-right">
                            <span class="zd-row-tags">
                                <span class="zd-skew-tag ${sb.cls}"><span>${sb.crown ? SVG.crown : ''}${escapeHTML(sb.txt)}</span></span>
                                ${mb ? `<span class="zd-skew-tag ${mb.cls}"><span>${escapeHTML(mb.txt)}</span></span>` : ''}
                            </span>
                            <span class="zd-row-score">
                                ${buildSegmentedBarHTML(r.score, 8, `is-row ${gmRow.cls}`)}
                                <span class="zd-row-pct">${r.score}%</span>
                            </span>
                        </span>
                        <span class="zd-row-chev">${SVG.chevron}</span>
                    </button>
                    <div class="zd-row-drawer-shell${isOpen ? ' is-open' : ''}">
                        <div class="zd-row-drawer-in">
                            <div class="zd-row-drawer zd-row-drawer-mount"${isOpen ? ' data-hydrated="1"' : ''}>${preHydrated}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const moreFooter = (hiddenCount > 0 || (state.showAllContenders && rest.length > 6 && !isFiltered))
            ? `<button type="button" class="zd-more-btn" id="zdShowMoreBtn">${escapeHTML(hiddenCount > 0 ? T('showMoreBtn', { n: hiddenCount }) : T('showLessBtn'))} ${SVG.chevron}</button>`
            : '';

        rankSec.innerHTML = `
            <div class="zd-rank-list${animateRows ? ' is-animating' : ''}">${rowsHTML}</div>
            ${moreFooter}
        `;
    }

    function renderHistory() {
        const listEl = modalEl.querySelector('#zdHistoryList');
        if (!state.history.length) {
            listEl.innerHTML = `<div class="zd-hist-empty">${escapeHTML(T('historyEmpty'))}</div>`;
            return;
        }
        listEl.innerHTML = state.history.map((h) => {
            const d = state.discsData[h.setKey];
            const img = (d && d.img) || (h.setKey + '.webp');
            return `
                <div class="zd-hist-item" data-hist-id="${h.id}">
                    <button type="button" class="zd-hist-load" data-hist-load="${h.id}">
                        <img src="assets/Disque/${escapeHTML(img)}" alt="" width="30" height="30" loading="lazy" decoding="async">
                        <span class="zd-hist-info">
                            <strong>${escapeHTML(discName(h.setKey))} [${h.slot}]</strong>
                            <small>${escapeHTML(statLabel(h.mainStat, true))}${h.topAgent ? ` · #1 ${escapeHTML(agentDisplayName(h.topAgent))} (${h.topScore}%)` : ''}</small>
                        </span>
                    </button>
                    <button type="button" class="zd-hist-del" data-hist-del="${h.id}" aria-label="Delete">×</button>
                </div>
            `;
        }).join('');

        listEl.onclick = (e) => {
            const delBtn = e.target.closest('[data-hist-del]');
            if (delBtn) {
                const id = Number(delBtn.dataset.histDel);
                state.history = state.history.filter((x) => x.id !== id);
                try { localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history)); } catch (err) {}
                modalEl.querySelector('#zdHistoryCount').textContent = String(state.history.length);
                renderHistory();
                return;
            }
            const loadBtn = e.target.closest('[data-hist-load]');
            if (loadBtn) {
                const id = Number(loadBtn.dataset.histLoad);
                const found = state.history.find((x) => x.id === id);
                if (!found) return;
                state.disc = {
                    setKey: found.setKey,
                    slot: found.slot,
                    mainStat: found.mainStat,
                    subs: found.subs.map((s) => ({ ...s }))
                };
                clampTotalUpgrades(state.disc.subs);
                state.lastScan = null;
                    state.historyOpen = false;
                state.expandedAgent = null;
                state.heroBuildOpen = false;
                modalEl.querySelector('#zdHistoryDrawer').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryBtn').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryBtn').setAttribute('aria-expanded', 'false');
                invalidateRankCache();
                renderAll(true);
                triggerHeroPulse();
            }
        };
    }

    function renderAll(animateRows) {
        renderEditor();
        renderResults(Boolean(animateRows));
    }

    // ======================================================================
    // 9. ÉVÉNEMENTS GLOBAUX (CTRL+V, RACCOURCIS 1–6, NAVIGATION CLAVIER, SYNC)
    // ======================================================================
    function onGlobalPaste(e) {
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        const items = e.clipboardData && e.clipboardData.items;
        if (!items) return;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type && items[i].type.startsWith('image/')) {
                e.preventDefault();
                const blob = items[i].getAsFile();
                if (blob) handleImageFile(blob);
                return;
            }
        }
    }

    function onGlobalKeyDown(e) {
        if (!modalEl || !modalEl.classList.contains('visible')) return;

        if (menuState.open) {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopImmediatePropagation();
                closeMenuPortal(true);
                return;
            }
            const opts = Array.from(modalEl.querySelectorAll('#zdMenuList .zd-menu-opt:not(:disabled):not([hidden])'));
            if (opts.length > 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault();
                menuState.kbdIdx = e.key === 'ArrowDown'
                    ? (menuState.kbdIdx + 1) % opts.length
                    : (menuState.kbdIdx <= 0 ? opts.length - 1 : menuState.kbdIdx - 1);
                opts.forEach((el, i) => el.classList.toggle('is-kbd', i === menuState.kbdIdx));
                scrollMenuOptionIntoView(modalEl.querySelector('#zdMenuList'), opts[menuState.kbdIdx], false);
                return;
            }
            if (e.key === 'Enter' && menuState.kbdIdx >= 0 && opts[menuState.kbdIdx]) {
                e.preventDefault();
                applyMenuSelection(opts[menuState.kbdIdx].dataset.menuVal);
                return;
            }
            return;
        }

        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            const pop = modalEl.querySelector('#zdPreviewPop');
            if (pop && !pop.hidden) { pop.hidden = true; return; }
            if (state.helpOpen || state.historyOpen) {
                state.helpOpen = false;
                state.historyOpen = false;
                modalEl.querySelector('#zdHelpDrawer').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryDrawer').classList.remove('is-open');
                modalEl.querySelector('#zdHelpBtn').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryBtn').classList.remove('is-open');
                modalEl.querySelector('#zdHistoryBtn').setAttribute('aria-expanded', 'false');
                return;
            }
            if (!window.__zzzDiscStandalone) closeDiscAnalyzerModal();
            return;
        }

        const tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            if (/^[1-6]$/.test(e.key)) {
                selectSlot(Number(e.key));
            }
        }
    }

    let resizeRafId = null;
    let previousFocusEl = null;

    function restoreShellInteractiveState() {
        if (!modalEl) return;
        modalEl.querySelectorAll('[data-mode]').forEach((b) => {
            b.classList.toggle('active', b.dataset.mode === state.matchMode);
        });
        const rankSBtn = modalEl.querySelector('#zdRankSBtn');
        if (rankSBtn) {
            rankSBtn.classList.toggle('active', state.excludeRankA);
            rankSBtn.setAttribute('aria-pressed', String(state.excludeRankA));
        }
        const favBtn = modalEl.querySelector('#zdFavBtn');
        if (favBtn) {
            favBtn.classList.toggle('active', state.favOnly);
            favBtn.setAttribute('aria-pressed', String(state.favOnly));
        }
        const searchInp = modalEl.querySelector('#zdAgentSearch');
        if (searchInp) searchInp.value = state.agentQuery || '';

        modalEl.classList.toggle('is-mob-results', state.mobileTab === 'results');
        modalEl.querySelectorAll('.zd-mob-tab').forEach((b) => {
            const act = b.dataset.mobTab === state.mobileTab;
            b.classList.toggle('active', act);
            b.setAttribute('aria-selected', String(act));
        });

        modalEl.querySelector('#zdHelpDrawer')?.classList.toggle('is-open', state.helpOpen);
        modalEl.querySelector('#zdHistoryDrawer')?.classList.toggle('is-open', state.historyOpen);
        modalEl.querySelector('#zdHelpBtn')?.classList.toggle('is-open', state.helpOpen);
        modalEl.querySelector('#zdHistoryBtn')?.classList.toggle('is-open', state.historyOpen);
        modalEl.querySelector('#zdHistoryBtn')?.setAttribute('aria-expanded', String(state.historyOpen));
        if (state.historyOpen) renderHistory();
    }

    document.addEventListener('paste', onGlobalPaste);
    document.addEventListener('keydown', onGlobalKeyDown, true);
    window.addEventListener('popstate', (e) => {
        if (window.__ignoreNextPopstate) return;
        if (modalEl && modalEl.classList.contains('visible')) {
            e.stopImmediatePropagation();
            closeDiscAnalyzerModal({ fromPopstate: true });
        }
    }, true);

    window.addEventListener('resize', () => {
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        if (menuState.open) closeMenuPortal(false);
        if (resizeRafId) return;
        resizeRafId = requestAnimationFrame(() => {
            resizeRafId = null;
            if (modalEl && modalEl.classList.contains('visible')) syncTopTabInk(true);
        });
    }, { passive: true });

    window.addEventListener('storage', (e) => {
        if (e.key === FAV_KEY) {
            favSetCache = null;
            invalidateRankCache();
            if (modalEl && modalEl.classList.contains('visible') && state.favOnly) renderResults(false);
            return;
        }
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        if (e.key === HISTORY_KEY) {
            state.history = loadHistory();
            modalEl.querySelector('#zdHistoryCount').textContent = String(state.history.length);
            if (state.historyOpen) renderHistory();
        } else if (e.key === 'zzz_lang') {
            window.syncDiscAnalyzerLang();
        }
    });

    // ======================================================================
    // 10. API PUBLIQUE (INTÉGRATION PROXYQG + NAVIGATION NATIVE)
    // ======================================================================
    function renderLoadingSkeleton() {
        if (!modalEl) return;
        const heroWrap = modalEl.querySelector('#zdHeroWrap');
        const rankSec = modalEl.querySelector('#zdRankSection');
        if (heroWrap) {
            heroWrap.innerHTML = '<div class="zd-skel-wrap" aria-busy="true"><div class="zd-skel-hero"></div></div>';
        }
        if (rankSec) {
            rankSec.innerHTML = '<div class="zd-skel-wrap" aria-hidden="true"><div class="zd-skel-row"></div><div class="zd-skel-row"></div><div class="zd-skel-row"></div></div>';
        }
    }

    async function openDiscAnalyzerModal(isAutoOpen) {
        cancelOcrIdleTerminate();
        favSetCache = null;
        previousFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        buildShell();
        restoreShellInteractiveState();
        const wasVisible = modalEl.classList.contains('visible');
        modalEl.classList.add('visible');
        document.body.classList.add('modal-open', 'disc-modal-open');
        if (!wasVisible && !window.__zzzDiscStandalone && !isAutoOpen) {
            if (!window.history.state || !window.history.state.discModal) {
                window.history.pushState({ discModal: true }, '', window.location.href);
            }
        }
        if (!state.loaded) renderLoadingSkeleton();
        modalEl.focus({ preventScroll: true });
        try {
            await ensureDataLoaded();
            window.__zzzDiscOpening = false;
            renderAll(true);
            requestAnimationFrame(() => syncTopTabInk(true));
        } catch (err) {
            window.__zzzDiscOpening = false;
            console.error('[DiskScanner] Data load failed:', err);
            showToast('Erreur de chargement des données agents/disques', 'err');
        }
    }

    function closeDiscAnalyzerModal(opts) {
        const cfg = (opts && typeof opts === 'object') ? opts : {};
        closeMenuPortal(false);
        if (window.__zzzDiscStandalone) {
            window.location.href = './index.html';
            return;
        }
        if (!modalEl || !modalEl.classList.contains('visible')) return;

        modalEl.classList.remove('visible');
        document.body.classList.remove('disc-modal-open');
        window.__zzzDiscOpening = false;
        const otherOpen = Boolean(
            !document.getElementById('agentDetailModal')?.classList.contains('hidden')
            || !document.getElementById('factionModal')?.classList.contains('hidden')
        );
        if (!otherOpen) {
            document.body.classList.remove('modal-open');
            if (typeof window.syncPatchTimer === 'function') window.syncPatchTimer();
        }
        window.dispatchEvent(new Event('zzz:modal-closed'));
        scheduleOcrIdleTerminate();

        if (!cfg.fromPopstate && !cfg.skipHistoryBack && window.history.state && window.history.state.discModal) {
            window.__ignoreNextPopstate = true;
            window.history.back();
        }

        if (previousFocusEl && previousFocusEl.isConnected) {
            previousFocusEl.focus({ preventScroll: true });
        }
        previousFocusEl = null;
    }

    window.__realOpenDiscAnalyzerModal = openDiscAnalyzerModal;
    window.openDiscAnalyzerModal = openDiscAnalyzerModal;
    window.closeDiscAnalyzerModal = closeDiscAnalyzerModal;
    window.syncDiscAnalyzerLang = () => {
        sortedSetEntries = null;
        sortedSetLang = null;
        if (modalEl && modalEl.classList.contains('visible')) {
            closeMenuPortal(false);
            shellLang = null;
            state.lastHeroAgent = null;
            buildShell();
            restoreShellInteractiveState();
            invalidateRankCache();
            renderAll(false);
            requestAnimationFrame(() => syncTopTabInk(true));
        }
    };
})();