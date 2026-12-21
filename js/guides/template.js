import { iconMap } from '../data/agents.js';
import { currentLang, ui, tData, tEngine, tDisc, tTerm, tStats, tAgentName } from '../i18n.js';

// --- FONCTION DE SÉCURISATION (ANTI-XSS) ---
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

const CROWN_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" style="display:inline-block;vertical-align:-1.5px;margin-left:4px;flex-shrink:0;" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2L1.5 6.5l5.5 4L12 4l5 6.5 5.5-4L21 16H3z"/></svg>';

function formatTag(raw) {
    return escapeHTML(raw || '').replace(/\s*👑/g, CROWN_SVG);
}

const KB_BTN_ATTRS = `role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"`;

function getGuideHeadingTags() {
    const useH1 = typeof document !== 'undefined' && !document.querySelector('header h1');
    return {
        useH1,
        secTag: useH1 ? 'h2' : 'h3',
        subTag: useH1 ? 'h3' : 'h4'
    };
}

// --- SOUS-COMPOSANTS DES ÉQUIPES ---

function buildTeamMember(m, i, currentAgentName) {
    const memberColor = m.color || '#52525b';

    if (m.img) {
        const agentName = m.img.replace('.webp', '').replace('.png', '');
        const imgSrc = `assets/Agents/${m.img.replace('.png', '.webp')}`;

        if (agentName.toLowerCase() === 'nothing') {
            return `
            <div class="flex-1 flex flex-col items-center gap-2 cursor-default select-none min-w-0">
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 bg-black overflow-hidden relative shrink-0" style="border-color: ${memberColor};">
                    <img src="${imgSrc}" alt="..." loading="lazy" decoding="async" class="w-full h-full object-cover object-center">
                </div>
                <span class="block w-full text-[10px] sm:text-[11px] font-display font-black uppercase tracking-wider text-zinc-500 text-center">...</span>
            </div>`;
        }

        const displayName = agentName === 'Orphie and Magus' ? 'Orphie' : tAgentName(agentName);
        const escapedName = escapeHTML(displayName);
        const jsSafeName = agentName.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        const isCurrentAgent = agentName === currentAgentName;
        const guideHint = currentLang === 'en' ? `View ${escapedName}'s guide` : `Voir le guide de ${escapedName}`;

        if (isCurrentAgent) {
            return `
            <div class="flex-1 flex flex-col items-center gap-2 cursor-default min-w-0">
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 bg-black overflow-hidden relative shrink-0" style="border-color: ${memberColor}; box-shadow: 0 0 18px ${memberColor}55;">
                    <img src="${imgSrc}" alt="${escapedName}" loading="lazy" decoding="async" class="w-full h-full object-cover object-top">
                </div>
                <span title="${escapedName}" class="block w-full text-[10px] sm:text-[11px] font-display font-black uppercase tracking-wider text-white truncate text-center">${escapedName}</span>
            </div>`;
        }

        const encodedAgent = encodeURIComponent(agentName);
        return `
        <a href="/agents/${encodedAgent}/" data-agent="${escapeHTML(agentName)}" class="flex-1 flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-transform duration-300 group/fac min-w-0" onclick="window.handleAgentLinkClick(event, '${jsSafeName}', true)" title="${guideHint}">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 bg-black overflow-hidden relative hover:shadow-lg transition-shadow duration-300 shrink-0" style="border-color: ${memberColor}; box-shadow: 0 0 12px ${memberColor}28;">
                <img src="${imgSrc}" alt="${escapedName}" loading="lazy" decoding="async" class="w-full h-full object-cover object-top">
            </div>
            <span title="${escapedName}" class="flex items-center justify-center gap-0.5 w-full text-[10px] sm:text-[11px] font-display font-black uppercase tracking-wider text-zinc-300 group-hover/fac:text-[#d7f70c] transition-colors">
                <span class="truncate">${escapedName}</span>
                <svg class="w-3 h-3 shrink-0 text-zinc-500 group-hover/fac:text-[#d7f70c] group-hover/fac:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
            </span>
        </a>`;
    }

    const rawRole = (m.role || '').toLowerCase();
    let targetRole = '';
    if (rawRole.includes('stun')) targetRole = 'Stun';
    else if (rawRole.includes('support') || rawRole.includes('soutien')) targetRole = 'Support';
    else if (rawRole.includes('anomal')) targetRole = 'Anomaly';
    else if (rawRole.includes('atta') || rawRole.includes('dps')) targetRole = 'Attack';
    else if (rawRole.includes('def')) targetRole = 'Defense';
    else if (rawRole.includes('rupture')) targetRole = 'Rupture';
    else if (rawRole.includes('armor') || rawRole.includes('forge')) targetRole = 'Armorer';

    const flexBg = 'background: radial-gradient(circle at 50% 35%, #161926 0%, #090a0f 100%);';

    if (targetRole) {
        const hint = currentLang === 'en' ? `Filter by ${tTerm(targetRole)}` : `Filtrer par ${tTerm(targetRole)}`;
        return `
        <div ${KB_BTN_ATTRS} class="flex-1 flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-transform duration-300 group/fac min-w-0" onclick="window.filterByRoleFromGuide('${targetRole}')" title="${escapeHTML(hint)}">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 hover:border-[#d7f70c] overflow-hidden relative transition-colors duration-300 text-zinc-300 hover:text-[#d7f70c] shrink-0" style="${flexBg} border-color: #2d3146;">
                <span class="text-xs font-bold text-center px-2 flex h-full items-center justify-center leading-tight">${tTerm(m.role)}</span>
            </div>
            <span class="flex items-center justify-center gap-0.5 w-full text-[10px] sm:text-[11px] font-display font-black uppercase tracking-wider text-zinc-500 group-hover/fac:text-[#d7f70c] transition-colors text-center">
                <span>FLEX</span>
                <svg class="w-3 h-3 shrink-0 text-zinc-600 group-hover/fac:text-[#d7f70c] group-hover/fac:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
            </span>
        </div>`;
    }

    return `
    <div class="flex-1 flex flex-col items-center gap-2 min-w-0">
        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 overflow-hidden relative shrink-0" style="${flexBg} border-color: ${memberColor};">
            <span class="text-xs font-bold text-center text-zinc-400 px-2 flex h-full items-center justify-center leading-tight">${tTerm(m.role)}</span>
        </div>
        <span class="block w-full text-[10px] sm:text-[11px] font-display font-black uppercase tracking-wider text-zinc-500 text-center">FLEX</span>
    </div>`;
}

function buildVideoButton(team) {
    if (!team.videoId) return '';
    const vidId = escapeHTML(team.videoId);
    const start = Number(team.startTime) || 0;
    return `
    <button type="button" onclick="window.openVideoModal('${vidId}', ${start}, event)" class="flex items-center gap-1.5 hover:bg-[#d7f70c] text-zinc-300 hover:text-black border hover:border-[#d7f70c] px-3 py-1 rounded transition-all duration-300 cursor-pointer group/btn" style="background-color: #131520; border-color: #2a2e42;">
        <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        <span class="text-[9px] font-black uppercase tracking-widest">${currentLang === 'en' ? 'Watch' : 'Voir'}</span>
    </button>`;
}

// --- BLOCS DE CONSTRUCTION PRINCIPAUX ---

export function buildStatusPill(status) {
    if (!status) return '';
    const isEn = currentLang === 'en';
    const isBeta = status === 'beta';

    const capBg = isBeta
        ? 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%)'
        : 'linear-gradient(135deg, #e7ff3b 0%, #d7f70c 100%)';
    const borderCol = isBeta ? 'rgba(245, 158, 11, 0.38)' : 'rgba(215, 247, 12, 0.42)';
    const glowCol = isBeta ? 'rgba(245, 158, 11, 0.16)' : 'rgba(215, 247, 12, 0.16)';
    const subColor = isBeta ? '#fcd34d' : '#f4f4f5';

    const mainLabel = isBeta
        ? (isEn ? 'BETA' : 'BÊTA')
        : (isEn ? 'UPCOMING' : 'À VENIR');
    const subLabel = isBeta
        ? (isEn ? 'PRELIMINARY' : 'PRÉLIMINAIRE')
        : (isEn ? 'NEW AGENT' : 'NOUVEL AGENT');

    const iconSvg = isBeta
        ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>'
        : '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z"/></svg>';

    return `
    <span class="inline-flex items-center w-fit shrink-0 select-none" style="background: #090a0f; border: 1px solid ${borderCol}; border-radius: 9px; padding: 3px; box-shadow: 0 2px 14px ${glowCol};">
        <span class="inline-flex items-center gap-1 font-display font-black italic uppercase leading-none" style="background: ${capBg}; color: #050507; padding: 5px 9px; border-radius: 6px; font-size: 10px; letter-spacing: 0.08em;">
            ${iconSvg}
            <span>${mainLabel}</span>
        </span>
        <span class="font-display uppercase leading-none" style="color: ${subColor}; padding: 0 10px 0 8px; font-size: 10px; font-weight: 800; letter-spacing: 0.12em;">${subLabel}</span>
    </span>`;
}

export function buildStatusBanner(status) {
    if (!status) return '';
    const isEn = currentLang === 'en';
    const isBeta = status === 'beta';

    const accent = isBeta ? '#f59e0b' : '#d7f70c';
    const text = isBeta
        ? (isEn
            ? 'Preliminary build — stats, discs, and teams may change before or after official release.'
            : 'Build préliminaire — les stats, disques et équipes peuvent évoluer d’ici la sortie officielle.')
        : (isEn
            ? 'Kit pending official release — discs, stats, and teams will be added upon launch.'
            : 'Kit en attente de sortie officielle — les disques, stats et équipes seront ajoutés dès sa disponibilité.');

    return `
    <div class="relative mb-6 md:mb-8 rounded-xl border overflow-hidden shadow-lg" style="background-color: #0b0c12; border-color: #232535;">
        <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; background-color: ${accent}; box-shadow: 0 0 10px ${accent};"></div>
        <div class="absolute inset-0 pointer-events-none" style="background: linear-gradient(90deg, ${accent}12 0%, transparent 42%);"></div>
        <div class="relative z-10 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 px-4 py-3">
            ${buildStatusPill(status)}
            <p class="text-xs sm:text-sm text-zinc-300 font-medium leading-relaxed">${text}</p>
        </div>
    </div>`;
}

