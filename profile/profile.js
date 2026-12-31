// ==========================================================================
// PROXYQG — PROFIL PROXY & CARNET D'AMIS (100 % STATIQUE • CHARGEMENT LAZY)
// ==========================================================================
(function () {
    const STORAGE_KEY = 'zzz_proxyqg_profile_v1';
    const FRIENDS_VIEW_KEY = 'zzz_proxyqg_friends_view_v1';
    const FRIENDS_SORT_KEY = 'zzz_proxyqg_friends_sort_v1';
    const MAX_FAV_AGENTS = 6;

    const ACCENT_THEMES = {
        auto:   { color: null,      fr: 'Auto (Élément)', en: 'Auto (Element)' },
        lime:   { color: '#d7f70c', fr: 'Proxy Lime',     en: 'Proxy Lime' },
        indigo: { color: '#818cf8', fr: 'FAE Indigo',     en: 'FAE Indigo' },
        rose:   { color: '#f23c8a', fr: 'Éther Rose',     en: 'Ether Rose' },
        cyan:   { color: '#00d5be', fr: 'Glace Cyan',     en: 'Ice Cyan' },
        fire:   { color: '#f05432', fr: 'Feu',            en: 'Fire' },
        gold:   { color: '#e8a838', fr: 'Or Sépia',       en: 'Auric Gold' },
        wind:   { color: '#4da2f8', fr: 'Vent Azur',      en: 'Azure Wind' }
    };

    const ACCENT_CODES = { lime: 'l', indigo: 'i', rose: 'r', cyan: 'c', fire: 'f', gold: 'g', wind: 'w' };
    const ACCENT_FROM_CODE = Object.fromEntries(Object.entries(ACCENT_CODES).map(([k, v]) => [v, k]));

    const FRIEND_CATEGORIES = [
        { id: 'friend',   color: '#d7f70c', fr: 'Ami',      en: 'Friend' },
        { id: 'circle',   color: '#38bdf8', fr: 'Cercle',   en: 'Circle' },
        { id: 'discord',  color: '#818cf8', fr: 'Discord',  en: 'Discord' },
        { id: 'streamer', color: '#f23c8a', fr: 'Streamer', en: 'Streamer' },
        { id: 'endgame',  color: '#f59e0b', fr: 'Endgame',  en: 'Endgame' },
        { id: 'none',     color: '#71717a', fr: 'Aucune',   en: 'None' }
    ];

    const ELEM_COLORS = {
        Physical: '#e8a838',
        Fire: '#f05432',
        Ice: '#00d5be',
        Frost: '#00d5be',
        Electric: '#3182eb',
        Ether: '#f23c8a',
        Wind: '#4da2f8',
        Lumiflux: '#fba2d0',
        'Honed Edge': '#e8a838',
        'Auric Ink': '#c88e34',
        'Genesis Flare': '#38bdf8'
    };

    const ELEM_LABELS = {
        Physical:        { fr: 'Physique',      en: 'Physical' },
        Fire:            { fr: 'Feu',           en: 'Fire' },
        Ice:             { fr: 'Glace',         en: 'Ice' },
        Frost:           { fr: 'Givre',         en: 'Frost' },
        Electric:        { fr: 'Électrique',    en: 'Electric' },
        Ether:           { fr: 'Éther',         en: 'Ether' },
        Wind:            { fr: 'Vent',          en: 'Wind' },
        Lumiflux:        { fr: 'Lumiflux',      en: 'Lumiflux' },
        'Honed Edge':    { fr: 'Lame Affûtée',  en: 'Honed Edge' },
        'Auric Ink':     { fr: 'Encre d’Or',    en: 'Auric Ink' },
        'Genesis Flare': { fr: 'Éclat Genèse',  en: 'Genesis Flare' }
    };

    const ELEM_ICONS = {
        physical:        'physique.webp',
        fire:            'feu.webp',
        ice:             'Ice.webp',
        frost:           'Frost.webp',
        electric:        'electrique.webp',
        ether:           'Ether.webp',
        wind:            'Vent.webp',
        lumiflux:        'Lumiflux.webp',
        'honed edge':    'Honed_Edge.webp',
        'auric ink':     'Auric_Ink.webp',
        'genesis flare': 'Genesis_Flare.webp'
    };

    const ROLE_LABELS = {
        attack:   { fr: 'Attaque',   en: 'Attack' },
        attaque:  { fr: 'Attaque',   en: 'Attack' },
        stun:     { fr: 'Confusion', en: 'Stun' },
        confusion:{ fr: 'Confusion', en: 'Stun' },
        anomaly:  { fr: 'Anomalie',  en: 'Anomaly' },
        anomalie: { fr: 'Anomalie',  en: 'Anomaly' },
        support:  { fr: 'Soutien',   en: 'Support' },
        soutien:  { fr: 'Soutien',   en: 'Support' },
        defense:  { fr: 'Défense',   en: 'Defense' },
        'défense':{ fr: 'Défense',   en: 'Defense' },
        rupture:  { fr: 'Rupture',   en: 'Rupture' },
        armorer:  { fr: 'Forge',     en: 'Armorer' },
        forge:    { fr: 'Forge',     en: 'Armorer' }
    };

    const ROLE_ICONS = {
        attack:   'Attack.webp',
        attaque:  'Attack.webp',
        stun:     'Stun.webp',
        confusion:'Stun.webp',
        anomaly:  'Anomaly.webp',
        anomalie: 'Anomaly.webp',
        support:  'Support.webp',
        soutien:  'Support.webp',
        defense:  'Defense.webp',
        'défense':'Defense.webp',
        rupture:  'Rupture.webp',
        armorer:  'Armorer.webp',
        forge:    'Armorer.webp'
    };

    const I18N = {
        fr: {
            back: 'Retour QG',
            brandTitle: 'Profil Proxy',
            brandSub: 'INTER-NŒUD • LIEN DIRECT FAE',
            tabProfile: 'Mon Profil',
            tabFriends: 'Amis',
            syncBtn: 'Transfert',
            licenseKicker: 'LICENCE PROXY • NEW ERIDU',
            uidLabel: 'UID EN JEU (LIEN ZFAE)',
            uidEmpty: 'Aucun UID renseigné',
            pseudoEmpty: 'Proxy sans nom',
            tagEmpty: 'Ajoute un tag ou une bio courte...',
            circlePrefix: 'CERCLE',
            copyUid: 'Copier UID',
            copyCircleTitle: 'Copier l’ID de Cercle',
            copied: 'Copié !',
            favAgentsShowcase: 'Agents préférés',
            openFae: 'Voir mes builds FAE',
            shareProfile: 'Partager mon profil',
            shareShort: 'Partager',
            exportBtn: 'PNG',
            exportBtnMob: 'Carte PNG',
            exportBtnTitle: 'Exporter la carte collector en PNG',
            exportModalTitle: 'Carte Collector HD',
            exportLoading: 'Génération de la carte HD...',
            exportCopyImg: 'Copier l’image',
            exportDownload: 'Télécharger .png',
            exportImgCopied: 'Image copiée ! Colle-la direct sur Discord',
            exportCopyFallback: 'Copie image non supportée — utilise Télécharger .png',
            exportTaintedErr: 'Export PNG disponible uniquement sur le site en ligne',
            exportGenErr: 'Impossible de générer l’image PNG',
            localNote: 'Stockage 100 % local sur cet appareil (aucun compte requis). Synchronise ton profil et tes amis entre PC et téléphone via Transfert.',
            editTitle: 'Configurer mon profil',
            editBtn: 'Modifier',
            backToShowcase: 'Retour vitrine',
            backToShowcaseShort: 'Vitrine',
            secIdentity: 'Identité & compte',
            secAgents: 'Agents & vitrine',
            secStyle: 'Couleur de licence',
            avatarFeaturedLbl: 'Agent vedette (Avatar & Splash)',
            avatarPickAction: 'Changer',
            avatarClearAria: 'Retirer l’avatar',
            customColorBtn: 'Personnalisée',
            customColorOpen: 'Sélecteur libre',
            colorHexLbl: 'Code HEX',
            eyedropperTitle: 'Pipette : prélever une couleur sur l’écran',
            colorDone: 'OK',
            cancelDraftBtn: 'Annuler',
            onlinePrefix: 'EN LIGNE',
            quickCopyUid: 'Copier mon UID',
            featuredAgentLbl: 'Agent vedette',
            squadTitle: 'Escouade Top 6',
            editSquadBtn: 'Modifier le Top 6',
            editSquadShort: 'Modifier',
            squadEmptyTitle: 'Compose ton escouade Top 6',
            squadEmptyDesc: 'Sélectionne jusqu’à 6 agents préférés pour afficher ta vitrine complète et la partager via ton lien ou ta carte PNG.',
            squadPickBtn: 'Choisir mes agents',
            importSiteFavs: 'Importer ♥',
            importSiteFavsDone: 'Favoris du site importés !',
            squadUpdatedToast: 'Escouade Top 6 mise à jour',
            avatarUpdatedToast: 'Avatar mis à jour',
            quickLinkLbl: 'Partager mon compte',
            quickLinkCopy: 'Copier',
            quickLinkEmpty: 'Renseigne ton pseudo et ton UID pour générer ton lien',
            localTitle: 'Stockage local',
            localSub: '100 % sur cet appareil • Sans compte',
            localShort: 'Stockage 100 % local • Sans compte',
            transferShort: 'Transfert',
            pseudoLbl: 'Pseudo / Nom Proxy',
            pseudoPh: 'Ex : LilToxic',
            circleLbl: 'ID de Cercle',
            circleOpt: 'Facultatif',
            circlePh: 'Ex : 12345',
            uidFieldLbl: 'UID Zenless Zone Zero',
            uidPh: 'Ex : 1500123456 ou lien ZFAE',
            uidHintEmpty: '10 chiffres',
            uidHintBad: '9 à 12 chiffres',
            uidReady: 'Lien FAE prêt',
            savedBtn: 'Enregistré',
            addFriendShort: 'Ami',
            avatarLbl: 'Avatar Agent',
            chooseAvatar: 'Choisir un agent',
            noAvatar: 'Aucun (Icône Proxy)',
            favAgentsLbl: 'Agents préférés',
            swapBtn: 'Ordre',
            swapDone: 'Terminer',
            swapHintToast: 'Touche 2 agents pour échanger leur ordre',
            favAgentsPickerTitle: 'Choisir jusqu’à 6 agents préférés',
            favAgentsMaxToast: '6 agents préférés maximum',
            favAgentsSelected: 'sélectionnés',
            clearBtn: 'Vider',
            validateBtn: 'Valider',
            categoryLbl: 'Catégorie',
            tagLbl: 'Tag / Bio courte',
            tagPh: 'Ex : Main Miyabi • F2P',
            accentLbl: 'Couleur de licence',
            saveBtn: 'Enregistrer',
            savedToast: 'Profil enregistré et lien FAE mis à jour',
            resetBtn: 'Effacer',
            resetConfirm: 'Confirmer ?',
            resetToast: 'Profil réinitialisé',
            friendsSearchPh: 'Nom, UID, cercle, tag...',
            removeFavAria: 'Retirer',
            addFavAria: 'Ajouter un agent préféré',
            pinAria: 'Épingler',
            unpinAria: 'Retirer des épinglés',
            filterAll: 'Tous',
            filterPinned: 'Épinglés',
            addFriendBtn: 'Ajouter un ami',
            emptyFriendsTitle: 'Ton carnet d’amis est vide',
            emptyFriendsDesc: 'Ajoute l’UID de tes amis pour ouvrir leurs builds ZFAE en 1 clic, ou colle directement un lien de profil ProxyQG.',
            emptyFilterDesc: 'Aucun ami ne correspond à ta recherche.',
            resetFiltersBtn: 'Réinitialiser les filtres',
            friendFaeBtn: 'Builds FAE',
            copyShort: 'Copier',
            viewCards: 'Cartes',
            viewCompact: 'Compact',
            sortRecent: 'Récents',
            sortAlpha: 'A → Z',
            sortToggleTitle: 'Changer l’ordre de tri',
            editFriendTitle: 'Modifier cet ami',
            addFriendTitle: 'Ajouter un ami',
            pasteFriendPh: 'Coller un lien de profil ProxyQG pour pré-remplir',
            pasteApply: 'Importer',
            pasteOk: 'Profil ami pré-rempli !',
            pasteBad: 'Lien ou code ProxyQG invalide',
            friendSaved: 'Ami enregistré dans ton carnet',
            friendUpdated: 'Fiche ami mise à jour',
            friendDeleted: 'Ami retiré du carnet',
            friendDupUid: 'Un ami avec cet UID existe déjà',
            needPseudoUid: 'Renseigne au moins un pseudo et un UID valide',
            avatarPickerTitle: 'Choisir un avatar Agent',
            avatarSearchPh: 'Rechercher un agent...',
            inviteTitle: 'Signal Proxy reçu',
            inviteCatLbl: 'Classer dans ton carnet',
            inviteAdd: 'Ajouter à mes amis',
            inviteAddAnyway: 'Ajouter quand même',
            inviteUpdate: 'Mettre à jour sa fiche',
            inviteViewFae: 'Voir ses builds FAE',
            inviteIgnore: 'Annuler',
            inviteSelfMsg: 'Cet UID correspond déjà à ton propre profil. Tu peux quand même l’enregistrer dans ton carnet.',
            inviteExistsMsg: 'Cet UID est déjà dans ton carnet : clique ci-dessous pour actualiser son pseudo, avatar, cercle et ses agents préférés.',
            inviteNewMsg: 'Ajoute ce Proxy à ton carnet pour accéder à ses builds ZFAE en 1 clic.',
            inviteAddedToast: '{name} ajouté à tes amis !',
            inviteUpdatedToast: 'Fiche de {name} mise à jour !',
            shareCopiedToast: 'Lien d’ajout d’ami copié !',
            shareNeedUid: 'Enregistre d’abord ton pseudo et ton UID',
            backupTitle: 'Transfert PC ↔ Mobile',
            backupDesc: 'Exporte ton profil et ton carnet d’amis sous forme de code ou de fichier .json pour les retrouver sur un autre appareil.',
            backupCopy: 'Copier le code',
            backupDownload: 'Télécharger .json',
            backupImportLbl: 'Importer un code ou un fichier .json',
            backupImportPh: 'Colle ici ton code de sauvegarde ProxyQG...',
            backupMerge: 'Fusionner (recommandé)',
            backupReplace: 'Tout remplacer',
            backupFileBtn: 'Fichier .json',
            backupCopied: 'Code de transfert copié !',
            backupImported: 'Sauvegarde importée avec succès !',
            backupError: 'Code ou fichier de sauvegarde invalide',
            delConfirm: 'Suppr. ?',
            shareModalTitle: 'Partager cette licence',
            sharePreviewLbl: 'Aperçu du message Discord',
            shareDiscordBtn: 'Copier pour Discord',
            shareDiscordSub: 'Texte propre avec lien cliquable (masque le code brut)',
            shareLinkBtn: 'Lien direct',
            shareLinkSub: 'URL courte /p/ avec bannière Licence Proxy',
            sharePngBtn: 'Carte Collector PNG',
            sharePngSub: 'Image HD 1280px avec escouade Top 6',
            shareNativeBtn: 'Partager via…',
            shareNativeSub: 'Menu de partage natif (Discord, WhatsApp, SMS…)',
            shareDiscordCopied: 'Message Discord copié ! Colle-le dans un salon',
            shareDiscordLinkLbl: 'Ouvrir la Licence ProxyQG',
            shareDiscordFaeLbl: 'Builds ZFAE',
            quickDiscordCopy: 'Discord',
            quickLinkOnly: 'Lien',
            exportShareImg: 'Partager'
        },
        en: {
            back: 'Back to HQ',
            brandTitle: 'Proxy Profile',
            brandSub: 'INTER-KNOT • DIRECT FAE LINK',
            tabProfile: 'My Profile',
            tabFriends: 'Friends',
            syncBtn: 'Transfer',
            licenseKicker: 'PROXY LICENSE • NEW ERIDU',
            uidLabel: 'IN-GAME UID (ZFAE LINK)',
            uidEmpty: 'No UID linked yet',
            pseudoEmpty: 'Unnamed Proxy',
            tagEmpty: 'Add a tag or short bio...',
            circlePrefix: 'CIRCLE',
            copyUid: 'Copy UID',
            copyCircleTitle: 'Copy Circle ID',
            copied: 'Copied!',
            favAgentsShowcase: 'Favorite Agents',
            openFae: 'View my FAE builds',
            shareProfile: 'Share my profile',
            shareShort: 'Share',
            exportBtn: 'PNG',
            exportBtnMob: 'PNG Card',
            exportBtnTitle: 'Export Collector Card as PNG',
            exportModalTitle: 'HD Collector Card',
            exportLoading: 'Rendering HD card...',
            exportCopyImg: 'Copy Image',
            exportDownload: 'Download .png',
            exportImgCopied: 'Image copied! Paste directly into Discord',
            exportCopyFallback: 'Image copy unsupported — use Download .png',
            exportTaintedErr: 'PNG export requires the live website (HTTP/HTTPS)',
            exportGenErr: 'Failed to generate PNG card',
            localNote: '100% local storage on this device (no account required). Sync your profile and friends between PC and phone via Transfer.',
            editTitle: 'Configure my profile',
            editBtn: 'Edit',
            backToShowcase: 'Back to showcase',
            backToShowcaseShort: 'Showcase',
            secIdentity: 'Identity & Account',
            secAgents: 'Agents & Showcase',
            secStyle: 'License Accent',
            avatarFeaturedLbl: 'Featured Agent (Avatar & Splash)',
            avatarPickAction: 'Change',
            avatarClearAria: 'Remove avatar',
            customColorBtn: 'Custom',
            customColorOpen: 'Custom picker',
            colorHexLbl: 'HEX Code',
            eyedropperTitle: 'Eyedropper: pick a color from screen',
            colorDone: 'Done',
            cancelDraftBtn: 'Discard',
            onlinePrefix: 'ONLINE',
            quickCopyUid: 'Copy my UID',
            featuredAgentLbl: 'Featured Agent',
            squadTitle: 'Top 6 Squad',
            editSquadBtn: 'Edit Top 6',
            editSquadShort: 'Edit',
            squadEmptyTitle: 'Build your Top 6 Squad',
            squadEmptyDesc: 'Pick up to 6 favorite agents to display your full showcase and share it via your link or PNG card.',
            squadPickBtn: 'Pick my agents',
            importSiteFavs: 'Import ♥',
            importSiteFavsDone: 'Site favorites imported!',
            squadUpdatedToast: 'Top 6 squad updated',
            avatarUpdatedToast: 'Avatar updated',
            quickLinkLbl: 'Share my account',
            quickLinkCopy: 'Copy',
            quickLinkEmpty: 'Add your name and UID to generate your short link',
            localTitle: 'Local Storage',
            localSub: '100% on this device • No account',
            localShort: '100% local storage • No account',
            transferShort: 'Transfer',
            pseudoLbl: 'Proxy Name / Handle',
            pseudoPh: 'e.g. LilToxic',
            circleLbl: 'Circle ID',
            circleOpt: 'Optional',
            circlePh: 'e.g. 12345',
            uidFieldLbl: 'Zenless Zone Zero UID',
            uidPh: 'e.g. 1500123456 or ZFAE URL',
            uidHintEmpty: '10 digits',
            uidHintBad: '9–12 digits required',
            uidReady: 'FAE link ready',
            savedBtn: 'Saved',
            addFriendShort: 'Add',
            avatarLbl: 'Agent Avatar',
            chooseAvatar: 'Pick an agent',
            noAvatar: 'None (Proxy Icon)',
            favAgentsLbl: 'Favorite Agents',
            swapBtn: 'Order',
            swapDone: 'Done',
            swapHintToast: 'Tap 2 agents to swap their positions',
            favAgentsPickerTitle: 'Pick up to 6 favorite agents',
            favAgentsMaxToast: 'Maximum 6 favorite agents',
            favAgentsSelected: 'selected',
            clearBtn: 'Clear',
            validateBtn: 'Confirm',
            categoryLbl: 'Category',
            tagLbl: 'Tag / Short Bio',
            tagPh: 'e.g. Miyabi Main • F2P',
            accentLbl: 'License Accent',
            saveBtn: 'Save Profile',
            savedToast: 'Profile saved & FAE link updated',
            resetBtn: 'Reset',
            resetConfirm: 'Confirm?',
            resetToast: 'Profile cleared',
            friendsSearchPh: 'Name, UID, circle, tag...',
            removeFavAria: 'Remove',
            addFavAria: 'Add favorite agent',
            pinAria: 'Pin',
            unpinAria: 'Unpin',
            filterAll: 'All',
            filterPinned: 'Pinned',
            addFriendBtn: 'Add Friend',
            emptyFriendsTitle: 'Your friends roster is empty',
            emptyFriendsDesc: 'Add your friends’ UIDs to jump straight to their ZFAE builds in 1 click, or paste a shared ProxyQG profile link.',
            emptyFilterDesc: 'No friend matches your current filters.',
            resetFiltersBtn: 'Reset filters',
            friendFaeBtn: 'FAE Builds',
            copyShort: 'Copy',
            viewCards: 'Cards',
            viewCompact: 'Compact',
            sortRecent: 'Recent',
            sortAlpha: 'A → Z',
            sortToggleTitle: 'Toggle sort order',
            editFriendTitle: 'Edit Friend',
            addFriendTitle: 'Add Friend',
            pasteFriendPh: 'Paste a ProxyQG profile link to auto-fill all fields',
            pasteApply: 'Fill',
            pasteOk: 'Friend details imported!',
            pasteBad: 'Invalid ProxyQG profile link or code',
            friendSaved: 'Friend added to your roster',
            friendUpdated: 'Friend card updated',
            friendDeleted: 'Friend removed',
            friendDupUid: 'A friend with this UID already exists',
            needPseudoUid: 'Please enter a name and a valid UID',
            avatarPickerTitle: 'Pick an Agent Avatar',
            avatarSearchPh: 'Search an agent...',
            inviteTitle: 'Incoming Proxy Signal',
            inviteCatLbl: 'Category in your roster',
            inviteAdd: 'Add to my friends',
            inviteAddAnyway: 'Add anyway',
            inviteUpdate: 'Update friend card',
            inviteViewFae: 'View FAE builds',
            inviteIgnore: 'Cancel',
            inviteSelfMsg: 'This UID already matches your own profile. You can still save it to your roster.',
            inviteExistsMsg: 'This UID is already in your roster: click below to refresh their name, avatar, circle, and favorite agents.',
            inviteNewMsg: 'Add this Proxy to your roster for 1-click access to their ZFAE builds.',
            inviteAddedToast: '{name} added to your friends!',
            inviteUpdatedToast: '{name}’s card updated!',
            shareCopiedToast: 'Friend invite link copied!',
            shareNeedUid: 'Save your name and UID first',
            backupTitle: 'PC ↔ Mobile Transfer',
            backupDesc: 'Export your profile and friends list as a transfer code or .json file to restore them on another device.',
            backupCopy: 'Copy Code',
            backupDownload: 'Download .json',
            backupImportLbl: 'Import a transfer code or .json file',
            backupImportPh: 'Paste your ProxyQG backup code here...',
            backupMerge: 'Merge (recommended)',
            backupReplace: 'Replace all',
            backupFileBtn: '.json File',
            backupCopied: 'Transfer code copied!',
            backupImported: 'Backup imported successfully!',
            backupError: 'Invalid backup code or file',
            delConfirm: 'Delete?',
            shareModalTitle: 'Share this license',
            sharePreviewLbl: 'Discord message preview',
            shareDiscordBtn: 'Copy for Discord',
            shareDiscordSub: 'Clean Markdown link (hides raw encoded URL)',
            shareLinkBtn: 'Direct link',
            shareLinkSub: 'Short /p/ URL with Proxy License embed banner',
            sharePngBtn: 'Collector PNG Card',
            sharePngSub: '1280px HD card with Top 6 squad',
            shareNativeBtn: 'Share via…',
            shareNativeSub: 'System share sheet (Discord, WhatsApp, SMS…)',
            shareDiscordCopied: 'Discord invite copied! Ready to paste',
            shareDiscordLinkLbl: 'Open ProxyQG License',
            shareDiscordFaeLbl: 'ZFAE Builds',
            quickDiscordCopy: 'Discord',
            quickLinkOnly: 'Link',
            exportShareImg: 'Share'
        }
    };

    const ICONS = {
        back: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
        user: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
        users: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
        copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        share: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7a2.5 2.5 0 0 0 0-1.4l7.05-4.11A3 3 0 1 0 15 5a2.9 2.9 0 0 0 .09.7L8.04 9.81a3 3 0 1 0 0 4.38l7.12 4.16a2.9 2.9 0 0 0-.08.65 3 3 0 1 0 2.92-2.92z"/></svg>',
        edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
        trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
        star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        starFill: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>',
        close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
        closeSm: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
        search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
        sync: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
        shield: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        chevRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>',
        chevDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
        image: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
        swap: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4"/></svg>',
        download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
        tabProfile: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9.5" cy="11" r="2.2"/><path d="M6.5 16.5c.8-1.5 2-2.2 3-2.2s2.2.7 3 2.2M15 9.5h3M15 13h3"/></svg>',
        tabFriends: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16.5 3.2a3.5 3.5 0 0 1 0 6.8"/></svg>',
        heart: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
        link: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        grip: '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><circle cx="5" cy="4" r="1.3"/><circle cx="11" cy="4" r="1.3"/><circle cx="5" cy="8" r="1.3"/><circle cx="11" cy="8" r="1.3"/><circle cx="5" cy="12" r="1.3"/><circle cx="11" cy="12" r="1.3"/></svg>',
        copyXs: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        sliders: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.2" fill="#0d0f18"/><circle cx="15" cy="17" r="2.2" fill="#0d0f18"/></svg>',
        pipette: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>',
        viewCards: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
        viewCompact: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>',
        sort: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11M3 12h8M3 17h5M17 6v12m0 0-3-3m3 3 3-3"/></svg>',
        pqLogo: '<svg class="pxp-pq-svg" width="36" height="27" viewBox="0 0 81 60" fill="none" aria-hidden="true"><path fill="#ffffff" d="M7 0H48L55 9L51 25L41 33H16L10 55H0L12 13H22L17 29L24 25H38L43 21L45 14L42 9H13Z"/><path fill="var(--pxp-accent)" d="M54 0H73L80 9L71 43L64 37L70 13L67 9H60Z"/><path fill="var(--pxp-accent)" d="M28 38H37L36 43L39 46H51L59 51L60 50L48 38H60L80 59H69L63 53L60 55H33L26 46Z"/></svg>'
    };

    // État du module
    let modalEl = null;
    let subEl = null;
    let toastEl = null;
    let toastTimer = null;

    let agentsRaw = [];
    let agentIdxByName = new Map();
    let agentsList = [];
    let agentsMap = new Map();
    let factionsMap = new Map();
    let agentsLoaded = false;

    let activeTab = 'profile'; // 'profile' | 'friends'
    let friendSearch = '';
    let friendCatFilter = 'all'; // 'all' | 'pinned' | category id
    let friendRegionFilter = 'all'; // 'all' | 'EU' | 'NA' | 'ASIA' | 'TW/HK'
    let friendViewMode = (() => {
        try { return localStorage.getItem(FRIENDS_VIEW_KEY) === 'compact' ? 'compact' : 'cards'; } catch (e) { return 'cards'; }
    })();
    let friendSort = (() => {
        try { return localStorage.getItem(FRIENDS_SORT_KEY) === 'alpha' ? 'alpha' : 'recent'; } catch (e) { return 'recent'; }
    })();
    let draftMe = null;

    let openSubType = null; // null | 'avatar' | 'favAgents' | 'friend' | 'invite' | 'backup'
    let avatarTargetCallback = null;
    let favPickerSelection = [];
    let favPickerCallback = null;
    let friendFormState = null;
    let friendFormIsEdit = false;
    let pendingFriendReturn = null;
    let pickerSearchTimer = null;
    let friendSearchTimer = null;

    let swapState = { me: null, friend: null, vitrine: null };
    let dragState = null;
    let profileEditMode = false;
    let colorStudioOpen = false;
    let colorHsv = { h: 334, s: 0.75, v: 0.95 };
    let exportScriptPromise = null;
    let activeExportUrl = null;

    let openedAt = 0;
    let ignoreNextPop = false;

    // --- UTILITAIRES ---
    function getLang() {
        const sw = document.getElementById('langSwitcher');
        const attr = sw && sw.getAttribute('data-active');
        if (attr) return attr;
        try { return localStorage.getItem('zzz_lang') || 'fr'; } catch (e) { return 'fr'; }
    }

    function T() {
        return I18N[getLang()] || I18N.fr;
    }

    function escapeHTML(str) {
        return String(str ?? '').replace(/[&<>'"]/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[c]));
    }

    function normStr(s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function sanitizeUid(raw) {
        return String(raw || '').replace(/\D/g, '').slice(0, 12);
    }

    function extractUidFromInput(raw) {
        const str = String(raw || '').trim();
        const urlMatch = str.match(/\/uid\/(\d{9,12})/i);
        if (urlMatch && urlMatch[1]) return urlMatch[1];
        return sanitizeUid(str);
    }

    function isValidUid(uid) {
        return /^\d{9,12}$/.test(sanitizeUid(uid));
    }

    function formatUid(uid) {
        const clean = sanitizeUid(uid);
        if (clean.length === 10) return `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7)}`;
        if (clean.length >= 9) return clean.replace(/(\d{3})(?=\d)/g, '$1 ');
        return clean;
    }

    function zfaeUrl(uid) {
        const clean = sanitizeUid(uid);
        return isValidUid(clean) ? `https://zfae.net/uid/${clean}/agents` : 'https://zfae.net/';
    }

    function detectServer(uid) {
        const clean = sanitizeUid(uid);
        if (clean.length < 2) return null;
        const p = clean.slice(0, 2);
        if (p === '10') return { code: 'NA', fr: 'Amérique', en: 'America', color: '#38bdf8' };
        if (p === '13') return { code: 'ASIA', fr: 'Asie', en: 'Asia', color: '#f59e0b' };
        if (p === '15') return { code: 'EU', fr: 'Europe', en: 'Europe', color: '#d7f70c' };
        if (p === '17') return { code: 'TW/HK', fr: 'TW / HK', en: 'TW / HK', color: '#f23c8a' };
        return { code: 'ZZZ', fr: 'New Eridu', en: 'New Eridu', color: '#a1a1aa' };
    }

    function sanitizeAvatar(raw) {
        const clean = String(raw || '').trim();
        if (!clean || clean.length > 48 || !/^[a-zA-Z0-9 _.'-]+$/.test(clean)) return '';
        if (agentsLoaded && agentsMap.size > 0) {
            return agentsMap.get(clean.toLowerCase())?.name || '';
        }
        return clean;
    }

    function sanitizeFavAgents(raw) {
        if (!Array.isArray(raw)) return [];
        const out = [];
        const seen = new Set();
        for (let i = 0; i < raw.length && out.length < MAX_FAV_AGENTS; i++) {
            const clean = sanitizeAvatar(raw[i]);
            if (clean && !seen.has(clean.toLowerCase())) {
                seen.add(clean.toLowerCase());
                out.push(clean);
            }
        }
        return out;
    }

    function sanitizeCategory(raw) {
        return FRIEND_CATEGORIES.some(c => c.id === raw) ? raw : 'friend';
    }

    function normalizeHexColor(raw) {
        const s = String(raw || '').trim();
        const m6 = s.match(/^#?([0-9a-f]{6})$/i);
        if (m6) return '#' + m6[1].toLowerCase();
        const m3 = s.match(/^#?([0-9a-f]{3})$/i);
        if (m3) return '#' + m3[1].split('').map(c => c + c).join('').toLowerCase();
        return '';
    }

    function isCustomHexAccent(acc) {
        return /^#[0-9a-f]{6}$/i.test(String(acc || ''));
    }

    function sanitizeAccent(raw) {
        if (Object.prototype.hasOwnProperty.call(ACCENT_THEMES, raw)) return raw;
        const hex = normalizeHexColor(raw);
        return hex || 'auto';
    }

    function hexToRgb(hex) {
        const c = normalizeHexColor(hex) || '#d7f70c';
        const n = parseInt(c.slice(1), 16);
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }

    function getContrastInk(hex) {
        const { r, g, b } = hexToRgb(hex);
        const lin = [r, g, b].map(v => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
        });
        const lum = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
        return lum > 0.34 ? '#050507' : '#ffffff';
    }

    function hexToHsv(hex) {
        const { r, g, b } = hexToRgb(hex);
        const rn = r / 255, gn = g / 255, bn = b / 255;
        const max = Math.max(rn, gn, bn);
        const min = Math.min(rn, gn, bn);
        const d = max - min;
        let h = 0;
        if (d !== 0) {
            if (max === rn) h = ((gn - bn) / d) % 6;
            else if (max === gn) h = (bn - rn) / d + 2;
            else h = (rn - gn) / d + 4;
            h = Math.round(h * 60);
            if (h < 0) h += 360;
        }
        const s = max === 0 ? 0 : d / max;
        return { h, s, v: max };
    }

    function hsvToHex(h, s, v) {
        const hh = ((Number(h) % 360) + 360) % 360;
        const ss = Math.max(0, Math.min(1, Number(s)));
        const vv = Math.max(0, Math.min(1, Number(v)));
        const c = vv * ss;
        const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
        const m = vv - c;
        let r = 0, g = 0, b = 0;
        if (hh < 60) { r = c; g = x; }
        else if (hh < 120) { r = x; g = c; }
        else if (hh < 180) { g = c; b = x; }
        else if (hh < 240) { g = x; b = c; }
        else if (hh < 300) { r = x; b = c; }
        else { r = c; b = x; }
        const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function sanitizeCircleId(raw) {
        return String(raw || '').replace(/\D/g, '').slice(0, 10);
    }

    function sanitizeProfileEntry(raw, isFriend = false) {
        const src = (raw && typeof raw === 'object') ? raw : {};
        const entry = {
            pseudo: String(src.pseudo || '').trim().slice(0, 24),
            uid: sanitizeUid(src.uid),
            avatar: sanitizeAvatar(src.avatar),
            tag: String(src.tag || '').trim().slice(0, 64),
            circleId: sanitizeCircleId(src.circleId),
            favAgents: sanitizeFavAgents(src.favAgents),
            accent: sanitizeAccent(src.accent)
        };
        if (isFriend) {
            entry.id = (typeof src.id === 'string' && src.id.length <= 40) ? src.id : `f_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
            entry.category = sanitizeCategory(src.category);
            entry.pinned = Boolean(src.pinned);
            entry.addedAt = Number.isFinite(Number(src.addedAt)) ? Number(src.addedAt) : Date.now();
        }
        return entry;
    }

    function getAgentObj(agentName) {
        if (!agentName) return null;
        return agentsMap.get(String(agentName).toLowerCase()) || null;
    }

    function getAgentColor(agentName) {
        if (!agentName) return '#3a3e57';
        const ag = getAgentObj(agentName);
        return (ag && ELEM_COLORS[ag.element]) || '#d7f70c';
    }

    function getElementLabel(elem) {
        if (!elem) return '';
        const cfg = ELEM_LABELS[elem];
        if (!cfg) return String(elem);
        return getLang() === 'en' ? cfg.en : cfg.fr;
    }

    function getAgentRole(agentName) {
        const ag = getAgentObj(agentName);
        if (!ag) return '';
        const raw = ag.role || ag.specialty || ag.class || ag.type || '';
        if (!raw) return '';
        const key = String(raw).trim().toLowerCase();
        const cfg = ROLE_LABELS[key];
        return cfg ? (getLang() === 'en' ? cfg.en : cfg.fr) : String(raw).trim();
    }

    function getAgentRoleIconSrc(agentName) {
        const ag = getAgentObj(agentName);
        if (!ag) return '';
        const raw = ag.role || ag.specialty || ag.class || ag.type || '';
        if (!raw) return '';
        const file = ROLE_ICONS[String(raw).trim().toLowerCase()];
        return file ? `assets/${encodeURIComponent('Rôles')}/${file}` : '';
    }

    function getElementIconSrc(elem) {
        if (!elem) return '';
        const file = ELEM_ICONS[String(elem).trim().toLowerCase()];
        return file ? `assets/Icone/${file}` : '';
    }

    function getAgentFaction(agentName) {
        const ag = getAgentObj(agentName);
        if (!ag) return '';
        const raw = ag.faction || ag.factionId || ag.camp || '';
        if (!raw) return '';
        const found = factionsMap.get(String(raw).trim().toLowerCase());
        if (found) {
            return (getLang() === 'en' ? (found.en || found.fr) : (found.fr || found.en)) || String(raw).trim();
        }
        return String(raw).trim();
    }

    function getAgentFactionIconSrc(agentName) {
        const ag = getAgentObj(agentName);
        if (!ag) return 'assets/Faction/unknown.webp';
        const raw = String(ag.faction || ag.factionId || ag.camp || '').trim();
        if (!raw) return 'assets/Faction/unknown.webp';
        const found = factionsMap.get(raw.toLowerCase());
        if (found && found.icon) {
            return found.icon.includes('/') ? found.icon : `assets/Faction/${encodeURIComponent(found.icon)}`;
        }
        const fileName = (found && found.fr) ? found.fr : raw;
        return `assets/Faction/${encodeURIComponent(fileName)}.webp`;
    }

    function hasConfiguredProfile(entry) {
        if (!entry) return false;
        return Boolean(entry.pseudo || isValidUid(entry.uid) || entry.avatar || entry.tag || entry.circleId || (Array.isArray(entry.favAgents) && entry.favAgents.length > 0));
    }

    function getSiteFavorites() {
        const candidateKeys = ['zzz_favorites', 'zzz_fav_agents', 'zzz_favs', 'favorites', 'proxyqg_favorites'];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k !== STORAGE_KEY && /fav/i.test(k) && !candidateKeys.includes(k)) {
                    candidateKeys.push(k);
                }
            }
            for (const key of candidateKeys) {
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                const parsed = JSON.parse(raw);
                if (!Array.isArray(parsed) || parsed.length === 0) continue;
                const names = parsed.map(x => (typeof x === 'string' ? x : (x && x.name) || '')).filter(Boolean);
                const valid = sanitizeFavAgents(names);
                if (valid.length > 0) return valid;
            }
        } catch (e) {}
        return [];
    }

    function resolveAccentColor(entry) {
        const acc = sanitizeAccent(entry?.accent);
        if (isCustomHexAccent(acc)) return acc;
        if (acc !== 'auto' && ACCENT_THEMES[acc]?.color) return ACCENT_THEMES[acc].color;
        if (entry?.avatar && agentsMap.has(entry.avatar.toLowerCase())) {
            return getAgentColor(entry.avatar);
        }
        return '#d7f70c';
    }

    function displayAgentName(raw) {
        if (!raw) return '';
        if (raw === 'Jane') return 'Jane Doe';
        if (raw === 'Sunbringer') return getLang() === 'en' ? 'Sunbringer' : "Dame de l'Aurore";
        return raw;
    }

    function getCategoryInfo(catId) {
        return FRIEND_CATEGORIES.find(c => c.id === catId) || FRIEND_CATEGORIES[0];
    }

    // --- STOCKAGE LOCAL ---
    function loadStore() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    return {
                        version: 2,
                        updatedAt: Number(parsed.updatedAt) || Date.now(),
                        me: sanitizeProfileEntry(parsed.me, false),
                        friends: Array.isArray(parsed.friends)
                            ? parsed.friends
                                .map(f => sanitizeProfileEntry(f, true))
                                .filter(f => f.pseudo && isValidUid(f.uid))
                            : []
                    };
                }
            }
        } catch (e) {}
        return {
            version: 2,
            updatedAt: Date.now(),
            me: sanitizeProfileEntry({}, false),
            friends: []
        };
    }

    function isProfileDirty() {
        if (!draftMe) return false;
        const a = sanitizeProfileEntry(draftMe, false);
        const b = Store.me;
        return a.pseudo !== b.pseudo
            || a.uid !== b.uid
            || a.avatar !== b.avatar
            || a.tag !== b.tag
            || a.circleId !== b.circleId
            || a.accent !== b.accent
            || JSON.stringify(a.favAgents) !== JSON.stringify(b.favAgents);
    }

    function syncProfileSaveBtn() {
        const btn = document.getElementById('pxp-me-save-btn');
        const t = T();
        const hasAny = hasConfiguredProfile(Store.me);
        const dirty = isProfileDirty();
        const showSaved = hasAny && !dirty;
        if (btn) {
            btn.classList.toggle('is-saved', showSaved);
            const span = btn.querySelector('.pxp-save-lbl');
            if (span) span.textContent = showSaved ? t.savedBtn : t.saveBtn;
        }
        const cancelBtn = document.getElementById('pxp-me-cancel-btn');
        if (cancelBtn) {
            cancelBtn.classList.toggle('is-hidden', !(hasAny && dirty));
        }
        const footer = document.getElementById('pxp-me-footer');
        if (footer) {
            footer.classList.toggle('is-dirty', dirty);
        }
    }

    function saveStore(store) {
        store.updatedAt = Date.now();
        if (store.me) {
            store.me.resolvedAccent = resolveAccentColor(store.me);
        }
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        } catch (e) {}
        if (typeof window.__syncProxyProfileUI === 'function') {
            window.__syncProxyProfileUI();
        }
        syncModalTheme();
        syncTopbarLabels();
    }

    let Store = loadStore();

    // --- ENCODAGE / DÉCODAGE BASE64URL UTF-8 ---
    function encodePayload(obj) {
        try {
            const bytes = new TextEncoder().encode(JSON.stringify(obj));
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        } catch (e) {
            return '';
        }
    }

    function encodeAgentRef(name) {
        if (!name) return '';
        const idx = agentIdxByName.get(String(name).toLowerCase());
        if (idx === undefined || idx < 0 || idx >= 1296) return '';
        return idx.toString(36).padStart(2, '0');
    }

    function decodeAgentRef(code) {
        if (!/^[0-9a-z]{2}$/i.test(code)) return '';
        const idx = parseInt(code, 36);
        return (idx >= 0 && idx < agentsRaw.length) ? agentsRaw[idx].name : '';
    }

    function decodePayload(str) {
        try {
            let clean = String(str || '').trim();
            if (!clean) return null;
            const m = clean.match(/(?:[?&](?:p|proxy)=|\/p\/\?(?:(?:p|proxy)=)?)([^&#\s]+)/i);
            if (m && m[1]) clean = m[1].replace(/[.,;>\x29\x5d"']+$/, '');
            if (clean.includes('%')) {
                try { clean = decodeURIComponent(clean); } catch (_) {}
            }

            // Format v2 (rétrocompatibilité ?proxy=pseudo~uid~...)
            if (/^[\w!-]+~\d{9,12}(~[\w!.~-]*)?$/.test(clean)) {
                const [n, u, a, f, c, g, t] = clean.split('~');
                return {
                    n: unpackText(n),
                    u,
                    a: unpackText(a),
                    f: f ? f.split('.').map(unpackText) : [],
                    c: c || 'auto',
                    g: g || '',
                    t: unpackText(t)
                };
            }

            // Format v3 compact (?p=pseudo.uid36.aXX.fXXXX.cX.g123.tTag)
            if (clean.includes('.') && !clean.includes('~') && /^[\w!-]+\.[0-9a-z]{5,9}(\.[\w!-]+)*$/i.test(clean)) {
                const parts = clean.split('.');
                const uid = String(parseInt(parts[1], 36));
                if (!isValidUid(uid)) return null;
                let a = '', c = 'auto', g = '', t = '';
                const f = [];
                for (let i = 2; i < parts.length; i++) {
                    const seg = parts[i];
                    const key = seg[0];
                    const val = seg.slice(1);
                    if (key === 'a') a = decodeAgentRef(val);
                    else if (key === 'f') {
                        for (let j = 0; j + 1 < val.length && f.length < MAX_FAV_AGENTS; j += 2) {
                            const ag = decodeAgentRef(val.slice(j, j + 2));
                            if (ag) f.push(ag);
                        }
                    } else if (key === 'c') c = ACCENT_FROM_CODE[val] || (/^[0-9a-f]{6}$/i.test(val) ? '#' + val.toLowerCase() : 'auto');
                    else if (key === 'g') g = sanitizeCircleId(val);
                    else if (key === 't') t = unpackText(val);
                }
                return { n: unpackText(parts[0]), u: uid, a, f, c, g, t };
            }

            // Format v1 / Sauvegarde Transfert (Base64URL JSON)
            clean = clean.replace(/-/g, '+').replace(/_/g, '/');
            while (clean.length % 4) clean += '=';
            const bin = atob(clean);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return JSON.parse(new TextDecoder().decode(bytes));
        } catch (e) {
            return null;
        }
    }

    // Format v3 : ?p=pseudo.uid36[.aXX][.fXXXX][.cX][.g123][.tTag]
    function packText(s) {
        return encodeURIComponent(s || '')
            .replace(/[!'()*~._]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())
            .replace(/%20/g, '_')
            .replace(/%/g, '!');
    }

    function unpackText(s) {
        return decodeURIComponent((s || '').replace(/_/g, '%20').replace(/!/g, '%'));
    }

    function buildShareUrl(entry) {
        const uidNum = parseInt(sanitizeUid(entry.uid), 10);
        const parts = [
            packText(entry.pseudo),
            Number.isFinite(uidNum) ? uidNum.toString(36) : sanitizeUid(entry.uid)
        ];
        const avaCode = encodeAgentRef(entry.avatar);
        if (avaCode) parts.push('a' + avaCode);
        const favCodes = (entry.favAgents || []).slice(0, MAX_FAV_AGENTS).map(encodeAgentRef).filter(Boolean).join('');
        if (favCodes) parts.push('f' + favCodes);
        const accCode = ACCENT_CODES[entry.accent];
        if (accCode) parts.push('c' + accCode);
        else if (isCustomHexAccent(entry.accent)) parts.push('c' + entry.accent.slice(1).toLowerCase());
        if (entry.circleId) parts.push('g' + entry.circleId);
        if (entry.tag) parts.push('t' + packText(entry.tag));
        return `${window.location.origin}/p/?${parts.join('.')}`;
    }

    function buildDiscordMessage(entry) {
        const t = T();
        const srv = detectServer(entry.uid);
        const url = buildShareUrl(entry);
        const safePseudo = String(entry.pseudo || '').replace(/([\\*_`~|])/g, '\\$1');
        const head = [
            `**${safePseudo}**`,
            srv ? `\`${srv.code}\`` : '',
            `UID \`${formatUid(entry.uid)}\``,
            entry.circleId ? `${t.circlePrefix} \`#${entry.circleId}\`` : ''
        ].filter(Boolean).join(' • ');
        const links = `[${t.shareDiscordLinkLbl}](${url}) • [${t.shareDiscordFaeLbl}](<${zfaeUrl(entry.uid)}>)`;
        return `${head}\n${links}`;
    }

    function parseSharedFriendCode(raw) {
        const obj = decodePayload(raw);
        if (!obj || typeof obj !== 'object') return null;
        const candidate = sanitizeProfileEntry({
            pseudo: obj.n ?? obj.pseudo,
            uid: obj.u ?? obj.uid,
            avatar: obj.a ?? obj.avatar,
            tag: obj.t ?? obj.tag,
            circleId: obj.g ?? obj.circleId,
            favAgents: obj.f ?? obj.favAgents,
            accent: obj.c ?? obj.accent ?? 'auto',
            category: 'friend'
        }, true);
        if (!candidate.pseudo || !isValidUid(candidate.uid)) return null;
        return candidate;
    }

    // --- CHARGEMENT AGENTS & FACTIONS (ZÉRO REQUÊTE EXTRA VIA window.__initialData) ---
    function indexFactions(rawFac) {
        if (!rawFac) return;
        const addEntry = (key, fr, en, icon = '') => {
            if (!key) return;
            factionsMap.set(String(key).trim().toLowerCase(), {
                fr: fr || en || String(key),
                en: en || fr || String(key),
                icon: String(icon || '').trim()
            });
        };
        if (Array.isArray(rawFac)) {
            rawFac.forEach(f => {
                if (!f || typeof f !== 'object') return;
                const fr = f.name_fr || f.fr || f.name || f.title_fr || f.title || f.id || '';
                const en = f.name_en || f.en || f.name || f.title_en || f.title || f.id || '';
                const ico = f.icon || f.logo || f.image || '';
                [f.id, f.key, f.name, f.name_fr, f.name_en, f.fr, f.en].forEach(k => {
                    if (k) addEntry(k, fr, en, ico);
                });
            });
        } else if (typeof rawFac === 'object') {
            Object.entries(rawFac).forEach(([k, v]) => {
                if (typeof v === 'string') {
                    addEntry(k, v, k);
                } else if (v && typeof v === 'object') {
                    const fr = v.name_fr || v.fr || v.name || k;
                    const en = v.name_en || v.en || v.name || k;
                    const ico = v.icon || v.logo || v.image || '';
                    addEntry(k, fr, en, ico);
                    if (v.id) addEntry(v.id, fr, en, ico);
                    if (v.name) addEntry(v.name, fr, en, ico);
                }
            });
        }
    }

    async function ensureAgents() {
        if (agentsLoaded) return;
        try {
            let raw = null;
            let rawFac = null;
            if (window.__initialData && typeof window.__initialData.then === 'function') {
                const res = await window.__initialData;
                if (Array.isArray(res?.[0])) raw = res[0];
                if (res?.[1] && typeof res[1] === 'object') rawFac = res[1];
            }
            if (!raw) {
                raw = await fetch('./js/data/agents.json').then(r => (r.ok ? r.json() : []));
            }
            if (rawFac) indexFactions(rawFac);
            if (Array.isArray(raw) && raw.length > 0) {
                agentsRaw = raw;
                agentIdxByName = new Map(raw.map((a, i) => [a.name.toLowerCase(), i]));
                agentsList = [...raw].reverse();
                agentsMap = new Map(agentsList.map(a => [a.name.toLowerCase(), a]));
                agentsLoaded = true;
            }
        } catch (e) {}
    }

    // --- COPIE & TOAST ---
    function copyText(text, onOk) {
        const fallback = () => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); onOk?.(); } catch (e) {}
            document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => onOk?.()).catch(fallback);
        } else {
            fallback();
        }
    }

    function showToast(msg, isErr = false) {
        if (!toastEl || !msg) return;
        toastEl.textContent = msg;
        toastEl.classList.toggle('is-err', Boolean(isErr));
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2500);
    }

    // --- CRÉATION DU DOM PRINCIPAL ---
    function createDOM() {
        if (modalEl) return;

        modalEl = document.createElement('div');
        modalEl.id = 'zzz-proxy-profile-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.inert = true;
        modalEl.innerHTML = `
            <div class="pxp-bg-grid" aria-hidden="true"></div>
            <header class="pxp-topbar" id="pxp-topbar">
                <div class="pxp-topbar-inner">
                    <div class="pxp-top-left">
                        <button type="button" class="pxp-back-btn" id="pxp-close-btn">
                            ${ICONS.back}
                            <span class="pxp-back-lbl" id="pxp-lbl-back"></span>
                            <kbd class="pxp-kbd" aria-hidden="true">ESC</kbd>
                        </button>
                        <span class="pxp-top-sep" aria-hidden="true"></span>
                        <div class="pxp-brand">
                            <span class="pxp-brand-logo" aria-hidden="true">${ICONS.pqLogo}</span>
                            <div class="pxp-brand-copy">
                                <span class="pxp-brand-title" id="pxp-lbl-title"></span>
                                <span class="pxp-brand-sub" id="pxp-brand-sub-wrap">
                                    <i class="pxp-live-dot" aria-hidden="true"></i>
                                    <span id="pxp-lbl-sub"></span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="pxp-tabs" id="pxp-tabs" data-tab="profile" role="tablist">
                        <span class="pxp-tab-slider" aria-hidden="true"></span>
                        <button type="button" role="tab" class="pxp-tab-btn is-active" data-pxp-tab="profile" aria-selected="true">
                            <span class="pxp-tab-ico" aria-hidden="true">${ICONS.tabProfile}</span>
                            <span id="pxp-tab-lbl-profile"></span>
                        </button>
                        <button type="button" role="tab" class="pxp-tab-btn" data-pxp-tab="friends" aria-selected="false">
                            <span class="pxp-tab-ico" aria-hidden="true">${ICONS.tabFriends}</span>
                            <span id="pxp-tab-lbl-friends"></span>
                            <span class="pxp-tab-count" id="pxp-friends-count">0</span>
                        </button>
                    </div>

                    <div class="pxp-top-right">
                        <span class="pxp-top-rail is-hidden" id="pxp-top-rail" aria-hidden="true"><i></i></span>
                        <a href="https://zfae.net/" target="_blank" rel="noopener noreferrer" class="pxp-top-fae-btn is-hidden" id="pxp-top-fae-btn">
                            <img src="assets/Icone/LogoZfae.webp" alt="" width="20" height="18" decoding="async">
                            <span>ZFAE</span>
                            ${ICONS.ext}
                        </a>
                        <button type="button" class="pxp-top-me-pill is-hidden" id="pxp-top-me-pill" data-pxp-copy-uid="">
                            <span class="pxp-top-me-ava" id="pxp-top-me-ava" aria-hidden="true">${ICONS.user}</span>
                            <span class="pxp-top-me-meta">
                                <span class="pxp-top-me-name" id="pxp-top-me-name"></span>
                                <span class="pxp-top-me-uid" id="pxp-top-me-uid"></span>
                            </span>
                            <span class="pxp-top-me-copy" aria-hidden="true">${ICONS.copyXs}</span>
                        </button>
                    </div>
                </div>
            </header>

            <div class="pxp-scroll custom-scrollbar" id="pxp-scroll">
                <div class="pxp-container" id="pxp-stage"></div>
            </div>

            <div class="pxp-sub-backdrop" id="pxp-sub-backdrop" aria-hidden="true" inert></div>
            <div class="pxp-toast" id="pxp-toast" role="status" aria-live="polite"></div>
        `;
        document.body.appendChild(modalEl);

        subEl = modalEl.querySelector('#pxp-sub-backdrop');
        toastEl = modalEl.querySelector('#pxp-toast');

        const scrollEl = modalEl.querySelector('#pxp-scroll');
        const topbarEl = modalEl.querySelector('#pxp-topbar');
        let lastScrolled = false;
        scrollEl?.addEventListener('scroll', () => {
            const isScr = scrollEl.scrollTop > 8;
            if (isScr !== lastScrolled) {
                lastScrolled = isScr;
                topbarEl?.classList.toggle('is-scrolled', isScr);
            }
        }, { passive: true });

        bindGlobalEvents();
    }

    function syncModalTheme() {
        if (!modalEl) return;
        const accent = resolveAccentColor(draftMe || Store.me);
        modalEl.style.setProperty('--pxp-accent', accent);
        modalEl.style.setProperty('--pxp-on-accent', getContrastInk(accent));
    }

    function syncTopbarLabels() {
        if (!modalEl) return;
        const t = T();
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        const me = Store.me || {};
        const hasUid = isValidUid(me.uid);
        const srv = hasUid ? detectServer(me.uid) : null;

        set('pxp-lbl-back', t.back);
        set('pxp-lbl-title', t.brandTitle);
        set('pxp-lbl-sub', hasUid ? `${t.onlinePrefix}${srv ? ' • ' + srv.code : ''} • FAE LINK` : t.brandSub);
        document.getElementById('pxp-brand-sub-wrap')?.classList.toggle('is-online', hasUid);
        set('pxp-tab-lbl-profile', t.tabProfile);
        set('pxp-tab-lbl-friends', t.tabFriends);
        set('pxp-friends-count', String(Store.friends.length));

        const showPill = hasUid && Boolean(me.pseudo);
        const topRail = document.getElementById('pxp-top-rail');
        if (topRail) topRail.classList.toggle('is-hidden', !showPill);

        const topFae = document.getElementById('pxp-top-fae-btn');
        if (topFae) {
            topFae.classList.toggle('is-hidden', !showPill);
            if (showPill) {
                topFae.href = zfaeUrl(me.uid);
                topFae.setAttribute('title', t.openFae);
                topFae.setAttribute('aria-label', t.openFae);
            }
        }

        const mePill = document.getElementById('pxp-top-me-pill');
        if (mePill) {
            mePill.classList.toggle('is-hidden', !showPill);
            if (showPill) {
                mePill.setAttribute('data-pxp-copy-uid', me.uid);
                mePill.setAttribute('title', `${t.quickCopyUid} (${me.uid})`);
                mePill.setAttribute('aria-label', `${t.quickCopyUid} ${me.uid}`);
                set('pxp-top-me-name', me.pseudo);
                set('pxp-top-me-uid', `${srv ? srv.code + ' • ' : ''}${formatUid(me.uid)}`);
                const avaBox = document.getElementById('pxp-top-me-ava');
                if (avaBox) {
                    if (me.avatar) {
                        const expected = `assets/Agents/${encodeURIComponent(me.avatar)}.webp`;
                        const img = avaBox.querySelector('img');
                        if (!img || img.getAttribute('src') !== expected) {
                            avaBox.innerHTML = `<img src="${expected}" alt="" width="26" height="26" decoding="async">`;
                        }
                    } else if (!avaBox.querySelector('svg')) {
                        avaBox.innerHTML = ICONS.user;
                    }
                }
            }
        }

        const tabs = document.getElementById('pxp-tabs');
        if (tabs) tabs.setAttribute('data-tab', activeTab);
        modalEl.querySelectorAll('[data-pxp-tab]').forEach(btn => {
            const isAct = btn.getAttribute('data-pxp-tab') === activeTab;
            btn.classList.toggle('is-active', isAct);
            btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
    }

    // --- HELPERS VISUELS & TECHNIQUES (BADGES, SPLASH PC, SCAN, EXPORT LAZY) ---

    function buildRegionBadgeHTML(srv) {
        if (!srv || !srv.code) return '';
        return `<span class="pxp-region-pill" style="--srv-col:${srv.color};"><span>${escapeHTML(srv.code)}</span></span>`;
    }

    function buildCircleBadgeHTML(circleId, accent, compact = false) {
        if (!circleId) return '';
        const t = T();
        const styleAttr = accent ? ` style="--card-accent:${accent};--card-on-accent:${getContrastInk(accent)};"` : '';
        const keyTxt = compact ? '#' : escapeHTML(t.circlePrefix);
        const valTxt = compact ? escapeHTML(circleId) : `#${escapeHTML(circleId)}`;
        const copyHint = compact ? '' : `<i class="pxp-cp-ico" aria-hidden="true">${ICONS.copyXs}</i>`;
        return `<button type="button" class="pxp-circle-pill${compact ? ' is-compact' : ''}"${styleAttr} data-pxp-copy-circle="${escapeHTML(circleId)}" title="${escapeHTML(t.copyCircleTitle)}"><span class="pxp-cp-key"><span>${keyTxt}</span></span><span class="pxp-cp-val"><span>${valTxt}${copyHint}</span></span></button>`;
    }

    function shouldLoadSplash() {
        if (window.innerWidth < 768) return false;
        if (navigator.connection && navigator.connection.saveData) return false;
        return true;
    }

    function hydrateLicenseSplash(container) {
        const imgs = container?.querySelectorAll('.pxp-license-splash img, .pxp-hero-splash-img');
        if (!imgs || !imgs.length) return;
        imgs.forEach(img => {
            const markLoaded = () => img.classList.add('is-loaded');
            const onFail = () => {
                const wrap = img.closest('.pxp-license-splash');
                if (wrap) wrap.remove();
                else img.remove();
            };
            if (img.complete) {
                if (img.naturalWidth > 0) markLoaded();
                else onFail();
            } else {
                img.addEventListener('load', markLoaded, { once: true });
                img.addEventListener('error', onFail, { once: true });
            }
        });
    }

    function triggerLicenseScan() {
        const card = document.getElementById('pxp-live-license');
        if (!card) return;
        card.classList.remove('is-scanning');
        void card.offsetWidth;
        card.classList.add('is-scanning');
        setTimeout(() => card.classList.remove('is-scanning'), 680);
    }

    function ensureExportModule() {
        if (typeof window.__renderProxyLicensePNG === 'function') return Promise.resolve();
        if (!exportScriptPromise) {
            exportScriptPromise = new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = 'profile/profile-export.js?v=3';
                s.onload = resolve;
                s.onerror = (err) => { s.remove(); exportScriptPromise = null; reject(err); };
                document.body.appendChild(s);
            });
        }
        return exportScriptPromise;
    }

    // --- COMPOSANT RÉUTILISABLE : ÉDITEUR 6 AGENTS PRÉFÉRÉS (DRAG & DROP + ÉCHANGE ⇄) ---
    function buildFavEditorGridHTML(favs, mode) {
        const t = T();
        const list = Array.isArray(favs) ? favs.slice(0, MAX_FAV_AGENTS) : [];
        const swapSrc = swapState[mode];
        let html = '';
        for (let i = 0; i < MAX_FAV_AGENTS; i++) {
            const ag = list[i];
            if (ag) {
                const col = getAgentColor(ag);
                const disp = displayAgentName(ag);
                const isSrc = swapSrc === i;
                html += `
                <div class="pxp-fav-slot is-filled${isSrc ? ' is-swap-src' : ''}" draggable="true" data-pxp-drag-mode="${mode}" data-pxp-drag-idx="${i}" style="--el-col:${col};" title="${escapeHTML(disp)}">
                    <button type="button" class="pxp-fav-slot-hit" data-pxp-open-fav-picker="${mode}" data-pxp-swap-idx="${i}" aria-label="${escapeHTML(disp)}" aria-pressed="${isSrc ? 'true' : 'false'}">
                        <img src="assets/Agents/${encodeURIComponent(ag)}.webp" alt="${escapeHTML(disp)}" width="64" height="64" decoding="async" draggable="false">
                        <span class="pxp-fav-slot-cap">${escapeHTML(disp)}</span>
                        <span class="pxp-fav-slot-bar" aria-hidden="true"></span>
                    </button>
                    <button type="button" class="pxp-fav-slot-rm" data-pxp-rm-fav="${mode}" data-pxp-rm-idx="${i}" aria-label="${escapeHTML(t.removeFavAria)} ${escapeHTML(disp)}">${ICONS.closeSm}</button>
                </div>`;
            } else {
                html += `
                <button type="button" class="pxp-fav-slot" data-pxp-open-fav-picker="${mode}" aria-label="${escapeHTML(t.addFavAria)}">
                    ${ICONS.plus}
                </button>`;
            }
        }
        return html;
    }

    function refreshFavEditorUI(mode) {
        const t = T();
        const isMe = mode === 'me';
        const list = isMe ? (draftMe?.favAgents || []) : (friendFormState?.favAgents || []);
        if (list.length < 2) swapState[mode] = null;

        const g = document.getElementById(isMe ? 'pxp-me-favs-grid' : 'pxp-fr-favs-grid');
        const c = document.getElementById(isMe ? 'pxp-me-favs-cnt' : 'pxp-fr-favs-cnt');
        const sw = document.getElementById(isMe ? 'pxp-me-swap-btn' : 'pxp-fr-swap-btn');
        if (g) {
            g.innerHTML = buildFavEditorGridHTML(list, mode);
            g.classList.toggle('is-empty', list.length === 0);
            g.classList.toggle('is-reordering', swapState[mode] !== null);
        }
        if (c) c.textContent = `${list.length}/${MAX_FAV_AGENTS}`;
        if (sw) {
            const active = swapState[mode] !== null;
            sw.classList.toggle('is-hidden', list.length < 2);
            sw.classList.toggle('is-active', active);
            sw.setAttribute('aria-pressed', active ? 'true' : 'false');
            const lbl = sw.querySelector('span');
            if (lbl) lbl.textContent = active ? t.swapDone : t.swapBtn;
        }
    }

    // --- RENDU CARTE LICENCE (MON PROFIL, APERÇU AMI & INVITATION PARTAGÉE) ---
    function renderLicenseCardHTML(entry, { interactiveAvatar = false, showActions = true, compact = false, showCategory = false, hideCopyBtn = false, hideEmptyTag = false, enableSplash = false, animateIn = false } = {}) {
        const t = T();
        const isEn = getLang() === 'en';
        const accent = resolveAccentColor(entry);
        const srv = detectServer(entry.uid);
        const uidOk = isValidUid(entry.uid);
        const displayPseudo = entry.pseudo || t.pseudoEmpty;
        const displayTag = entry.tag || t.tagEmpty;
        const avaImg = entry.avatar
            ? `<img src="assets/Agents/${encodeURIComponent(entry.avatar)}.webp" alt="${escapeHTML(displayAgentName(entry.avatar))}" width="90" height="90" decoding="async">`
            : ICONS.user;

        const splashHTML = (enableSplash && entry.avatar && shouldLoadSplash())
            ? `<div class="pxp-license-splash" aria-hidden="true"><img src="assets/splash/${encodeURIComponent(entry.avatar)}.webp" alt="" decoding="async" fetchpriority="low"></div>`
            : '';

        const avaAttr = interactiveAvatar === 'friend' ? 'data-pxp-pick-fr-avatar' : 'data-pxp-pick-me-avatar';
        const avaBlock = interactiveAvatar
            ? `<button type="button" class="pxp-ava-trigger" ${avaAttr} aria-label="${escapeHTML(t.chooseAvatar)}" title="${escapeHTML(t.chooseAvatar)}">
                   <span class="pxp-ava-inner">${avaImg}</span>
                   <span class="pxp-ava-edit-badge" aria-hidden="true">${ICONS.edit}</span>
               </button>`
            : `<div class="pxp-ava-trigger" style="cursor:default;">
                   <span class="pxp-ava-inner">${avaImg}</span>
               </div>`;

        const catInfo = showCategory && entry.category && entry.category !== 'none' ? getCategoryInfo(entry.category) : null;
        const catHTML = catInfo
            ? `<span class="pxp-cat-badge" style="--cat-col:${catInfo.color};"><span class="pxp-cat-in"><i aria-hidden="true"></i><span>${escapeHTML(isEn ? catInfo.en : catInfo.fr)}</span></span></span>`
            : '';

        const favList = Array.isArray(entry.favAgents) ? entry.favAgents.slice(0, MAX_FAV_AGENTS) : [];
        const spectrumHTML = favList.length > 0
            ? `<div class="pxp-favs-spectrum" aria-hidden="true">${favList.map(ag => `<i style="--el-col:${getAgentColor(ag)};"></i>`).join('')}</div>`
            : '';
        const favShowcaseHTML = favList.length > 0 ? `
            <div class="pxp-favs-showcase">
                <div class="pxp-favs-showcase-head">
                    <span class="pxp-favs-showcase-lbl">${escapeHTML(t.squadTitle)}</span>
                    ${spectrumHTML}
                </div>
                <div class="pxp-favs-showcase-grid">
                    ${favList.map((ag, idx) => {
                        const col = getAgentColor(ag);
                        const disp = displayAgentName(ag);
                        const canOpen = !interactiveAvatar;
                        const tipTxt = canOpen ? `${disp} — ${isEn ? 'Open guide' : 'Ouvrir le guide'}` : disp;
                        return `
                        <div class="pxp-fav-portrait${canOpen ? ' is-clickable' : ''}"${canOpen ? ` data-pxp-open-agent="${escapeHTML(ag)}" role="button" tabindex="0"` : ''} style="--el-col:${col};--p-idx:${idx};" title="${escapeHTML(tipTxt)}">
                            <div class="pxp-fav-portrait-frame">
                                <img src="assets/Agents/${encodeURIComponent(ag)}.webp" alt="${escapeHTML(disp)}" width="64" height="64" decoding="async">
                                <span class="pxp-fav-portrait-bar" aria-hidden="true"></span>
                            </div>
                            <span class="pxp-fav-portrait-name">${escapeHTML(disp)}</span>
                        </div>`;
                    }).join('')}
                </div>
            </div>` : '';

        const actionsHTML = showActions ? `
            <div class="pxp-license-actions">
                <a href="${zfaeUrl(entry.uid)}" target="_blank" rel="noopener noreferrer" class="pxp-fae-btn ${uidOk ? '' : 'is-disabled'}">
                    <span class="pxp-fae-btn-left">
                        <img src="assets/Icone/LogoZfae.webp" alt="" width="26" height="24" class="pxp-fae-btn-logo">
                        <span>${escapeHTML(t.openFae)}</span>
                    </span>
                    ${ICONS.ext}
                </a>
                <button type="button" class="pxp-share-btn" data-pxp-share-me aria-label="${escapeHTML(t.shareProfile)}" title="${escapeHTML(t.shareProfile)}" ${uidOk && entry.pseudo ? '' : 'disabled'}>
                    ${ICONS.share}
                    <span>${escapeHTML(t.shareShort)}</span>
                </button>
                <button type="button" class="pxp-export-btn" data-pxp-export-card aria-label="${escapeHTML(t.exportBtnTitle)}" title="${escapeHTML(t.exportBtnTitle)}" ${uidOk && entry.pseudo ? '' : 'disabled'}>
                    ${ICONS.image}
                    <span class="pxp-export-lbl-desk">${escapeHTML(t.exportBtn)}</span>
                    <span class="pxp-export-lbl-mob">${escapeHTML(t.exportBtnMob)}</span>
                </button>
            </div>` : '';

        const [kickerMain, kickerCity] = String(t.licenseKicker || '').split('•').map(s => s.trim());

        const onAccent = getContrastInk(accent);

        return `
        <div class="pxp-license-wrap">
            <div class="pxp-license-card${animateIn ? ' is-entering' : ''}"${interactiveAvatar === true ? ' id="pxp-live-license"' : ''} style="--card-accent:${accent};--card-on-accent:${onAccent};">
                <div class="pxp-license-inner" ${compact ? 'style="padding:16px;"' : ''}>
                    <div class="pxp-license-hud-tex" aria-hidden="true"></div>
                    <div class="pxp-license-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                    ${splashHTML}
                    <div class="pxp-license-scan" aria-hidden="true"></div>
                    <div class="pxp-license-wm" aria-hidden="true">${escapeHTML(entry.pseudo || 'PROXYQG')}</div>

                    <div class="pxp-license-top pxp-hero-top">
                        <span class="pxp-hero-kicker">
                            <span class="pxp-hk-bars" aria-hidden="true"><i></i><i></i></span>
                            <span class="pxp-hk-main">${escapeHTML(kickerMain)}</span>
                            ${kickerCity && !compact ? `<span class="pxp-kicker-ext"><em aria-hidden="true">//</em>${escapeHTML(kickerCity)}</span>` : ''}
                        </span>
                        <div class="pxp-license-badges">
                            ${buildRegionBadgeHTML(srv)}
                            ${buildCircleBadgeHTML(entry.circleId, accent, false)}
                        </div>
                    </div>

                    <div class="pxp-license-identity">
                        ${avaBlock}
                        <div class="pxp-id-meta">
                            <h3 class="pxp-id-name ${entry.pseudo ? '' : 'is-placeholder'}">${escapeHTML(displayPseudo)}</h3>
                            <span class="pxp-hero-name-bar" aria-hidden="true"></span>
                            ${catHTML}
                            ${hideEmptyTag && !entry.tag ? '' : `<p class="pxp-id-tag pxp-hero-tag ${entry.tag ? '' : 'is-empty'}">${escapeHTML(displayTag)}</p>`}
                        </div>
                    </div>

                    <div class="pxp-uid-strip pxp-card-uid" ${!favShowcaseHTML && !showActions ? 'style="margin-bottom:0;"' : ''}>
                        <div class="pxp-uid-core">
                            <span class="pxp-uid-prefix" aria-hidden="true"><span>UID</span></span>
                            <span class="pxp-uid-divider" aria-hidden="true"></span>
                            <span class="pxp-uid-value ${uidOk ? '' : 'is-empty'}">${uidOk ? formatUid(entry.uid) : escapeHTML(t.uidEmpty)}</span>
                            <span class="pxp-uid-rail" aria-hidden="true"><i></i><i></i></span>
                        </div>
                        ${hideCopyBtn ? '' : `
                        <div class="pxp-uid-action">
                            <button type="button" class="pxp-copy-uid-btn" data-pxp-copy-uid="${escapeHTML(entry.uid)}" ${uidOk ? '' : 'disabled'}>
                                ${ICONS.copy}
                                <span>${escapeHTML(t.copyUid)}</span>
                            </button>
                        </div>`}
                    </div>

                    ${favShowcaseHTML}
                    ${actionsHTML}
                </div>
            </div>
        </div>`;
    }

    // --- VUE 1A : VITRINE WIDESCREEN (BANNIÈRE + ESCOUADE TOP 6 + BARRE LIEN) ---
    function buildVitrineSquadInnerHTML(entry, animateIn = false) {
        const t = T();
        const favList = Array.isArray(entry.favAgents) ? entry.favAgents.slice(0, MAX_FAV_AGENTS) : [];
        const count = favList.length;
        if (count < 2) swapState.vitrine = null;
        const isReordering = swapState.vitrine !== null;
        const swapSrc = swapState.vitrine;

        const spectrumHTML = count > 0
            ? `<div class="pxp-favs-spectrum pxp-squad-spectrum" aria-hidden="true">${favList.map(ag => `<i style="--el-col:${getAgentColor(ag)};"></i>`).join('')}</div>`
            : '';

        let bodyHTML = '';
        if (count === 0) {
            const siteFavs = getSiteFavorites();
            bodyHTML = `
            <div class="pxp-squad-empty">
                <div class="pxp-squad-empty-copy">
                    <h4>${escapeHTML(t.squadEmptyTitle)}</h4>
                    <p>${escapeHTML(t.squadEmptyDesc)}</p>
                </div>
                <div class="pxp-squad-empty-actions">
                    <button type="button" class="pxp-btn-primary" data-pxp-open-fav-picker="vitrine">
                        ${ICONS.plus}<span>${escapeHTML(t.squadPickBtn)}</span>
                    </button>
                    ${siteFavs.length > 0 ? `
                    <button type="button" class="pxp-btn-secondary" data-pxp-import-site-favs-direct>
                        ${ICONS.heart}<span>${escapeHTML(t.importSiteFavs)} (${siteFavs.length})</span>
                    </button>` : ''}
                </div>
            </div>`;
        } else {
            let cardsHTML = '';
            for (let i = 0; i < MAX_FAV_AGENTS; i++) {
                const ag = favList[i];
                if (ag) {
                    const col = getAgentColor(ag);
                    const disp = displayAgentName(ag);
                    const agObj = getAgentObj(ag);
                    const elemLbl = agObj?.element ? getElementLabel(agObj.element) : '';
                    const elemIco = agObj?.element ? getElementIconSrc(agObj.element) : '';
                    const roleLbl = getAgentRole(ag);
                    const roleIco = roleLbl ? getAgentRoleIconSrc(ag) : '';
                    const facLbl = getAgentFaction(ag);
                    const facIco = facLbl ? getAgentFactionIconSrc(ag) : '';
                    const subText = roleLbl || elemLbl;
                    const roleIconHTML = roleIco
                        ? `<img src="${roleIco}" alt="" width="14" height="14" class="pxp-role-ico" decoding="async">`
                        : (elemIco ? `<img src="${elemIco}" alt="" width="14" height="14" class="pxp-elem-ico" decoding="async">` : `<i aria-hidden="true"></i>`);
                    const isSrc = swapSrc === i;
                    const guideTip = getLang() === 'en' ? `${disp} — Open guide` : `${disp} — Ouvrir le guide`;

                    cardsHTML += `
                    <div class="pxp-squad-card is-filled${isSrc ? ' is-swap-src' : ''}" draggable="true" data-pxp-drag-mode="vitrine" data-pxp-drag-idx="${i}"${!isReordering ? ` data-pxp-open-agent="${escapeHTML(ag)}" role="button" tabindex="0" title="${escapeHTML(guideTip)}"` : ''} style="--el-col:${col};--p-idx:${i};">
                        ${isReordering ? `<button type="button" class="pxp-squad-swap-hit" data-pxp-vitrine-swap="${i}" aria-label="${escapeHTML(disp)}" aria-pressed="${isSrc ? 'true' : 'false'}"></button>` : ''}
                        <div class="pxp-squad-media">
                            <span class="pxp-squad-grip" aria-hidden="true">${ICONS.grip}</span>
                            <img src="assets/Agents/${encodeURIComponent(ag)}.webp" alt="${escapeHTML(disp)}" width="160" height="160" decoding="async" draggable="false">
                            <span class="pxp-squad-elbar" aria-hidden="true"></span>
                        </div>
                        <div class="pxp-squad-footer">
                            <div class="pxp-sf-text">
                                <span class="pxp-squad-name">${escapeHTML(disp)}</span>
                                ${subText ? `<span class="pxp-squad-role">${roleIconHTML}<span>${escapeHTML(subText)}</span></span>` : ''}
                            </div>
                            ${facIco ? `<div class="pxp-sf-crest" title="${escapeHTML(facLbl)}"><img src="${facIco}" alt="${escapeHTML(facLbl)}" width="32" height="32" class="pxp-faction-ico" decoding="async"></div>` : ''}
                        </div>
                    </div>`;
                } else {
                    cardsHTML += `
                    <button type="button" class="pxp-squad-card is-empty" data-pxp-open-fav-picker="vitrine" aria-label="${escapeHTML(t.addFavAria)}">
                        <span class="pxp-squad-plus" aria-hidden="true">${ICONS.plus}</span>
                    </button>`;
                }
            }
            bodyHTML = `<div class="pxp-squad-grid${isReordering ? ' is-reordering' : ''}${animateIn ? ' is-entering' : ''}" id="pxp-vitrine-squad-grid">${cardsHTML}</div>`;
        }

        return `
            <div class="pxp-squad-head">
                <div class="pxp-squad-head-left">
                    <h2 class="pxp-section-title">${escapeHTML(t.squadTitle)}</h2>
                    ${spectrumHTML}
                </div>
                <div class="pxp-squad-head-right">
                    <button type="button" id="pxp-vitrine-swap-btn" class="pxp-swap-btn pxp-squad-swap-btn${count < 2 ? ' is-hidden' : ''}${isReordering ? ' is-active' : ''}" data-pxp-toggle-swap="vitrine" aria-pressed="${isReordering ? 'true' : 'false'}">
                        ${ICONS.swap}<span>${escapeHTML(isReordering ? t.swapDone : t.swapBtn)}</span>
                    </button>
                    <button type="button" class="pxp-squad-edit-btn" data-pxp-open-fav-picker="vitrine">
                        ${ICONS.edit}<span class="pxp-sq-edit-desk">${escapeHTML(t.editSquadBtn)}</span><span class="pxp-sq-edit-mob">${escapeHTML(t.editSquadShort)}</span>
                    </button>
                </div>
            </div>
            ${bodyHTML}`;
    }

    function refreshVitrineSquadAndLink() {
        const panel = document.getElementById('pxp-vitrine-squad-panel');
        if (panel) panel.innerHTML = buildVitrineSquadInnerHTML(Store.me, false);
        const linkSlot = document.getElementById('pxp-quick-link-slot');
        if (linkSlot) linkSlot.innerHTML = buildQuickLinkInnerHTML(Store.me);
    }

    function buildQuickLinkInnerHTML(entry) {
        const t = T();
        const ready = Boolean(entry.pseudo && isValidUid(entry.uid));
        if (!ready) {
            return `
            <div class="pxp-dock-head">
                <span class="pxp-qlink-lbl"><i></i>${escapeHTML(t.quickLinkLbl)}</span>
            </div>
            <span class="pxp-qlink-empty">${escapeHTML(t.quickLinkEmpty)}</span>`;
        }
        const fullUrl = buildShareUrl(entry);
        const displayUrl = fullUrl.replace(/^https?:\/\//i, '');
        return `
        <div class="pxp-dock-head">
            <span class="pxp-qlink-lbl"><i></i>${escapeHTML(t.quickLinkLbl)}</span>
        </div>
        <div class="pxp-qlink-bar">
            <button type="button" class="pxp-qlink-pill" data-pxp-copy-quicklink="${escapeHTML(fullUrl)}" title="${escapeHTML(t.shareLinkBtn)}">
                <span class="pxp-qlink-body">
                    ${ICONS.link}
                    <span class="pxp-qlink-url">${escapeHTML(displayUrl)}</span>
                </span>
                <span class="pxp-qlink-copy">
                    <i aria-hidden="true">${ICONS.copy}</i>
                    <span>${escapeHTML(t.quickLinkOnly)}</span>
                </span>
            </button>
            <button type="button" class="pxp-qlink-dc" data-pxp-copy-quickdiscord title="${escapeHTML(t.shareDiscordBtn)}">
                ${ICONS.share}
                <span>${escapeHTML(t.quickDiscordCopy)}</span>
            </button>
        </div>`;
    }

    function renderHeroBannerHTML(entry, animateIn = false) {
        const t = T();
        const accent = resolveAccentColor(entry);
        const srv = detectServer(entry.uid);
        const uidOk = isValidUid(entry.uid);
        const displayPseudo = entry.pseudo || t.pseudoEmpty;
        const [kickerMain, kickerCity] = String(t.licenseKicker || '').split('•').map(s => s.trim());

        const avaImg = entry.avatar
            ? `<img src="assets/Agents/${encodeURIComponent(entry.avatar)}.webp" alt="${escapeHTML(displayAgentName(entry.avatar))}" width="104" height="104" decoding="async">`
            : ICONS.user;

        const agObj = entry.avatar ? getAgentObj(entry.avatar) : null;
        const agDisp = entry.avatar ? displayAgentName(entry.avatar) : '';
        const agCol = entry.avatar ? getAgentColor(entry.avatar) : accent;
        const agElem = agObj?.element ? getElementLabel(agObj.element) : '';
        const agElemIco = agObj?.element ? getElementIconSrc(agObj.element) : '';
        const agRole = entry.avatar ? getAgentRole(entry.avatar) : '';
        const agRoleIco = entry.avatar ? getAgentRoleIconSrc(entry.avatar) : '';
        const agFac = entry.avatar ? getAgentFaction(entry.avatar) : '';
        const agFacIco = entry.avatar ? getAgentFactionIconSrc(entry.avatar) : '';

        const loadHeroSplash = Boolean(entry.avatar && window.innerWidth >= 900 && !(navigator.connection && navigator.connection.saveData));

        const stageRightHTML = `
        <div class="pxp-hero-stage" style="--ag-col:${agCol};" aria-hidden="true">
            <div class="pxp-hero-stage-grid"></div>
            <div class="pxp-hero-stage-atmo"></div>
            <span class="pxp-hero-slash"></span>
            <span class="pxp-hero-hatch"></span>
            <span class="pxp-hero-reticle"><i></i></span>
            <div class="pxp-hero-wm">${escapeHTML(agDisp || entry.pseudo || 'PROXYQG')}</div>
            ${loadHeroSplash
                ? `<img src="assets/splash/${encodeURIComponent(entry.avatar)}.webp" alt="" decoding="async" fetchpriority="low" class="pxp-hero-splash-img">`
                : `<div class="pxp-hero-emblem"><span>PROXY</span><small>NEW ERIDU // INTER-KNOT</small></div>`}
            ${entry.avatar ? `
            <div class="pxp-zzz-nameplate" style="--ag-col:${agCol};">
                <div class="pxp-np-emblem" title="${escapeHTML(agFac)}">
                    <span class="pxp-np-emblem-inner">
                        <img src="${agFacIco}" alt="" width="76" height="76" class="pxp-faction-ico" decoding="async">
                    </span>
                </div>
                <div class="pxp-np-plate">
                    <span class="pxp-np-name">${escapeHTML(agDisp)}</span>
                    <div class="pxp-np-sub">
                        ${agRole ? `<span class="pxp-np-item is-role">${agRoleIco ? `<img src="${agRoleIco}" alt="" width="15" height="15" class="pxp-role-ico" decoding="async">` : ''}<span>${escapeHTML(agRole)}</span></span>` : ''}
                        ${agRole && agElem ? `<span class="pxp-np-sep" aria-hidden="true"></span>` : ''}
                        ${agElem ? `<span class="pxp-np-item is-elem">${agElemIco ? `<img src="${agElemIco}" alt="" width="15" height="15" class="pxp-elem-ico" decoding="async">` : ''}<span>${escapeHTML(agElem)}</span></span>` : ''}
                    </div>
                </div>
            </div>` : ''}
        </div>`;

        return `
        <section class="pxp-hero-card${animateIn ? ' is-entering' : ''}" id="pxp-live-license" style="--card-accent:${accent};--card-on-accent:${getContrastInk(accent)};">
            <div class="pxp-hero-inner">
                <div class="pxp-license-hud-tex" aria-hidden="true"></div>
                <div class="pxp-license-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <div class="pxp-license-scan" aria-hidden="true"></div>

                <div class="pxp-hero-grid">
                    <div class="pxp-hero-main">
                        <div class="pxp-license-top pxp-hero-top">
                            <span class="pxp-hero-kicker">
                                <span class="pxp-hk-bars" aria-hidden="true"><i></i><i></i></span>
                                <span class="pxp-hk-main">${escapeHTML(kickerMain)}</span>
                                ${kickerCity ? `<span class="pxp-kicker-ext"><em aria-hidden="true">//</em>${escapeHTML(kickerCity)}</span>` : ''}
                            </span>
                            <span class="pxp-hero-top-rule" aria-hidden="true"></span>
                            <div class="pxp-license-badges">
                                ${buildRegionBadgeHTML(srv)}
                                ${buildCircleBadgeHTML(entry.circleId, accent, false)}
                            </div>
                        </div>

                        <div class="pxp-hero-identity">
                            <button type="button" class="pxp-ava-trigger pxp-hero-ava" data-pxp-pick-me-avatar aria-label="${escapeHTML(t.chooseAvatar)}" title="${escapeHTML(t.chooseAvatar)}">
                                <span class="pxp-ava-inner">${avaImg}</span>
                                <span class="pxp-ava-edit-badge" aria-hidden="true">${ICONS.edit}</span>
                            </button>
                            <div class="pxp-id-meta">
                                <h2 class="pxp-id-name pxp-hero-name ${entry.pseudo ? '' : 'is-placeholder'}">${escapeHTML(displayPseudo)}</h2>
                                <span class="pxp-hero-name-bar" aria-hidden="true"></span>
                                ${entry.tag ? `<p class="pxp-id-tag pxp-hero-tag">${escapeHTML(entry.tag)}</p>` : ''}
                            </div>
                        </div>

                        <div class="pxp-uid-strip pxp-hero-uid">
                            <div class="pxp-uid-core">
                                <span class="pxp-uid-prefix" aria-hidden="true"><span>UID</span></span>
                                <span class="pxp-uid-divider" aria-hidden="true"></span>
                                <span class="pxp-uid-value ${uidOk ? '' : 'is-empty'}">${uidOk ? formatUid(entry.uid) : escapeHTML(t.uidEmpty)}</span>
                                <span class="pxp-uid-rail" aria-hidden="true"><i></i><i></i></span>
                            </div>
                            <div class="pxp-uid-action">
                                <button type="button" class="pxp-copy-uid-btn" data-pxp-copy-uid="${escapeHTML(entry.uid)}" ${uidOk ? '' : 'disabled'}>
                                    ${ICONS.copy}
                                    <span>${escapeHTML(t.copyUid)}</span>
                                </button>
                            </div>
                        </div>

                        <div class="pxp-hero-actions">
                            <a href="${zfaeUrl(entry.uid)}" target="_blank" rel="noopener noreferrer" class="pxp-fae-btn ${uidOk ? '' : 'is-disabled'}">
                                <span class="pxp-fae-btn-left">
                                    <img src="assets/Icone/LogoZfae.webp" alt="" width="26" height="24" class="pxp-fae-btn-logo">
                                    <span>${escapeHTML(t.openFae)}</span>
                                </span>
                                ${ICONS.ext}
                            </a>
                            <button type="button" class="pxp-share-btn" data-pxp-share-me aria-label="${escapeHTML(t.shareProfile)}" title="${escapeHTML(t.shareProfile)}" ${uidOk && entry.pseudo ? '' : 'disabled'}>
                                ${ICONS.share}
                                <span>${escapeHTML(t.shareShort)}</span>
                            </button>
                            <button type="button" class="pxp-export-btn" data-pxp-export-card aria-label="${escapeHTML(t.exportBtnTitle)}" title="${escapeHTML(t.exportBtnTitle)}" ${uidOk && entry.pseudo ? '' : 'disabled'}>
                                ${ICONS.image}
                                <span class="pxp-export-lbl-desk">${escapeHTML(t.exportBtn)}</span>
                                <span class="pxp-export-lbl-mob">${escapeHTML(t.exportBtnMob)}</span>
                            </button>
                            <button type="button" class="pxp-edit-trigger-btn" data-pxp-enter-edit>
                                ${ICONS.edit}
                                <span>${escapeHTML(t.editBtn)}</span>
                            </button>
                        </div>
                    </div>

                    ${stageRightHTML}
                </div>
            </div>
        </section>`;
    }

    function renderProfileShowcase(animateIn = false) {
        const stage = document.getElementById('pxp-stage');
        if (!stage) return;
        const t = T();
        const entry = Store.me;
        syncModalTheme();

        stage.innerHTML = `
            <div class="pxp-showcase-layout pxp-view-anim">
                <div id="pxp-hero-slot">${renderHeroBannerHTML(entry, animateIn)}</div>

                <section class="pxp-squad-panel" id="pxp-vitrine-squad-panel">
                    ${buildVitrineSquadInnerHTML(entry, animateIn)}
                </section>

                <div class="pxp-bottom-bar">
                    <div class="pxp-dock-card pxp-dock-share" id="pxp-quick-link-slot">
                        ${buildQuickLinkInnerHTML(entry)}
                    </div>
                    <div class="pxp-dock-card pxp-dock-sync">
                        <div class="pxp-sync-left">
                            <span class="pxp-sync-ico" aria-hidden="true">${ICONS.shield}</span>
                            <div class="pxp-sync-copy">
                                <span class="pxp-sync-title">${escapeHTML(t.localTitle)}</span>
                                <span class="pxp-sync-sub">${escapeHTML(t.localSub)}</span>
                            </div>
                        </div>
                        <button type="button" class="pxp-sync-cta" data-pxp-open-backup>
                            ${ICONS.sync}<span>${escapeHTML(t.transferShort)}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        hydrateLicenseSplash(document.getElementById('pxp-hero-slot'));
    }

    // --- HELPERS MODE ÉDITION : CARTE AVATAR + STUDIO COULEUR HSV ---
    function buildAvatarEditorInnerHTML(avatarName) {
        const t = T();
        if (!avatarName) {
            return `
            <span class="pxp-ava-card-thumb is-empty">${ICONS.user}</span>
            <span class="pxp-ava-card-copy">
                <span class="pxp-ava-card-name is-empty">${escapeHTML(t.noAvatar)}</span>
                <span class="pxp-ava-card-sub">${escapeHTML(t.chooseAvatar)}</span>
            </span>`;
        }
        const ag = getAgentObj(avatarName);
        const col = getAgentColor(avatarName);
        const disp = displayAgentName(avatarName);
        const roleLbl = getAgentRole(avatarName);
        const roleIco = roleLbl ? getAgentRoleIconSrc(avatarName) : '';
        const elemLbl = ag?.element ? getElementLabel(ag.element) : '';
        const elemIco = ag?.element ? getElementIconSrc(ag.element) : '';
        const facLbl = getAgentFaction(avatarName);
        const facIco = facLbl ? getAgentFactionIconSrc(avatarName) : '';
        return `
        <span class="pxp-ava-card-thumb" style="--el-col:${col};">
            <img src="assets/Agents/${encodeURIComponent(avatarName)}.webp" alt="${escapeHTML(disp)}" width="48" height="48" decoding="async">
            <span class="pxp-ava-thumb-bar" aria-hidden="true"></span>
        </span>
        <span class="pxp-ava-card-copy">
            <span class="pxp-ava-card-name">${escapeHTML(disp)}</span>
            <span class="pxp-ava-card-meta">
                ${roleLbl ? `<span class="pxp-acm-item">${roleIco ? `<img src="${roleIco}" alt="" width="12" height="12" class="pxp-role-ico" decoding="async">` : ''}<span>${escapeHTML(roleLbl)}</span></span>` : ''}
                ${roleLbl && elemLbl ? `<span class="pxp-acm-sep" aria-hidden="true"></span>` : ''}
                ${elemLbl ? `<span class="pxp-acm-item is-el" style="--el-col:${col};">${elemIco ? `<img src="${elemIco}" alt="" width="12" height="12" class="pxp-elem-ico" decoding="async">` : ''}<span>${escapeHTML(elemLbl)}</span></span>` : ''}
            </span>
            ${facLbl ? `<span class="pxp-acm-fac">${facIco ? `<img src="${facIco}" alt="" width="14" height="14" class="pxp-faction-ico" decoding="async">` : ''}<span>${escapeHTML(facLbl)}</span></span>` : ''}
        </span>`;
    }

    function syncColorStudioUI(hex) {
        const cleanHex = normalizeHexColor(hex) || resolveAccentColor(draftMe || Store.me);
        const hsv = hexToHsv(cleanHex);
        // Preserve hue if color is greyscale/black/white so hue slider doesn't jump to 0
        if (hsv.s > 0.01 && hsv.v > 0.01) colorHsv.h = hsv.h;
        colorHsv.s = hsv.s;
        colorHsv.v = hsv.v;
        updateColorStudioVisuals(cleanHex);
    }

    function updateColorStudioVisuals(hexOverride = null) {
        const hex = hexOverride || hsvToHex(colorHsv.h, colorHsv.s, colorHsv.v);
        const pureHue = hsvToHex(colorHsv.h, 1, 1);

        const pad = document.getElementById('pxp-cs-pad');
        const padThumb = document.getElementById('pxp-cs-pad-thumb');
        const hueThumb = document.getElementById('pxp-cs-hue-thumb');
        const preview = document.getElementById('pxp-cs-preview');
        const hexInp = document.getElementById('pxp-cs-hex');
        const trigSw = document.getElementById('pxp-custom-trig-swatch');
        const trigHex = document.getElementById('pxp-custom-trig-hex');
        const trigBtn = document.getElementById('pxp-color-trigger');

        if (pad) pad.style.setProperty('--cs-hue', pureHue);
        if (padThumb) {
            padThumb.style.left = `${(colorHsv.s * 100).toFixed(2)}%`;
            padThumb.style.top = `${((1 - colorHsv.v) * 100).toFixed(2)}%`;
            padThumb.style.backgroundColor = hex;
        }
        if (hueThumb) {
            hueThumb.style.left = `${((colorHsv.h / 360) * 100).toFixed(2)}%`;
            hueThumb.style.backgroundColor = pureHue;
        }
        if (preview) preview.style.backgroundColor = hex;
        if (hexInp && document.activeElement !== hexInp) {
            hexInp.value = hex.slice(1).toUpperCase();
        }
        if (trigSw) trigSw.style.backgroundColor = hex;
        if (trigHex) trigHex.textContent = hex.toUpperCase();
        if (trigBtn && draftMe) {
            const isCustom = isCustomHexAccent(draftMe.accent);
            trigBtn.classList.toggle('is-active', isCustom);
            trigBtn.classList.toggle('is-open', colorStudioOpen);
        }
    }

    function applyCustomColorLive(hex) {
        const clean = normalizeHexColor(hex);
        if (!clean || !draftMe) return;
        draftMe.accent = clean;
        modalEl.querySelectorAll('[data-pxp-me-accent]').forEach(b => b.classList.remove('is-active'));
        updateColorStudioVisuals(clean);
        patchLicenseDOM('pxp-live-license-slot', draftMe, true);
        syncProfileSaveBtn();
    }

    function bindColorStudioControls() {
        const pad = document.getElementById('pxp-cs-pad');
        const hueBar = document.getElementById('pxp-cs-hue');
        const hexInp = document.getElementById('pxp-cs-hex');
        const eyeBtn = document.getElementById('pxp-cs-eyedropper');

        const bindPointerDrag = (el, onPoint) => {
            if (!el) return;
            let activeId = null;
            const handle = (ev) => {
                const rect = el.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                const x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
                const y = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
                onPoint(x, y);
            };
            el.addEventListener('pointerdown', (ev) => {
                ev.preventDefault();
                activeId = ev.pointerId;
                try { el.setPointerCapture(activeId); } catch (_) {}
                handle(ev);
            });
            el.addEventListener('pointermove', (ev) => {
                if (activeId !== ev.pointerId) return;
                handle(ev);
            });
            const end = (ev) => {
                if (activeId !== ev.pointerId) return;
                try { el.releasePointerCapture(activeId); } catch (_) {}
                activeId = null;
            };
            el.addEventListener('pointerup', end);
            el.addEventListener('pointercancel', end);
        };

        bindPointerDrag(pad, (x, y) => {
            colorHsv.s = x;
            colorHsv.v = 1 - y;
            applyCustomColorLive(hsvToHex(colorHsv.h, colorHsv.s, colorHsv.v));
        });

        bindPointerDrag(hueBar, (x) => {
            colorHsv.h = Math.round(x * 359);
            applyCustomColorLive(hsvToHex(colorHsv.h, colorHsv.s, colorHsv.v));
        });

        hexInp?.addEventListener('input', (ev) => {
            const clean = ev.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6).toUpperCase();
            ev.target.value = clean;
            if (clean.length === 6) {
                const full = '#' + clean.toLowerCase();
                const hsv = hexToHsv(full);
                if (hsv.s > 0.01 && hsv.v > 0.01) colorHsv.h = hsv.h;
                colorHsv.s = hsv.s;
                colorHsv.v = hsv.v;
                applyCustomColorLive(full);
            }
        });

        hexInp?.addEventListener('blur', (ev) => {
            const cur = resolveAccentColor(draftMe || Store.me);
            ev.target.value = cur.slice(1).toUpperCase();
        });

        eyeBtn?.addEventListener('click', async () => {
            if (!('EyeDropper' in window)) return;
            try {
                const dropper = new window.EyeDropper();
                const res = await dropper.open();
                if (res && res.sRGBHex) {
                    const hex = normalizeHexColor(res.sRGBHex);
                    if (hex) {
                        const hsv = hexToHsv(hex);
                        if (hsv.s > 0.01 && hsv.v > 0.01) colorHsv.h = hsv.h;
                        colorHsv.s = hsv.s;
                        colorHsv.v = hsv.v;
                        applyCustomColorLive(hex);
                    }
                }
            } catch (_) {}
        });
    }

    // --- VUE 1B : MON PROFIL — MODE ÉDITION (APERÇU V8 + ÉDITEUR MODULAIRE + STUDIO COULEUR) ---
    function renderProfileTab(animateIn = false) {
        const stage = document.getElementById('pxp-stage');
        if (!stage) return;

        const hasSavedProfile = hasConfiguredProfile(Store.me);
        if (!profileEditMode && hasSavedProfile) {
            renderProfileShowcase(animateIn);
            return;
        }
        profileEditMode = true;

        const t = T();
        const isEn = getLang() === 'en';
        if (!draftMe) draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
        syncModalTheme();

        const uidLen = draftMe.uid.length;
        const uidValid = isValidUid(draftMe.uid);
        const srv = detectServer(draftMe.uid);
        const uidHintText = uidLen === 0
            ? t.uidHintEmpty
            : (uidValid
                ? `${srv ? srv.code + ' • ' : ''}${t.uidReady}`
                : t.uidHintBad);
        const uidHintCls = uidLen === 0 ? '' : (uidValid ? 'is-ok' : 'is-err');

        const activeHex = resolveAccentColor(draftMe);
        const autoHex = resolveAccentColor({ ...draftMe, accent: 'auto' });
        const isCustomAcc = isCustomHexAccent(draftMe.accent);
        const initHsv = hexToHsv(activeHex);
        if (initHsv.s > 0.01 && initHsv.v > 0.01) colorHsv.h = initHsv.h;
        colorHsv.s = initHsv.s;
        colorHsv.v = initHsv.v;

        const presetSwatchesHTML = Object.entries(ACCENT_THEMES)
            .filter(([id]) => id !== 'auto')
            .map(([id, cfg]) => {
                const ink = getContrastInk(cfg.color);
                return `<button type="button" class="pxp-swatch-tile ${draftMe.accent === id ? 'is-active' : ''}" data-pxp-me-accent="${id}" style="--dot-col:${cfg.color};--dot-ink:${ink};" aria-label="${escapeHTML(isEn ? cfg.en : cfg.fr)}" title="${escapeHTML(isEn ? cfg.en : cfg.fr)}"><span class="pxp-sw-check" aria-hidden="true">${ICONS.check}</span></button>`;
            }).join('');

        const avaCardCol = draftMe.avatar ? getAgentColor(draftMe.avatar) : 'var(--pxp-accent)';
        const favCount = (draftMe.favAgents || []).length;
        if (favCount < 2) swapState.me = null;
        const meSwapActive = swapState.me !== null;
        const siteFavs = getSiteFavorites();
        const dirty = isProfileDirty();
        const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

        stage.innerHTML = `
            <div class="pxp-profile-layout pxp-view-anim">
                <div class="pxp-license-col">
                    <div id="pxp-live-license-slot">${renderLicenseCardHTML(draftMe, { interactiveAvatar: true, showActions: false, enableSplash: true, animateIn })}</div>

                    <div class="pxp-dock-card pxp-dock-sync">
                        <div class="pxp-sync-left">
                            <span class="pxp-sync-ico" aria-hidden="true">${ICONS.shield}</span>
                            <div class="pxp-sync-copy">
                                <span class="pxp-sync-title">${escapeHTML(t.localTitle)}</span>
                                <span class="pxp-sync-sub">${escapeHTML(t.localSub)}</span>
                            </div>
                        </div>
                        <button type="button" class="pxp-sync-cta" data-pxp-open-backup>
                            ${ICONS.sync}<span>${escapeHTML(t.transferShort)}</span>
                        </button>
                    </div>
                </div>

                <form class="pxp-editor-card" id="pxp-me-form" autocomplete="off">
                    <div class="pxp-section-head">
                        <h2 class="pxp-section-title">${escapeHTML(t.editTitle)}</h2>
                        ${hasSavedProfile ? `
                        <button type="button" class="pxp-exit-edit-btn" data-pxp-exit-edit>
                            ${ICONS.back}<span class="pxp-exit-desk">${escapeHTML(t.backToShowcase)}</span><span class="pxp-exit-mob">${escapeHTML(t.backToShowcaseShort)}</span>
                        </button>` : ''}
                    </div>

                    <div class="pxp-editor-body">
                        <!-- MODULE 1 : IDENTITÉ & COMPTE -->
                        <div class="pxp-edit-group">
                            <div class="pxp-eg-head">
                                <span class="pxp-eg-slash" aria-hidden="true"></span>
                                <span class="pxp-eg-title">${escapeHTML(t.secIdentity)}</span>
                            </div>
                            <div class="pxp-form-grid">
                                <div class="pxp-form-row-2">
                                    <div class="pxp-field">
                                        <div class="pxp-label-row">
                                            <label class="pxp-label" for="pxp-me-pseudo">${escapeHTML(t.pseudoLbl)}</label>
                                            <span class="pxp-hint" id="pxp-me-pseudo-cnt">${draftMe.pseudo.length}/24</span>
                                        </div>
                                        <input type="text" id="pxp-me-pseudo" class="pxp-input" maxlength="24" value="${escapeHTML(draftMe.pseudo)}" placeholder="${escapeHTML(t.pseudoPh)}">
                                    </div>
                                    <div class="pxp-field">
                                        <div class="pxp-label-row">
                                            <label class="pxp-label" for="pxp-me-circle">${escapeHTML(t.circleLbl)}</label>
                                            <span class="pxp-hint">${escapeHTML(t.circleOpt)}</span>
                                        </div>
                                        <input type="text" id="pxp-me-circle" inputmode="numeric" class="pxp-input is-mono" maxlength="10" value="${escapeHTML(draftMe.circleId)}" placeholder="${escapeHTML(t.circlePh)}">
                                    </div>
                                </div>

                                <div class="pxp-field">
                                    <div class="pxp-label-row">
                                        <label class="pxp-label" for="pxp-me-uid">${escapeHTML(t.uidFieldLbl)}</label>
                                        <span class="pxp-hint ${uidHintCls}" id="pxp-me-uid-hint">${escapeHTML(uidHintText)}</span>
                                    </div>
                                    <input type="text" id="pxp-me-uid" inputmode="numeric" class="pxp-input is-mono ${uidLen ? (uidValid ? 'is-valid' : 'is-invalid') : ''}" maxlength="80" value="${escapeHTML(draftMe.uid)}" placeholder="${escapeHTML(t.uidPh)}">
                                </div>

                                <div class="pxp-field">
                                    <div class="pxp-label-row">
                                        <label class="pxp-label" for="pxp-me-tag">${escapeHTML(t.tagLbl)}</label>
                                        <span class="pxp-hint" id="pxp-me-tag-cnt">${draftMe.tag.length}/64</span>
                                    </div>
                                    <input type="text" id="pxp-me-tag" class="pxp-input" maxlength="64" value="${escapeHTML(draftMe.tag)}" placeholder="${escapeHTML(t.tagPh)}">
                                </div>
                            </div>
                        </div>

                        <!-- MODULE 2 : AGENTS & VITRINE -->
                        <div class="pxp-edit-group">
                            <div class="pxp-eg-head">
                                <span class="pxp-eg-slash" aria-hidden="true"></span>
                                <span class="pxp-eg-title">${escapeHTML(t.secAgents)}</span>
                            </div>
                            <div class="pxp-form-grid">
                                <div class="pxp-field">
                                    <span class="pxp-label">${escapeHTML(t.avatarFeaturedLbl)}</span>
                                    <div class="pxp-ava-card-wrap" id="pxp-me-ava-wrap" style="--ava-col:${avaCardCol};">
                                        <button type="button" class="pxp-ava-card-btn" data-pxp-pick-me-avatar>
                                            <span class="pxp-ava-card-left" id="pxp-me-ava-label">${buildAvatarEditorInnerHTML(draftMe.avatar)}</span>
                                            <span class="pxp-ava-card-cta"><span>${escapeHTML(t.avatarPickAction)}</span>${ICONS.chevRight}</span>
                                        </button>
                                        <button type="button" id="pxp-me-ava-clear" class="pxp-ava-clear-btn${draftMe.avatar ? '' : ' is-hidden'}" data-pxp-clear-me-avatar aria-label="${escapeHTML(t.avatarClearAria)}" title="${escapeHTML(t.avatarClearAria)}">
                                            ${ICONS.closeSm}
                                        </button>
                                    </div>
                                </div>

                                <div class="pxp-field">
                                    <div class="pxp-label-row">
                                        <span class="pxp-label">${escapeHTML(t.squadTitle)}</span>
                                        <div class="pxp-fav-tools">
                                            ${siteFavs.length > 0 ? `
                                            <button type="button" class="pxp-swap-btn" data-pxp-import-site-favs-edit title="${escapeHTML(t.importSiteFavs)}">
                                                ${ICONS.heart}<span>${escapeHTML(t.importSiteFavs)}</span>
                                            </button>` : ''}
                                            <button type="button" id="pxp-me-swap-btn" class="pxp-swap-btn${favCount < 2 ? ' is-hidden' : ''}${meSwapActive ? ' is-active' : ''}" data-pxp-toggle-swap="me" aria-pressed="${meSwapActive ? 'true' : 'false'}">
                                                ${ICONS.swap}<span>${escapeHTML(meSwapActive ? t.swapDone : t.swapBtn)}</span>
                                            </button>
                                            <span class="pxp-fav-cnt-pill" id="pxp-me-favs-cnt">${favCount}/${MAX_FAV_AGENTS}</span>
                                        </div>
                                    </div>
                                    <div class="pxp-fav-editor-grid ${favCount === 0 ? 'is-empty' : ''}${meSwapActive ? ' is-reordering' : ''}" id="pxp-me-favs-grid">
                                        ${buildFavEditorGridHTML(draftMe.favAgents, 'me')}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- MODULE 3 : STUDIO COULEUR DE LICENCE -->
                        <div class="pxp-edit-group">
                            <div class="pxp-eg-head">
                                <span class="pxp-eg-slash" aria-hidden="true"></span>
                                <span class="pxp-eg-title">${escapeHTML(t.secStyle)}</span>
                            </div>

                            <div class="pxp-color-deck">
                                <div class="pxp-color-deck-top">
                                    <button type="button" class="pxp-auto-chip ${draftMe.accent === 'auto' ? 'is-active' : ''}" data-pxp-me-accent="auto" style="--dot-col:${autoHex};">
                                        <i aria-hidden="true"></i><span>Auto</span>
                                    </button>
                                    <button type="button" id="pxp-color-trigger" class="pxp-color-trigger${isCustomAcc ? ' is-active' : ''}${colorStudioOpen ? ' is-open' : ''}" data-pxp-toggle-color-studio aria-expanded="${colorStudioOpen ? 'true' : 'false'}">
                                        <span class="pxp-ct-swatch" id="pxp-custom-trig-swatch" style="background-color:${activeHex};"></span>
                                        <span class="pxp-ct-hex" id="pxp-custom-trig-hex">${activeHex.toUpperCase()}</span>
                                        <span class="pxp-ct-ico" aria-hidden="true">${ICONS.sliders}</span>
                                    </button>
                                </div>
                                <div class="pxp-swatch-grid">${presetSwatchesHTML}</div>
                            </div>

                            <div class="pxp-color-studio${colorStudioOpen ? ' is-open' : ''}" id="pxp-color-studio" ${colorStudioOpen ? '' : 'hidden'}>
                                <div class="pxp-cs-pad" id="pxp-cs-pad" style="--cs-hue:${hsvToHex(colorHsv.h, 1, 1)};">
                                    <span class="pxp-cs-pad-thumb" id="pxp-cs-pad-thumb" style="left:${(colorHsv.s * 100).toFixed(2)}%;top:${((1 - colorHsv.v) * 100).toFixed(2)}%;background-color:${activeHex};"></span>
                                </div>
                                <div class="pxp-cs-hue" id="pxp-cs-hue">
                                    <span class="pxp-cs-hue-thumb" id="pxp-cs-hue-thumb" style="left:${((colorHsv.h / 360) * 100).toFixed(2)}%;background-color:${hsvToHex(colorHsv.h, 1, 1)};"></span>
                                </div>
                                <div class="pxp-cs-controls">
                                    <span class="pxp-cs-preview" id="pxp-cs-preview" style="background-color:${activeHex};"></span>
                                    <label class="pxp-cs-hex-box" for="pxp-cs-hex">
                                        <span class="pxp-cs-hash" aria-hidden="true">#</span>
                                        <input type="text" id="pxp-cs-hex" class="pxp-cs-hex-inp" maxlength="6" value="${activeHex.slice(1).toUpperCase()}" aria-label="${escapeHTML(t.colorHexLbl)}" spellcheck="false" autocomplete="off">
                                    </label>
                                    ${supportsEyeDropper ? `
                                    <button type="button" id="pxp-cs-eyedropper" class="pxp-cs-icon-btn" title="${escapeHTML(t.eyedropperTitle)}" aria-label="${escapeHTML(t.eyedropperTitle)}">
                                        ${ICONS.pipette}
                                    </button>` : ''}
                                    <button type="button" class="pxp-cs-done-btn" data-pxp-toggle-color-studio>
                                        ${ICONS.check}<span>${escapeHTML(t.colorDone)}</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="pxp-form-footer${dirty ? ' is-dirty' : ''}" id="pxp-me-footer">
                            <button type="button" class="pxp-btn-danger-ghost${hasSavedProfile ? '' : ' is-hidden'}" data-pxp-reset-me>
                                ${ICONS.trash}<span>${escapeHTML(t.resetBtn)}</span>
                            </button>
                            <div class="pxp-form-footer-right">
                                <button type="button" id="pxp-me-cancel-btn" class="pxp-btn-secondary pxp-cancel-draft-btn${hasSavedProfile && dirty ? '' : ' is-hidden'}" data-pxp-discard-draft>
                                    <span>${escapeHTML(t.cancelDraftBtn)}</span>
                                </button>
                                <button type="submit" id="pxp-me-save-btn" class="pxp-btn-primary pxp-save-btn ${hasSavedProfile && !dirty ? 'is-saved' : ''}">
                                    <span class="pxp-save-ico" aria-hidden="true">${ICONS.check}</span>
                                    <span class="pxp-save-lbl">${escapeHTML(hasSavedProfile && !dirty ? t.savedBtn : t.saveBtn)}</span>
                                    <kbd class="pxp-save-kbd" aria-hidden="true">CTRL+S</kbd>
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        `;

        hydrateLicenseSplash(document.getElementById('pxp-live-license-slot'));
        bindColorStudioControls();
    }

    // Mise à jour ciblée sans détruire les <img> ni le tilt 3D pendant la frappe
    function patchLicenseDOM(slotId, entry, isLiveMe = false) {
        const slot = document.getElementById(slotId);
        if (!slot || !entry) return;
        const card = slot.querySelector('.pxp-license-card');
        if (!card) return;

        const t = T();
        const accent = resolveAccentColor(entry);
        const srv = detectServer(entry.uid);
        const uidOk = isValidUid(entry.uid);

        card.style.setProperty('--card-accent', accent);
        card.style.setProperty('--card-on-accent', getContrastInk(accent));
        if (isLiveMe) syncModalTheme();

        const wm = card.querySelector('.pxp-license-wm');
        if (wm) wm.textContent = entry.pseudo || 'PROXYQG';

        const nameEl = card.querySelector('.pxp-id-name');
        if (nameEl) {
            nameEl.textContent = entry.pseudo || t.pseudoEmpty;
            nameEl.classList.toggle('is-placeholder', !entry.pseudo);
        }

        let tagEl = card.querySelector('.pxp-id-tag');
        if (tagEl) {
            if (!isLiveMe && !entry.tag) {
                tagEl.remove();
            } else {
                tagEl.textContent = entry.tag || t.tagEmpty;
                tagEl.classList.toggle('is-empty', !entry.tag);
            }
        } else if (!isLiveMe && entry.tag) {
            const metaEl = card.querySelector('.pxp-id-meta');
            if (metaEl) {
                tagEl = document.createElement('p');
                tagEl.className = 'pxp-id-tag pxp-hero-tag';
                tagEl.textContent = entry.tag;
                metaEl.appendChild(tagEl);
            }
        }

        const badgesEl = card.querySelector('.pxp-license-badges');
        if (badgesEl) {
            badgesEl.innerHTML = `${buildRegionBadgeHTML(srv)}${buildCircleBadgeHTML(entry.circleId, accent, false)}`;
        }

        const uidValEl = card.querySelector('.pxp-uid-value');
        if (uidValEl) {
            uidValEl.textContent = uidOk ? formatUid(entry.uid) : t.uidEmpty;
            uidValEl.classList.toggle('is-empty', !uidOk);
        }

        const copyBtn = card.querySelector('[data-pxp-copy-uid]');
        if (copyBtn) {
            copyBtn.setAttribute('data-pxp-copy-uid', entry.uid || '');
            copyBtn.disabled = !uidOk;
        }

        const faeBtn = card.querySelector('.pxp-fae-btn');
        if (faeBtn) {
            faeBtn.href = zfaeUrl(entry.uid);
            faeBtn.classList.toggle('is-disabled', !uidOk);
        }

        const shareBtn = card.querySelector('[data-pxp-share-me]');
        if (shareBtn) {
            shareBtn.disabled = !(uidOk && entry.pseudo);
        }

        const expBtn = card.querySelector('[data-pxp-export-card]');
        if (expBtn) {
            expBtn.disabled = !(uidOk && entry.pseudo);
        }
    }

    function refreshLiveLicenseOnly() {
        const slot = document.getElementById('pxp-live-license-slot');
        if (!slot || !draftMe) return;
        syncModalTheme();
        slot.innerHTML = renderLicenseCardHTML(draftMe, { interactiveAvatar: true, showActions: false, enableSplash: true, animateIn: false });
        hydrateLicenseSplash(slot);
    }

    // --- VUE 2 : CARNET D'AMIS (DOSSIERS INTER-KNOT • CARTES & COMPACT) ---
    function getFilteredFriends() {
        const q = normStr(friendSearch.trim());
        const isEn = getLang() === 'en';
        return Store.friends
            .filter(f => {
                if (friendCatFilter === 'pinned' && !f.pinned) return false;
                if (friendCatFilter !== 'all' && friendCatFilter !== 'pinned' && f.category !== friendCatFilter) return false;
                if (friendRegionFilter !== 'all') {
                    const srv = detectServer(f.uid);
                    if (!srv || srv.code !== friendRegionFilter) return false;
                }
                if (q) {
                    const cat = getCategoryInfo(f.category);
                    const favNames = (f.favAgents || []).map(a => `${a} ${displayAgentName(a)}`).join(' ');
                    const hay = normStr(`${f.pseudo} ${f.uid} ${f.circleId} ${f.tag} ${displayAgentName(f.avatar)} ${isEn ? cat.en : cat.fr} ${favNames}`);
                    if (!hay.includes(q)) return false;
                }
                return true;
            })
            .sort((a, b) => {
                if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
                if (friendSort === 'alpha') {
                    return String(a.pseudo || '').localeCompare(String(b.pseudo || ''), undefined, { sensitivity: 'base' });
                }
                return (b.addedAt || 0) - (a.addedAt || 0);
            });
    }

    function buildFriendAgentTitle(ag) {
        const disp = displayAgentName(ag);
        const agObj = getAgentObj(ag);
        const role = getAgentRole(ag);
        const elem = agObj?.element ? getElementLabel(agObj.element) : '';
        const meta = [role, elem].filter(Boolean).join(' • ');
        return meta ? `${disp} — ${meta}` : disp;
    }

    function buildFriendsGridHTML(animate = false) {
        const t = T();
        const isEn = getLang() === 'en';
        const list = getFilteredFriends();

        if (Store.friends.length === 0) {
            return `
                <div class="pxp-empty">
                    <div class="pxp-empty-ico">${ICONS.users}</div>
                    <h3>${escapeHTML(t.emptyFriendsTitle)}</h3>
                    <p>${escapeHTML(t.emptyFriendsDesc)}</p>
                    <button type="button" class="pxp-btn-primary" data-pxp-open-add-friend>
                        ${ICONS.plus}<span>${escapeHTML(t.addFriendBtn)}</span>
                    </button>
                </div>`;
        }

        if (list.length === 0) {
            return `
                <div class="pxp-empty">
                    <p>${escapeHTML(t.emptyFilterDesc)}</p>
                    <button type="button" class="pxp-btn-secondary" data-pxp-reset-ffilters>
                        ${ICONS.close}<span>${escapeHTML(t.resetFiltersBtn)}</span>
                    </button>
                </div>`;
        }

        // VUE COMPACTE (LISTE TACTIQUE 1 LIGNE SUR PC)
        if (friendViewMode === 'compact') {
            return `<div class="pxp-friends-list${animate ? ' is-entering' : ''}">${list.map((f, idx) => {
                const accent = resolveAccentColor(f);
                const srv = detectServer(f.uid);
                const cat = f.category && f.category !== 'none' ? getCategoryInfo(f.category) : null;
                const avaHTML = f.avatar
                    ? `<img src="assets/Agents/${encodeURIComponent(f.avatar)}.webp" alt="${escapeHTML(displayAgentName(f.avatar))}" width="40" height="40" decoding="async">`
                    : ICONS.user;
                const favs = Array.isArray(f.favAgents) ? f.favAgents.slice(0, MAX_FAV_AGENTS) : [];
                const miniFavsHTML = favs.length > 0 ? `
                    <div class="pxp-fr-favs" aria-label="${escapeHTML(t.favAgentsShowcase)}">
                        ${favs.map(ag => {
                            const col = getAgentColor(ag);
                            const tip = `${buildFriendAgentTitle(ag)} — ${isEn ? 'Open guide' : 'Ouvrir le guide'}`;
                            return `<div class="pxp-fr-fav-item" data-pxp-open-agent="${escapeHTML(ag)}" role="button" tabindex="0" style="--el-col:${col};" title="${escapeHTML(tip)}"><img src="assets/Agents/${encodeURIComponent(ag)}.webp" alt="${escapeHTML(displayAgentName(ag))}" width="30" height="30" decoding="async"><span class="pxp-fc-fav-bar" aria-hidden="true"></span></div>`;
                        }).join('')}
                    </div>` : '';

                return `
                <article class="pxp-friend-row${f.pinned ? ' is-pinned' : ''}" style="--f-accent:${accent};--stagger:${Math.min(idx, 12)};">
                    <div class="pxp-fr-main">
                        <button type="button" class="pxp-pin-btn pxp-fr-pin ${f.pinned ? 'is-pinned' : ''}" data-pxp-pin="${escapeHTML(f.id)}" aria-label="${escapeHTML(f.pinned ? t.unpinAria : t.pinAria)}" title="${escapeHTML(f.pinned ? t.unpinAria : t.pinAria)}">
                            ${f.pinned ? ICONS.starFill : ICONS.star}
                        </button>
                        <div class="pxp-fc-ava pxp-fr-ava"><span class="pxp-fc-ava-inner">${avaHTML}</span></div>
                        <div class="pxp-fr-id">
                            <div class="pxp-fr-name-line">
                                <h3 class="pxp-fc-name" title="${escapeHTML(f.pseudo)}">${escapeHTML(f.pseudo)}</h3>
                                <div class="pxp-fc-meta">
                                    ${buildRegionBadgeHTML(srv)}
                                    ${cat ? `<span class="pxp-cat-badge" style="--cat-col:${cat.color};"><span class="pxp-cat-in"><i aria-hidden="true"></i><span>${escapeHTML(isEn ? cat.en : cat.fr)}</span></span></span>` : ''}
                                    ${buildCircleBadgeHTML(f.circleId, accent, true)}
                                </div>
                            </div>
                            ${f.tag ? `<p class="pxp-fr-tag" title="${escapeHTML(f.tag)}">${escapeHTML(f.tag)}</p>` : ''}
                        </div>
                    </div>

                    ${miniFavsHTML}

                    <div class="pxp-fr-right">
                        <button type="button" class="pxp-fc-uid pxp-fr-uid" data-pxp-copy-uid="${escapeHTML(f.uid)}" title="${escapeHTML(t.copyUid)}">
                            <span class="pxp-fc-uid-core">
                                <span class="pxp-fc-uid-lbl">UID</span>
                                <span class="pxp-fc-uid-sep" aria-hidden="true"></span>
                                <span class="pxp-fc-uid-val">${formatUid(f.uid)}</span>
                            </span>
                            <span class="pxp-fc-uid-copy" aria-hidden="true"><i>${ICONS.copy}</i></span>
                        </button>
                        <a href="${zfaeUrl(f.uid)}" target="_blank" rel="noopener noreferrer" class="pxp-fae-btn pxp-fr-fae" title="${escapeHTML(t.friendFaeBtn)}">
                            <span class="pxp-fae-btn-left">
                                <img src="assets/Icone/LogoZfae.webp" alt="" width="20" height="18" class="pxp-fae-btn-logo" style="width:20px;height:18px;">
                                <span>FAE</span>
                            </span>
                            ${ICONS.ext}
                        </a>
                        <div class="pxp-fc-seg">
                            <button type="button" class="pxp-fc-icon-btn" data-pxp-share-friend="${escapeHTML(f.id)}" aria-label="${escapeHTML(t.shareProfile)}" title="${escapeHTML(t.shareProfile)}">${ICONS.share}</button>
                            <button type="button" class="pxp-fc-icon-btn" data-pxp-edit-friend="${escapeHTML(f.id)}" aria-label="${escapeHTML(t.editFriendTitle)}" title="${escapeHTML(t.editFriendTitle)}">${ICONS.edit}</button>
                            <button type="button" class="pxp-fc-icon-btn is-del" data-pxp-del-friend="${escapeHTML(f.id)}" aria-label="${escapeHTML(t.delConfirm)}" title="${escapeHTML(t.delConfirm)}">${ICONS.trash}</button>
                        </div>
                    </div>
                </article>`;
            }).join('')}</div>`;
        }

        // VUE CARTES DOSSIER INTER-KNOT (PAR DÉFAUT — HAUTEUR NATURELLE SANS VIDE NOIR)
        return `<div class="pxp-friends-grid${animate ? ' is-entering' : ''}">${list.map((f, idx) => {
            const accent = resolveAccentColor(f);
            const srv = detectServer(f.uid);
            const cat = f.category && f.category !== 'none' ? getCategoryInfo(f.category) : null;
            const avaHTML = f.avatar
                ? `<img src="assets/Agents/${encodeURIComponent(f.avatar)}.webp" alt="${escapeHTML(displayAgentName(f.avatar))}" width="56" height="56" decoding="async">`
                : ICONS.user;

            const favs = Array.isArray(f.favAgents) ? f.favAgents.slice(0, MAX_FAV_AGENTS) : [];
            const favsHTML = favs.length > 0 ? `
                <div class="pxp-fc-favs" aria-label="${escapeHTML(t.favAgentsShowcase)}">
                    ${favs.map(ag => {
                        const col = getAgentColor(ag);
                        const tip = `${buildFriendAgentTitle(ag)} — ${isEn ? 'Open guide' : 'Ouvrir le guide'}`;
                        return `<div class="pxp-fc-fav-item" data-pxp-open-agent="${escapeHTML(ag)}" role="button" tabindex="0" style="--el-col:${col};" title="${escapeHTML(tip)}"><img src="assets/Agents/${encodeURIComponent(ag)}.webp" alt="${escapeHTML(displayAgentName(ag))}" width="48" height="48" decoding="async"><span class="pxp-fc-fav-bar" aria-hidden="true"></span></div>`;
                    }).join('')}
                </div>` : '';

            return `
            <article class="pxp-friend-card ${f.pinned ? 'is-pinned' : ''}" style="--f-accent:${accent};--stagger:${Math.min(idx, 10)};">
                <div class="pxp-fc-top">
                    <div class="pxp-fc-ava"><span class="pxp-fc-ava-inner">${avaHTML}</span></div>
                    <div class="pxp-fc-id">
                        <div class="pxp-fc-name-row">
                            <h3 class="pxp-fc-name" title="${escapeHTML(f.pseudo)}">${escapeHTML(f.pseudo)}</h3>
                            <button type="button" class="pxp-pin-btn ${f.pinned ? 'is-pinned' : ''}" data-pxp-pin="${escapeHTML(f.id)}" aria-label="${escapeHTML(f.pinned ? t.unpinAria : t.pinAria)}" title="${escapeHTML(f.pinned ? t.unpinAria : t.pinAria)}">
                                ${f.pinned ? ICONS.starFill : ICONS.star}
                            </button>
                        </div>
                        <span class="pxp-fc-bar" aria-hidden="true"></span>
                        <div class="pxp-fc-meta">
                            ${buildRegionBadgeHTML(srv)}
                            ${cat ? `<span class="pxp-cat-badge" style="--cat-col:${cat.color};"><span class="pxp-cat-in"><i aria-hidden="true"></i><span>${escapeHTML(isEn ? cat.en : cat.fr)}</span></span></span>` : ''}
                            ${buildCircleBadgeHTML(f.circleId, accent, true)}
                        </div>
                    </div>
                </div>

                <button type="button" class="pxp-fc-uid" data-pxp-copy-uid="${escapeHTML(f.uid)}" title="${escapeHTML(t.copyUid)}">
                    <span class="pxp-fc-uid-core">
                        <span class="pxp-fc-uid-lbl">UID</span>
                        <span class="pxp-fc-uid-sep" aria-hidden="true"></span>
                        <span class="pxp-fc-uid-val">${formatUid(f.uid)}</span>
                    </span>
                    <span class="pxp-fc-uid-copy" aria-hidden="true">
                        <i>${ICONS.copy}</i>
                        <span>${escapeHTML(t.copyShort)}</span>
                    </span>
                </button>

                ${f.tag ? `<p class="pxp-fc-tag">${escapeHTML(f.tag)}</p>` : ''}
                ${favsHTML}

                <div class="pxp-fc-actions">
                    <a href="${zfaeUrl(f.uid)}" target="_blank" rel="noopener noreferrer" class="pxp-fae-btn pxp-fc-fae">
                        <span class="pxp-fae-btn-left">
                            <img src="assets/Icone/LogoZfae.webp" alt="" width="22" height="20" class="pxp-fae-btn-logo" style="width:22px;height:20px;">
                            <span>${escapeHTML(t.friendFaeBtn)}</span>
                        </span>
                        ${ICONS.ext}
                    </a>
                    <div class="pxp-fc-seg">
                        <button type="button" class="pxp-fc-icon-btn" data-pxp-share-friend="${escapeHTML(f.id)}" aria-label="${escapeHTML(t.shareProfile)}" title="${escapeHTML(t.shareProfile)}">${ICONS.share}</button>
                        <button type="button" class="pxp-fc-icon-btn" data-pxp-edit-friend="${escapeHTML(f.id)}" aria-label="${escapeHTML(t.editFriendTitle)}" title="${escapeHTML(t.editFriendTitle)}">${ICONS.edit}</button>
                        <button type="button" class="pxp-fc-icon-btn is-del" data-pxp-del-friend="${escapeHTML(f.id)}" aria-label="${escapeHTML(t.delConfirm)}" title="${escapeHTML(t.delConfirm)}">${ICONS.trash}</button>
                    </div>
                </div>
            </article>`;
        }).join('')}</div>`;
    }

    function renderFriendsTab(animateCards = false) {
        const stage = document.getElementById('pxp-stage');
        if (!stage) return;
        const t = T();
        const isEn = getLang() === 'en';

        const presentCatIds = FRIEND_CATEGORIES
            .filter(c => c.id !== 'none' && Store.friends.some(f => f.category === c.id));
        const presentRegions = [...new Set(Store.friends.map(f => detectServer(f.uid)?.code).filter(Boolean))];
        const hasPinned = Store.friends.some(f => f.pinned);
        const hasFriends = Store.friends.length > 0;

        if (friendCatFilter === 'pinned' && !hasPinned) friendCatFilter = 'all';
        if (friendCatFilter !== 'all' && friendCatFilter !== 'pinned' && (presentCatIds.length <= 1 || !presentCatIds.some(c => c.id === friendCatFilter))) {
            friendCatFilter = 'all';
        }
        if (friendRegionFilter !== 'all' && (presentRegions.length <= 1 || !presentRegions.includes(friendRegionFilter))) {
            friendRegionFilter = 'all';
        }

        const catPillsHTML = presentCatIds.map(c => {
            const cnt = Store.friends.filter(f => f.category === c.id).length;
            return `<button type="button" class="pxp-fpill ${friendCatFilter === c.id ? 'is-active' : ''}" data-pxp-fcat="${c.id}" style="--pill-col:${c.color};"><i aria-hidden="true"></i><span>${escapeHTML(isEn ? c.en : c.fr)} (${cnt})</span></button>`;
        }).join('');

        const regionPillsHTML = presentRegions.length > 1
            ? `<span class="pxp-filter-sep" aria-hidden="true"></span>` + presentRegions.map(r =>
                `<button type="button" class="pxp-fpill ${friendRegionFilter === r ? 'is-active' : ''}" data-pxp-fregion="${r}">${r}</button>`
            ).join('')
            : '';

        const sortLabel = friendSort === 'alpha' ? t.sortAlpha : t.sortRecent;

        stage.innerHTML = `
            <div class="pxp-view-anim">
                <div class="pxp-friends-toolbar">
                    <div class="pxp-ft-row">
                        <div class="pxp-search-box">
                            ${ICONS.search}
                            <input type="text" id="pxp-friend-search" class="pxp-search-input" value="${escapeHTML(friendSearch)}" placeholder="${escapeHTML(t.friendsSearchPh)}" autocomplete="off">
                            <button type="button" id="pxp-friend-search-clear" class="pxp-search-clear ${friendSearch ? '' : 'is-hidden'}" aria-label="Clear">${ICONS.close}</button>
                        </div>

                        ${hasFriends ? `
                        <div class="pxp-ft-tools">
                            ${Store.friends.length >= 2 ? `
                            <button type="button" class="pxp-ft-sort-btn${friendSort === 'alpha' ? ' is-active' : ''}" id="pxp-friend-sort-btn" data-pxp-toggle-fsort title="${escapeHTML(t.sortToggleTitle)}" aria-label="${escapeHTML(t.sortToggleTitle)}">
                                ${ICONS.sort}<span>${escapeHTML(sortLabel)}</span>
                            </button>` : ''}
                            <div class="pxp-view-seg" role="group" aria-label="Affichage">
                                <button type="button" class="pxp-view-btn${friendViewMode === 'cards' ? ' is-active' : ''}" data-pxp-fview="cards" aria-pressed="${friendViewMode === 'cards' ? 'true' : 'false'}" title="${escapeHTML(t.viewCards)}" aria-label="${escapeHTML(t.viewCards)}">
                                    ${ICONS.viewCards}
                                </button>
                                <button type="button" class="pxp-view-btn${friendViewMode === 'compact' ? ' is-active' : ''}" data-pxp-fview="compact" aria-pressed="${friendViewMode === 'compact' ? 'true' : 'false'}" title="${escapeHTML(t.viewCompact)}" aria-label="${escapeHTML(t.viewCompact)}">
                                    ${ICONS.viewCompact}
                                </button>
                            </div>
                        </div>` : ''}

                        <button type="button" class="pxp-btn-primary pxp-ft-add-btn" data-pxp-open-add-friend aria-label="${escapeHTML(t.addFriendBtn)}">
                            ${ICONS.plus}<span class="pxp-add-lbl-full">${escapeHTML(t.addFriendBtn)}</span><span class="pxp-add-lbl-mob">${escapeHTML(t.addFriendShort)}</span>
                        </button>
                    </div>
                    ${(presentCatIds.length > 1 || presentRegions.length > 1 || hasPinned) ? `
                    <div class="pxp-filter-pills">
                        <button type="button" class="pxp-fpill ${friendCatFilter === 'all' && friendRegionFilter === 'all' ? 'is-active' : ''}" data-pxp-fcat="all">${escapeHTML(t.filterAll)} (${Store.friends.length})</button>
                        ${hasPinned ? `<button type="button" class="pxp-fpill ${friendCatFilter === 'pinned' ? 'is-active' : ''}" data-pxp-fcat="pinned" style="--pill-col:#facc15;">★ ${escapeHTML(t.filterPinned)}</button>` : ''}
                        ${presentCatIds.length > 1 ? catPillsHTML : ''}
                        ${regionPillsHTML}
                    </div>` : ''}
                </div>
                <div id="pxp-friends-list-slot">${buildFriendsGridHTML(animateCards)}</div>
            </div>
        `;
    }

    function refreshFriendsGridOnly() {
        const slot = document.getElementById('pxp-friends-list-slot');
        if (slot) slot.innerHTML = buildFriendsGridHTML(false);
        const clr = document.getElementById('pxp-friend-search-clear');
        if (clr) clr.classList.toggle('is-hidden', !friendSearch);
    }

    // --- SOUS-MODALES ---
    function openSubModal(type, html, isWide = false) {
        if (!subEl) return;
        openSubType = type;
        subEl.innerHTML = `<div class="pxp-sub-dialog ${isWide ? 'is-wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
        subEl.inert = false;
        subEl.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => subEl.classList.add('is-open'));
    }

    function closeSubModal(forceAll = false) {
        if (!subEl) return;
        if (!forceAll && pendingFriendReturn && (openSubType === 'avatar' || openSubType === 'favAgents')) {
            const ret = pendingFriendReturn;
            pendingFriendReturn = null;
            openFriendModal(ret.state, ret.isEdit);
            return;
        }
        if (openSubType === 'invite' && /[?&](?:p|proxy)=/.test(window.location.search)) {
            try {
                const basePath = window.location.pathname || '/';
                window.history.replaceState({}, '', basePath);
                if (!forceAll && !window.history.state?.proxyProfileOpen) {
                    window.history.pushState({ proxyProfileOpen: true }, '', basePath);
                }
            } catch (e) {}
        }
        if (activeExportUrl) {
            URL.revokeObjectURL(activeExportUrl);
            activeExportUrl = null;
        }
        swapState.friend = null;
        pendingFriendReturn = null;
        clearTimeout(pickerSearchTimer);
        openSubType = null;
        avatarTargetCallback = null;
        favPickerCallback = null;
        favPickerSelection = [];
        friendFormState = null;
        friendFormIsEdit = false;
        if (document.activeElement && subEl.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        subEl.classList.remove('is-open');
        subEl.inert = true;
        subEl.setAttribute('aria-hidden', 'true');
    }
    // 1. Sélecteur d'Avatar Agent (choix unique)
    async function openAvatarPicker(currentAvatar, onSelect) {
        await ensureAgents();
        avatarTargetCallback = onSelect;
        const t = T();
        let avQuery = '';

        const renderGrid = () => {
            const q = normStr(avQuery.trim());
            const filtered = agentsList.filter(a =>
                !q || normStr(a.name).includes(q) || normStr(displayAgentName(a.name)).includes(q)
            );
            const grid = document.getElementById('pxp-ava-grid');
            if (!grid) return;

            const noneCard = !q ? `
                <button type="button" class="pxp-ava-option ${!currentAvatar ? 'is-selected' : ''}" data-pxp-choose-ava="">
                    <span class="pxp-ava-none-box">${ICONS.user}</span>
                    <span>Proxy</span>
                </button>` : '';

            grid.innerHTML = noneCard + filtered.map(a => {
                const col = ELEM_COLORS[a.element] || '#d7f70c';
                const disp = displayAgentName(a.name);
                return `
                <button type="button" class="pxp-ava-option ${currentAvatar === a.name ? 'is-selected' : ''}" data-pxp-choose-ava="${escapeHTML(a.name)}" style="--el-col:${col};">
                    <img src="assets/Agents/${encodeURIComponent(a.name)}.webp" alt="${escapeHTML(disp)}" width="62" height="62" decoding="async">
                    <span>${escapeHTML(disp)}</span>
                </button>`;
            }).join('');
        };

        openSubModal('avatar', `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(t.avatarPickerTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <div class="pxp-sub-body custom-scrollbar">
                <div class="pxp-search-box" style="flex:none;">
                    ${ICONS.search}
                    <input type="text" id="pxp-ava-search" class="pxp-search-input" placeholder="${escapeHTML(t.avatarSearchPh)}" autocomplete="off">
                </div>
                <div class="pxp-ava-grid" id="pxp-ava-grid"></div>
            </div>
        `, true);

        renderGrid();
        const inp = document.getElementById('pxp-ava-search');
        inp?.addEventListener('input', (e) => {
            avQuery = e.target.value;
            clearTimeout(pickerSearchTimer);
            pickerSearchTimer = setTimeout(renderGrid, 80);
        });
        if (window.matchMedia('(hover: hover)').matches) setTimeout(() => inp?.focus(), 60);
    }

    // 2. Sélecteur Multi-Choix (jusqu'à 6 Agents préférés)
    async function openFavAgentsPicker(currentFavs, onConfirm) {
        await ensureAgents();
        favPickerSelection = sanitizeFavAgents(currentFavs);
        favPickerCallback = onConfirm;
        const t = T();
        const siteFavs = getSiteFavorites();
        let query = '';

        const updateCounter = () => {
            const cnt = document.getElementById('pxp-fav-pick-count');
            if (cnt) cnt.textContent = `${favPickerSelection.length} / ${MAX_FAV_AGENTS} ${t.favAgentsSelected}`;
        };

        const renderGrid = () => {
            const q = normStr(query.trim());
            const filtered = agentsList.filter(a =>
                !q || normStr(a.name).includes(q) || normStr(displayAgentName(a.name)).includes(q)
            );
            const grid = document.getElementById('pxp-fav-pick-grid');
            if (!grid) return;

            grid.innerHTML = filtered.map(a => {
                const col = ELEM_COLORS[a.element] || '#d7f70c';
                const disp = displayAgentName(a.name);
                const idx = favPickerSelection.findIndex(x => x.toLowerCase() === a.name.toLowerCase());
                const isSel = idx !== -1;
                return `
                <button type="button" class="pxp-ava-option ${isSel ? 'is-selected' : ''}" data-pxp-toggle-fav-agent="${escapeHTML(a.name)}" style="--el-col:${col};">
                    ${isSel ? `<span class="pxp-ava-order-badge">${idx + 1}</span>` : ''}
                    <img src="assets/Agents/${encodeURIComponent(a.name)}.webp" alt="${escapeHTML(disp)}" width="62" height="62" decoding="async">
                    <span>${escapeHTML(disp)}</span>
                </button>`;
            }).join('');
            updateCounter();
        };

        openSubModal('favAgents', `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(t.favAgentsPickerTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <div class="pxp-sub-body custom-scrollbar">
                <div class="pxp-search-box" style="flex:none;">
                    ${ICONS.search}
                    <input type="text" id="pxp-fav-pick-search" class="pxp-search-input" placeholder="${escapeHTML(t.avatarSearchPh)}" autocomplete="off">
                </div>
                <div class="pxp-ava-grid" id="pxp-fav-pick-grid"></div>
            </div>
            <div class="pxp-sub-foot" style="flex-wrap:wrap;">
                <span class="pxp-hint is-ok" id="pxp-fav-pick-count">${favPickerSelection.length} / ${MAX_FAV_AGENTS} ${escapeHTML(t.favAgentsSelected)}</span>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    ${siteFavs.length > 0 ? `<button type="button" class="pxp-btn-secondary" id="pxp-fav-pick-import-site">${ICONS.heart}<span>${escapeHTML(t.importSiteFavs)}</span></button>` : ''}
                    <button type="button" class="pxp-btn-secondary" id="pxp-fav-pick-clear">${escapeHTML(t.clearBtn)}</button>
                    <button type="button" class="pxp-btn-primary" id="pxp-fav-pick-done">${ICONS.check}<span>${escapeHTML(t.validateBtn)}</span></button>
                </div>
            </div>
        `, true);

        const syncSelectionUI = () => {
            const grid = document.getElementById('pxp-fav-pick-grid');
            if (!grid) return;
            grid.querySelectorAll('[data-pxp-toggle-fav-agent]').forEach(btn => {
                const name = btn.getAttribute('data-pxp-toggle-fav-agent');
                const idx = favPickerSelection.findIndex(x => x.toLowerCase() === name.toLowerCase());
                const isSel = idx !== -1;
                btn.classList.toggle('is-selected', isSel);
                let badge = btn.querySelector('.pxp-ava-order-badge');
                if (isSel) {
                    if (!badge) {
                        badge = document.createElement('span');
                        badge.className = 'pxp-ava-order-badge';
                        btn.prepend(badge);
                    }
                    badge.textContent = String(idx + 1);
                } else if (badge) {
                    badge.remove();
                }
            });
            updateCounter();
        };

        renderGrid();
        const inp = document.getElementById('pxp-fav-pick-search');
        inp?.addEventListener('input', (e) => {
            query = e.target.value;
            clearTimeout(pickerSearchTimer);
            pickerSearchTimer = setTimeout(renderGrid, 80);
        });
        document.getElementById('pxp-fav-pick-import-site')?.addEventListener('click', () => {
            favPickerSelection = siteFavs.slice(0, MAX_FAV_AGENTS);
            syncSelectionUI();
            showToast(t.importSiteFavsDone);
        });
        document.getElementById('pxp-fav-pick-clear')?.addEventListener('click', () => {
            favPickerSelection = [];
            syncSelectionUI();
        });
        document.getElementById('pxp-fav-pick-done')?.addEventListener('click', () => {
            const cb = favPickerCallback;
            const res = [...favPickerSelection];
            cb?.(res);
        });
        subEl.querySelector('#pxp-fav-pick-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-pxp-toggle-fav-agent]');
            if (!btn) return;
            const name = btn.getAttribute('data-pxp-toggle-fav-agent');
            const idx = favPickerSelection.findIndex(x => x.toLowerCase() === name.toLowerCase());
            if (idx !== -1) {
                favPickerSelection.splice(idx, 1);
            } else {
                if (favPickerSelection.length >= MAX_FAV_AGENTS) {
                    showToast(t.favAgentsMaxToast, true);
                    return;
                }
                favPickerSelection.push(name);
            }
            syncSelectionUI();
        });
        if (window.matchMedia('(hover: hover)').matches) setTimeout(() => inp?.focus(), 60);
    }

    // 3. Modale Ajouter / Modifier un Ami (avec pied fixe non coupé)
    function openFriendModal(existingFriend = null, isEditOverride = null) {
        const t = T();
        const isEn = getLang() === 'en';
        friendFormIsEdit = isEditOverride !== null ? Boolean(isEditOverride) : Boolean(existingFriend);
        friendFormState = existingFriend
            ? { ...existingFriend, favAgents: [...(existingFriend.favAgents || [])] }
            : sanitizeProfileEntry({ category: 'friend', accent: 'auto' }, true);

        const f = friendFormState;
        const uidValid = isValidUid(f.uid);
        const srv = detectServer(f.uid);
        const uidHint = f.uid.length === 0 ? t.uidHintEmpty : (uidValid ? `${srv ? srv.code + ' • ' : ''}OK` : t.uidHintBad);

        const catHTML = FRIEND_CATEGORIES.map(c => `
            <button type="button" class="pxp-cat-opt ${f.category === c.id ? 'is-active' : ''}" data-pxp-fr-cat="${c.id}" style="--cat-col:${c.color};">
                <i aria-hidden="true"></i><span>${escapeHTML(isEn ? c.en : c.fr)}</span>
            </button>`).join('');

        const fAutoHex = resolveAccentColor({ ...f, accent: 'auto' });
        const fActiveHex = resolveAccentColor(f);
        const fIsCustom = isCustomHexAccent(f.accent);
        const fSwatchesHTML = Object.entries(ACCENT_THEMES)
            .filter(([id]) => id !== 'auto')
            .map(([id, cfg]) => {
                const ink = getContrastInk(cfg.color);
                return `<button type="button" class="pxp-swatch-tile ${f.accent === id ? 'is-active' : ''}" data-pxp-fr-accent="${id}" style="--dot-col:${cfg.color};--dot-ink:${ink};" aria-label="${escapeHTML(isEn ? cfg.en : cfg.fr)}" title="${escapeHTML(isEn ? cfg.en : cfg.fr)}"><span class="pxp-sw-check" aria-hidden="true">${ICONS.check}</span></button>`;
            }).join('');
        const accentHTML = `
            <div class="pxp-color-deck">
                <div class="pxp-color-deck-top">
                    <button type="button" class="pxp-auto-chip ${f.accent === 'auto' ? 'is-active' : ''}" data-pxp-fr-accent="auto" style="--dot-col:${fAutoHex};">
                        <i aria-hidden="true"></i><span>Auto</span>
                    </button>
                    <label class="pxp-fr-custom-color${fIsCustom ? ' is-active' : ''}" id="pxp-fr-custom-wrap" title="${escapeHTML(t.customColorBtn)}">
                        <input type="color" id="pxp-fr-color-native" value="${fActiveHex}" aria-label="${escapeHTML(t.customColorBtn)}">
                        <span class="pxp-ct-swatch" id="pxp-fr-custom-sw" style="background-color:${fActiveHex};"></span>
                        <span class="pxp-ct-hex" id="pxp-fr-custom-hex">${fActiveHex.toUpperCase()}</span>
                        <span class="pxp-ct-ico" aria-hidden="true">${ICONS.sliders}</span>
                    </label>
                </div>
                <div class="pxp-swatch-grid">${fSwatchesHTML}</div>
            </div>`;

        const avaLbl = f.avatar
            ? `<img src="assets/Agents/${encodeURIComponent(f.avatar)}.webp" alt="" width="28" height="28" class="pxp-avatar-pick-thumb"><span>${escapeHTML(displayAgentName(f.avatar))}</span>`
            : `<span>${escapeHTML(t.noAvatar)}</span>`;

        const html = `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(friendFormIsEdit ? t.editFriendTitle : t.addFriendTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <form class="pxp-sub-form" id="pxp-friend-form" autocomplete="off">
                <div class="pxp-sub-body custom-scrollbar">
                    ${!friendFormIsEdit ? `
                    <div class="pxp-paste-box">
                        <input type="text" id="pxp-paste-link-inp" placeholder="${escapeHTML(t.pasteFriendPh)}">
                        <button type="button" class="pxp-fpill is-active" id="pxp-paste-link-btn">${escapeHTML(t.pasteApply)}</button>
                    </div>` : ''}

                    <div id="pxp-fr-preview-slot">${renderLicenseCardHTML(f, { interactiveAvatar: 'friend', showActions: false, compact: true, showCategory: true, hideCopyBtn: true, hideEmptyTag: true })}</div>

                    <div class="pxp-form-row-2">
                        <div class="pxp-field">
                            <label class="pxp-label" for="pxp-fr-pseudo">${escapeHTML(t.pseudoLbl)}</label>
                            <input type="text" id="pxp-fr-pseudo" class="pxp-input" maxlength="24" value="${escapeHTML(f.pseudo)}" placeholder="${escapeHTML(t.pseudoPh)}" required>
                        </div>
                        <div class="pxp-field">
                            <div class="pxp-label-row">
                                <label class="pxp-label" for="pxp-fr-circle">${escapeHTML(t.circleLbl)}</label>
                                <span class="pxp-hint">${escapeHTML(t.circleOpt)}</span>
                            </div>
                            <input type="text" id="pxp-fr-circle" inputmode="numeric" class="pxp-input is-mono" maxlength="10" value="${escapeHTML(f.circleId)}" placeholder="${escapeHTML(t.circlePh)}">
                        </div>
                    </div>

                    <div class="pxp-field">
                        <div class="pxp-label-row">
                            <label class="pxp-label" for="pxp-fr-uid">${escapeHTML(t.uidFieldLbl)}</label>
                            <span class="pxp-hint ${f.uid.length ? (uidValid ? 'is-ok' : 'is-err') : ''}" id="pxp-fr-uid-hint">${escapeHTML(uidHint)}</span>
                        </div>
                        <input type="text" id="pxp-fr-uid" inputmode="numeric" class="pxp-input is-mono ${f.uid.length ? (uidValid ? 'is-valid' : 'is-invalid') : ''}" maxlength="80" value="${escapeHTML(f.uid)}" placeholder="${escapeHTML(t.uidPh)}" required>
                    </div>

                    <div class="pxp-field">
                        <span class="pxp-label">${escapeHTML(t.avatarLbl)}</span>
                        <button type="button" class="pxp-avatar-pick-btn" data-pxp-pick-fr-avatar>
                            <span class="pxp-avatar-pick-left" id="pxp-fr-ava-label">${avaLbl}</span>
                            ${ICONS.chevRight}
                        </button>
                    </div>

                    <div class="pxp-field">
                        <div class="pxp-label-row">
                            <span class="pxp-label">${escapeHTML(t.favAgentsLbl)}</span>
                            <div class="pxp-fav-tools">
                                <button type="button" id="pxp-fr-swap-btn" class="pxp-swap-btn${(f.favAgents || []).length < 2 ? ' is-hidden' : ''}" data-pxp-toggle-swap="friend" aria-pressed="false">
                                    ${ICONS.swap}<span>${escapeHTML(t.swapBtn)}</span>
                                </button>
                                <span class="pxp-hint" id="pxp-fr-favs-cnt">${(f.favAgents || []).length}/${MAX_FAV_AGENTS}</span>
                            </div>
                        </div>
                        <div class="pxp-fav-editor-grid ${(f.favAgents || []).length === 0 ? 'is-empty' : ''}" id="pxp-fr-favs-grid">
                            ${buildFavEditorGridHTML(f.favAgents, 'friend')}
                        </div>
                    </div>

                    <div class="pxp-field">
                        <span class="pxp-label">${escapeHTML(t.categoryLbl)}</span>
                        <div class="pxp-cat-grid">${catHTML}</div>
                    </div>

                    <div class="pxp-field">
                        <label class="pxp-label" for="pxp-fr-tag">${escapeHTML(t.tagLbl)}</label>
                        <input type="text" id="pxp-fr-tag" class="pxp-input" maxlength="64" value="${escapeHTML(f.tag)}" placeholder="${escapeHTML(t.tagPh)}">
                    </div>

                    <div class="pxp-field">
                        <span class="pxp-label">${escapeHTML(t.accentLbl)}</span>
                        ${accentHTML}
                    </div>
                </div>

                <div class="pxp-sub-foot">
                    <button type="button" class="pxp-btn-secondary" data-pxp-close-sub>${escapeHTML(t.inviteIgnore)}</button>
                    <button type="submit" class="pxp-btn-primary">${ICONS.check}<span>${escapeHTML(t.saveBtn)}</span></button>
                </div>
            </form>`;

        openSubModal('friend', html, false);
        bindFriendFormInputs();
    }

    function refreshFriendPreviewOnly() {
        const slot = document.getElementById('pxp-fr-preview-slot');
        if (slot && friendFormState) {
            slot.innerHTML = renderLicenseCardHTML(friendFormState, { interactiveAvatar: 'friend', showActions: false, compact: true, showCategory: true, hideCopyBtn: true, hideEmptyTag: true });
        }
    }
    function bindFriendFormInputs() {
        const form = document.getElementById('pxp-friend-form');
        if (!form || !friendFormState) return;
        const t = T();

        const applyPasteImport = (rawVal, silentFail = false) => {
            const parsed = parseSharedFriendCode(rawVal);
            if (!parsed) {
                if (!silentFail) showToast(t.pasteBad, true);
                return;
            }
            const autoCat = (Store.me.circleId && parsed.circleId && Store.me.circleId === parsed.circleId) ? 'circle' : 'friend';
            const merged = { ...friendFormState, ...parsed, id: friendFormState.id, category: autoCat };
            openFriendModal(merged, false);
            showToast(t.pasteOk);
        };

        const pasteInp = document.getElementById('pxp-paste-link-inp');
        document.getElementById('pxp-paste-link-btn')?.addEventListener('click', () => {
            applyPasteImport(pasteInp?.value || '', false);
        });
        pasteInp?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                applyPasteImport(pasteInp.value, false);
            }
        });
        pasteInp?.addEventListener('paste', (e) => {
            const text = e.clipboardData?.getData('text') || '';
            if (text && parseSharedFriendCode(text)) {
                e.preventDefault();
                applyPasteImport(text, true);
            }
        });

        document.getElementById('pxp-fr-pseudo')?.addEventListener('input', (e) => {
            friendFormState.pseudo = e.target.value.slice(0, 24);
            patchLicenseDOM('pxp-fr-preview-slot', friendFormState, false);
        });
        document.getElementById('pxp-fr-circle')?.addEventListener('input', (e) => {
            const clean = sanitizeCircleId(e.target.value);
            e.target.value = clean;
            friendFormState.circleId = clean;
            patchLicenseDOM('pxp-fr-preview-slot', friendFormState, false);
        });
        document.getElementById('pxp-fr-uid')?.addEventListener('input', (e) => {
            const clean = extractUidFromInput(e.target.value);
            e.target.value = clean;
            friendFormState.uid = clean;
            const ok = isValidUid(clean);
            const srv = detectServer(clean);
            e.target.classList.toggle('is-valid', clean.length > 0 && ok);
            e.target.classList.toggle('is-invalid', clean.length > 0 && !ok);
            const h = document.getElementById('pxp-fr-uid-hint');
            if (h) {
                h.textContent = clean.length === 0 ? t.uidHintEmpty : (ok ? `${srv ? srv.code + ' • ' : ''}OK` : t.uidHintBad);
                h.className = `pxp-hint ${clean.length === 0 ? '' : (ok ? 'is-ok' : 'is-err')}`;
            }
            patchLicenseDOM('pxp-fr-preview-slot', friendFormState, false);
        });
        document.getElementById('pxp-fr-tag')?.addEventListener('input', (e) => {
            friendFormState.tag = e.target.value.slice(0, 64);
            patchLicenseDOM('pxp-fr-preview-slot', friendFormState, false);
        });
        document.getElementById('pxp-fr-color-native')?.addEventListener('input', (e) => {
            const hex = normalizeHexColor(e.target.value);
            if (!hex) return;
            friendFormState.accent = hex;
            subEl.querySelectorAll('[data-pxp-fr-accent]').forEach(b => b.classList.remove('is-active'));
            const wrap = document.getElementById('pxp-fr-custom-wrap');
            const sw = document.getElementById('pxp-fr-custom-sw');
            const hx = document.getElementById('pxp-fr-custom-hex');
            if (wrap) wrap.classList.add('is-active');
            if (sw) sw.style.backgroundColor = hex;
            if (hx) hx.textContent = hex.toUpperCase();
            patchLicenseDOM('pxp-fr-preview-slot', friendFormState, false);
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const cleanFriend = sanitizeProfileEntry(friendFormState, true);
            if (!cleanFriend.pseudo || !isValidUid(cleanFriend.uid)) {
                showToast(t.needPseudoUid, true);
                return;
            }
            const dupIdx = Store.friends.findIndex(x => x.uid === cleanFriend.uid && x.id !== cleanFriend.id);
            if (dupIdx !== -1) {
                showToast(t.friendDupUid, true);
                return;
            }
            const idx = Store.friends.findIndex(x => x.id === cleanFriend.id);
            if (idx !== -1) {
                Store.friends[idx] = { ...Store.friends[idx], ...cleanFriend };
                showToast(t.friendUpdated);
            } else {
                Store.friends.unshift(cleanFriend);
                showToast(t.friendSaved);
            }
            saveStore(Store);
            closeSubModal();
            syncTopbarLabels();
            if (activeTab === 'friends') renderFriendsTab();
        });
    }

    // 4. Modale d'Invitation entrante (?proxy=...)
    function openInviteModal(code) {
        const friend = parseSharedFriendCode(code);
        const t = T();
        const isEn = getLang() === 'en';
        if (!friend) {
            showToast(t.pasteBad, true);
            return;
        }
        const isSelf = Store.me.uid && Store.me.uid === friend.uid;
        const existingIdx = Store.friends.findIndex(f => f.uid === friend.uid);
        const exists = existingIdx !== -1;

        let chosenCat = exists
            ? Store.friends[existingIdx].category
            : ((Store.me.circleId && friend.circleId && Store.me.circleId === friend.circleId) ? 'circle' : 'friend');

        const infoMsg = isSelf ? t.inviteSelfMsg : (exists ? t.inviteExistsMsg : t.inviteNewMsg);
        const acceptLabel = exists ? t.inviteUpdate : (isSelf ? t.inviteAddAnyway : t.inviteAdd);
        const catPillsHTML = `
            <div class="pxp-field">
                <span class="pxp-label">${escapeHTML(t.inviteCatLbl)}</span>
                <div class="pxp-cat-grid">
                    ${FRIEND_CATEGORIES.map(c => `
                        <button type="button" class="pxp-cat-opt ${chosenCat === c.id ? 'is-active' : ''}" data-pxp-inv-cat="${c.id}" style="--cat-col:${c.color};">
                            <i aria-hidden="true"></i><span>${escapeHTML(isEn ? c.en : c.fr)}</span>
                        </button>`).join('')}
                </div>
            </div>`;

        openSubModal('invite', `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(t.inviteTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <div class="pxp-sub-body custom-scrollbar">
                ${renderLicenseCardHTML(friend, { interactiveAvatar: false, showActions: false, hideEmptyTag: true })}
                <p class="pxp-invite-note${isSelf ? ' is-warn' : ''}">${escapeHTML(infoMsg)}</p>
                ${catPillsHTML}
            </div>
            <div class="pxp-sub-foot pxp-invite-foot">
                <button type="button" class="pxp-btn-primary" id="pxp-accept-invite">
                    ${exists ? ICONS.check : ICONS.plus}<span>${escapeHTML(acceptLabel)}</span>
                </button>
                <a href="${zfaeUrl(friend.uid)}" target="_blank" rel="noopener noreferrer" class="pxp-fae-btn">
                    <span class="pxp-fae-btn-left">
                        <img src="assets/Icone/LogoZfae.webp" alt="" width="24" height="22" class="pxp-fae-btn-logo">
                        <span>${escapeHTML(t.inviteViewFae)}</span>
                    </span>
                    ${ICONS.ext}
                </a>
            </div>
        `, false);

        subEl.querySelectorAll('[data-pxp-inv-cat]').forEach(btn => {
            btn.addEventListener('click', () => {
                chosenCat = sanitizeCategory(btn.getAttribute('data-pxp-inv-cat'));
                subEl.querySelectorAll('[data-pxp-inv-cat]').forEach(b => b.classList.toggle('is-active', b === btn));
            });
        });

        document.getElementById('pxp-accept-invite')?.addEventListener('click', () => {
            if (exists) {
                Store.friends[existingIdx] = {
                    ...Store.friends[existingIdx],
                    pseudo: friend.pseudo,
                    avatar: friend.avatar,
                    tag: friend.tag,
                    circleId: friend.circleId,
                    favAgents: friend.favAgents,
                    accent: friend.accent,
                    category: chosenCat
                };
                showToast(t.inviteUpdatedToast.replace('{name}', friend.pseudo));
            } else {
                Store.friends.unshift({ ...friend, category: chosenCat });
                showToast(t.inviteAddedToast.replace('{name}', friend.pseudo));
            }
            friendSearch = '';
            friendCatFilter = 'all';
            friendRegionFilter = 'all';
            saveStore(Store);
            closeSubModal();
            activeTab = 'friends';
            syncTopbarLabels();
            renderFriendsTab(true);
        });
    }

    // 5. Modale Transfert / Sauvegarde PC ↔ Mobile
    function openBackupModal() {
        const t = T();
        const code = encodePayload(Store);

        openSubModal('backup', `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(t.backupTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <div class="pxp-sub-body custom-scrollbar">
                <p style="margin:0;font-size:12.5px;color:#9ca3af;line-height:1.55;">${escapeHTML(t.backupDesc)}</p>
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button type="button" class="pxp-btn-primary" id="pxp-bk-copy" style="flex:1;">${ICONS.copy}<span>${escapeHTML(t.backupCopy)}</span></button>
                    <button type="button" class="pxp-btn-secondary" id="pxp-bk-dl" style="flex:1;">${escapeHTML(t.backupDownload)}</button>
                </div>

                <div class="pxp-field" style="padding-top:12px;border-top:1px solid #1e2132;">
                    <label class="pxp-label" for="pxp-bk-input">${escapeHTML(t.backupImportLbl)}</label>
                    <textarea id="pxp-bk-input" class="pxp-textarea" placeholder="${escapeHTML(t.backupImportPh)}"></textarea>
                    <input type="file" id="pxp-bk-file" accept=".json,application/json" style="display:none;">
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="pxp-btn-primary" id="pxp-bk-merge" style="flex:1;">${escapeHTML(t.backupMerge)}</button>
                    <button type="button" class="pxp-btn-secondary" id="pxp-bk-replace">${escapeHTML(t.backupReplace)}</button>
                    <button type="button" class="pxp-btn-secondary" id="pxp-bk-file-btn">${escapeHTML(t.backupFileBtn)}</button>
                </div>
            </div>
        `, false);

        const applyImport = (raw, mode) => {
            let parsed = decodePayload(raw);
            if (!parsed) {
                try { parsed = JSON.parse(String(raw || '').trim()); } catch (e) {}
            }
            if (!parsed || typeof parsed !== 'object' || (!parsed.me && !Array.isArray(parsed.friends))) {
                showToast(t.backupError, true);
                return;
            }
            const incomingMe = sanitizeProfileEntry(parsed.me, false);
            const incomingFriends = Array.isArray(parsed.friends)
                ? parsed.friends.map(f => sanitizeProfileEntry(f, true)).filter(f => f.pseudo && isValidUid(f.uid))
                : [];

            if (mode === 'replace') {
                Store.me = incomingMe;
                Store.friends = incomingFriends;
            } else {
                if (!isValidUid(Store.me.uid) && isValidUid(incomingMe.uid)) {
                    Store.me = incomingMe;
                }
                const byUid = new Map(Store.friends.map(f => [f.uid, f]));
                incomingFriends.forEach(f => {
                    if (byUid.has(f.uid)) {
                        byUid.set(f.uid, { ...byUid.get(f.uid), ...f, id: byUid.get(f.uid).id });
                    } else {
                        byUid.set(f.uid, f);
                    }
                });
                Store.friends = [...byUid.values()];
            }
            draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
            profileEditMode = !hasConfiguredProfile(Store.me);
            saveStore(Store);
            closeSubModal();
            syncTopbarLabels();
            if (activeTab === 'profile') renderProfileTab(false);
            else renderFriendsTab(false);
            showToast(t.backupImported);
        };

        document.getElementById('pxp-bk-copy')?.addEventListener('click', () => {
            copyText(code, () => showToast(t.backupCopied));
        });
        document.getElementById('pxp-bk-dl')?.addEventListener('click', () => {
            const blob = new Blob([JSON.stringify(Store, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ProxyQG_Profile_${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
        document.getElementById('pxp-bk-merge')?.addEventListener('click', () => {
            applyImport(document.getElementById('pxp-bk-input')?.value, 'merge');
        });
        document.getElementById('pxp-bk-replace')?.addEventListener('click', () => {
            applyImport(document.getElementById('pxp-bk-input')?.value, 'replace');
        });
        const fileInp = document.getElementById('pxp-bk-file');
        document.getElementById('pxp-bk-file-btn')?.addEventListener('click', () => fileInp?.click());
        fileInp?.addEventListener('change', (ev) => {
            const file = ev.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const ta = document.getElementById('pxp-bk-input');
                if (ta) ta.value = String(reader.result || '');
                applyImport(reader.result, 'merge');
            };
            reader.readAsText(file);
            ev.target.value = '';
        });
    }

    // 5bis. Hub de Partage (Message Discord propre, Lien /p/, Carte PNG & Partage natif)
    function openShareModal(entry) {
        const t = T();
        const url = buildShareUrl(entry);
        const discordMsg = buildDiscordMessage(entry);
        const srv = detectServer(entry.uid);
        const accent = resolveAccentColor(entry);
        const canNativeShare = typeof navigator.share === 'function';

        openSubModal('share', `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(t.shareModalTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <div class="pxp-sub-body custom-scrollbar">
                <div class="pxp-share-preview" style="--sp-accent:${accent};">
                    <span class="pxp-share-prev-lbl">${escapeHTML(t.sharePreviewLbl)}</span>
                    <div class="pxp-dc-msg">
                        <div class="pxp-dc-line">
                            <strong>${escapeHTML(entry.pseudo)}</strong>
                            ${srv ? `<code>${escapeHTML(srv.code)}</code>` : ''}
                            <span>UID</span>
                            <code>${escapeHTML(formatUid(entry.uid))}</code>
                            ${entry.circleId ? `<code>#${escapeHTML(entry.circleId)}</code>` : ''}
                        </div>
                        <div class="pxp-dc-links">
                            <span class="is-link">${escapeHTML(t.shareDiscordLinkLbl)}</span>
                            <span>•</span>
                            <span class="is-link">${escapeHTML(t.shareDiscordFaeLbl)}</span>
                        </div>
                        <div class="pxp-dc-embed">
                            <span class="pxp-dc-embed-site">${getLang() === 'en' ? 'ProxyQG — Inter-Knot ZZZ' : 'ProxyQG — Inter-Nœud ZZZ'}</span>
                            <span class="pxp-dc-embed-title">${getLang() === 'en' ? 'ZZZ Proxy License — Player Card &amp; Squad' : 'Licence Proxy ZZZ — Carte Joueur &amp; Escouade'}</span>
                            <span class="pxp-dc-embed-desc">${escapeHTML(t.inviteNewMsg)}</span>
                        </div>
                    </div>
                </div>

                <div class="pxp-share-grid">
                    <button type="button" class="pxp-share-opt is-primary" id="pxp-sh-discord">
                        <span class="pxp-sh-ico">${ICONS.share}</span>
                        <span class="pxp-sh-copy">
                            <strong>${escapeHTML(t.shareDiscordBtn)}</strong>
                            <small>${escapeHTML(t.shareDiscordSub)}</small>
                        </span>
                        ${ICONS.copy}
                    </button>
                    <button type="button" class="pxp-share-opt" id="pxp-sh-link">
                        <span class="pxp-sh-ico">${ICONS.link}</span>
                        <span class="pxp-sh-copy">
                            <strong>${escapeHTML(t.shareLinkBtn)}</strong>
                            <small>${escapeHTML(t.shareLinkSub)}</small>
                        </span>
                        ${ICONS.copy}
                    </button>
                    <button type="button" class="pxp-share-opt" id="pxp-sh-png">
                        <span class="pxp-sh-ico">${ICONS.image}</span>
                        <span class="pxp-sh-copy">
                            <strong>${escapeHTML(t.sharePngBtn)}</strong>
                            <small>${escapeHTML(t.sharePngSub)}</small>
                        </span>
                        ${ICONS.chevRight}
                    </button>
                    ${canNativeShare ? `
                    <button type="button" class="pxp-share-opt" id="pxp-sh-native">
                        <span class="pxp-sh-ico">${ICONS.ext}</span>
                        <span class="pxp-sh-copy">
                            <strong>${escapeHTML(t.shareNativeBtn)}</strong>
                            <small>${escapeHTML(t.shareNativeSub)}</small>
                        </span>
                        ${ICONS.chevRight}
                    </button>` : ''}
                </div>
            </div>
        `, false);

        document.getElementById('pxp-sh-discord')?.addEventListener('click', () => {
            copyText(discordMsg, () => {
                showToast(t.shareDiscordCopied);
                closeSubModal();
            });
        });
        document.getElementById('pxp-sh-link')?.addEventListener('click', () => {
            copyText(url, () => {
                showToast(t.shareCopiedToast);
                closeSubModal();
            });
        });
        document.getElementById('pxp-sh-png')?.addEventListener('click', () => {
            openExportCardModal(entry);
        });
        document.getElementById('pxp-sh-native')?.addEventListener('click', () => {
            navigator.share({
                title: `${entry.pseudo} — ProxyQG ZZZ`,
                text: `${entry.pseudo}${srv ? ' (' + srv.code + ')' : ''} • UID ${formatUid(entry.uid)}`,
                url
            }).catch(() => {});
        });
    }

    // 6. Modale Export Carte Collector HD en PNG (module lazy profile-export.js)
    async function openExportCardModal(entry) {
        const t = T();
        if (activeExportUrl) {
            URL.revokeObjectURL(activeExportUrl);
            activeExportUrl = null;
        }

        openSubModal('export', `
            <div class="pxp-sub-head">
                <h3 class="pxp-sub-title">${escapeHTML(t.exportModalTitle)}</h3>
                <button type="button" class="pxp-sub-close" data-pxp-close-sub aria-label="Close">${ICONS.close}</button>
            </div>
            <div class="pxp-sub-body custom-scrollbar">
                <div class="pxp-export-stage" id="pxp-export-stage">
                    <span class="pxp-export-loader">${escapeHTML(t.exportLoading)}</span>
                </div>
            </div>
            <div class="pxp-sub-foot" style="flex-wrap:wrap;">
                <button type="button" class="pxp-btn-primary" id="pxp-exp-copy" style="flex:1;" disabled>${ICONS.copy}<span>${escapeHTML(t.exportCopyImg)}</span></button>
                <button type="button" class="pxp-btn-secondary" id="pxp-exp-dl" style="flex:1;" disabled>${ICONS.download}<span>${escapeHTML(t.exportDownload)}</span></button>
                <button type="button" class="pxp-btn-secondary is-hidden" id="pxp-exp-share" style="flex:1;" disabled>${ICONS.share}<span>${escapeHTML(t.exportShareImg)}</span></button>
            </div>
        `, true);

        try {
            await ensureExportModule();
            if (openSubType !== 'export') return;

            const favsPayload = (entry.favAgents || []).slice(0, MAX_FAV_AGENTS).map(ag => {
                const agObj = getAgentObj(ag);
                const elem = agObj?.element ? getElementLabel(agObj.element) : '';
                const elemIcon = agObj?.element ? getElementIconSrc(agObj.element) : '';
                const role = getAgentRole(ag);
                const roleIcon = role ? getAgentRoleIconSrc(ag) : '';
                const faction = getAgentFaction(ag);
                const factionIcon = faction ? getAgentFactionIconSrc(ag) : '';
                return {
                    name: ag,
                    display: displayAgentName(ag),
                    color: getAgentColor(ag),
                    element: elem,
                    elementIcon: elemIcon,
                    role,
                    roleIcon,
                    faction,
                    factionIcon
                };
            });

            const featObj = entry.avatar ? getAgentObj(entry.avatar) : null;
            const featuredAgent = entry.avatar ? {
                name: entry.avatar,
                display: displayAgentName(entry.avatar),
                color: getAgentColor(entry.avatar),
                element: featObj?.element ? getElementLabel(featObj.element) : '',
                elementIcon: featObj?.element ? getElementIconSrc(featObj.element) : '',
                role: getAgentRole(entry.avatar),
                roleIcon: getAgentRole(entry.avatar) ? getAgentRoleIconSrc(entry.avatar) : '',
                faction: getAgentFaction(entry.avatar),
                factionIcon: getAgentFactionIconSrc(entry.avatar)
            } : null;

            const { blob, width, height } = await window.__renderProxyLicensePNG({
                pseudo: entry.pseudo,
                uid: entry.uid,
                formattedUid: formatUid(entry.uid),
                region: detectServer(entry.uid),
                circleId: entry.circleId,
                tag: entry.tag,
                avatar: entry.avatar,
                featuredAgent,
                accent: resolveAccentColor(entry),
                favAgents: favsPayload,
                labels: {
                    kicker: t.licenseKicker,
                    circlePrefix: t.circlePrefix,
                    uidLabel: t.uidLabel,
                    favTitle: t.squadTitle
                }
            });

            if (openSubType !== 'export') return;
            activeExportUrl = URL.createObjectURL(blob);

            const stage = document.getElementById('pxp-export-stage');
            if (stage) {
                stage.innerHTML = `<img src="${activeExportUrl}" alt="${escapeHTML(entry.pseudo)}" width="${width}" height="${height}" class="pxp-export-preview-img">`;
            }

            const copyBtn = document.getElementById('pxp-exp-copy');
            const dlBtn = document.getElementById('pxp-exp-dl');
            if (copyBtn) {
                copyBtn.disabled = false;
                copyBtn.addEventListener('click', () => {
                    if (navigator.clipboard && navigator.clipboard.write && typeof window.ClipboardItem !== 'undefined') {
                        navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })])
                            .then(() => showToast(t.exportImgCopied))
                            .catch(() => showToast(t.exportCopyFallback, true));
                    } else {
                        showToast(t.exportCopyFallback, true);
                    }
                });
            }
            if (dlBtn) {
                dlBtn.disabled = false;
                dlBtn.addEventListener('click', () => {
                    const safeName = (entry.pseudo || 'Proxy').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 20) || 'Proxy';
                    const a = document.createElement('a');
                    a.href = activeExportUrl;
                    a.download = `ProxyQG_License_${safeName}.png`;
                    a.click();
                });
            }
            const shareImgBtn = document.getElementById('pxp-exp-share');
            if (shareImgBtn && typeof navigator.share === 'function' && typeof File === 'function') {
                const safeName = (entry.pseudo || 'Proxy').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 20) || 'Proxy';
                const pngFile = new File([blob], `ProxyQG_License_${safeName}.png`, { type: 'image/png' });
                if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [pngFile] })) {
                    shareImgBtn.classList.remove('is-hidden');
                    shareImgBtn.disabled = false;
                    shareImgBtn.addEventListener('click', () => {
                        navigator.share({
                            title: `${entry.pseudo} — ProxyQG`,
                            text: buildDiscordMessage(entry),
                            files: [pngFile]
                        }).catch(() => {});
                    });
                }
            }
        } catch (err) {
            if (openSubType !== 'export') return;
            const msg = err?.message === 'TAINTED_CANVAS' ? t.exportTaintedErr : t.exportGenErr;
            showToast(msg, true);
            closeSubModal();
        }
    }

    // --- ÉVÉNEMENTS DÉLÉGUÉS ---
    function bindGlobalEvents() {
        // Fallback silencieux si un logo de faction ou d'élément est manquant
        modalEl.addEventListener('error', (e) => {
            const img = e.target;
            if (!img || img.tagName !== 'IMG') return;
            if (img.classList.contains('pxp-faction-ico')) {
                if (!img.dataset.pxpFb) {
                    img.dataset.pxpFb = '1';
                    img.src = 'assets/Faction/unknown.webp';
                } else {
                    img.style.display = 'none';
                }
            } else if (img.classList.contains('pxp-elem-ico') || img.classList.contains('pxp-role-ico')) {
                img.style.display = 'none';
            }
        }, true);

        let pressOnBackdrop = false;
        modalEl.addEventListener('pointerdown', (e) => { pressOnBackdrop = e.target === subEl; });
        modalEl.addEventListener('click', (e) => {
            const t = T();

            if ((e.target === subEl && pressOnBackdrop) || e.target.closest('[data-pxp-close-sub]')) {
                closeSubModal();
                return;
            }

            if (e.target.closest('#pxp-close-btn')) {
                closeProfileModal(false);
                return;
            }

            if (e.target.closest('[data-pxp-open-backup]')) {
                openBackupModal();
                return;
            }

            const tabBtn = e.target.closest('[data-pxp-tab]');
            if (tabBtn) {
                const next = tabBtn.getAttribute('data-pxp-tab');
                if (next && next !== activeTab) {
                    swapState.me = null;
                    swapState.vitrine = null;
                    activeTab = next;
                    syncTopbarLabels();
                    if (activeTab === 'profile') renderProfileTab(false);
                    else renderFriendsTab(false);
                    const sc = document.getElementById('pxp-scroll');
                    if (sc) sc.scrollTop = 0;
                    document.getElementById('pxp-topbar')?.classList.remove('is-scrolled');
                }
                return;
            }

            // Basculer entre Vitrine Widescreen et Mode Édition
            if (e.target.closest('[data-pxp-enter-edit]')) {
                draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                swapState.vitrine = null;
                swapState.me = null;
                colorStudioOpen = false;
                profileEditMode = true;
                renderProfileTab(false);
                const sc = document.getElementById('pxp-scroll');
                if (sc) sc.scrollTop = 0;
                return;
            }

            if (e.target.closest('[data-pxp-exit-edit]')) {
                draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                swapState.me = null;
                colorStudioOpen = false;
                profileEditMode = false;
                renderProfileTab(false);
                const sc = document.getElementById('pxp-scroll');
                if (sc) sc.scrollTop = 0;
                return;
            }

            // Annuler les modifications du brouillon en cours (reste en Mode Édition)
            if (e.target.closest('[data-pxp-discard-draft]')) {
                draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                swapState.me = null;
                colorStudioOpen = false;
                renderProfileTab(false);
                return;
            }

            // Ouvrir / Fermer le Studio Couleur HSV
            if (e.target.closest('[data-pxp-toggle-color-studio]')) {
                colorStudioOpen = !colorStudioOpen;
                const studio = document.getElementById('pxp-color-studio');
                const trig = document.getElementById('pxp-color-trigger');
                if (studio) {
                    studio.hidden = !colorStudioOpen;
                    studio.classList.toggle('is-open', colorStudioOpen);
                }
                if (trig) {
                    trig.classList.toggle('is-open', colorStudioOpen);
                    trig.setAttribute('aria-expanded', colorStudioOpen ? 'true' : 'false');
                }
                if (colorStudioOpen) syncColorStudioUI(resolveAccentColor(draftMe || Store.me));
                return;
            }

            // Importer les Favoris ♥ du site directement dans le brouillon Mode Édition
            if (e.target.closest('[data-pxp-import-site-favs-edit]')) {
                const favs = getSiteFavorites();
                if (favs.length > 0 && draftMe) {
                    draftMe.favAgents = favs.slice(0, MAX_FAV_AGENTS);
                    swapState.me = null;
                    refreshFavEditorUI('me');
                    refreshLiveLicenseOnly();
                    syncProfileSaveBtn();
                    showToast(t.importSiteFavsDone);
                }
                return;
            }

            // Retirer l'avatar directement depuis la carte sélecteur en Mode Édition
            if (e.target.closest('[data-pxp-clear-me-avatar]')) {
                if (!draftMe) draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                draftMe.avatar = '';
                const lbl = document.getElementById('pxp-me-ava-label');
                if (lbl) lbl.innerHTML = buildAvatarEditorInnerHTML('');
                document.getElementById('pxp-me-ava-wrap')?.style.setProperty('--ava-col', 'var(--pxp-accent)');
                document.getElementById('pxp-me-ava-clear')?.classList.add('is-hidden');
                const autoDot = modalEl.querySelector('[data-pxp-me-accent="auto"]');
                if (autoDot) autoDot.style.setProperty('--dot-col', resolveAccentColor({ ...draftMe, accent: 'auto' }));
                if (draftMe.accent === 'auto') syncColorStudioUI(resolveAccentColor(draftMe));
                refreshLiveLicenseOnly();
                syncProfileSaveBtn();
                return;
            }

            // Copier le lien court depuis la barre inférieure de la Vitrine
            const qLinkBtn = e.target.closest('[data-pxp-copy-quicklink]');
            if (qLinkBtn) {
                const url = qLinkBtn.getAttribute('data-pxp-copy-quicklink');
                if (url) {
                    copyText(url, () => {
                        qLinkBtn.classList.add('is-copied');
                        const ico = qLinkBtn.querySelector('.pxp-qlink-copy i');
                        const lbl = qLinkBtn.querySelector('.pxp-qlink-copy span');
                        if (ico) ico.innerHTML = ICONS.check;
                        if (lbl) lbl.textContent = t.copied;
                        showToast(t.shareCopiedToast);
                        setTimeout(() => {
                            qLinkBtn.classList.remove('is-copied');
                            if (ico && ico.isConnected) ico.innerHTML = ICONS.copy;
                            if (lbl && lbl.isConnected) lbl.textContent = t.quickLinkOnly;
                        }, 1400);
                    });
                }
                return;
            }

            // Copier le message Discord formaté depuis la barre inférieure de la Vitrine
            if (e.target.closest('[data-pxp-copy-quickdiscord]')) {
                const src = sanitizeProfileEntry(Store.me, false);
                if (src.pseudo && isValidUid(src.uid)) {
                    copyText(buildDiscordMessage(src), () => showToast(t.shareDiscordCopied));
                }
                return;
            }

            // Importer directement les Favoris ♥ du site depuis l'état vide du Top 6 Vitrine
            if (e.target.closest('[data-pxp-import-site-favs-direct]')) {
                const favs = getSiteFavorites();
                if (favs.length > 0) {
                    Store.me.favAgents = favs.slice(0, MAX_FAV_AGENTS);
                    draftMe = { ...Store.me, favAgents: [...Store.me.favAgents] };
                    saveStore(Store);
                    refreshVitrineSquadAndLink();
                    showToast(t.importSiteFavsDone);
                }
                return;
            }

            // Copier un UID (feedback visuel icône ✓ sans décalage)
            const copyBtn = e.target.closest('[data-pxp-copy-uid]');
            if (copyBtn && !copyBtn.disabled) {
                const uid = sanitizeUid(copyBtn.getAttribute('data-pxp-copy-uid'));
                if (!uid) return;
                copyText(uid, () => {
                    copyBtn.classList.add('is-copied');
                    const isIconBtn = copyBtn.classList.contains('pxp-copy-uid-btn') || copyBtn.classList.contains('pxp-fc-uid');
                    const oldSvg = isIconBtn ? copyBtn.querySelector('svg') : null;
                    if (oldSvg && !copyBtn.dataset.pxpSwapped) {
                        copyBtn.dataset.pxpSwapped = '1';
                        oldSvg.outerHTML = ICONS.check;
                    }
                    showToast(`UID ${uid} — ${t.copied}`);
                    setTimeout(() => {
                        copyBtn.classList.remove('is-copied');
                        if (copyBtn.isConnected && copyBtn.dataset.pxpSwapped) {
                            delete copyBtn.dataset.pxpSwapped;
                            const curSvg = copyBtn.querySelector('svg');
                            if (curSvg) curSvg.outerHTML = ICONS.copy;
                        }
                    }, 1400);
                });
                return;
            }

            // Copier un ID de Cercle
            const copyCircleBtn = e.target.closest('[data-pxp-copy-circle]');
            if (copyCircleBtn) {
                const cid = sanitizeCircleId(copyCircleBtn.getAttribute('data-pxp-copy-circle'));
                if (!cid) return;
                copyText(cid, () => {
                    copyCircleBtn.classList.add('is-copied');
                    showToast(`${t.circlePrefix} #${cid} — ${t.copied}`);
                    setTimeout(() => copyCircleBtn.classList.remove('is-copied'), 1400);
                });
                return;
            }

            // Partager mon profil (sauvegarde automatiquement si des modifs valides sont en cours)
            if (e.target.closest('[data-pxp-share-me]')) {
                const src = sanitizeProfileEntry(draftMe || Store.me, false);
                if (!src.pseudo || !isValidUid(src.uid)) {
                    showToast(t.shareNeedUid, true);
                    return;
                }
                if (isProfileDirty()) {
                    Store.me = src;
                    draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                    saveStore(Store);
                    syncProfileSaveBtn();
                    modalEl.querySelector('[data-pxp-reset-me]')?.classList.remove('is-hidden');
                }
                openShareModal(src);
                return;
            }

            // Exporter la carte collector en PNG (sauvegarde auto si modifs valides en cours)
            if (e.target.closest('[data-pxp-export-card]')) {
                const src = sanitizeProfileEntry(draftMe || Store.me, false);
                if (!src.pseudo || !isValidUid(src.uid)) {
                    showToast(t.shareNeedUid, true);
                    return;
                }
                if (isProfileDirty()) {
                    Store.me = src;
                    draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                    saveStore(Store);
                    syncProfileSaveBtn();
                    modalEl.querySelector('[data-pxp-reset-me]')?.classList.remove('is-hidden');
                }
                openExportCardModal(src);
                return;
            }

            // Basculer le mode réorganisation ⇄ (Vitrine, Édition & Ami)
            const swapToggle = e.target.closest('[data-pxp-toggle-swap]');
            if (swapToggle) {
                const mode = swapToggle.getAttribute('data-pxp-toggle-swap');
                swapState[mode] = (swapState[mode] === null) ? -1 : null;
                if (mode === 'vitrine') {
                    refreshVitrineSquadAndLink();
                } else {
                    refreshFavEditorUI(mode);
                }
                if (swapState[mode] === -1) showToast(t.swapHintToast);
                return;
            }

            // Échange 2 taps directement sur les cartes Top 6 en mode Vitrine
            const vitSwapHit = e.target.closest('[data-pxp-vitrine-swap]');
            if (vitSwapHit && swapState.vitrine !== null) {
                const idx = parseInt(vitSwapHit.getAttribute('data-pxp-vitrine-swap'), 10);
                const list = Store.me.favAgents;
                if (Array.isArray(list) && idx >= 0 && idx < list.length) {
                    if (swapState.vitrine === -1) {
                        swapState.vitrine = idx;
                        refreshVitrineSquadAndLink();
                    } else if (swapState.vitrine === idx) {
                        swapState.vitrine = -1;
                        refreshVitrineSquadAndLink();
                    } else {
                        const prev = swapState.vitrine;
                        const tmp = list[prev];
                        list[prev] = list[idx];
                        list[idx] = tmp;
                        draftMe = { ...Store.me, favAgents: [...list] };
                        swapState.vitrine = -1;
                        saveStore(Store);
                        refreshVitrineSquadAndLink();
                    }
                }
                return;
            }

            // Retirer un agent préféré directement depuis un slot (×)
            const rmFavBtn = e.target.closest('[data-pxp-rm-fav]');
            if (rmFavBtn) {
                e.stopPropagation();
                const mode = rmFavBtn.getAttribute('data-pxp-rm-fav');
                const idx = parseInt(rmFavBtn.getAttribute('data-pxp-rm-idx'), 10);
                if (mode === 'me' && draftMe && Array.isArray(draftMe.favAgents)) {
                    draftMe.favAgents.splice(idx, 1);
                    if (swapState.me === idx) swapState.me = -1;
                    refreshFavEditorUI('me');
                    refreshLiveLicenseOnly();
                    syncProfileSaveBtn();
                } else if (mode === 'friend' && friendFormState && Array.isArray(friendFormState.favAgents)) {
                    friendFormState.favAgents.splice(idx, 1);
                    if (swapState.friend === idx) swapState.friend = -1;
                    refreshFavEditorUI('friend');
                    refreshFriendPreviewOnly();
                }
                return;
            }

            // Échange 2 taps en mode réorganisation OU ouverture du sélecteur 6 Agents préférés
            const favPickTrigger = e.target.closest('[data-pxp-open-fav-picker]');
            if (favPickTrigger) {
                const mode = favPickTrigger.getAttribute('data-pxp-open-fav-picker');
                const swapIdxAttr = favPickTrigger.getAttribute('data-pxp-swap-idx');
                if (swapIdxAttr !== null && swapState[mode] !== null) {
                    const idx = parseInt(swapIdxAttr, 10);
                    const list = mode === 'me' ? draftMe?.favAgents : friendFormState?.favAgents;
                    if (Array.isArray(list) && idx >= 0 && idx < list.length) {
                        if (swapState[mode] === -1) {
                            swapState[mode] = idx;
                            refreshFavEditorUI(mode);
                        } else if (swapState[mode] === idx) {
                            swapState[mode] = -1;
                            refreshFavEditorUI(mode);
                        } else {
                            const prev = swapState[mode];
                            const tmp = list[prev];
                            list[prev] = list[idx];
                            list[idx] = tmp;
                            swapState[mode] = -1;
                            refreshFavEditorUI(mode);
                            if (mode === 'me') {
                                refreshLiveLicenseOnly();
                                syncProfileSaveBtn();
                            } else {
                                refreshFriendPreviewOnly();
                            }
                        }
                    }
                    return;
                }
                if (mode === 'vitrine') {
                    openFavAgentsPicker(Store.me.favAgents, (pickedList) => {
                        Store.me.favAgents = sanitizeFavAgents(pickedList);
                        draftMe = { ...Store.me, favAgents: [...Store.me.favAgents] };
                        swapState.vitrine = null;
                        closeSubModal(true);
                        saveStore(Store);
                        refreshVitrineSquadAndLink();
                        showToast(t.squadUpdatedToast);
                    });
                } else if (mode === 'me') {
                    if (!draftMe) draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                    openFavAgentsPicker(draftMe.favAgents, (pickedList) => {
                        draftMe.favAgents = pickedList;
                        swapState.me = null;
                        closeSubModal(true);
                        refreshFavEditorUI('me');
                        refreshLiveLicenseOnly();
                        syncProfileSaveBtn();
                    });
                } else if (mode === 'friend' && friendFormState) {
                    const savedFriend = { ...friendFormState, favAgents: [...(friendFormState.favAgents || [])] };
                    const wasEdit = friendFormIsEdit;
                    pendingFriendReturn = { state: savedFriend, isEdit: wasEdit };
                    openFavAgentsPicker(savedFriend.favAgents, (pickedList) => {
                        pendingFriendReturn = null;
                        savedFriend.favAgents = pickedList;
                        openFriendModal(savedFriend, wasEdit);
                    });
                }
                return;
            }

            // Sélecteur avatar Mon Profil (auto-sauvegarde directe en mode Vitrine)
            if (e.target.closest('[data-pxp-pick-me-avatar]')) {
                if (!draftMe) draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                const currentAva = profileEditMode ? draftMe.avatar : Store.me.avatar;
                openAvatarPicker(currentAva, (picked) => {
                    closeSubModal(true);
                    if (!profileEditMode) {
                        Store.me.avatar = sanitizeAvatar(picked);
                        draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
                        saveStore(Store);
                        renderProfileShowcase(false);
                        showToast(t.avatarUpdatedToast);
                        return;
                    }
                    draftMe.avatar = picked;
                    const lbl = document.getElementById('pxp-me-ava-label');
                    if (lbl) lbl.innerHTML = buildAvatarEditorInnerHTML(picked);
                    document.getElementById('pxp-me-ava-wrap')?.style.setProperty('--ava-col', picked ? getAgentColor(picked) : 'var(--pxp-accent)');
                    document.getElementById('pxp-me-ava-clear')?.classList.toggle('is-hidden', !picked);
                    const autoDot = modalEl.querySelector('[data-pxp-me-accent="auto"]');
                    if (autoDot) autoDot.style.setProperty('--dot-col', resolveAccentColor({ ...draftMe, accent: 'auto' }));
                    if (draftMe.accent === 'auto') syncColorStudioUI(resolveAccentColor(draftMe));
                    refreshLiveLicenseOnly();
                    syncProfileSaveBtn();
                });
                return;
            }

            // Sélecteur avatar Ami (préserve le formulaire en cas d'annulation)
            if (e.target.closest('[data-pxp-pick-fr-avatar]') && friendFormState) {
                const savedFriend = { ...friendFormState, favAgents: [...(friendFormState.favAgents || [])] };
                const wasEdit = friendFormIsEdit;
                pendingFriendReturn = { state: savedFriend, isEdit: wasEdit };
                openAvatarPicker(savedFriend.avatar, (picked) => {
                    pendingFriendReturn = null;
                    savedFriend.avatar = picked;
                    openFriendModal(savedFriend, wasEdit);
                });
                return;
            }

            // Choix d'un avatar dans la grille
            const avaOpt = e.target.closest('[data-pxp-choose-ava]');
            if (avaOpt && typeof avatarTargetCallback === 'function') {
                const cb = avatarTargetCallback;
                cb(avaOpt.getAttribute('data-pxp-choose-ava') || '');
                return;
            }

            // Accent Mon Profil (préréglages + synchro Studio Couleur)
            const meAccent = e.target.closest('[data-pxp-me-accent]');
            if (meAccent && draftMe) {
                draftMe.accent = sanitizeAccent(meAccent.getAttribute('data-pxp-me-accent'));
                modalEl.querySelectorAll('[data-pxp-me-accent]').forEach(b => b.classList.toggle('is-active', b === meAccent));
                syncColorStudioUI(resolveAccentColor(draftMe));
                patchLicenseDOM('pxp-live-license-slot', draftMe, true);
                syncProfileSaveBtn();
                return;
            }

            // Catégorie / Accent Ami
            const frCat = e.target.closest('[data-pxp-fr-cat]');
            if (frCat && friendFormState) {
                friendFormState.category = sanitizeCategory(frCat.getAttribute('data-pxp-fr-cat'));
                subEl.querySelectorAll('[data-pxp-fr-cat]').forEach(b => b.classList.toggle('is-active', b === frCat));
                refreshFriendPreviewOnly();
                return;
            }
            const frAccent = e.target.closest('[data-pxp-fr-accent]');
            if (frAccent && friendFormState) {
                friendFormState.accent = sanitizeAccent(frAccent.getAttribute('data-pxp-fr-accent'));
                subEl.querySelectorAll('[data-pxp-fr-accent]').forEach(b => b.classList.toggle('is-active', b === frAccent));
                const fHex = resolveAccentColor(friendFormState);
                document.getElementById('pxp-fr-custom-wrap')?.classList.remove('is-active');
                const fSw = document.getElementById('pxp-fr-custom-sw');
                const fHx = document.getElementById('pxp-fr-custom-hex');
                const fNat = document.getElementById('pxp-fr-color-native');
                if (fSw) fSw.style.backgroundColor = fHex;
                if (fHx) fHx.textContent = fHex.toUpperCase();
                if (fNat) fNat.value = fHex;
                patchLicenseDOM('pxp-fr-preview-slot', friendFormState, false);
                return;
            }

            // Réinitialiser Mon Profil (2 clics)
            const resetBtn = e.target.closest('[data-pxp-reset-me]');
            if (resetBtn) {
                if (!resetBtn.classList.contains('is-confirm')) {
                    resetBtn.classList.add('is-confirm');
                    resetBtn.querySelector('span').textContent = t.resetConfirm;
                    setTimeout(() => {
                        if (resetBtn.isConnected) {
                            resetBtn.classList.remove('is-confirm');
                            resetBtn.querySelector('span').textContent = t.resetBtn;
                        }
                    }, 3000);
                    return;
                }
                Store.me = sanitizeProfileEntry({}, false);
                draftMe = { ...Store.me, favAgents: [] };
                swapState.me = null;
                swapState.vitrine = null;
                colorStudioOpen = false;
                profileEditMode = true;
                saveStore(Store);
                renderProfileTab(false);
                showToast(t.resetToast);
                return;
            }

            // Carnet d'amis : vue Cartes/Compact, tri, filtres & actions
            const fviewBtn = e.target.closest('[data-pxp-fview]');
            if (fviewBtn) {
                const next = fviewBtn.getAttribute('data-pxp-fview') === 'compact' ? 'compact' : 'cards';
                if (next !== friendViewMode) {
                    friendViewMode = next;
                    try { localStorage.setItem(FRIENDS_VIEW_KEY, friendViewMode); } catch (_) {}
                    modalEl.querySelectorAll('[data-pxp-fview]').forEach(b => {
                        const active = b.getAttribute('data-pxp-fview') === friendViewMode;
                        b.classList.toggle('is-active', active);
                        b.setAttribute('aria-pressed', active ? 'true' : 'false');
                    });
                    refreshFriendsGridOnly();
                }
                return;
            }
            const fsortBtn = e.target.closest('[data-pxp-toggle-fsort]');
            if (fsortBtn) {
                friendSort = friendSort === 'alpha' ? 'recent' : 'alpha';
                try { localStorage.setItem(FRIENDS_SORT_KEY, friendSort); } catch (_) {}
                fsortBtn.classList.toggle('is-active', friendSort === 'alpha');
                const lbl = fsortBtn.querySelector('span');
                if (lbl) lbl.textContent = friendSort === 'alpha' ? t.sortAlpha : t.sortRecent;
                refreshFriendsGridOnly();
                return;
            }
            if (e.target.closest('[data-pxp-reset-ffilters]')) {
                friendSearch = '';
                friendCatFilter = 'all';
                friendRegionFilter = 'all';
                renderFriendsTab(false);
                return;
            }
            if (e.target.closest('#pxp-friend-search-clear')) {
                friendSearch = '';
                const inp = document.getElementById('pxp-friend-search');
                if (inp) { inp.value = ''; inp.focus(); }
                refreshFriendsGridOnly();
                return;
            }
            const syncFilterPillsUI = () => {
                modalEl.querySelectorAll('[data-pxp-fcat]').forEach(b => {
                    const v = b.getAttribute('data-pxp-fcat');
                    b.classList.toggle('is-active', v === 'all' ? (friendCatFilter === 'all' && friendRegionFilter === 'all') : friendCatFilter === v);
                });
                modalEl.querySelectorAll('[data-pxp-fregion]').forEach(b => {
                    b.classList.toggle('is-active', b.getAttribute('data-pxp-fregion') === friendRegionFilter);
                });
            };
            const fcatBtn = e.target.closest('[data-pxp-fcat]');
            if (fcatBtn) {
                const next = fcatBtn.getAttribute('data-pxp-fcat') || 'all';
                if (next === 'all') {
                    friendCatFilter = 'all';
                    friendRegionFilter = 'all';
                } else {
                    friendCatFilter = (friendCatFilter === next) ? 'all' : next;
                }
                syncFilterPillsUI();
                refreshFriendsGridOnly();
                return;
            }
            const regBtn = e.target.closest('[data-pxp-fregion]');
            if (regBtn) {
                const next = regBtn.getAttribute('data-pxp-fregion') || 'all';
                friendRegionFilter = (friendRegionFilter === next) ? 'all' : next;
                syncFilterPillsUI();
                refreshFriendsGridOnly();
                return;
            }
            if (e.target.closest('[data-pxp-open-add-friend]')) {
                openFriendModal(null, false);
                return;
            }
            const pinBtn = e.target.closest('[data-pxp-pin]');
            if (pinBtn) {
                const f = Store.friends.find(x => x.id === pinBtn.getAttribute('data-pxp-pin'));
                if (f) {
                    const hadPinned = Store.friends.some(x => x.pinned);
                    f.pinned = !f.pinned;
                    const hasPinnedNow = Store.friends.some(x => x.pinned);
                    saveStore(Store);
                    if (hadPinned !== hasPinnedNow) renderFriendsTab(false);
                    else refreshFriendsGridOnly();
                }
                return;
            }
            const shareFriendBtn = e.target.closest('[data-pxp-share-friend]');
            if (shareFriendBtn) {
                const f = Store.friends.find(x => x.id === shareFriendBtn.getAttribute('data-pxp-share-friend'));
                if (f) openShareModal(f);
                return;
            }
            const editFriendBtn = e.target.closest('[data-pxp-edit-friend]');
            if (editFriendBtn) {
                const f = Store.friends.find(x => x.id === editFriendBtn.getAttribute('data-pxp-edit-friend'));
                if (f) openFriendModal(f, true);
                return;
            }
            const delFriendBtn = e.target.closest('[data-pxp-del-friend]');
            if (delFriendBtn) {
                if (!delFriendBtn.classList.contains('is-confirm')) {
                    delFriendBtn.classList.add('is-confirm');
                    delFriendBtn.textContent = t.delConfirm;
                    setTimeout(() => {
                        if (delFriendBtn.isConnected) {
                            delFriendBtn.classList.remove('is-confirm');
                            delFriendBtn.innerHTML = ICONS.trash;
                        }
                    }, 3000);
                    return;
                }
                const id = delFriendBtn.getAttribute('data-pxp-del-friend');
                Store.friends = Store.friends.filter(x => x.id !== id);
                saveStore(Store);
                syncTopbarLabels();
                renderFriendsTab();
                showToast(t.friendDeleted);
                return;
            }

            const openAgEl = e.target.closest('[data-pxp-open-agent]');
            if (openAgEl && Date.now() - lastDragEndAt > 260) {
                if (openAgEl.classList.contains('pxp-squad-card') && swapState.vitrine !== null) return;
                const agName = openAgEl.getAttribute('data-pxp-open-agent');
                if (agName) openProfileAgentGuide(agName);
            }
        });

        modalEl.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const openAgEl = e.target.closest('[data-pxp-open-agent]');
            if (!openAgEl) return;
            if (openAgEl.classList.contains('pxp-squad-card') && swapState.vitrine !== null) return;
            const agName = openAgEl.getAttribute('data-pxp-open-agent');
            if (agName) {
                e.preventDefault();
                openProfileAgentGuide(agName);
            }
        });

        // Saisie en direct (Mon Profil + Recherche Amis debouncée)
        modalEl.addEventListener('input', (e) => {
            const t = T();
            if (e.target.id === 'pxp-friend-search') {
                friendSearch = e.target.value;
                const clr = document.getElementById('pxp-friend-search-clear');
                if (clr) clr.classList.toggle('is-hidden', !friendSearch);
                clearTimeout(friendSearchTimer);
                friendSearchTimer = setTimeout(refreshFriendsGridOnly, 80);
                return;
            }
            if (!draftMe) return;

            if (e.target.id === 'pxp-me-pseudo') {
                draftMe.pseudo = e.target.value.slice(0, 24);
                const c = document.getElementById('pxp-me-pseudo-cnt');
                if (c) c.textContent = `${draftMe.pseudo.length}/24`;
                patchLicenseDOM('pxp-live-license-slot', draftMe, true);
                syncProfileSaveBtn();
            } else if (e.target.id === 'pxp-me-circle') {
                const clean = sanitizeCircleId(e.target.value);
                e.target.value = clean;
                draftMe.circleId = clean;
                patchLicenseDOM('pxp-live-license-slot', draftMe, true);
                syncProfileSaveBtn();
            } else if (e.target.id === 'pxp-me-uid') {
                const clean = extractUidFromInput(e.target.value);
                e.target.value = clean;
                draftMe.uid = clean;
                const ok = isValidUid(clean);
                const srv = detectServer(clean);
                e.target.classList.toggle('is-valid', clean.length > 0 && ok);
                e.target.classList.toggle('is-invalid', clean.length > 0 && !ok);
                const h = document.getElementById('pxp-me-uid-hint');
                if (h) {
                    h.textContent = clean.length === 0 ? t.uidHintEmpty : (ok ? `${srv ? srv.code + ' • ' : ''}${t.uidReady}` : t.uidHintBad);
                    h.className = `pxp-hint ${clean.length === 0 ? '' : (ok ? 'is-ok' : 'is-err')}`;
                }
                patchLicenseDOM('pxp-live-license-slot', draftMe, true);
                syncProfileSaveBtn();
            } else if (e.target.id === 'pxp-me-tag') {
                draftMe.tag = e.target.value.slice(0, 64);
                const c = document.getElementById('pxp-me-tag-cnt');
                if (c) c.textContent = `${draftMe.tag.length}/64`;
                patchLicenseDOM('pxp-live-license-slot', draftMe, true);
                syncProfileSaveBtn();
            }
        });

        // Glisser-déposer PC pour réordonner les 6 agents préférés (Vitrine, Édition & Ami)
        let lastDragEndAt = 0;
        const dragSel = '[data-pxp-drag-idx].is-filled';
        modalEl.addEventListener('dragstart', (e) => {
            const slot = e.target.closest(dragSel);
            if (!slot) return;
            dragState = {
                mode: slot.getAttribute('data-pxp-drag-mode'),
                fromIdx: parseInt(slot.getAttribute('data-pxp-drag-idx'), 10)
            };
            slot.classList.add('is-dragging');
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                try { e.dataTransfer.setData('text/plain', String(dragState.fromIdx)); } catch (_) {}
            }
        });

        modalEl.addEventListener('dragover', (e) => {
            if (!dragState) return;
            const slot = e.target.closest(dragSel);
            if (!slot || slot.getAttribute('data-pxp-drag-mode') !== dragState.mode) return;
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
            const idx = parseInt(slot.getAttribute('data-pxp-drag-idx'), 10);
            if (idx !== dragState.fromIdx) slot.classList.add('is-drag-over');
        });

        modalEl.addEventListener('dragleave', (e) => {
            const slot = e.target.closest(dragSel);
            if (slot && !slot.contains(e.relatedTarget)) {
                slot.classList.remove('is-drag-over');
            }
        });

        modalEl.addEventListener('drop', (e) => {
            if (!dragState) return;
            const slot = e.target.closest(dragSel);
            if (!slot || slot.getAttribute('data-pxp-drag-mode') !== dragState.mode) return;
            e.preventDefault();
            const toIdx = parseInt(slot.getAttribute('data-pxp-drag-idx'), 10);
            const { mode, fromIdx } = dragState;
            dragState = null;
            lastDragEndAt = Date.now();
            if (fromIdx === toIdx) return;
            const list = mode === 'vitrine'
                ? Store.me?.favAgents
                : (mode === 'me' ? draftMe?.favAgents : friendFormState?.favAgents);
            if (!Array.isArray(list) || fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) return;
            const [moved] = list.splice(fromIdx, 1);
            list.splice(toIdx, 0, moved);
            swapState[mode] = null;
            if (mode === 'vitrine') {
                draftMe = { ...Store.me, favAgents: [...list] };
                saveStore(Store);
                refreshVitrineSquadAndLink();
            } else {
                refreshFavEditorUI(mode);
                if (mode === 'me') {
                    refreshLiveLicenseOnly();
                    syncProfileSaveBtn();
                } else {
                    refreshFriendPreviewOnly();
                }
            }
        });

        modalEl.addEventListener('dragend', () => {
            dragState = null;
            lastDragEndAt = Date.now();
            modalEl.querySelectorAll('.is-dragging, .is-drag-over').forEach(el => {
                el.classList.remove('is-dragging', 'is-drag-over');
            });
        });

        // Sauvegarde du formulaire Mon Profil -> retour Vitrine Widescreen + scan lumineux
        modalEl.addEventListener('submit', (e) => {
            if (e.target.id !== 'pxp-me-form') return;
            e.preventDefault();
            const t = T();
            const cleanMe = sanitizeProfileEntry(draftMe, false);
            if (cleanMe.uid && !isValidUid(cleanMe.uid)) {
                showToast(t.uidHintBad, true);
                return;
            }
            Store.me = cleanMe;
            draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
            swapState.me = null;
            swapState.vitrine = null;
            colorStudioOpen = false;
            saveStore(Store);
            const hasAny = hasConfiguredProfile(Store.me);
            if (hasAny) {
                profileEditMode = false;
                renderProfileShowcase(false);
                const sc = document.getElementById('pxp-scroll');
                if (sc) sc.scrollTop = 0;
                requestAnimationFrame(() => triggerLicenseScan());
            } else {
                refreshFavEditorUI('me');
                syncProfileSaveBtn();
                modalEl.querySelector('[data-pxp-reset-me]')?.classList.add('is-hidden');
            }
            showToast(t.savedToast);
        });

        // Isolation clavier en phase capture
        document.addEventListener('keydown', (e) => {
            if (!modalEl || !modalEl.classList.contains('visible')) return;
            if (e.key === 'Escape') {
                e.stopImmediatePropagation();
                if (openSubType) closeSubModal();
                else closeProfileModal(false);
                return;
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
                if (!openSubType && activeTab === 'profile' && profileEditMode) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    document.getElementById('pxp-me-form')?.requestSubmit();
                }
                return;
            }
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (e.key === '/' || e.key === 'f' || e.key === 'F' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.stopImmediatePropagation();
            }
        }, true);

        // Changement de langue en direct
        document.addEventListener('click', (e) => {
            if (e.target.closest('#langSwitcher') && modalEl && modalEl.classList.contains('visible')) {
                setTimeout(() => {
                    syncTopbarLabels();
                    if (activeTab === 'profile') renderProfileTab();
                    else renderFriendsTab(false);
                }, 40);
            }
        }, true);

        // Bouton Retour navigateur / Android
        window.addEventListener('popstate', (ev) => {
            if (ignoreNextPop) {
                ignoreNextPop = false;
                return;
            }
            if (Date.now() - openedAt < 400) return;
            if (ev.state?.proxyProfileOpen) return;
            if (!modalEl || !modalEl.classList.contains('visible')) return;

            if (openSubType) {
                closeSubModal();
                if (!window.history.state?.proxyProfileOpen) {
                    try { window.history.pushState({ proxyProfileOpen: true }, '', window.location.href); } catch (e) {}
                }
                return;
            }
            closeProfileModal(true);
        });
    }

    // --- OUVERTURE / FERMETURE ---
    async function openProfileModal(opts = {}) {
        createDOM();
        await ensureAgents();
        Store = loadStore();
        draftMe = { ...Store.me, favAgents: [...(Store.me.favAgents || [])] };
        swapState = { me: null, friend: null, vitrine: null };
        colorStudioOpen = false;
        profileEditMode = !hasConfiguredProfile(Store.me);
        openedAt = Date.now();

        if (opts && (opts.tab === 'friends' || opts.tab === 'profile')) {
            activeTab = opts.tab;
        } else {
            activeTab = (isValidUid(Store.me.uid) && Store.friends.length > 0) ? 'friends' : 'profile';
        }

        syncModalTheme();
        syncTopbarLabels();
        if (activeTab === 'profile') renderProfileTab(true);
        else renderFriendsTab(true);
        const sc = document.getElementById('pxp-scroll');
        if (sc) sc.scrollTop = 0;
        document.getElementById('pxp-topbar')?.classList.remove('is-scrolled');

        document.body.classList.add('modal-open');
        modalEl.inert = false;
        modalEl.setAttribute('aria-hidden', 'false');

        if (!opts?.isAutoOpen && !window.history.state?.proxyProfileOpen) {
            try { window.history.pushState({ proxyProfileOpen: true }, '', window.location.href); } catch (e) {}
        }

        requestAnimationFrame(() => modalEl.classList.add('visible'));

        if (opts && opts.incomingCode) {
            setTimeout(() => openInviteModal(opts.incomingCode), 90);
        }
    }

    function closeProfileModal(fromPopstate = false) {
        if (!modalEl || !modalEl.classList.contains('visible')) return;
        closeSubModal(true);
        if (document.activeElement && modalEl.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        modalEl.classList.remove('visible');
        modalEl.inert = true;
        modalEl.setAttribute('aria-hidden', 'true');

        const aModal = document.getElementById('agentDetailModal');
        const fModal = document.getElementById('factionModal');
        if ((!aModal || aModal.classList.contains('hidden')) && (!fModal || fModal.classList.contains('hidden'))) {
            document.body.classList.remove('modal-open');
            if (typeof window.syncPatchTimer === 'function') window.syncPatchTimer();
        }

        if (/[?&](?:p|proxy)=/.test(window.location.search)) {
            try { window.history.replaceState({}, '', window.location.pathname || '/'); } catch (e) {}
        } else if (!fromPopstate && window.history.state?.proxyProfileOpen) {
            try {
                ignoreNextPop = true;
                window.history.back();
            } catch (e) {}
        }
    }

    function openProfileAgentGuide(agentName) {
        if (!agentName || typeof window.openAgentDetail !== 'function') return;
        if (window.history.state?.proxyProfileOpen) {
            try { window.history.replaceState({}, '', window.location.pathname || '/'); } catch (e) {}
        }
        closeProfileModal(true);
        setTimeout(() => window.openAgentDetail(agentName), 50);
    }

    window.__realOpenProfileModal = openProfileModal;
    window.closeProfileModal = () => closeProfileModal(false);
})();
