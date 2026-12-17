const VAULT_KEY = 'cassaforte.baule';
const VAULT_APP = 'la-cassaforte';
const VAULT_VERSION = 1;

function listVault(storage) {
  try {
    const raw = storage.getItem(VAULT_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function saveToVault(storage, name, payload) {
  const cleanName = (name || '').trim();
  if (!cleanName) throw new Error('Inserisci un nome per il messaggio');
  if (!payload) throw new Error('Nessun messaggio cifrato da salvare');
  const entries = listVault(storage);
  if (entries.some(e => e.name === cleanName)) throw new Error('Esiste già un messaggio con questo nome');
  entries.push({ name: cleanName, payload: payload, savedAt: new Date().toISOString() });
  storage.setItem(VAULT_KEY, JSON.stringify(entries));
  return entries;
}

function deleteFromVault(storage, name) {
  const entries = listVault(storage).filter(e => e.name !== name);
  storage.setItem(VAULT_KEY, JSON.stringify(entries));
  return entries;
}

function exportVault(storage) {
  return JSON.stringify({
    app: VAULT_APP,
    version: VAULT_VERSION,
    exportedAt: new Date().toISOString(),
    entries: listVault(storage),
  }, null, 2);
}

function importVault(storage, jsonText) {
  let data;
  try {
    data = JSON.parse(jsonText);
  } catch (e) {
    throw new Error('file non valido: non è un JSON leggibile');
  }
  const rawEntries = Array.isArray(data) ? data : (data && Array.isArray(data.entries) ? data.entries : null);
  if (!rawEntries) throw new Error('formato backup non riconosciuto');
  const clean = [];
  for (const e of rawEntries) {
    if (e && typeof e.name === 'string' && typeof e.payload === 'string' && e.name.trim() && e.payload) {
      clean.push({
        name: e.name.trim(),
        payload: e.payload,
        savedAt: typeof e.savedAt === 'string' ? e.savedAt : new Date().toISOString(),
      });
    }
  }
  if (!clean.length) throw new Error('nessuna voce valida nel backup');
  const existing = listVault(storage);
  const names = new Set(existing.map(e => e.name));
  let added = 0;
  let skipped = 0;
  for (const e of clean) {
    if (names.has(e.name)) {
      skipped++;
    } else {
      existing.push(e);
      names.add(e.name);
      added++;
    }
  }
  storage.setItem(VAULT_KEY, JSON.stringify(existing));
  return { added: added, skipped: skipped, total: existing.length };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { listVault, saveToVault, deleteFromVault, exportVault, importVault, VAULT_KEY };
}