function buildRankStarburst(rankRaw) {
    const rank = String(rankRaw || 'S').toUpperCase().trim();
    const isS = rank === 'S';
    const isA = rank === 'A';
    const rankTitle = currentLang === 'en' ? `Rank ${rank}` : `Rang ${rank}`;

    if (!isS && !isA) {
        return `<span title="${escapeHTML(rankTitle)}" class="font-display font-black italic text-2xl text-zinc-200 shrink-0">${escapeHTML(rank)}</span>`;
    }

    const imgUrl = isS ? 'assets/Icone/Rank_S.webp' : 'assets/Icone/Rank_A.webp';
    const bgGrad = isS
        ? 'linear-gradient(155deg, #fff58a 0%, #ffb700 52%, #ff6a00 100%)'
        : 'linear-gradient(155deg, #f5d0fe 0%, #c084fc 52%, #8b5cf6 100%)';
    const glow = isS
        ? 'drop-shadow(0 0 12px rgba(255, 170, 0, 0.45)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.75))'
        : 'drop-shadow(0 0 12px rgba(168, 85, 247, 0.48)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.75))';

    return `
    <div role="img" title="${escapeHTML(rankTitle)}" aria-label="${escapeHTML(rankTitle)}" class="flex items-center justify-center shrink-0 select-none" style="width: 48px; height: 48px; filter: ${glow};">
        <span aria-hidden="true" style="display: block; width: 100%; height: 100%; background: ${bgGrad}; -webkit-mask-image: url('${imgUrl}'); mask-image: url('${imgUrl}'); -webkit-mask-size: contain; mask-size: contain; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: center; mask-position: center;"></span>
    </div>`;
}

export function buildHeader(agentName, data, c, iconName, agentMeta = null) {
    const webpIcon = iconName ? iconName.replace('.png', '.webp') : 'physique.webp';
    const role = agentMeta?.role || data.role || '';
    const elemKey = agentMeta?.element || data.element || '';
    const roleLabel = role ? tTerm(role) : '';
    const elemLabel = elemKey ? tTerm(elemKey) : '';
    const isEn = currentLang === 'en';
    const elemMicro = isEn ? 'ELEMENT' : 'ÉLÉMENT';
    const roleMicro = isEn ? 'ROLE' : 'RÔLE';

    const rank = String(data.rank || agentMeta?.rank || 'S').toUpperCase().trim();
    const rawFaction = agentMeta?.faction || '';
    const jsSafeFaction = rawFaction.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const factionImgPath = `assets/Faction/${rawFaction.replace(/"/g, '&quot;')}.webp`;
    const factionFilterHint = isEn ? 'Filter by this faction' : 'Filtrer par cette faction';
    const factionDisplay = (rawFaction && typeof window.translateFactionName === 'function')
        ? window.translateFactionName(rawFaction)
        : tData(data.factionTitle);

    const displayAgentName = tAgentName(agentName);
    const { useH1 } = getGuideHeadingTags();
    const isDesktopViewport = typeof window === 'undefined' || window.innerWidth >= 768;
    const deskTitleTag = isDesktopViewport ? (useH1 ? 'h1' : 'h2') : 'div';
    const mobTitleTag = !isDesktopViewport ? (useH1 ? 'h1' : 'h2') : 'div';

    // --- VERSION PC (INCHANGÉE) ---
    const factionHTML = rawFaction
        ? `<button type="button" onclick="window.closeModal('agentDetailModal'); window.setFactionFilter('${jsSafeFaction}');" title="${factionFilterHint}" class="guide-faction-btn inline-flex items-center gap-2 w-fit mb-2.5 rounded-lg border transition-all duration-200 cursor-pointer group/fac text-left" style="background: #0b0c12; padding: 5px 10px 5px 7px;">
               <img src="${factionImgPath}" alt="" loading="eager" decoding="sync" class="object-contain shrink-0" style="width: 24px; height: 24px;" onerror="this.style.display='none'">
               <span class="text-zinc-200 group-hover/fac:text-[#d7f70c] font-display font-bold uppercase text-[10px] sm:text-[11px] leading-none transition-colors truncate" style="letter-spacing: 0.14em; max-width: 240px;">${escapeHTML(factionDisplay)}</span>
               <svg class="w-3 h-3 text-zinc-500 group-hover/fac:text-[#d7f70c] group-hover/fac:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
           </button>`
        : `<span class="text-zinc-400 font-bold tracking-[0.2em] text-[10px] sm:text-xs uppercase mb-2 leading-snug">${escapeHTML(factionDisplay)}</span>`;

    const desktopHeaderHTML = `
    <div class="hidden md:flex relative md:flex-row md:items-end justify-between flex-wrap mb-8 pb-6 gap-4" style="border-bottom: 1px solid #232535;">
        <div class="absolute pointer-events-none" style="left: 0; right: 0; bottom: -1px; height: 1px; background: linear-gradient(90deg, ${c}99 0%, ${c}30 42%, transparent 88%);"></div>
        <div class="flex flex-col" style="flex: 1 1 360px; min-width: min(100%, 360px);">
            ${factionHTML}
            <${deskTitleTag} class="guide-agent-title font-display font-black italic text-white leading-none uppercase drop-shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-colors duration-500 cursor-default break-words" style="font-size: clamp(1.85rem, 3.6vw, 4.25rem); text-shadow: 0 0 20px ${c}40; --agent-c: ${c};">${escapeHTML(displayAgentName)}</${deskTitleTag}>
        </div>
        <div class="flex items-center flex-wrap gap-3 max-w-full shrink-0 self-end select-none">
            <div class="inline-flex items-center rounded-xl border" style="background: #0b0c12; border-color: #232535; padding: 7px 16px 7px 10px; box-shadow: 0 10px 26px rgba(0,0,0,0.5);">
                <div class="flex items-center gap-2.5">
                    <div class="flex items-center justify-center rounded-lg shrink-0" style="width: 40px; height: 40px; background: #131520; border: 1px solid ${c}45; box-shadow: inset 0 0 12px ${c}18;">
                        <img src="assets/Icone/${webpIcon}" alt="${escapeHTML(elemLabel)}" loading="eager" decoding="sync" style="width: 26px; height: 26px; object-fit: contain; filter: drop-shadow(0 0 8px ${c});">
                    </div>
                    <div class="flex flex-col leading-none">
                        <span class="font-bold uppercase text-zinc-500" style="font-size: 9px; letter-spacing: 0.14em; margin-bottom: 4px;">${elemMicro}</span>
                        <span class="font-display font-black uppercase whitespace-nowrap" style="font-size: 12.5px; letter-spacing: 0.05em; color: ${c};">${escapeHTML(elemLabel)}</span>
                    </div>
                </div>
                ${role ? `
                <div style="width: 1px; height: 30px; background: #232535; margin: 0 16px;"></div>
                <div class="flex items-center gap-2.5">
                    <div class="flex items-center justify-center rounded-lg shrink-0" style="width: 40px; height: 40px; background: #131520; border: 1px solid rgba(255,255,255,0.1);">
                        <img src="assets/Rôles/${escapeHTML(role)}.webp" alt="${escapeHTML(roleLabel)}" loading="eager" decoding="sync" style="width: 24px; height: 24px; object-fit: contain; opacity: 0.95;">
                    </div>
                    <div class="flex flex-col leading-none">
                        <span class="font-bold uppercase text-zinc-500" style="font-size: 9px; letter-spacing: 0.14em; margin-bottom: 4px;">${roleMicro}</span>
                        <span class="font-display font-black uppercase text-zinc-100 whitespace-nowrap" style="font-size: 12.5px; letter-spacing: 0.05em;">${escapeHTML(roleLabel)}</span>
                    </div>
                </div>` : ''}
            </div>
            ${buildRankStarburst(rank)}
        </div>
    </div>`;

    // --- VERSION MOBILE : CARTE DOSSIER AGENT ---
    const mobileFactionBarHTML = rawFaction
        ? `<button type="button" onclick="window.closeModal('agentDetailModal'); window.setFactionFilter('${jsSafeFaction}');" title="${factionFilterHint}" class="relative z-10 w-full flex items-center justify-between gap-2 border-b cursor-pointer group/fac text-left transition-colors" style="background: rgba(5, 6, 10, 0.55); border-color: #1e2030; padding: 9px 14px;">
               <span class="flex items-center gap-2 min-w-0">
                   <img src="${factionImgPath}" alt="" loading="eager" decoding="sync" class="object-contain shrink-0" style="width: 20px; height: 20px;" onerror="this.style.display='none'">
                   <span class="text-zinc-200 group-hover/fac:text-[#d7f70c] font-display font-bold uppercase text-[10.5px] leading-none transition-colors truncate" style="letter-spacing: 0.14em;">${escapeHTML(factionDisplay)}</span>
               </span>
               <svg class="w-3.5 h-3.5 text-zinc-500 group-hover/fac:text-[#d7f70c] group-hover/fac:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
           </button>`
        : (factionDisplay
            ? `<div class="relative z-10 w-full border-b text-zinc-400 font-display font-bold uppercase text-[10px] leading-none truncate" style="background: rgba(5, 6, 10, 0.55); border-color: #1e2030; padding: 9px 14px; letter-spacing: 0.16em;">${escapeHTML(factionDisplay)}</div>`
            : '');

    const mobileHeaderHTML = `
    <div class="md:hidden relative mb-6 rounded-2xl border overflow-hidden shadow-2xl select-none" style="background: linear-gradient(155deg, #10121c 0%, #0b0c12 58%, #090a0f 100%); border-color: #232535;">
        <div class="absolute pointer-events-none" style="top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, ${c} 0%, ${c}45 55%, transparent 100%);"></div>
        <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(circle at 18% 48%, ${c}1c 0%, transparent 62%);"></div>

        ${mobileFactionBarHTML}

        <div class="relative z-10 flex items-center gap-4" style="padding: 14px;">
            <div class="relative rounded-2xl border-2 overflow-hidden shrink-0 shadow-lg" style="width: 78px; height: 78px; background-color: #090a0f; border-color: ${c}; box-shadow: 0 0 18px ${c}35;">
                <img src="assets/Agents/${agentName}.webp" alt="${escapeHTML(displayAgentName)}" loading="eager" decoding="sync" class="w-full h-full object-cover object-bottom">
            </div>
            <div class="flex flex-col justify-center min-w-0 flex-1">
                <${mobTitleTag} class="font-display font-black italic text-white leading-none uppercase break-words" style="font-size: clamp(1.55rem, 6.8vw, 2.35rem); text-shadow: 0 0 18px ${c}42;">${escapeHTML(displayAgentName)}</${mobTitleTag}>
            </div>
        </div>

        <div class="relative z-10 flex border-t" style="align-items: stretch; background: rgba(5, 6, 10, 0.55); border-color: #1e2030;">
            <div class="flex items-center gap-2.5 min-w-0" style="flex: 1 1 auto; padding: 10px 12px;">
                <div class="flex items-center justify-center rounded-lg shrink-0" style="width: 30px; height: 30px; background: #131520; border: 1px solid ${c}42; box-shadow: inset 0 0 10px ${c}16;">
                    <img src="assets/Icone/${webpIcon}" alt="${escapeHTML(elemLabel)}" loading="eager" decoding="sync" style="width: 19px; height: 19px; object-fit: contain; filter: drop-shadow(0 0 6px ${c});">
                </div>
                <div class="flex flex-col min-w-0 leading-none">
                    <span class="font-bold uppercase text-zinc-500" style="font-size: 8px; letter-spacing: 0.14em; margin-bottom: 3px;">${elemMicro}</span>
                    <span class="font-display font-black uppercase leading-tight" style="font-size: 10.5px; letter-spacing: 0.04em; color: ${c};">${escapeHTML(elemLabel)}</span>
                </div>
            </div>
            ${role ? `
            <div style="width: 1px; background: #1e2030; flex-shrink: 0;"></div>
            <div class="flex items-center gap-2.5 min-w-0" style="flex: 0 1 auto; min-width: 38%; padding: 10px 12px;">
                <div class="flex items-center justify-center rounded-lg shrink-0" style="width: 30px; height: 30px; background: #131520; border: 1px solid rgba(255,255,255,0.09);">
                    <img src="assets/Rôles/${escapeHTML(role)}.webp" alt="${escapeHTML(roleLabel)}" loading="eager" decoding="sync" style="width: 18px; height: 18px; object-fit: contain; opacity: 0.94;">
                </div>
                <div class="flex flex-col min-w-0 leading-none">
                    <span class="font-bold uppercase text-zinc-500" style="font-size: 8px; letter-spacing: 0.14em; margin-bottom: 3px;">${roleMicro}</span>
                    <span class="font-display font-black uppercase text-zinc-100 leading-tight truncate" style="font-size: 10.5px; letter-spacing: 0.04em;">${escapeHTML(roleLabel)}</span>
                </div>
            </div>` : ''}
        </div>
    </div>`;

    return `${mobileHeaderHTML}${desktopHeaderHTML}`;
}

