import { generateGenericGuide } from './generic.js';
import { generateGuideFromData, buildMindscapes, buildGameplay } from './template.js';

let cachedDatabase = null;
let cachedMindscapes = null;
let cachedGameplay = null;
const singleAgentCache = new Map();

function readSessionJSON(key) {
    try {
        const raw = sessionStorage.getItem(key);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
                return parsed;
            }
        }
    } catch (e) {
        try { sessionStorage.removeItem(key); } catch (_) {}
    }
    return null;
}

function fetchDbShared(url, storageKey) {
    if (typeof window.__zzzDbFetch === 'function') {
        return window.__zzzDbFetch(url, storageKey);
    }
    return fetch(url).then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
    }).then(data => {
        if (storageKey && data && typeof data === 'object' && Object.keys(data).length > 0) {
            try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch (_) {}
        }
        return data;
    });
}

function ensureAgentDatabase() {
    if (cachedDatabase) return Promise.resolve(cachedDatabase);
    cachedDatabase = readSessionJSON('zzz_agent_db');
    if (cachedDatabase) return Promise.resolve(cachedDatabase);

    return fetchDbShared('./js/data/agent_database.json', 'zzz_agent_db').then((dbData) => {
        if (dbData && typeof dbData === 'object' && Object.keys(dbData).length > 0) {
            cachedDatabase = dbData;
        }
        return cachedDatabase;
    });
}

function ensureMindscapesDatabase() {
    if (cachedMindscapes) return Promise.resolve(cachedMindscapes);
    cachedMindscapes = readSessionJSON('zzz_mindscapes_db');
    if (cachedMindscapes) return Promise.resolve(cachedMindscapes);

    return fetchDbShared('./js/data/mindscapes.json', 'zzz_mindscapes_db').then((msData) => {
        if (msData && typeof msData === 'object' && Object.keys(msData).length > 0) {
            cachedMindscapes = msData;
        }
        return cachedMindscapes;
    });
}

function ensureGameplayDatabase() {
    if (cachedGameplay) return Promise.resolve(cachedGameplay);
    cachedGameplay = readSessionJSON('zzz_gameplay_db');
    if (cachedGameplay) return Promise.resolve(cachedGameplay);

    return fetchDbShared('./js/data/gameplay.json', 'zzz_gameplay_db').then((gpData) => {
        if (gpData && typeof gpData === 'object' && Object.keys(gpData).length > 0) {
            cachedGameplay = gpData;
        }
        return cachedGameplay;
    });
}

// Option A : sur l'accueil, précharge uniquement agent_database.json (1 seule fois, 0 ms au clic)
export function preloadGuideDatabases() {
    return ensureAgentDatabase();
}

export async function getGuideHTML(agentName, agentMeta = null) {
    if (!cachedDatabase) {
        cachedDatabase = readSessionJSON('zzz_agent_db');
    }

    // Voie rapide accès direct (/agents/Nom/) : 1 micro-JSON (~6 Ko) au lieu de 711 Ko
    if (!cachedDatabase && window.__initialSingleAgent) {
        const pendingSingle = window.__initialSingleAgent;
        window.__initialSingleAgent = null;
        try {
            const payload = await pendingSingle;
            if (payload && payload.name) {
                singleAgentCache.set(String(payload.name).toLowerCase(), payload);
            }
        } catch (e) {}
    }

    const single = !cachedDatabase ? singleAgentCache.get(String(agentName).toLowerCase()) : null;
    if (single) {
        if (single.data) {
            return generateGuideFromData(
                agentName,
                single.data,
                { [agentName]: single.mindscapes || null },
                agentMeta,
                { [agentName]: single.gameplay || null }
            );
        }
        return generateGenericGuide(agentName, agentMeta);
    }

    if (!cachedDatabase) {
        try {
            await ensureAgentDatabase();
        } catch (error) {
            console.error("Erreur lors du chargement des guides :", error);
            if (!cachedDatabase) return generateGenericGuide(agentName, agentMeta);
        }
    }
    if (!cachedMindscapes) cachedMindscapes = readSessionJSON('zzz_mindscapes_db');
    if (!cachedGameplay) cachedGameplay = readSessionJSON('zzz_gameplay_db');

    if (cachedDatabase && cachedDatabase[agentName]) {
        return generateGuideFromData(agentName, cachedDatabase[agentName], cachedMindscapes, agentMeta, cachedGameplay);
    }
    return generateGenericGuide(agentName, agentMeta);
}

export async function getMindscapesHTML(agentName, color) {
    const single = singleAgentCache.get(String(agentName).toLowerCase());
    if (single && !cachedMindscapes) {
        return single.mindscapes ? buildMindscapes(single.mindscapes, color || '#d7f70c') : '';
    }
    try {
        await ensureMindscapesDatabase();
    } catch (e) {
        return '';
    }
    if (!cachedMindscapes || !cachedMindscapes[agentName]) return '';
    return buildMindscapes(cachedMindscapes[agentName], color || '#d7f70c');
}

export async function getGameplayHTML(agentName, color) {
    const single = singleAgentCache.get(String(agentName).toLowerCase());
    if (single && !cachedGameplay) {
        return single.gameplay ? buildGameplay(single.gameplay, color || '#d7f70c') : '';
    }
    try {
        await ensureGameplayDatabase();
    } catch (e) {
        return '';
    }
    if (!cachedGameplay || !cachedGameplay[agentName]) return '';
    return buildGameplay(cachedGameplay[agentName], color || '#d7f70c');
}
