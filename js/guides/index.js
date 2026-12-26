import { generateGenericGuide } from './generic.js';
import { generateGuideFromData, buildMindscapes, buildGameplay } from './template.js';

let cachedDatabase = null;
let cachedMindscapes = null;
let cachedGameplay = null;
const singleAgentCache = new Map();
const singleAgentInFlight = new Map();

function isLocalDevHost() {
    if (typeof location === 'undefined') return false;
    return location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.protocol === 'file:';
}

function fetchSingleAgentData(agentName) {
    const key = String(agentName).toLowerCase();
    if (singleAgentCache.has(key)) return Promise.resolve(singleAgentCache.get(key));
    if (singleAgentInFlight.has(key)) return singleAgentInFlight.get(key);

    const p = fetch(`./agents/${encodeURIComponent(agentName)}/data.json`, { priority: 'high' })
        .then(r => (r.ok ? r.json() : null))
        .then(payload => {
            if (payload && payload.name) {
                singleAgentCache.set(key, payload);
                singleAgentCache.set(String(payload.name).toLowerCase(), payload);
                return payload;
            }
            return null;
        })
        .catch(() => null)
        .finally(() => { singleAgentInFlight.delete(key); });

    singleAgentInFlight.set(key, p);
    return p;
}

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
            const persist = () => {
                try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch (_) {}
            };
            if (typeof requestIdleCallback === 'function') requestIdleCallback(persist, { timeout: 2000 });
            else setTimeout(persist, 0);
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

    // Voie rapide accès direct (/agents/Nom/) : 1 micro-JSON (~6 Ko) au lieu de 516 Ko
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

    // Voie express 1er tap carte : adopte la promesse déjà lancée dès touchstart/pointerdown sans doublon
    if (!cachedDatabase && window.__pendingCardAgent) {
        const pendingCard = window.__pendingCardAgent;
        window.__pendingCardAgent = null;
        const pendingKey = String(pendingCard.name || '').toLowerCase();
        if (pendingKey && pendingCard.promise && !singleAgentCache.has(pendingKey) && !singleAgentInFlight.has(pendingKey)) {
            const tracked = Promise.resolve(pendingCard.promise)
                .then(payload => {
                    if (payload && payload.name) {
                        singleAgentCache.set(pendingKey, payload);
                        singleAgentCache.set(String(payload.name).toLowerCase(), payload);
                        return payload;
                    }
                    return null;
                })
                .catch(() => null)
                .finally(() => { singleAgentInFlight.delete(pendingKey); });
            singleAgentInFlight.set(pendingKey, tracked);
        }
    }

    const key = String(agentName).toLowerCase();
    let single = !cachedDatabase ? singleAgentCache.get(key) : null;

    // 1er clic depuis l'accueil (hors localhost) : charge uniquement le micro-JSON (~5 Ko)
    // sans lancer agent_database.json (516 Ko) en concurrence, sauf s'il est déjà en cours de téléchargement
    if (!cachedDatabase && !single && !isLocalDevHost()) {
        const dbAlreadyInFlight = Boolean(window.__zzzDbPromises && window.__zzzDbPromises.zzz_agent_db);
        if (dbAlreadyInFlight) {
            const dbPromise = ensureAgentDatabase().catch(() => null);
            const fastResult = await Promise.race([
                fetchSingleAgentData(agentName).then(payload => (payload ? { type: 'single', payload } : null)),
                dbPromise.then(db => (db ? { type: 'db', db } : null))
            ]);
            if (fastResult && fastResult.type === 'single') {
                single = fastResult.payload;
            }
        } else {
            single = await fetchSingleAgentData(agentName);
        }
    }

    if (!cachedDatabase && single) {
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