function buildStats(data, c, txt) {
    const { secTag } = getGuideHeadingTags();
    const statsHTML = (data.stats || []).map(stat => {
        const noteHTML = stat.note
            ? `<p class="text-zinc-400 font-medium mt-2.5 border-t leading-relaxed text-left break-words" style="border-color: #1e2030; padding-top: 10px; font-size: 11.5px; text-transform: none;">${escapeHTML(tData(stat.note)).replace(/ %/g, '&nbsp;%')}</p>`
            : '';
        return `
        <div class="p-4 rounded-xl border w-full min-w-0 shadow-inner flex flex-col justify-start" style="background-color: #10121b; border-color: #232535;">
            <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span class="text-zinc-400 text-[10px] font-bold uppercase tracking-widest leading-snug">${escapeHTML(tStats(stat.label))}</span>
                <span class="text-white font-black text-xl drop-shadow-md leading-tight ml-auto text-right whitespace-nowrap">${escapeHTML(tData(stat.value))}</span>
            </div>
            ${noteHTML}
        </div>`;
    }).join('');

    return `
    <div id="guide-sec-stats" style="scroll-margin-top: 96px; background-color: #0b0c12; border-color: #232535;" class="text-white rounded-2xl p-5 sm:p-6 mb-10 shadow-2xl border relative overflow-hidden group">
        <div class="absolute -right-10 -top-10 w-48 h-48 rounded-full blur-3xl transition-all duration-700" style="background-color: ${c}15;"></div>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-5 relative z-10 gap-2 border-b pb-4" style="border-color: #1e2030;">
            <${secTag} class="font-display font-black uppercase text-xl sm:text-2xl tracking-wide" style="color: ${c};">${txt.statsLabel}</${secTag}>
        </div>
        <div class="guide-stats-grid relative z-10">
            ${statsHTML}
        </div>
    </div>`;
}

const DISC_ARCHETYPES = {
    armorer: {
        tagBg: '#241018',
        tagColor: '#fda4af',
        tagBorder: 'rgba(244, 63, 94, 0.55)',
        tagShadow: '0 0 14px rgba(244, 63, 94, 0.25), 0 4px 12px rgba(0, 0, 0, 0.65)',
        cardBorder: 'rgba(244, 63, 94, 0.45)',
        icon: 'assets/Rôles/Armorer.webp'
    }
};

function getDiscArchetype(disc) {
    if (!disc) return null;
    if (disc.archetype && DISC_ARCHETYPES[disc.archetype]) {
        return DISC_ARCHETYPES[disc.archetype];
    }
    const rawTag = typeof disc.tag === 'object'
        ? `${disc.tag?.fr || ''} ${disc.tag?.en || ''}`
        : String(disc.tag || '');
    const rawSet = `${disc.set1 || ''} ${disc.set1Name || ''}`;
    if (/\b(forge|armorer)\b/i.test(rawTag) || /crimson\s*wing|nocturne/i.test(rawSet)) {
        return DISC_ARCHETYPES.armorer;
    }
    return null;
}

function buildDiscs(data, c, txt) {
    const { secTag } = getGuideHeadingTags();
    const discsHTML = (data.discs || []).map((disc, index) => {
        const isFirst = index === 0;
        const archetype = !isFirst ? getDiscArchetype(disc) : null;
        const tagBg = isFirst ? c : (archetype ? archetype.tagBg : '#181a24');
        const tagColor = isFirst ? '#050507' : (archetype ? archetype.tagColor : '#e4e4e7');
        const tagBorder = isFirst ? '#050507' : (archetype ? archetype.tagBorder : '#2a2d40');
        const tagShadow = isFirst ? `0 0 15px ${c}55` : (archetype ? archetype.tagShadow : '0 4px 12px rgba(0,0,0,0.65)');
        const cardBorder = isFirst ? `${c}45` : (archetype ? archetype.cardBorder : '#232535');
        const tagIconHTML = archetype?.icon
            ? `<img src="${archetype.icon}" alt="" width="12" height="12" loading="eager" decoding="sync" onerror="this.style.display='none'" style="width: 12px; height: 12px; margin-right: 5px; object-fit: contain; flex-shrink: 0;">`
            : '';
        const noteHTML = disc.note ? `<p class="text-[11px] text-zinc-400 mt-2 leading-relaxed">${escapeHTML(tDisc(tData(disc.note)))}</p>` : '';

        const isPlaceholder1 = !disc.set1 || String(disc.set1).toLowerCase() === 'nothing';
        const isPlaceholder2 = !disc.set2 || String(disc.set2).toLowerCase() === 'nothing';
        const d1Attr = isPlaceholder1 ? '' : `data-disc="${escapeHTML(disc.set1)}"`;
        const d2Attr = isPlaceholder2 ? '' : `data-disc="${escapeHTML(disc.set2)}"`;
        const d1IconCls = isPlaceholder1 ? 'cursor-default' : 'disc-trigger-icon cursor-pointer hover:scale-110 hover:z-20 transition-transform';
        const d2IconCls = isPlaceholder2 ? 'cursor-default' : 'disc-trigger-icon cursor-pointer hover:scale-110 hover:z-20 transition-transform hover:opacity-100';
        const d1TxtCls = isPlaceholder1 ? 'cursor-default' : 'disc-trigger-text cursor-pointer hover:text-[#d7f70c] transition-colors';
        const d2TxtCls = isPlaceholder2 ? 'cursor-default' : 'disc-trigger-text is-sub cursor-pointer hover:text-[#d7f70c] transition-colors';

        return `
        <div class="border rounded-xl p-5 transition-all duration-300 relative shadow-xl group flex-1 flex flex-col justify-center" style="background-color: #0b0c12; border-color: ${cardBorder};">
            <div class="absolute -top-3 right-3 sm:-right-3 inline-flex items-center text-[10px] font-black px-3 py-1.5 rounded-lg uppercase leading-none" style="background-color: ${tagBg}; color: ${tagColor}; border: ${isFirst ? '2px' : '1px'} solid ${tagBorder}; box-shadow: ${tagShadow};">${tagIconHTML}${formatTag(tData(disc.tag))}</div>
            <div class="flex flex-col sm:flex-row sm:items-center gap-4 mb-2">
                <div class="flex -space-x-4 shrink-0">
                    <!-- Disque 4P -->
                    <div ${d1Attr} title="${escapeHTML(tDisc(disc.set1Name))}" class="${d1IconCls} relative w-14 h-14 rounded-full border-2 bg-black z-10 overflow-hidden shadow-lg" style="border-color: #232535;">
                        <img src="assets/Disque/${disc.set1}.webp" alt="" loading="eager" decoding="sync" class="w-full h-full object-cover">
                    </div>
                    <!-- Disque 2P -->
                    <div ${d2Attr} title="${escapeHTML(tDisc(disc.set2Name))}" class="${d2IconCls} relative w-12 h-12 rounded-full border-2 bg-black z-0 opacity-80 overflow-hidden" style="border-color: #232535;">
                        <img src="assets/Disque/${disc.set2}.webp" alt="" loading="eager" decoding="sync" class="w-full h-full object-cover">
                    </div>
                </div>
                <div class="flex flex-col gap-1.5 min-w-0">
                    <span ${d1Attr} ${isPlaceholder1 ? '' : KB_BTN_ATTRS} class="${d1TxtCls} font-black text-sm uppercase text-white tracking-wide w-fit leading-snug">${escapeHTML(tDisc(disc.set1Name))}</span>
                    <span ${d2Attr} ${isPlaceholder2 ? '' : KB_BTN_ATTRS} class="${d2TxtCls} font-bold text-xs text-zinc-400 w-fit leading-snug">${escapeHTML(tDisc(disc.set2Name))}</span>
                </div>
            </div>
            ${noteHTML}
        </div>`;
    }).join('');

    return `
    <div id="guide-sec-discs" style="scroll-margin-top: 96px;" class="flex-1 flex flex-col">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-6" style="border-color: ${c};">${txt.discSets}</${secTag}>
        <div class="flex flex-col gap-5 flex-1">
            ${discsHTML}
        </div>
    </div>`;
}

