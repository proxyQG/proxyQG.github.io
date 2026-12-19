// gacha/gacha-builds.js - Réplique 1:1 du Menu Équipement Zenless Zone Zero (Sans Flash & Boutons Complets)
(function () {
    try {
        const BUILDS_I18N = {
            fr: {
                tabBuilds: "Builds",
                tabBadges: "Badges",
                noAgentsTitle: "Aucun Agent débloqué",
                noAgentsDesc: "Effectuez des Recherches de Signal dans l'onglet Invocations pour recruter votre premier Agent !",
                filterBtn: "Filtrer",
                dismantleBtn: "Démanteler",
                customDiscBtn: "Graver des disques",
                compareBtn: "Comparer",
                collapseBtn: "Réduire",
                recommendedBtn: "Recommandé",
                unequipAllBtn: "Tout déséquiper",
                equipAllBtn: "Tout équiper",
                removeBtn: "Retirer",
                replaceBtn: "Remplacer",
                equipBtn: "Équiper",
                enhanceBtn: "Renforcer",
                confirmUnequipBtn: "Confirmer ?",
                toastEquippedAll: "Build recommandé équipé",
                toastUnequippedAll: "Équipement retiré",
                toastEnhancedMax: "Disque amélioré au Niv. 15",
                toastDismantledOne: "Démantelé (+{g} ✦)",
                toastDismantledBatch: "×{n} démantelés (+{g} ✦)",
                toastLocked: "Disque verrouillé",
                toastUnlocked: "Disque déverrouillé",
                currentSelection: "Sélection actuelle",
                currentlyEquipped: "Équipé",
                subStats: "Stats de l'agent",
                subEquip: "Équipement",
                combatEval: "Évaluation de combat",
                piece2: "Ensemble de 2 pièces",
                piece4: "Ensemble de 4 pièces",
                mainStatLabel: "Stat principale",
                subStatsLabel: "Stats secondaires",
                setEffectsLabel: "Effets de l'ensemble",
                baseStatLabel: "Stat de base",
                advStatLabel: "Stat avancée",
                engineEffectLabel: "Effet de moteur-ampli",
                engineSpecIntro: "Les effets suivants sont appliqués pour les personnages de la spécialisation",
                filterAllSets: "Tous les Sets",
                allPartitions: "Toutes Partitions (I–VI)",
                slotOnly: "Partition [{s}] uniquement",
                emptyDiscList: "Aucun disque sur cette partition. Cliquez sur « Graver des disques » en haut à droite pour en graver.",
                emptyEngineList: "Aucun Moteur-Ampli possédé.",
                bardicTag: "BARDIC NEEDLE • MAGASIN DE MUSIQUE",
                bardicTitle: "Graver des Disques de Poussée",
                searchSetPlaceholder: "Rechercher un Set de Disques...",
                randomPartition: "Aléatoire (I–VI)",
                equipNow: "Équiper",
                equippedTag: "Équipé",
                badgesTitle: "Salle des Trophées : Séries & Factions",
                badgesSub: "Complétez les escouades de New Eridu et les défis d'accordage de disques pour gagner des Polychromes.",
                badgesUnlockedCount: "Badges : {u} / {t}",
                filterAllBadges: "Tous ({n})",
                filterMastery: "Maîtrise",
                filterSquads: "Escouades",
                claimBadge: "Récupérer",
                claimedBadge: "Obtenu",
                inProgress: "En cours",
                close: "Fermer",
                changeAgentBtn: "Changer",
                pickerTitle: "Sélectionner un Agent",
                pickerSub: "Choisissez l'Agent à équiper parmi vos {n} Agents débloqués.",
                pickerSearch: "Rechercher un Agent...",
                pickerAll: "Tous",
                pickerActive: "ACTIF",
                prevAgentTitle: "Agent précédent",
                nextAgentTitle: "Agent suivant",
                mobWheelHint: "Touchez un disque ou le moteur pour modifier",
                mobStoreShort: "Graver",
                mobStatsShort: "Stats",
                mobEquipShort: "Roue",
                mobEngineTitle: "Moteur-Ampli",
                mobSlotTitle: "Partition [{s}]",
                mobEffectToggle: "Effet",
                selectBtn: "Sélection",
                selectedCount: "Sélectionnés : {n}",
                selectLv0Btn: "Tout Niv. 0",
                deselectAllBtn: "Tout vider",
                dismantleConfirmBtn: "Démanteler ({n})",
                cantSelectDisc: "Verrouillé ou équipé : impossible à sélectionner",
                subBreakdownTitle: "Sous-stats des disques",
                usefulCountTag: "{n} utiles",
                showOtherSubs: "+{n} autres",
                hideOtherSubs: "Utiles seules",
                allDiscsBtn: "Aperçu",
                allDiscsShowBtn: "Détails des 6 disques",
                allDiscsHideBtn: "Masquer les disques",
                allDiscsModalTitle: "Vue d'ensemble des 6 Disques",
                allDiscsModalHint: "Cliquez sur un disque pour le modifier, ou sur une sous-stat pour la localiser.",
                emptySlotLbl: "Emplacement vide",
                noDiscsEquipped: "Aucun disque équipé sur cet Agent.",
                filterAllMains: "Toutes stats princ.",
                sortDiscLevel: "Tri : Niv. (15 → 0)",
                sortDiscScore: "Tri : Score Guide",
                sortDiscSubs: "Tri : Sous-stats utiles",
                sortDiscRecent: "Tri : Récents",
                resetFiltersBtn: "Réinit.",
                stats: {
                    "PV": "PV", "ATQ": "ATQ", "DÉF": "DÉF", "Impact": "Impact",
                    "Taux CRIT": "Taux CRIT", "Dégâts CRIT": "DGT CRIT",
                    "Maîtrise d'anomalie": "Maîtrise d'anomalie", "Adresse d'anomalie": "Adresse d'anomalie",
                    "Ratio de PÉN": "Taux de PÉN", "Régénération d'énergie": "Récup. d'énergie",
                    "DGT de Lacération": "DGT de Lacération", "Affûtage auto": "Accumulation auto. d'Affûtage",
                    "PV (flat)": "PV", "ATQ (flat)": "ATQ", "DÉF (flat)": "DÉF",
                    "PV%": "PV %", "ATQ%": "ATQ %", "DÉF%": "DÉF %", "PÉN (flat)": "PÉN",
                    "DGT Physique": "DGT Physique", "DGT Feu": "DGT Feu", "DGT Glace": "DGT Glace",
                    "DGT Électrique": "DGT Électrique", "DGT Éther": "DGT Éther", "DGT Vent": "DGT Vent"
                }
            },
            en: {
                tabBuilds: "Builds",
                tabBadges: "Badges",
                noAgentsTitle: "No Agents Unlocked Yet",
                noAgentsDesc: "Perform Signal Searches in the Summons tab to recruit your first Agent!",
                filterBtn: "Filter",
                dismantleBtn: "Dismantle",
                customDiscBtn: "Tune Discs",
                compareBtn: "Compare",
                collapseBtn: "Collapse",
                recommendedBtn: "Recommended",
                unequipAllBtn: "Unequip All",
                equipAllBtn: "Equip All",
                removeBtn: "Remove",
                replaceBtn: "Replace",
                equipBtn: "Equip",
                enhanceBtn: "Enhance",
                confirmUnequipBtn: "Confirm?",
                toastEquippedAll: "Recommended build equipped",
                toastUnequippedAll: "All equipment removed",
                toastEnhancedMax: "Disc upgraded to Lv. 15",
                toastDismantledOne: "Dismantled (+{g} ✦)",
                toastDismantledBatch: "×{n} dismantled (+{g} ✦)",
                toastLocked: "Disc locked",
                toastUnlocked: "Disc unlocked",
                currentSelection: "Current Selection",
                currentlyEquipped: "Equipped",
                subStats: "Agent Stats",
                subEquip: "Equipment",
                combatEval: "Combat Readiness",
                piece2: "2-Piece Set",
                piece4: "4-Piece Set",
                mainStatLabel: "Main Stat",
                subStatsLabel: "Sub-Stats",
                setEffectsLabel: "Set Effects",
                baseStatLabel: "Base Stat",
                advStatLabel: "Advanced Stat",
                engineEffectLabel: "W-Engine Effect",
                engineSpecIntro: "The following effects apply to characters with the specialty",
                filterAllSets: "All Sets",
                allPartitions: "All Partitions (I–VI)",
                slotOnly: "Partition [{s}] Only",
                emptyDiscList: "No Drive Discs in this partition. Click 'Tune Discs' at the top right to tune discs.",
                emptyEngineList: "No W-Engines owned.",
                bardicTag: "BARDIC NEEDLE • MUSIC STORE",
                bardicTitle: "Tune S-Rank Drive Discs",
                searchSetPlaceholder: "Search a Drive Disc Set...",
                randomPartition: "Random (I–VI)",
                equipNow: "Equip",
                equippedTag: "Equipped",
                badgesTitle: "Trophy Room: Series & Factions",
                badgesSub: "Complete New Eridu squads and Drive Disc tuning challenges to earn Polychrome rewards.",
                badgesUnlockedCount: "Badges: {u} / {t}",
                filterAllBadges: "All ({n})",
                filterMastery: "Mastery",
                filterSquads: "Squads",
                claimBadge: "Claim",
                claimedBadge: "Claimed",
                inProgress: "In Progress",
                close: "Close",
                changeAgentBtn: "Switch",
                pickerTitle: "Select an Agent",
                pickerSub: "Choose an Agent to customize from your {n} unlocked Agents.",
                pickerSearch: "Search an Agent...",
                pickerAll: "All",
                pickerActive: "ACTIVE",
                prevAgentTitle: "Previous Agent",
                nextAgentTitle: "Next Agent",
                mobWheelHint: "Tap a disc or W-Engine to edit",
                mobStoreShort: "Tune",
                mobStatsShort: "Stats",
                mobEquipShort: "Wheel",
                mobEngineTitle: "W-Engine",
                mobSlotTitle: "Partition [{s}]",
                mobEffectToggle: "Effect",
                selectBtn: "Select",
                selectedCount: "Selected: {n}",
                selectLv0Btn: "All Lv.0",
                deselectAllBtn: "Clear",
                dismantleConfirmBtn: "Dismantle ({n})",
                cantSelectDisc: "Locked or equipped: cannot select",
                subBreakdownTitle: "Drive Disc Sub-Stats",
                usefulCountTag: "{n} useful",
                showOtherSubs: "+{n} other",
                hideOtherSubs: "Useful only",
                allDiscsBtn: "Overview",
                allDiscsShowBtn: "All 6 Discs Details",
                allDiscsHideBtn: "Hide Discs",
                allDiscsModalTitle: "All 6 Drive Discs Overview",
                allDiscsModalHint: "Click any disc to edit its partition, or tap a sub-stat to highlight it.",
                emptySlotLbl: "Empty Slot",
                noDiscsEquipped: "No Drive Discs equipped on this Agent.",
                filterAllMains: "All Main Stats",
                sortDiscLevel: "Sort: Lv. (15 → 0)",
                sortDiscScore: "Sort: Guide Score",
                sortDiscSubs: "Sort: Useful Subs",
                sortDiscRecent: "Sort: Newest",
                resetFiltersBtn: "Reset",
                stats: {
                    "PV": "HP", "ATQ": "ATK", "DÉF": "DEF", "Impact": "Impact",
                    "Taux CRIT": "CRIT Rate", "Dégâts CRIT": "CRIT DMG",
                    "Maîtrise d'anomalie": "Anomaly Mastery", "Adresse d'anomalie": "Anomaly Proficiency",
                    "Ratio de PÉN": "PEN Ratio", "Régénération d'énergie": "Energy Regen",
                    "DGT de Lacération": "Laceration DMG", "Affûtage auto": "Auto Honing Accumulation",
                    "PV (flat)": "HP", "ATQ (flat)": "ATK", "DÉF (flat)": "DEF",
                    "PV%": "HP %", "ATQ%": "ATK %", "DÉF%": "DEF %", "PÉN (flat)": "PEN",
                    "DGT Physique": "Physical DMG", "DGT Feu": "Fire DMG", "DGT Glace": "Ice DMG",
                    "DGT Électrique": "Electric DMG", "DGT Éther": "Ether DMG", "DGT Vent": "Wind DMG"
                }
            }
        };

        const UI_SVGS = {
            funnel: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h18l-7 8v7l-4 2v-9L3 4z"/></svg>`,
            trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`,
            lock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
            lockMini: `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="3"/></svg>`,
            dismantle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><rect x="5" y="6" width="14" height="14" rx="2"/></svg>`,
            multiCheck: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
            discTune: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>`,
            agentStats: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="13" width="4.4" height="8.5" rx="1.4"/><rect x="9.8" y="8" width="4.4" height="13.5" rx="1.4"/><rect x="17.1" y="3" width="4.4" height="18.5" rx="1.4"/></svg>`,
            equipWheel: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7.8" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45"/><circle cx="12" cy="12" r="3.3"/><circle cx="8" cy="5.1" r="2.1"/><circle cx="16" cy="5.1" r="2.1"/><circle cx="20" cy="12" r="2.1"/><circle cx="16" cy="18.9" r="2.1"/><circle cx="8" cy="18.9" r="2.1"/><circle cx="4" cy="12" r="2.1"/></svg>`,
            compare: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="6.2" y1="9.5" x2="9.2" y2="9.5"/><line x1="6.2" y1="14" x2="9.2" y2="14"/><line x1="14.8" y1="9.5" x2="17.8" y2="9.5"/><line x1="14.8" y1="14" x2="17.8" y2="14"/></svg>`,
            recommend: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.5 6.3L21 10.8l-6.5 2.5L12 19.8l-2.5-6.5L3 10.8l6.5-2.5L12 2z"/><circle cx="19.2" cy="4.8" r="1.9"/></svg>`,
            chevLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
            chevRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`,
            chevDown: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
            moreDots: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>`,
            infoCircle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
            navBuilds: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/><line x1="3" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="21" y2="12"/></svg>`,
            navBadges: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>`,
            gridDiscs: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="8" r="2.7"/><circle cx="12" cy="8" r="2.7"/><circle cx="18.5" cy="8" r="2.7"/><circle cx="5.5" cy="16" r="2.7"/><circle cx="12" cy="16" r="2.7"/><circle cx="18.5" cy="16" r="2.7"/></svg>`,
            combat: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/></svg>`
        };

        function B() {
            const lang = window.ZZZGachaBridge?.getLang?.() || 'fr';
            return BUILDS_I18N[lang] || BUILDS_I18N.fr;
        }

        function tStat(statKey) {
            const dict = B().stats || {};
            return dict[statKey] || statKey;
        }

        function normText(str) {
            return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        }

        const ELEM_FR_MAP = {
            Physical: 'Physique', Fire: 'Feu', Ice: 'Glace', Frost: 'Givre',
            Electric: 'Électrique', Ether: 'Éther', Wind: 'Vent',
            Aurora: 'Lumen', Lumiflux: 'Lumen',
            HonedEdge: 'Lame affûtée', Honed_Edge: 'Lame affûtée', 'Honed Edge': 'Lame affûtée',
            Sepia: 'Sépia', Auric_Ink: 'Sépia', 'Auric Ink': 'Sépia',
            Genesis_Flare: 'Flambeau de la genèse', 'Genesis Flare': 'Flambeau de la genèse'
        };
        const ROLE_FR_MAP = {
            Attack: 'Attaque', Stun: 'Stun', Anomaly: 'Anomalie',
            Support: 'Soutien', Defense: 'Défense', Armorer: 'Forge', Rupture: 'Rupture'
        };
        function tElem(key) {
            const isEn = (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
            return isEn ? (key || '') : (ELEM_FR_MAP[key] || key || '');
        }
        function tRole(key) {
            const isEn = (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
            return isEn ? (key || '') : (ROLE_FR_MAP[key] || key || '');
        }

        // Supprime les {accolades} et [crochets] des textes JSON et met en valeur les chiffres/mots-clés comme en jeu
        function formatCleanDesc(rawText) {
            if (!rawText) return '';
            return String(rawText)
                .replace(/\[([^\]]+)\]/g, '<span style="color:#4ade80;font-weight:900;">$1</span>')
                .replace(/\{([^}]+)\}/g, '<span style="color:#fbbf24;font-weight:800;">$1</span>');
        }

        function extractMaxToken(rangeStr) {
            if (!rangeStr) return '';
            const parts = String(rangeStr).split(/\s*[-–—]\s*/);
            return (parts[parts.length - 1] || '').trim();
        }

        function parseEngineInfo(rawJson, itemObj, isLangEn, overclockIdx = 0) {
            const spec = (rawJson?.specialty || itemObj?.role || '').toLowerCase();
            const isArmorer = spec === 'armorer';
            const rank = rawJson?.rank || itemObj?.rank || 'A';

            const fallbackBase = isArmorer
                ? (rank === 'S' ? 446 : (rank === 'A' ? 356 : 280))
                : (rank === 'S' ? 713 : (rank === 'A' ? 594 : 475));

            const rawBaseMax = extractMaxToken(rawJson?.stats?.base || rawJson?.baseAtk);
            const baseVal = parseFloat(rawBaseMax.replace(',', '.')) || fallbackBase;
            const baseLabel = isArmorer
                ? (isLangEn ? 'Base DEF' : 'DÉF de base')
                : (isLangEn ? 'Base ATK' : 'ATQ de base');

            const fallbackAdvLabel = isArmorer ? tStat('DÉF%') : tStat('ATQ%');
            const fallbackAdvVal = isArmorer
                ? (rank === 'S' ? '48%' : (rank === 'A' ? '40%' : '32%'))
                : (rank === 'S' ? '30%' : (rank === 'A' ? '24%' : '18%'));

            let advLabel = '';
            let advValStr = '';
            if (rawJson?.stats?.advancedLabel) {
                advLabel = (isLangEn ? rawJson.stats.advancedLabel.en : rawJson.stats.advancedLabel.fr)
                    || rawJson.stats.advancedLabel.fr || rawJson.stats.advancedLabel.en || fallbackAdvLabel;
                advValStr = extractMaxToken(rawJson.stats.advanced) || fallbackAdvVal;
            } else {
                const legacySub = (isLangEn ? (rawJson?.subStat?.en || rawJson?.stat?.en) : (rawJson?.subStat?.fr || rawJson?.stat?.fr)) || '';
                const m = String(legacySub).match(/^(.*?)\s*([+]?\d+[.,]?\d*\s*%?)$/);
                advLabel = m ? m[1].trim() : fallbackAdvLabel;
                advValStr = m ? m[2].replace('+', '').trim() : fallbackAdvVal;
            }

            const advNum = parseFloat(String(advValStr).replace(',', '.')) || 0;
            const advStatKey = parseGuideStatKeys(advLabel)[0] || (isArmorer ? 'DÉF%' : 'ATQ%');

            const overclocks = Array.isArray(rawJson?.overclocks) ? rawJson.overclocks : [];
            let rawDesc = '';
            if (overclocks.length > 0) {
                const idx = Math.min(overclocks.length - 1, Math.max(0, overclockIdx));
                rawDesc = (isLangEn ? overclocks[idx]?.en : overclocks[idx]?.fr)
                    || overclocks[idx]?.fr || overclocks[idx]?.en || '';
            } else {
                rawDesc = (isLangEn ? (rawJson?.effect?.en || rawJson?.desc?.en) : (rawJson?.effect?.fr || rawJson?.desc?.fr)) || '';
            }

            return {
                isArmorer,
                baseLabel,
                baseVal: Math.round(baseVal),
                advLabel,
                advValStr,
                advNum,
                advStatKey,
                effectTitle: (isLangEn ? rawJson?.passiveName?.en : rawJson?.passiveName?.fr) || '',
                effectHTML: formatCleanDesc(rawDesc || (isLangEn ? "Increases the equipper's combat effectiveness." : "Augmente l'efficacité de combat du porteur."))
            };
        }

        let EXT_DATA = { loaded: false, guides: {}, discs: {}, engines: {}, agentStats: {} };
        const GUIDE_PROFILE_CACHE = new Map();

        async function fetchCachedExtJson(url, storageKey) {
            try {
                const cached = sessionStorage.getItem(storageKey);
                if (cached) {
                    const parsed = JSON.parse(cached);
                    if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
                        return parsed;
                    }
                }
            } catch (e) {
                try { sessionStorage.removeItem(storageKey); } catch (_) {}
            }
            try {
                const res = await fetch(url);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                if (data && typeof data === 'object' && Object.keys(data).length > 0) {
                    try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch (e) {}
                }
                return data || {};
            } catch (e) {
                return {};
            }
        }

        async function ensureExternalDataLoaded() {
            if (EXT_DATA.loaded) return;
            const bridge = window.ZZZGachaBridge;
            let shared = bridge?.getExtData?.();
            if ((!shared || !shared.loaded) && typeof bridge?.ensureExtData === 'function') {
                shared = await bridge.ensureExtData();
            }
            if (shared && shared.loaded) {
                EXT_DATA.guides = shared.guides;
                EXT_DATA.discs = shared.discs;
                EXT_DATA.engines = shared.engines;
                EXT_DATA.agentStats = shared.agentStats || {};
                EXT_DATA.loaded = true;
                GUIDE_PROFILE_CACHE.clear();
                return;
            }
            try {
                const [g, d, e, s] = await Promise.all([
                    fetchCachedExtJson('js/data/agent_database.json', 'zzz_agent_db'),
                    fetchCachedExtJson('js/data/discs.json', 'zzz_discs_db'),
                    fetchCachedExtJson('js/data/engines.json', 'zzz_engines_db'),
                    fetchCachedExtJson('js/data/agent_stats.json', 'zzz_agent_stats_db')
                ]);
                EXT_DATA.guides = g || {};
                EXT_DATA.discs = d || {};
                EXT_DATA.engines = e || {};
                EXT_DATA.agentStats = s || {};
                EXT_DATA.loaded = Object.keys(EXT_DATA.guides).length > 0
                    && Object.keys(EXT_DATA.discs).length > 0
                    && Object.keys(EXT_DATA.engines).length > 0;
                if (EXT_DATA.loaded) GUIDE_PROFILE_CACHE.clear();
            } catch (err) {
                console.warn('Erreur chargement données externes Builds:', err);
            }
        }
        function getAgentGuide(agentKey) {
            if (!agentKey) return null;
            return EXT_DATA.guides[agentKey]
                || (agentKey === 'Jane' ? EXT_DATA.guides['Jane Doe'] : null)
                || (agentKey === 'Jane Doe' ? EXT_DATA.guides['Jane'] : null)
                || null;
        }

        function parseGuideStatKeys(rawLabel) {
            if (!rawLabel) return [];
            const text = typeof rawLabel === 'object'
                ? (rawLabel.fr || rawLabel.en || '')
                : String(rawLabel);
            const str = text.toUpperCase();
            const parts = str.split(/[>/=,()/]+|\bOU\b|\bOR\b/).map(s => s.trim()).filter(Boolean);
            const res = [];

            parts.forEach(p => {
                if (p.includes('TAUX CRIT') || p.includes('CRIT RATE')) res.push('Taux CRIT');
                else if (p.includes('DGT CRIT') || p.includes('CRIT DMG') || p.includes('DÉGÂTS CRIT') || p.includes('DEGAT CRIT')) res.push('Dégâts CRIT');
                else if (p.includes('ADRESSE') || p.includes('ADRE.') || p.includes('PROFICIENCY')) res.push("Adresse d'anomalie");
                else if (p.includes('MAÎTRISE') || p.includes('MAITRISE') || p.includes('MAÎ.') || p.includes('MASTERY')) res.push("Maîtrise d'anomalie");
                else if (p.includes('ÉNERGIE') || p.includes('ENERGIE') || p.includes('ENERGY')) res.push("Régénération d'énergie");
                else if (p.includes('IMPACT')) res.push('Impact');
                else if ((p.includes('PÉN') || p.includes('PEN')) && (p.includes('FLAT') || (!p.includes('%') && !p.includes('TAUX') && !p.includes('RATIO')))) res.push('PÉN (flat)');
                else if (p.includes('PÉN') || p.includes('PEN')) res.push('Ratio de PÉN');
                else if (p.includes('PHYSIQUE') || p.includes('PHYSICAL')) res.push('DGT Physique');
                else if (p.includes('FEU') || p.includes('FIRE')) res.push('DGT Feu');
                else if (p.includes('GLACE') || p.includes('ICE')) res.push('DGT Glace');
                else if (p.includes('ÉLECTRIQUE') || p.includes('ELECTRIQUE') || p.includes('ELECTRIC')) res.push('DGT Électrique');
                else if (p.includes('ÉTHER') || p.includes('ETHER')) res.push('DGT Éther');
                else if (p.includes('VENT') || p.includes('WIND')) res.push('DGT Vent');
                else if ((p.includes('ATQ') || p.includes('ATK') || p.includes('ATTAQUE')) && p.includes('FLAT')) res.push('ATQ (flat)');
                else if (p.includes('ATQ') || p.includes('ATK') || p.includes('ATTAQUE')) res.push('ATQ%');
                else if ((p.includes('PV') || p.includes('HP')) && p.includes('FLAT')) res.push('PV (flat)');
                else if (p.includes('PV') || p.includes('HP')) res.push('PV%');
                else if ((p.includes('DÉF') || p.includes('DEF')) && p.includes('FLAT')) res.push('DÉF (flat)');
                else if (p.includes('DÉF') || p.includes('DEF')) res.push('DÉF%');
            });

            return [...new Set(res)];
        }

        const STAT_KEY_TO_GOAL_PROP = {
            'PV%': 'hp', 'PV (flat)': 'hp',
            'ATQ%': 'atk', 'ATQ (flat)': 'atk',
            'DÉF%': 'def', 'DÉF (flat)': 'def',
            'Impact': 'imp',
            'Taux CRIT': 'cr',
            'Dégâts CRIT': 'cd',
            "Maîtrise d'anomalie": 'am',
            "Adresse d'anomalie": 'ap',
            'Ratio de PÉN': 'pen',
            "Régénération d'énergie": 'er'
        };

        function parseGuideNumbers(rawVal) {
            const txt = typeof rawVal === 'object' ? (rawVal.fr || rawVal.en || '') : String(rawVal || '');
            if (!txt || txt.includes('...')) return [];
            const cleaned = txt
                .replace(/(\d)[\s\u00a0\u202f]+(\d{3})(?!\d)/g, '$1$2')
                .replace(/(\d),(\d{3})(?!\d)/g, '$1$2')
                .replace(/(\d),(\d)/g, '$1.$2');
            const matches = cleaned.match(/\d+(?:\.\d+)?/g);
            return matches ? matches.map(Number).filter(n => Number.isFinite(n) && n > 0) : [];
        }

        function parseGuideGoals(guide) {
            const goals = {};
            if (!guide || !Array.isArray(guide.stats)) return goals;
            guide.stats.forEach(st => {
                const rawVal = typeof st?.value === 'object' ? (st.value.fr || st.value.en || '') : String(st?.value || '');
                const rawNote = typeof st?.note === 'object' ? `${st.note.fr || ''} ${st.note.en || ''}` : String(st?.note || '');
                if (/\bbase\b/i.test(rawVal) || /ne pas viser|do not build/i.test(rawNote)) return;

                const nums = parseGuideNumbers(rawVal);
                if (nums.length === 0) return;

                const keys = parseGuideStatKeys(st.label);
                const normalizeVal = (prop, val) => (prop === 'er' && val > 10 && rawVal.includes('%'))
                    ? Number((1.2 * val / 100).toFixed(2))
                    : val;

                if (keys.length === 1) {
                    const prop = STAT_KEY_TO_GOAL_PROP[keys[0]];
                    if (prop && !goals[prop]) goals[prop] = normalizeVal(prop, nums[0]);
                } else if (keys.length >= 2) {
                    keys.forEach((k, idx) => {
                        const prop = STAT_KEY_TO_GOAL_PROP[k];
                        const val = nums[idx] ?? nums[0];
                        if (prop && val && !goals[prop]) goals[prop] = normalizeVal(prop, val);
                    });
                }
            });
            return goals;
        }

        function getGuideProfile(agentKey) {
            if (EXT_DATA.loaded && GUIDE_PROFILE_CACHE.has(agentKey)) {
                return GUIDE_PROFILE_CACHE.get(agentKey);
            }
            const g = getAgentGuide(agentKey);
            if (!g) return { sets: [], sets4: [], sets2: [], mainBySlot: { 4: [], 5: [], 6: [] }, subPrio: [], engines: [], goals: {} };

            const sets = (g.discs || []).filter(d => d.set1 && d.set2);
            const sets4 = [];
            const sets2 = [];
            sets.forEach(d => {
                if (d.set1 && !sets4.includes(d.set1)) sets4.push(d.set1);
                if (d.set2 && !sets2.includes(d.set2)) sets2.push(d.set2);
            });

            const mainBySlot = { 4: [], 5: [], 6: [] };
            (g.statPriority?.main || []).forEach(m => {
                const sl = parseInt(m.slot, 10);
                if (mainBySlot[sl]) {
                    parseGuideStatKeys(m.label).forEach(k => {
                        if (!mainBySlot[sl].includes(k)) mainBySlot[sl].push(k);
                    });
                }
            });

            const subPrio = [];
            (g.statPriority?.sub || []).forEach(s => {
                parseGuideStatKeys(s.label).forEach(k => {
                    if (!subPrio.includes(k)) subPrio.push(k);
                });
            });

            const engines = (g.engines || []).map(e => {
                const rawImg = (e.img || e.id || '').replace('.png', '').replace('.webp', '');
                return { rawImg, name: e.name };
            });

            const profile = { sets, sets4, sets2, mainBySlot, subPrio, engines, goals: parseGuideGoals(g) };
            if (EXT_DATA.loaded && agentKey) GUIDE_PROFILE_CACHE.set(agentKey, profile);
            return profile;
        }

        const MAIN_STAT_MAX_LV15 = {
            "PV (flat)": { val: 2200, isPct: false },
            "ATQ (flat)": { val: 316, isPct: false },
            "DÉF (flat)": { val: 184, isPct: false },
            "ATQ%": { val: 30.0, isPct: true },
            "PV%": { val: 30.0, isPct: true },
            "DÉF%": { val: 48.0, isPct: true },
            "Taux CRIT": { val: 24.0, isPct: true },
            "Dégâts CRIT": { val: 48.0, isPct: true },
            "Adresse d'anomalie": { val: 92, isPct: false },
            "Ratio de PÉN": { val: 24.0, isPct: true },
            "DGT Physique": { val: 30.0, isPct: true },
            "DGT Feu": { val: 30.0, isPct: true },
            "DGT Glace": { val: 30.0, isPct: true },
            "DGT Électrique": { val: 30.0, isPct: true },
            "DGT Éther": { val: 30.0, isPct: true },
            "DGT Vent": { val: 30.0, isPct: true },
            "Maîtrise d'anomalie": { val: 30.0, isPct: true },
            "Régénération d'énergie": { val: 60.0, isPct: true },
            "Impact": { val: 18.0, isPct: true }
        };

        const PARTITION_WEIGHTS = {
            1: { "PV (flat)": 1.0 },
            2: { "ATQ (flat)": 1.0 },
            3: { "DÉF (flat)": 1.0 },
            4: {
                "Adresse d'anomalie": 0.2105, "Taux CRIT": 0.1579, "Dégâts CRIT": 0.1579,
                "ATQ%": 0.1579, "PV%": 0.1579, "DÉF%": 0.1579
            },
            5: {
                "DGT Physique": 0.088, "DGT Feu": 0.088, "DGT Glace": 0.088, "DGT Électrique": 0.088,
                "DGT Éther": 0.088, "DGT Vent": 0.088, "Ratio de PÉN": 0.088, "ATQ%": 0.128, "PV%": 0.128, "DÉF%": 0.128
            },
            6: {
                "Maîtrise d'anomalie": 0.150, "Régénération d'énergie": 0.150, "Impact": 0.150,
                "ATQ%": 0.183, "PV%": 0.183, "DÉF%": 0.184
            }
        };

        const SUBSTAT_POOL = [
            { key: "PV (flat)", weight: 150, step: 112, isPct: false },
            { key: "ATQ (flat)", weight: 150, step: 19, isPct: false },
            { key: "DÉF (flat)", weight: 150, step: 15, isPct: false },
            { key: "PV%", weight: 100, step: 3.0, isPct: true },
            { key: "ATQ%", weight: 100, step: 3.0, isPct: true },
            { key: "DÉF%", weight: 100, step: 4.8, isPct: true },
            { key: "Adresse d'anomalie", weight: 100, step: 9, isPct: false },
            { key: "PÉN (flat)", weight: 100, step: 9, isPct: false },
            { key: "Taux CRIT", weight: 75, step: 2.4, isPct: true },
            { key: "Dégâts CRIT", weight: 75, step: 4.8, isPct: true }
        ];

        function drawWeightedKey(table) {
            const entries = Object.entries(table);
            const total = entries.reduce((acc, [, w]) => acc + w, 0);
            let r = Math.random() * total;
            for (const [k, w] of entries) {
                r -= w;
                if (r <= 0) return k;
            }
            return entries[entries.length - 1][0];
        }

        function drawSubstatFromPool(availablePool) {
            const totalWeight = availablePool.reduce((acc, s) => acc + s.weight, 0);
            let r = Math.random() * totalWeight;
            for (let i = 0; i < availablePool.length; i++) {
                r -= availablePool[i].weight;
                if (r <= 0) {
                    const picked = availablePool.splice(i, 1)[0];
                    return { key: picked.key, step: picked.step, isPct: picked.isPct, upgrades: 0 };
                }
            }
            const last = availablePool.pop();
            return { key: last.key, step: last.step, isPct: last.isPct, upgrades: 0 };
        }

        function upgradeDiscOneStep(disc) {
            if (!disc || disc.level >= 15) return false;
            disc.level = Math.min(15, disc.level + 3);

            if (!disc.isFourLiner && disc.level === 3 && disc.substats.length < 4) {
                const usedKeys = new Set([disc.mainStat, ...disc.substats.map(s => s.key)]);
                const remaining = SUBSTAT_POOL.filter(s => !usedKeys.has(s.key)).map(s => ({ ...s }));
                if (remaining.length > 0) {
                    disc.substats.push(drawSubstatFromPool(remaining));
                }
                return true;
            }

            if (disc.substats.length > 0) {
                const lineIdx = Math.floor(Math.random() * disc.substats.length);
                disc.substats[lineIdx].upgrades = (disc.substats[lineIdx].upgrades || 0) + 1;
            }
            return true;
        }

        function fmtDec(val, decimals = 1, isEn = false) {
            const str = Number(val).toFixed(decimals);
            return isEn ? str : str.replace('.', ',');
        }

        function formatMainStatValue(mainStatKey, level) {
            const isEn = (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
            const cfg = MAIN_STAT_MAX_LV15[mainStatKey] || { val: 30, isPct: true };
            const scaled = cfg.val * (0.25 + 0.75 * (level / 15));
            if (!cfg.isPct) return `${Math.round(scaled)}`;
            const clean = scaled.toFixed(1).replace('.0', '');
            return `${isEn ? clean : clean.replace('.', ',')} %`;
        }

        function formatSubstatValue(sub) {
            const isEn = (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
            const totalUnits = 1 + (sub.upgrades || 0);
            const raw = totalUnits * sub.step;
            if (!sub.isPct) return `${Math.round(raw)}`;
            const clean = raw.toFixed(1).replace('.0', '');
            return `${isEn ? clean : clean.replace('.', ',')} %`;
        }

        const ELEM_ICON_MAP = {
            Physical: 'physique.webp', Fire: 'feu.webp', Ice: 'Ice.webp', Frost: 'Frost.webp',
            Electric: 'electrique.webp', Ether: 'Ether.webp', Wind: 'Vent.webp',
            Aurora: 'Lumiflux.webp', Lumiflux: 'Lumiflux.webp',
            HonedEdge: 'Honed_Edge.webp', Honed_Edge: 'Honed_Edge.webp', 'Honed Edge': 'Honed_Edge.webp',
            Sepia: 'Auric_Ink.webp', Auric_Ink: 'Auric_Ink.webp', 'Auric Ink': 'Auric_Ink.webp',
            'Genesis Flare': 'Genesis_Flare.webp', Genesis_Flare: 'Genesis_Flare.webp'
        };

        function getEngineOwnersList(st, engineKey) {
            if (!engineKey || !st.buildSystem?.agentBuilds) return [];
            const owners = [];
            for (const [agKey, ab] of Object.entries(st.buildSystem.agentBuilds)) {
                if (ab && ab.engineKey === engineKey) owners.push(agKey);
            }
            return owners;
        }

        let sanitizedBuildStateRef = null;
        function ensureBuildState(st) {
            if (!st.buildSystem) {
                st.buildSystem = { craftedDiscs: [], agentBuilds: {}, usedGachaDiscs: {}, bonusGachaDiscs: {}, claimedBadges: {} };
            }
            if (!st.buildSystem.usedGachaDiscs) st.buildSystem.usedGachaDiscs = {};
            if (!st.buildSystem.bonusGachaDiscs) st.buildSystem.bonusGachaDiscs = {};
            if (!st.buildSystem.agentBuilds) st.buildSystem.agentBuilds = {};
            if (!st.buildSystem.claimedBadges) st.buildSystem.claimedBadges = {};
            if (!Array.isArray(st.buildSystem.craftedDiscs)) st.buildSystem.craftedDiscs = [];

            if (sanitizedBuildStateRef === st.buildSystem) return st.buildSystem;
            sanitizedBuildStateRef = st.buildSystem;

            const seenDiscUids = new Set();
            const validUids = new Set(st.buildSystem.craftedDiscs.map(d => d.uid));
            const engineUsedCounts = {};

            Object.values(st.buildSystem.agentBuilds).forEach(ab => {
                if (!ab) return;
                if (ab.discs) {
                    for (let s = 1; s <= 6; s++) {
                        const uid = ab.discs[s];
                        if (!uid) continue;
                        if (!validUids.has(uid) || seenDiscUids.has(uid)) {
                            ab.discs[s] = null;
                        } else {
                            seenDiscUids.add(uid);
                        }
                    }
                }
                if (ab.engineKey) {
                    const ownedCount = st.inventory?.[`engine_${ab.engineKey}`]?.count || 0;
                    const used = engineUsedCounts[ab.engineKey] || 0;
                    if (used >= ownedCount) {
                        ab.engineKey = null;
                    } else {
                        engineUsedCounts[ab.engineKey] = used + 1;
                    }
                }
            });

            return st.buildSystem;
        }

        function getOrInitAgentBuild(st, agentKey) {
            if (!st.buildSystem) ensureBuildState(st);
            if (!st.buildSystem.agentBuilds[agentKey]) {
                st.buildSystem.agentBuilds[agentKey] = {
                    engineKey: null,
                    discs: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null }
                };
            }
            return st.buildSystem.agentBuilds[agentKey];
        }

        function getDiscOwner(st, discUid) {
            if (!discUid || !st.buildSystem?.agentBuilds) return null;
            for (const [agKey, ab] of Object.entries(st.buildSystem.agentBuilds)) {
                for (let s = 1; s <= 6; s++) {
                    if (ab.discs && ab.discs[s] === discUid) return agKey;
                }
            }
            return null;
        }

        function buildDiscOwnerMap(st) {
            const map = new Map();
            const builds = st.buildSystem?.agentBuilds;
            if (!builds) return map;
            for (const [agKey, ab] of Object.entries(builds)) {
                if (!ab?.discs) continue;
                for (let s = 1; s <= 6; s++) {
                    const uid = ab.discs[s];
                    if (uid) map.set(uid, agKey);
                }
            }
            return map;
        }

        function buildEngineOwnersMap(st) {
            const map = new Map();
            const builds = st.buildSystem?.agentBuilds;
            if (!builds) return map;
            for (const [agKey, ab] of Object.entries(builds)) {
                if (!ab?.engineKey) continue;
                let list = map.get(ab.engineKey);
                if (!list) {
                    list = [];
                    map.set(ab.engineKey, list);
                }
                list.push(agKey);
            }
            return map;
        }

        let catalogCacheRef = null;
        let catalogDiscMap = new Map();
        function ensureCatalogDiscMap(pool) {
            if (catalogCacheRef === pool.allCatalog && catalogDiscMap.size > 0) return;
            catalogCacheRef = pool.allCatalog;
            catalogDiscMap = new Map();
            for (const item of pool.allCatalog) {
                if (item.type === 'disc') catalogDiscMap.set(item.rawKey, item);
            }
        }

        let BUILD_MEMO = { ts: -1, lang: '', ext: false, discByUid: null, discOwnerMap: null, engineOwnersMap: null, ownedAgents: null, freeTotal: -1, statsByAgent: new Map() };
        function getBuildMemo(st, lang) {
            const ts = st.updatedAt || 0;
            if (BUILD_MEMO.ts !== ts || BUILD_MEMO.lang !== lang || BUILD_MEMO.ext !== EXT_DATA.loaded) {
                const bs = ensureBuildState(st);
                BUILD_MEMO = {
                    ts,
                    lang,
                    ext: EXT_DATA.loaded,
                    discByUid: new Map(bs.craftedDiscs.map(d => [d.uid, d])),
                    discOwnerMap: buildDiscOwnerMap(st),
                    engineOwnersMap: buildEngineOwnersMap(st),
                    ownedAgents: null,
                    freeTotal: -1,
                    statsByAgent: new Map()
                };
            }
            return BUILD_MEMO;
        }

        function equipDiscUnique(st, targetAgentKey, slotNum, discUid) {
            const bs = ensureBuildState(st);
            Object.entries(bs.agentBuilds).forEach(([, ab]) => {
                for (let s = 1; s <= 6; s++) {
                    if (ab.discs && ab.discs[s] === discUid) ab.discs[s] = null;
                }
            });
            const targetAb = getOrInitAgentBuild(st, targetAgentKey);
            targetAb.discs[slotNum] = discUid;
        }

        function equipEngineUnique(st, targetAgentKey, engineKey) {
            const bs = ensureBuildState(st);
            const totalOwned = st.inventory?.[`engine_${engineKey}`]?.count || 0;
            if (totalOwned <= 0) return;

            const otherOwners = getEngineOwnersList(st, engineKey).filter(k => k !== targetAgentKey);
            if (otherOwners.length >= totalOwned && otherOwners[0]) {
                bs.agentBuilds[otherOwners[0]].engineKey = null;
            }
            const targetAb = getOrInitAgentBuild(st, targetAgentKey);
            targetAb.engineKey = engineKey;
        }

        function getFreeGachaDiscCount(st, setKey = null) {
            const bs = ensureBuildState(st);
            const inv = st.inventory || {};
            const bonusMap = bs.bonusGachaDiscs || {};
            const usedMap = bs.usedGachaDiscs || {};
            if (setKey) {
                const pulled = inv[`disc_${setKey}`]?.count || 0;
                const bonus = bonusMap[setKey] || 0;
                const used = usedMap[setKey] || 0;
                return Math.max(0, pulled + bonus - used);
            }
            const seen = new Set();
            let total = 0;
            Object.entries(inv).forEach(([, it]) => {
                if (it.type === 'disc') {
                    seen.add(it.rawKey);
                    total += Math.max(0, (it.count || 0) + (bonusMap[it.rawKey] || 0) - (usedMap[it.rawKey] || 0));
                }
            });
            Object.keys(bonusMap).forEach(k => {
                if (!seen.has(k)) {
                    total += Math.max(0, (bonusMap[k] || 0) - (usedMap[k] || 0));
                }
            });
            return total;
        }

        function calcDiscDismantleGain(disc) {
            if (!disc) return 0;
            const steps = Math.floor((disc.level || 0) / 3);
            return 5 + Math.round(steps * 4 * 0.8);
        }

        function scoreDiscForAgent(disc, agentKey) {
            if (!disc) return 0;
            const prof = getGuideProfile(agentKey);
            let score = (disc.level || 0) * 2 + (disc.isFourLiner ? 8 : 0);

            if (prof.sets4.includes(disc.setKey)) score += 45;
            else if (prof.sets2.includes(disc.setKey)) score += 38;

            if (disc.slot >= 4) {
                const recMains = prof.mainBySlot[disc.slot] || [];
                const mIdx = recMains.indexOf(disc.mainStat);
                if (mIdx === 0) score += 110;
                else if (mIdx === 1) score += 85;
                else if (mIdx >= 2) score += 65;
            }

            (disc.substats || []).forEach(sub => {
                const sIdx = prof.subPrio.indexOf(sub.key);
                const rolls = 1 + (sub.upgrades || 0);
                if (sIdx === 0) score += rolls * 24;
                else if (sIdx === 1 || sIdx === 2) score += rolls * 18;
                else if (sIdx >= 3) score += rolls * 12;
            });

            return score;
        }

        function countDiscUsefulSubs(disc, agentKey) {
            if (!disc || !Array.isArray(disc.substats)) return 0;
            const prof = getGuideProfile(agentKey);
            const subPool = prof.subPrio || [];
            if (subPool.length === 0) return 0;
            return disc.substats.reduce((acc, s) => acc + (subPool.includes(s.key) ? (1 + (s.upgrades || 0)) : 0), 0);
        }

        // ========================================================
        // 5. ÉQUIPEMENT RECOMMANDÉ AUTO V3 (REPLI 4P + VRAI BONUS 2P)
        // ========================================================
        function autoEquipFromGuide(st, pool, agent) {
            const bs = ensureBuildState(st);
            const prof = getGuideProfile(agent.rawKey);

            const ownedEngines = pool.allCatalog.filter(i => {
                if (i.type !== 'engine') return false;
                const totalOwned = st.inventory[i.id]?.count || 0;
                if (totalOwned <= 0) return false;
                const otherOwners = getEngineOwnersList(st, i.rawKey).filter(k => k !== agent.rawKey);
                return otherOwners.length < totalOwned;
            });

            let chosenEngine = null;
            for (const recEng of prof.engines) {
                const match = ownedEngines.find(e =>
                    (recEng.rawImg && e.rawKey.toLowerCase() === recEng.rawImg.toLowerCase())
                    || (recEng.name && e.rawKey.toLowerCase() === recEng.name.toLowerCase())
                    || (recEng.rawImg && e.img.toLowerCase().includes(recEng.rawImg.toLowerCase()))
                );
                if (match) {
                    chosenEngine = match;
                    break;
                }
            }
            if (!chosenEngine && ownedEngines.length > 0) {
                const roleMatches = ownedEngines.filter(e => (e.role || '').toLowerCase() === (agent.role || '').toLowerCase());
                const listToPick = roleMatches.length > 0 ? roleMatches : ownedEngines;
                const rW = { S: 0, A: 1, B: 2 };
                listToPick.sort((a, b) => (rW[a.rank] ?? 9) - (rW[b.rank] ?? 9));
                chosenEngine = listToPick[0];
            }
            if (chosenEngine) {
                equipEngineUnique(st, agent.rawKey, chosenEngine.rawKey);
            }

            const availBySlot = {};
            for (let s = 1; s <= 6; s++) {
                availBySlot[s] = bs.craftedDiscs.filter(d => {
                    if (d.slot !== s) return false;
                    const owner = getDiscOwner(st, d.uid);
                    return !owner || owner === agent.rawKey;
                });
                availBySlot[s].sort((a, b) => scoreDiscForAgent(b, agent.rawKey) - scoreDiscForAgent(a, agent.rawKey));
            }

            const chosenBySlot = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null };
            let used4PSet = null;

            // 1. Teste les sets 4P recommandés du guide dans l'ordre jusqu'à trouver 4 partitions disponibles
            for (const candidate4P of prof.sets4) {
                const paired2P = prof.sets.find(cb => cb.set1 === candidate4P)?.set2 || prof.sets2[0] || null;
                const slotsWith4P = [1, 2, 3, 4, 5, 6].map(s => ({
                    slot: s,
                    best4P: availBySlot[s].find(d => d.setKey === candidate4P) || null,
                    best2P: paired2P ? (availBySlot[s].find(d => d.setKey === paired2P) || null) : null
                })).filter(x => x.best4P !== null);

                if (slotsWith4P.length >= 4) {
                    slotsWith4P.sort((a, b) => {
                        const scoreA = scoreDiscForAgent(a.best4P, agent.rawKey) - (a.best2P ? scoreDiscForAgent(a.best2P, agent.rawKey) : 0);
                        const scoreB = scoreDiscForAgent(b.best4P, agent.rawKey) - (b.best2P ? scoreDiscForAgent(b.best2P, agent.rawKey) : 0);
                        return scoreB - scoreA;
                    });
                    slotsWith4P.slice(0, 4).forEach(x => {
                        chosenBySlot[x.slot] = x.best4P;
                    });
                    used4PSet = candidate4P;
                    break;
                }
            }

            // 2. Complète les slots restants avec un vrai bonus 2P (vérifie qu'au moins 2 partitions existent)
            const remSlots = [1, 2, 3, 4, 5, 6].filter(s => !chosenBySlot[s]);
            if (remSlots.length >= 2) {
                const paired2P = used4PSet ? (prof.sets.find(cb => cb.set1 === used4PSet)?.set2 || null) : null;
                const rec2PCandidates = [...new Set([paired2P, ...prof.sets2].filter(k => k && k !== used4PSet))];

                let picked2PPair = null;
                for (const c2P of rec2PCandidates) {
                    const hits = remSlots.map(s => {
                        const d2 = availBySlot[s].find(d => d.setKey === c2P) || null;
                        const dAny = availBySlot[s][0] || null;
                        return { slot: s, disc: d2, delta: d2 && dAny ? (scoreDiscForAgent(d2, agent.rawKey) - scoreDiscForAgent(dAny, agent.rawKey)) : -999 };
                    }).filter(x => x.disc !== null);

                    if (hits.length >= 2) {
                        hits.sort((a, b) => b.delta - a.delta);
                        picked2PPair = hits.slice(0, 2);
                        break;
                    }
                }

                if (picked2PPair) {
                    picked2PPair.forEach(x => { chosenBySlot[x.slot] = x.disc; });
                }
            }

            // 3. Remplit tout slot encore vide avec le meilleur disque disponible
            for (let s = 1; s <= 6; s++) {
                if (!chosenBySlot[s] && availBySlot[s][0]) {
                    chosenBySlot[s] = availBySlot[s][0];
                }
                if (chosenBySlot[s]) {
                    equipDiscUnique(st, agent.rawKey, s, chosenBySlot[s].uid);
                }
            }
        }

        // ========================================================
        // 6. CALCUL STATISTIQUE & ÉVALUATION
        // ========================================================
        const ROLE_BASE_STATS = {
            Attack:  { hp: 7650, atk: 915, def: 605, imp: 92,  cr: 5.0, cd: 50.0, am: 92,  ap: 95,  pen: 0, er: 1.2, rec: ['Taux CRIT', 'Dégâts CRIT', 'ATQ%'], goals: { atk: 2600, cr: 65, cd: 135 } },
            Anomaly: { hp: 7800, atk: 885, def: 612, imp: 86,  cr: 5.0, cd: 50.0, am: 148, ap: 118, pen: 0, er: 1.2, rec: ["Adresse d'anomalie", 'ATQ%'], goals: { ap: 360, atk: 2450, am: 175 } },
            Stun:    { hp: 8250, atk: 790, def: 650, imp: 136, cr: 5.0, cd: 50.0, am: 90,  ap: 90,  pen: 0, er: 1.2, rec: ['Impact', 'Taux CRIT', 'ATQ%'], goals: { imp: 162, atk: 2050, cr: 52 } },
            Support: { hp: 8400, atk: 810, def: 660, imp: 90,  cr: 5.0, cd: 50.0, am: 94,  ap: 96,  pen: 0, er: 1.4, rec: ["Régénération d'énergie", 'ATQ%', 'PV%'], goals: { er: 2.2, atk: 2250, hp: 9600 } },
            Defense: { hp: 9100, atk: 740, def: 780, imp: 110, cr: 5.0, cd: 50.0, am: 90,  ap: 90,  pen: 0, er: 1.2, rec: ['DÉF%', 'PV%', 'Impact'], goals: { def: 1700, hp: 10800, imp: 125 } },
            Rupture: { hp: 8100, atk: 895, def: 620, imp: 98,  cr: 5.0, cd: 50.0, am: 96,  ap: 98,  pen: 8, er: 1.2, rec: ['Taux CRIT', 'Dégâts CRIT', 'PV%', 'ATQ%'], goals: { cr: 62, cd: 135, atk: 2450 } },
            Armorer: { hp: 8300, atk: 760, def: 790, imp: 105, cr: 5.0, cd: 50.0, am: 95,  ap: 95,  pen: 0, er: 1.2, rec: ['Taux CRIT', 'DÉF%', 'Dégâts CRIT'], goals: { def: 2000, cr: 65, cd: 100 } }
        };

        const AGENT_ELEM_DMG_KEY = {
            Physical: 'DGT Physique', HonedEdge: 'DGT Physique', Honed_Edge: 'DGT Physique', 'Honed Edge': 'DGT Physique',
            Fire: 'DGT Feu', Genesis_Flare: 'DGT Feu', 'Genesis Flare': 'DGT Feu',
            Ice: 'DGT Glace', Frost: 'DGT Glace',
            Electric: 'DGT Électrique',
            Ether: 'DGT Éther', Sepia: 'DGT Éther', Auric_Ink: 'DGT Éther', 'Auric Ink': 'DGT Éther',
            Wind: 'DGT Vent'
        };

        const ELEM_DMG_ICONS = {
            'DGT Physique': 'physique.webp',
            'DGT Feu': 'feu.webp',
            'DGT Glace': 'Ice.webp',
            'DGT Électrique': 'electrique.webp',
            'DGT Éther': 'Ether.webp',
            'DGT Vent': 'Vent.webp'
        };

        function computeAgentStats(st, pool, agentMeta, skipSanitize = false, discByUid = null) {
            const bs = skipSanitize ? (st.buildSystem || { craftedDiscs: [], agentBuilds: {} }) : ensureBuildState(st);
            const ab = skipSanitize
                ? (bs.agentBuilds?.[agentMeta.rawKey] || { engineKey: null, discs: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null } })
                : getOrInitAgentBuild(st, agentMeta.rawKey);
            const roleDefaults = ROLE_BASE_STATS[agentMeta.role] || ROLE_BASE_STATS.Attack;
            const exactStats = EXT_DATA.agentStats?.[agentMeta.rawKey]
                || (agentMeta.rawKey === 'Jane' ? EXT_DATA.agentStats?.['Jane Doe'] : null)
                || null;
            const base = exactStats
                ? { ...roleDefaults, ...exactStats, rec: roleDefaults.rec, goals: roleDefaults.goals }
                : { ...roleDefaults };
            const prof = getGuideProfile(agentMeta.rawKey);
            const recSubList = prof.subPrio.length > 0 ? prof.subPrio : base.rec;

            const ownedCopies = st.inventory[`agent_${agentMeta.rawKey}`]?.count || 1;
            const mindscape = Math.min(6, Math.max(0, ownedCopies - 1));
            const overclockLvl = Math.max(0, ownedCopies - 7);

            let engineAtkFlat = 0;
            let engineDefFlat = 0;
            let engineAdvStatKey = null;
            let engineAdvNum = 0;
            let isGuideEngine = false;
            let engRank = null;
            if (ab.engineKey) {
                const engObj = pool.allCatalog.find(i => i.type === 'engine' && i.rawKey === ab.engineKey);
                if (engObj) {
                    engRank = engObj.rank;
                    const parsedEng = parseEngineInfo(EXT_DATA.engines[engObj.rawKey], engObj, false, 0);
                    if (parsedEng.isArmorer) engineDefFlat = parsedEng.baseVal;
                    else engineAtkFlat = parsedEng.baseVal;
                    engineAdvStatKey = parsedEng.advStatKey;
                    engineAdvNum = parsedEng.advNum;
                    isGuideEngine = prof.engines.some(re =>
                        (re.rawImg && engObj.rawKey.toLowerCase() === re.rawImg.toLowerCase())
                        || (re.name && engObj.rawKey.toLowerCase() === re.name.toLowerCase())
                        || (re.rawImg && engObj.img.toLowerCase().includes(re.rawImg.toLowerCase()))
                    );
                }
            }

            const baseHp = base.hp;
            const baseAtk = base.atk + engineAtkFlat;
            const baseDef = base.def + engineDefFlat;

            let hpPct = 0, hpFlat = 0;
            let atkPct = 0, atkFlat = 0;
            let defPct = 0, defFlat = 0;
            let cr = base.cr, cd = base.cd;
            let ap = base.ap, amPct = 0, impPct = 0, erPct = 0, penPct = base.pen;
            let effectiveSubRolls = 0;
            let totalSubRolls = 0;
            let totalDiscLevels = 0;
            let matchingMainStats = 0;
            const substatMap = {};

            const setCounts = {};
            const elemDmgMap = {
                'DGT Physique': 0, 'DGT Feu': 0, 'DGT Glace': 0,
                'DGT Électrique': 0, 'DGT Éther': 0, 'DGT Vent': 0
            };

            function addStatContribution(statKey, amount) {
                if (statKey === 'PV (flat)') hpFlat += amount;
                else if (statKey === 'ATQ (flat)') atkFlat += amount;
                else if (statKey === 'DÉF (flat)') defFlat += amount;
                else if (statKey === 'PV%') hpPct += amount;
                else if (statKey === 'ATQ%') atkPct += amount;
                else if (statKey === 'DÉF%') defPct += amount;
                else if (statKey === 'Taux CRIT') cr += amount;
                else if (statKey === 'Dégâts CRIT') cd += amount;
                else if (statKey === "Adresse d'anomalie") ap += amount;
                else if (statKey === 'Ratio de PÉN') penPct += amount;
                else if (statKey === "Maîtrise d'anomalie") amPct += amount;
                else if (statKey === "Régénération d'énergie") erPct += amount;
                else if (statKey === 'Impact') impPct += amount;
                else if (Object.prototype.hasOwnProperty.call(elemDmgMap, statKey)) elemDmgMap[statKey] += amount;
            }

            if (engineAdvStatKey && engineAdvNum > 0) {
                addStatContribution(engineAdvStatKey, engineAdvNum);
            }

            for (let slot = 1; slot <= 6; slot++) {
                const uid = ab.discs[slot];
                if (!uid) continue;
                const d = discByUid ? discByUid.get(uid) : bs.craftedDiscs.find(x => x.uid === uid);
                if (!d) continue;

                totalDiscLevels += (d.level || 0);
                setCounts[d.setKey] = (setCounts[d.setKey] || 0) + 1;

                if (slot >= 4) {
                    const recMains = prof.mainBySlot[slot] || [];
                    if (recMains.length === 0 || recMains.includes(d.mainStat)) {
                        matchingMainStats += 1;
                    }
                }

                const mCfg = MAIN_STAT_MAX_LV15[d.mainStat];
                if (mCfg) {
                    const mVal = mCfg.val * (0.25 + 0.75 * (d.level / 15));
                    addStatContribution(d.mainStat, mVal);
                }

                (d.substats || []).forEach(sub => {
                    const units = 1 + (sub.upgrades || 0);
                    const totalVal = units * sub.step;
                    addStatContribution(sub.key, totalVal);
                    totalSubRolls += units;
                    const isRec = recSubList.includes(sub.key);
                    if (isRec) {
                        effectiveSubRolls += units;
                    }
                    if (!substatMap[sub.key]) {
                        substatMap[sub.key] = {
                            key: sub.key,
                            rolls: 0,
                            upgrades: 0,
                            value: 0,
                            isPct: !!sub.isPct,
                            isRec,
                            slots: []
                        };
                    }
                    substatMap[sub.key].rolls += units;
                    substatMap[sub.key].upgrades += (sub.upgrades || 0);
                    substatMap[sub.key].value += totalVal;
                    if (!substatMap[sub.key].slots.includes(slot)) {
                        substatMap[sub.key].slots.push(slot);
                    }
                });
            }

            const substatBreakdown = Object.values(substatMap).sort((a, b) => {
                if (a.isRec !== b.isRec) return a.isRec ? -1 : 1;
                if (b.rolls !== a.rolls) return b.rolls - a.rolls;
                const ia = recSubList.indexOf(a.key);
                const ib = recSubList.indexOf(b.key);
                if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
                return a.key.localeCompare(b.key);
            });

            // Application réelle des bonus de sets 2-pièces actifs
            Object.entries(setCounts).forEach(([setKey, count]) => {
                if (count < 2) return;
                const dJson = EXT_DATA.discs[setKey];
                const raw2p = String(dJson?.twoPiece?.en || dJson?.twoPiece?.fr || '').replace(/[\[\]{}]/g, '');
                if (!raw2p) return;
                const valMatch = raw2p.match(/\+?\s*(\d+(?:[.,]\d+)?)\s*(%?)/);
                const val = valMatch ? parseFloat(valMatch[1].replace(',', '.')) : 0;
                if (!val) return;
                const up = raw2p.toUpperCase();
                if (up.includes('CRIT RATE') || up.includes('TAUX CRIT')) addStatContribution('Taux CRIT', val);
                else if (up.includes('CRIT DMG') || up.includes('DGT CRIT')) addStatContribution('Dégâts CRIT', val);
                else if (up.includes('ANOMALY PROFICIENCY') || up.includes("ADRESSE D'ANOMALIE")) addStatContribution("Adresse d'anomalie", val);
                else if (up.includes('ANOMALY MASTERY') || up.includes("MAÎTRISE D'ANOMALIE")) addStatContribution("Maîtrise d'anomalie", val);
                else if (up.includes('ENERGY REGEN') || up.includes("ÉNERGIE") || up.includes("ENERGIE")) addStatContribution("Régénération d'énergie", val);
                else if (up.includes('PEN RATIO') || up.includes('TAUX DE PÉN') || up.includes('TAUX DE PEN')) addStatContribution('Ratio de PÉN', val);
                else if (up.includes('IMPACT')) addStatContribution('Impact', val);
                else if (up.includes('PHYSICAL DMG') || up.includes('DGT PHYSIQUES')) addStatContribution('DGT Physique', val);
                else if (up.includes('FIRE DMG') || up.includes('DGT DE FEU')) addStatContribution('DGT Feu', val);
                else if (up.includes('ICE DMG') || up.includes('DGT DE GLACE')) addStatContribution('DGT Glace', val);
                else if (up.includes('ELECTRIC DMG') || up.includes('DGT ÉLECTRIQUES')) addStatContribution('DGT Électrique', val);
                else if (up.includes('ETHER DMG') || up.includes("DGT D'ÉTHER")) addStatContribution('DGT Éther', val);
                else if (up.includes('WIND DMG') || up.includes('DGT DE VENT')) addStatContribution('DGT Vent', val);
                else if (/\bATK\b|\bATQ\b/.test(up) && valMatch[2] === '%') addStatContribution('ATQ%', val);
                else if (/\bDEF\b|\bDÉF\b/.test(up) && valMatch[2] === '%') addStatContribution('DÉF%', val);
                else if (/\bHP\b|\bPV\b/.test(up) && valMatch[2] === '%') addStatContribution('PV%', val);
            });

            // Passif principal Forge (Dame de l'Aurore, Claret) : +0,35 % Taux CRIT initial par 1 % de DGT CRIT initial
            const isArmorer = agentMeta.role === 'Armorer';
            const armorerCritBonus = isArmorer ? (cd * 0.35) : 0;
            if (armorerCritBonus > 0) {
                cr += armorerCritBonus;
            }

            const overclockMult = 1 + Math.min(0.20, overclockLvl * 0.02);

            const finalHp = Math.round(((baseHp * (1 + hpPct / 100)) + hpFlat) * overclockMult);
            const finalAtk = Math.round(((baseAtk * (1 + atkPct / 100)) + atkFlat) * overclockMult);
            const finalDef = Math.round(((baseDef * (1 + defPct / 100)) + defFlat) * overclockMult);
            const finalImp = Math.round(base.imp * (1 + impPct / 100));
            const finalAm = Math.round(base.am * (1 + amPct / 100));
            const finalErNum = isArmorer
                ? Math.max(1.5, base.er || 1.5)
                : Number((base.er * (1 + erPct / 100)).toFixed(2));
            const finalAp = Math.round(ap);

            const isEnLang = (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
            const fmtGoalPct = (v) => `${isEnLang ? v : String(v).replace('.', ',')} %`;
            const hasGuideGoals = prof.goals && Object.keys(prof.goals).length > 0;
            const gTargets = hasGuideGoals ? prof.goals : (base.goals || { atk: 2500, cr: 60, cd: 120 });
            const goalBuilders = {
                hp:  (v) => ({ label: tStat('PV'), cur: finalHp, target: v, pct: Math.min(100, Math.round(finalHp / v * 100)) }),
                atk: (v) => ({ label: tStat('ATQ'), cur: finalAtk, target: v, pct: Math.min(100, Math.round(finalAtk / v * 100)) }),
                def: (v) => ({ label: tStat('DÉF'), cur: finalDef, target: v, pct: Math.min(100, Math.round(finalDef / v * 100)) }),
                imp: (v) => ({ label: tStat('Impact'), cur: finalImp, target: v, pct: Math.min(100, Math.round(finalImp / v * 100)) }),
                cr:  (v) => ({ label: tStat('Taux CRIT'), cur: `${fmtDec(cr, 1, isEnLang)} %`, target: fmtGoalPct(v), pct: Math.min(100, Math.round(cr / v * 100)) }),
                cd:  (v) => ({ label: tStat('Dégâts CRIT'), cur: `${fmtDec(cd, 1, isEnLang)} %`, target: fmtGoalPct(v), pct: Math.min(100, Math.round(cd / v * 100)) }),
                am:  (v) => ({ label: tStat("Maîtrise d'anomalie"), cur: finalAm, target: v, pct: Math.min(100, Math.round(finalAm / v * 100)) }),
                ap:  (v) => ({ label: tStat("Adresse d'anomalie"), cur: finalAp, target: v, pct: Math.min(100, Math.round(finalAp / v * 100)) }),
                pen: (v) => ({ label: tStat('Ratio de PÉN'), cur: `${fmtDec(penPct, 1, isEnLang)} %`, target: fmtGoalPct(v), pct: Math.min(100, Math.round(penPct / v * 100)) }),
                er:  (v) => ({ label: tStat("Régénération d'énergie"), cur: fmtDec(finalErNum, 2, isEnLang), target: fmtDec(v, 2, isEnLang), pct: Math.min(100, Math.round(finalErNum / v * 100)) })
            };
            const goalItems = Object.entries(gTargets)
                .map(([k, v]) => (goalBuilders[k] && v > 0 ? goalBuilders[k](v) : null))
                .filter(Boolean);

            const STATS_ELEM_COLORS = {
                Physical: '#e8a838', Fire: '#f05432', Ice: '#00d5be', Frost: '#00d5be',
                Electric: '#3182eb', Ether: '#f23c8a', Wind: '#4da2f8',
                Aurora: '#fba2d0', Lumiflux: '#fba2d0',
                HonedEdge: '#e8a838', Honed_Edge: '#e8a838', 'Honed Edge': '#e8a838',
                Sepia: '#c88e34', Auric_Ink: '#c88e34', 'Auric Ink': '#c88e34',
                'Genesis Flare': '#38bdf8', Genesis_Flare: '#38bdf8'
            };
            const elemColor = STATS_ELEM_COLORS[agentMeta.element] || '#d7f70c';

            const equippedDiscsCount = Object.values(ab.discs).filter(Boolean).length;
            const engPts = ab.engineKey ? (isGuideEngine ? 12 : (engRank === 'S' ? 10 : (engRank === 'A' ? 7 : 4))) : 0;
            const lvlPts = (totalDiscLevels / 90) * 30;

            const hasGuide4P = Object.entries(setCounts).some(([sk, c]) => c >= 4 && (prof.sets4.length === 0 || prof.sets4.includes(sk)));
            const hasAny4P = Object.values(setCounts).some(c => c >= 4);
            const twoPieceSetsCount = Object.values(setCounts).filter(c => c >= 2).length;
            let setPts = 0;
            if (hasGuide4P) setPts += 11;
            else if (hasAny4P) setPts += 7;
            if ((hasAny4P && twoPieceSetsCount >= 2) || twoPieceSetsCount >= 3) setPts += 5;
            else if (twoPieceSetsCount >= 2) setPts += 2;

            const mainPts = matchingMainStats * 5;

            const avgGoalPct = goalItems.length > 0
                ? (goalItems.reduce((acc, g) => acc + g.pct, 0) / (goalItems.length * 100))
                : 0.4;
            let subPts = 0;
            if (equippedDiscsCount > 0) {
                const lvlFactor = 0.35 + 0.65 * (totalDiscLevels / 90);
                subPts = (avgGoalPct * 14) * lvlFactor + Math.min(13, effectiveSubRolls * 0.65);
            }

            const evalPoints = engPts + lvlPts + setPts + mainPts + subPts;
            const finalScore = Math.min(100, Math.round(evalPoints));
            let grade = 'C';
            if (equippedDiscsCount < 4 || (totalDiscLevels < 18 && finalScore < 42)) {
                grade = 'C';
            } else if (finalScore >= 90 && totalDiscLevels >= 75) {
                grade = 'SSS';
            } else if (finalScore >= 80 && totalDiscLevels >= 60) {
                grade = 'SS';
            } else if (finalScore >= 68 && totalDiscLevels >= 45) {
                grade = 'S';
            } else if (finalScore >= 52 && totalDiscLevels >= 18) {
                grade = 'A';
            } else {
                grade = 'B';
            }

            const breakdown = {
                levels: { pts: Math.round(lvlPts), max: 30, pct: Math.min(100, Math.round((lvlPts / 30) * 100)) },
                engine: { pts: Math.round(engPts), max: 12, pct: Math.min(100, Math.round((engPts / 12) * 100)) },
                sets:   { pts: Math.round(setPts), max: 16, pct: Math.min(100, Math.round((setPts / 16) * 100)) },
                mains:  { pts: Math.round(mainPts), max: 15, pct: Math.min(100, Math.round((mainPts / 15) * 100)) },
                subs:   { pts: Math.round(subPts), max: 27, pct: Math.min(100, Math.round((subPts / 27) * 100)) }
            };

            let isBiSEngine = false;
            if (ab.engineKey && prof.engines[0]) {
                const eqEngObj = pool.allCatalog.find(i => i.type === 'engine' && i.rawKey === ab.engineKey);
                const firstRec = prof.engines[0];
                if (eqEngObj) {
                    isBiSEngine = (firstRec.rawImg && eqEngObj.rawKey.toLowerCase() === firstRec.rawImg.toLowerCase())
                        || (firstRec.name && eqEngObj.rawKey.toLowerCase() === firstRec.name.toLowerCase())
                        || (firstRec.rawImg && eqEngObj.img.toLowerCase().includes(firstRec.rawImg.toLowerCase()));
                }
            }

            // Note individuelle par disque + Diagnostic tactique actionnable
            const slotGrades = {};
            const emptySlots = [];
            const lowLvlSlots = [];
            const badMainSlots = [];

            for (let s = 1; s <= 6; s++) {
                const uid = ab.discs[s];
                const d = uid ? (discByUid ? discByUid.get(uid) : bs.craftedDiscs.find(x => x.uid === uid)) : null;
                if (!d) {
                    emptySlots.push(s);
                    slotGrades[s] = null;
                    continue;
                }
                if ((d.level || 0) < 15) lowLvlSlots.push({ slot: s, level: d.level || 0, uid: d.uid });
                const recMains = s >= 4 ? (prof.mainBySlot[s] || []) : [];
                const mainOk = s <= 3 || recMains.length === 0 || recMains.includes(d.mainStat);
                if (!mainOk) {
                    badMainSlots.push({ slot: s, current: d.mainStat, target: recMains[0], uid: d.uid });
                }
                const uRolls = (d.substats || []).reduce((acc, sub) => acc + (recSubList.includes(sub.key) ? (1 + (sub.upgrades || 0)) : 0), 0);
                const dScore = Math.round(((d.level || 0) / 15) * 35 + (mainOk ? 30 : 0) + Math.min(35, uRolls * 6.5));
                let dg = 'C';
                if (dScore >= 92 && (d.level || 0) >= 15) dg = 'SSS';
                else if (dScore >= 82 && (d.level || 0) >= 12) dg = 'SS';
                else if (dScore >= 70) dg = 'S';
                else if (dScore >= 54) dg = 'A';
                else if (dScore >= 36) dg = 'B';
                slotGrades[s] = { grade: dg, score: dScore, warnMain: !mainOk, warnLvl: (d.level || 0) < 15 };
            }

            const diagnostics = [];
            if (!ab.engineKey) {
                diagnostics.push({
                    sev: 'high',
                    title: isEnLang ? 'No W-Engine equipped' : 'Aucun Moteur-Ampli équipé',
                    sub: isEnLang ? 'Equip a W-Engine to unlock base ATK/DEF and passive.' : "Équipez un Moteur-Ampli pour gagner ATQ/DÉF de base et un passif.",
                    action: isEnLang ? 'Equip' : 'Équiper',
                    jumpSlot: 'engine'
                });
            }
            if (emptySlots.length > 0) {
                diagnostics.push({
                    sev: 'high',
                    title: isEnLang
                        ? `${emptySlots.length} empty partition(s) (${equippedDiscsCount}/6)`
                        : `${emptySlots.length} partition(s) vide(s) (${equippedDiscsCount}/6)`,
                    sub: isEnLang
                        ? `Fill Partition [${emptySlots[0]}] first to activate set bonuses.`
                        : `Complétez d'abord la partition [${emptySlots[0]}] pour activer vos sets.`,
                    action: `[${emptySlots[0]}] →`,
                    jumpSlot: emptySlots[0]
                });
            }
            if (lowLvlSlots.length > 0) {
                lowLvlSlots.sort((a, b) => a.level - b.level);
                const firstLow = lowLvlSlots[0];
                const gainEst = Math.max(1, Math.round(30 - lvlPts));
                diagnostics.push({
                    sev: lowLvlSlots.length >= 3 ? 'high' : 'med',
                    title: isEnLang
                        ? `${lowLvlSlots.length} disc(s) below Lv. 15 (${totalDiscLevels}/90)`
                        : `${lowLvlSlots.length} disque(s) sous le Niv. 15 (${totalDiscLevels}/90)`,
                    sub: isEnLang
                        ? `Upgrade Partition [${firstLow.slot}] (Lv.${firstLow.level}) • up to +${gainEst} pts.`
                        : `Renforcez la partition [${firstLow.slot}] (Niv. ${firstLow.level}) • jusqu'à +${gainEst} pts.`,
                    action: `[${firstLow.slot}] →`,
                    jumpSlot: firstLow.slot,
                    jumpUid: firstLow.uid
                });
            }
            if (badMainSlots.length > 0) {
                const firstBad = badMainSlots[0];
                diagnostics.push({
                    sev: 'med',
                    title: isEnLang
                        ? `${badMainSlots.length} off-guide Main Stat(s)`
                        : `${badMainSlots.length} stat(s) principale(s) hors guide`,
                    sub: isEnLang
                        ? `Partition [${firstBad.slot}]: ${tStat(firstBad.current)} → target ${tStat(firstBad.target)}.`
                        : `Partition [${firstBad.slot}] : ${tStat(firstBad.current)} → viser ${tStat(firstBad.target)}.`,
                    action: `[${firstBad.slot}] →`,
                    jumpSlot: firstBad.slot,
                    jumpUid: firstBad.uid
                });
            }
            if (equippedDiscsCount >= 4 && !hasGuide4P && prof.sets4[0]) {
                const recSetObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === prof.sets4[0]);
                const recSetName = recSetObj ? (window.ZZZGachaBridge?.itemName?.(recSetObj) || prof.sets4[0]) : prof.sets4[0];
                diagnostics.push({
                    sev: 'med',
                    title: isEnLang ? 'Recommended 4pc Set inactive' : 'Set 4-pièces recommandé inactif',
                    sub: isEnLang
                        ? `Tune ${recSetName} in Bardic Needle to gain +11 pts.`
                        : `Gravez « ${recSetName} » au studio pour gagner jusqu'à +11 pts.`,
                    action: isEnLang ? 'Studio →' : 'Graver →',
                    openBardic: true
                });
            }
            if (ab.engineKey && !isGuideEngine && prof.engines.length > 0) {
                diagnostics.push({
                    sev: 'low',
                    title: isEnLang ? 'Non-recommended W-Engine' : 'Moteur-Ampli alternatif équipé',
                    sub: isEnLang
                        ? 'Switching to a guide W-Engine boosts readiness.'
                        : 'Passer sur un Moteur du guide augmente la note de combat.',
                    action: isEnLang ? 'Switch →' : 'Changer →',
                    jumpSlot: 'engine'
                });
            }
            if (diagnostics.length === 0) {
                diagnostics.push({
                    sev: 'ok',
                    title: isEnLang ? 'Combat-Ready Optimal Build' : 'Build optimal prêt au combat',
                    sub: isEnLang
                        ? 'W-Engine, sets, levels and main stats all match the guide.'
                        : 'Moteur, ensembles, niveaux et stats principales suivent le guide.',
                    action: ''
                });
            }

            const nativeElemKey = AGENT_ELEM_DMG_KEY[agentMeta.element]
                || (prof.mainBySlot[5] || []).find(k => Object.prototype.hasOwnProperty.call(elemDmgMap, k))
                || null;
            const elemDmgRows = [];
            if (nativeElemKey) {
                elemDmgRows.push({
                    key: nativeElemKey,
                    val: elemDmgMap[nativeElemKey] || 0,
                    isRec: (prof.mainBySlot[5] || []).includes(nativeElemKey)
                });
            }
            Object.entries(elemDmgMap).forEach(([ek, ev]) => {
                if (ek !== nativeElemKey && ev > 0) {
                    elemDmgRows.push({ key: ek, val: ev, isRec: false });
                }
            });

            const goalByProp = {};
            Object.entries(gTargets).forEach(([k, v]) => {
                if (goalBuilders[k] && v > 0) goalByProp[k] = goalBuilders[k](v);
            });

            return {
                hp: finalHp, hpBonus: finalHp - base.hp, atk: finalAtk, atkBonus: finalAtk - base.atk,
                def: finalDef, defBonus: finalDef - base.def, imp: finalImp,
                cr: `${fmtDec(cr, 1, isEnLang)} %`, cd: `${fmtDec(cd, 1, isEnLang)} %`, am: finalAm, ap: finalAp,
                pen: `${fmtDec(penPct, 1, isEnLang)} %`,
                er: isArmorer ? fmtDec(finalErNum, 1, isEnLang) : fmtDec(finalErNum, 2, isEnLang),
                isArmorer,
                armorerCritBonus,
                lacerationDmg: '150 %',
                elemDmgRows,
                elemColor,
                effectiveSubRolls, totalSubRolls, substatBreakdown, totalDiscLevels, matchingMainStats,
                equippedDiscsCount,
                goalItems: goalItems.slice(0, 3), goalByProp,
                grade, finalScore, breakdown, diagnostics: diagnostics.slice(0, 3), slotGrades,
                isGuideEngine, isBiSEngine,
                mindscape, overclockLvl, setCounts, recSubList,
                goalProps: Object.keys(gTargets)
            };
        }

        // ========================================================
        // 7. INTERFACE D'ÉQUIPEMENT ZZZ 1:1
        // ========================================================
        let selectedAgentKey = '';
        let currentSubMenu = 'equip';
        let activeWheelTarget = 1;
        let selectedItemId = null;
        let isCompareMode = false;
        let showFilterBar = false;
        let filterSetKey = 'all';
        let showAllPartitions = false;
        let filterMainStat = 'all';
        let discSortMode = 'level';
        let filterEngineSpecialtyOnly = false;
        let bardicSetKey = '';
        let bardicSlot = 0;
        let unequipConfirmArmed = false;
        let unequipConfirmTimer = null;
        let batchTrashConfirmArmed = false;
        let batchTrashConfirmTimer = null;
        let mobileSlotDrawerOpen = false;
        let mobileMoreMenuOpen = false;
        let mobileEffectExpanded = false;
        let lastMobTapId = null;
        let lastMobTapTime = 0;
        let isMultiDismantleMode = false;
        let multiDismantleIds = new Set();
        let showStatsAllDiscs = true;
        let showAllSubstatPills = false;
        let highlightSubKey = '';
        let statsMobSubTab = 'stats'; // 'stats' | 'analysis' | 'discs'

        function resetMultiDismantle() {
            isMultiDismantleMode = false;
            multiDismantleIds.clear();
        }

        function isMobileViewport() {
            return window.innerWidth < 768;
        }

        function getBuildsPortal() {
            const modal = document.getElementById('zzz-gacha-modal');
            if (!modal) return null;
            let portal = document.getElementById('zzz-builds-portal');
            if (!portal) {
                portal = document.createElement('div');
                portal.id = 'zzz-builds-portal';
                modal.appendChild(portal);
            }
            return portal;
        }

        function clearBuildsPortal() {
            const portal = document.getElementById('zzz-builds-portal');
            if (portal) {
                portal.innerHTML = '';
                portal.classList.remove('active');
            }
        }

        function resetConfirmStates() {
            unequipConfirmArmed = false;
            clearTimeout(unequipConfirmTimer);
            batchTrashConfirmArmed = false;
            clearTimeout(batchTrashConfirmTimer);
        }

        function getOwnedAgents(st, pool) {
            const bridge = window.ZZZGachaBridge;
            const rW = { S: 0, A: 1, B: 2 };
            return pool.allCatalog
                .filter(i => i.type === 'agent' && (st.inventory[i.id]?.count || 0) > 0)
                .sort((a, b) => {
                    const rw = (rW[a.rank] ?? 9) - (rW[b.rank] ?? 9);
                    if (rw !== 0) return rw;
                    const na = bridge?.itemName ? bridge.itemName(a) : (a.nameFr || a.rawKey);
                    const nb = bridge?.itemName ? bridge.itemName(b) : (b.nameFr || b.rawKey);
                    return na.localeCompare(nb);
                });
        }

        function buildAgentSwitcherHTML(st, pool, ownedAgents, agent, ab, calc, bridge, t) {
            const isEn = (bridge.getLang?.() || 'fr') === 'en';
            const cnt = st.inventory[agent.id]?.count || 1;
            const mTag = cnt > 7 ? `M6 +${cnt - 7}` : `M${Math.min(6, cnt - 1)}`;
            const navDisabled = ownedAgents.length <= 1 ? 'disabled' : '';

            const gradeColors = { SSS: '#d7f70c', SS: '#facc15', S: '#facc15', A: '#c084fc', B: '#38bdf8', C: '#a1a1aa' };
            const gradeCol = gradeColors[calc.grade] || '#a1a1aa';

            const activeSets = Object.entries(calc.setCounts || {})
                .filter(([, count]) => count >= 2)
                .sort((a, b) => b[1] - a[1]);

            const setsHTML = activeSets.length > 0
                ? activeSets.map(([setKey, count]) => {
                    const dObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === setKey);
                    const sName = dObj ? bridge.itemName(dObj) : setKey;
                    const pTag = count >= 4 ? (isEn ? '4pc' : '4P') : (isEn ? '2pc' : '2P');
                    return `
                    <div class="zb-hud-chip is-set" title="${pTag} ${sName}">
                        ${dObj ? `<img src="${dObj.img}" alt="">` : ''}
                        <span class="zb-hud-set-tag">${pTag}</span>
                        <span class="zb-hud-set-name">${sName}</span>
                    </div>`;
                }).join('')
                : `<span class="zb-hud-muted">${isEn ? 'No active set bonus' : 'Aucun bonus de set actif'}</span>`;

            return `
            <div class="zb-agent-switcher">
                <button type="button" class="zb-nav-arrow-btn" id="zb-btn-prev-agent" ${navDisabled} title="${t.prevAgentTitle}">
                    ${UI_SVGS.chevLeft}
                </button>
                <button type="button" class="zb-agent-picker-btn" id="zb-btn-open-agent-picker" title="${t.pickerTitle}">
                    <div class="zb-agent-picker-left">
                        <img src="${agent.img}" alt="${bridge.itemName(agent)}">
                        <div style="min-width:0;">
                            <span class="zb-roster-name">${bridge.itemName(agent)}</span>
                            <span class="zb-roster-sub">
                                <span class="zb-sub-desk">${agent.rank} • ${isEn ? 'Lv.' : 'Niv.'} 60 • ${mTag}</span>
                                <span class="zb-sub-mob">${isEn ? 'Grade' : 'Note'} <strong style="color:${gradeCol};">${calc.grade}</strong> • ${mTag}</span>
                            </span>
                        </div>
                    </div>
                    <span class="zb-agent-picker-cta">
                        <span>${t.changeAgentBtn}<span class="zb-cta-count"> (${ownedAgents.length})</span></span>
                        ${UI_SVGS.chevDown}
                    </span>
                </button>
                <button type="button" class="zb-nav-arrow-btn" id="zb-btn-next-agent" ${navDisabled} title="${t.nextAgentTitle}">
                    ${UI_SVGS.chevRight}
                </button>
            </div>

            <div class="zb-build-hud">
                <div class="zb-hud-chip is-grade">
                    <span style="color:#a1a1aa;font-size:10px;text-transform:uppercase;">${isEn ? 'Grade' : 'Note'}</span>
                    <span class="zb-hud-grade-val" style="color:${gradeCol};">${calc.grade}</span>
                    <span style="font-family:monospace;font-size:10px;color:#a1a1aa;">(${calc.finalScore}%)</span>
                </div>
                ${setsHTML}
                <div class="zb-hud-chip">
                    <span style="color:#a1a1aa;font-size:10px;text-transform:uppercase;">${isEn ? 'Sub-stats' : 'Sous-stats'}</span>
                    <span style="font-family:monospace;color:#facc15;">${calc.effectiveSubRolls}</span>
                </div>
            </div>`;
        }

        function buildInspectorPaneHTML(st, pool, agent, itemObj, isEngineMode, headerTag = '', isLangEn = false, t, bridge, prof) {
            if (!itemObj) {
                return `
                    <div class="zzz-inspector-pane" style="justify-content:center;align-items:center;text-align:center;min-height:260px;color:#8e8e99;font-size:12.5px;">
                        ${isEngineMode ? t.emptyEngineList : t.emptyDiscList}
                    </div>`;
            }

            if (isEngineMode) {
                const rawJson = EXT_DATA.engines[itemObj.rawKey] || {};
                const cnt = st.inventory[itemObj.id]?.count || 1;
                const owners = getEngineOwnersList(st, itemObj.rawKey);
                const avatarOwner = owners.includes(agent.rawKey) ? agent.rawKey : owners[0];
                const ownerObj = avatarOwner ? pool.allCatalog.find(i => i.type === 'agent' && i.rawKey === avatarOwner) : null;
                const ownerLabel = ownerObj ? bridge.itemName(ownerObj) : avatarOwner;
                const extraOwners = owners.length > 1 ? ` +${owners.length - 1}` : '';
                const ocTier = Math.min(5, Math.max(1, cnt));
                const engInfo = parseEngineInfo(rawJson, itemObj, isLangEn, ocTier - 1);
                const effectTitle = engInfo.effectTitle || bridge.itemName(itemObj);

                return `
                    <div class="zzz-inspector-pane">
                        ${headerTag ? `<span class="zzz-insp-tag-top">${headerTag}</span>` : ''}
                        <h3 class="zzz-insp-title">${bridge.itemName(itemObj)}</h3>

                        <div class="zzz-insp-lvl-row">
                            <div class="zzz-insp-lvl-pill">
                                <span class="zzz-rank-circle r-${itemObj.rank}">${itemObj.rank}</span>
                                <span>${isLangEn ? 'Lv.' : 'Niv.'} 60/60 • ★${ocTier}</span>
                            </div>
                            ${avatarOwner ? `<span class="zzz-insp-owner-pill" title="${owners.join(', ')}"><img src="assets/Agents/${avatarOwner}.webp" alt=""><span>${ownerLabel}${extraOwners}</span></span>` : ''}
                        </div>

                        <div class="zzz-stat-bar" style="width:fit-content;gap:14px;padding:4px 14px;">
                            <span style="color:#a1a1aa;font-size:11px;">${isLangEn ? 'Copies' : 'Exemplaires'} : ×${cnt}</span>
                            <span style="color:#d7f70c;font-size:11px;">${owners.length}/${cnt} ${isLangEn ? 'equipped' : 'équipé(s)'}</span>
                        </div>

                        <span class="zzz-insp-sec-lbl">${t.baseStatLabel}</span>
                        <div class="zzz-stat-bar">
                            <span>${engInfo.baseLabel}</span>
                            <span>${engInfo.baseVal}</span>
                        </div>

                        <span class="zzz-insp-sec-lbl">${t.advStatLabel}</span>
                        <div class="zzz-stat-bar hl-gold">
                            <span>${engInfo.advLabel}</span>
                            <span>${engInfo.advValStr}</span>
                        </div>

                        <span class="zzz-insp-sec-lbl">${t.engineEffectLabel}</span>
                        <div class="zzz-set-desc-block">
                            <div style="margin-bottom:6px;color:#d4d4d8;">
                                ${t.engineSpecIntro} <strong style="color:#f59e0b;">${tRole(rawJson.specialty || itemObj.role || agent.role)}</strong> :
                            </div>
                            <div class="zzz-stat-bar" style="margin-bottom:7px;">
                                <span>${effectTitle}</span>
                            </div>
                            <div>${engInfo.effectHTML}</div>
                        </div>
                    </div>
                `;
            }

            const sObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === itemObj.setKey);
            const setName = sObj ? bridge.itemName(sObj) : itemObj.setKey;
            const rawDiscJson = EXT_DATA.discs[itemObj.setKey] || {};
            const desc2P = formatCleanDesc((isLangEn ? (rawDiscJson.twoPiece?.en || rawDiscJson.desc2?.en) : (rawDiscJson.twoPiece?.fr || rawDiscJson.desc2?.fr)) || (isLangEn ? '2-piece stat bonus.' : 'Bonus de statistique 2 pièces.'));
            const desc4P = formatCleanDesc((isLangEn ? (rawDiscJson.fourPiece?.en || rawDiscJson.desc4?.en) : (rawDiscJson.fourPiece?.fr || rawDiscJson.desc4?.fr)) || (isLangEn ? '4-piece combat passive effect.' : 'Effet passif 4 pièces en combat.'));
            const ownerKey = getDiscOwner(st, itemObj.uid);
            const ownerObj = ownerKey ? pool.allCatalog.find(i => i.type === 'agent' && i.rawKey === ownerKey) : null;
            const ownerLabel = ownerObj ? bridge.itemName(ownerObj) : ownerKey;

            return `
                <div class="zzz-inspector-pane">
                    ${headerTag ? `<span class="zzz-insp-tag-top">${headerTag}</span>` : ''}
                    <h3 class="zzz-insp-title">${setName} [${itemObj.slot}]</h3>

                    <div class="zzz-insp-lvl-row">
                        <div class="zzz-insp-lvl-pill">
                            <span class="zzz-rank-circle">S</span>
                            <span>${isLangEn ? 'Lv.' : 'Niv.'} ${itemObj.level}/15</span>
                        </div>
                        ${ownerKey ? `<span class="zzz-insp-owner-pill"><img src="assets/Agents/${ownerKey}.webp" alt=""><span>${ownerLabel}</span></span>` : ''}
                    </div>

                    <span class="zzz-insp-sec-lbl">${t.mainStatLabel}</span>
                    <div class="zzz-stat-bar">
                        <span>${tStat(itemObj.mainStat)}</span>
                        <span>${formatMainStatValue(itemObj.mainStat, itemObj.level)}</span>
                    </div>

                    <span class="zzz-insp-sec-lbl">${t.subStatsLabel}</span>
                    <div style="display:flex;flex-direction:column;gap:5px;">
                        ${(itemObj.substats || []).map(sub => {
                            const isGuideSub = prof.subPrio.includes(sub.key);
                            return `
                            <div class="zzz-stat-bar ${isGuideSub ? 'hl-gold' : ''}">
                                <span>${tStat(sub.key)}${sub.upgrades > 0 ? `<span class="up-num">+${sub.upgrades}</span>` : ''}</span>
                                <span>${formatSubstatValue(sub)}</span>
                            </div>`;
                        }).join('')}
                    </div>

                    <span class="zzz-insp-sec-lbl">${t.setEffectsLabel}</span>
                    <div class="zzz-stat-bar">
                        <span>${setName}</span>
                    </div>
                    <div class="zzz-set-desc-block">
                        <div><strong>${t.piece2} :</strong> ${desc2P}</div>
                        <div style="margin-top:4px;"><strong>${t.piece4} :</strong> ${desc4P}</div>
                    </div>
                </div>
            `;
        }

        async function renderBuildsTab(mount) {
            await ensureExternalDataLoaded();
            const bridge = window.ZZZGachaBridge;
            if (!bridge) return;
            const t = B();
            const isLangEn = (bridge.getLang?.() || 'fr') === 'en';
            const st = bridge.getState();
            const pool = bridge.getPool();
            const bs = ensureBuildState(st);
            const memo = getBuildMemo(st, isLangEn ? 'en' : 'fr');
            if (!memo.ownedAgents) memo.ownedAgents = getOwnedAgents(st, pool);
            const ownedAgents = memo.ownedAgents;

            if (ownedAgents.length === 0) {
                mount.innerHTML = `
                    <div class="zb-wrap" style="text-align:center;padding:60px 20px;">
                        <h2 class="gacha-panel-title">${t.noAgentsTitle}</h2>
                        <p class="gacha-panel-desc">${t.noAgentsDesc}</p>
                    </div>`;
                return;
            }

            if (!selectedAgentKey || !ownedAgents.some(a => a.rawKey === selectedAgentKey)) {
                selectedAgentKey = ownedAgents[0].rawKey;
            }

            ensureCatalogDiscMap(pool);
            const discByUid = memo.discByUid;
            const discOwnerMap = memo.discOwnerMap;
            const engineOwnersMap = memo.engineOwnersMap;

            const agent = ownedAgents.find(a => a.rawKey === selectedAgentKey) || ownedAgents[0];
            const ab = getOrInitAgentBuild(st, agent.rawKey);
            let calc = memo.statsByAgent.get(agent.rawKey);
            if (!calc) {
                calc = computeAgentStats(st, pool, agent, true, discByUid);
                memo.statsByAgent.set(agent.rawKey, calc);
            }
            const prof = getGuideProfile(agent.rawKey);
            if (memo.freeTotal < 0) memo.freeTotal = getFreeGachaDiscCount(st);
            const freeDiscsTotal = memo.freeTotal;

            const switcherHTML = buildAgentSwitcherHTML(st, pool, ownedAgents, agent, ab, calc, bridge, t);
            const hasCombatDot = Object.keys(st.combatSystem?.shiyuClaimed || {}).length < 7;
            const combatBtnHTML = `
                <button type="button" class="zc-entry-btn" id="zb-btn-open-combat" title="${isLangEn ? 'Shiyu Defense & Deadly Assault' : 'Défense de Shiyu & Assaut Mortel'}">
                    <span class="zc-entry-ico">${UI_SVGS.combat}</span>
                    <span class="zc-entry-desk">${isLangEn ? 'Shiyu Defense' : 'Shiyu'}</span>
                    <span class="zc-entry-mob">${isLangEn ? 'Shiyu Defense • Deadly Assault' : 'Défense de Shiyu • Assaut Mortel'}</span>
                    ${hasCombatDot ? `<span class="zc-entry-dot" aria-hidden="true"></span>` : ''}
                </button>`;

            if (currentSubMenu === 'stats') {
                clearBuildsPortal();
                const prevStatsScroll = mount.scrollTop;
                mount.innerHTML = `
                <div class="zb-wrap">
                    <div class="zb-roster-strip">
                        ${switcherHTML}
                        <div class="zb-strip-actions">
                            ${combatBtnHTML}
                            <button type="button" class="zzz-pill-btn zb-subview-btn" id="btn-toggle-subview">
                                <span class="zzz-pill-icon yellow">${UI_SVGS.agentStats}</span>
                                <span class="zb-lbl-desk">${t.subStats}</span>
                                <span class="zb-lbl-mob">${t.mobStatsShort || t.subStats}</span>
                            </button>
                        </div>
                    </div>
                        </div>
                        <div class="zb-panel-card zb-st-panel" style="--st-elem:${calc.elemColor || '#d7f70c'};">
                            ${renderSubMenuStats(st, agent, ab, calc, pool, prof, bridge, t)}
                        </div>
                    </div>
                `;
                mount.scrollTop = prevStatsScroll;
                bindRosterAndSubViewEvents(mount, ownedAgents);
                bindStatsOverviewEvents(mount);
                return;
            }

            const isEngineMode = activeWheelTarget === 'engine';
            const slotNum = isEngineMode ? 0 : (Number(activeWheelTarget) || 1);
            const rIco = (sz = 13) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');
            if (isEngineMode && isMultiDismantleMode) resetMultiDismantle();
            if (multiDismantleIds.size > 0) {
                for (const uid of [...multiDismantleIds]) {
                    const disc = bs.craftedDiscs.find(x => x.uid === uid);
                    if (!disc || disc.locked || getDiscOwner(st, uid)) {
                        multiDismantleIds.delete(uid);
                    }
                }
            }

            const mainStatOptions = isEngineMode
                ? []
                : (showAllPartitions
                    ? [...new Set([4, 5, 6].flatMap(sl => Object.keys(PARTITION_WEIGHTS[sl])))]
                    : (slotNum >= 4 ? Object.keys(PARTITION_WEIGHTS[slotNum]) : []));
            if (filterMainStat !== 'all' && !mainStatOptions.includes(filterMainStat)) {
                filterMainStat = 'all';
            }
            const hasActiveDiscFilter = filterSetKey !== 'all' || showAllPartitions || filterMainStat !== 'all' || discSortMode !== 'level';

            let gridItems = [];
            if (isEngineMode) {
                gridItems = pool.allCatalog.filter(i => {
                    if (i.type !== 'engine' || (st.inventory[i.id]?.count || 0) <= 0) return false;
                    if (filterEngineSpecialtyOnly && (i.role || '').toLowerCase() !== (agent.role || '').toLowerCase()) return false;
                    return true;
                });
                const rW = { S: 0, A: 1, B: 2 };
                gridItems.sort((a, b) => (rW[a.rank] ?? 9) - (rW[b.rank] ?? 9));
                if (!selectedItemId || !gridItems.some(e => e.rawKey === selectedItemId)) {
                    selectedItemId = ab.engineKey || gridItems[0]?.rawKey || null;
                }
            } else {
                gridItems = bs.craftedDiscs.filter(d => showAllPartitions ? true : d.slot === slotNum);
                if (filterSetKey !== 'all') {
                    gridItems = gridItems.filter(d => d.setKey === filterSetKey);
                }
                if (filterMainStat !== 'all') {
                    gridItems = gridItems.filter(d => d.mainStat === filterMainStat);
                }
                if (discSortMode !== 'recent') {
                    const scoreMap = new Map();
                    const subsMap = discSortMode === 'subs' ? new Map() : null;
                    for (const d of gridItems) {
                        scoreMap.set(d.uid, scoreDiscForAgent(d, agent.rawKey));
                        if (subsMap) subsMap.set(d.uid, countDiscUsefulSubs(d, agent.rawKey));
                    }
                    if (discSortMode === 'score') {
                        gridItems.sort((a, b) => scoreMap.get(b.uid) - scoreMap.get(a.uid) || b.level - a.level);
                    } else if (discSortMode === 'subs') {
                        gridItems.sort((a, b) => subsMap.get(b.uid) - subsMap.get(a.uid) || b.level - a.level || scoreMap.get(b.uid) - scoreMap.get(a.uid));
                    } else {
                        gridItems.sort((a, b) => b.level - a.level || scoreMap.get(b.uid) - scoreMap.get(a.uid));
                    }
                }
                if (!selectedItemId || !gridItems.some(d => d.uid === selectedItemId)) {
                    selectedItemId = ab.discs[slotNum] || gridItems[0]?.uid || null;
                }
            }

            const leftGridHTML = gridItems.map(it => {
                if (isEngineMode) {
                    const cnt = st.inventory[it.id]?.count || 1;
                    const owners = engineOwnersMap.get(it.rawKey) || [];
                    const avatarOwner = owners.includes(agent.rawKey) ? agent.rawKey : owners[0];
                    const isSel = it.rawKey === selectedItemId;
                    const isEqHere = ab.engineKey === it.rawKey;
                    return `
                    <div class="zzz-case-item ${isSel ? 'selected' : ''}" data-grid-pick="${it.rawKey}">
                        <div class="zzz-case-box rank-${it.rank}">
                            ${avatarOwner ? `<div class="zzz-case-owner"><img src="assets/Agents/${avatarOwner}.webp" loading="lazy" decoding="async" alt=""></div>` : ''}
                            ${isSel ? `<button type="button" class="zzz-mob-quick-btn ${isEqHere ? 'is-equipped' : ''}" data-mob-quick-equip="${it.rawKey}" aria-label="${isEqHere ? t.removeBtn : t.equipBtn}">${isEqHere ? '−' : '+'}</button>` : ''}
                            <img src="${it.img}" loading="lazy" decoding="async" class="zzz-engine-thumb" alt="">
                            <div class="zzz-case-rarity-lock">
                                <span class="r-${it.rank.toLowerCase()}">${it.rank}</span>
                                <span style="font-size:8.5px;color:#e4e4e7;font-family:monospace;font-weight:900;">×${cnt}</span>
                            </div>
                        </div>
                        <span class="zzz-case-lvl-pill">${isLangEn ? 'Lv. 60' : 'Niv. 60'}</span>
                    </div>`;
                } else {
                    const sObj = catalogDiscMap.get(it.setKey);
                    const ownerKey = discOwnerMap.get(it.uid) || null;
                    const isSel = it.uid === selectedItemId;
                    const isEqHere = ab.discs[it.slot || slotNum] === it.uid;
                    const isMdBlocked = isMultiDismantleMode && (it.locked || !!ownerKey);
                    const isMdChecked = isMultiDismantleMode && multiDismantleIds.has(it.uid);
                    return `
                    <div class="zzz-case-item ${isSel ? 'selected' : ''} ${isMdChecked ? 'is-md-checked' : ''} ${isMdBlocked ? 'is-md-blocked' : ''}" data-grid-pick="${it.uid}">
                        <div class="zzz-case-box rank-S">
                            <span class="zzz-case-slot-num">${it.slot}</span>
                            ${ownerKey ? `<div class="zzz-case-owner"><img src="assets/Agents/${ownerKey}.webp" loading="lazy" decoding="async" alt=""></div>` : ''}
                            ${isMultiDismantleMode && !isMdBlocked ? `<span class="zzz-md-check ${isMdChecked ? 'checked' : ''}">${isMdChecked ? '✓' : ''}</span>` : ''}
                            ${!isMultiDismantleMode && isSel ? `<button type="button" class="zzz-mob-quick-btn ${isEqHere ? 'is-equipped' : ''}" data-mob-quick-equip="${it.uid}" aria-label="${isEqHere ? t.removeBtn : t.equipBtn}">${isEqHere ? '−' : '+'}</button>` : ''}
                            <div class="zzz-disc-cd-sleeve">
                                <img src="${sObj ? sObj.img : ''}" loading="lazy" decoding="async" alt="">
                            </div>
                            <div class="zzz-case-rarity-lock">
                                <span class="r-s">S</span>
                                ${it.locked ? `<span style="color:#facc15;display:inline-flex;">${UI_SVGS.lockMini}</span>` : ''}
                            </div>
                        </div>
                        <span class="zzz-case-lvl-pill">${isLangEn ? 'Lv.' : 'Niv.'} ${it.level}</span>
                    </div>`;
                }
            }).join('');

            const selectedObj = isEngineMode
                ? (gridItems.find(e => e.rawKey === selectedItemId) || null)
                : (bs.craftedDiscs.find(d => d.uid === selectedItemId) || null);

            const effectiveSlot = (!isEngineMode && selectedObj) ? (selectedObj.slot || slotNum) : slotNum;

            const equippedObj = isEngineMode
                ? (ab.engineKey ? pool.allCatalog.find(i => i.type === 'engine' && i.rawKey === ab.engineKey) : null)
                : (ab.discs[effectiveSlot] ? bs.craftedDiscs.find(d => d.uid === ab.discs[effectiveSlot]) : null);

            let centerHTML = '';
            if (isCompareMode && selectedObj && equippedObj && ((isEngineMode && selectedObj.rawKey !== equippedObj.rawKey) || (!isEngineMode && selectedObj.uid !== equippedObj.uid))) {
                centerHTML = `
                    <div class="zzz-center-inspector-wrap compare-split">
                        ${buildInspectorPaneHTML(st, pool, agent, selectedObj, isEngineMode, t.currentSelection, isLangEn, t, bridge, prof)}
                        ${buildInspectorPaneHTML(st, pool, agent, equippedObj, isEngineMode, t.currentlyEquipped, isLangEn, t, bridge, prof)}
                    </div>
                `;
            } else {
                centerHTML = `
                    <div class="zzz-center-inspector-wrap">
                        ${buildInspectorPaneHTML(st, pool, agent, selectedObj, isEngineMode, isCompareMode ? t.currentSelection : '', isLangEn, t, bridge, prof)}
                    </div>
                `;
            }

            const eqEngineForWheel = ab.engineKey ? pool.allCatalog.find(i => i.type === 'engine' && i.rawKey === ab.engineKey) : null;
            const wheelDiscsHTML = [1, 2, 3, 4, 5, 6].map(s => {
                const u = ab.discs[s];
                const d = u ? bs.craftedDiscs.find(x => x.uid === u) : null;
                const sObj = d ? pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === d.setKey) : null;
                const isAct = !isEngineMode && slotNum === s;
                return `
                <div class="zzz-wheel-disc pos-${s} ${isAct ? 'active-ring' : ''}" data-wheel-pick="${s}">
                    ${d && sObj
                        ? `<img src="${sObj.img}" alt="Slot ${s}">
                           <div class="zzz-wheel-lvl-tag"><span class="mini-s">S</span><span>${isLangEn ? 'Lv.' : 'Niv.'} ${d.level}/15</span></div>`
                        : `<span class="zzz-wheel-empty-num">${s}</span>`
                    }
                </div>`;
            }).join('');

            // Démantèlement actif pour les Disques ET pour les Moteurs-Ampli (tant qu'il reste au moins 1 exemplaire non équipé)
            const engTotalOwned = (isEngineMode && selectedObj) ? (st.inventory[selectedObj.id]?.count || 0) : 0;
            const engUsedCount = (isEngineMode && selectedObj) ? getEngineOwnersList(st, selectedObj.rawKey).length : 0;
            const canTrashSelected = isEngineMode
                ? !!(selectedObj && engTotalOwned > engUsedCount)
                : !!(selectedObj && !selectedObj.locked && !getDiscOwner(st, selectedObj.uid));

            const singleTrashGain = isEngineMode
                ? (selectedObj ? (selectedObj.rank === 'S' ? 40 : (selectedObj.rank === 'A' ? 10 : 3)) : 0)
                : (selectedObj ? calcDiscDismantleGain(selectedObj) : 0);

            const batchTrashDiscs = !isEngineMode
                ? gridItems.filter(d => d.level === 0 && !d.locked && !discOwnerMap.has(d.uid))
                : [];
            const spareEngCount = isEngineMode ? Math.max(0, engTotalOwned - engUsedCount) : 0;
            const canBatchTrash = isEngineMode ? spareEngCount > 0 : batchTrashDiscs.length > 0;
            const batchTrashGain = isEngineMode
                ? spareEngCount * singleTrashGain
                : batchTrashDiscs.reduce((acc, d) => acc + calcDiscDismantleGain(d), 0);
            const batchTrashLabel = !isEngineMode
                ? (canBatchTrash
                    ? `${isLangEn ? 'Dismantle Lv.0' : 'Démanteler Niv. 0'} (×${batchTrashDiscs.length} • +${batchTrashGain} ${rIco(13)})`
                    : (isLangEn ? 'Dismantle Lv.0' : 'Démanteler Niv. 0'))
                : (canBatchTrash
                    ? `${t.dismantleBtn} ×${spareEngCount} (+${batchTrashGain} ${rIco(13)})`
                    : t.dismantleBtn);

            const multiSelectedList = !isEngineMode
                ? bs.craftedDiscs.filter(d => multiDismantleIds.has(d.uid))
                : [];
            const multiSelectedGain = multiSelectedList.reduce((acc, d) => acc + calcDiscDismantleGain(d), 0);
            const dismantleBarHTML = (isMultiDismantleMode && !isEngineMode) ? `
                <div class="zzz-dismantle-bar">
                    <div class="zzz-md-info">
                        <span class="zzz-md-count">${t.selectedCount.replace('{n}', multiSelectedList.length)}</span>
                        <span class="zzz-md-gain">${rIco(15)} <strong>+${multiSelectedGain}</strong></span>
                    </div>
                    <div class="zzz-md-actions">
                        <button type="button" class="gacha-col-filter-btn" data-md-action="select-lv0" ${batchTrashDiscs.length === 0 ? 'disabled' : ''}>${t.selectLv0Btn} (${batchTrashDiscs.length})</button>
                        <button type="button" class="gacha-col-filter-btn" data-md-action="clear" ${multiSelectedList.length === 0 ? 'disabled' : ''}>${t.deselectAllBtn}</button>
                        <button type="button" class="zzz-md-confirm-btn" data-md-action="confirm" ${multiSelectedList.length === 0 ? 'disabled' : ''}>${t.dismantleConfirmBtn.replace('{n}', multiSelectedList.length)}</button>
                        <button type="button" class="zzz-md-cancel-btn" data-md-action="cancel" aria-label="${t.close}">✕</button>
                    </div>
                </div>` : '';

            const isSelectedEquippedHere = isEngineMode
                ? (selectedObj && ab.engineKey === selectedObj.rawKey)
                : (selectedObj && ab.discs[effectiveSlot] === selectedObj.uid);

            const hasEquippedInSlot = isEngineMode ? !!ab.engineKey : !!ab.discs[effectiveSlot];
            const equipBtnLabel = isSelectedEquippedHere ? t.removeBtn : (hasEquippedInSlot ? t.replaceBtn : t.equipBtn);
            const canEnhanceSelected = !isEngineMode && selectedObj && selectedObj.level < 15 && st.residual >= 4;
            const stepsToMax = (!isEngineMode && selectedObj && selectedObj.level < 12)
                ? Math.ceil((15 - selectedObj.level) / 3)
                : 0;
            const maxEnhanceCost = stepsToMax * 4;
            const canEnhanceMax = stepsToMax >= 2 && st.residual >= maxEnhanceCost;
            const hasAnyEquipped = !!ab.engineKey || [1, 2, 3, 4, 5, 6].some(s => !!ab.discs[s]);
            const distinctSets = [...new Set(bs.craftedDiscs.map(d => d.setKey))];

            // Construction du tiroir "Recommandations" V2 (Style Dossier Tactique / Bardic Needle)
            let recommendationDrawerHTML = '';
            if (window.__zzzRecOpen) {
                const closeXSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`;
                const recElemIcon = ELEM_ICON_MAP[agent.element] || 'physique.webp';

                if (isEngineMode) {
                    const recEngList = [];
                    (prof.engines || []).forEach(re => {
                        const found = pool.allCatalog.find(i =>
                            i.type === 'engine' && (
                                (re.rawImg && i.rawKey.toLowerCase() === re.rawImg.toLowerCase()) ||
                                (re.name && i.rawKey.toLowerCase() === re.name.toLowerCase()) ||
                                (re.rawImg && i.img.toLowerCase().includes(re.rawImg.toLowerCase()))
                            )
                        );
                        if (found && !recEngList.some(x => x.rawKey === found.rawKey)) recEngList.push(found);
                    });

                    if (!window.__zzzRecEngKey || !recEngList.some(e => e.rawKey === window.__zzzRecEngKey)) {
                        window.__zzzRecEngKey = recEngList[0]?.rawKey || selectedObj?.rawKey || null;
                    }
                    const previewEng = recEngList.find(e => e.rawKey === window.__zzzRecEngKey) || recEngList[0] || selectedObj;
                    const previewOwned = previewEng ? (st.inventory[previewEng.id]?.count || 0) : 0;
                    const rawJson = previewEng ? (EXT_DATA.engines[previewEng.rawKey] || {}) : {};
                    const recOcTier = previewOwned > 0 ? Math.min(5, previewOwned) : 1;
                    const recInfo = parseEngineInfo(rawJson, previewEng, isLangEn, recOcTier - 1);
                    const effectTitle = recInfo.effectTitle || (previewEng ? bridge.itemName(previewEng) : '');

                    const exclusiveEng = recEngList[0] || null;
                    const popularEngs = recEngList.slice(1);

                    const renderSphere = (eObj) => {
                        if (!eObj) return '';
                        const cnt = st.inventory[eObj.id]?.count || 0;
                        const owners = engineOwnersMap.get(eObj.rawKey) || [];
                        const isEqHere = ab.engineKey === eObj.rawKey;
                        const isAct = window.__zzzRecEngKey === eObj.rawKey;
                        return `
                            <div class="zzz-rec-eng-sphere ${isAct ? 'active' : ''} ${cnt <= 0 ? 'unowned' : ''}" data-rec-eng="${eObj.rawKey}">
                                ${owners[0] ? `<div class="zzz-case-owner" style="top:-3px;left:-3px;right:auto;"><img src="assets/Agents/${owners[0]}.webp" loading="lazy" decoding="async" alt=""></div>` : ''}
                                ${isEqHere ? `<div class="zzz-rec-eng-check">✓</div>` : ''}
                                <img src="${eObj.img}" loading="lazy" decoding="async" class="eng-art" alt="">
                                ${cnt <= 0 ? `<div class="zzz-rec-eng-lock-overlay">${UI_SVGS.lock}</div>` : ''}
                                <span class="zzz-rank-circle r-${eObj.rank} zzz-rec-eng-rank-badge">${eObj.rank}</span>
                            </div>
                        `;
                    };

                    recommendationDrawerHTML = `
                        <div class="zzz-rec-drawer zzz-rec-v2">
                            <div class="zzz-rec-header">
                                <div class="zzz-rec-header-left">
                                    <img src="${agent.img}" class="zzz-rec-agent-ava" alt="">
                                    <div class="zzz-rec-head-meta">
                                        <span class="zzz-rec-eyebrow">${bridge.itemName(agent)} • ${tRole(agent.role)}</span>
                                        <h3 class="zzz-rec-title">${isLangEn ? 'Recommended W-Engines' : 'Moteurs-amplis recommandés'}</h3>
                                    </div>
                                </div>
                                <button type="button" class="gacha-dialog-close" id="zzz-close-rec" aria-label="${t.close}">${closeXSvg}</button>
                            </div>

                            <div class="zzz-rec-engine-split" style="padding:10px 0;">
                                <div class="zzz-rec-eng-left">
                                    ${previewEng ? `
                                        <div class="zzz-rec-eng-head-card">
                                            <div class="zzz-rec-eng-head-top">
                                                <h4 class="zzz-rec-eng-name">${bridge.itemName(previewEng)}</h4>
                                                <span class="zzz-rec-own-chip ${previewOwned > 0 ? 'is-owned' : ''}">
                                                    ${previewOwned > 0 ? `${isLangEn ? 'Owned' : 'Possédé'} ×${previewOwned}` : (isLangEn ? 'Unowned' : 'Non obtenu')}
                                                </span>
                                            </div>
                                            <div class="zzz-rec-eng-kv">
                                                <span>${recInfo.baseLabel} <strong>${recInfo.baseVal}</strong></span>
                                                <span class="is-gold">${recInfo.advLabel} <strong>${recInfo.advValStr}</strong></span>
                                            </div>
                                        </div>
                                        <div class="zzz-rec-eff-card">
                                            <span class="zzz-rec-eff-title">${effectTitle}</span>
                                            <div class="zzz-rec-eff-spec">${t.engineSpecIntro} <strong style="color:#f59e0b;">${tRole(previewEng.role || agent.role)}</strong> :</div>
                                            <div class="zzz-rec-eff-body">${recInfo.effectHTML}</div>
                                        </div>
                                    ` : ''}
                                </div>

                                <div class="zzz-rec-eng-right">
                                    ${exclusiveEng ? `
                                        <span class="zzz-rec-eng-group-lbl is-bis">★ ${isLangEn ? 'Best in Slot' : 'BiS #1'}</span>
                                        ${renderSphere(exclusiveEng)}
                                    ` : ''}
                                    ${popularEngs.length > 0 ? `
                                        <span class="zzz-rec-eng-group-lbl" style="margin-top:4px;">${isLangEn ? 'Alternatives' : 'Alternatives'}</span>
                                        ${popularEngs.map(renderSphere).join('')}
                                    ` : ''}
                                </div>
                            </div>

                            <div class="zzz-rec-footer">
                                <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:8px;">
                                    <button type="button" class="zzz-action-pill" id="zzz-rec-eng-details" style="min-width:0;">
                                        ${isLangEn ? 'Details' : 'Détails'}
                                    </button>
                                    <button type="button" class="zzz-action-pill primary-highlight" id="zzz-rec-eng-equip" style="min-width:0;" ${previewOwned <= 0 ? 'disabled' : ''}>
                                        ${ab.engineKey === previewEng?.rawKey ? t.removeBtn : t.equipBtn}
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    const combos = prof.sets || [];
                    const subRollMap = new Map((calc.substatBreakdown || []).map(x => [x.key, x.rolls]));
                    const mainSlotsView = [4, 5, 6].map(sl => {
                        const recKeys = prof.mainBySlot[sl] || [];
                        const eqUid = ab.discs?.[sl];
                        const eqDisc = eqUid ? discByUid.get(eqUid) : null;
                        const eqMain = eqDisc ? eqDisc.mainStat : '';
                        const isCurSlot = slotNum === sl;
                        return { sl, recKeys, eqMain, isCurSlot };
                    });
                    const subRecKeys = prof.subPrio || [];

                    recommendationDrawerHTML = `
                        <div class="zzz-rec-drawer zzz-rec-v2">
                            <div class="zzz-rec-header">
                                <div class="zzz-rec-header-left">
                                    <img src="${agent.img}" class="zzz-rec-agent-ava" alt="">
                                    <div class="zzz-rec-head-meta">
                                        <span class="zzz-rec-eyebrow">
                                            <img src="assets/Icone/${recElemIcon}" alt="" onerror="this.style.display='none'">
                                            <span>${bridge.itemName(agent)} • ${tRole(agent.role)}</span>
                                        </span>
                                        <h3 class="zzz-rec-title">${isLangEn ? 'Build Recommendations' : 'Guide & Recommandations'}</h3>
                                    </div>
                                </div>
                                <button type="button" class="gacha-dialog-close" id="zzz-close-rec" aria-label="${t.close}">${closeXSvg}</button>
                            </div>

                            <div class="zzz-rec-body custom-scrollbar">
                                <div class="zzz-rec-sec-head">
                                    <span>${isLangEn ? 'Recommended Sets (4pc + 2pc)' : 'Ensembles recommandés (4P + 2P)'}</span>
                                    <span class="zzz-rec-sec-hint">${isLangEn ? 'Tap to filter' : 'Clic : filtrer'}</span>
                                </div>

                                <div class="zzz-rec-combos">
                                    ${combos.map((cb, idx) => {
                                        const s4Obj = catalogDiscMap.get(cb.set1);
                                        const s2Obj = catalogDiscMap.get(cb.set2);
                                        const isFiltered = filterSetKey === cb.set1;
                                        const s4Name = s4Obj ? bridge.itemName(s4Obj) : cb.set1;
                                        const s2Name = s2Obj ? bridge.itemName(s2Obj) : cb.set2;
                                        const eq4 = Math.min(4, calc.setCounts?.[cb.set1] || 0);
                                        const eq2 = Math.min(2, calc.setCounts?.[cb.set2] || 0);
                                        const isComboActive = eq4 >= 4 && eq2 >= 2;
                                        const stock4 = getFreeGachaDiscCount(st, cb.set1);
                                        return `
                                        <div class="zzz-rec-combo-card ${isFiltered ? 'is-filtered' : ''} ${isComboActive ? 'is-active-combo' : ''}" data-rec-filter-set="${cb.set1}" title="${s4Name} (4P) + ${s2Name} (2P)">
                                            <div class="zzz-rec-combo-top">
                                                <span class="zzz-rec-rank-tag ${idx === 0 ? 'is-top' : ''}">${idx === 0 ? '★ BiS' : `#${idx + 1}`}</span>
                                                <span class="zzz-rec-combo-prog ${isComboActive ? 'is-done' : ''}">
                                                    ${isComboActive ? `✓ ${isLangEn ? 'Active' : 'Actif'}` : `${eq4}/4 • ${eq2}/2`}
                                                </span>
                                                <button type="button" class="zzz-rec-tune-btn" data-rec-tune-set="${cb.set1}" title="${isLangEn ? 'Tune in Studio' : 'Graver au studio'}">
                                                    ${isLangEn ? 'Tune' : 'Graver'}${stock4 > 0 ? ` (${stock4})` : ''} →
                                                </button>
                                            </div>
                                            <div class="zzz-rec-combo-pair">
                                                <div class="zzz-rec-set-line">
                                                    <span class="zzz-rec-disc-mini">${s4Obj ? `<img src="${s4Obj.img}" loading="lazy" decoding="async" alt="">` : ''}</span>
                                                    <span class="zzz-rec-pbadge is-4p">${isLangEn ? '4pc' : '4P'}</span>
                                                    <span class="zzz-rec-sname">${s4Name}</span>
                                                </div>
                                                <div class="zzz-rec-set-line">
                                                    <span class="zzz-rec-disc-mini">${s2Obj ? `<img src="${s2Obj.img}" loading="lazy" decoding="async" alt="">` : ''}</span>
                                                    <span class="zzz-rec-pbadge">${isLangEn ? '2pc' : '2P'}</span>
                                                    <span class="zzz-rec-sname is-sub">${s2Name}</span>
                                                </div>
                                            </div>
                                        </div>`;
                                    }).join('')}
                                </div>

                                <div class="zzz-rec-sec-head" style="margin-top:4px;">
                                    <span>${isLangEn ? 'Main Stats (Partitions 4 • 5 • 6)' : 'Stats principales (Partitions 4 • 5 • 6)'}</span>
                                    <span class="zzz-rec-sec-hint">${isLangEn ? 'Tap to tune' : 'Clic : graver'}</span>
                                </div>

                                <div class="zzz-rec-mains-list">
                                    ${mainSlotsView.map(({ sl, recKeys, eqMain, isCurSlot }) => `
                                        <div class="zzz-rec-slot-row ${isCurSlot ? 'is-current' : ''}">
                                            <span class="zzz-rec-slot-num">[${sl}]</span>
                                            <div class="zzz-rec-slot-chips">
                                                ${recKeys.length > 0 ? recKeys.map(statKey => {
                                                    const matched = eqMain === statKey;
                                                    return `
                                                    <button type="button" class="zzz-rec-mstat-chip ${matched ? 'is-matched' : ''}" data-rec-open-bardic="${statKey}" data-rec-open-slot="${sl}">
                                                        ${matched ? '<span class="chk">✓</span>' : ''}
                                                        <span>${tStat(statKey)}</span>
                                                    </button>`;
                                                }).join('') : `<span class="zzz-rec-muted">—</span>`}
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>

                                <div class="zzz-rec-sec-head" style="margin-top:4px;">
                                    <span>${isLangEn ? 'Sub-Stat Priority' : 'Priorité des sous-stats'}</span>
                                    <span class="zzz-rec-sec-hint">${isLangEn ? 'Equipped rolls' : 'Rolls équipés'}</span>
                                </div>

                                <div class="zzz-rec-sub-list">
                                    ${subRecKeys.map((sk, idx) => {
                                        const curRolls = subRollMap.get(sk) || 0;
                                        return `
                                        <div class="zzz-rec-sub-card ${curRolls > 0 ? 'has-rolls' : ''}">
                                            <span class="zzz-rec-sub-idx">#${idx + 1}</span>
                                            <span class="zzz-rec-sub-lbl">${tStat(sk)}</span>
                                            <span class="zzz-rec-sub-cnt">${curRolls > 0 ? `×${curRolls}` : '0'}</span>
                                        </div>`;
                                    }).join('')}
                                </div>
                            </div>

                            <div class="zzz-rec-footer">
                                <button type="button" class="zzz-action-pill primary-highlight" id="zzz-rec-equip-all" style="width:100%;">
                                    ⚡ ${t.equipAllBtn} (${t.recommendedBtn})
                                </button>
                            </div>
                        </div>
                    `;
                }
            }

            const prevGridTop = mount.querySelector('.zzz-left-grid-wrap')?.scrollTop || 0;
            const prevInspTop = mount.querySelector('.zzz-center-inspector-wrap')?.scrollTop || 0;
            const prevPortalGridTop = document.querySelector('#zzz-builds-portal .zzz-mob-slot-grid-wrap')?.scrollTop || 0;

            const allMobLv0Discs = (mobileMoreMenuOpen && isMobileViewport())
                ? bs.craftedDiscs.filter(d => d.level === 0 && !d.locked && !discOwnerMap.has(d.uid))
                : [];
            const allMobLv0Gain = allMobLv0Discs.reduce((acc, d) => acc + calcDiscDismantleGain(d), 0);
            const mobActiveSetsHTML = Object.entries(calc.setCounts || {})
                .filter(([, count]) => count >= 2)
                .sort((a, b) => b[1] - a[1])
                .map(([setKey, count]) => {
                    const dObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === setKey);
                    const sName = dObj ? bridge.itemName(dObj) : setKey;
                    const pTag = count >= 4 ? (isLangEn ? '4pc' : '4P') : (isLangEn ? '2pc' : '2P');
                    return `<span class="zb-hud-chip is-set">${dObj ? `<img src="${dObj.img}" alt="">` : ''}<span class="zb-hud-set-tag">${pTag}</span><span class="zb-hud-set-name">${sName}</span></span>`;
                }).join('');

            mount.innerHTML = `
                <div class="zb-wrap">
                    <div class="zb-roster-strip">
                        ${switcherHTML}
                        <button type="button" class="zzz-pill-btn zb-subview-btn" id="btn-toggle-subview">
                            <span class="zzz-pill-icon yellow">${UI_SVGS.agentStats}</span>
                            <span class="zb-lbl-desk">${t.subStats}</span>
                            <span class="zb-lbl-mob">${t.mobStatsShort || t.subStats}</span>
                        </button>
                    </div>

                    <div class="zzz-eq-screen">
                        <img class="zzz-eq-bg-art" src="assets/splash/${agent.rawKey}.webp" decoding="async" onerror="this.onerror=null;this.src='${agent.img}';" alt="">
                        <div class="zzz-eq-bg-stripes"></div>

                        <div class="zzz-eq-topbar">
                            <div class="zzz-eq-top-left">
                                <button type="button" class="zzz-pill-btn ${(showFilterBar || (isEngineMode ? filterEngineSpecialtyOnly : hasActiveDiscFilter)) ? 'active' : ''}" id="zzz-btn-filter">
                                    <span class="zzz-pill-icon dark">${UI_SVGS.funnel}</span>
                                    <span>${t.filterBtn}${(isEngineMode ? filterEngineSpecialtyOnly : hasActiveDiscFilter) ? ' •' : ''}</span>
                                </button>
                            </div>

                            <div class="zzz-eq-top-right">
                                <div class="zzz-key-action">
                                    <span class="zzz-key-tag">R</span>
                                    <button type="button" class="zzz-round-icon-btn" id="zzz-btn-trash-one" ${!canTrashSelected ? 'disabled' : ''} title="${t.dismantleBtn}">
                                        ${UI_SVGS.trash}
                                    </button>
                                </div>
                                ${!isEngineMode ? `
                                <div class="zzz-key-action">
                                    <span class="zzz-key-tag">T</span>
                                    <button type="button" class="zzz-round-icon-btn ${selectedObj?.locked ? 'locked-active' : ''}" id="zzz-btn-lock-one" ${!selectedObj ? 'disabled' : ''} title="${isLangEn ? 'Lock' : 'Verrouiller'}">
                                        ${UI_SVGS.lock}
                                    </button>
                                </div>` : ''}

                                ${!isEngineMode ? `
                                <button type="button" class="zzz-pill-btn ${isMultiDismantleMode ? 'active' : ''}" id="zzz-btn-multi-select" ${gridItems.length === 0 ? 'disabled' : ''}>
                                    <span class="zzz-pill-icon orange">${UI_SVGS.multiCheck}</span>
                                    <span>${t.selectBtn}${isMultiDismantleMode && multiSelectedList.length > 0 ? ` (${multiSelectedList.length})` : ''}</span>
                                </button>` : ''}

                                <button type="button" class="zzz-pill-btn ${batchTrashConfirmArmed ? 'confirm-danger' : ''}" id="zzz-btn-batch-dismantle" ${!canBatchTrash ? 'disabled' : ''}>
                                    <span class="zzz-pill-icon cyan">${UI_SVGS.dismantle}</span>
                                    <span class="zzz-ico-inline">${batchTrashConfirmArmed ? `${t.confirmUnequipBtn} (${isEngineMode ? `×${spareEngCount}` : `×${batchTrashDiscs.length}`} • +${batchTrashGain} ${rIco(13)})` : batchTrashLabel}</span>
                                </button>

                                <button type="button" class="zzz-pill-btn bardic-music-btn" id="zzz-btn-open-bardic">
                                    <span class="zzz-pill-icon bardic-teal">${UI_SVGS.discTune}</span>
                                    <span>${t.customDiscBtn}${freeDiscsTotal > 0 ? ` (${freeDiscsTotal})` : ''}</span>
                                </button>
                            </div>
                        </div>
                        ${dismantleBarHTML}

                        ${showFilterBar && !isEngineMode ? `
                        <div class="zzz-filter-drawer">
                            <select id="zzz-select-set-filter" class="gacha-col-search zb-f-sel">
                                <option value="all">${t.filterAllSets}</option>
                                ${distinctSets.map(sk => {
                                    const sObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === sk);
                                    return `<option value="${sk}" ${filterSetKey === sk ? 'selected' : ''}>${sObj ? bridge.itemName(sObj) : sk}</option>`;
                                }).join('')}
                            </select>
                            ${mainStatOptions.length > 0 ? `
                            <select id="zzz-select-main-filter" class="gacha-col-search zb-f-sel">
                                <option value="all">${t.filterAllMains}</option>
                                ${mainStatOptions.map(mk => `<option value="${mk}" ${filterMainStat === mk ? 'selected' : ''}>${tStat(mk)}</option>`).join('')}
                            </select>` : ''}
                            <select id="zzz-select-disc-sort" class="gacha-col-search zb-f-sel">
                                <option value="level" ${discSortMode === 'level' ? 'selected' : ''}>${t.sortDiscLevel}</option>
                                <option value="score" ${discSortMode === 'score' ? 'selected' : ''}>${t.sortDiscScore}</option>
                                <option value="subs" ${discSortMode === 'subs' ? 'selected' : ''}>${t.sortDiscSubs}</option>
                                <option value="recent" ${discSortMode === 'recent' ? 'selected' : ''}>${t.sortDiscRecent}</option>
                            </select>
                            <button type="button" class="gacha-col-filter-btn ${!showAllPartitions ? 'active' : ''}" id="zzz-btn-slot-only">
                                ${t.slotOnly.replace('{s}', slotNum)}
                            </button>
                            <button type="button" class="gacha-col-filter-btn ${showAllPartitions ? 'active' : ''}" id="zzz-btn-all-slots">
                                ${t.allPartitions}
                            </button>
                            ${hasActiveDiscFilter ? `<button type="button" class="gacha-tb-reset visible" id="zzz-btn-reset-disc-filters">↺ ${t.resetFiltersBtn}</button>` : ''}
                        </div>` : (showFilterBar && isEngineMode ? `
                        <div class="zzz-filter-drawer">
                            <button type="button" class="gacha-col-filter-btn ${!filterEngineSpecialtyOnly ? 'active' : ''}" id="zzz-btn-eng-all">
                                ${isLangEn ? 'All W-Engines' : 'Tous les Moteurs'}
                            </button>
                            <button type="button" class="gacha-col-filter-btn ${filterEngineSpecialtyOnly ? 'active' : ''}" id="zzz-btn-eng-spec">
                                ${isLangEn ? `Specialty: ${tRole(agent.role)}` : `Spécialité : ${tRole(agent.role)}`}
                            </button>
                        </div>` : '')}

                        <div class="zzz-eq-body ${isCompareMode ? 'compare-active' : ''}">
                            <div class="zzz-left-grid-wrap">
                                ${gridItems.length > 0
                                    ? `<div class="zzz-left-grid">${leftGridHTML}</div>`
                                    : `<div style="height:100%;display:flex;align-items:center;justify-content:center;text-align:center;color:#71717a;font-size:12px;padding:16px;">${isEngineMode ? t.emptyEngineList : t.emptyDiscList}</div>`
                                }
                            </div>

                            ${centerHTML}

                            <div class="zzz-wheel-stage">
                                <div class="zzz-driver-chassis">
                                    <svg class="zzz-driver-svg" viewBox="0 0 400 400" aria-hidden="true">
                                        <polygon points="131,80.5 269,80.5 338,200 269,319.5 131,319.5 62,200" fill="#18191f" stroke="#2f313e" stroke-width="64" stroke-linejoin="round"/>
                                        <g fill="#2f313e">
                                            <circle cx="131" cy="80.5" r="56"/><circle cx="62" cy="200" r="56"/><circle cx="131" cy="319.5" r="56"/>
                                            <circle cx="269" cy="319.5" r="56"/><circle cx="338" cy="200" r="56"/><circle cx="269" cy="80.5" r="56"/>
                                        </g>
                                        <polygon points="131,80.5 269,80.5 338,200 269,319.5 131,319.5 62,200" fill="#18191f" stroke="#18191f" stroke-width="58" stroke-linejoin="round"/>
                                        <g fill="#18191f" stroke="#0c0d11" stroke-width="2.5">
                                            <circle cx="131" cy="80.5" r="53"/><circle cx="62" cy="200" r="53"/><circle cx="131" cy="319.5" r="53"/>
                                            <circle cx="269" cy="319.5" r="53"/><circle cx="338" cy="200" r="53"/><circle cx="269" cy="80.5" r="53"/>
                                        </g>
                                        <circle cx="200" cy="200" r="85" fill="#111217" stroke="#2c2e39" stroke-width="3"/>
                                        <circle cx="200" cy="200" r="76" fill="none" stroke="#07080a" stroke-width="2"/>
                                        <rect x="184" y="61" width="32" height="6" rx="3" fill="#09090d" stroke="#2f313d" stroke-width="1.5"/>
                                        <polygon points="195,293 205,293 200,299" fill="#ea580c"/>
                                    </svg>
                                    ${wheelDiscsHTML}
                                    <div class="zzz-wheel-wengine ${isEngineMode ? 'active-ring' : ''}" id="zzz-wheel-center-engine">
                                        ${eqEngineForWheel
                                            ? `<img src="${eqEngineForWheel.img}" alt="">
                                               <div class="zzz-wheel-lvl-tag"><span class="mini-s">${eqEngineForWheel.rank}</span><span>${isLangEn ? 'Lv.' : 'Niv.'} 60/60</span></div>`
                                            : `<span class="zzz-wheel-empty-num">+</span>`
                                        }
                                    </div>
                                    <div class="zzz-driver-bottom-vent"></div>
                                </div>
                            </div>
                        </div>

                        <div class="zzz-mob-wheel-hub">
                            <div class="zzz-mob-wheel-hint">${t.mobWheelHint}</div>
                            ${mobActiveSetsHTML ? `<div class="zzz-mob-active-sets">${mobActiveSetsHTML}</div>` : ''}
                            <div class="zzz-mob-action-dock">
                                <div class="zzz-mob-dock-top">
                                    <button type="button" class="zzz-mob-dock-btn is-primary" id="zzz-mob-equip-all">
                                        <span>${t.equipAllBtn}</span>
                                    </button>
                                    <button type="button" class="zzz-mob-dock-btn is-combat" id="zzz-mob-open-combat">
                                        ${UI_SVGS.combat}
                                        <span>${isLangEn ? 'Shiyu' : 'Shiyu'}</span>
                                    </button>
                                </div>
                                <button type="button" class="zzz-mob-dock-btn is-bardic" id="zzz-mob-open-bardic">
                                    <span>${t.mobStoreShort || t.customDiscBtn}${freeDiscsTotal > 0 ? ` (${freeDiscsTotal})` : ''}</span>
                                </button>
                                <button type="button" class="zzz-mob-dock-btn is-rec" id="zzz-mob-open-rec">
                                    <span>${t.recommendedBtn}</span>
                                </button>
                                <button type="button" class="zzz-mob-dock-more ${mobileMoreMenuOpen ? 'active' : ''}" id="zzz-mob-more-btn" aria-label="Options">
                                    ${UI_SVGS.moreDots}
                                </button>
                            </div>
                            ${mobileMoreMenuOpen ? `
                            <div class="zzz-mob-more-bar">
                                <button type="button" class="zzz-action-pill primary-highlight zb-mob-ov-full" id="zzz-mob-all-discs">
                                    ${t.allDiscsShowBtn} (${Object.values(ab.discs).filter(Boolean).length}/6)
                                </button>
                                <button type="button" class="zzz-action-pill ${unequipConfirmArmed ? 'confirm-danger' : ''}" id="zzz-mob-unequip-all" ${!hasAnyEquipped ? 'disabled' : ''}>
                                    ${unequipConfirmArmed ? t.confirmUnequipBtn : t.unequipAllBtn}
                                </button>
                                <button type="button" class="zzz-action-pill ${batchTrashConfirmArmed ? 'confirm-danger' : ''}" id="zzz-mob-batch-lv0" ${allMobLv0Discs.length === 0 ? 'disabled' : ''}>
                                    <span class="zzz-ico-inline">${batchTrashConfirmArmed
                                        ? `${t.confirmUnequipBtn} (×${allMobLv0Discs.length} • +${allMobLv0Gain}&nbsp;${rIco(13)})`
                                        : `${isLangEn ? 'Dismantle Lv.0' : 'Démanteler Niv. 0'}${allMobLv0Discs.length > 0 ? ` (×${allMobLv0Discs.length} • +${allMobLv0Gain}&nbsp;${rIco(13)})` : ''}`}</span>
                                </button>
                            </div>` : ''}
                        </div>

                        <div class="zzz-eq-bottombar">
                            <div class="zzz-eq-bot-left">
                                <button type="button" class="zzz-pill-btn ${isCompareMode ? 'active' : ''}" id="zzz-btn-compare">
                                    <span class="zzz-pill-icon yellow">${UI_SVGS.compare}</span>
                                    <span>${isCompareMode ? t.collapseBtn : t.compareBtn}</span>
                                </button>
                                <button type="button" class="zzz-pill-btn ${window.__zzzRecOpen ? 'active' : ''}" id="zzz-btn-recommended">
                                    <span class="zzz-pill-icon green">${UI_SVGS.recommend}</span>
                                    <span>${t.recommendedBtn}</span>
                                </button>
                                <button type="button" class="zzz-pill-btn" id="zzz-btn-all-discs">
                                    <span class="zzz-pill-icon cyan">${UI_SVGS.gridDiscs}</span>
                                    <span>${t.allDiscsBtn} (${Object.values(ab.discs).filter(Boolean).length}/6)</span>
                                </button>
                            </div>

                            <div class="zzz-eq-bot-right">
                                <button type="button" class="zzz-action-pill ${unequipConfirmArmed ? 'confirm-danger' : ''}" id="zzz-btn-unequip-all" ${!hasAnyEquipped ? 'disabled' : ''}>
                                    ${unequipConfirmArmed ? t.confirmUnequipBtn : t.unequipAllBtn}
                                </button>
                                <button type="button" class="zzz-action-pill" id="zzz-btn-equip-all">
                                    ${t.equipAllBtn}
                                </button>
                                <button type="button" class="zzz-action-pill ${!isSelectedEquippedHere && selectedObj ? 'primary-highlight' : ''}" id="zzz-btn-equip-or-remove" ${!selectedObj ? 'disabled' : ''}>
                                    ${equipBtnLabel}
                                </button>
                                <button type="button" class="zzz-action-pill ${canEnhanceSelected ? 'primary-highlight' : ''}" id="zzz-btn-enhance" ${!canEnhanceSelected ? 'disabled' : ''}>
                                    <span class="zzz-ico-inline">${!isEngineMode && selectedObj && selectedObj.level < 15 ? `${t.enhanceBtn} (+${selectedObj.level + 3} • 4 ${rIco(13)})` : t.enhanceBtn}</span>
                                </button>
                                <button type="button" class="zzz-action-pill max-enhance" id="zzz-btn-enhance-max" ${!canEnhanceMax ? 'disabled' : ''} style="${stepsToMax >= 2 ? '' : 'display:none;'}">
                                    <span class="zzz-ico-inline">+15 MAX (${maxEnhanceCost} ${rIco(13)})</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const newGridEl = mount.querySelector('.zzz-left-grid-wrap');
            if (newGridEl) newGridEl.scrollTop = prevGridTop;
            const newInspEl = mount.querySelector('.zzz-center-inspector-wrap');
            if (newInspEl) newInspEl.scrollTop = prevInspTop;

            // Montage dans le portail global (au-dessus de la topbar et de la barre basse mobile)
            const portal = getBuildsPortal();
            if (portal) {
                if (window.__zzzRecOpen && recommendationDrawerHTML) {
                    portal.innerHTML = `<div class="zzz-portal-backdrop" id="zzz-portal-backdrop">${recommendationDrawerHTML}</div>`;
                    portal.classList.add('active');
                } else if (mobileSlotDrawerOpen && isMobileViewport()) {
                    const slotTitle = isEngineMode
                        ? (t.mobEngineTitle || 'Moteur-Ampli')
                        : (t.mobSlotTitle || 'Partition [{s}]').replace('{s}', slotNum);
                    const hasActiveFilter = isEngineMode ? filterEngineSpecialtyOnly : hasActiveDiscFilter;

                    let mobInspHTML = '';
                    if (!selectedObj) {
                        mobInspHTML = `<div class="zzz-mob-insp-empty">${isEngineMode ? t.emptyEngineList : t.emptyDiscList}</div>`;
                    } else if (isEngineMode) {
                        const rawJson = EXT_DATA.engines[selectedObj.rawKey] || {};
                        const cnt = st.inventory[selectedObj.id]?.count || 1;
                        const ocTier = Math.min(5, Math.max(1, cnt));
                        const engInfo = parseEngineInfo(rawJson, selectedObj, isLangEn, ocTier - 1);
                        mobInspHTML = `
                            <div class="zzz-mob-insp-head">
                                <div style="min-width:0;flex:1;">
                                    <div class="zzz-mob-insp-title">${bridge.itemName(selectedObj)}</div>
                                    <div class="zzz-mob-insp-meta">
                                        <span class="zzz-rank-circle r-${selectedObj.rank}" style="width:18px;height:18px;font-size:10px;">${selectedObj.rank}</span>
                                        <span>${isLangEn ? 'Lv.' : 'Niv.'} 60 • ★${ocTier} • ×${cnt}</span>
                                    </div>
                                </div>
                                <div class="zzz-mob-insp-tools">
                                    <button type="button" class="zzz-round-icon-btn" id="zzz-mob-trash-one" ${!canTrashSelected ? 'disabled' : ''} title="${t.dismantleBtn}">${UI_SVGS.trash}</button>
                                    <button type="button" class="zzz-round-icon-btn ${mobileEffectExpanded ? 'locked-active' : ''}" id="zzz-mob-toggle-effect" title="${t.mobEffectToggle}">${UI_SVGS.infoCircle}</button>
                                </div>
                            </div>
                            <div class="zzz-mob-sub-grid">
                                <div class="zzz-mob-stat-chip"><span>${engInfo.baseLabel}</span><strong>${engInfo.baseVal}</strong></div>
                                <div class="zzz-mob-stat-chip hl-gold"><span>${engInfo.advLabel}</span><strong>${engInfo.advValStr}</strong></div>
                            </div>
                            ${mobileEffectExpanded ? `<div class="zzz-mob-effect-box"><div><strong>${engInfo.effectTitle || bridge.itemName(selectedObj)}</strong> (${tRole(rawJson.specialty || selectedObj.role || agent.role)})</div><div style="margin-top:3px;">${engInfo.effectHTML}</div></div>` : ''}
                        `;
                    } else {
                        const sObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === selectedObj.setKey);
                        const setName = sObj ? bridge.itemName(sObj) : selectedObj.setKey;
                        const rawDiscJson = EXT_DATA.discs[selectedObj.setKey] || {};
                        const desc2P = formatCleanDesc((isLangEn ? (rawDiscJson.twoPiece?.en || rawDiscJson.desc2?.en) : (rawDiscJson.twoPiece?.fr || rawDiscJson.desc2?.fr)) || '');
                        const desc4P = formatCleanDesc((isLangEn ? (rawDiscJson.fourPiece?.en || rawDiscJson.desc4?.en) : (rawDiscJson.fourPiece?.fr || rawDiscJson.desc4?.fr)) || '');
                        mobInspHTML = `
                            <div class="zzz-mob-insp-head">
                                <div style="min-width:0;flex:1;">
                                    <div class="zzz-mob-insp-title">${setName} [${selectedObj.slot}]</div>
                                    <div class="zzz-mob-insp-meta">
                                        <span class="zzz-rank-circle" style="width:18px;height:18px;font-size:10px;">S</span>
                                        <span>${isLangEn ? 'Lv.' : 'Niv.'} ${selectedObj.level}/15</span>
                                    </div>
                                </div>
                                <div class="zzz-mob-insp-tools">
                                    <button type="button" class="zzz-round-icon-btn ${selectedObj.locked ? 'locked-active' : ''}" id="zzz-mob-lock-one" title="${isLangEn ? 'Lock' : 'Verrouiller'}">${UI_SVGS.lock}</button>
                                    <button type="button" class="zzz-round-icon-btn" id="zzz-mob-trash-one" ${!canTrashSelected ? 'disabled' : ''} title="${t.dismantleBtn}">${UI_SVGS.trash}</button>
                                    <button type="button" class="zzz-round-icon-btn ${mobileEffectExpanded ? 'locked-active' : ''}" id="zzz-mob-toggle-effect" title="${t.mobEffectToggle}">${UI_SVGS.infoCircle}</button>
                                </div>
                            </div>
                            <div class="zzz-mob-main-stat">
                                <span>${tStat(selectedObj.mainStat)}</span>
                                <strong>${formatMainStatValue(selectedObj.mainStat, selectedObj.level)}</strong>
                            </div>
                            <div class="zzz-mob-sub-grid">
                                ${(selectedObj.substats || []).map(sub => {
                                    const isGuideSub = prof.subPrio.includes(sub.key);
                                    return `<div class="zzz-mob-stat-chip ${isGuideSub ? 'hl-gold' : ''}">
                                        <span>${tStat(sub.key)}${sub.upgrades > 0 ? `<em class="up">+${sub.upgrades}</em>` : ''}</span>
                                        <strong>${formatSubstatValue(sub)}</strong>
                                    </div>`;
                                }).join('')}
                            </div>
                            ${mobileEffectExpanded ? `<div class="zzz-mob-effect-box"><div><strong>${isLangEn ? '2pc:' : '2P :'}</strong> ${desc2P}</div><div style="margin-top:3px;"><strong>${isLangEn ? '4pc:' : '4P :'}</strong> ${desc4P}</div></div>` : ''}
                        `;
                    }

                    portal.innerHTML = `
                        <div class="zzz-portal-backdrop zzz-mob-slot-backdrop" id="zzz-portal-backdrop">
                            <div class="zzz-mob-slot-sheet">
                                <div class="zzz-rec-header">
                                    <div class="zzz-rec-header-left">
                                        <img src="${agent.img}" class="zzz-rec-agent-ava" alt="">
                                        <h3 class="zzz-rec-title">${slotTitle}</h3>
                                    </div>
                                    <div style="display:flex;align-items:center;gap:6px;">
                                        ${!isEngineMode ? `
                                        <button type="button" class="zzz-round-icon-btn ${isMultiDismantleMode ? 'locked-active' : ''}" id="zzz-mob-multi-select" ${gridItems.length === 0 ? 'disabled' : ''} style="width:30px;height:30px;" title="${t.selectBtn}" aria-label="${t.selectBtn}">
                                            ${UI_SVGS.multiCheck}
                                        </button>` : ''}
                                        <button type="button" class="zzz-pill-btn ${(showFilterBar || hasActiveFilter) ? 'active' : ''}" id="zzz-mob-slot-filter" style="height:30px;padding:2px 10px 2px 4px;font-size:10.5px;">
                                            <span class="zzz-pill-icon dark" style="width:20px;height:20px;">${UI_SVGS.funnel}</span>
                                            <span>${t.filterBtn}${hasActiveFilter ? ' •' : ''}</span>
                                        </button>
                                        <button type="button" class="zzz-rec-close-btn" id="zzz-mob-slot-close">✕</button>
                                    </div>
                                </div>

                                <div class="zzz-mob-slot-tabs">
                                    <button type="button" class="zzz-mob-stab ${isEngineMode ? 'active' : ''} ${ab.engineKey ? 'has-item' : ''}" data-mob-slot="engine">
                                        ${isLangEn ? 'W-Eng' : 'Moteur'}
                                    </button>
                                    ${[1, 2, 3, 4, 5, 6].map(s => `
                                        <button type="button" class="zzz-mob-stab ${!isEngineMode && slotNum === s ? 'active' : ''} ${ab.discs[s] ? 'has-item' : ''}" data-mob-slot="${s}">
                                            [${s}]
                                        </button>
                                    `).join('')}
                                </div>

                                <div class="zzz-mob-slot-sets">
                                    ${mobActiveSetsHTML || `<span class="zb-hud-muted">${isLangEn ? 'No active set bonus' : 'Aucun bonus de set actif'}</span>`}
                                </div>
                                ${dismantleBarHTML}

                                ${showFilterBar && !isEngineMode ? `
                                <div class="zzz-filter-drawer zb-mob-f-drawer" style="margin-top:0;flex-shrink:0;">
                                    <select id="zzz-mob-select-set" class="gacha-col-search zb-f-sel">
                                        <option value="all">${t.filterAllSets}</option>
                                        ${distinctSets.map(sk => {
                                            const sObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === sk);
                                            return `<option value="${sk}" ${filterSetKey === sk ? 'selected' : ''}>${sObj ? bridge.itemName(sObj) : sk}</option>`;
                                        }).join('')}
                                    </select>
                                    ${mainStatOptions.length > 0 ? `
                                    <select id="zzz-mob-select-main" class="gacha-col-search zb-f-sel">
                                        <option value="all">${t.filterAllMains}</option>
                                        ${mainStatOptions.map(mk => `<option value="${mk}" ${filterMainStat === mk ? 'selected' : ''}>${tStat(mk)}</option>`).join('')}
                                    </select>` : ''}
                                    <select id="zzz-mob-select-disc-sort" class="gacha-col-search zb-f-sel">
                                        <option value="level" ${discSortMode === 'level' ? 'selected' : ''}>${t.sortDiscLevel}</option>
                                        <option value="score" ${discSortMode === 'score' ? 'selected' : ''}>${t.sortDiscScore}</option>
                                        <option value="subs" ${discSortMode === 'subs' ? 'selected' : ''}>${t.sortDiscSubs}</option>
                                        <option value="recent" ${discSortMode === 'recent' ? 'selected' : ''}>${t.sortDiscRecent}</option>
                                    </select>
                                    <div style="display:flex;align-items:center;gap:5px;width:100%;">
                                        <button type="button" class="gacha-col-filter-btn ${!showAllPartitions ? 'active' : ''}" id="zzz-mob-slot-only">[${slotNum}]</button>
                                        <button type="button" class="gacha-col-filter-btn ${showAllPartitions ? 'active' : ''}" id="zzz-mob-all-slots">I–VI</button>
                                        ${hasActiveDiscFilter ? `<button type="button" class="gacha-tb-reset visible" id="zzz-mob-reset-disc-filters">↺ ${t.resetFiltersBtn}</button>` : ''}
                                    </div>
                                </div>` : (showFilterBar && isEngineMode ? `
                                <div class="zzz-filter-drawer" style="margin-top:0;flex-shrink:0;">
                                    <button type="button" class="gacha-col-filter-btn ${!filterEngineSpecialtyOnly ? 'active' : ''}" id="zzz-mob-eng-all">${isLangEn ? 'All' : 'Tous'}</button>
                                    <button type="button" class="gacha-col-filter-btn ${filterEngineSpecialtyOnly ? 'active' : ''}" id="zzz-mob-eng-spec">${tRole(agent.role)}</button>
                                </div>` : '')}

                                <div class="zzz-mob-slot-grid-wrap">
                                    ${gridItems.length > 0
                                        ? `<div class="zzz-left-grid">${leftGridHTML}</div>`
                                        : `<div style="padding:28px 12px;text-align:center;color:#71717a;font-size:12px;">
                                            <p style="margin:0 0 10px;">${isEngineMode ? t.emptyEngineList : t.emptyDiscList}</p>
                                            ${!isEngineMode ? `<button type="button" class="zzz-pill-btn bardic-music-btn" id="zzz-mob-empty-bardic" style="margin:0 auto;"><span class="zzz-pill-icon bardic-teal">${UI_SVGS.discTune}</span><span>${t.customDiscBtn}${freeDiscsTotal > 0 ? ` (${freeDiscsTotal})` : ''}</span></button>` : ''}
                                          </div>`
                                    }
                                </div>

                                <div class="zzz-mob-slot-footer">
                                    ${mobInspHTML}
                                    <div class="zzz-mob-slot-actions ${stepsToMax >= 2 ? 'cols-3' : (!isEngineMode ? 'cols-2' : 'cols-1')}">
                                        <button type="button" class="zzz-action-pill ${!isSelectedEquippedHere && selectedObj ? 'primary-highlight' : ''}" id="zzz-mob-equip-btn" ${!selectedObj ? 'disabled' : ''}>
                                            ${equipBtnLabel}
                                        </button>
                                        ${!isEngineMode ? `
                                        <button type="button" class="zzz-action-pill ${canEnhanceSelected ? 'primary-highlight' : ''}" id="zzz-mob-enh-btn" ${!canEnhanceSelected ? 'disabled' : ''}>
                                            <span class="zzz-ico-inline">${selectedObj && selectedObj.level < 15 ? `+3 (4 ${rIco(12)})` : 'MAX'}</span>
                                        </button>` : ''}
                                        ${stepsToMax >= 2 ? `
                                        <button type="button" class="zzz-action-pill max-enhance" id="zzz-mob-enh-max" ${!canEnhanceMax ? 'disabled' : ''}>
                                            <span class="zzz-ico-inline">+15 (${maxEnhanceCost} ${rIco(12)})</span>
                                        </button>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    portal.classList.add('active');
                    const newMobGrid = portal.querySelector('.zzz-mob-slot-grid-wrap');
                    if (newMobGrid) newMobGrid.scrollTop = prevPortalGridTop;
                } else {
                    clearBuildsPortal();
                }
            }

            bindRosterAndSubViewEvents(mount, ownedAgents);
            bindZZZEquipmentEvents(mount, st, pool, bs, agent, ab, selectedObj, isEngineMode, slotNum, batchTrashDiscs, allMobLv0Discs, gridItems, prof);
        }

        function switchBuildAgent(mount, newAgentKey) {
            if (!newAgentKey || newAgentKey === selectedAgentKey) return;
            resetConfirmStates();
            resetMultiDismantle();
            mobileMoreMenuOpen = false;
            mobileEffectExpanded = false;
            highlightSubKey = '';
            selectedAgentKey = newAgentKey;
            selectedItemId = null;
            window.__zzzRecEngKey = null;
            renderBuildsTab(mount);
        }

        function openAgentPickerModal(mount) {
            const bridge = window.ZZZGachaBridge;
            const overlay = document.getElementById('gacha-anim-overlay');
            if (!bridge || !overlay) return;

            const st = bridge.getState();
            const pool = bridge.getPool();
            const ownedAgents = getOwnedAgents(st, pool);
            const t = B();
            const isEn = (bridge.getLang?.() || 'fr') === 'en';

            const heartSvg = bridge.HEART_SVG || `<svg class="gacha-fav-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
            const searchSvg = bridge.SEARCH_SVG || '';
            const caretSvg = bridge.CARET_SVG || '';
            const isFavFn = (id) => (bridge.isFavorite ? bridge.isFavorite(id) : false);

            const bsPicker = ensureBuildState(st);
            let pickerDiscByUid = null;
            let scoresComputed = false;
            const recentIndex = new Map(pool.allCatalog.filter(i => i.type === 'agent').map((a, idx) => [a.rawKey, idx]));
            const metrics = new Map();
            ownedAgents.forEach(a => {
                const cnt = st.inventory[a.id]?.count || 1;
                const mLvl = Math.min(6, cnt - 1);
                const ab = st.buildSystem?.agentBuilds?.[a.rawKey];
                const eqDiscs = ab?.discs ? Object.values(ab.discs).filter(Boolean).length : 0;
                const hasEng = !!ab?.engineKey;
                metrics.set(a.rawKey, {
                    cnt, mLvl, eqDiscs, hasEng,
                    isEquipped: eqDiscs > 0 || hasEng,
                    isFull: eqDiscs === 6 && hasEng,
                    score: 0, grade: 'C',
                    recentIdx: recentIndex.get(a.rawKey) || 0
                });
            });

            function ensurePickerScores() {
                if (scoresComputed) return;
                scoresComputed = true;
                pickerDiscByUid = new Map(bsPicker.craftedDiscs.map(d => [d.uid, d]));
                ownedAgents.forEach(a => {
                    const m = metrics.get(a.rawKey);
                    if (m && m.isEquipped) {
                        const c = computeAgentStats(st, pool, a, true, pickerDiscByUid);
                        m.score = c.finalScore || 0;
                        m.grade = c.grade || 'C';
                    }
                });
            }

            const distinctElems = [...new Set(ownedAgents.map(a => a.element).filter(Boolean))];
            const distinctRoles = [...new Set(ownedAgents.map(a => a.role).filter(Boolean))];
            const countFavs = () => ownedAgents.filter(a => isFavFn(a.id)).length;

            let rankFilter = 'all';
            let elemFilter = 'all';
            let roleFilter = 'all';
            let gearFilter = 'all';
            let favOnly = false;
            let sortMode = 'default';
            let query = '';

            overlay.classList.add('active');

            function updateToolbarMeta() {
                const hasFilter = !!(query.trim() || rankFilter !== 'all' || elemFilter !== 'all' || roleFilter !== 'all' || gearFilter !== 'all' || favOnly || sortMode !== 'default');
                document.getElementById('zb-picker-reset')?.classList.toggle('visible', hasFilter);
                document.getElementById('zb-picker-clear')?.classList.toggle('visible', query.length > 0);
                document.getElementById('zb-picker-elem')?.classList.toggle('is-filtered', elemFilter !== 'all');
                document.getElementById('zb-picker-role')?.classList.toggle('is-filtered', roleFilter !== 'all');
                document.getElementById('zb-picker-sort')?.classList.toggle('is-filtered', sortMode !== 'default');
            }

            function renderPickerGridOnly() {
                const grid = document.getElementById('zb-picker-grid');
                if (!grid) return;

                let list = ownedAgents;
                if (favOnly) list = list.filter(a => isFavFn(a.id));
                if (rankFilter !== 'all') list = list.filter(a => a.rank === rankFilter);
                if (elemFilter !== 'all') list = list.filter(a => a.element === elemFilter);
                if (roleFilter !== 'all') list = list.filter(a => a.role === roleFilter);
                if (gearFilter === 'equipped') list = list.filter(a => metrics.get(a.rawKey)?.isEquipped);
                else if (gearFilter === 'full') list = list.filter(a => metrics.get(a.rawKey)?.isFull);
                if (query.trim()) {
                    const q = normText(query.trim());
                    list = list.filter(a =>
                        normText(bridge.itemName(a)).includes(q)
                        || normText(a.rawKey).includes(q)
                        || normText(tElem(a.element)).includes(q)
                        || normText(tRole(a.role)).includes(q)
                    );
                }

                const rW = { S: 0, A: 1, B: 2 };
                const ordered = [...list].sort((a, b) => {
                    const aAct = a.rawKey === selectedAgentKey ? 1 : 0;
                    const bAct = b.rawKey === selectedAgentKey ? 1 : 0;
                    if (aAct !== bAct) return bAct - aAct;

                    const aFav = isFavFn(a.id) ? 1 : 0;
                    const bFav = isFavFn(b.id) ? 1 : 0;
                    if (aFav !== bFav) return bFav - aFav;

                    const ma = metrics.get(a.rawKey);
                    const mb = metrics.get(b.rawKey);
                    if (sortMode === 'grade') {
                        if (mb.score !== ma.score) return mb.score - ma.score;
                        if (mb.eqDiscs !== ma.eqDiscs) return mb.eqDiscs - ma.eqDiscs;
                        return bridge.itemName(a).localeCompare(bridge.itemName(b));
                    }
                    if (sortMode === 'progress') {
                        const pa = ma.eqDiscs + (ma.hasEng ? 1 : 0);
                        const pb = mb.eqDiscs + (mb.hasEng ? 1 : 0);
                        if (pb !== pa) return pb - pa;
                        return mb.score - ma.score;
                    }
                    if (sortMode === 'mindscape') {
                        if (mb.cnt !== ma.cnt) return mb.cnt - ma.cnt;
                        return (rW[a.rank] ?? 9) - (rW[b.rank] ?? 9);
                    }
                    if (sortMode === 'recent') {
                        return mb.recentIdx - ma.recentIdx;
                    }
                    if (sortMode === 'az') {
                        return bridge.itemName(a).localeCompare(bridge.itemName(b));
                    }
                    const rw = (rW[a.rank] ?? 9) - (rW[b.rank] ?? 9);
                    if (rw !== 0) return rw;
                    return bridge.itemName(a).localeCompare(bridge.itemName(b));
                });

                updateToolbarMeta();

                if (ordered.length === 0) {
                    grid.innerHTML = `
                        <div class="gacha-modal-empty">
                            <span class="gacha-modal-empty-ico">${heartSvg}</span>
                            <span>${favOnly
                                ? (isEn ? 'No favorite Agents yet — tap ♥ on any card.' : 'Aucun Agent favori — cliquez sur le ♥ d\'une carte.')
                                : (isEn ? 'No Agent matches these filters.' : 'Aucun Agent ne correspond à ces filtres.')}</span>
                            <button type="button" class="gacha-tb-pill active" id="zb-picker-empty-reset">${isEn ? 'Show all' : 'Tout afficher'}</button>
                        </div>`;
                    document.getElementById('zb-picker-empty-reset')?.addEventListener('click', resetAllFilters);
                    return;
                }

                grid.innerHTML = ordered.map((a, idx) => {
                    const isAct = a.rawKey === selectedAgentKey;
                    const isFav = isFavFn(a.id);
                    const m = metrics.get(a.rawKey);
                    const mLabel = m.cnt > 7 ? `M6 +${m.cnt - 7}` : (m.mLvl >= 6 ? 'M6 MAX' : `M${m.mLvl}`);
                    const favBtn = bridge.favBtnHTML
                        ? bridge.favBtnHTML(a.id, isFav)
                        : `<button type="button" class="gacha-fav-btn ${isFav ? 'is-fav' : ''}" data-fav-toggle="${a.id}">${heartSvg}</button>`;

                    return `
                    <div class="gacha-col-card gacha-modal-card rank-${a.rank} ${isFav ? 'is-fav' : ''}" data-zb-pick-modal="${a.rawKey}"
                         style="--stagger:${Math.min(idx, 14)};${isAct ? 'border-color:#d7f70c;box-shadow:0 0 20px rgba(215,247,12,0.5);' : ''}">
                        <div class="gacha-col-visual">
                            ${isAct ? `<span class="gacha-col-rank-tag" style="background:#d7f70c;color:#000;border-color:#000;">${t.pickerActive}</span>` : ''}
                            <span class="gacha-col-dupe-tag ${m.mLvl >= 6 ? 'maxed' : ''}">${mLabel}</span>
                            <img src="${a.img}" loading="lazy" alt="${bridge.itemName(a)}" class="is-agent">
                        </div>
                        <div class="gacha-col-info has-fav">
                            <div class="gacha-col-info-txt">
                                <span class="gacha-col-name">${bridge.itemName(a)}</span>
                                <span class="gacha-col-sub">${tElem(a.element)} • ${tRole(a.role)}</span>
                            </div>
                            ${favBtn}
                        </div>
                    </div>`;
                }).join('');

                grid.querySelectorAll('[data-fav-toggle]').forEach(btn => {
                    btn.addEventListener('click', (ev) => {
                        ev.stopPropagation();
                        ev.preventDefault();
                        const id = btn.getAttribute('data-fav-toggle');
                        const nowFav = bridge.toggleFavorite ? bridge.toggleFavorite(id) : false;
                        bridge.triggerFavAnim?.(btn, nowFav);
                        bridge.bumpFavCounter?.(document.getElementById('zb-picker-fav-count'), countFavs());
                        if (favOnly && !nowFav) {
                            const card = btn.closest('.gacha-col-card');
                            card?.classList.add('is-fav-leaving');
                            setTimeout(renderPickerGridOnly, 180);
                        }
                    });
                });

                grid.querySelectorAll('[data-zb-pick-modal]').forEach(card => {
                    card.addEventListener('click', (ev) => {
                        if (ev.target.closest('.gacha-fav-btn')) return;
                        const key = card.getAttribute('data-zb-pick-modal');
                        overlay.classList.remove('active');
                        switchBuildAgent(mount, key);
                    });
                });
            }

            function resetAllFilters() {
                rankFilter = 'all';
                elemFilter = 'all';
                roleFilter = 'all';
                gearFilter = 'all';
                favOnly = false;
                sortMode = 'default';
                query = '';
                const inp = document.getElementById('zb-picker-search');
                if (inp) inp.value = '';
                const elSel = document.getElementById('zb-picker-elem');
                if (elSel) elSel.value = 'all';
                const roSel = document.getElementById('zb-picker-role');
                if (roSel) roSel.value = 'all';
                const soSel = document.getElementById('zb-picker-sort');
                if (soSel) soSel.value = 'default';
                document.getElementById('zb-picker-fav-btn')?.classList.remove('active');
                overlay.querySelectorAll('[data-zb-prank]').forEach(b => b.classList.toggle('active', b.getAttribute('data-zb-prank') === 'all'));
                overlay.querySelectorAll('[data-zb-pgear]').forEach(b => b.classList.remove('active'));
                renderPickerGridOnly();
            }

            overlay.innerHTML = `
                <div class="gacha-dialog-box">
                    <div class="gacha-dialog-head">
                        <div class="gacha-dialog-head-info">
                            <span class="gacha-patch-tag">BUILDS • ${ownedAgents.length} AGENTS</span>
                            <h2 class="gacha-panel-title">${t.pickerTitle}</h2>
                            <p class="gacha-panel-desc">${t.pickerSub.replace('{n}', ownedAgents.length)}</p>
                        </div>
                        <button type="button" class="gacha-dialog-close" id="zb-close-agent-picker" aria-label="${t.close}" title="${t.close}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                    </div>

                    <div class="gacha-toolbar">
                        <div class="gacha-tb-row">
                            <div class="gacha-search-field">
                                ${searchSvg}
                                <input type="text" class="gacha-col-search" id="zb-picker-search" placeholder="${t.pickerSearch}">
                                <button type="button" class="gacha-sf-clear" id="zb-picker-clear" aria-label="Clear">✕</button>
                            </div>
                            <button type="button" class="gacha-fav-filter-btn" id="zb-picker-fav-btn">
                                ${heartSvg}
                                <span>${isEn ? 'Favorites' : 'Favoris'}</span>
                                <span class="gacha-fav-count-pill" id="zb-picker-fav-count">${countFavs()}</span>
                            </button>
                            <div class="gacha-select-wrap">
                                <select class="gacha-tb-select" id="zb-picker-sort" aria-label="Sort">
                                    <option value="default">${isEn ? 'Sort: Default' : 'Tri : Par défaut'}</option>
                                    <option value="grade">${isEn ? 'Sort: Build Grade (SSS)' : 'Tri : Note (SSS → C)'}</option>
                                    <option value="progress">${isEn ? 'Sort: Equipped first' : 'Tri : Équipés d\'abord'}</option>
                                    <option value="mindscape">${isEn ? 'Sort: Mindscape (M6)' : 'Tri : Mindscape (M6)'}</option>
                                    <option value="recent">${isEn ? 'Sort: Newest' : 'Tri : Récents'}</option>
                                    <option value="az">${isEn ? 'Sort: A → Z' : 'Tri : A → Z'}</option>
                                </select>
                                ${caretSvg}
                            </div>
                        </div>

                        <div class="gacha-tb-row is-filters">
                            <div class="gacha-tb-pills">
                                <button type="button" class="gacha-tb-pill active" data-zb-prank="all">${t.pickerAll}</button>
                                <button type="button" class="gacha-tb-pill" data-zb-prank="S">S</button>
                                <button type="button" class="gacha-tb-pill" data-zb-prank="A">A</button>
                                <span class="gacha-tb-sep" aria-hidden="true"></span>
                                <button type="button" class="gacha-tb-pill is-toggle" data-zb-pgear="equipped">${isEn ? 'Equipped' : 'Équipés'}</button>
                                <span class="gacha-tb-sep" aria-hidden="true"></span>
                                <div class="gacha-select-wrap">
                                    <select class="gacha-tb-select is-compact" id="zb-picker-elem" aria-label="Element">
                                        <option value="all">${isEn ? 'All Elements' : 'Tous éléments'}</option>
                                        ${distinctElems.map(el => `<option value="${el}">${tElem(el)}</option>`).join('')}
                                    </select>
                                    ${caretSvg}
                                </div>
                                <div class="gacha-select-wrap">
                                    <select class="gacha-tb-select is-compact" id="zb-picker-role" aria-label="Role">
                                        <option value="all">${isEn ? 'All Roles' : 'Tous rôles'}</option>
                                        ${distinctRoles.map(ro => `<option value="${ro}">${tRole(ro)}</option>`).join('')}
                                    </select>
                                    ${caretSvg}
                                </div>
                            </div>
                            <button type="button" class="gacha-tb-reset" id="zb-picker-reset">↺ ${isEn ? 'Reset' : 'Réinit.'}</button>
                        </div>
                    </div>

                    <div class="gacha-selector-scroll custom-scrollbar">
                        <div class="gacha-selector-grid" id="zb-picker-grid"></div>
                    </div>
                </div>
            `;

            document.getElementById('zb-close-agent-picker')?.addEventListener('click', () => {
                overlay.classList.remove('active');
            });

            document.getElementById('zb-picker-fav-btn')?.addEventListener('click', (e) => {
                favOnly = !favOnly;
                e.currentTarget.classList.toggle('active', favOnly);
                renderPickerGridOnly();
            });

            document.getElementById('zb-picker-sort')?.addEventListener('change', (e) => {
                sortMode = e.target.value;
                if (sortMode === 'grade' || sortMode === 'progress') ensurePickerScores();
                renderPickerGridOnly();
            });

            document.getElementById('zb-picker-elem')?.addEventListener('change', (e) => {
                elemFilter = e.target.value;
                renderPickerGridOnly();
            });

            document.getElementById('zb-picker-role')?.addEventListener('change', (e) => {
                roleFilter = e.target.value;
                renderPickerGridOnly();
            });

            document.getElementById('zb-picker-reset')?.addEventListener('click', resetAllFilters);

            overlay.querySelectorAll('[data-zb-prank]').forEach(btn => {
                btn.addEventListener('click', () => {
                    rankFilter = btn.getAttribute('data-zb-prank');
                    overlay.querySelectorAll('[data-zb-prank]').forEach(b => b.classList.toggle('active', b === btn));
                    renderPickerGridOnly();
                });
            });

            overlay.querySelectorAll('[data-zb-pgear]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const mode = btn.getAttribute('data-zb-pgear');
                    gearFilter = (gearFilter === mode) ? 'all' : mode;
                    overlay.querySelectorAll('[data-zb-pgear]').forEach(b => b.classList.toggle('active', b.getAttribute('data-zb-pgear') === gearFilter));
                    renderPickerGridOnly();
                });
            });

            let pickerSearchTimer = null;
            const searchInp = document.getElementById('zb-picker-search');
            searchInp?.addEventListener('input', (e) => {
                query = e.target.value;
                clearTimeout(pickerSearchTimer);
                pickerSearchTimer = setTimeout(renderPickerGridOnly, 110);
            });

            document.getElementById('zb-picker-clear')?.addEventListener('click', () => {
                query = '';
                if (searchInp) { searchInp.value = ''; searchInp.focus(); }
                renderPickerGridOnly();
            });

            renderPickerGridOnly();
        }

        function bindRosterAndSubViewEvents(mount, ownedAgents) {
            document.getElementById('zb-btn-open-agent-picker')?.addEventListener('click', () => {
                openAgentPickerModal(mount);
            });

            document.getElementById('zb-btn-prev-agent')?.addEventListener('click', () => {
                if (ownedAgents.length <= 1) return;
                const idx = ownedAgents.findIndex(a => a.rawKey === selectedAgentKey);
                const prevIdx = (idx <= 0 ? ownedAgents.length - 1 : idx - 1);
                switchBuildAgent(mount, ownedAgents[prevIdx].rawKey);
            });

            document.getElementById('zb-btn-next-agent')?.addEventListener('click', () => {
                if (ownedAgents.length <= 1) return;
                const idx = ownedAgents.findIndex(a => a.rawKey === selectedAgentKey);
                const nextIdx = (idx + 1) % ownedAgents.length;
                switchBuildAgent(mount, ownedAgents[nextIdx].rawKey);
            });

            document.getElementById('btn-toggle-subview')?.addEventListener('click', () => {
                resetConfirmStates();
                mobileMoreMenuOpen = false;
                currentSubMenu = currentSubMenu === 'stats' ? 'equip' : 'stats';
                renderBuildsTab(mount);
            });

            document.getElementById('zb-btn-open-combat')?.addEventListener('click', () => {
                resetConfirmStates();
                mobileMoreMenuOpen = false;
                openCombatArena('shiyu');
            });

            document.getElementById('zzz-mob-open-combat')?.addEventListener('click', () => {
                resetConfirmStates();
                mobileMoreMenuOpen = false;
                openCombatArena('shiyu');
            });
        }

        function bindZZZEquipmentEvents(mount, st, pool, bs, agent, ab, selectedObj, isEngineMode, slotNum, batchTrashDiscs = [], allMobLv0Discs = [], gridItems = [], prof = null) {
            const bridge = window.ZZZGachaBridge;
            const portal = document.getElementById('zzz-builds-portal');
            const isLangEn = (bridge.getLang?.() || 'fr') === 'en';
            const t = B();
            const rIco = (sz = 13) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');
            const activeProf = prof || getGuideProfile(agent.rawKey);
            let curSelected = selectedObj;
            let curBatchTrashDiscs = batchTrashDiscs;

            function resolveSelected(pickId) {
                if (!pickId) return null;
                return isEngineMode
                    ? (gridItems.find(e => e.rawKey === pickId) || null)
                    : (bs.craftedDiscs.find(d => d.uid === pickId) || null);
            }

            function patchPCSelectionDOM(clickedEl) {
                curSelected = resolveSelected(selectedItemId);
                const pcGridEl = mount.querySelector('.zzz-left-grid');
                if (pcGridEl && clickedEl) {
                    pcGridEl.querySelector('.zzz-case-item.selected')?.classList.remove('selected');
                    clickedEl.classList.add('selected');
                }

                const effectiveSlot = (!isEngineMode && curSelected) ? (curSelected.slot || slotNum) : slotNum;
                const equippedObj = isEngineMode
                    ? (ab.engineKey ? pool.allCatalog.find(i => i.type === 'engine' && i.rawKey === ab.engineKey) : null)
                    : (ab.discs[effectiveSlot] ? bs.craftedDiscs.find(d => d.uid === ab.discs[effectiveSlot]) : null);

                const inspWrap = mount.querySelector('.zzz-center-inspector-wrap');
                if (inspWrap) {
                    const showSplit = isCompareMode && curSelected && equippedObj && (
                        (isEngineMode && curSelected.rawKey !== equippedObj.rawKey) ||
                        (!isEngineMode && curSelected.uid !== equippedObj.uid)
                    );
                    inspWrap.classList.toggle('compare-split', !!showSplit);
                    inspWrap.innerHTML = showSplit
                        ? `${buildInspectorPaneHTML(st, pool, agent, curSelected, isEngineMode, t.currentSelection, isLangEn, t, bridge, activeProf)}${buildInspectorPaneHTML(st, pool, agent, equippedObj, isEngineMode, t.currentlyEquipped, isLangEn, t, bridge, activeProf)}`
                        : buildInspectorPaneHTML(st, pool, agent, curSelected, isEngineMode, isCompareMode ? t.currentSelection : '', isLangEn, t, bridge, activeProf);
                    inspWrap.scrollTop = 0;
                }

                const engTotalOwned = (isEngineMode && curSelected) ? (st.inventory[curSelected.id]?.count || 0) : 0;
                const engUsedCount = (isEngineMode && curSelected) ? getEngineOwnersList(st, curSelected.rawKey).length : 0;
                const canTrashNow = isEngineMode
                    ? !!(curSelected && engTotalOwned > engUsedCount)
                    : !!(curSelected && !curSelected.locked && !getDiscOwner(st, curSelected.uid));

                const trashBtn = document.getElementById('zzz-btn-trash-one');
                if (trashBtn) trashBtn.disabled = !canTrashNow;

                const lockBtn = document.getElementById('zzz-btn-lock-one');
                if (lockBtn) {
                    lockBtn.disabled = !curSelected;
                    lockBtn.classList.toggle('locked-active', !!curSelected?.locked);
                }

                if (isEngineMode) {
                    const batchBtn = document.getElementById('zzz-btn-batch-dismantle');
                    if (batchBtn) {
                        batchTrashConfirmArmed = false;
                        clearTimeout(batchTrashConfirmTimer);
                        batchBtn.classList.remove('confirm-danger');
                        const spareCnt = Math.max(0, engTotalOwned - engUsedCount);
                        const uGain = curSelected ? (curSelected.rank === 'S' ? 40 : (curSelected.rank === 'A' ? 10 : 3)) : 0;
                        batchBtn.disabled = spareCnt <= 0;
                        const icoSpan = batchBtn.querySelector('.zzz-ico-inline');
                        if (icoSpan) {
                            icoSpan.innerHTML = spareCnt > 0
                                ? `${t.dismantleBtn} ×${spareCnt} (+${spareCnt * uGain} ${rIco(13)})`
                                : t.dismantleBtn;
                        }
                    }
                }

                const isEqHere = isEngineMode
                    ? !!(curSelected && ab.engineKey === curSelected.rawKey)
                    : !!(curSelected && ab.discs[effectiveSlot] === curSelected.uid);
                const hasEqSlot = isEngineMode ? !!ab.engineKey : !!ab.discs[effectiveSlot];
                const eqBtn = document.getElementById('zzz-btn-equip-or-remove');
                if (eqBtn) {
                    eqBtn.disabled = !curSelected;
                    eqBtn.classList.toggle('primary-highlight', !isEqHere && !!curSelected);
                    eqBtn.textContent = isEqHere ? t.removeBtn : (hasEqSlot ? t.replaceBtn : t.equipBtn);
                }

                const canEnh = !isEngineMode && curSelected && curSelected.level < 15 && st.residual >= 4;
                const enhBtn = document.getElementById('zzz-btn-enhance');
                if (enhBtn) {
                    enhBtn.disabled = !canEnh;
                    enhBtn.classList.toggle('primary-highlight', !!canEnh);
                    const enhSpan = enhBtn.querySelector('.zzz-ico-inline');
                    if (enhSpan) {
                        enhSpan.innerHTML = !isEngineMode && curSelected && curSelected.level < 15
                            ? `${t.enhanceBtn} (+${curSelected.level + 3} • 4 ${rIco(13)})`
                            : t.enhanceBtn;
                    }
                }

                const maxBtn = document.getElementById('zzz-btn-enhance-max');
                if (maxBtn) {
                    const steps = (!isEngineMode && curSelected && curSelected.level < 12)
                        ? Math.ceil((15 - curSelected.level) / 3)
                        : 0;
                    const maxCost = steps * 4;
                    if (steps >= 2) {
                        maxBtn.style.display = '';
                        maxBtn.disabled = st.residual < maxCost;
                        const maxSpan = maxBtn.querySelector('.zzz-ico-inline');
                        if (maxSpan) maxSpan.innerHTML = `+15 MAX (${maxCost} ${rIco(13)})`;
                    } else {
                        maxBtn.style.display = 'none';
                    }
                }
            }

            function patchMultiDismantleDOM(scopeRoot, clickedEl, uid) {
                const checked = multiDismantleIds.has(uid);
                if (clickedEl) {
                    clickedEl.classList.toggle('is-md-checked', checked);
                    const badge = clickedEl.querySelector('.zzz-md-check');
                    if (badge) {
                        badge.classList.toggle('checked', checked);
                        badge.textContent = checked ? '✓' : '';
                    }
                }
                const selList = bs.craftedDiscs.filter(d => multiDismantleIds.has(d.uid));
                const totalGain = selList.reduce((acc, d) => acc + calcDiscDismantleGain(d), 0);
                const bar = scopeRoot.querySelector('.zzz-dismantle-bar');
                if (bar) {
                    const cntEl = bar.querySelector('.zzz-md-count');
                    if (cntEl) cntEl.textContent = t.selectedCount.replace('{n}', selList.length);
                    const gainEl = bar.querySelector('.zzz-md-gain strong');
                    if (gainEl) gainEl.textContent = `+${totalGain}`;
                    const clearBtn = bar.querySelector('[data-md-action="clear"]');
                    if (clearBtn) clearBtn.disabled = selList.length === 0;
                    const confirmBtn = bar.querySelector('[data-md-action="confirm"]');
                    if (confirmBtn) {
                        confirmBtn.disabled = selList.length === 0;
                        confirmBtn.textContent = t.dismantleConfirmBtn.replace('{n}', selList.length);
                    }
                }
                const multiBtn = document.getElementById('zzz-btn-multi-select');
                if (multiBtn) {
                    const sp = multiBtn.querySelector('span:last-child');
                    if (sp) sp.textContent = `${t.selectBtn}${selList.length > 0 ? ` (${selList.length})` : ''}`;
                }
            }

            function patchPCLockDOM() {
                if (!curSelected || isEngineMode) return;
                const lockBtn = document.getElementById('zzz-btn-lock-one');
                if (lockBtn) lockBtn.classList.toggle('locked-active', !!curSelected.locked);
                const trashBtn = document.getElementById('zzz-btn-trash-one');
                if (trashBtn) trashBtn.disabled = !!(curSelected.locked || getDiscOwner(st, curSelected.uid));

                const rarBox = mount.querySelector('.zzz-left-grid .zzz-case-item.selected .zzz-case-rarity-lock');
                if (rarBox) {
                    rarBox.innerHTML = `<span class="r-s">S</span>${curSelected.locked ? `<span style="color:#facc15;display:inline-flex;">${UI_SVGS.lockMini}</span>` : ''}`;
                }

                if (curSelected.level === 0) {
                    curBatchTrashDiscs = gridItems.filter(d => d.level === 0 && !d.locked && !getDiscOwner(st, d.uid));
                    const batchBtn = document.getElementById('zzz-btn-batch-dismantle');
                    if (batchBtn) {
                        batchTrashConfirmArmed = false;
                        clearTimeout(batchTrashConfirmTimer);
                        batchBtn.classList.remove('confirm-danger');
                        const bGain = curBatchTrashDiscs.reduce((acc, d) => acc + calcDiscDismantleGain(d), 0);
                        batchBtn.disabled = curBatchTrashDiscs.length === 0;
                        const icoSpan = batchBtn.querySelector('.zzz-ico-inline');
                        if (icoSpan) {
                            icoSpan.innerHTML = curBatchTrashDiscs.length > 0
                                ? `${isLangEn ? 'Dismantle Lv.0' : 'Démanteler Niv. 0'} (×${curBatchTrashDiscs.length} • +${bGain} ${rIco(13)})`
                                : (isLangEn ? 'Dismantle Lv.0' : 'Démanteler Niv. 0');
                        }
                    }
                }
            }

            mount.querySelectorAll('[data-wheel-pick]').forEach(el => {
                el.addEventListener('click', () => {
                    resetConfirmStates();
                    const val = el.getAttribute('data-wheel-pick');
                    activeWheelTarget = val === 'engine' ? 'engine' : parseInt(val, 10);
                    selectedItemId = null;
                    mobileEffectExpanded = false;
                    if (isMobileViewport()) {
                        mobileSlotDrawerOpen = true;
                        mobileMoreMenuOpen = false;
                        window.__zzzRecOpen = false;
                        bridge.pushSubState?.('slot');
                    }
                    renderBuildsTab(mount);
                });
            });

            document.getElementById('zzz-wheel-center-engine')?.addEventListener('click', () => {
                resetConfirmStates();
                activeWheelTarget = 'engine';
                selectedItemId = null;
                mobileEffectExpanded = false;
                if (isMobileViewport()) {
                    mobileSlotDrawerOpen = true;
                    mobileMoreMenuOpen = false;
                    window.__zzzRecOpen = false;
                    bridge.pushSubState?.('slot');
                }
                renderBuildsTab(mount);
            });

            const toggleQuickEquip = (pickId) => {
                if (!pickId) return;
                selectedItemId = pickId;
                resetConfirmStates();
                if (isEngineMode) {
                    if (ab.engineKey === pickId) ab.engineKey = null;
                    else equipEngineUnique(st, agent.rawKey, pickId);
                } else {
                    const dObj = bs.craftedDiscs.find(x => x.uid === pickId);
                    if (!dObj) return;
                    const targetSlot = dObj.slot || slotNum;
                    if (ab.discs[targetSlot] === dObj.uid) ab.discs[targetSlot] = null;
                    else {
                        equipDiscUnique(st, agent.rawKey, targetSlot, dObj.uid);
                        activeWheelTarget = targetSlot;
                    }
                }
                bridge.saveState(st);
                renderBuildsTab(mount);
            };

            function handleMultiSelectToggle(uid) {
                const disc = bs.craftedDiscs.find(x => x.uid === uid);
                if (!disc) return false;
                if (disc.locked || getDiscOwner(st, uid)) {
                    bridge.showToast?.(B().cantSelectDisc, 'warn');
                    return false;
                }
                if (multiDismantleIds.has(uid)) multiDismantleIds.delete(uid);
                else multiDismantleIds.add(uid);
                return true;
            }

            const pcGrid = mount.querySelector('.zzz-left-grid');
            if (pcGrid) {
                pcGrid.addEventListener('click', (e) => {
                    const el = e.target.closest('[data-grid-pick]');
                    if (!el) return;
                    const pickId = el.getAttribute('data-grid-pick');
                    selectedItemId = pickId;
                    if (isMultiDismantleMode && !isEngineMode) {
                        if (handleMultiSelectToggle(pickId)) {
                            patchMultiDismantleDOM(mount, el, pickId);
                        }
                        patchPCSelectionDOM(el);
                        return;
                    }
                    patchPCSelectionDOM(el);
                });
                pcGrid.addEventListener('dblclick', (e) => {
                    if (isMultiDismantleMode) return;
                    const el = e.target.closest('[data-grid-pick]');
                    if (el) toggleQuickEquip(el.getAttribute('data-grid-pick'));
                });
            }

            const toggleMultiDismantleUI = () => {
                resetConfirmStates();
                if (isMultiDismantleMode) resetMultiDismantle();
                else isMultiDismantleMode = true;
                renderBuildsTab(mount);
            };
            document.getElementById('zzz-btn-multi-select')?.addEventListener('click', toggleMultiDismantleUI);
            document.getElementById('zzz-mob-multi-select')?.addEventListener('click', toggleMultiDismantleUI);

            document.querySelectorAll('[data-md-action]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const act = btn.getAttribute('data-md-action');
                    if (act === 'select-lv0') {
                        curBatchTrashDiscs.forEach(d => multiDismantleIds.add(d.uid));
                        renderBuildsTab(mount);
                    } else if (act === 'clear') {
                        multiDismantleIds.clear();
                        renderBuildsTab(mount);
                    } else if (act === 'cancel') {
                        resetMultiDismantle();
                        renderBuildsTab(mount);
                    } else if (act === 'confirm' && multiDismantleIds.size > 0) {
                        const uidSet = new Set(multiDismantleIds);
                        let countDone = 0;
                        let totalGain = 0;
                        bs.craftedDiscs = bs.craftedDiscs.filter(d => {
                            if (uidSet.has(d.uid) && !d.locked && !getDiscOwner(st, d.uid)) {
                                totalGain += calcDiscDismantleGain(d);
                                countDone += 1;
                                return false;
                            }
                            return true;
                        });
                        if (selectedItemId && uidSet.has(selectedItemId)) selectedItemId = null;
                        resetMultiDismantle();
                        if (countDone > 0) {
                            st.residual += totalGain;
                            st.totalDupesRes = (st.totalDupesRes || 0) + totalGain;
                            bridge.saveState(st);
                            bridge.showToast?.(B().toastDismantledBatch.replace('{n}', countDone).replace('{g}', totalGain));
                        }
                        renderBuildsTab(mount);
                    }
                });
            });

            document.getElementById('zzz-btn-filter')?.addEventListener('click', () => {
                showFilterBar = !showFilterBar;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-select-set-filter')?.addEventListener('change', (e) => {
                resetConfirmStates();
                filterSetKey = e.target.value;
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-select-main-filter')?.addEventListener('change', (e) => {
                resetConfirmStates();
                filterMainStat = e.target.value;
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-select-disc-sort')?.addEventListener('change', (e) => {
                resetConfirmStates();
                discSortMode = e.target.value;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-reset-disc-filters')?.addEventListener('click', () => {
                resetConfirmStates();
                filterSetKey = 'all';
                filterMainStat = 'all';
                showAllPartitions = false;
                discSortMode = 'level';
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-slot-only')?.addEventListener('click', () => {
                resetConfirmStates();
                showAllPartitions = false;
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-all-slots')?.addEventListener('click', () => {
                resetConfirmStates();
                showAllPartitions = true;
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-eng-all')?.addEventListener('click', () => {
                resetConfirmStates();
                filterEngineSpecialtyOnly = false;
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-eng-spec')?.addEventListener('click', () => {
                resetConfirmStates();
                filterEngineSpecialtyOnly = true;
                selectedItemId = null;
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-lock-one')?.addEventListener('click', () => {
                if (!isEngineMode && curSelected) {
                    curSelected.locked = !curSelected.locked;
                    bridge.saveState(st);
                    bridge.showToast?.(curSelected.locked ? t.toastLocked : t.toastUnlocked);
                    if (!isMultiDismantleMode && !mobileSlotDrawerOpen) {
                        patchPCLockDOM();
                    } else {
                        renderBuildsTab(mount);
                    }
                }
            });

            // Démantèle 1 exemplaire du Moteur-Ampli sélectionné OU le Disque sélectionné
            function dismantleSelectedItem() {
                if (isEngineMode && curSelected) {
                    const cnt = st.inventory[curSelected.id]?.count || 0;
                    const usedCount = getEngineOwnersList(st, curSelected.rawKey).length;
                    if (cnt > usedCount) {
                        const gain = curSelected.rank === 'S' ? 40 : (curSelected.rank === 'A' ? 10 : 3);
                        st.inventory[curSelected.id].count -= 1;
                        if (st.inventory[curSelected.id].count <= 0) {
                            delete st.inventory[curSelected.id];
                            selectedItemId = null;
                        }
                        st.residual += gain;
                        st.totalDupesRes = (st.totalDupesRes || 0) + gain;
                        bridge.saveState(st);
                        bridge.showToast?.(B().toastDismantledOne.replace('{g}', gain));
                        renderBuildsTab(mount);
                    }
                } else if (!isEngineMode && curSelected && !curSelected.locked && !getDiscOwner(st, curSelected.uid)) {
                    const idx = bs.craftedDiscs.findIndex(x => x.uid === curSelected.uid);
                    if (idx !== -1) {
                        const gain = calcDiscDismantleGain(curSelected);
                        bs.craftedDiscs.splice(idx, 1);
                        st.residual += gain;
                        st.totalDupesRes = (st.totalDupesRes || 0) + gain;
                        selectedItemId = null;
                        bridge.saveState(st);
                        bridge.showToast?.(B().toastDismantledOne.replace('{g}', gain));
                        renderBuildsTab(mount);
                    }
                }
            }

            function dismantleBatchItems() {
                if (!batchTrashConfirmArmed) {
                    batchTrashConfirmArmed = true;
                    clearTimeout(batchTrashConfirmTimer);
                    batchTrashConfirmTimer = setTimeout(() => {
                        batchTrashConfirmArmed = false;
                        const activeBtn = document.querySelector('#zzz-gacha-modal .gacha-nav-btn.active');
                        if (activeBtn?.getAttribute('data-gtab') === 'builds' && currentSubMenu === 'equip') {
                            renderBuildsTab(mount);
                        }
                    }, 2600);
                    renderBuildsTab(mount);
                    return;
                }
                batchTrashConfirmArmed = false;
                clearTimeout(batchTrashConfirmTimer);

                if (isEngineMode && curSelected) {
                    const cnt = st.inventory[curSelected.id]?.count || 0;
                    const usedCount = getEngineOwnersList(st, curSelected.rawKey).length;
                    const spare = Math.max(0, cnt - usedCount);
                    if (spare > 0) {
                        const unitGain = curSelected.rank === 'S' ? 40 : (curSelected.rank === 'A' ? 10 : 3);
                        const gain = spare * unitGain;
                        st.inventory[curSelected.id].count -= spare;
                        if (st.inventory[curSelected.id].count <= 0) {
                            delete st.inventory[curSelected.id];
                            selectedItemId = null;
                        }
                        st.residual += gain;
                        st.totalDupesRes = (st.totalDupesRes || 0) + gain;
                        bridge.saveState(st);
                        bridge.showToast?.(B().toastDismantledBatch.replace('{n}', spare).replace('{g}', gain));
                        renderBuildsTab(mount);
                    }
                } else if (!isEngineMode && curBatchTrashDiscs.length > 0) {
                    const uidSet = new Set(curBatchTrashDiscs.map(d => d.uid));
                    let totalGain = 0;
                    bs.craftedDiscs = bs.craftedDiscs.filter(d => {
                        if (uidSet.has(d.uid)) {
                            totalGain += calcDiscDismantleGain(d);
                            return false;
                        }
                        return true;
                    });
                    if (selectedItemId && uidSet.has(selectedItemId)) selectedItemId = null;
                    if (totalGain > 0) {
                        st.residual += totalGain;
                        st.totalDupesRes = (st.totalDupesRes || 0) + totalGain;
                        bridge.saveState(st);
                        bridge.showToast?.(B().toastDismantledBatch.replace('{n}', uidSet.size).replace('{g}', totalGain));
                        renderBuildsTab(mount);
                    }
                }
            }

            document.getElementById('zzz-btn-trash-one')?.addEventListener('click', dismantleSelectedItem);
            document.getElementById('zzz-btn-batch-dismantle')?.addEventListener('click', dismantleBatchItems);

            document.getElementById('zzz-btn-open-bardic')?.addEventListener('click', () => {
                resetConfirmStates();
                bardicSlot = isEngineMode ? 0 : slotNum;
                openBardicNeedleModal(mount);
            });

            document.getElementById('zzz-btn-compare')?.addEventListener('click', () => {
                isCompareMode = !isCompareMode;
                if (isCompareMode) window.__zzzRecOpen = false;
                renderBuildsTab(mount);
            });

            const openRecDrawer = () => {
                window.__zzzRecOpen = !window.__zzzRecOpen;
                if (window.__zzzRecOpen) {
                    isCompareMode = false;
                    mobileSlotDrawerOpen = false;
                    mobileMoreMenuOpen = false;
                    bridge.pushSubState?.('rec');
                } else {
                    bridge.popSubState?.();
                }
                renderBuildsTab(mount);
            };

            const closeRecDrawerUI = () => {
                window.__zzzRecOpen = false;
                bridge.popSubState?.();
                renderBuildsTab(mount);
            };

            const closeMobSlotDrawerUI = () => {
                resetMultiDismantle();
                mobileSlotDrawerOpen = false;
                mobileEffectExpanded = false;
                bridge.popSubState?.();
                renderBuildsTab(mount);
            };

            // Bouton [Recommandé] PC & Mobile
            document.getElementById('zzz-btn-recommended')?.addEventListener('click', openRecDrawer);
            document.getElementById('zzz-mob-open-rec')?.addEventListener('click', openRecDrawer);

            const openSixDiscsModal = () => {
                resetConfirmStates();
                mobileMoreMenuOpen = false;
                openAllDiscsOverviewModal(mount, st, pool, agent, ab);
            };
            document.getElementById('zzz-btn-all-discs')?.addEventListener('click', openSixDiscsModal);
            document.getElementById('zzz-mob-all-discs')?.addEventListener('click', openSixDiscsModal);

            document.getElementById('zzz-close-rec')?.addEventListener('click', closeRecDrawerUI);
            document.getElementById('zzz-mob-slot-close')?.addEventListener('click', closeMobSlotDrawerUI);

            document.getElementById('zzz-portal-backdrop')?.addEventListener('mousedown', (ev) => {
                if (ev.target.id === 'zzz-portal-backdrop') {
                    if (window.__zzzRecOpen) closeRecDrawerUI();
                    else if (mobileSlotDrawerOpen) closeMobSlotDrawerUI();
                }
            });

            const recScope = portal || mount;
            recScope.querySelectorAll('[data-rec-tune-set]').forEach(btn => {
                btn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    resetConfirmStates();
                    window.__zzzRecOpen = false;
                    clearBuildsPortal();
                    bardicSetKey = btn.getAttribute('data-rec-tune-set') || bardicSetKey;
                    bardicSlot = isEngineMode ? 0 : slotNum;
                    openBardicNeedleModal(mount);
                });
            });

            recScope.querySelectorAll('[data-rec-filter-set]').forEach(row => {
                row.addEventListener('click', (ev) => {
                    if (ev.target.closest('[data-rec-tune-set]')) return;
                    const sk = row.getAttribute('data-rec-filter-set');
                    filterSetKey = filterSetKey === sk ? 'all' : sk;
                    showFilterBar = filterSetKey !== 'all';
                    selectedItemId = null;
                    if (isMobileViewport()) {
                        window.__zzzRecOpen = false;
                        mobileSlotDrawerOpen = true;
                        bridge.showToast?.(filterSetKey === 'all' ? B().filterAllSets : `${B().filterBtn}: ${row.getAttribute('title')?.split(' (4P)')[0] || sk}`);
                    }
                    renderBuildsTab(mount);
                });
            });

            recScope.querySelectorAll('[data-rec-open-bardic]').forEach(row => {
                row.addEventListener('click', () => {
                    resetConfirmStates();
                    window.__zzzRecOpen = false;
                    clearBuildsPortal();
                    const prof = getGuideProfile(agent.rawKey);
                    if (prof.sets4[0]) bardicSetKey = prof.sets4[0];
                    const explicitSlot = parseInt(row.getAttribute('data-rec-open-slot'), 10);
                    bardicSlot = explicitSlot >= 1 && explicitSlot <= 6 ? explicitSlot : slotNum;
                    const recStatKey = row.getAttribute('data-rec-open-bardic') || '';
                    openBardicNeedleModal(mount, recStatKey);
                });
            });

            document.getElementById('zzz-rec-equip-all')?.addEventListener('click', () => {
                window.__zzzRecOpen = false;
                clearBuildsPortal();
                document.getElementById('zzz-btn-equip-all')?.click();
            });

            recScope.querySelectorAll('[data-rec-eng]').forEach(sph => {
                sph.addEventListener('click', () => {
                    window.__zzzRecEngKey = sph.getAttribute('data-rec-eng');
                    renderBuildsTab(mount);
                });
            });

            document.getElementById('zzz-rec-eng-details')?.addEventListener('click', () => {
                const targetKey = window.__zzzRecEngKey;
                if (!targetKey) return;
                if ((st.inventory[`engine_${targetKey}`]?.count || 0) > 0) {
                    selectedItemId = targetKey;
                    window.__zzzRecOpen = false;
                    if (isMobileViewport()) mobileSlotDrawerOpen = true;
                    else bridge.popSubState?.();
                    renderBuildsTab(mount);
                } else {
                    bridge.openItemModal?.('engine', targetKey);
                }
            });

            document.getElementById('zzz-rec-eng-equip')?.addEventListener('click', () => {
                const targetKey = window.__zzzRecEngKey;
                if (!targetKey || (st.inventory[`engine_${targetKey}`]?.count || 0) <= 0) return;
                if (ab.engineKey === targetKey) {
                    ab.engineKey = null;
                } else {
                    equipEngineUnique(st, agent.rawKey, targetKey);
                    selectedItemId = targetKey;
                }
                bridge.saveState(st);
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-unequip-all')?.addEventListener('click', () => {
                const t = B();
                if (!unequipConfirmArmed) {
                    unequipConfirmArmed = true;
                    clearTimeout(unequipConfirmTimer);
                    unequipConfirmTimer = setTimeout(() => {
                        unequipConfirmArmed = false;
                        ['zzz-btn-unequip-all', 'zzz-mob-unequip-all'].forEach(id => {
                            const btn = document.getElementById(id);
                            if (btn) {
                                btn.classList.remove('confirm-danger');
                                btn.textContent = B().unequipAllBtn;
                            }
                        });
                    }, 2500);
                    renderBuildsTab(mount);
                    return;
                }
                unequipConfirmArmed = false;
                clearTimeout(unequipConfirmTimer);
                ab.engineKey = null;
                ab.discs = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null };
                bridge.saveState(st);
                bridge.showToast?.(t.toastUnequippedAll, 'warn');
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-equip-all')?.addEventListener('click', () => {
                resetConfirmStates();
                const beforeSnap = JSON.stringify({ e: ab.engineKey, d: ab.discs });
                autoEquipFromGuide(st, pool, agent);
                const afterSnap = JSON.stringify({ e: ab.engineKey, d: ab.discs });
                bridge.saveState(st);
                if (beforeSnap !== afterSnap) {
                    bridge.showToast?.(B().toastEquippedAll);
                } else {
                    const isEn = (bridge.getLang?.() || 'fr') === 'en';
                    bridge.showToast?.(isEn ? 'Already optimal or no spare gear' : 'Déjà optimal ou aucun équipement libre', 'warn');
                }
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-equip-or-remove')?.addEventListener('click', () => {
                if (!curSelected) return;
                resetConfirmStates();
                if (isEngineMode) {
                    if (ab.engineKey === curSelected.rawKey) {
                        ab.engineKey = null;
                    } else {
                        equipEngineUnique(st, agent.rawKey, curSelected.rawKey);
                    }
                } else {
                    const targetSlot = curSelected.slot || slotNum;
                    if (ab.discs[targetSlot] === curSelected.uid) {
                        ab.discs[targetSlot] = null;
                    } else {
                        equipDiscUnique(st, agent.rawKey, targetSlot, curSelected.uid);
                        activeWheelTarget = targetSlot;
                    }
                }
                bridge.saveState(st);
                renderBuildsTab(mount);
            });

            document.getElementById('zzz-btn-enhance')?.addEventListener('click', () => {
                if (!isEngineMode && curSelected && curSelected.level < 15 && st.residual >= 4) {
                    resetConfirmStates();
                    st.residual -= 4;
                    upgradeDiscOneStep(curSelected);
                    bridge.saveState(st);
                    renderBuildsTab(mount);
                }
            });

            const executeEnhanceMax = () => {
                if (isEngineMode || !curSelected || curSelected.level >= 15) return;
                const steps = Math.ceil((15 - curSelected.level) / 3);
                const cost = steps * 4;
                if (st.residual < cost) return;
                resetConfirmStates();
                st.residual -= cost;
                while (curSelected.level < 15) {
                    upgradeDiscOneStep(curSelected);
                }
                bridge.saveState(st);
                bridge.showToast?.(B().toastEnhancedMax);
                renderBuildsTab(mount);
            };
            document.getElementById('zzz-btn-enhance-max')?.addEventListener('click', executeEnhanceMax);

            // --- Écouteurs dédiés Mobile Hub & Mobile Slot Drawer ---
            document.getElementById('zzz-mob-equip-all')?.addEventListener('click', () => {
                document.getElementById('zzz-btn-equip-all')?.click();
            });
            document.getElementById('zzz-mob-open-bardic')?.addEventListener('click', () => {
                resetConfirmStates();
                mobileMoreMenuOpen = false;
                bardicSlot = isEngineMode ? 0 : slotNum;
                openBardicNeedleModal(mount);
            });
            document.getElementById('zzz-mob-more-btn')?.addEventListener('click', () => {
                resetConfirmStates();
                mobileMoreMenuOpen = !mobileMoreMenuOpen;
                renderBuildsTab(mount);
            });
            document.getElementById('zzz-mob-unequip-all')?.addEventListener('click', () => {
                document.getElementById('zzz-btn-unequip-all')?.click();
            });
            document.getElementById('zzz-mob-batch-lv0')?.addEventListener('click', () => {
                if (!allMobLv0Discs.length) return;
                if (!batchTrashConfirmArmed) {
                    batchTrashConfirmArmed = true;
                    clearTimeout(batchTrashConfirmTimer);
                    batchTrashConfirmTimer = setTimeout(() => {
                        batchTrashConfirmArmed = false;
                        const activeBtn = document.querySelector('#zzz-gacha-modal .gacha-nav-btn.active');
                        if (activeBtn?.getAttribute('data-gtab') === 'builds' && currentSubMenu === 'equip') {
                            renderBuildsTab(mount);
                        }
                    }, 2600);
                    renderBuildsTab(mount);
                    return;
                }
                batchTrashConfirmArmed = false;
                clearTimeout(batchTrashConfirmTimer);
                const uidSet = new Set(allMobLv0Discs.map(d => d.uid));
                let totalGain = 0;
                bs.craftedDiscs = bs.craftedDiscs.filter(d => {
                    if (uidSet.has(d.uid)) {
                        totalGain += calcDiscDismantleGain(d);
                        return false;
                    }
                    return true;
                });
                if (selectedItemId && uidSet.has(selectedItemId)) selectedItemId = null;
                if (totalGain > 0) {
                    st.residual += totalGain;
                    st.totalDupesRes = (st.totalDupesRes || 0) + totalGain;
                    bridge.saveState(st);
                    bridge.showToast?.(B().toastDismantledBatch.replace('{n}', uidSet.size).replace('{g}', totalGain));
                    mobileMoreMenuOpen = false;
                    renderBuildsTab(mount);
                }
            });

            if (portal && mobileSlotDrawerOpen) {
                portal.querySelectorAll('[data-mob-slot]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        resetConfirmStates();
                        const val = btn.getAttribute('data-mob-slot');
                        activeWheelTarget = val === 'engine' ? 'engine' : parseInt(val, 10);
                        selectedItemId = null;
                        mobileEffectExpanded = false;
                        renderBuildsTab(mount);
                    });
                });
                const mobGrid = portal.querySelector('.zzz-left-grid');
                if (mobGrid) {
                    mobGrid.addEventListener('click', (e) => {
                        const qBtn = e.target.closest('[data-mob-quick-equip]');
                        if (qBtn) {
                            e.stopPropagation();
                            lastMobTapId = null;
                            lastMobTapTime = 0;
                            toggleQuickEquip(qBtn.getAttribute('data-mob-quick-equip'));
                            return;
                        }
                        const el = e.target.closest('[data-grid-pick]');
                        if (!el) return;
                        const pickId = el.getAttribute('data-grid-pick');
                        selectedItemId = pickId;
                        if (isMultiDismantleMode && !isEngineMode) {
                            if (handleMultiSelectToggle(pickId)) {
                                patchMultiDismantleDOM(portal, el, pickId);
                            }
                            return;
                        }
                        const now = Date.now();
                        if (pickId && pickId === lastMobTapId && (now - lastMobTapTime) < 360) {
                            lastMobTapId = null;
                            lastMobTapTime = 0;
                            toggleQuickEquip(pickId);
                            return;
                        }
                        lastMobTapId = pickId;
                        lastMobTapTime = now;
                        renderBuildsTab(mount);
                    });
                }
                document.getElementById('zzz-mob-slot-filter')?.addEventListener('click', () => {
                    showFilterBar = !showFilterBar;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-select-set')?.addEventListener('change', (e) => {
                    resetConfirmStates();
                    filterSetKey = e.target.value;
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-select-main')?.addEventListener('change', (e) => {
                    resetConfirmStates();
                    filterMainStat = e.target.value;
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-select-disc-sort')?.addEventListener('change', (e) => {
                    resetConfirmStates();
                    discSortMode = e.target.value;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-reset-disc-filters')?.addEventListener('click', () => {
                    resetConfirmStates();
                    filterSetKey = 'all';
                    filterMainStat = 'all';
                    showAllPartitions = false;
                    discSortMode = 'level';
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-slot-only')?.addEventListener('click', () => {
                    resetConfirmStates();
                    showAllPartitions = false;
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-all-slots')?.addEventListener('click', () => {
                    resetConfirmStates();
                    showAllPartitions = true;
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-eng-all')?.addEventListener('click', () => {
                    resetConfirmStates();
                    filterEngineSpecialtyOnly = false;
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-eng-spec')?.addEventListener('click', () => {
                    resetConfirmStates();
                    filterEngineSpecialtyOnly = true;
                    selectedItemId = null;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-empty-bardic')?.addEventListener('click', () => {
                    mobileSlotDrawerOpen = false;
                    clearBuildsPortal();
                    bardicSlot = slotNum;
                    openBardicNeedleModal(mount);
                });
                document.getElementById('zzz-mob-lock-one')?.addEventListener('click', () => {
                    document.getElementById('zzz-btn-lock-one')?.click();
                });
                document.getElementById('zzz-mob-trash-one')?.addEventListener('click', dismantleSelectedItem);
                document.getElementById('zzz-mob-toggle-effect')?.addEventListener('click', () => {
                    mobileEffectExpanded = !mobileEffectExpanded;
                    renderBuildsTab(mount);
                });
                document.getElementById('zzz-mob-equip-btn')?.addEventListener('click', () => {
                    document.getElementById('zzz-btn-equip-or-remove')?.click();
                });
                document.getElementById('zzz-mob-enh-btn')?.addEventListener('click', () => {
                    document.getElementById('zzz-btn-enhance')?.click();
                });
                document.getElementById('zzz-mob-enh-max')?.addEventListener('click', executeEnhanceMax);
            }
        }

        function formatAggSubVal(item, isEn) {
            if (!item.isPct) return `+${Math.round(item.value)}`;
            const clean = Number(item.value).toFixed(1).replace('.0', '');
            return `+${isEn ? clean : clean.replace('.', ',')} %`;
        }

        function buildSubstatSummaryHTML(calc, bridge, t, showAll = false, activeHlKey = '', idPrefix = 'zb-st') {
            const isEn = (bridge.getLang?.() || 'fr') === 'en';
            const list = calc.substatBreakdown || [];
            if (list.length === 0) {
                return `
                    <div class="zb-sub-panel">
                        <div class="zb-sub-head">
                            <span class="zb-sub-title">${t.subBreakdownTitle}</span>
                        </div>
                        <div class="zb-sub-empty">${t.noDiscsEquipped}</div>
                    </div>`;
            }

            const usefulList = list.filter(s => s.isRec);
            const otherList = list.filter(s => !s.isRec);
            const showEverything = showAll || usefulList.length === 0;
            const visibleList = showEverything ? list : usefulList;

            return `
                <div class="zb-sub-panel">
                    <div class="zb-sub-head">
                        <div class="zb-sub-head-left">
                            <span class="zb-sub-title">${t.subBreakdownTitle}</span>
                            <span class="zb-sub-useful-tag">${t.usefulCountTag.replace('{n}', calc.effectiveSubRolls)}</span>
                        </div>
                        <div class="zb-sub-head-actions">
                            ${activeHlKey ? `<button type="button" class="zb-sub-mini-btn active" data-sub-clear="1">✕ ${tStat(activeHlKey)}</button>` : ''}
                            ${usefulList.length > 0 && otherList.length > 0 ? `
                            <button type="button" class="zb-sub-mini-btn ${showAll ? 'active' : ''}" id="${idPrefix}-toggle-other">
                                ${showAll ? t.hideOtherSubs : t.showOtherSubs.replace('{n}', otherList.length)}
                            </button>` : ''}
                        </div>
                    </div>

                    <div class="zb-sub-grid">
                        ${visibleList.map(item => {
                            const isHl = activeHlKey === item.key;
                            const valStr = formatAggSubVal(item, isEn);
                            return `
                            <button type="button" class="zb-sub-pill ${item.isRec ? 'is-rec' : ''} ${isHl ? 'is-hl' : ''}"
                                    data-sub-hl="${item.key}" title="${tStat(item.key)} : ×${item.rolls} (${valStr})">
                                <span class="zb-sub-roll">×${item.rolls}</span>
                                <span class="zb-sub-name">${tStat(item.key)}</span>
                                <span class="zb-sub-val">${valStr}</span>
                            </button>`;
                        }).join('')}
                    </div>
                </div>`;
        }

        function buildAllDiscsGridHTML(st, pool, ab, prof, bridge, t, activeHlKey = '', slotGrades = null) {
            const bs = ensureBuildState(st);
            const isEn = (bridge.getLang?.() || 'fr') === 'en';

            const cardsHTML = [1, 2, 3, 4, 5, 6].map((slot, idx) => {
                const uid = ab.discs?.[slot];
                const disc = uid ? bs.craftedDiscs.find(x => x.uid === uid) : null;
                if (!disc) {
                    return `
                    <div class="zb-disc-ov-card is-empty ${activeHlKey ? 'is-dimmed' : ''}" data-ov-slot="${slot}" data-ov-uid="" style="--stagger:${idx};">
                        <span class="zzz-wheel-empty-num" style="font-size:20px;">[${slot}]</span>
                        <span style="font-size:11px;font-weight:800;">${t.emptySlotLbl}</span>
                    </div>`;
                }

                const sObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === disc.setKey);
                const setName = sObj ? bridge.itemName(sObj) : disc.setKey;
                const subs = disc.substats || [];
                const hasHlSub = !!(activeHlKey && subs.some(s => s.key === activeHlKey));
                const recMains = slot >= 4 ? (prof.mainBySlot[slot] || []) : [];
                const isRecMain = slot >= 4 && recMains.includes(disc.mainStat);
                const isOffMain = slot >= 4 && recMains.length > 0 && !isRecMain;
                const gInfo = slotGrades ? slotGrades[slot] : null;
                const gCls = gInfo ? (gInfo.grade.startsWith('S') ? 'is-s' : (gInfo.grade === 'A' ? 'is-a' : 'is-low')) : '';

                return `
                <div class="zb-disc-ov-card ${activeHlKey ? (hasHlSub ? 'is-match' : 'is-dimmed') : ''} ${isOffMain ? 'is-off-main' : ''}"
                     data-ov-slot="${slot}" data-ov-uid="${disc.uid}" style="--stagger:${idx};">
                    <div class="zb-disc-ov-head">
                        <div class="zb-disc-ov-head-info">
                            <span class="zb-disc-ov-title">${setName} [${slot}]</span>
                            <div class="zb-disc-ov-meta">
                                <span class="zzz-rank-circle" style="width:17px;height:17px;font-size:10px;">S</span>
                                <span class="${disc.level < 15 ? 'zb-ov-lvl-low' : ''}">${isEn ? 'Lv.' : 'Niv.'} ${disc.level}/15</span>
                                ${gInfo ? `<span class="zb-ov-grade-pill ${gCls}">${gInfo.grade}</span>` : ''}
                                ${disc.locked ? `<span style="color:#facc15;display:inline-flex;">${UI_SVGS.lockMini}</span>` : ''}
                            </div>
                        </div>
                        <div class="zb-disc-ov-art">
                            ${sObj ? `<img src="${sObj.img}" alt="${setName}">` : ''}
                        </div>
                    </div>

                    <div class="zb-disc-ov-main ${isRecMain ? 'is-rec-main' : (isOffMain ? 'is-warn-main' : '')}">
                        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${tStat(disc.mainStat)}${isOffMain ? ' ⚠' : ''}</span>
                        <span style="white-space:nowrap;">${formatMainStatValue(disc.mainStat, disc.level)}</span>
                    </div>

                    <div class="zb-disc-ov-subs">
                        ${subs.map(sub => {
                            const isRec = prof.subPrio.includes(sub.key);
                            const isHlLine = activeHlKey === sub.key;
                            return `
                            <div class="zb-disc-ov-sub ${isRec ? 'is-rec' : ''} ${isHlLine ? 'is-hl-line' : ''}">
                                <span class="zb-disc-ov-sub-left">
                                    <span class="zb-disc-ov-sub-name">${tStat(sub.key)}</span>
                                    ${sub.upgrades > 0 ? `<span class="zb-ov-up">+${sub.upgrades}</span>` : ''}
                                </span>
                                <span class="zb-disc-ov-sub-val">${formatSubstatValue(sub)}</span>
                            </div>`;
                        }).join('')}
                    </div>
                </div>`;
            }).join('');

            return `<div class="zb-discs-ov-wrap"><div class="zb-discs-ov-grid">${cardsHTML}</div></div>`;
        }

        function jumpToDiscSlotFromOverview(mount, slot, uid) {
            const bridge = window.ZZZGachaBridge;
            resetConfirmStates();
            currentSubMenu = 'equip';
            activeWheelTarget = slot;
            selectedItemId = uid || null;
            mobileEffectExpanded = false;
            if (isMobileViewport()) {
                mobileSlotDrawerOpen = true;
                mobileMoreMenuOpen = false;
                window.__zzzRecOpen = false;
                bridge?.pushSubState?.('slot');
            }
            renderBuildsTab(mount);
        }

        function bindStatsOverviewEvents(mount) {
            document.getElementById('zb-btn-toggle-all-discs')?.addEventListener('click', () => {
                showStatsAllDiscs = !showStatsAllDiscs;
                if (!showStatsAllDiscs) highlightSubKey = '';
                renderBuildsTab(mount);
            });

            document.getElementById('zb-st-toggle-other')?.addEventListener('click', () => {
                showAllSubstatPills = !showAllSubstatPills;
                renderBuildsTab(mount);
            });

            mount.querySelectorAll('[data-st-mobtab]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const next = btn.getAttribute('data-st-mobtab') || 'stats';
                    if (next === statsMobSubTab) return;
                    statsMobSubTab = next;
                    if (next === 'discs') showStatsAllDiscs = true;
                    renderBuildsTab(mount);
                });
            });

            mount.querySelectorAll('[data-st-jump]').forEach(el => {
                el.addEventListener('click', () => {
                    const raw = el.getAttribute('data-st-jump');
                    const uid = el.getAttribute('data-st-uid') || null;
                    const target = raw === 'engine' ? 'engine' : (parseInt(raw, 10) || 1);
                    jumpToDiscSlotFromOverview(mount, target, uid);
                });
            });

            mount.querySelectorAll('[data-st-bardic]').forEach(el => {
                el.addEventListener('click', () => {
                    bardicSlot = 0;
                    openBardicNeedleModal(mount);
                });
            });

            mount.querySelectorAll('[data-sub-clear]').forEach(btn => {
                btn.addEventListener('click', () => {
                    highlightSubKey = '';
                    renderBuildsTab(mount);
                });
            });

            mount.querySelectorAll('[data-sub-hl]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const key = btn.getAttribute('data-sub-hl');
                    highlightSubKey = (highlightSubKey === key) ? '' : key;
                    if (highlightSubKey && !showStatsAllDiscs) {
                        showStatsAllDiscs = true;
                    }
                    renderBuildsTab(mount);
                });
            });

            mount.querySelectorAll('[data-ov-slot]').forEach(card => {
                card.addEventListener('click', () => {
                    const slot = parseInt(card.getAttribute('data-ov-slot'), 10) || 1;
                    const uid = card.getAttribute('data-ov-uid') || null;
                    jumpToDiscSlotFromOverview(mount, slot, uid);
                });
            });
        }

        function openAllDiscsOverviewModal(mount, st, pool, agent, ab) {
            const bridge = window.ZZZGachaBridge;
            const overlay = document.getElementById('gacha-anim-overlay');
            if (!bridge || !overlay) return;

            const t = B();
            const prof = getGuideProfile(agent.rawKey);
            const calc = computeAgentStats(st, pool, agent);
            let localShowAllSubs = showAllSubstatPills;
            let localHlKey = '';

            overlay.classList.add('active');

            function renderModal() {
                const prevScroll = overlay.querySelector('.zb-ov-modal-scroll')?.scrollTop || 0;
                const eqCount = Object.values(ab.discs || {}).filter(Boolean).length;

                overlay.innerHTML = `
                    <div class="gacha-dialog-box zb-ov-modal-box">
                        <div class="gacha-dialog-head">
                            <div class="gacha-dialog-head-info">
                                <span class="gacha-patch-tag">${bridge.itemName(agent)} • ${eqCount}/6 • ${calc.grade}</span>
                                <h2 class="gacha-panel-title">${t.allDiscsModalTitle}</h2>
                                <p class="gacha-panel-desc">${t.allDiscsModalHint}</p>
                            </div>
                            <button type="button" class="gacha-dialog-close" id="zb-close-ov-modal" aria-label="${t.close}" title="${t.close}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                        </div>

                        <div class="zb-ov-modal-scroll custom-scrollbar">
                            ${buildSubstatSummaryHTML(calc, bridge, t, localShowAllSubs, localHlKey, 'zb-ovm')}
                            ${buildAllDiscsGridHTML(st, pool, ab, prof, bridge, t, localHlKey, calc.slotGrades)}
                        </div>
                    </div>
                `;

                const sc = overlay.querySelector('.zb-ov-modal-scroll');
                if (sc) sc.scrollTop = prevScroll;

                document.getElementById('zb-close-ov-modal')?.addEventListener('click', () => {
                    overlay.classList.remove('active');
                    renderBuildsTab(mount);
                });

                document.getElementById('zb-ovm-toggle-other')?.addEventListener('click', () => {
                    localShowAllSubs = !localShowAllSubs;
                    showAllSubstatPills = localShowAllSubs;
                    renderModal();
                });

                overlay.querySelectorAll('[data-sub-clear]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        localHlKey = '';
                        renderModal();
                    });
                });

                overlay.querySelectorAll('[data-sub-hl]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const key = btn.getAttribute('data-sub-hl');
                        localHlKey = (localHlKey === key) ? '' : key;
                        renderModal();
                    });
                });

                overlay.querySelectorAll('[data-ov-slot]').forEach(card => {
                    card.addEventListener('click', () => {
                        const slot = parseInt(card.getAttribute('data-ov-slot'), 10) || 1;
                        const uid = card.getAttribute('data-ov-uid') || null;
                        overlay.classList.remove('active');
                        jumpToDiscSlotFromOverview(mount, slot, uid);
                    });
                });
            }

            renderModal();
        }

        function renderSubMenuStats(st, agent, ab, calc, pool, prof, bridge, t) {
            const elemIcon = ELEM_ICON_MAP[agent.element] || 'physique.webp';
            const isEn = (bridge.getLang?.() || 'fr') === 'en';
            const elemLabel = tElem(agent.element);
            const roleLabel = tRole(agent.role);
            const factionLabel = (typeof window.translateFactionName === 'function' ? window.translateFactionName(agent.faction) : agent.faction) || 'New Eridu';
            const eqDiscsCount = Object.values(ab.discs || {}).filter(Boolean).length;
            const agentDisplayName = bridge.itemName(agent);

            const gradePalette = {
                SSS: { col: '#d7f70c', glow: 'rgba(215, 247, 12, 0.55)' },
                SS:  { col: '#facc15', glow: 'rgba(250, 204, 21, 0.5)' },
                S:   { col: '#fbbf24', glow: 'rgba(251, 191, 36, 0.45)' },
                A:   { col: '#c084fc', glow: 'rgba(192, 132, 252, 0.45)' },
                B:   { col: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)' },
                C:   { col: '#a1a1aa', glow: 'rgba(161, 161, 170, 0.3)' }
            };
            const gPal = gradePalette[calc.grade] || gradePalette.C;
            const ringCirc = 314.16;
            const ringOffset = (ringCirc * (1 - Math.min(100, Math.max(0, calc.finalScore)) / 100)).toFixed(1);

            // Radar Tactique 5 axes (SVG mathématique exact)
            const bd = calc.breakdown || {
                levels: { pct: 0 }, engine: { pct: 0 }, sets: { pct: 0 }, mains: { pct: 0 }, subs: { pct: 0 }
            };
            const radarAxes = [
                { key: 'levels', lbl: isEn ? 'Levels' : 'Niveaux', pct: bd.levels.pct, angle: -90 },
                { key: 'engine', lbl: isEn ? 'W-Eng' : 'Moteur',   pct: bd.engine.pct, angle: -18 },
                { key: 'sets',   lbl: 'Sets',                      pct: bd.sets.pct,   angle: 54 },
                { key: 'mains',  lbl: isEn ? 'Main' : 'Princ.',    pct: bd.mains.pct,  angle: 126 },
                { key: 'subs',   lbl: isEn ? 'Subs' : 'Sous-st.',  pct: bd.subs.pct,   angle: 198 }
            ];
            const rCx = 110, rCy = 104, rMax = 58;
            const polyAt = (ratio) => radarAxes.map(ax => {
                const rad = (ax.angle * Math.PI) / 180;
                return `${(rCx + Math.cos(rad) * rMax * ratio).toFixed(1)},${(rCy + Math.sin(rad) * rMax * ratio).toFixed(1)}`;
            }).join(' ');
            const dataPoints = radarAxes.map(ax => {
                const rad = (ax.angle * Math.PI) / 180;
                const r = rMax * (Math.max(12, ax.pct) / 100);
                return { x: rCx + Math.cos(rad) * r, y: rCy + Math.sin(rad) * r, ax };
            });
            const dataPolyStr = dataPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

            // Cinéma Mental M0 -> M6 (+ Surcharge Prismatique)
            const mindscapeSegmentsHTML = [1, 2, 3, 4, 5, 6].map(n => `
                <span class="zb-st-ms-seg ${calc.mindscape >= n ? 'is-on' : ''}" title="M${n}"></span>
            `).join('');

            // Module Moteur-Ampli équipé
            const eqEngObj = ab.engineKey ? pool.allCatalog.find(i => i.type === 'engine' && i.rawKey === ab.engineKey) : null;
            let engineCardHTML = '';
            if (eqEngObj) {
                const rawEngJson = EXT_DATA.engines[eqEngObj.rawKey] || {};
                const engCnt = st.inventory[eqEngObj.id]?.count || 1;
                const ocTier = Math.min(5, Math.max(1, engCnt));
                const engInfo = parseEngineInfo(rawEngJson, eqEngObj, isEn, ocTier - 1);
                engineCardHTML = `
                    <button type="button" class="zb-st-eng-card rank-${eqEngObj.rank}" data-st-jump="engine" data-st-uid="${eqEngObj.rawKey}">
                        <div class="zb-st-eng-art">
                            <img src="${eqEngObj.img}" alt="${bridge.itemName(eqEngObj)}">
                            <span class="zzz-rank-circle r-${eqEngObj.rank} zb-st-eng-rk">${eqEngObj.rank}</span>
                        </div>
                        <div class="zb-st-eng-body">
                            <div class="zb-st-eng-top">
                                <span class="zb-st-eng-name">${bridge.itemName(eqEngObj)}</span>
                                ${calc.isBiSEngine
                                    ? `<span class="zb-st-eng-tag is-bis">★ BiS</span>`
                                    : (calc.isGuideEngine ? `<span class="zb-st-eng-tag is-rec">★ Guide</span>` : '')}
                            </div>
                            <div class="zb-st-eng-meta">${isEn ? 'Lv.' : 'Niv.'} 60/60 • ★${ocTier} • ${tRole(rawEngJson.specialty || eqEngObj.role || agent.role)}</div>
                            <div class="zb-st-eng-stats">
                                <span>${engInfo.baseLabel} <strong>${engInfo.baseVal}</strong></span>
                                <span class="is-gold">${engInfo.advLabel} <strong>${engInfo.advValStr}</strong></span>
                            </div>
                        </div>
                        <span class="zb-st-card-arrow" aria-hidden="true">${UI_SVGS.chevRight}</span>
                    </button>`;
            } else {
                engineCardHTML = `
                    <button type="button" class="zb-st-eng-card is-empty" data-st-jump="engine">
                        <span class="zb-st-eng-empty-ico">+</span>
                        <div class="zb-st-eng-body">
                            <span class="zb-st-eng-name">${isEn ? 'No W-Engine Equipped' : 'Aucun Moteur-Ampli équipé'}</span>
                            <span class="zb-st-eng-meta">${isEn ? 'Tap to equip a W-Engine' : 'Cliquez pour équiper un Moteur-Ampli'}</span>
                        </div>
                        <span class="zb-st-card-arrow" aria-hidden="true">${UI_SVGS.chevRight}</span>
                    </button>`;
            }

            // Ensembles actifs (2P / 4P) avec visuel du disque + effet officiel
            const activeSetsEntries = Object.entries(calc.setCounts || {})
                .filter(([, cnt]) => cnt >= 2)
                .sort((a, b) => b[1] - a[1]);

            const activeSetsCardsHTML = activeSetsEntries.length > 0
                ? activeSetsEntries.map(([setKey, cnt]) => {
                    const dObj = pool.allCatalog.find(i => i.type === 'disc' && i.rawKey === setKey);
                    const sName = dObj ? bridge.itemName(dObj) : setKey;
                    const rawD = EXT_DATA.discs[setKey] || {};
                    const desc2 = formatCleanDesc((isEn ? (rawD.twoPiece?.en || rawD.desc2?.en) : (rawD.twoPiece?.fr || rawD.desc2?.fr)) || '');
                    const desc4 = cnt >= 4 ? formatCleanDesc((isEn ? (rawD.fourPiece?.en || rawD.desc4?.en) : (rawD.fourPiece?.fr || rawD.desc4?.fr)) || '') : '';
                    const isGuideSet = (cnt >= 4 && prof.sets4.includes(setKey)) || (cnt >= 2 && (prof.sets4.includes(setKey) || prof.sets2.includes(setKey)));
                    return `
                    <div class="zb-st-set-card ${cnt >= 4 ? 'is-4p' : ''}">
                        <div class="zb-st-set-head">
                            ${dObj ? `<img src="${dObj.img}" alt="${sName}">` : ''}
                            <span class="zb-st-set-badge ${cnt >= 4 ? 'is-4p' : ''}">${cnt >= 4 ? (isEn ? '4pc' : '4P') : (isEn ? '2pc' : '2P')}</span>
                            <strong class="zb-st-set-name">${sName}</strong>
                            ${isGuideSet ? `<span class="zb-st-set-check" title="Guide">✓</span>` : ''}
                        </div>
                        <div class="zb-st-set-eff">
                            <div><span class="lbl">2P</span> ${desc2}</div>
                            ${desc4 ? `<div style="margin-top:2px;"><span class="lbl is-4p">4P</span> ${desc4}</div>` : ''}
                        </div>
                    </div>`;
                }).join('')
                : `<div class="zb-st-empty-note">${isEn ? 'No active 2-piece or 4-piece bonus yet.' : 'Aucun bonus 2 pièces ou 4 pièces actif.'}</div>`;

            // Lignes d'attributs avec micro-jauge d'objectif intégrée
            const gByProp = calc.goalByProp || {};
            const buildStatRow = (label, valueHTML, isRec, goalProp = null, iconHTML = '', spanFull = false) => {
                const gObj = goalProp ? gByProp[goalProp] : null;
                const fillPct = gObj ? Math.min(100, gObj.pct) : 0;
                const fillCol = gObj ? (gObj.pct >= 100 ? '#4ade80' : '#d7f70c') : '';
                return `
                <div class="zb-st-stat-row ${isRec ? 'recommended' : ''} ${gObj ? 'has-goal' : ''}" ${spanFull ? 'style="grid-column:1 / -1;"' : ''}>
                    ${gObj ? `<span class="zb-st-stat-fill" style="width:${fillPct}%;background:${fillCol};" aria-hidden="true"></span>` : ''}
                    <span class="zb-st-stat-lbl">${iconHTML}<span>${label}</span></span>
                    <span class="zb-stat-val">${valueHTML}</span>
                </div>`;
            };

            const diagCount = (calc.diagnostics || []).filter(d => d.sev === 'high' || d.sev === 'med').length;

            return `
                <div class="zb-st-dossier" style="--st-elem:${calc.elemColor || '#d7f70c'};--grade-col:${gPal.col};--grade-glow:${gPal.glow};">
                    <!-- 1. HERO SHOWCASE BANNER -->
                    <section class="zb-st-hero">
                        <div class="zb-st-hero-fx" aria-hidden="true"></div>
                        <div class="zb-st-hero-wm" aria-hidden="true">${agentDisplayName}</div>

                        <div class="zb-st-hero-identity">
                            <div class="zb-st-name-row">
                                <span class="gacha-rank-emblem rank-${agent.rank} zb-st-rank-emblem" aria-label="Rang ${agent.rank}"><i aria-hidden="true"></i></span>
                                <span class="zb-st-rank-sep rank-${agent.rank}" aria-hidden="true"></span>
                                <h2 class="zb-st-hero-name">${agentDisplayName}</h2>
                            </div>

                            <!-- Barre tactique unifiée 3 colonnes (style Guides) -->
                            <div class="zb-st-spec-bar">
                                <div class="zb-st-spec-cell">
                                    <span class="zb-st-spec-ico"><img src="assets/Icone/${elemIcon}" alt="" onerror="this.style.display='none'"></span>
                                    <span class="zb-st-spec-txt">
                                        <small>${isEn ? 'Element' : 'Élément'}</small>
                                        <strong style="color:var(--st-elem);">${elemLabel}</strong>
                                    </span>
                                </div>
                                <span class="zb-st-spec-div" aria-hidden="true"></span>
                                <div class="zb-st-spec-cell">
                                    <span class="zb-st-spec-ico"><img src="assets/Rôles/${agent.role}.webp" alt="" onerror="this.style.display='none'"></span>
                                    <span class="zb-st-spec-txt">
                                        <small>${isEn ? 'Specialty' : 'Rôle'}</small>
                                        <strong>${roleLabel}</strong>
                                    </span>
                                </div>
                                <span class="zb-st-spec-div" aria-hidden="true"></span>
                                <div class="zb-st-spec-cell is-fac">
                                    <span class="zb-st-spec-ico"><img src="assets/Faction/${agent.faction}.webp" alt="" onerror="this.style.display='none'"></span>
                                    <span class="zb-st-spec-txt">
                                        <small>Faction</small>
                                        <strong>${factionLabel}</strong>
                                    </span>
                                </div>
                            </div>

                            <!-- Barre Cinéma Mental épurée -->
                            <div class="zb-st-ms-inline">
                                <span class="zb-st-ms-lbl">${isEn ? 'Mindscape' : 'Cinéma mental'}</span>
                                <div class="zb-st-ms-track">${mindscapeSegmentsHTML}</div>
                                <strong class="zb-st-ms-val">M${calc.mindscape}${calc.overclockLvl > 0 ? ` <em class="zb-st-oc">+${calc.overclockLvl} OC</em>` : ''}</strong>
                            </div>
                        </div>

                        <!-- Jauge de Score Circulaire + Radar 5 Axes -->
                        <div class="zb-st-hero-eval">
                            <div class="zb-st-ring-box">
                                <svg class="zb-st-ring-svg" viewBox="0 0 120 120" aria-hidden="true">
                                    <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.2" stroke-dasharray="3 5"/>
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="#181a25" stroke-width="8"/>
                                    <circle class="zb-st-ring-prog" cx="60" cy="60" r="50" fill="none" stroke="var(--grade-col)" stroke-width="8" stroke-linecap="round"
                                            stroke-dasharray="${ringCirc}" style="--ring-off:${ringOffset};" transform="rotate(-90 60 60)"/>
                                </svg>
                                <div class="zb-st-ring-center">
                                    <span class="zb-st-ring-grade">${calc.grade}</span>
                                    <span class="zb-st-ring-score">${calc.finalScore}<span>%</span></span>
                                </div>
                                <span class="zb-st-ring-lbl">${t.combatEval}</span>
                            </div>

                            <div class="zb-st-radar-box" aria-label="${isEn ? 'Build Radar' : 'Radar du build'}">
                                <svg class="zb-st-radar-svg" viewBox="0 0 220 200">
                                    <polygon points="${polyAt(1)}" fill="rgba(9,10,16,0.55)" stroke="#292c3e" stroke-width="1.2"/>
                                    <polygon points="${polyAt(0.66)}" fill="none" stroke="#222534" stroke-width="1"/>
                                    <polygon points="${polyAt(0.33)}" fill="none" stroke="#1c1e2b" stroke-width="1"/>
                                    ${radarAxes.map(ax => {
                                        const rad = (ax.angle * Math.PI) / 180;
                                        const x2 = (rCx + Math.cos(rad) * rMax).toFixed(1);
                                        const y2 = (rCy + Math.sin(rad) * rMax).toFixed(1);
                                        return `<line x1="${rCx}" y1="${rCy}" x2="${x2}" y2="${y2}" stroke="#232636" stroke-width="1"/>`;
                                    }).join('')}
                                    <polygon class="zb-st-radar-poly" points="${dataPolyStr}"/>
                                    ${dataPoints.map(p => `<circle class="zb-st-radar-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4"/>`).join('')}
                                    ${radarAxes.map(ax => {
                                        const rad = (ax.angle * Math.PI) / 180;
                                        const lx = rCx + Math.cos(rad) * (rMax + 20);
                                        const ly = rCy + Math.sin(rad) * (rMax + 16);
                                        const anchor = Math.abs(Math.cos(rad)) < 0.2 ? 'middle' : (Math.cos(rad) > 0 ? 'start' : 'end');
                                        return `
                                        <text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anchor}" class="zb-st-radar-lbl">${ax.lbl}</text>
                                        <text x="${lx.toFixed(1)}" y="${(ly + 10).toFixed(1)}" text-anchor="${anchor}" class="zb-st-radar-val">${ax.pct}%</text>`;
                                    }).join('')}
                                </svg>
                            </div>
                        </div>
                    </section>

                    <!-- BARRE D'ONGLETS RAPIDES MOBILE (< 768px) -->
                    <div class="zb-st-mob-tabs" role="tablist">
                        <button type="button" class="zb-st-mtab ${statsMobSubTab === 'stats' ? 'active' : ''}" data-st-mobtab="stats">
                            ${isEn ? 'Attributes' : 'Attributs'}
                        </button>
                        <button type="button" class="zb-st-mtab ${statsMobSubTab === 'analysis' ? 'active' : ''}" data-st-mobtab="analysis">
                            <span>${isEn ? 'Arsenal' : 'Analyse'}</span>
                            ${diagCount > 0 ? `<span class="zb-st-mtab-dot">${diagCount}</span>` : ''}
                        </button>
                        <button type="button" class="zb-st-mtab ${statsMobSubTab === 'discs' ? 'active' : ''}" data-st-mobtab="discs">
                            ${isEn ? `Discs (${eqDiscsCount}/6)` : `Disques (${eqDiscsCount}/6)`}
                        </button>
                    </div>

                    <!-- 2. CORPS DASHBOARD 2 COLONNES (PC) / ONGLETS (MOBILE) -->
                    <div class="zb-st-main-grid">
                        <!-- COLONNE GAUCHE : MATRICE DES ATTRIBUTS + OBJECTIFS DU GUIDE -->
                        <div class="zb-st-col zb-st-col-stats ${statsMobSubTab !== 'stats' ? 'mob-hide' : ''}">
                            <div class="zb-st-card">
                                <div class="zb-st-card-head">
                                    <span class="zb-st-card-title">${isEn ? 'Combat Attributes' : 'Attributs de combat'}</span>
                                    <span class="zb-st-card-legend"><i aria-hidden="true"></i>${isEn ? 'Guide priority' : 'Priorité guide'}</span>
                                </div>

                                <div class="zb-stats-grid zb-st-attr-grid">
                                    ${buildStatRow(tStat('PV'), `${calc.hp}${calc.hpBonus > 0 ? `<span class="zb-stat-bonus">+${calc.hpBonus}</span>` : ''}`, calc.recSubList.some(k => k.startsWith('PV')) || calc.goalProps?.includes('hp'), 'hp')}
                                    ${calc.isArmorer
                                        ? buildStatRow(tStat('DGT de Lacération'), calc.lacerationDmg, false)
                                        : buildStatRow(tStat('ATQ'), `${calc.atk}${calc.atkBonus > 0 ? `<span class="zb-stat-bonus">+${calc.atkBonus}</span>` : ''}`, calc.recSubList.some(k => k.startsWith('ATQ')) || calc.goalProps?.includes('atk'), 'atk')}
                                    ${buildStatRow(tStat('DÉF'), `${calc.def}${calc.defBonus > 0 ? `<span class="zb-stat-bonus">+${calc.defBonus}</span>` : ''}`, calc.recSubList.some(k => k.startsWith('DÉF')) || calc.goalProps?.includes('def'), 'def')}
                                    ${buildStatRow(tStat('Impact'), calc.imp, calc.recSubList.includes('Impact') || calc.goalProps?.includes('imp'), 'imp')}
                                    ${buildStatRow(tStat('Taux CRIT'), `${calc.cr}${calc.armorerCritBonus > 0 ? `<span class="zb-stat-bonus" title="${isEn ? 'Armorer passive (CRIT DMG × 0.35)' : 'Passif Forge (DGT CRIT × 0,35)'}">+${fmtDec(calc.armorerCritBonus, 1, isEn)} %</span>` : ''}`, calc.recSubList.includes('Taux CRIT') || calc.goalProps?.includes('cr'), 'cr')}
                                    ${buildStatRow(tStat('Dégâts CRIT'), calc.cd, calc.recSubList.includes('Dégâts CRIT') || calc.goalProps?.includes('cd'), 'cd')}
                                    ${buildStatRow(tStat("Maîtrise d'anomalie"), calc.am, calc.recSubList.includes("Maîtrise d'anomalie") || calc.goalProps?.includes('am'), 'am')}
                                    ${buildStatRow(tStat("Adresse d'anomalie"), calc.ap, calc.recSubList.includes("Adresse d'anomalie") || calc.goalProps?.includes('ap'), 'ap')}
                                    ${buildStatRow(tStat('Ratio de PÉN'), calc.pen, calc.recSubList.some(k => k.includes('PÉN')) || calc.goalProps?.includes('pen'), 'pen')}
                                    ${buildStatRow(calc.isArmorer ? tStat('Affûtage auto') : tStat("Régénération d'énergie"), calc.er, !calc.isArmorer && (calc.recSubList.includes("Régénération d'énergie") || calc.goalProps?.includes('er')), calc.isArmorer ? null : 'er')}
                                    ${(calc.elemDmgRows || []).map((row, idx, arr) => {
                                        const spanFull = arr.length % 2 === 1 && idx === arr.length - 1;
                                        const eIco = ELEM_DMG_ICONS[row.key] || elemIcon;
                                        return buildStatRow(tStat(row.key), `${fmtDec(row.val, 1, isEn)} %`, row.isRec, null, `<img src="assets/Icone/${eIco}" alt="" style="width:15px;height:15px;object-fit:contain;">`, spanFull);
                                    }).join('')}
                                </div>
                            </div>

                            ${calc.goalItems?.length ? `
                            <div class="zb-st-card">
                                <div class="zb-st-card-head">
                                    <span class="zb-st-card-title">${isEn ? 'Guide Benchmarks' : 'Objectifs du guide'}</span>
                                    <span class="zb-st-card-meta">${calc.goalItems.filter(g => g.pct >= 100).length}/${calc.goalItems.length} ${isEn ? 'reached' : 'atteints'}</span>
                                </div>
                                <div class="zb-st-goals-grid">
                                    ${calc.goalItems.map(g => {
                                        const done = g.pct >= 100;
                                        return `
                                        <div class="zb-st-goal-card ${done ? 'is-done' : ''}">
                                            <div class="zb-st-goal-top">
                                                <span class="zb-st-goal-lbl">${g.label}</span>
                                                <span class="zb-st-goal-pct ${done ? 'is-done' : ''}">${done ? '✓ ' : ''}${g.pct}%</span>
                                            </div>
                                            <div class="zb-st-goal-nums">
                                                <strong>${g.cur}</strong>
                                                <span>/ ${g.target}</span>
                                            </div>
                                            <div class="zb-goal-bar-track" style="height:5px;">
                                                <div class="zb-goal-bar-fill zb-st-bar-anim" style="width:${g.pct}%;background:${done ? '#4ade80' : 'var(--st-elem)'};"></div>
                                            </div>
                                        </div>`;
                                    }).join('')}
                                </div>
                            </div>` : ''}
                        </div>

                        <!-- COLONNE DROITE : MOTEUR-AMPLI + ENSEMBLES + DIAGNOSTIC TACTIQUE -->
                        <div class="zb-st-col zb-st-col-analysis ${statsMobSubTab !== 'analysis' ? 'mob-hide' : ''}">
                            <div class="zb-st-card">
                                <div class="zb-st-card-head">
                                    <span class="zb-st-card-title">${isEn ? 'Equipped W-Engine' : 'Moteur-Ampli équipé'}</span>
                                    <span class="zb-st-card-meta">${bd.engine.pts}/${bd.engine.max} pts</span>
                                </div>
                                ${engineCardHTML}
                            </div>

                            <div class="zb-st-card">
                                <div class="zb-st-card-head">
                                    <span class="zb-st-card-title">${isEn ? 'Active Drive Disc Sets' : 'Ensembles de disques actifs'}</span>
                                    <span class="zb-st-card-meta">${bd.sets.pts}/${bd.sets.max} pts</span>
                                </div>
                                <div class="zb-st-sets-list">${activeSetsCardsHTML}</div>
                            </div>

                            <div class="zb-st-card">
                                <div class="zb-st-card-head">
                                    <span class="zb-st-card-title">${isEn ? 'Tactical Optimization' : "Diagnostic d'optimisation"}</span>
                                    <span class="zb-st-card-meta">${isEn ? 'Lv.' : 'Niv.'} ${calc.totalDiscLevels}/90</span>
                                </div>
                                <div class="zb-st-diag-list">
                                    ${(calc.diagnostics || []).map(dg => {
                                        const isClickable = !!(dg.jumpSlot || dg.openBardic);
                                        const attrs = dg.openBardic
                                            ? `data-st-bardic="1"`
                                            : (dg.jumpSlot ? `data-st-jump="${dg.jumpSlot}" data-st-uid="${dg.jumpUid || ''}"` : '');
                                        return `
                                        <div class="zb-st-diag-item sev-${dg.sev} ${isClickable ? 'is-clickable' : ''}" ${attrs}>
                                            <span class="zb-st-diag-dot" aria-hidden="true"></span>
                                            <div class="zb-st-diag-copy">
                                                <strong>${dg.title}</strong>
                                                <span>${dg.sub}</span>
                                            </div>
                                            ${dg.action ? `<span class="zb-st-diag-cta">${dg.action}</span>` : ''}
                                        </div>`;
                                    }).join('')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 3. RACK PLEINE LARGEUR : SOUS-STATS + VITRINE DES 6 DISQUES -->
                    <section class="zb-st-discs-section ${statsMobSubTab !== 'discs' ? 'mob-hide' : ''}">
                        ${buildSubstatSummaryHTML(calc, bridge, t, showAllSubstatPills, highlightSubKey, 'zb-st')}

                        <div class="zb-st-discs-bar">
                            <div class="zb-st-discs-bar-left">
                                <span class="zb-st-card-title">${isEn ? 'Drive Disc Showcase' : 'Vitrine des 6 Disques'}</span>
                                <span class="zb-st-card-meta">${eqDiscsCount}/6 • ${isEn ? 'Tap a disc to edit' : 'Touchez un disque pour le modifier'}</span>
                            </div>
                            <button type="button" class="zb-all-discs-toggle ${showStatsAllDiscs ? 'active' : ''}" id="zb-btn-toggle-all-discs">
                                ${UI_SVGS.gridDiscs}
                                <span>${showStatsAllDiscs ? t.allDiscsHideBtn : `${t.allDiscsShowBtn} (${eqDiscsCount}/6)`}</span>
                                <svg class="zb-ov-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                            </button>
                        </div>

                        ${showStatsAllDiscs ? buildAllDiscsGridHTML(st, pool, ab, prof, bridge, t, highlightSubKey, calc.slotGrades) : ''}
                    </section>
                </div>
            `;
        }

        // ========================================================
        // 8. STUDIO DE GRAVURE BARDIC NEEDLE V2 (PLATINE + TELEMETRIE + RACK LIVE)
        // ========================================================
        function openBardicNeedleModal(mount, initialMainStat = '') {
            const bridge = window.ZZZGachaBridge;
            const st = bridge.getState();
            const pool = bridge.getPool();
            const bs = ensureBuildState(st);
            const overlay = document.getElementById('gacha-anim-overlay');
            if (!overlay) return;

            const allSets = pool.allCatalog.filter(i => i.type === 'disc');
            if (!bardicSetKey || !allSets.some(s => s.rawKey === bardicSetKey)) {
                const prof = getGuideProfile(selectedAgentKey);
                const firstWithStock = allSets.find(s => getFreeGachaDiscCount(st, s.rawKey) > 0);
                bardicSetKey = prof.sets4[0] || firstWithStock?.rawKey || allSets[0]?.rawKey || '';
            }

            let setSearch = '';
            let setFilterTab = 'all'; // 'all' | 'guide' | 'stock'
            let selectedMainStat = (initialMainStat && bardicSlot >= 4 && PARTITION_WEIGHTS[bardicSlot]?.[initialMainStat])
                ? initialMainStat
                : '';
            let selectedSubStats = [];
            let lastCraftedList = [];
            let freshBatchIds = new Set();
            let lastRolledUid = '';
            let lastRolledSubKey = '';
            let isPressing = false;
            let pressTimer = null;
            let mobSetPickerOpen = false;
            let mobDescOpen = false;
            let converterOpen = false;
            let converterDonorKey = '';
            let directPayCurrency = 'res'; // 'res' | 'poly'

            const SLOT_ANGLES = { 1: -30, 2: -90, 3: -150, 4: 150, 5: 90, 6: 30 };
            let curWheelAngle = SLOT_ANGLES[bardicSlot] ?? -30;
            let prevWheelAngle = curWheelAngle;

            function nextShortestAngle(fromDeg, toDeg) {
                const diff = (((toDeg - fromDeg) % 360) + 540) % 360 - 180;
                return fromDeg + diff;
            }

            const polyIconHTML = (sz = 14) => `<img class="gacha-res-ico" src="assets/Gacha/polychrome.webp" alt="Polychromes" style="width:${sz}px;height:${sz}px;">`;

            function getSlotWeightsNormalized(slot) {
                const raw = PARTITION_WEIGHTS[slot] || {};
                const total = Object.values(raw).reduce((acc, w) => acc + w, 0) || 1;
                const out = {};
                Object.entries(raw).forEach(([k, w]) => { out[k] = (w / total) * 100; });
                return out;
            }

            function generateCustomSRankDisc(setKey, partitionSlot, forcedMain = null, forcedSubs = []) {
                const slot = Number(partitionSlot) || (Math.floor(Math.random() * 6) + 1);
                const mainStat = (forcedMain && PARTITION_WEIGHTS[slot][forcedMain])
                    ? forcedMain
                    : drawWeightedKey(PARTITION_WEIGHTS[slot]);

                const available = SUBSTAT_POOL.filter(s => s.key !== mainStat).map(s => ({ ...s }));
                const substats = [];
                forcedSubs.forEach(subKey => {
                    if (subKey === mainStat || substats.length >= 4) return;
                    const idx = available.findIndex(a => a.key === subKey);
                    if (idx !== -1) {
                        const picked = available.splice(idx, 1)[0];
                        substats.push({ key: picked.key, step: picked.step, isPct: picked.isPct, upgrades: 0 });
                    }
                });

                const isFourLiner = substats.length === 4 || Math.random() < 0.20;
                const targetCount = isFourLiner ? 4 : 3;
                while (substats.length < targetCount && available.length > 0) {
                    substats.push(drawSubstatFromPool(available));
                }

                return {
                    uid: 'disc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
                    setKey, slot, level: 0, locked: false, isFourLiner: substats.length >= 4, mainStat, substats
                };
            }

            function getDiscQualityTag(disc, prof, isEn) {
                if (!disc || !selectedAgentKey) return null;
                const mainOk = disc.slot <= 3 || (prof.mainBySlot[disc.slot] || []).length === 0 || (prof.mainBySlot[disc.slot] || []).includes(disc.mainStat);
                const usefulCount = (disc.substats || []).filter(s => prof.subPrio.includes(s.key)).length;
                if (mainOk && usefulCount >= 3) return { cls: 'is-god', txt: isEn ? '★ OPTIMAL' : '★ OPTIMAL' };
                if (mainOk && usefulCount >= 2) return { cls: 'is-good', txt: isEn ? '★ SOLID' : '★ BON' };
                return null;
            }

            function renderBardic(scrollTrayIntoView = false) {
                const prevSetListScroll = overlay.querySelector('.zb-set-grid-scroll')?.scrollTop || 0;
                const prevConsoleScroll = overlay.querySelector('.zb-bn-console-scroll')?.scrollTop || 0;
                const prevDialogScroll = overlay.querySelector('.zb-bardic-dialog')?.scrollTop || 0;

                const t = B();
                const isEn = (bridge.getLang?.() || 'fr') === 'en';
                const rIco = (sz = 13) => (bridge.resIconHTML ? bridge.resIconHTML(sz) : '✦');
                const prof = getGuideProfile(selectedAgentKey);
                const activeAgent = pool.allCatalog.find(i => i.type === 'agent' && i.rawKey === selectedAgentKey);
                const activeAgentName = activeAgent ? bridge.itemName(activeAgent) : '';

                const guideSetKeys = new Set([...prof.sets4, ...prof.sets2]);
                const totalFreeStock = getFreeGachaDiscCount(st);

                const sortedSets = [...allSets].sort((a, b) => {
                    const aRec = prof.sets4.includes(a.rawKey) ? 2 : (prof.sets2.includes(a.rawKey) ? 1 : 0);
                    const bRec = prof.sets4.includes(b.rawKey) ? 2 : (prof.sets2.includes(b.rawKey) ? 1 : 0);
                    const aStock = getFreeGachaDiscCount(st, a.rawKey);
                    const bStock = getFreeGachaDiscCount(st, b.rawKey);
                    if (setFilterTab === 'guide' && aRec !== bRec) return bRec - aRec;
                    if ((aStock > 0) !== (bStock > 0)) return bStock > 0 ? 1 : -1;
                    if (aRec !== bRec) return bRec - aRec;
                    return bStock - aStock;
                });

                const normSetQ = normText(setSearch.trim());
                const visibleSets = sortedSets.filter(s => {
                    if (setFilterTab === 'guide' && !guideSetKeys.has(s.rawKey)) return false;
                    if (setFilterTab === 'stock' && getFreeGachaDiscCount(st, s.rawKey) <= 0) return false;
                    if (normSetQ && !normText(bridge.itemName(s)).includes(normSetQ) && !normText(s.rawKey).includes(normSetQ)) return false;
                    return true;
                });

                const currentSet = allSets.find(s => s.rawKey === bardicSetKey) || allSets[0];
                const rawDiscJson = EXT_DATA.discs[bardicSetKey] || {};
                const desc2P = formatCleanDesc((isEn ? (rawDiscJson.twoPiece?.en || rawDiscJson.desc2?.en) : (rawDiscJson.twoPiece?.fr || rawDiscJson.desc2?.fr)) || '');
                const desc4P = formatCleanDesc((isEn ? (rawDiscJson.fourPiece?.en || rawDiscJson.desc4?.en) : (rawDiscJson.fourPiece?.fr || rawDiscJson.desc4?.fr)) || '');

                const stockForCurrentSet = getFreeGachaDiscCount(st, bardicSetKey);
                const variableMainKeys = bardicSlot >= 4 ? Object.keys(PARTITION_WEIGHTS[bardicSlot]) : [];
                const slotPctMap = bardicSlot >= 4 ? getSlotWeightsNormalized(bardicSlot) : {};

                const fixedMainForSlot = bardicSlot === 1 ? 'PV (flat)' : (bardicSlot === 2 ? 'ATQ (flat)' : (bardicSlot === 3 ? 'DÉF (flat)' : selectedMainStat));
                selectedSubStats = selectedSubStats.filter(k => k !== fixedMainForSlot);

                const isMainTargeted = !!(selectedMainStat && bardicSlot >= 4 && PARTITION_WEIGHTS[bardicSlot][selectedMainStat]);
                const customResCost = (isMainTargeted ? 15 : 0) + (selectedSubStats.length * 10);
                const customPolyCost = customResCost * 8;
                const isFreeRoll = customResCost === 0;
                const bulkFreeCount = Math.min(5, stockForCurrentSet);

                // Tarifs achat direct à 0 stock (anti-exploit : > 5 ✦ par disque)
                const BUY_1_RES = 8, BUY_5_RES = 35;
                const BUY_1_POLY = 40, BUY_5_POLY = 160;
                const effCustomResCost = customResCost + (stockForCurrentSet > 0 ? 0 : BUY_1_RES);
                const effCustomPolyCost = customPolyCost + (stockForCurrentSet > 0 ? 0 : BUY_1_POLY);

                // Sets donneurs éligibles pour la conversion 2 → 1 (sets hors-guide en premier)
                const donorSets = allSets
                    .filter(s => s.rawKey !== bardicSetKey && getFreeGachaDiscCount(st, s.rawKey) >= 2)
                    .sort((a, b) => {
                        const aGuide = guideSetKeys.has(a.rawKey) ? 1 : 0;
                        const bGuide = guideSetKeys.has(b.rawKey) ? 1 : 0;
                        if (aGuide !== bGuide) return aGuide - bGuide;
                        return getFreeGachaDiscCount(st, b.rawKey) - getFreeGachaDiscCount(st, a.rawKey);
                    });
                if (!converterDonorKey || !donorSets.some(s => s.rawKey === converterDonorKey)) {
                    converterDonorKey = donorSets[0]?.rawKey || '';
                }
                const donorStock = converterDonorKey ? getFreeGachaDiscCount(st, converterDonorKey) : 0;
                const maxConvertible = Math.floor(donorStock / 2);
                const convPanelHTML = (converterOpen && donorSets.length > 0) ? `
                    <div class="zb-bn-conv-panel">
                        <div class="zb-bn-conv-head">
                            <span class="zb-bn-conv-title">⇄ ${isEn ? 'Vinyl Converter (2 → 1)' : 'Convertisseur de vinyles (2 → 1)'}</span>
                            <span class="zb-bn-conv-sub">${isEn ? 'Trade spare stock into' : 'Échanger vers'} <strong>${currentSet ? bridge.itemName(currentSet) : bardicSetKey}</strong></span>
                        </div>
                        <div class="zb-bn-conv-controls">
                            <select id="bardic-conv-donor" class="gacha-col-search zb-bn-conv-select" aria-label="${isEn ? 'Source set' : 'Set source'}">
                                ${donorSets.map(ds => {
                                    const dsStock = getFreeGachaDiscCount(st, ds.rawKey);
                                    const star = guideSetKeys.has(ds.rawKey) ? '★ ' : '';
                                    return `<option value="${ds.rawKey}" ${ds.rawKey === converterDonorKey ? 'selected' : ''}>${star}${bridge.itemName(ds)} (${dsStock} ${isEn ? 'left' : 'dispo'})</option>`;
                                }).join('')}
                            </select>
                            <div class="zb-bn-conv-btns">
                                <button type="button" class="zb-bn-conv-btn" data-conv-qty="1" ${maxConvertible < 1 ? 'disabled' : ''}>-2 → +1</button>
                                <button type="button" class="zb-bn-conv-btn" data-conv-qty="5" ${maxConvertible < 5 ? 'disabled' : ''}>-10 → +5</button>
                                ${maxConvertible >= 2 ? `<button type="button" class="zb-bn-conv-btn is-max" data-conv-qty="${maxConvertible}">Max (+${maxConvertible})</button>` : ''}
                            </div>
                        </div>
                    </div>` : '';

                // Télémétrie RNG en direct
                let mainOddsLabel = '';
                let mainOddsVal = '';
                if (bardicSlot === 0) {
                    mainOddsLabel = isEn ? 'Partition' : 'Partition';
                    mainOddsVal = isEn ? 'Random (16.7%)' : 'Aléa. (16,7 %)';
                } else if (bardicSlot <= 3) {
                    mainOddsLabel = isEn ? 'Main Stat' : 'Stat princ.';
                    mainOddsVal = `${tStat(fixedMainForSlot)} • 100 %`;
                } else if (isMainTargeted) {
                    mainOddsLabel = isEn ? 'Main Stat' : 'Stat princ.';
                    mainOddsVal = `${tStat(selectedMainStat)} • 100 %`;
                } else {
                    const recMains = (prof.mainBySlot[bardicSlot] || []).filter(k => slotPctMap[k]);
                    const guideOdds = recMains.reduce((acc, k) => acc + (slotPctMap[k] || 0), 0);
                    mainOddsLabel = isEn ? 'Guide Main Odds' : 'Chance stat Guide';
                    mainOddsVal = recMains.length > 0 ? `${fmtDec(guideOdds, 1, isEn)} %` : (isEn ? 'Random' : 'Aléatoire');
                }
                const fourLinerChance = selectedSubStats.length === 4 ? '100 %' : '20 %';
                const studioModeClass = isFreeRoll ? 'mode-free' : (isMainTargeted ? 'mode-custom-main' : 'mode-custom-sub');
                const activeAb = selectedAgentKey ? bs.agentBuilds?.[selectedAgentKey] : null;
                const curSetIs4P = prof.sets4.includes(bardicSetKey);
                const curSetIs2P = prof.sets2.includes(bardicSetKey);
                const wheelSlotCoords = {
                    1: [72, 44.2], 2: [34, 110], 3: [72, 175.8],
                    4: [148, 175.8], 5: [186, 110], 6: [148, 44.2]
                };

                // Vérifie si le Préréglage Guide est pertinent pour cet agent
                const validGuideSubs = (prof.subPrio || []).filter(k => SUBSTAT_POOL.some(sp => sp.key === k));
                const canApplyGuidePreset = !!(activeAgent && (validGuideSubs.length > 0 || (bardicSlot >= 4 && (prof.mainBySlot[bardicSlot] || []).length > 0)));

                // Garde uniquement les disques encore existants dans l'inventaire
                lastCraftedList = lastCraftedList.filter(d => bs.craftedDiscs.some(x => x.uid === d.uid));

                const trayHTML = lastCraftedList.length > 0 ? `
                    <div class="zb-bn-tray" id="zb-bn-tray">
                        <div class="zb-bn-tray-head">
                            <div style="display:flex;align-items:center;gap:8px;">
                                <span class="zb-bn-tray-dot" aria-hidden="true"></span>
                                <span class="zb-bn-tray-title">${isEn ? `Pressed Discs (${lastCraftedList.length})` : `Disques gravés (${lastCraftedList.length})`}</span>
                            </div>
                            <button type="button" class="zb-bn-mini-link" id="bardic-clear-tray">${isEn ? 'Hide tray' : 'Masquer'}</button>
                        </div>
                        <div class="zb-bn-tray-grid">
                            ${lastCraftedList.map((d, idx) => {
                                const dSetObj = allSets.find(s => s.rawKey === d.setKey);
                                const ownerKey = getDiscOwner(st, d.uid);
                                const isEqNow = !!(activeAgent && ownerKey === activeAgent.rawKey);
                                const isFresh = freshBatchIds.has(d.uid);
                                const qTag = getDiscQualityTag(d, prof, isEn);
                                const isRecMain = d.slot >= 4 && (prof.mainBySlot[d.slot] || []).includes(d.mainStat);
                                const stepsRem = Math.ceil((15 - d.level) / 3);
                                const maxCost = stepsRem * 4;
                                const canEnh1 = d.level < 15 && st.residual >= 4;
                                const canEnhMax = stepsRem >= 2 && st.residual >= maxCost;
                                const canTrash = !d.locked && !ownerKey;
                                const trashGain = calcDiscDismantleGain(d);

                                return `
                                <div class="zb-bn-drop-card ${isFresh ? 'is-fresh' : ''} ${d.isFourLiner ? 'is-4liner' : ''} ${qTag ? qTag.cls : ''}" style="--stagger:${idx};">
                                    <div class="zb-bn-dc-top">
                                        <div class="zb-bn-dc-art">
                                            ${dSetObj ? `<img src="${dSetObj.img}" alt="">` : ''}
                                            <span class="zb-bn-dc-slot">${d.slot}</span>
                                        </div>
                                        <div class="zb-bn-dc-info">
                                            <div class="zb-bn-dc-badges">
                                                <span class="zb-bn-dc-lvl">${isEn ? 'Lv.' : 'Niv.'} ${d.level}/15</span>
                                                <span class="zb-bn-dc-liner ${d.isFourLiner ? 'is-four' : ''}">${d.isFourLiner ? '4-LINER' : '3-LINER'}</span>
                                                ${qTag ? `<span class="zb-bn-dc-qtag ${qTag.cls}">${qTag.txt}</span>` : ''}
                                            </div>
                                            <div class="zb-bn-dc-main ${isRecMain ? 'is-rec' : ''}">
                                                <span>${tStat(d.mainStat)}</span>
                                                <strong>${formatMainStatValue(d.mainStat, d.level)}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="zb-bn-dc-subs">
                                        ${(d.substats || []).map(sub => {
                                            const isUseful = prof.subPrio.includes(sub.key);
                                            const justRolled = d.uid === lastRolledUid && sub.key === lastRolledSubKey;
                                            return `
                                            <div class="zb-bn-dc-sub ${isUseful ? 'is-useful' : ''} ${justRolled ? 'just-rolled' : ''}">
                                                <span class="zb-bn-dc-sub-k">${tStat(sub.key)}${sub.upgrades > 0 ? `<em class="up">+${sub.upgrades}</em>` : ''}</span>
                                                <strong>${formatSubstatValue(sub)}</strong>
                                            </div>`;
                                        }).join('')}
                                    </div>

                                    <div class="zb-bn-dc-actions">
                                        ${activeAgent ? `
                                        <button type="button" class="zb-bn-act-btn ${isEqNow ? 'is-equipped' : 'is-equip'}" data-quick-equip="${d.uid}" data-qslot="${d.slot}" ${isEqNow ? 'disabled' : ''}>
                                            ${isEqNow ? `✓ ${t.equippedTag}` : t.equipNow}
                                        </button>` : ''}
                                        <button type="button" class="zb-bn-act-btn is-enh" data-quick-enh="${d.uid}" ${!canEnh1 ? 'disabled' : ''}>
                                            ${d.level >= 15 ? 'MAX' : `+3 (4&nbsp;${rIco(11)})`}
                                        </button>
                                        ${stepsRem >= 2 ? `
                                        <button type="button" class="zb-bn-act-btn is-max" data-quick-max="${d.uid}" ${!canEnhMax ? 'disabled' : ''}>
                                            +15 (${maxCost}&nbsp;${rIco(11)})
                                        </button>` : ''}
                                        <button type="button" class="zb-bn-act-ico ${d.locked ? 'is-locked' : ''}" data-quick-lock="${d.uid}" title="${isEn ? 'Lock' : 'Verrouiller'}">
                                            ${UI_SVGS.lock}
                                        </button>
                                        <button type="button" class="zb-bn-act-ico is-trash" data-quick-trash="${d.uid}" ${!canTrash ? 'disabled' : ''} title="${t.dismantleBtn} (+${trashGain})">
                                            ${UI_SVGS.trash}
                                        </button>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>` : '';

                overlay.classList.add('active');
                overlay.innerHTML = `
                    <div class="gacha-dialog-box zb-bardic-dialog zb-bn-v2 ${studioModeClass}">
                        <div class="gacha-dialog-head zb-bn-header">
                            <div class="gacha-dialog-head-info">
                                <div class="zb-bardic-top" style="align-items:center;">
                                    <div>
                                        <span class="zb-bn-brand-tag"><i class="zb-bn-led" aria-hidden="true"></i>${t.bardicTag}</span>
                                        <h2 class="gacha-panel-title zb-bardic-main-title">${t.bardicTitle}</h2>
                                    </div>
                                    <div class="zb-bardic-top-curr">
                                        <span class="gacha-reset-pill zb-bn-curr-pill" style="color:#4ade80;" title="${isEn ? 'Total discs to tune' : 'Total de disques à graver'}">
                                            ${UI_SVGS.discTune} ${totalFreeStock}
                                        </span>
                                        <span class="gacha-reset-pill zb-bn-curr-pill" style="color:#38bdf8;">
                                            ${bridge.resIconHTML ? bridge.resIconHTML(15) : '✦'} ${st.residual}
                                        </span>
                                        <span class="gacha-reset-pill zb-bn-curr-pill" style="color:#d7f70c;">
                                            ${polyIconHTML(15)} ${st.polychromes}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button type="button" class="gacha-dialog-close" id="close-bardic-modal" aria-label="${t.close}" title="${t.close}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                        </div>

                        <div class="zb-bardic-layout zb-bn-layout">
                            <!-- COLONNE GAUCHE : BIBLIOTHÈQUE DE VINYLES (REPLIABLE SUR MOBILE) -->
                            <div class="zb-bardic-left-col zb-bn-left ${mobSetPickerOpen ? 'is-mob-open' : ''}">
                                <button type="button" class="zb-bn-mob-setbar ${mobSetPickerOpen ? 'is-open' : ''}" id="bardic-mob-set-toggle" aria-expanded="${mobSetPickerOpen ? 'true' : 'false'}">
                                    <span class="zb-bn-set-vinyl is-mini">
                                        <img src="${currentSet ? currentSet.img : ''}" alt="">
                                    </span>
                                    <span class="zb-bn-mob-setmeta">
                                        <span class="zb-bn-mob-setname">
                                            <span>${currentSet ? bridge.itemName(currentSet) : bardicSetKey}</span>
                                            ${curSetIs4P ? `<span class="zb-guide-chip is-4p">${isEn ? '4pc' : '4P'}</span>` : (curSetIs2P ? `<span class="zb-guide-chip">${isEn ? '2pc' : '2P'}</span>` : '')}
                                        </span>
                                        <span class="zb-bn-set-stock ${stockForCurrentSet > 0 ? 'has-stock' : ''}">
                                            ${stockForCurrentSet > 0 ? `${stockForCurrentSet} ${isEn ? 'to tune' : 'à graver'}` : (isEn ? 'Out of stock' : 'Stock épuisé')}
                                        </span>
                                    </span>
                                    <span class="zb-bn-mob-setcta">
                                        <span>${mobSetPickerOpen ? (isEn ? 'Close' : 'Fermer') : (isEn ? 'Switch' : 'Changer')}</span>
                                        ${UI_SVGS.chevDown}
                                    </span>
                                </button>

                                <div class="zb-bn-left-drawer">
                                <div class="zb-bn-search-box">
                                    <svg class="zb-bn-search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
                                    <input type="text" id="bardic-set-search" class="gacha-col-search zb-bn-search-inp" placeholder="${t.searchSetPlaceholder}" value="${setSearch.replace(/"/g, '&quot;')}">
                                    <button type="button" class="zb-bn-search-clear ${setSearch ? 'visible' : ''}" id="bardic-search-clear" aria-label="Effacer">✕</button>
                                </div>

                                <div class="zb-bn-filter-tabs">
                                    <button type="button" class="zb-bn-ftab ${setFilterTab === 'all' ? 'active' : ''}" data-bftab="all">
                                        ${isEn ? `All (${allSets.length})` : `Tous (${allSets.length})`}
                                    </button>
                                    ${guideSetKeys.size > 0 ? `
                                    <button type="button" class="zb-bn-ftab ${setFilterTab === 'guide' ? 'active' : ''}" data-bftab="guide">
                                        ★ ${isEn ? 'Guide' : 'Guide'} (${guideSetKeys.size})
                                    </button>` : ''}
                                    <button type="button" class="zb-bn-ftab ${setFilterTab === 'stock' ? 'active' : ''}" data-bftab="stock">
                                        ${isEn ? 'In Stock' : 'En stock'}
                                    </button>
                                </div>

                                <div class="zb-set-grid-scroll custom-scrollbar">
                                    ${visibleSets.length > 0 ? visibleSets.map(s => {
                                        const freeStock = getFreeGachaDiscCount(st, s.rawKey);
                                        const countCrafted = bs.craftedDiscs.filter(d => d.setKey === s.rawKey).length;
                                        const is4P = prof.sets4.includes(s.rawKey);
                                        const is2P = prof.sets2.includes(s.rawKey);
                                        const isAct = s.rawKey === bardicSetKey;
                                        return `
                                        <div class="zb-set-card zb-bn-set-item ${isAct ? 'active' : ''} ${freeStock <= 0 ? 'is-empty' : ''}" data-bset="${s.rawKey}">
                                            <div class="zb-bn-set-vinyl">
                                                <img src="${s.img}" alt="${bridge.itemName(s)}" loading="lazy" decoding="async">
                                            </div>
                                            <div class="zb-bn-set-meta">
                                                <div class="zb-bn-set-row">
                                                    <span class="zb-set-card-name">${bridge.itemName(s)}</span>
                                                    ${is4P ? `<span class="zb-guide-chip is-4p">${isEn ? '4pc' : '4P'}</span>` : (is2P ? `<span class="zb-guide-chip">${isEn ? '2pc' : '2P'}</span>` : '')}
                                                </div>
                                                <span class="zb-bn-set-stock ${freeStock > 0 ? 'has-stock' : ''}">
                                                    ${freeStock > 0 ? `${freeStock} ${isEn ? 'to tune' : 'à graver'}` : `0 stock • ×${countCrafted}`}
                                                </span>
                                            </div>
                                        </div>`;
                                    }).join('') : `<div class="zb-bn-empty-sets">${isEn ? 'No Drive Disc set matches this filter.' : 'Aucun set de disques ne correspond.'}</div>`}
                                </div>
                                </div>
                            </div>

                            <!-- COLONNE DROITE : CONSOLE DE PRESSAGE BARDIC NEEDLE -->
                            <div class="zb-bardic-right-col zb-bn-right">
                                <div class="zb-bn-console-scroll custom-scrollbar">
                                    <!-- PLATINE VINYLE ANIMÉE + IDENTITÉ SET -->
                                    <div class="zb-bn-deck" id="zb-bn-deck">
                                        <div class="zb-bn-deck-glow" aria-hidden="true"></div>
                                        <div class="zb-bn-turntable" id="zb-bn-turntable" aria-hidden="true">
                                            <span class="zb-bn-tt-screw tl"></span>
                                            <span class="zb-bn-tt-screw tr"></span>
                                            <span class="zb-bn-tt-screw bl"></span>
                                            <span class="zb-bn-tt-screw br"></span>
                                            <div class="zb-bn-shockwave"></div>
                                            <div class="zb-bn-platter">
                                                <div class="zb-bn-grooves"></div>
                                                <div class="zb-bn-sheen"></div>
                                                <div class="zb-bn-label">
                                                    <img src="${currentSet ? currentSet.img : ''}" alt="">
                                                </div>
                                                <div class="zb-bn-spindle"></div>
                                            </div>
                                            <div class="zb-bn-arm">
                                                <span class="zb-bn-arm-pivot"></span>
                                                <span class="zb-bn-arm-rod"></span>
                                                <span class="zb-bn-arm-head"><i class="zb-bn-laser"></i></span>
                                            </div>
                                            <div class="zb-bn-eq">
                                                <i style="--b:0"></i><i style="--b:1"></i><i style="--b:2"></i><i style="--b:3"></i><i style="--b:4"></i><i style="--b:5"></i><i style="--b:6"></i>
                                            </div>
                                        </div>

                                        <div class="zb-bn-deck-info">
                                            <div class="zb-bn-deck-badges">
                                                <span class="zb-bn-stock-pill ${stockForCurrentSet > 0 ? 'ok' : 'low'}">
                                                    ${stockForCurrentSet > 0
                                                        ? (isEn ? `${stockForCurrentSet} in stock` : `${stockForCurrentSet} en stock`)
                                                        : (isEn ? 'Direct Buy' : 'Achat direct')}
                                                </span>
                                                <span class="zb-bn-mode-pill ${isFreeRoll ? (stockForCurrentSet > 0 ? 'is-free' : 'is-buy') : 'is-custom'}">
                                                    ${isFreeRoll
                                                        ? (stockForCurrentSet > 0
                                                            ? (isEn ? 'FREE PRESSING' : 'GRAVURE GRATUITE')
                                                            : (isEn ? 'ON-DEMAND' : 'À LA DEMANDE'))
                                                        : (isEn ? 'CUSTOM PRESSING' : 'SUR-MESURE')}
                                                </span>
                                            </div>
                                            <div class="zb-bn-title-line">
                                                <h3 class="zb-bn-set-title">${currentSet ? bridge.itemName(currentSet) : bardicSetKey}</h3>
                                                <button type="button" class="zb-bn-mob-desc-btn ${mobDescOpen ? 'is-open' : ''}" id="bardic-mob-desc-toggle" aria-expanded="${mobDescOpen ? 'true' : 'false'}">
                                                    <span>${isEn ? 'Effects' : 'Effets'}</span>
                                                    ${UI_SVGS.chevDown}
                                                </button>
                                            </div>
                                            <div class="zb-bn-desc-box ${mobDescOpen ? 'is-mob-shown' : ''}">
                                                <div><strong style="color:#fff;">${isEn ? '2pc:' : '2P :'}</strong> ${desc2P || (isEn ? '2-piece stat bonus.' : 'Bonus de statistique 2 pièces.')}</div>
                                                <div style="margin-top:3px;"><strong style="color:#d7f70c;">${isEn ? '4pc:' : '4P :'}</strong> ${desc4P || (isEn ? '4-piece combat passive effect.' : 'Effet passif 4 pièces en combat.')}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- BARRE GUIDE + ACTIONS STUDIO (CONVERTIR & PRÉRÉGLAGE) -->
                                    <div class="zb-bn-control-strip">
                                        ${activeAgent ? `
                                        <div class="zb-bardic-legend">
                                            <span class="zb-legend-chip" aria-hidden="true"></span>
                                            <span>${isEn ? `Gold outline: ${activeAgentName}'s guide` : `Contour doré : guide de ${activeAgentName}`}</span>
                                        </div>` : '<div></div>'}
                                        <div class="zb-bn-ctrl-btns">
                                            ${donorSets.length > 0 ? `
                                            <button type="button" class="zb-bn-conv-toggle ${converterOpen ? 'active' : ''} ${stockForCurrentSet === 0 ? 'is-hint' : ''}" id="bardic-toggle-conv" aria-expanded="${converterOpen ? 'true' : 'false'}">
                                                <span>⇄ ${isEn ? 'Convert 2→1' : 'Convertir 2→1'}</span>
                                                ${UI_SVGS.chevDown}
                                            </button>` : ''}
                                            ${canApplyGuidePreset ? `
                                            <button type="button" class="zb-bn-preset-btn" id="bardic-preset-guide">
                                                ★ ${isEn ? 'Guide Preset' : 'Préréglage Guide'}
                                            </button>` : ''}
                                            ${!isFreeRoll ? `
                                            <button type="button" class="zb-bn-reset-btn" id="bardic-reset-custom">
                                                ↺ ${isEn ? 'Reset' : 'Réinit.'}
                                            </button>` : ''}
                                        </div>
                                    </div>

                                    ${convPanelHTML}

                                    <!-- SÉLECTEUR DE PARTITION + STAT PRINCIPALE + PROBABILITÉS -->
                                    <div class="zb-bardic-wheel-zone zb-bn-wheel-panel">
                                        <div class="zb-bn-wheel-rig ${bardicSlot === 0 ? 'is-random' : 'is-targeted'} ${isMainTargeted ? 'is-main-locked' : ''}" id="zb-bn-wheel-rig" aria-label="Partition">
                                            <svg class="zb-bn-wheel-svg" viewBox="0 0 220 220" aria-hidden="true">
                                                <polygon points="72,44.2 148,44.2 186,110 148,175.8 72,175.8 34,110" fill="#13151e" stroke="#2d3042" stroke-width="36" stroke-linejoin="round"/>
                                                <g fill="#2d3042">
                                                    <circle cx="72" cy="44.2" r="31"/><circle cx="34" cy="110" r="31"/><circle cx="72" cy="175.8" r="31"/>
                                                    <circle cx="148" cy="175.8" r="31"/><circle cx="186" cy="110" r="31"/><circle cx="148" cy="44.2" r="31"/>
                                                </g>
                                                <polygon points="72,44.2 148,44.2 186,110 148,175.8 72,175.8 34,110" fill="#13151e" stroke="#13151e" stroke-width="32" stroke-linejoin="round"/>
                                                <g fill="#0c0d14" stroke="#202230" stroke-width="1.4">
                                                    <circle cx="72" cy="44.2" r="28"/><circle cx="34" cy="110" r="28"/><circle cx="72" cy="175.8" r="28"/>
                                                    <circle cx="148" cy="175.8" r="28"/><circle cx="186" cy="110" r="28"/><circle cx="148" cy="44.2" r="28"/>
                                                </g>
                                                <circle cx="110" cy="110" r="52" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.2" stroke-dasharray="3 5"/>
                                                ${[1, 2, 3, 4, 5, 6].map(n => {
                                                    const [x, y] = wheelSlotCoords[n];
                                                    return `<line class="zb-mw-trace ${bardicSlot === n ? 'is-active' : ''}" x1="110" y1="110" x2="${x}" y2="${y}"/>`;
                                                }).join('')}
                                                <circle cx="110" cy="110" r="37" fill="#0b0c12" stroke="#2b2e40" stroke-width="2"/>
                                                <circle cx="110" cy="110" r="31" fill="none" stroke="#181a24" stroke-width="1.4"/>
                                            </svg>

                                            <div class="zb-mw-scan-ring" aria-hidden="true"></div>
                                            <div class="zb-mw-beam" id="zb-mw-beam" style="--bn-angle:${prevWheelAngle}deg;" aria-hidden="true">
                                                <span class="zb-mw-beam-line"></span>
                                                <span class="zb-mw-beam-tip"></span>
                                            </div>

                                            ${[1, 2, 3, 4, 5, 6].map(n => {
                                                const isMissing = !!(activeAgent && (!activeAb || !activeAb.discs?.[n]));
                                                const isVar = n >= 4;
                                                const tipTxt = isMissing
                                                    ? (isEn ? `Partition [${n}] • Empty on ${activeAgentName}` : `Partition [${n}] • Vide sur ${activeAgentName}`)
                                                    : (isVar
                                                        ? (isEn ? `Partition [${n}] • Variable Main Stat` : `Partition [${n}] • Stat principale variable`)
                                                        : `Partition [${n}]`);
                                                return `
                                                <button type="button" class="zb-mw-slot pos-${n} ${bardicSlot === n ? 'active' : ''} ${isVar ? 'is-var' : 'is-fix'} ${isMissing ? 'is-missing' : ''}" data-bslot="${n}" title="${tipTxt}">
                                                    <span>${n}</span>
                                                    ${isMissing ? `<i class="zb-mw-miss-dot" aria-hidden="true"></i>` : ''}
                                                </button>`;
                                            }).join('')}

                                            <button type="button" class="zb-mw-center ${bardicSlot === 0 ? 'active' : ''}" data-bslot="0" title="${t.randomPartition}">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                    <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
                                                    <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
                                                    <line x1="4" y1="4" x2="9" y2="9"/>
                                                </svg>
                                                <span>${isEn ? 'RAND' : 'ALÉA'}</span>
                                            </button>
                                        </div>

                                        <div class="zb-bardic-slot-meta">
                                            <div class="zb-bn-telemetry-row">
                                                <span class="zb-bardic-slot-pill">
                                                    ${bardicSlot === 0 ? t.randomPartition : `Partition [${bardicSlot}]`}
                                                </span>
                                                <span class="zb-bn-telem-chip">
                                                    <span>${mainOddsLabel}</span>
                                                    <strong>${mainOddsVal}</strong>
                                                </span>
                                                <span class="zb-bn-telem-chip ${selectedSubStats.length === 4 ? 'is-max' : ''}">
                                                    <span>4-Liner</span>
                                                    <strong>${fourLinerChance}</strong>
                                                </span>
                                            </div>

                                            ${variableMainKeys.length > 0 ? `
                                                <span class="zzz-ico-inline zb-bn-sec-lbl">${isEn ? `Main Stat (+15&nbsp;${rIco(12)} if targeted):` : `Stat principale (+15&nbsp;${rIco(12)} si ciblée) :`}</span>
                                                <div class="zb-bardic-pill-grid">
                                                    ${variableMainKeys.map(k => {
                                                        const isAct = selectedMainStat === k;
                                                        const isRecMain = (prof.mainBySlot[bardicSlot] || []).includes(k);
                                                        const pctStr = `${fmtDec(slotPctMap[k] || 0, 1, isEn)}%`;
                                                        return `
                                                        <button type="button" class="zb-stat-pick-pill zb-bn-stat-pill ${isAct ? 'is-main-active' : ''} ${isRecMain && !isAct ? 'is-guide' : ''}" data-bmain="${k}">
                                                            <span class="zb-sp-lbl">${tStat(k)}</span>
                                                            <span class="zb-sp-rate">${isAct ? '100%' : pctStr}</span>
                                                        </button>`;
                                                    }).join('')}
                                                </div>
                                            ` : `
                                                <div class="zb-bn-fixed-hint">
                                                    ${bardicSlot === 0
                                                        ? (isEn ? 'Select a partition (1–6) on the wheel to target a slot and unlock Main Stat targeting, or keep RAND for random.' : 'Touchez une partition (1–6) sur la roue pour cibler un emplacement et débloquer le choix de stat principale, ou gardez ALÉA en aléatoire.')
                                                        : `${isEn ? 'Fixed Main Stat on this partition:' : 'Stat principale fixe sur cette partition :'} <strong>${tStat(fixedMainForSlot)}</strong> (${formatMainStatValue(fixedMainForSlot, 15)} ${isEn ? 'at Lv.15' : 'au Niv. 15'}).`}
                                                </div>
                                            `}
                                        </div>
                                    </div>

                                    <!-- SÉLECTEUR DE STATS SECONDAIRES -->
                                    <div class="zb-bn-subs-panel">
                                        <div class="zb-bn-subs-head">
                                            <span class="zzz-ico-inline zb-bn-sec-lbl">${isEn ? `Guaranteed Sub-Stats (+10&nbsp;${rIco(12)} / stat):` : `Stats secondaires (+10&nbsp;${rIco(12)} / stat) :`}</span>
                                            <span class="gacha-quest-prog ${selectedSubStats.length > 0 ? 'done' : ''}">${selectedSubStats.length} / 4</span>
                                        </div>
                                        <div class="zb-bardic-pill-grid">
                                            ${SUBSTAT_POOL.map(s => {
                                                const isPicked = selectedSubStats.includes(s.key);
                                                const isConflict = s.key === fixedMainForSlot;
                                                const isGuideSub = prof.subPrio.includes(s.key);
                                                return `
                                                <button type="button" class="zb-stat-pick-pill zb-bn-stat-pill ${isPicked ? 'is-sub-active' : ''} ${isGuideSub && !isPicked && !isConflict ? 'is-guide' : ''} ${isConflict ? 'is-conflict' : ''}"
                                                        data-bsubstat="${s.key}" ${isConflict ? 'disabled' : ''}>
                                                    <span class="zb-sp-lbl">${tStat(s.key)}</span>
                                                    ${isConflict ? `<span class="zb-ban-ico" aria-hidden="true">⊘</span>` : (isPicked ? `<span class="zb-sp-check">✓</span>` : '')}
                                                </button>`;
                                            }).join('')}
                                        </div>
                                    </div>

                                    <!-- RACK DE SORTIE INTERACTIF -->
                                    ${trayHTML}
                                </div>

                                <!-- BARRE D'ACTION DE GRAVURE ÉPINGLÉE EN BAS -->
                                <div class="zb-bardic-cta-sticky zb-bn-footer">
                                    ${isFreeRoll && stockForCurrentSet > 0 ? `
                                    <div class="zb-bn-cta-grid ${bulkFreeCount > 1 ? 'cols-2' : 'cols-1'}">
                                        <button type="button" class="zb-bn-forge-btn is-free-one" id="btn-craft-free-1" ${isPressing ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'TUNE ×1' : 'GRAVER ×1'}</span>
                                            <span class="zb-bn-forge-sub">${isEn ? `Free • ${stockForCurrentSet} left` : `Gratuit • ${stockForCurrentSet} dispo`}</span>
                                        </button>
                                        ${bulkFreeCount > 1 ? `
                                        <button type="button" class="zb-bn-forge-btn is-free-bulk" id="btn-craft-free-bulk" ${isPressing ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? `TUNE ×${bulkFreeCount}` : `GRAVER ×${bulkFreeCount}`}</span>
                                            <span class="zb-bn-forge-sub">${isEn ? 'Free batch' : 'Lot gratuit'}</span>
                                        </button>` : ''}
                                    </div>` : (isFreeRoll ? `
                                    <div class="zb-bn-buy-bar">
                                        <span class="zb-bn-buy-lbl">${isEn ? '0 stock — Direct Pressing:' : '0 stock — Achat & gravure :'}</span>
                                        <div class="zb-bn-buy-switch" role="group">
                                            <button type="button" class="zb-bn-bsw-btn ${directPayCurrency === 'res' ? 'active' : ''}" data-buy-curr="res">${rIco(12)} ${isEn ? 'Signals' : 'Signaux'}</button>
                                            <button type="button" class="zb-bn-bsw-btn ${directPayCurrency === 'poly' ? 'active' : ''}" data-buy-curr="poly">${polyIconHTML(12)} Poly</button>
                                        </div>
                                    </div>
                                    <div class="zb-bn-cta-grid cols-2">
                                        ${directPayCurrency === 'res' ? `
                                        <button type="button" class="zb-bn-forge-btn is-buy-one" id="btn-craft-buy-1" ${isPressing || st.residual < BUY_1_RES ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'BUY & TUNE ×1' : 'GRAVER ×1'}</span>
                                            <span class="zb-bn-forge-sub">${BUY_1_RES}&nbsp;${rIco(13)}</span>
                                        </button>
                                        <button type="button" class="zb-bn-forge-btn is-custom-res" id="btn-craft-buy-5" ${isPressing || st.residual < BUY_5_RES ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'BUY & TUNE ×5' : 'GRAVER ×5'}</span>
                                            <span class="zb-bn-forge-sub">${BUY_5_RES}&nbsp;${rIco(13)}</span>
                                        </button>` : `
                                        <button type="button" class="zb-bn-forge-btn is-buy-one" id="btn-craft-buy-1" ${isPressing || st.polychromes < BUY_1_POLY ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'BUY & TUNE ×1' : 'GRAVER ×1'}</span>
                                            <span class="zb-bn-forge-sub">${BUY_1_POLY}&nbsp;${polyIconHTML(13)}</span>
                                        </button>
                                        <button type="button" class="zb-bn-forge-btn is-custom-poly" id="btn-craft-buy-5" ${isPressing || st.polychromes < BUY_5_POLY ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'BUY & TUNE ×5' : 'GRAVER ×5'}</span>
                                            <span class="zb-bn-forge-sub">${BUY_5_POLY}&nbsp;${polyIconHTML(13)}</span>
                                        </button>`}
                                    </div>` : `
                                    ${stockForCurrentSet === 0 ? `
                                    <div class="zb-bn-buy-bar is-custom-note">
                                        <span class="zb-bn-buy-lbl">${isEn ? '0 stock — Custom pressing (disc included)' : '0 stock — Sur-mesure (disque inclus)'}</span>
                                    </div>` : ''}
                                    <div class="zb-bn-cta-grid cols-2">
                                        <button type="button" class="zb-bn-forge-btn is-custom-res" id="btn-craft-custom-res" ${isPressing || st.residual < effCustomResCost ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'CUSTOM TUNE' : 'SUR-MESURE'}</span>
                                            <span class="zb-bn-forge-sub">${effCustomResCost}&nbsp;${rIco(13)}</span>
                                        </button>
                                        <button type="button" class="zb-bn-forge-btn is-custom-poly" id="btn-craft-custom-poly" ${isPressing || st.polychromes < effCustomPolyCost ? 'disabled' : ''}>
                                            <span class="zb-bn-forge-main">${isEn ? 'CUSTOM TUNE' : 'SUR-MESURE'}</span>
                                            <span class="zb-bn-forge-sub">${effCustomPolyCost}&nbsp;${polyIconHTML(13)}</span>
                                        </button>
                                    </div>`)}
                                </div>
                            </div>
                        </div>
                    </div>
                `;

                const newSetList = overlay.querySelector('.zb-set-grid-scroll');
                if (newSetList) newSetList.scrollTop = prevSetListScroll;
                const newConsole = overlay.querySelector('.zb-bn-console-scroll');
                if (newConsole) newConsole.scrollTop = prevConsoleScroll;
                const newDialog = overlay.querySelector('.zb-bardic-dialog');
                if (newDialog && window.innerWidth < 860) newDialog.scrollTop = prevDialogScroll;

                const beamEl = document.getElementById('zb-mw-beam');
                if (beamEl && bardicSlot >= 1 && prevWheelAngle !== curWheelAngle) {
                    requestAnimationFrame(() => {
                        beamEl.style.setProperty('--bn-angle', `${curWheelAngle}deg`);
                        prevWheelAngle = curWheelAngle;
                    });
                } else {
                    prevWheelAngle = curWheelAngle;
                }

                if (scrollTrayIntoView) {
                    requestAnimationFrame(() => {
                        document.getElementById('zb-bn-tray')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    });
                }

                document.getElementById('bardic-mob-set-toggle')?.addEventListener('click', () => {
                    mobSetPickerOpen = !mobSetPickerOpen;
                    renderBardic();
                });

                document.getElementById('bardic-mob-desc-toggle')?.addEventListener('click', () => {
                    mobDescOpen = !mobDescOpen;
                    renderBardic();
                });

                document.getElementById('close-bardic-modal')?.addEventListener('click', () => {
                    clearTimeout(pressTimer);
                    isPressing = false;
                    overlay.classList.remove('active');
                    renderBuildsTab(mount);
                });

                document.getElementById('bardic-toggle-conv')?.addEventListener('click', () => {
                    converterOpen = !converterOpen;
                    renderBardic();
                });

                document.getElementById('bardic-conv-donor')?.addEventListener('change', (e) => {
                    converterDonorKey = e.target.value;
                    renderBardic();
                });

                overlay.querySelectorAll('[data-conv-qty]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const qty = parseInt(btn.getAttribute('data-conv-qty'), 10) || 0;
                        if (qty <= 0 || !converterDonorKey || converterDonorKey === bardicSetKey) return;
                        const curDonorAvail = getFreeGachaDiscCount(st, converterDonorKey);
                        if (curDonorAvail < qty * 2) return;
                        bs.usedGachaDiscs[converterDonorKey] = (bs.usedGachaDiscs[converterDonorKey] || 0) + (qty * 2);
                        bs.bonusGachaDiscs[bardicSetKey] = (bs.bonusGachaDiscs[bardicSetKey] || 0) + qty;
                        bridge.saveState(st);
                        const targetName = currentSet ? bridge.itemName(currentSet) : bardicSetKey;
                        bridge.showToast?.(isEn ? `+${qty} stock (${targetName})` : `+${qty} stock (${targetName})`);
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-buy-curr]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const nextC = btn.getAttribute('data-buy-curr') === 'poly' ? 'poly' : 'res';
                        if (directPayCurrency !== nextC) {
                            directPayCurrency = nextC;
                            renderBardic();
                        }
                    });
                });

                document.getElementById('bardic-reset-custom')?.addEventListener('click', () => {
                    selectedMainStat = '';
                    selectedSubStats = [];
                    renderBardic();
                });

                document.getElementById('bardic-preset-guide')?.addEventListener('click', () => {
                    if (bardicSlot >= 4) {
                        const recMain = (prof.mainBySlot[bardicSlot] || []).find(k => PARTITION_WEIGHTS[bardicSlot]?.[k]);
                        if (recMain) selectedMainStat = recMain;
                    }
                    const effMain = bardicSlot === 1 ? 'PV (flat)' : (bardicSlot === 2 ? 'ATQ (flat)' : (bardicSlot === 3 ? 'DÉF (flat)' : selectedMainStat));
                    selectedSubStats = validGuideSubs.filter(k => k !== effMain).slice(0, 4);
                    bridge.showToast?.(isEn ? `Guide preset applied (${activeAgentName})` : `Préréglage Guide appliqué (${activeAgentName})`);
                    renderBardic();
                });

                document.getElementById('bardic-clear-tray')?.addEventListener('click', () => {
                    lastCraftedList = [];
                    freshBatchIds.clear();
                    renderBardic();
                });

                const sInp = document.getElementById('bardic-set-search');
                const sClear = document.getElementById('bardic-search-clear');
                if (sInp) {
                    sInp.addEventListener('input', (e) => {
                        setSearch = e.target.value;
                        sClear?.classList.toggle('visible', setSearch.length > 0);
                        const q = normText(setSearch.trim());
                        overlay.querySelectorAll('[data-bset]').forEach(card => {
                            const key = card.getAttribute('data-bset') || '';
                            const nameTxt = normText(card.textContent);
                            card.style.display = (!q || nameTxt.includes(q) || normText(key).includes(q)) ? '' : 'none';
                        });
                    });
                }
                sClear?.addEventListener('click', () => {
                    setSearch = '';
                    renderBardic();
                    document.getElementById('bardic-set-search')?.focus();
                });

                overlay.querySelectorAll('[data-bftab]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        setFilterTab = btn.getAttribute('data-bftab') || 'all';
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-bset]').forEach(el => {
                    el.addEventListener('click', () => {
                        if (isPressing) return;
                        bardicSetKey = el.getAttribute('data-bset');
                        mobSetPickerOpen = false;
                        freshBatchIds.clear();
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-bslot]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (isPressing) return;
                        const nextSlot = parseInt(btn.getAttribute('data-bslot'), 10) || 0;
                        if (nextSlot >= 1) {
                            prevWheelAngle = curWheelAngle;
                            curWheelAngle = nextShortestAngle(curWheelAngle, SLOT_ANGLES[nextSlot]);
                        }
                        bardicSlot = nextSlot;
                        selectedMainStat = '';
                        freshBatchIds.clear();
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-bmain]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (isPressing) return;
                        const k = btn.getAttribute('data-bmain');
                        selectedMainStat = (selectedMainStat === k) ? '' : k;
                        freshBatchIds.clear();
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-bsubstat]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (isPressing) return;
                        const k = btn.getAttribute('data-bsubstat');
                        const idx = selectedSubStats.indexOf(k);
                        if (idx !== -1) selectedSubStats.splice(idx, 1);
                        else if (selectedSubStats.length < 4) selectedSubStats.push(k);
                        freshBatchIds.clear();
                        renderBardic();
                    });
                });

                function canAffordCraft(count, payMode) {
                    const avail = getFreeGachaDiscCount(st, bardicSetKey);
                    if (payMode === 'free') return avail >= count;
                    if (payMode === 'buy-res') return st.residual >= (count === 5 ? BUY_5_RES : count * BUY_1_RES);
                    if (payMode === 'buy-poly') return st.polychromes >= (count === 5 ? BUY_5_POLY : count * BUY_1_POLY);
                    if (payMode === 'res') return st.residual >= (avail >= 1 ? customResCost : effCustomResCost);
                    if (payMode === 'poly') return st.polychromes >= (avail >= 1 ? customPolyCost : effCustomPolyCost);
                    return false;
                }

                function finalizeCraft(count, payMode) {
                    if (!canAffordCraft(count, payMode)) { isPressing = false; return; }
                    const avail = getFreeGachaDiscCount(st, bardicSetKey);

                    if (payMode === 'free') {
                        bs.usedGachaDiscs[bardicSetKey] = (bs.usedGachaDiscs[bardicSetKey] || 0) + count;
                    } else if (payMode === 'buy-res') {
                        st.residual -= (count === 5 ? BUY_5_RES : count * BUY_1_RES);
                    } else if (payMode === 'buy-poly') {
                        st.polychromes -= (count === 5 ? BUY_5_POLY : count * BUY_1_POLY);
                    } else if (payMode === 'res') {
                        if (avail >= 1) {
                            bs.usedGachaDiscs[bardicSetKey] = (bs.usedGachaDiscs[bardicSetKey] || 0) + 1;
                            st.residual -= customResCost;
                        } else {
                            st.residual -= effCustomResCost;
                        }
                    } else if (payMode === 'poly') {
                        if (avail >= 1) {
                            bs.usedGachaDiscs[bardicSetKey] = (bs.usedGachaDiscs[bardicSetKey] || 0) + 1;
                            st.polychromes -= customPolyCost;
                        } else {
                            st.polychromes -= effCustomPolyCost;
                        }
                    }

                    const forceMain = isMainTargeted ? selectedMainStat : null;
                    const created = [];
                    freshBatchIds = new Set();
                    lastRolledUid = '';
                    lastRolledSubKey = '';

                    for (let i = 0; i < count; i++) {
                        const d = generateCustomSRankDisc(bardicSetKey, bardicSlot, forceMain, selectedSubStats);
                        bs.craftedDiscs.unshift(d);
                        created.push(d);
                        freshBatchIds.add(d.uid);
                        selectedItemId = d.uid;
                    }
                    lastCraftedList = [...created, ...lastCraftedList].slice(0, 6);
                    isPressing = false;
                    bridge.saveState(st);
                    renderBardic(true);
                }

                function triggerCraftWithAnim(count, payMode = 'free') {
                    if (isPressing || !canAffordCraft(count, payMode)) return;

                    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    if (reduceMotion) {
                        finalizeCraft(count, payMode);
                        return;
                    }

                    isPressing = true;
                    const deck = document.getElementById('zb-bn-deck');
                    const tt = document.getElementById('zb-bn-turntable');
                    const wRig = document.getElementById('zb-bn-wheel-rig');
                    deck?.classList.add('is-pressing');
                    tt?.classList.add('is-pressing');
                    wRig?.classList.add('is-pressing');
                    overlay.querySelectorAll('.zb-bn-forge-btn').forEach(b => { b.disabled = true; });

                    clearTimeout(pressTimer);
                    pressTimer = setTimeout(() => {
                        finalizeCraft(count, payMode);
                    }, 360);
                }

                document.getElementById('btn-craft-free-1')?.addEventListener('click', () => triggerCraftWithAnim(1, 'free'));
                document.getElementById('btn-craft-free-bulk')?.addEventListener('click', () => triggerCraftWithAnim(bulkFreeCount, 'free'));
                document.getElementById('btn-craft-buy-1')?.addEventListener('click', () => triggerCraftWithAnim(1, directPayCurrency === 'poly' ? 'buy-poly' : 'buy-res'));
                document.getElementById('btn-craft-buy-5')?.addEventListener('click', () => triggerCraftWithAnim(5, directPayCurrency === 'poly' ? 'buy-poly' : 'buy-res'));
                document.getElementById('btn-craft-custom-res')?.addEventListener('click', () => triggerCraftWithAnim(1, 'res'));
                document.getElementById('btn-craft-custom-poly')?.addEventListener('click', () => triggerCraftWithAnim(1, 'poly'));

                // Actions directes sur les disques du Rack de Sortie
                overlay.querySelectorAll('[data-quick-equip]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const uid = btn.getAttribute('data-quick-equip');
                        const sl = parseInt(btn.getAttribute('data-qslot'), 10);
                        if (selectedAgentKey && uid && sl) {
                            freshBatchIds.clear();
                            equipDiscUnique(st, selectedAgentKey, sl, uid);
                            activeWheelTarget = sl;
                            selectedItemId = uid;
                            bridge.saveState(st);
                            bridge.showToast?.(`${t.equippedTag} [${sl}]`);
                            renderBardic();
                        }
                    });
                });

                overlay.querySelectorAll('[data-quick-enh]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const uid = btn.getAttribute('data-quick-enh');
                        const disc = bs.craftedDiscs.find(x => x.uid === uid);
                        if (!disc || disc.level >= 15 || st.residual < 4) return;
                        freshBatchIds.clear();
                        const before = new Map((disc.substats || []).map(s => [s.key, s.upgrades || 0]));
                        st.residual -= 4;
                        upgradeDiscOneStep(disc);
                        const changed = (disc.substats || []).find(s => !before.has(s.key) || (s.upgrades || 0) > before.get(s.key));
                        lastRolledUid = disc.uid;
                        lastRolledSubKey = changed ? changed.key : '';
                        bridge.saveState(st);
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-quick-max]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const uid = btn.getAttribute('data-quick-max');
                        const disc = bs.craftedDiscs.find(x => x.uid === uid);
                        if (!disc || disc.level >= 15) return;
                        const steps = Math.ceil((15 - disc.level) / 3);
                        const cost = steps * 4;
                        if (st.residual < cost) return;
                        freshBatchIds.clear();
                        lastRolledUid = '';
                        lastRolledSubKey = '';
                        st.residual -= cost;
                        while (disc.level < 15) upgradeDiscOneStep(disc);
                        bridge.saveState(st);
                        bridge.showToast?.(t.toastEnhancedMax);
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-quick-lock]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const uid = btn.getAttribute('data-quick-lock');
                        const disc = bs.craftedDiscs.find(x => x.uid === uid);
                        if (!disc) return;
                        freshBatchIds.clear();
                        disc.locked = !disc.locked;
                        bridge.saveState(st);
                        bridge.showToast?.(disc.locked ? t.toastLocked : t.toastUnlocked);
                        renderBardic();
                    });
                });

                overlay.querySelectorAll('[data-quick-trash]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const uid = btn.getAttribute('data-quick-trash');
                        const idx = bs.craftedDiscs.findIndex(x => x.uid === uid);
                        if (idx === -1) return;
                        const disc = bs.craftedDiscs[idx];
                        if (disc.locked || getDiscOwner(st, uid)) return;
                        freshBatchIds.clear();
                        const gain = calcDiscDismantleGain(disc);
                        bs.craftedDiscs.splice(idx, 1);
                        lastCraftedList = lastCraftedList.filter(x => x.uid !== uid);
                        if (selectedItemId === uid) selectedItemId = null;
                        st.residual += gain;
                        st.totalDupesRes = (st.totalDupesRes || 0) + gain;
                        bridge.saveState(st);
                        bridge.showToast?.(t.toastDismantledOne.replace('{g}', gain));
                        renderBardic();
                    });
                });
            }

            renderBardic();
        }

        // ========================================================
        // 9. SALLE DES TROPHÉES : BADGES DE MAÎTRISE & ESCOUADES
        // ========================================================
        let badgeFilter = 'all';

        const BADGE_SVGS = {
            squadReady: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#d7f70c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
            engines: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
            vinyl: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M6 12a6 6 0 0 1 6-6"/></svg>`,
            tuning: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
            resonance: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
            miracle: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 12 12 22 2 12 12 2"/><circle cx="12" cy="12" r="3"/></svg>`,
            overclock: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
        };

        function computeSeriesBadges(st, pool) {
            const bs = ensureBuildState(st);
            const inv = st.inventory || {};
            const isEn = (window.ZZZGachaBridge?.getLang?.() || 'fr') === 'en';
            const badges = [];

            const allDiscs = pool.allCatalog.filter(i => i.type === 'disc');
            const ownedDiscs = allDiscs.filter(d => (inv[d.id]?.count || 0) > 0).length;
            const lv15Count = bs.craftedDiscs.filter(d => d.level >= 15).length;
            const hasGodRoll = bs.craftedDiscs.some(d => (d.substats || []).some(s => (s.upgrades || 0) >= 4));
            const hasOverclock = Object.values(inv).some(i => i.type === 'agent' && (i.count || 0) > 7);

            const sEnginesOwned = pool.allCatalog.filter(i => i.type === 'engine' && i.rank === 'S' && (inv[i.id]?.count || 0) > 0).length;
            const fullyEquippedAgents = Object.values(bs.agentBuilds || {}).filter(ab =>
                ab && ab.engineKey && [1, 2, 3, 4, 5, 6].every(s => !!ab.discs?.[s])
            ).length;

            badges.push({
                id: 'series_squad_ready_3', cat: 'mastery', svg: BADGE_SVGS.squadReady,
                title: isEn ? 'Combat Ready Squad (3 Built Agents)' : 'Escouade Opérationnelle (3 Agents Équipés)',
                desc: isEn ? 'Equip 3 different Agents with a W-Engine and all 6 Drive Discs.' : 'Équiper 3 Agents différents avec un Moteur-Ampli et leurs 6 Disques.',
                cur: Math.min(3, fullyEquippedAgents), max: 3, reward: 1000
            });
            badges.push({
                id: 'series_s_engines_5', cat: 'mastery', svg: BADGE_SVGS.engines,
                title: isEn ? 'Signature Arsenal (5 S-Engines)' : 'Arsenal Signature (5 Moteurs Rang S)',
                desc: isEn ? 'Unlock 5 different S-Rank W-Engines in your Collection.' : 'Débloquer 5 Moteurs-Ampli de Rang S différents dans la Collection.',
                cur: Math.min(5, sEnginesOwned), max: 5, reward: 1200
            });
            badges.push({
                id: 'series_all_discs', cat: 'mastery', svg: BADGE_SVGS.vinyl,
                title: isEn ? 'Master Vinyl Collector' : 'Maître Disquaire de New Eridu',
                desc: isEn ? 'Unlock all Drive Disc sets in your Collection.' : 'Débloquer l\'intégralité des Sets de Disques dans la Collection.',
                cur: ownedDiscs, max: allDiscs.length || 30, reward: 1600
            });
            badges.push({
                id: 'series_craft_20', cat: 'mastery', svg: BADGE_SVGS.tuning,
                title: isEn ? 'Bardic Needle Regular' : 'Habitué du Magasin de musique',
                desc: isEn ? 'Tune 20 S-Rank Drive Discs in the Studio.' : 'Graver 20 Disques de Poussée de Rang S dans le Magasin de musique.',
                cur: Math.min(20, bs.craftedDiscs.length), max: 20, reward: 800
            });
            badges.push({
                id: 'series_lv15_6', cat: 'mastery', svg: BADGE_SVGS.resonance,
                title: isEn ? 'Full Resonance (+15 Set)' : 'Résonance Maximale (6 Disques +15)',
                desc: isEn ? 'Upgrade 6 S-Rank Drive Discs to Level +15.' : 'Améliorer 6 Disques de Rang S jusqu\'au niveau maximal +15.',
                cur: Math.min(6, lv15Count), max: 6, reward: 1000
            });
            badges.push({
                id: 'series_god_roll', cat: 'mastery', svg: BADGE_SVGS.miracle,
                title: isEn ? 'Statistical Miracle (+4 / +5 Roll)' : 'Miracle Statistique (+4 / +5)',
                desc: isEn ? 'Hit at least +4 upgrades on a single Drive Disc substat.' : 'Obtenir au moins +4 améliorations sur une seule sous-statistique de Disque S.',
                cur: hasGodRoll ? 1 : 0, max: 1, reward: 1200
            });
            badges.push({
                id: 'series_overclock_m6', cat: 'mastery', svg: BADGE_SVGS.overclock,
                title: isEn ? 'Beyond Limits (M6+ Overclock)' : 'Au-Delà des Limites (Surcharge M6+)',
                desc: isEn ? 'Obtain an 8th copy of any Agent to awaken Prismatic Overclock.' : 'Obtenir un 8e exemplaire d\'un même Agent pour éveiller sa Surcharge Prismatique.',
                cur: hasOverclock ? 1 : 0, max: 1, reward: 1200
            });

            const factionMap = {};
            pool.allCatalog.filter(i => i.type === 'agent').forEach(a => {
                const fac = a.faction || 'New Eridu';
                if (!factionMap[fac]) factionMap[fac] = [];
                factionMap[fac].push(a);
            });

            Object.entries(factionMap).forEach(([facName, members]) => {
                const ownedCount = members.filter(m => (inv[m.id]?.count || 0) > 0).length;
                const displayFac = (typeof window.translateFactionName === 'function' ? window.translateFactionName(facName) : facName) || facName;
                const endDot = displayFac.endsWith('.') ? '' : '.';
                const squadDesc = isEn
                    ? (members.length === 1
                        ? `Recruit the Agent from ${displayFac}${endDot}`
                        : `Recruit all ${members.length} Agents from ${displayFac}${endDot}`)
                    : (members.length === 1
                        ? `Recruter l'Agent de la faction ${displayFac}${endDot}`
                        : `Recruter les ${members.length} Agents de la faction ${displayFac}${endDot}`);
                badges.push({
                    id: `fac_${facName}`, cat: 'squads',
                    icon: `assets/Faction/${facName}.webp`, svg: BADGE_SVGS.squadReady,
                    title: displayFac,
                    desc: squadDesc,
                    cur: ownedCount, max: members.length, reward: 800, members
                });
            });

            badges.sort((a, b) => {
                const aClaimed = !!bs.claimedBadges[a.id];
                const bClaimed = !!bs.claimedBadges[b.id];
                const aReady = a.cur >= a.max && !aClaimed;
                const bReady = b.cur >= b.max && !bClaimed;
                if (aReady !== bReady) return aReady ? -1 : 1;
                if (aClaimed !== bClaimed) return aClaimed ? 1 : -1;
                return (b.cur / (b.max || 1)) - (a.cur / (a.max || 1));
            });

            return badges;
        }

        function renderBadgesTab(mount) {
            const bridge = window.ZZZGachaBridge;
            if (!bridge) return;
            const t = B();
            const st = bridge.getState();
            const pool = bridge.getPool();
            const bs = ensureBuildState(st);
            const allBadges = computeSeriesBadges(st, pool);

            const unlockedTotal = allBadges.filter(b => b.cur >= b.max).length;
            const claimableBadges = allBadges.filter(b => b.cur >= b.max && !bs.claimedBadges[b.id]);
            const filtered = badgeFilter === 'all' ? allBadges : allBadges.filter(b => b.cat === badgeFilter);

            mount.innerHTML = `
                <div class="zb-wrap">
                    <div class="zb-badges-summary">
                        <div>
                            <h2 class="gacha-sec-title">${t.badgesTitle}</h2>
                            <p class="gacha-sec-sub">${t.badgesSub}</p>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                            ${claimableBadges.length > 0 ? `<button type="button" class="gacha-claim-btn can-claim" id="btn-claim-all-badges">${(bridge.getLang?.() === 'en' ? 'Claim All' : 'Tout récupérer')} (${claimableBadges.length})</button>` : ''}
                            <span class="gacha-reset-pill">${t.badgesUnlockedCount.replace('{u}', unlockedTotal).replace('{t}', allBadges.length)}</span>
                            <div class="gacha-col-filter-group">
                                <button type="button" class="gacha-col-filter-btn ${badgeFilter === 'all' ? 'active' : ''}" data-bf="all">${t.filterAllBadges.replace('{n}', allBadges.length)}</button>
                                <button type="button" class="gacha-col-filter-btn ${badgeFilter === 'mastery' ? 'active' : ''}" data-bf="mastery">${t.filterMastery}</button>
                                <button type="button" class="gacha-col-filter-btn ${badgeFilter === 'squads' ? 'active' : ''}" data-bf="squads">${t.filterSquads}</button>
                            </div>
                        </div>
                    </div>

                    <div class="zb-badges-grid">
                        ${filtered.map(b => {
                            const isDone = b.cur >= b.max;
                            const isClaimed = !!bs.claimedBadges[b.id];
                            const canClaim = isDone && !isClaimed;
                            const pct = Math.min(100, Math.round((b.cur / (b.max || 1)) * 100));

                            const membersHTML = b.members ? `
                                <div class="zb-squad-avatars">
                                    ${b.members.map(m => {
                                        const hasM = (st.inventory[m.id]?.count || 0) > 0;
                                        return `
                                        <div class="zb-squad-mini ${hasM ? '' : 'missing'}" data-badge-agent="${m.rawKey}" title="${bridge.itemName(m)}">
                                            <img src="${m.img}" alt="${bridge.itemName(m)}" loading="lazy">
                                        </div>`;
                                    }).join('')}
                                </div>
                            ` : '';

                            return `
                            <div class="zb-badge-card ${canClaim ? 'unlocked' : (isClaimed ? 'claimed' : '')}">
                                <div class="zb-badge-head">
                                    <div class="zb-badge-icon-box">
                                        ${b.icon ? `<img src="${b.icon}" loading="lazy" decoding="async" style="width:36px;height:36px;object-fit:contain;" onerror="this.style.display='none'">` : b.svg}
                                    </div>
                                    <div style="min-width:0;flex:1;">
                                        <div class="zb-badge-title-row">
                                            <strong class="zb-badge-title">${b.title}</strong>
                                            <span class="gacha-quest-prog ${isDone ? 'done' : ''}">${b.cur}/${b.max}</span>
                                        </div>
                                        <p class="zb-badge-desc">${b.desc}</p>
                                    </div>
                                </div>

                                ${membersHTML}

                                <div class="zb-badge-footer">
                                    <div class="gacha-quest-bar-track">
                                        <div class="gacha-quest-bar-fill" style="width:${pct}%;background:${isClaimed ? '#22c55e' : (canClaim ? '#d7f70c' : '#38bdf8')};"></div>
                                    </div>

                                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                                        <span style="font-family:monospace;font-size:12px;font-weight:900;color:#d7f70c;">+${b.reward} Polychromes</span>
                                        ${isClaimed
                                            ? `<span class="zb-badge-claimed-tag">✓ ${t.claimedBadge}</span>`
                                            : `<button type="button" class="gacha-claim-btn ${canClaim ? 'can-claim' : ''}" data-claim-badge="${b.id}" data-breward="${b.reward}" ${!canClaim ? 'disabled' : ''}>
                                                ${canClaim ? t.claimBadge : t.inProgress}
                                               </button>`}
                                    </div>
                                </div>
                            </div>`;
                        }).join('')}
                    </div>
                </div>
            `;

            document.getElementById('btn-claim-all-badges')?.addEventListener('click', () => {
                let totalRew = 0;
                claimableBadges.forEach(b => {
                    bs.claimedBadges[b.id] = true;
                    st.polychromes += b.reward;
                    totalRew += b.reward;
                });
                bridge.saveState(st);
                bridge.showToast?.(`+${totalRew} Polychromes`);
                renderBadgesTab(mount);
            });

            mount.querySelectorAll('[data-bf]').forEach(btn => {
                btn.addEventListener('click', () => {
                    badgeFilter = btn.getAttribute('data-bf');
                    renderBadgesTab(mount);
                });
            });

            mount.querySelectorAll('[data-badge-agent]').forEach(el => {
                el.addEventListener('click', () => {
                    bridge.openItemModal?.('agent', el.getAttribute('data-badge-agent'));
                });
            });

            mount.querySelectorAll('[data-claim-badge]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const bId = btn.getAttribute('data-claim-badge');
                    const rew = parseInt(btn.getAttribute('data-breward'), 10) || 0;
                    if (!bs.claimedBadges[bId]) {
                        bs.claimedBadges[bId] = true;
                        st.polychromes += rew;
                        bridge.saveState(st);
                        bridge.showToast?.(`+${rew} Polychromes`);
                        renderBadgesTab(mount);
                    }
                });
            });
        }

        let badgeCheckCacheTs = -1;
        let badgeCheckCacheVal = false;

        function hasClaimableBadges(customState = null) {
            const bridge = window.ZZZGachaBridge;
            if (!bridge) return false;
            const st = customState || bridge.getState();
            const pool = bridge.getPool();
            if (!st || !pool || !Array.isArray(pool.allCatalog) || pool.allCatalog.length === 0) return false;
            if (st.updatedAt && st.updatedAt === badgeCheckCacheTs) return badgeCheckCacheVal;

            const bs = st.buildSystem || { craftedDiscs: [], agentBuilds: {}, claimedBadges: {} };
            const claimed = bs.claimedBadges || {};
            const inv = st.inventory || {};
            const crafted = Array.isArray(bs.craftedDiscs) ? bs.craftedDiscs : [];

            const done = (res) => {
                if (st.updatedAt) {
                    badgeCheckCacheTs = st.updatedAt;
                    badgeCheckCacheVal = res;
                }
                return res;
            };

            if (!claimed.series_craft_20 && crafted.length >= 20) return done(true);
            if (!claimed.series_lv15_6) {
                let c15 = 0;
                for (const d of crafted) { if (d.level >= 15 && ++c15 >= 6) return done(true); }
            }
            if (!claimed.series_god_roll) {
                for (const d of crafted) {
                    if (d.substats?.some(s => (s.upgrades || 0) >= 4)) return done(true);
                }
            }
            if (!claimed.series_overclock_m6) {
                for (const it of Object.values(inv)) {
                    if (it.type === 'agent' && (it.count || 0) > 7) return done(true);
                }
            }
            if (!claimed.series_squad_ready_3) {
                let full = 0;
                for (const ab of Object.values(bs.agentBuilds || {})) {
                    if (ab && ab.engineKey && ab.discs?.[1] && ab.discs?.[2] && ab.discs?.[3] && ab.discs?.[4] && ab.discs?.[5] && ab.discs?.[6]) {
                        if (++full >= 3) return done(true);
                    }
                }
            }
            if (!claimed.series_s_engines_5) {
                let sEng = 0;
                for (const it of pool.allCatalog) {
                    if (it.type === 'engine' && it.rank === 'S' && (inv[it.id]?.count || 0) > 0 && ++sEng >= 5) return done(true);
                }
            }
            if (!claimed.series_all_discs) {
                let totalD = 0, ownedD = 0;
                for (const it of pool.allCatalog) {
                    if (it.type === 'disc') {
                        totalD++;
                        if ((inv[it.id]?.count || 0) > 0) ownedD++;
                    }
                }
                if (totalD > 0 && ownedD >= totalD) return done(true);
            }

            const facOwned = new Map();
            for (const it of pool.allCatalog) {
                if (it.type !== 'agent') continue;
                const fac = it.faction || 'New Eridu';
                if (claimed[`fac_${fac}`]) continue;
                const prev = facOwned.get(fac);
                const has = (inv[it.id]?.count || 0) > 0;
                if (prev === undefined) facOwned.set(fac, has);
                else if (prev && !has) facOwned.set(fac, false);
            }
            for (const allOwned of facOwned.values()) {
                if (allOwned) return done(true);
            }
            return done(false);
        }

        function injectBuildTabsIntoTopbar() {
            const navPills = document.querySelector('#zzz-gacha-modal .gacha-nav-pills');
            if (!navPills) return;
            const t = B();

            navPills.classList.add('zb-six-tabs');

            const existingBuildsBtn = document.getElementById('gtab-btn-builds');
            const existingBuildsTxt = document.getElementById('gtab-lbl-builds');
            const existingBuildsMob = document.getElementById('gtab-mob-builds');
            const existingBadgesTxt = document.getElementById('gtab-lbl-badges-txt');
            const existingBadgesMob = document.getElementById('gtab-mob-badges');

            if (!existingBuildsBtn) {
                const btnBuilds = document.createElement('button');
                btnBuilds.type = 'button';
                btnBuilds.className = 'gacha-nav-btn';
                btnBuilds.setAttribute('data-gtab', 'builds');
                btnBuilds.id = 'gtab-btn-builds';
                btnBuilds.innerHTML = `<span class="gnav-icon" aria-hidden="true">${UI_SVGS.navBuilds}</span><span class="gnav-lbl-full" id="gtab-lbl-builds">${t.tabBuilds}</span><span class="gnav-lbl-mob" id="gtab-mob-builds">${t.tabBuilds}</span>`;

                const btnBadges = document.createElement('button');
                btnBadges.type = 'button';
                btnBadges.className = 'gacha-nav-btn';
                btnBadges.setAttribute('data-gtab', 'badges');
                btnBadges.id = 'gtab-lbl-badges';
                btnBadges.innerHTML = `<span class="gnav-icon" aria-hidden="true">${UI_SVGS.navBadges}</span><span class="gnav-lbl-full" id="gtab-lbl-badges-txt">${t.tabBadges}</span><span class="gnav-lbl-mob" id="gtab-mob-badges">${t.tabBadges}</span><span class="gacha-quest-dot" id="gacha-dot-badges" style="display:none;"></span>`;

                navPills.appendChild(btnBuilds);
                navPills.appendChild(btnBadges);

                btnBuilds.addEventListener('click', () => {
                    window.ZZZBuilds?.closeAllDrawers?.();
                    window.ZZZGachaBridge?.switchCustomTab('builds', renderBuildsTab);
                });

                btnBadges.addEventListener('click', () => {
                    window.ZZZBuilds?.closeAllDrawers?.();
                    window.ZZZGachaBridge?.switchCustomTab('badges', renderBadgesTab);
                });
            } else {
                if (existingBuildsTxt && existingBuildsTxt.textContent !== t.tabBuilds) existingBuildsTxt.textContent = t.tabBuilds;
                if (existingBuildsMob && existingBuildsMob.textContent !== t.tabBuilds) existingBuildsMob.textContent = t.tabBuilds;
                if (existingBadgesTxt && existingBadgesTxt.textContent !== t.tabBadges) existingBadgesTxt.textContent = t.tabBadges;
                if (existingBadgesMob && existingBadgesMob.textContent !== t.tabBadges) existingBadgesMob.textContent = t.tabBadges;
            }

            }

        document.addEventListener('click', (e) => {
            if (e.target.closest('#langSwitcher')) {
                setTimeout(() => {
                    injectBuildTabsIntoTopbar();
                }, 30);
            }
        }, true);

        if (!window.__zbKeysBound) {
            window.__zbKeysBound = true;
            document.addEventListener('keydown', (e) => {
                if (e.ctrlKey || e.metaKey || e.altKey) return;
                const tag = document.activeElement?.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

                const gModal = document.getElementById('zzz-gacha-modal');
                if (!gModal || !gModal.classList.contains('visible')) return;
                if (document.getElementById('gacha-anim-overlay')?.classList.contains('active')) return;
                if (document.getElementById('gacha-agent-minicard-overlay')?.classList.contains('active')) return;
                if (document.getElementById('zzz-builds-portal')?.classList.contains('active')) return;

                const activeBtn = gModal.querySelector('.gacha-nav-btn.active');
                if (activeBtn?.getAttribute('data-gtab') !== 'builds') return;

                if (e.key === 'ArrowLeft') {
                    const prevBtn = document.getElementById('zb-btn-prev-agent');
                    if (prevBtn && !prevBtn.disabled) {
                        e.preventDefault();
                        prevBtn.click();
                    }
                    return;
                }
                if (e.key === 'ArrowRight') {
                    const nextBtn = document.getElementById('zb-btn-next-agent');
                    if (nextBtn && !nextBtn.disabled) {
                        e.preventDefault();
                        nextBtn.click();
                    }
                    return;
                }

                if (currentSubMenu !== 'equip') return;

                if (e.key === 'r' || e.key === 'R') {
                    const trashBtn = document.getElementById('zzz-btn-trash-one');
                    if (trashBtn && !trashBtn.disabled) {
                        e.preventDefault();
                        trashBtn.click();
                    }
                } else if (e.key === 't' || e.key === 'T') {
                    const lockBtn = document.getElementById('zzz-btn-lock-one');
                    if (lockBtn && !lockBtn.disabled) {
                        e.preventDefault();
                        lockBtn.click();
                    }
                }
            });
        }

        injectBuildTabsIntoTopbar();

        let combatLoadPromise = null;
        const COMBAT_VER = { css: 1, js: 1 };

        function openCombatArena(initialMode = 'shiyu') {
            if (window.ZZZCombat && typeof window.ZZZCombat.open === 'function') {
                return window.ZZZCombat.open(initialMode);
            }
            const bridge = window.ZZZGachaBridge;
            const isEn = (bridge?.getLang?.() || 'fr') === 'en';
            if (!combatLoadPromise) {
                bridge?.showToast?.(isEn ? 'Loading Combat Arena...' : "Chargement de l'Arène...");
                const cssReady = document.getElementById('zzz-gacha-combat-css')
                    ? Promise.resolve()
                    : new Promise((res) => {
                        const link = document.createElement('link');
                        link.id = 'zzz-gacha-combat-css';
                        link.rel = 'stylesheet';
                        link.href = `gacha/combat/combat.css?v=${COMBAT_VER.css}`;
                        link.onload = res;
                        link.onerror = res;
                        document.head.appendChild(link);
                    });
                const jsReady = import(`./combat/combat.js?v=${COMBAT_VER.js}`);
                combatLoadPromise = Promise.all([cssReady, jsReady]);
            }
            return combatLoadPromise
                .then(() => {
                    if (window.ZZZCombat && typeof window.ZZZCombat.open === 'function') {
                        window.ZZZCombat.open(initialMode);
                    }
                })
                .catch((err) => {
                    combatLoadPromise = null;
                    console.error('Erreur chargement module Combat :', err);
                    bridge?.showToast?.(isEn ? 'Failed to load Combat module' : 'Erreur de chargement du module Combat', 'danger');
                });
        }

        window.ZZZBuilds = {
            initTabs: injectBuildTabsIntoTopbar,
            hasClaimableBadges,
            openCombatArena,
            ensureCombatData: () => ensureExternalDataLoaded(),
            getOwnedAgentsList: () => {
                const bridge = window.ZZZGachaBridge;
                if (!bridge) return [];
                return getOwnedAgents(bridge.getState(), bridge.getPool());
            },
            getAgentSnapshot: (agentKey) => {
                const bridge = window.ZZZGachaBridge;
                if (!bridge || !agentKey) return null;
                const st = bridge.getState();
                const pool = bridge.getPool();
                const agent = pool.allCatalog.find(i => i.type === 'agent' && i.rawKey === agentKey);
                if (!agent) return null;
                const isEn = (bridge.getLang?.() || 'fr') === 'en';
                const memo = getBuildMemo(st, isEn ? 'en' : 'fr');
                let calc = memo.statsByAgent.get(agent.rawKey);
                if (!calc) {
                    calc = computeAgentStats(st, pool, agent, true, memo.discByUid);
                    memo.statsByAgent.set(agent.rawKey, calc);
                }
                return { agent, calc };
            },
            closeAllDrawers: () => {
                resetConfirmStates();
                resetMultiDismantle();
                window.__zzzRecOpen = false;
                mobileSlotDrawerOpen = false;
                mobileMoreMenuOpen = false;
                mobileEffectExpanded = false;
                clearBuildsPortal();
                if (window.ZZZCombat?.isOpen?.()) window.ZZZCombat.close(true);
            },
            closeTopDrawer: (fromPopState = false) => {
                if (window.ZZZCombat?.isOpen?.()) {
                    window.ZZZCombat.close(fromPopState);
                    return true;
                }
                const mount = document.getElementById('gacha-view-mount');
                if (window.__zzzRecOpen) {
                    window.__zzzRecOpen = false;
                    clearBuildsPortal();
                    if (!fromPopState) window.ZZZGachaBridge?.popSubState?.();
                    if (mount) renderBuildsTab(mount);
                    return true;
                }
                if (mobileSlotDrawerOpen) {
                    resetMultiDismantle();
                    mobileSlotDrawerOpen = false;
                    mobileEffectExpanded = false;
                    clearBuildsPortal();
                    if (!fromPopState) window.ZZZGachaBridge?.popSubState?.();
                    if (mount) renderBuildsTab(mount);
                    return true;
                }
                return false;
            },
            refreshActiveView: (tabName) => {
                const mount = document.getElementById('gacha-view-mount');
                if (!mount) return;
                if (tabName === 'builds') renderBuildsTab(mount);
                else if (tabName === 'badges') renderBadgesTab(mount);
            },
            openAgentBuild: (agentKey) => {
                injectBuildTabsIntoTopbar();
                window.ZZZBuilds.closeAllDrawers();
                selectedAgentKey = agentKey;
                selectedItemId = null;
                highlightSubKey = '';
                currentSubMenu = 'equip';
                window.ZZZGachaBridge?.switchCustomTab('builds', renderBuildsTab);
            }
        };

        window.ZZZGachaBridge?.refreshDots?.();
    } catch (err) {
        console.error('Erreur isolée dans gacha-builds.js :', err);
    }
})();
