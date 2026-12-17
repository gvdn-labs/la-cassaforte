import cryptoLib from './crypto.js';
import vaultLib from './vault.js';
import shareLib from './share.js';
import i18nLib from './i18n.js';

const { I18N, detectLang, normalizeLang, LANGS } = i18nLib;

const { encryptText, decryptText } = cryptoLib;
const { listVault, saveToVault, deleteFromVault, exportVault, importVault, VAULT_KEY } = vaultLib;
const { buildShareLink, parseShareHash, buildShareText, linkShareable } = shareLib;

const password = 'cavallo-sicuro-123';
const secret = 'Messaggio segreto: ci vediamo alle 18! àèìòù unicode 🔐';

const ct = await encryptText(secret, password);
console.log('Ciphertext (base64, prime 60 char):', ct.slice(0, 60) + '...');

const pt = await decryptText(ct, password);
if (pt !== secret) { console.error('FAIL: round-trip mismatch'); process.exit(1); }
console.log('PASS: cifratura -> decifratura restituisce il testo originale');

const ct2 = await encryptText(secret, password);
if (ct2 === ct) { console.error('FAIL: stesso ciphertext (salt/IV non random)'); process.exit(1); }
console.log('PASS: lo stesso testo cifrato due volte dà risultati diversi (salt/IV random)');

let wrongRejected = false;
try { await decryptText(ct, 'password-sbagliata'); } catch { wrongRejected = true; }
if (!wrongRejected) { console.error('FAIL: password errata accettata'); process.exit(1); }
console.log('PASS: password errata viene rifiutata');

const bytes = Uint8Array.from(atob(ct), c => c.charCodeAt(0));
bytes[bytes.length - 1] ^= 0xff;
const tampered = btoa(String.fromCharCode(...bytes));
let tamperRejected = false;
try { await decryptText(tampered, password); } catch { tamperRejected = true; }
if (!tamperRejected) { console.error('FAIL: manomissione non rilevata'); process.exit(1); }
console.log('PASS: messaggio manomesso viene rifiutato (integrità AES-GCM)');

function memoryStorage() {
  const s = {};
  return {
    getItem: k => (k in s ? s[k] : null),
    setItem: (k, v) => { s[k] = String(v); },
    removeItem: k => { delete s[k]; },
  };
}

const mem = memoryStorage();
if (listVault(mem).length !== 0) { console.error('FAIL: baule non vuoto all\'inizio'); process.exit(1); }
saveToVault(mem, 'appuntamento', ct);
saveToVault(mem, 'lista spesa', ct2);
const entries = listVault(mem);
if (entries.length !== 2 || entries[0].name !== 'appuntamento' || entries[0].payload !== ct) {
  console.error('FAIL: salvataggio/lista baule'); process.exit(1);
}
console.log('PASS: il baule salva e elenca i messaggi cifrati');

let dupRejected = false;
try { saveToVault(mem, 'appuntamento', ct); } catch { dupRejected = true; }
if (!dupRejected) { console.error('FAIL: nome duplicato accettato'); process.exit(1); }
console.log('PASS: i nomi nel baule devono essere unici');

let emptyRejected = false;
try { saveToVault(mem, '   ', ct); } catch { emptyRejected = true; }
if (!emptyRejected) { console.error('FAIL: nome vuoto accettato'); process.exit(1); }
console.log('PASS: nome vuoto rifiutato');

deleteFromVault(mem, 'appuntamento');
const after = listVault(mem);
if (after.length !== 1 || after[0].name !== 'lista spesa') { console.error('FAIL: eliminazione dal baule'); process.exit(1); }
console.log('PASS: eliminazione dal baule funziona');

mem.setItem(VAULT_KEY, '{json corrotto!!!');
if (listVault(mem).length !== 0) { console.error('FAIL: JSON corrotto non gestito'); process.exit(1); }
console.log('PASS: JSON corrotto nel baule non rompe nulla (lista vuota)');

const memA = memoryStorage();
saveToVault(memA, 'uno', ct);
saveToVault(memA, 'due', ct2);
const backup = exportVault(memA);
const parsed = JSON.parse(backup);
if (parsed.app !== 'la-cassaforte' || !Array.isArray(parsed.entries) || parsed.entries.length !== 2) {
  console.error('FAIL: formato export'); process.exit(1);
}
console.log('PASS: export produce un JSON con metadati e voci');

const memB = memoryStorage();
const res1 = importVault(memB, backup);
if (res1.added !== 2 || res1.skipped !== 0 || listVault(memB).length !== 2) { console.error('FAIL: import in baule vuoto'); process.exit(1); }
console.log('PASS: import in un altro browser/baule vuoto ripristina tutto');

const res2 = importVault(memB, backup);
if (res2.added !== 0 || res2.skipped !== 2 || listVault(memB).length !== 2) { console.error('FAIL: anti-duplicati in import'); process.exit(1); }
console.log('PASS: re-import dello stesso backup non crea duplicati');

let badJson = false;
try { importVault(memB, '{non è json'); } catch { badJson = true; }
if (!badJson) { console.error('FAIL: JSON invalido accettato'); process.exit(1); }
console.log('PASS: file non-JSON rifiutato con messaggio chiaro');

let badFormat = false;
try { importVault(memB, '{"foo": 123}'); } catch { badFormat = true; }
if (!badFormat) { console.error('FAIL: formato sconosciuto accettato'); process.exit(1); }
console.log('PASS: formato backup non riconosciuto rifiutato');