const SKILL_LABELS = {
    BASIC:  { shortFr: 'Normale', shortEn: 'Basic',   fullFr: 'Attaque normale',        fullEn: 'Basic Attack' },
    DODGE:  { shortFr: 'Esquive', shortEn: 'Dodge',   fullFr: 'Esquive',                fullEn: 'Dodge' },
    ASSIST: { shortFr: 'Soutien', shortEn: 'Assist',  fullFr: 'Soutien',                fullEn: 'Assist' },
    EX:     { shortFr: 'Spécial', shortEn: 'Special', fullFr: 'Attaque spéciale EX',    fullEn: 'EX Special Attack' },
    ULT:    { shortFr: 'Ultime',  shortEn: 'Ult',     fullFr: 'Enchaînement & Ultime',  fullEn: 'Chain Attack & Ultimate' },
    CHAIN:  { shortFr: 'Ultime',  shortEn: 'Ult',     fullFr: 'Enchaînement & Ultime',  fullEn: 'Chain Attack & Ultimate' }
};

function buildSkills(data, c, txt) {
    const { secTag } = getGuideHeadingTags();
    const skillsList = data.skills || [];
    const isEn = currentLang === 'en';
    const skillsHTML = skillsList.map((skill, index) => {
        const skillKey = (skill.name || '').toUpperCase().trim();
        const meta = SKILL_LABELS[skillKey];
        const shortLabel = meta ? (isEn ? meta.shortEn : meta.shortFr) : (skill.name || '');
        const fullTitle = meta ? (isEn ? meta.fullEn : meta.fullFr) : (skill.name || '');
        const needsMoreZoom = ['ASSIST', 'BASIC', 'DODGE'].includes(skillKey);
        const scaleClass = needsMoreZoom ? 'scale-[1.35]' : 'scale-[1.15]';
        const isFirst = index === 0;
        const iconSrc = `assets/Skills/${(skill.icon || '').replace('.png', '.webp')}`;
        const rawLevel = skill.level ? escapeHTML(skill.level) : '';
        const titleLevel = rawLevel ? (isEn ? ` (Lv. ${rawLevel})` : ` (Niv. ${rawLevel})`) : '';

        // Badge de niveau intégré au pied de l'icône (style natif ZZZ : 0 px de largeur ajoutée au texte)
        const levelBadgeHTML = rawLevel
            ? `<span class="absolute left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-mono font-black leading-none border" style="bottom: -5px; background-color: ${isFirst ? c : '#131520'}; color: ${isFirst ? '#000' : '#e4e4e7'}; border-color: ${isFirst ? '#000' : '#2d3146'};">${rawLevel}</span>`
            : '';

        const arrow = (index < skillsList.length - 1)
            ? `<svg class="w-3 h-3 2xl:w-5 2xl:h-5 text-zinc-700 shrink-0 -mt-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path></svg>`
            : '';

        let iconContainer;
        if (isFirst) {
            iconContainer = `
            <div class="relative mb-1">
                <div class="absolute inset-0 rounded-full blur-md opacity-40" style="background-color: ${c};"></div>
                <div class="w-10 h-10 sm:w-11 sm:h-11 2xl:w-12 2xl:h-12 rounded-full border-2 bg-black relative z-10 overflow-hidden" style="border-color: ${c};">
                    <img src="${iconSrc}" alt="${escapeHTML(fullTitle)}" loading="eager" decoding="sync" draggable="false" class="w-full h-full object-cover object-center ${scaleClass} pointer-events-none">
                </div>
                ${levelBadgeHTML}
            </div>`;
        } else {
            iconContainer = `
            <div class="relative mb-1">
                <div class="w-10 h-10 sm:w-11 sm:h-11 2xl:w-12 2xl:h-12 rounded-full border-2 bg-black relative z-10 overflow-hidden" style="border-color: #2b2f42;">
                    <img src="${iconSrc}" alt="${escapeHTML(fullTitle)}" loading="eager" decoding="sync" draggable="false" class="w-full h-full object-cover object-center ${scaleClass} pointer-events-none">
                </div>
                ${levelBadgeHTML}
            </div>`;
        }

        return `
        <div title="${escapeHTML(fullTitle)}${titleLevel}" class="flex flex-col items-center gap-1 flex-1 min-w-0 ${isFirst ? 'group cursor-default' : 'opacity-80 cursor-default'}">
            ${iconContainer}
            <span class="font-black uppercase text-center truncate w-full" style="font-size: clamp(8.5px, 0.58vw, 10px); letter-spacing: 0.02em; color: ${isFirst ? c : '#a1a1aa'};">${escapeHTML(shortLabel)}</span>
        </div>
        ${arrow}`;
    }).join('');

    return `
    <div id="guide-sec-skills" style="scroll-margin-top: 96px;" class="h-fit overflow-hidden w-full">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-6" style="border-color: ${c};">${txt.skillPrio}</${secTag}>
        <div class="px-2.5 py-4 2xl:p-5 rounded-2xl border shadow-inner flex items-center justify-between gap-0.5 w-full" style="background-color: #0b0c12; border-color: #232535;">
            ${skillsHTML}
        </div>
    </div>`;
}

