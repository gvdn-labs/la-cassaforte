const LANGS = ['it', 'en'];
const LANG_KEY = 'cassaforte.lang';

const I18N = {
  it: {
    docTitle: 'La Cassaforte — Cripta / Decripta',
    appName: 'La Cassaforte',
    subtitle: 'cripta · decripta',
    stampLine1: 'Riservato',
    stampLine2: 'AES-256',
    lblPassword: 'Parola d\'ordine',
    phPassword: 'la password che apre la cassaforte',
    pwHint: '(Ctrl+Invio per cifrare)',
    togglePw: 'Mostra o nascondi la parola d\'ordine',
    lblInput: 'Messaggio in chiaro / cifrato (Base64)',
    phInput: 'Scrivi qui il testo...',
    btnEncrypt: '🔒 Cifra',
    btnDecrypt: '🔓 Decifra',
    lblOutput: 'Risultato',
    phOutput: 'Il risultato apparirà qui...',
    btnCopy: '📋 Copia',
    btnClear: '🧹 Pulisci tutto',
    shareTitle: 'Condividi il messaggio cifrato',
    btnCopyLink: '🔗 Copia link',
    btnQr: '📱 QR',
    btnShare: '📤 Condividi…',
    phShareLink: 'il link apparirà qui',
    shareHint: 'Il link contiene solo testo cifrato (dopo # non viene mai inviato a un server). La parola d\'ordine va data su un canale separato: mai nello stesso messaggio!',
    shareWarn: '⚠️ Pagina aperta in locale (file://): il link contiene il percorso del tuo PC e non serve agli altri. Per condividere ora usa 📋 Copia (testo cifrato da incollare) o il QR; per avere link veri metti la pagina online (GitHub Pages) o avviala con python3 -m http.server.',
    hintBottom: 'Tutto resta nel tuo browser: il testo non esce mai dal computer. AES-256-GCM, chiave derivata dalla parola d\'ordine con PBKDF2.',
    vaultTitle: 'Il baule — salva qui il messaggio cifrato',
    phVaultName: 'nome del messaggio (es. \'appuntamento\')',
    btnSave: '💾 Salva nel baule',
    btnExport: '⬇ Esporta backup',
    btnImport: '⬆ Importa backup',
    vaultEmpty: 'Il baule è vuoto: cifra un messaggio e salvalo qui.',
    vaultSaved: ' · salvato il ',
    btnLoad: 'Carica',
    btnDelete: 'Elimina dal baule',
    btnShareEntry: 'Copia link di condivisione',
    bannerReceived: '📩 Hai aperto un link con un messaggio cifrato: inserisci la parola d\'ordine (data a voce o su un altro canale) e premi 🔓 Decifra.',
    footerTech: 'AES-256-GCM · PBKDF2 · 100% lato client: nessun dato esce dal browser',
    footerRepo: 'repo su GitHub',
    stEncrypting: 'Cifratura in corso...',
    stEncrypted: '✓ Testo cifrato! Copia il risultato, salvalo nel baule o condividilo.',
    stEncryptErr: '✗ Errore durante la cifratura.',
    stDecrypting: 'Decifratura in corso...',
    stDecrypted: '✓ Testo decifrato!',
    stDecryptErr: '✗ Parola d\'ordine errata o messaggio corrotto.',
    stNoInput: '✗ Scrivi prima un testo da cifrare.',
    stNoInputDec: '✗ Incolla prima un messaggio cifrato.',
    stNoPw: '✗ Inserisci la parola d\'ordine.',
    stCopied: '📋 Risultato copiato negli appunti',
    stLinkCopied: '🔗 Link copiato: invialo come preferisci (contiene solo testo cifrato).',
    stNoLink: '✗ Nessun link: cifra prima un messaggio.',
    stShareSent: '📤 Inviato dal foglio di condivisione!',
    stShareFallback: '📋 Messaggio + link copiati negli appunti (qui Web Share non è supportato).',
    stNoShare: '✗ Niente da condividere: cifra prima un messaggio.',
    stSaved: '💾 Salvato nel baule (nel browser c\'è solo il testo cifrato, mai in chiaro).',
    stExported: '⬇ Backup esportato: conservalo in un posto sicuro (contiene solo testi cifrati, mai in chiaro).',
    stImportedA: '⬆ Importati ',
    stImportedB: ' messaggi (',
    stImportedC: ' già presenti, saltati). Totale nel baule: ',
    stImportErr: '✗ Importazione fallita: ',
    stImportReadErr: '✗ Impossibile leggere il file.',
    stVaultEmptyExport: '✗ Il baule è vuoto: niente da esportare.',
    stLoaded: 'Messaggio caricato: premi Decifra con la parola d\'ordine.',
    stDeleted: '🗑 Messaggio eliminato dal baule.',
    stLocked: '🔒 Bloccata per inattività (5 min): i campi sono stati svuotati.',
    stCleared: '🧹 Campi puliti.',
    shareText: 'Messaggio cifrato con La Cassaforte 🔐 Apri questo link e inserisci la parola d\'ordine che ti ho dato a voce: ',
    qrAlt: 'QR del messaggio cifrato',
    ERR_VAULT_NAME: 'Inserisci un nome per il messaggio',
    ERR_VAULT_PAYLOAD: 'Nessun messaggio cifrato da salvare',
    ERR_VAULT_DUP: 'Esiste già un messaggio con questo nome',
    ERR_IMPORT_JSON: 'file non valido: non è un JSON leggibile',
    ERR_IMPORT_FORMAT: 'formato backup non riconosciuto',
    ERR_IMPORT_EMPTY: 'nessuna voce valida nel backup',
  },
  en: {
    docTitle: 'The Vault — Encrypt / Decrypt',
    appName: 'The Vault',
    subtitle: 'encrypt · decrypt',
    stampLine1: 'Classified',
    stampLine2: 'AES-256',
    lblPassword: 'Passphrase',
    phPassword: 'the password that opens the vault',
    pwHint: '(Ctrl+Enter to encrypt)',
    togglePw: 'Show or hide the passphrase',
    lblInput: 'Plain text / encrypted message (Base64)',
    phInput: 'Type your text here...',
    btnEncrypt: '🔒 Encrypt',
    btnDecrypt: '🔓 Decrypt',
    lblOutput: 'Result',
    phOutput: 'The result will appear here...',
    btnCopy: '📋 Copy',
    btnClear: '🧹 Clear all',
    shareTitle: 'Share the encrypted message',
    btnCopyLink: '🔗 Copy link',
    btnQr: '📱 QR',
    btnShare: '📤 Share…',
    phShareLink: 'the link will appear here',
    shareHint: 'The link contains only encrypted text (after # it is never sent to a server). Give the passphrase on a separate channel: never in the same message!',
    shareWarn: '⚠️ Page opened locally (file://): the link contains your PC path and is useless to others. To share now use 📋 Copy (encrypted text to paste) or the QR; for real links host the page online (GitHub Pages) or run python3 -m http.server.',
    hintBottom: 'Everything stays in your browser: text never leaves your computer. AES-256-GCM, key derived from the passphrase via PBKDF2.',
    vaultTitle: 'The vault — save the encrypted message here',
    phVaultName: 'message name (e.g. \'appointment\')',
    btnSave: '💾 Save to vault',
    btnExport: '⬇ Export backup',
    btnImport: '⬆ Import backup',
    vaultEmpty: 'The vault is empty: encrypt a message and save it here.',
    vaultSaved: ' · saved on ',
    btnLoad: 'Load',
    btnDelete: 'Delete from vault',
    btnShareEntry: 'Copy share link',
    bannerReceived: '📩 You opened a link with an encrypted message: enter the passphrase (given by voice or another channel) and press 🔓 Decrypt.',
    footerTech: 'AES-256-GCM · PBKDF2 · 100% client-side: no data leaves the browser',
    footerRepo: 'repo on GitHub',
    stEncrypting: 'Encrypting...',
    stEncrypted: '✓ Encrypted! Copy the result, save it to the vault or share it.',
    stEncryptErr: '✗ Encryption error.',
    stDecrypting: 'Decrypting...',
    stDecrypted: '✓ Decrypted!',
    stDecryptErr: '✗ Wrong passphrase or corrupted message.',
    stNoInput: '✗ Write a message to encrypt first.',
    stNoInputDec: '✗ Paste an encrypted message first.',
    stNoPw: '✗ Enter the passphrase.',
    stCopied: '📋 Result copied to clipboard',
    stLinkCopied: '🔗 Link copied: send it however you like (it contains only encrypted text).',
    stNoLink: '✗ No link: encrypt a message first.',
    stShareSent: '📤 Sent from the share sheet!',
    stShareFallback: '📋 Message + link copied (Web Share not supported here).',
    stNoShare: '✗ Nothing to share: encrypt a message first.',
    stSaved: '💾 Saved to the vault (the browser only ever holds encrypted text).',
    stExported: '⬇ Backup exported: keep it somewhere safe (it contains only encrypted text).',
    stImportedA: '⬆ Imported ',
    stImportedB: ' messages (',
    stImportedC: ' already present, skipped). Vault total: ',
    stImportErr: '✗ Import failed: ',
    stImportReadErr: '✗ Could not read the file.',
    stVaultEmptyExport: '✗ The vault is empty: nothing to export.',
    stLoaded: 'Message loaded: press Decrypt with the passphrase.',
    stDeleted: '🗑 Deleted from the vault.',
    stLocked: '🔒 Locked after 5 min idle: fields cleared.',
    stCleared: '🧹 Fields cleared.',
    shareText: 'Encrypted message with The Vault 🔐 Open this link and enter the passphrase I gave you by voice: ',
    qrAlt: 'QR code of the encrypted message',
    ERR_VAULT_NAME: 'Enter a name for the message',
    ERR_VAULT_PAYLOAD: 'No encrypted message to save',
    ERR_VAULT_DUP: 'A message with this name already exists',
    ERR_IMPORT_JSON: 'invalid file: not readable JSON',
    ERR_IMPORT_FORMAT: 'unrecognized backup format',
    ERR_IMPORT_EMPTY: 'no valid entries in the backup',
  },
};

let currentLang = 'it';

function availableLangs() {
  return LANGS.slice();
}

function normalizeLang(l) {
  return LANGS.indexOf(l) !== -1 ? l : null;
}

function detectLang(search, hash, stored, navLang) {
  const fromSearch = normalizeLang(new URLSearchParams(search || '').get('lang'));
  if (fromSearch) return fromSearch;
  const fromHash = normalizeLang(new URLSearchParams((hash || '').replace(/^#/, '')).get('lang'));
  if (fromHash) return fromHash;
  const fromStored = normalizeLang(stored);
  if (fromStored) return fromStored;
  const fromNav = normalizeLang(String(navLang || '').slice(0, 2).toLowerCase());
  return fromNav || 'it';
}

function t(key) {
  const dict = I18N[currentLang] || I18N.it;
  return dict[key] !== undefined ? dict[key] : (I18N.it[key] !== undefined ? I18N.it[key] : key);
}

function setLang(l) {
  const n = normalizeLang(l);
  if (n) currentLang = n;
  return currentLang;
}

function getLang() {
  return currentLang;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { I18N, LANGS, LANG_KEY, availableLangs, normalizeLang, detectLang, t, setLang, getLang };
}
