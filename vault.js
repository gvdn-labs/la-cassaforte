const VAULT_KEY = 'cassaforte.baule';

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

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { listVault, saveToVault, deleteFromVault, VAULT_KEY };
}