function buildStatPriority(data, c, txt, stackSubstats = false) {
    const { secTag } = getGuideHeadingTags();
    const mainList = data.statPriority?.main || [];
    const subList = data.statPriority?.sub || [];

    const isEn = currentLang === 'en';
    const discMicro = isEn ? 'DRIVE DISC' : 'DISQUE';

    const mainHTML = mainList.map((m) => {
        const slotStr = String(m.slot || '').trim();
        const wmNum = slotStr.length === 1 ? `0${slotStr}` : slotStr;
        return `
        <div class="relative overflow-hidden flex-1 flex items-center gap-3.5 rounded-xl border shadow-inner" style="background: linear-gradient(90deg, ${c}14 0%, #0d0f18 52%, #0b0c12 100%); border-color: ${c}40; padding: 12px 16px;">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; background-color: ${c}; box-shadow: 0 0 10px ${c}80;"></div>
            <div class="absolute pointer-events-none select-none font-display font-black italic leading-none" style="right: 12px; top: 50%; transform: translateY(-50%); font-size: 46px; color: rgba(255, 255, 255, 0.035); letter-spacing: -0.04em;">${escapeHTML(wmNum)}</div>
            <span class="relative z-10 flex items-center justify-center rounded-lg font-display font-black italic shrink-0" style="width: 34px; height: 34px; background-color: ${c}; color: #050507; font-size: 16px; padding-right: 2px; box-shadow: 0 0 14px ${c}45;">${escapeHTML(slotStr)}</span>
            <div class="relative z-10 flex flex-col min-w-0 flex-1" style="gap: 3px;">
                <span class="font-mono font-black uppercase leading-none" style="font-size: 9px; letter-spacing: 0.14em; color: ${c}; opacity: 0.9;">${discMicro}</span>
                <span class="font-display font-black uppercase tracking-wide text-xs sm:text-sm text-white leading-snug break-words">${escapeHTML(tStats(m.label))}</span>
            </div>
        </div>`;
    }).join('');

    // Si Statistiques est seul à droite (stackSubstats) et a <= 4 sous-stats, chacune prend une ligne complète
    const forceFullRows = stackSubstats && subList.length <= 4;

    const parsedSubs = subList.map((s, index) => {
        const raw = String(tStats(s.label) || '').trim();
        const noteMatch = raw.match(/\(([^)]+)\)/);
        const rawNote = noteMatch ? noteMatch[1].trim() : '';
        const note = rawNote ? rawNote.charAt(0).toUpperCase() + rawNote.slice(1) : '';
        const cleanLabel = raw.replace(/\s*\([^)]+\)/g, '').trim();
        const needsFullRow = forceFullRows || !!note || cleanLabel.length > 16;
        return {
            rank: index + 1,
            highlight: !!s.highlight,
            label: cleanLabel,
            note,
            fullRow: needsFullRow
        };
    });

    let pendingHalf = -1;
    parsedSubs.forEach((item, idx) => {
        if (item.fullRow) {
            if (pendingHalf !== -1) {
                parsedSubs[pendingHalf].fullRow = true;
                pendingHalf = -1;
            }
        } else {
            if (pendingHalf === -1) {
                pendingHalf = idx;
            } else {
                pendingHalf = -1;
            }
        }
    });
    if (pendingHalf !== -1) {
        parsedSubs[pendingHalf].fullRow = true;
    }

    const subHTML = parsedSubs.map(item => {
        const spanClass = item.fullRow ? 'col-span-2' : '';
        const cardStyle = item.highlight
            ? `background: linear-gradient(90deg, ${c}14 0%, #10131f 55%, #0d0f18 100%); border-color: ${c}48; padding: 9px 12px 9px 13px;`
            : `background-color: #0e1018; border-color: #202333; padding: 9px 12px 9px 13px;`;
        const barStyle = item.highlight
            ? `background-color: ${c}; box-shadow: 0 0 8px ${c}80;`
            : 'background-color: #2b2f44;';
        const badgeStyle = item.highlight
            ? `background-color: ${c}; color: #050507; box-shadow: 0 0 10px ${c}45;`
            : 'background-color: #171a26; border: 1px solid #2a2e42; color: #a1a1aa;';
        const textStyle = item.highlight ? 'color: #ffffff;' : 'color: #d4d4d8;';
        const noteStyle = item.highlight
            ? `background-color: ${c}16; border-color: ${c}45; color: #f4f4f5;`
            : 'background-color: #090a0f; border-color: #26293b; color: #a1a1aa;';
        const noteHTML = item.note
            ? `<span class="text-[10px] font-semibold border px-2 py-0.5 rounded-md shrink-0 leading-tight" style="${noteStyle}">${escapeHTML(item.note).replace(/ %/g, '&nbsp;%')}</span>`
            : '';

        return `
        <div class="${spanClass} relative overflow-hidden flex items-center justify-between flex-wrap gap-2 rounded-xl border shadow-inner" style="${cardStyle}">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 2.5px; ${barStyle}"></div>
            <div class="relative z-10 flex items-center gap-2.5 min-w-0">
                <span class="rounded-md font-display font-black italic flex items-center justify-center shrink-0 leading-none" style="width: 24px; height: 24px; font-size: 11px; padding-right: 1px; ${badgeStyle}">${item.rank}</span>
                <span class="font-display font-black text-[11px] sm:text-xs uppercase tracking-wide leading-tight break-words" style="${textStyle}">${escapeHTML(item.label)}</span>
            </div>
            ${noteHTML}
        </div>`;
    }).join('');

    return `
    <div class="flex-1 flex flex-col">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-6" style="border-color: ${c};">${txt.statistics}</${secTag}>
        <div class="flex-1 flex flex-col gap-3 mb-5">
            ${mainHTML}
        </div>
        <div class="p-4 rounded-xl border flex flex-col" style="background-color: #0b0c12; border-color: #232535;">
            <div class="flex items-center gap-2 border-b pb-3 mb-3.5" style="border-color: #1d2030;">
                <span class="rounded-full shrink-0" style="width: 6px; height: 6px; background-color: ${c}; box-shadow: 0 0 8px ${c};"></span>
                <span class="font-display font-black text-[10px] text-zinc-300 uppercase tracking-widest leading-none">${txt.substatsPrio}</span>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
                ${subHTML}
            </div>
        </div>
    </div>`;
}

function buildEngines(data, c, txt) {
    const { secTag } = getGuideHeadingTags();
    const enginesList = data.engines || [];
    const isOddTotal = enginesList.length % 2 !== 0;
    const isEn = currentLang === 'en';

    const enginesHTML = enginesList.map((eng, index) => {
        const isFirst = index === 0;
        const rankNum = index + 1;
        const wmNum = String(rankNum).padStart(2, '0');
        const spanClass = (isFirst && isOddTotal) ? 'col-span-full' : '';

        const cardStyle = isFirst
            ? `background: linear-gradient(90deg, ${c}16 0%, #0e101a 52%, #0b0c12 100%); border-color: ${c}50; box-shadow: 0 0 20px ${c}18;`
            : `background: linear-gradient(90deg, #11131e 0%, #0b0c12 58%); border-color: #232535;`;
        const barStyle = isFirst
            ? `background-color: ${c}; box-shadow: 0 0 10px ${c}80;`
            : 'background-color: #2b2f44;';
        const iconBoxStyle = isFirst
            ? `width: 58px; height: 58px; background: radial-gradient(circle at 50% 45%, ${c}2b 0%, #07080d 76%); border-color: ${c}55; box-shadow: inset 0 0 12px ${c}20;`
            : 'width: 58px; height: 58px; background: radial-gradient(circle at 50% 45%, rgba(255,255,255,0.09) 0%, #07080d 76%); border-color: #282c3f;';
        const rankStyle = isFirst
            ? `background-color: ${c}; color: #050507; box-shadow: 0 0 10px ${c}45;`
            : 'background-color: #171a26; border: 1px solid #2a2e42; color: #d4d4d8;';
        const tagBg = isFirst ? `${c}1e` : '#131520';
        const tagBorder = isFirst ? `${c}48` : '#26293b';
        const tagColor = isFirst ? c : '#a1a1aa';
        const titleColor = isFirst ? '#ffffff' : '#e4e4e7';

        const imgSrc = `assets/W-Engine/${(eng.img || '').replace('.png', '.webp')}`;
        const isPlaceholder = !eng.name || String(eng.name).toLowerCase() === 'nothing';
        const engineAttr = isPlaceholder ? '' : `data-engine="${escapeHTML(eng.name)}" ${KB_BTN_ATTRS}`;
        const cursorClass = isPlaceholder ? 'cursor-default' : 'cursor-pointer';
        const displayName = tEngine(eng.name);

        // Extraction optionnelle du % de performance dans le tag (ex: "(85,4 %)")
        const rawTag = String(tData(eng.tag) || '');
        const pctMatch = rawTag.match(/\(\s*(~?\s*\d+(?:[.,]\d+)?)\s*%\s*\)/);
        const pctNum = pctMatch ? parseFloat(pctMatch[1].replace('~', '').replace(',', '.').trim()) : null;
        const pctWidth = (pctNum !== null && !Number.isNaN(pctNum)) ? Math.min(100, Math.max(8, pctNum)) : null;
        const pctLabel = pctMatch ? `${escapeHTML(pctMatch[1].replace(/\s+/g, ''))}${isEn ? '%' : '&nbsp;%'}` : '';
        const cleanTag = pctMatch ? rawTag.replace(pctMatch[0], '').replace(/\s{2,}/g, ' ').trim() : rawTag;

        const tagHTML = cleanTag
            ? `<span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded border w-fit leading-tight" style="background-color: ${tagBg}; color: ${tagColor}; border-color: ${tagBorder};">${formatTag(cleanTag)}</span>`
            : '';

        const pctBadgeHTML = pctWidth !== null
            ? `<span class="font-mono font-black text-xs leading-none shrink-0" style="margin-left: auto; color: ${isFirst ? c : '#d4d4d8'};">${pctLabel}</span>`
            : '';

        const pctBarHTML = pctWidth !== null
            ? `<div class="w-full rounded-full overflow-hidden mt-2" style="height: 3px; background-color: #181b28;">
                   <div class="h-full rounded-full" style="width: ${pctWidth}%; background-color: ${isFirst ? c : `${c}75`}; ${isFirst ? `box-shadow: 0 0 8px ${c}80;` : ''}"></div>
               </div>`
            : '';

        const watermarkHTML = pctWidth === null
            ? `<div class="absolute pointer-events-none select-none font-display font-black italic leading-none" style="right: 36px; top: 50%; transform: translateY(-50%); font-size: 40px; color: rgba(255, 255, 255, 0.03); letter-spacing: -0.04em;">${wmNum}</div>`
            : '';

        return `
        <div ${engineAttr} class="${spanClass} ${cursorClass} relative overflow-hidden flex items-center gap-4 p-3.5 rounded-xl border shadow-inner" style="${cardStyle}">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; ${barStyle}"></div>
            ${watermarkHTML}
            ${isPlaceholder ? '' : '<div class="sheen"></div>'}
            <div class="relative z-10 rounded-xl border overflow-hidden shrink-0 p-1 flex items-center justify-center" style="${iconBoxStyle}">
                <img src="${imgSrc}" alt="${escapeHTML(displayName)}" loading="lazy" decoding="async" class="w-full h-full object-contain">
            </div>
            <div class="relative z-10 flex flex-col justify-center flex-1 min-w-0 pr-8">
                <div class="flex items-center gap-1.5 mb-1.5 flex-wrap">
                    <span class="rounded font-display font-black italic leading-none shrink-0" style="font-size: 10.5px; padding: 3px 6px 3px 5px; ${rankStyle}">#${rankNum}</span>
                    ${tagHTML}
                    ${pctBadgeHTML}
                </div>
                <span title="${escapeHTML(displayName)}" class="font-display font-black text-xs sm:text-sm uppercase tracking-wide truncate" style="color: ${titleColor};">${escapeHTML(displayName)}</span>
                ${pctBarHTML}
            </div>
        </div>`;
    }).join('');

    return `
    <div id="guide-sec-engines" style="scroll-margin-top: 96px;" class="mb-14">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-6" style="border-color: ${c};">${txt.engines}</${secTag}>
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
            ${enginesHTML}
        </div>
    </div>`;
}