const res3 = importVault(memB, JSON.stringify({ app: 'x', entries: [
  { name: 'valida', payload: ct },
  { name: '   ', payload: ct },
  { payload: 'senza nome' },
  'spazzatura',
  { name: 'senza payload' },
]}));
if (res3.added !== 1 || listVault(memB).some(e => e.name === 'valida') === false) { console.error('FAIL: sanificazione import'); process.exit(1); }
console.log('PASS: le voci invalide del backup vengono ignorate, solo quelle sane entrano');

const link = buildShareLink('https://esempio.it/index.html#msg=vecchio', ct);
if (!link.startsWith('https://esempio.it/index.html#msg=')) { console.error('FAIL: buildShareLink base'); process.exit(1); }
if (link.indexOf('#', link.indexOf('#') + 1) !== -1) { console.error('FAIL: doppio # nel link'); process.exit(1); }
console.log('PASS: il link usa la base senza hash e un solo #msg=');

const back = parseShareHash(link.slice(link.indexOf('#')));
if (back !== ct) { console.error('FAIL: round-trip link (caratteri +/= in base64)'); process.exit(1); }
console.log('PASS: parseShareHash decodifica il messaggio anche con +, /, = in base64');

if (parseShareHash('') !== null || parseShareHash('#') !== null || parseShareHash('#altro=1') !== null || parseShareHash('#msg=') !== null) {
  console.error('FAIL: hash vuoti/sconosciuti devono dare null'); process.exit(1);
}
console.log('PASS: hash vuoti o senza msg= restituiscono null');

let noPayload = false;
try { buildShareLink('https://x.it/', ''); } catch { noPayload = true; }
if (!noPayload) { console.error('FAIL: payload vuoto accettato'); process.exit(1); }
console.log('PASS: buildShareLink rifiuta payload vuoto');

if (!buildShareText(link).includes(link)) { console.error('FAIL: testo di condivisione senza link'); process.exit(1); }
console.log('PASS: buildShareText include il link');

if (linkShareable('file:') !== false || linkShareable('https:') !== true || linkShareable('http:') !== true) { console.error('FAIL: linkShareable'); process.exit(1); }
console.log('PASS: linkShareable — file:// non condivisibile, http/https sì');

const marker = 'ZEBRA-UNICO-98765';
const secret2 = marker + ' — ' + secret;
const ctMark = await encryptText(secret2, password);
if (ctMark.includes(marker)) { console.error('FAIL: plaintext presente nel ciphertext'); process.exit(1); }
console.log('PASS: il ciphertext non contiene testo in chiaro (marcatore assente)');
if ((await decryptText(ctMark, password)) !== secret2) { console.error('FAIL: round-trip con marcatore'); process.exit(1); }
console.log('PASS: round-trip con marcatore unicode');

const packed = Uint8Array.from(atob(ctMark), c => c.charCodeAt(0));
if (packed.length < 16 + 12 + 16) { console.error('FAIL: struttura payload troppo corta'); process.exit(1); }
console.log('PASS: payload = salt(16B) + IV(12B) + ciphertext+tag(>=16B)');

let badB64 = false;
try { await decryptText('!!!non-valido!!!', password); } catch { badB64 = true; }
if (!badB64) { console.error('FAIL: base64 malformato accettato'); process.exit(1); }
console.log('PASS: base64 malformato rifiutato');

let shortP = false;
try { await decryptText(btoa('abcde'), password); } catch { shortP = true; }
if (!shortP) { console.error('FAIL: payload troppo corto accettato'); process.exit(1); }
console.log('PASS: payload troppo corto rifiutato');

const big = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(2000);
const bigCt = await encryptText(big, password);
if ((await decryptText(bigCt, password)) !== big) { console.error('FAIL: round-trip messaggio grande'); process.exit(1); }
console.log('PASS: round-trip messaggio grande (~' + Math.round(big.length / 1024) + ' KB, chunking Base64 ok)');

const keysIt = Object.keys(I18N.it).sort().join(',');
const keysEn = Object.keys(I18N.en).sort().join(',');
if (keysIt !== keysEn) { console.error('FAIL: dizionari it/en con chiavi diverse'); process.exit(1); }
console.log('PASS: dizionari it/en con le stesse ' + Object.keys(I18N.it).length + ' chiavi');

if (detectLang('?lang=en', '', null, 'it-IT') !== 'en') { console.error('FAIL: lang da query'); process.exit(1); }
if (detectLang('', '#msg=abc&lang=en', null, 'it') !== 'en') { console.error('FAIL: lang da hash'); process.exit(1); }
if (detectLang('', '', 'en', 'it-IT') !== 'en') { console.error('FAIL: lang salvata'); process.exit(1); }
if (detectLang('', '', null, 'fr-FR') !== 'it') { console.error('FAIL: fallback browser'); process.exit(1); }
if (detectLang('?lang=es', '', null, 'en-US') !== 'en') { console.error('FAIL: lingua non supportata ignorata'); process.exit(1); }
console.log('PASS: detectLang — URL ?lang > hash &lang > salvata > browser > default it');

if (normalizeLang('es') !== null || normalizeLang('EN') !== null || normalizeLang('en') !== 'en') { console.error('FAIL: normalizeLang'); process.exit(1); }
console.log('PASS: normalizeLang accetta solo le lingue supportate');

console.log('Tutti i test superati ✅');
