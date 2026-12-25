import { currentLang, ui, tAgentName } from '../i18n.js';
import { colorMap, iconMap } from '../data/agents.js';
import { buildHeader, buildStatusPill } from './template.js';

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

export function generateGenericGuide(agentName, agentMeta = null) {
    const txt = ui[currentLang] || ui.fr;
    const isEn = currentLang === 'en';
    const displayName = tAgentName(agentName);
    const safeName = escapeHTML(displayName);
    const c = colorMap[agentMeta?.element] || '#d7f70c';
    const iconName = iconMap[agentMeta?.element] || 'physique.webp';
    const isUpcoming = agentMeta?.status === 'upcoming';
    const statusPillHTML = (isUpcoming || agentMeta?.status === 'beta')
        ? `<div class="mb-6">${buildStatusPill(agentMeta.status)}</div>`
        : '';

    const headerHTML = agentMeta
        ? buildHeader(agentName, {
            rank: agentMeta.rank || 'S',
            element: agentMeta.element || '',
            role: agentMeta.role || '',
            factionTitle: agentMeta.faction || ''
        }, c, iconName, agentMeta)
        : '';

    const subText = isUpcoming
        ? (isEn
            ? `Kit pending official release — discs, stats, and teams for <span class="text-zinc-200 font-bold">${safeName}</span> will be added upon launch.`
            : `Kit en attente de sortie officielle — les disques, stats et équipes pour <span class="text-zinc-200 font-bold">${safeName}</span> seront ajoutés dès sa disponibilité.`)
        : txt.encryptedArchive.replace('{name}', safeName);

    return `
    <div class="guide-content-wrap max-w-[1400px] w-full mx-auto pb-20 text-zinc-100">
        ${headerHTML}
        <div class="relative rounded-2xl border px-6 py-12 sm:py-16 flex flex-col items-center justify-center text-center overflow-hidden shadow-2xl stagger-anim" style="background-color: #0b0c12; border-color: #232535;">
            <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(circle at 50% 0%, ${c}18 0%, transparent 62%);"></div>
            <div class="relative z-10 flex flex-col items-center max-w-md">
                ${statusPillHTML}
                <svg class="w-16 h-16 sm:w-20 sm:h-20 text-zinc-600 mb-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                <${!document.querySelector('header h1') ? 'h2' : 'h3'} class="text-3xl sm:text-4xl font-display font-black uppercase text-white leading-tight tracking-wide drop-shadow-md">
                    Signal <span class="block text-zinc-500">${txt.signalAnalyzing}</span>
                </${!document.querySelector('header h1') ? 'h2' : 'h3'}>
                <p class="text-zinc-400 font-medium mt-4 text-xs sm:text-sm leading-relaxed">${subText}</p>
            </div>
        </div>
    </div>
    `;
}