function buildTeams(agentName, data, c, txt) {
    const { secTag } = getGuideHeadingTags();
    const teamsList = data.teams || [];
    const teamsHTML = teamsList.map((team, index) => {
        const isFirst = index === 0;
        const cardStyle = isFirst
            ? `background: linear-gradient(110deg, ${c}14 0%, #0e101a 48%, #0b0c12 100%); border-color: ${c}4c; box-shadow: 0 0 22px ${c}14;`
            : `background: linear-gradient(110deg, #11131e 0%, #0b0c12 58%); border-color: #232535;`;
        const barStyle = isFirst
            ? `background-color: ${c}; box-shadow: 0 0 10px ${c}80;`
            : 'background-color: #2b2f44;';
        const dotStyle = isFirst
            ? `background-color: ${c}; box-shadow: 0 0 8px ${c};`
            : 'background-color: #3f4562;';
        const tagBg = isFirst ? `${c}1e` : '#131520';
        const tagColor = isFirst ? c : '#a1a1aa';
        const tagBorder = isFirst ? `${c}48` : '#26293b';

        const membersList = team.members || [];
        const membersHTML = membersList.map((m, i) => {
            const memberCard = buildTeamMember(m, i, agentName);
            const separator = (i < membersList.length - 1)
                ? `<div class="flex items-center shrink-0 select-none" style="width: clamp(22px, 4vw, 44px); transform: translateY(-12px);">
                       <div class="flex-1" style="height: 1px; background: linear-gradient(90deg, transparent, #2d3146);"></div>
                       <span class="flex items-center justify-center rounded-full font-mono font-black shrink-0" style="width: 18px; height: 18px; font-size: 11px; line-height: 1; background-color: #131520; border: 1px solid #2a2e42; color: #71717a;">+</span>
                       <div class="flex-1" style="height: 1px; background: linear-gradient(90deg, #2d3146, transparent);"></div>
                   </div>`
                : '';
            return memberCard + separator;
        }).join('');

        return `
        <div class="border rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden group transition-colors" style="${cardStyle}">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; ${barStyle}"></div>

            <div class="flex flex-col mb-6 border-b pb-3 relative z-10" style="border-color: #1e2030;">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="rounded-full shrink-0" style="width: 7px; height: 7px; ${dotStyle}"></span>
                        <span class="text-white font-display font-black italic text-xl sm:text-2xl tracking-widest drop-shadow-md">${escapeHTML(tData(team.name))}</span>
                    </div>
                    <div class="flex items-center gap-2 flex-wrap">
                        ${buildVideoButton(team)}
                        <span class="text-[10px] font-bold uppercase border px-3 py-1 rounded tracking-wide shadow-sm" style="background-color: ${tagBg}; color: ${tagColor}; border-color: ${tagBorder};">${formatTag(tData(team.tag))}</span>
                    </div>
                </div>
            </div>

            <div class="flex items-center justify-between gap-1 sm:gap-2 relative z-10">
                ${membersHTML}
            </div>
        </div>`;
    }).join('');

    return `
    <div id="guide-sec-teams" style="scroll-margin-top: 96px; border-color: #232535;" class="border-t pt-10">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-8" style="border-color: ${c};">${txt.teams}</${secTag}>
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
            ${teamsHTML}
        </div>
    </div>`;
}

// --- GESTIONNAIRE D'INTERACTION DES MINDSCAPES ---
if (typeof window !== 'undefined') {
    window.setMindscape = function(idx, color) {
        const modal = document.getElementById('agentDetailModal');
        if (!modal) return;

        const tabs = modal.querySelectorAll('.ms-tab-btn');
        const panels = modal.querySelectorAll('.ms-panel-card');

        tabs.forEach((tab, i) => {
            const isActive = (i === idx);
            tab.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            if (isActive) {
                tab.style.backgroundColor = color;
                tab.style.color = '#050507';
                tab.style.borderColor = color;
                tab.style.boxShadow = `0 0 18px ${color}60`;
                tab.classList.add('scale-[1.02]', 'z-10');
            } else {
                tab.style.backgroundColor = '#11131d';
                tab.style.color = '#71717a';
                tab.style.borderColor = '#232535';
                tab.style.boxShadow = 'none';
                tab.classList.remove('scale-[1.02]', 'z-10');
            }
        });

        panels.forEach((panel, i) => {
            if (i === idx) {
                panel.classList.remove('hidden');
                panel.style.animation = 'none';
                void panel.offsetWidth; // Force le recalcul pour rejouer l'animation
                panel.style.animation = 'msSlideFade 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards';
            } else {
                panel.classList.add('hidden');
            }
        });
    };
}

// --- GESTIONNAIRES D'INTERACTION DE LA CONSOLE TACTIQUE (GAMEPLAY) ---
if (typeof window !== 'undefined') {
    window.setGameplayTab = function(idx) {
        const root = document.getElementById('guide-sec-gameplay');
        if (!root) return;

        const track = root.querySelector('.gp-tab-track');
        if (track) track.style.setProperty('--gp-idx', String(idx));

        root.querySelectorAll('.gp-tab-btn').forEach((btn, i) => {
            const active = i === idx;
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
            btn.style.color = active ? '#000000' : '#a1a1aa';
        });

        root.querySelectorAll('.gp-panel').forEach((panel, i) => {
            panel.classList.toggle('hidden', i !== idx);
        });
    };

    window.setGameplayStep = function(idx, color) {
        const root = document.getElementById('guide-sec-gameplay');
        if (!root) return;

        const btns = root.querySelectorAll('.gp-step-btn');
        const details = root.querySelectorAll('.gp-step-detail');
        if (!btns.length) return;

        const safeIdx = Math.max(0, Math.min(idx, btns.length - 1));
        root.setAttribute('data-gp-step', String(safeIdx));

        btns.forEach((btn, i) => {
            const active = i === safeIdx;
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            btn.style.background = active ? `linear-gradient(90deg, ${color}24 0%, #131624 100%)` : '#11131d';
            btn.style.borderColor = active ? color : '#232535';
            btn.style.color = active ? '#ffffff' : '#a1a1aa';
            btn.style.boxShadow = active ? `0 0 14px ${color}2a` : 'none';
            const numBadge = btn.querySelector('.gp-step-num');
            if (numBadge) {
                numBadge.style.backgroundColor = active ? color : '#1c1f2e';
                numBadge.style.color = active ? '#050507' : '#a1a1aa';
            }
        });

        details.forEach((el, i) => {
            el.classList.toggle('hidden', i !== safeIdx);
        });

        const counter = root.querySelector('.gp-step-counter');
        if (counter) {
            counter.textContent = `${String(safeIdx + 1).padStart(2, '0')} / ${String(btns.length).padStart(2, '0')}`;
        }

        const progressBar = root.querySelector('.gp-progress-bar');
        if (progressBar) {
            progressBar.style.transform = `scaleX(${(safeIdx + 1) / btns.length})`;
        }
    };

    window.stepGameplayCombo = function(delta, color) {
        const root = document.getElementById('guide-sec-gameplay');
        if (!root) return;
        const total = root.querySelectorAll('.gp-step-btn').length;
        if (!total) return;
        const current = parseInt(root.getAttribute('data-gp-step') || '0', 10) || 0;
        const next = (current + delta + total) % total;
        window.setGameplayStep(next, color);
    };
}

export function buildGameplay(gameplay, c) {
    if (!gameplay || typeof gameplay !== 'object') return '';

    const { secTag, subTag } = getGuideHeadingTags();
    const isEn = currentLang === 'en';
    const sectionTitle = isEn ? 'How to Play' : 'Comment Jouer';
    const tabLabels = isEn
        ? ['Overview', 'Stun Combo', '<span class="sm:hidden">Tips</span><span class="hidden sm:inline">Tips &amp; Pulls</span>']
        : ["L'Essentiel", 'Combo Stun', '<span class="sm:hidden">Astuces</span><span class="hidden sm:inline">Astuces &amp; Pulls</span>'];

    // --- ONGLET 1 : L'ESSENTIEL (3 ÉTAPES HUD) ---
    const summaryHTML = gameplay.roleSummary
        ? `<p class="text-zinc-300 text-xs sm:text-sm leading-relaxed mb-4 border-l-2 pl-3" style="border-color: ${c};">${escapeHTML(tData(gameplay.roleSummary)).replace(/ %/g, '&nbsp;%')}</p>`
        : '';

    const mechanicsHTML = (gameplay.mechanics || []).map((mech, idx) => {
        const rawBadge = String(tData(mech.badge) || '').trim();
        const badgeMatch = rawBadge.match(/^(\d{1,2})\s*[•·\-–]\s*(.+)$/);
        const stepNum = badgeMatch ? badgeMatch[1].padStart(2, '0') : String(idx + 1).padStart(2, '0');
        const stepPhase = badgeMatch ? badgeMatch[2].trim() : rawBadge;

        return `
        <div class="relative overflow-hidden border rounded-xl p-4 flex flex-col gap-2 shadow-inner" style="background: linear-gradient(125deg, ${c}12 0%, #10131e 48%, #0b0c12 100%); border-color: #232535;">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; background-color: ${c}; box-shadow: 0 0 10px ${c}75;"></div>
            <div class="absolute pointer-events-none select-none font-display font-black italic leading-none" style="right: 10px; top: 6px; font-size: 46px; color: rgba(255, 255, 255, 0.032); letter-spacing: -0.04em;">${escapeHTML(stepNum)}</div>
            <div class="relative z-10 flex items-center gap-2 flex-wrap">
                <span class="rounded-md font-display font-black italic flex items-center justify-center shrink-0 leading-none" style="width: 24px; height: 22px; font-size: 10.5px; padding-right: 1px; background-color: ${c}; color: #050507; box-shadow: 0 0 10px ${c}40;">${escapeHTML(stepNum)}</span>
                ${stepPhase ? `<span class="text-[9.5px] font-mono font-black uppercase tracking-widest leading-none" style="color: ${c};">${escapeHTML(stepPhase)}</span>` : ''}
            </div>
            <${subTag} class="relative z-10 text-white font-display font-black uppercase text-xs sm:text-sm tracking-wide leading-snug">${escapeHTML(tData(mech.title))}</${subTag}>
            <p class="relative z-10 text-zinc-400 text-xs leading-relaxed">${escapeHTML(tData(mech.desc)).replace(/ %/g, '&nbsp;%')}</p>
        </div>`;
    }).join('');

    // --- ONGLET 2 : COMBO STUN INTERACTIF ---
    const combo = gameplay.combo || {};
    const steps = combo.steps || [];
    const totalStepsStr = String(steps.length).padStart(2, '0');
    const initialScale = steps.length > 0 ? (1 / steps.length).toFixed(4) : '1';

    const stepChipsHTML = steps.map((st, idx) => {
        const isFirst = idx === 0;
        const num = String(idx + 1).padStart(2, '0');
        return `
        <button type="button"
            onclick="window.setGameplayStep(${idx}, '${c}')"
            aria-pressed="${isFirst ? 'true' : 'false'}"
            class="gp-step-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style="background: ${isFirst ? `linear-gradient(90deg, ${c}24 0%, #131624 100%)` : '#11131d'}; border-color: ${isFirst ? c : '#232535'}; color: ${isFirst ? '#ffffff' : '#a1a1aa'}; box-shadow: ${isFirst ? `0 0 14px ${c}2a` : 'none'};">
            <span class="gp-step-num px-1.5 py-0.5 rounded font-display font-black italic leading-none" style="font-size: 9.5px; background-color: ${isFirst ? c : '#1c1f2e'}; color: ${isFirst ? '#050507' : '#a1a1aa'};">${num}</span>
            <span class="truncate max-w-[145px] sm:max-w-none">${escapeHTML(tData(st.short))}</span>
        </button>`;
    }).join('');

    const stepDetailsHTML = steps.map((st, idx) => {
        const isFirst = idx === 0;
        const num = String(idx + 1).padStart(2, '0');
        return `
        <div class="gp-step-detail ${isFirst ? '' : 'hidden'} relative">
            <div class="absolute pointer-events-none select-none font-display font-black italic leading-none hidden sm:block" style="right: 4px; top: 50%; transform: translateY(-50%); font-size: 54px; color: rgba(255, 255, 255, 0.032); letter-spacing: -0.04em;">${num}</div>
            <div class="relative z-10 flex items-center gap-2 mb-2 flex-wrap pr-12">
                <span class="rounded-md font-display font-black italic leading-none px-1.5 py-1" style="font-size: 10px; background-color: ${c}; color: #050507; box-shadow: 0 0 10px ${c}40;">${num}</span>
                <span class="px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-widest border" style="color: ${c}; background-color: ${c}18; border-color: ${c}45;">${escapeHTML(tData(st.phase))}</span>
                <span class="text-white font-display font-black uppercase text-xs sm:text-sm tracking-wide">${escapeHTML(tData(st.short))}</span>
            </div>
            <p class="relative z-10 text-zinc-300 text-xs sm:text-sm leading-relaxed sm:pr-16">${escapeHTML(tData(st.detail)).replace(/ %/g, '&nbsp;%')}</p>
        </div>`;
    }).join('');

    // --- ONGLET 3 : ASTUCES, BANGBOU & INVESTISSEMENT ---
    const tipStyles = {
        warn: { label: isEn ? 'AVOID' : 'À ÉVITER', accent: '#f59e0b', bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.45)', text: '#fbbf24' },
        do:   { label: isEn ? 'KEY'   : 'ESSENTIEL', accent: '#22c55e', bg: 'rgba(34,197,94,0.14)',  border: 'rgba(34,197,94,0.45)',  text: '#4ade80' },
        tip:  { label: isEn ? 'TIP'   : 'ASTUCE',   accent: c,         bg: `${c}18`,                border: `${c}48`,               text: c }
    };

    const tipsList = gameplay.tips || [];
    const tipsColsClass = tipsList.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2';
    const tipsHTML = tipsList.map((tip) => {
        const st = tipStyles[tip.type] || tipStyles.tip;
        return `
        <div class="relative overflow-hidden border rounded-xl p-4 flex flex-col gap-2 shadow-inner" style="background: linear-gradient(125deg, ${st.accent}12 0%, #10131e 48%, #0b0c12 100%); border-color: #232535;">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; background-color: ${st.accent}; box-shadow: 0 0 8px ${st.accent}70;"></div>
            <div class="relative z-10 flex items-center gap-2 flex-wrap">
                <span class="px-1.5 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-wider border leading-none shrink-0" style="background-color: ${st.bg}; border-color: ${st.border}; color: ${st.text};">${st.label}</span>
                <span class="text-white font-display font-black uppercase text-xs tracking-wide leading-snug">${escapeHTML(tData(tip.title))}</span>
            </div>
            <p class="relative z-10 text-zinc-400 text-[11px] sm:text-xs leading-relaxed">${escapeHTML(tData(tip.desc)).replace(/ %/g, '&nbsp;%')}</p>
        </div>`;
    }).join('');

    const bangbooHTML = gameplay.bangboo ? `
        <div class="relative overflow-hidden border rounded-xl p-4 flex flex-col justify-between gap-2.5 shadow-inner" style="background: linear-gradient(120deg, ${c}10 0%, #0d0f18 55%, #090a0f 100%); border-color: #232535;">
            <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; background-color: ${c}; box-shadow: 0 0 8px ${c}70;"></div>
            <div class="relative z-10 flex items-center gap-2 border-b pb-2.5" style="border-color: #1d2030;">
                <span class="rounded-full shrink-0" style="width: 6px; height: 6px; background-color: ${c}; box-shadow: 0 0 8px ${c};"></span>
                <span class="font-display font-black text-[10px] uppercase tracking-widest text-zinc-400 leading-none">${isEn ? 'BiS Bangboo' : 'Bangbou BiS'}</span>
            </div>
            <div class="relative z-10 flex flex-col gap-1 my-auto">
                <span class="font-display font-black text-xs sm:text-sm uppercase tracking-wide" style="color: ${c};">${escapeHTML(tData(gameplay.bangboo.name))}</span>
                <p class="text-[11px] sm:text-xs text-zinc-400 leading-relaxed">${escapeHTML(tData(gameplay.bangboo.desc)).replace(/ %/g, '&nbsp;%')}</p>
            </div>
        </div>` : '';

    const investSteps = (gameplay.investment || []).map((inv, idx, arr) => {
        const arrow = idx < arr.length - 1
            ? `<svg class="w-3.5 h-3.5 text-zinc-600 shrink-0" style="align-self: center;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>`
            : '';
        const invStyle = inv.highlight
            ? `background: linear-gradient(135deg, ${c}16 0%, #10131e 65%); border-color: ${c}55;`
            : 'background-color: #10121b; border-color: #232535;';
        const stepBadgeStyle = inv.highlight
            ? `background-color: ${c}; color: #050507; box-shadow: 0 0 8px ${c}45;`
            : 'background-color: #1c1f2e; border: 1px solid #2a2e42; color: #e4e4e7;';
        return `
        <div class="flex-1 min-w-[96px] border rounded-lg p-2.5 flex flex-col justify-center gap-1" style="${invStyle}">
            <div class="flex items-center gap-1.5">
                <span class="px-1.5 py-0.5 rounded font-display font-black italic leading-none shrink-0" style="font-size: 9.5px; ${stepBadgeStyle}">${escapeHTML(inv.step)}</span>
                <span class="text-[10px] font-display font-black text-white uppercase truncate">${escapeHTML(tData(inv.label))}</span>
            </div>
            <span class="text-[10px] text-zinc-400 leading-snug">${escapeHTML(tData(inv.note)).replace(/ %/g, '&nbsp;%')}</span>
        </div>${arrow}`;
    }).join('');

    const investHTML = investSteps ? `
        <div class="border rounded-xl p-4 flex flex-col justify-between gap-2.5 shadow-inner" style="background-color: #090a0f; border-color: #232535;">
            <div class="flex items-center gap-2 border-b pb-2.5" style="border-color: #1d2030;">
                <span class="rounded-full shrink-0" style="width: 6px; height: 6px; background-color: ${c}; box-shadow: 0 0 8px ${c};"></span>
                <span class="font-display font-black text-[10px] uppercase tracking-widest text-zinc-400 leading-none">${isEn ? 'Pull Priority' : 'Priorité des tirages'}</span>
            </div>
            <div class="flex gap-2 flex-wrap sm:flex-nowrap flex-1" style="align-items: stretch;">${investSteps}</div>
        </div>` : '';

    return `
    <div id="guide-sec-gameplay" data-gp-step="0" style="scroll-margin-top: 96px; --gp-accent: ${c}; border-color: #232535;" class="mt-14 border-t pt-10">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-6" style="border-color: ${c};">${sectionTitle}</${secTag}>

        <div class="border rounded-2xl p-4 sm:p-6 shadow-2xl relative overflow-hidden" style="background: linear-gradient(135deg, #0d0f17 0%, #090a0f 100%); border-color: #232535;">
            <div class="absolute -left-16 -bottom-16 w-56 h-56 rounded-full blur-3xl pointer-events-none opacity-15" style="background-color: ${c};"></div>
            <div class="absolute right-4 bottom-0 text-[72px] sm:text-[105px] font-display font-black text-white/[0.025] italic select-none pointer-events-none leading-none">H.D.D.</div>

            <!-- Sélecteur 3 onglets GPU -->
            <div class="gp-tab-track mb-5 relative z-10" role="tablist" style="--gp-idx: 0;">
                <div class="gp-tab-indicator"></div>
                ${tabLabels.map((lbl, i) => `
                    <button type="button" role="tab"
                        aria-selected="${i === 0 ? 'true' : 'false'}"
                        onclick="window.setGameplayTab(${i})"
                        class="gp-tab-btn py-2 sm:py-2.5 px-1.5 text-[10px] sm:text-xs font-display font-black uppercase tracking-wider text-center cursor-pointer select-none truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                        style="border-radius: 10px; color: ${i === 0 ? '#050507' : '#a1a1aa'};">
                        ${lbl}
                    </button>
                `).join('')}
            </div>

            <!-- PANNEAU 1 : L'ESSENTIEL -->
            <div class="gp-panel relative z-10">
                ${summaryHTML}
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    ${mechanicsHTML}
                </div>
            </div>

            <!-- PANNEAU 2 : COMBO STUN INTERACTIF -->
            <div class="gp-panel hidden relative z-10">
                <div class="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="rounded-full shrink-0" style="width: 7px; height: 7px; background-color: ${c}; box-shadow: 0 0 8px ${c};"></span>
                        <span class="text-white font-display font-black uppercase text-xs sm:text-sm tracking-wide">${escapeHTML(tData(combo.title))}</span>
                        ${combo.tag ? `<span class="text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border border-amber-500/40 bg-amber-500/10 text-amber-300">${escapeHTML(tData(combo.tag))}</span>` : ''}
                    </div>
                    <div class="flex items-center gap-1.5">
                        <span class="gp-step-counter text-[10px] font-mono font-bold text-zinc-400 mr-1">01 / ${totalStepsStr}</span>
                        <button type="button" onclick="window.stepGameplayCombo(-1, '${c}')" aria-label="${isEn ? 'Previous step' : 'Étape précédente'}" class="w-7 h-7 rounded-lg hover:bg-zinc-800 border text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60" style="background-color: #131520; border-color: #26293b;">
                            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
                        </button>
                        <button type="button" onclick="window.stepGameplayCombo(1, '${c}')" aria-label="${isEn ? 'Next step' : 'Étape suivante'}" class="w-7 h-7 rounded-lg hover:bg-zinc-800 border text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60" style="background-color: #131520; border-color: #26293b;">
                            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
                        </button>
                    </div>
                </div>

                <!-- Séquence d'étapes -->
                <div class="flex flex-wrap items-center gap-2 mb-4">
                    ${stepChipsHTML}
                </div>

                <!-- Lecteur HUD d'étape avec barre de progression GPU -->
                <div class="border rounded-xl relative overflow-hidden shadow-inner" style="background: linear-gradient(90deg, ${c}12 0%, #0c0e16 42%, #090a0f 100%); border-color: ${c}40;">
                    <div class="absolute pointer-events-none" style="top: 0; bottom: 0; left: 0; width: 3px; background-color: ${c}; box-shadow: 0 0 10px ${c}80;"></div>
                    <div class="h-0.5 w-full" style="background-color: #1c1f2e;">
                        <div class="gp-progress-bar h-full w-full" style="background-color: ${c}; transform: scaleX(${initialScale});"></div>
                    </div>
                    <div class="p-4 min-h-[112px] sm:min-h-[86px] flex flex-col justify-center">
                        ${stepDetailsHTML}
                    </div>
                </div>
            </div>

            <!-- PANNEAU 3 : ASTUCES & TIRAGES -->
            <div class="gp-panel hidden relative z-10">
                <div class="flex flex-col gap-3.5">
                    <div class="grid grid-cols-1 ${tipsColsClass} gap-3">
                        ${tipsHTML}
                    </div>
                    ${(bangbooHTML || investHTML) ? `<div class="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-3">${bangbooHTML}${investHTML}</div>` : ''}
                </div>
            </div>
        </div>
    </div>`;
}

export function buildMindscapes(mindscapes, c) {
    if (!mindscapes || !Array.isArray(mindscapes) || mindscapes.length === 0) return '';

    const { secTag, subTag } = getGuideHeadingTags();
    const isEn = currentLang === 'en';
    const statusText = isEn ? 'RESONANCE ACTIVE' : 'RÉSONANCE ACTIVE';

    // 1. Boutons Sélecteurs (M1, M2, M4, M6)
    const tabsHTML = mindscapes.map((ms, index) => {
        const isFirst = index === 0;
        const initialBg = isFirst ? c : '#11131d';
        const initialColor = isFirst ? '#050507' : '#71717a';
        const initialBorder = isFirst ? c : '#232535';
        const initialShadow = isFirst ? `box-shadow: 0 0 18px ${c}60;` : '';
        const initialScale = isFirst ? 'scale-[1.02] z-10' : '';
        const rankLabel = escapeHTML(ms.rank || `M${index + 1}`);

        return `
        <button type="button"
            onclick="window.setMindscape(${index}, '${c}')"
            aria-pressed="${isFirst ? 'true' : 'false'}"
            class="ms-tab-btn py-2.5 sm:py-3 rounded-xl border font-black text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 select-none cursor-pointer flex items-center justify-center hover:text-white hover:border-zinc-500 ${initialScale}"
            style="background-color: ${initialBg}; color: ${initialColor}; border-color: ${initialBorder}; ${initialShadow}">
            ${rankLabel}
        </button>`;
    }).join('');

    // 2. Écrans d'affichage holographique
    const panelsHTML = mindscapes.map((ms, index) => {
        const isFirst = index === 0;
        const rankText = escapeHTML(ms.rank || `M${index + 1}`);

        return `
        <div class="ms-panel-card ${isFirst ? '' : 'hidden'} relative z-10">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5 border-b pb-3" style="border-color: #1e2030;">
                <div class="flex items-center gap-3">
                    <span class="font-black text-xs px-2.5 py-1 rounded-md border tracking-widest uppercase shadow-sm" style="color: ${c}; background-color: ${c}15; border-color: ${c}40;">
                        ${rankText}
                    </span>
                    <${subTag} class="text-white font-display font-black uppercase tracking-wide text-base sm:text-lg drop-shadow-md">
                        ${escapeHTML(tData(ms.title))}
                    </${subTag}>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-widest uppercase text-zinc-500 hidden sm:inline-block">
                    ${statusText}
                </span>
            </div>
            <p class="text-zinc-300 text-xs sm:text-sm leading-relaxed sm:leading-loose font-normal pr-2 sm:pr-8">
                ${escapeHTML(tData(ms.desc))}
            </p>
        </div>`;
    }).join('');

    return `
    <div id="guide-sec-mindscapes" style="scroll-margin-top: 96px; border-color: #232535;" class="mt-14 border-t pt-10">
        <${secTag} class="text-white font-display font-black text-2xl uppercase border-l-4 pl-4 leading-none tracking-wide mb-6" style="border-color: ${c};">Mindscapes</${secTag}>

        <div class="border rounded-2xl p-4 sm:p-6 shadow-2xl relative overflow-hidden group" style="background: linear-gradient(135deg, #0d0f17 0%, #090a0f 100%); border-color: #232535;">
            <!-- Lueur diffuse de fond -->
            <div class="absolute -right-16 -top-16 w-56 h-56 rounded-full blur-3xl pointer-events-none opacity-20" style="background-color: ${c};"></div>
            
            <!-- Filigrane matriciel géant -->
            <div class="absolute right-4 bottom-0 text-[80px] sm:text-[110px] font-display font-black text-white/[0.03] italic select-none pointer-events-none leading-none">
                MINDSCAPES
            </div>

            <!-- Grille des 4 sélecteurs -->
            <div class="grid grid-cols-4 gap-2 sm:gap-3 mb-5 relative z-10 w-full">
                ${tabsHTML}
            </div>

            <!-- Conteneur d'affichage dynamique -->
            <div class="min-h-[140px] sm:min-h-[100px] flex flex-col justify-center relative">
                ${panelsHTML}
            </div>
        </div>
    </div>`;
}

// --- FONCTION PRINCIPALE (ASSEMBLAGE) ---

export function generateGuideFromData(agentName, data, mindscapesDB, agentMeta = null, gameplayDB = null) {
    const iconName = data.elementIcon || iconMap[data.element] || 'physique.webp';
    const c = data.color || '#d7f70c';
    const txt = ui[currentLang] || ui.fr;

    const gameplayHTML = gameplayDB
        ? buildGameplay(gameplayDB[agentName], c)
        : `<div id="guide-gameplay-slot" data-color="${escapeHTML(c)}"></div>`;

    const mindscapesHTML = mindscapesDB
        ? buildMindscapes(mindscapesDB[agentName], c)
        : `<div id="guide-mindscapes-slot" data-color="${escapeHTML(c)}"></div>`;
    const placeSkillsLeft = (data.discs || []).length <= 2;
    const hasPlaceholder = (data.engines || []).some(e => String(e.img || '').toLowerCase().includes('nothing'));
    const statusBannerHTML = buildStatusBanner(agentMeta?.status || (hasPlaceholder ? 'upcoming' : null));

    return `
    <div class="max-w-[1400px] w-full mx-auto pb-20 pt-4 text-zinc-100">
        ${buildHeader(agentName, data, c, iconName, agentMeta)}
        ${statusBannerHTML}
        ${buildStats(data, c, txt)}

<div class="grid grid-cols-1 xl:grid-cols-2 gap-10 mb-14">
    <div class="flex flex-col gap-8">
        ${buildDiscs(data, c, txt)}
        ${placeSkillsLeft ? buildSkills(data, c, txt) : ''}
    </div>
    <div class="flex flex-col gap-8">
        ${buildStatPriority(data, c, txt, placeSkillsLeft)}
        ${!placeSkillsLeft ? buildSkills(data, c, txt) : ''}
    </div>
</div>

        ${buildEngines(data, c, txt)}
        ${buildTeams(agentName, data, c, txt)}
        ${gameplayHTML}
        ${mindscapesHTML}
    </div>
    `;
}
