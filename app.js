const APP_VERSION = '1.3';
const $ = (id) => document.getElementById(id);

function setStatus(msg, type) {
  const s = $('status');
  s.textContent = msg;
  s.className = type || '';
}

function passwordScore(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^a-zA-Z0-9]/.test(pw)) s++;
  return s;
}

function updatePwStrength() {
  const pw = $('password').value;
  const box = $('pwStrength');
  if (!pw) { box.hidden = true; return; }
  box.hidden = false;
  const s = passwordScore(pw);
  $('pwBar').className = 'pw-bar-fill w' + Math.min(100, s * 20) + (s >= 4 ? ' ok' : '');
  $('pwLabel').textContent = s <= 2 ? 'debole' : s === 3 ? 'media' : s === 4 ? 'forte' : 'molto forte';
}

let idleTimer = null;
function armIdleLock() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(lockApp, 5 * 60 * 1000);
}

function clearSensitive() {
  $('input').value = '';
  $('output').value = '';
  $('password').value = '';
  $('sharePanel').hidden = true;
  $('shareLink').value = '';
  $('qrBox').hidden = true;
  updatePwStrength();
}

function lockApp() {
  clearSensitive();
  setStatus('🔒 Bloccata per inattività (5 min): i campi sono stati svuotati.', 'ok');
}

async function doEncrypt() {
  if (!$('input').value) { setStatus('✗ Scrivi prima un testo da cifrare.', 'err'); return; }
  if (!$('password').value) { setStatus('✗ Inserisci la parola d\'ordine.', 'err'); return; }
  try {
    setStatus('Cifratura in corso...');
    $('output').value = await encryptText($('input').value, $('password').value);
    $('btnSave').disabled = false;
    showSharePanel();
    setStatus('✓ Testo cifrato! Copia il risultato, salvalo nel baule o condividilo.', 'ok');
  } catch (e) {
    setStatus('✗ Errore durante la cifratura.', 'err');
  }
}

async function doDecrypt() {
  if (!$('input').value.trim()) { setStatus('✗ Incolla prima un messaggio cifrato.', 'err'); return; }
  if (!$('password').value) { setStatus('✗ Inserisci la parola d\'ordine.', 'err'); return; }
  try {
    setStatus('Decifratura in corso...');
    $('output').value = await decryptText($('input').value.trim(), $('password').value);
    $('btnSave').disabled = true;
    $('sharePanel').hidden = true;
    $('shareLink').value = '';
    setStatus('✓ Testo decifrato!', 'ok');
  } catch (e) {
    setStatus('✗ Parola d\'ordine errata o messaggio corrotto.', 'err');
  }
}

function renderVault() {
  const ul = $('vaultList');
  ul.innerHTML = '';
  const entries = listVault(localStorage);
  $('btnExport').disabled = entries.length === 0;
  if (!entries.length) {
    const li = document.createElement('li');
    const empty = document.createElement('span');
    empty.className = 'meta';
    empty.textContent = 'Il baule è vuoto: cifra un messaggio e salvalo qui.';
    li.appendChild(empty);
    ul.appendChild(li);
    return;
  }
  for (const entry of entries) {
    const li = document.createElement('li');

    const left = document.createElement('span');
    const nameSpan = document.createElement('strong');
    nameSpan.textContent = entry.name;
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = ' · salvato il ' + new Date(entry.savedAt).toLocaleString('it-IT');
    left.append(nameSpan, meta);

    const right = document.createElement('span');
    right.className = 'vault-actions';
    const loadBtn = document.createElement('button');
    loadBtn.className = 'secondary';
    loadBtn.textContent = 'Carica';
    loadBtn.addEventListener('click', () => {
      $('input').value = entry.payload;
      setStatus('Messaggio caricato: premi Decifra con la parola d\'ordine.', 'ok');
    });
    const delBtn = document.createElement('button');
    delBtn.className = 'secondary';
    delBtn.textContent = '✕';
    delBtn.title = 'Elimina dal baule';
    delBtn.addEventListener('click', () => {
      deleteFromVault(localStorage, entry.name);
      renderVault();
      setStatus('🗑 Messaggio eliminato dal baule.', 'ok');
    });
    right.append(loadBtn, delBtn);

    const shareBtn = document.createElement('button');
    shareBtn.className = 'secondary';
    shareBtn.textContent = '🔗';
    shareBtn.title = 'Copia link di condivisione';
    shareBtn.addEventListener('click', () => {
      $('output').value = entry.payload;
      showSharePanel();
    });
    right.appendChild(shareBtn);

    li.append(left, right);
    ul.appendChild(li);
  }
}

function doExport() {
  if (!listVault(localStorage).length) { setStatus('✗ Il baule è vuoto: niente da esportare.', 'err'); return; }
  const blob = new Blob([exportVault(localStorage)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'baule-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
  setStatus('⬇ Backup esportato: conservalo in un posto sicuro (contiene solo testi cifrati, mai in chiaro).', 'ok');
}

function doImport(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const res = importVault(localStorage, String(reader.result));
      renderVault();
      setStatus('⬆ Importati ' + res.added + ' messaggi (' + res.skipped + ' già presenti, saltati). Totale nel baule: ' + res.total + '.', 'ok');
    } catch (e) {
      setStatus('✗ Importazione fallita: ' + e.message, 'err');
    }
  };
  reader.onerror = () => setStatus('✗ Impossibile leggere il file.', 'err');
  reader.readAsText(file);
}

function showSharePanel() {
  const payload = $('output').value;
  if (!payload) { setStatus('✗ Niente da condividere: cifra prima un messaggio.', 'err'); return; }
  const link = buildShareLink(location.href.split('#')[0], payload);
  $('shareLink').value = link;
  $('sharePanel').hidden = false;
  $('qrBox').hidden = true;
  $('shareWarn').hidden = linkShareable(location.protocol);
}

function renderQr(text) {
  const box = $('qrBox');
  box.innerHTML = '';
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const img = document.createElement('img');
  img.src = qr.createDataURL(6, 4);
  img.alt = 'QR del messaggio cifrato';
  box.appendChild(img);
  box.hidden = false;
}

$('btnEncrypt').addEventListener('click', doEncrypt);
$('btnTogglePw').addEventListener('click', () => {
  const inp = $('password');
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  $('btnTogglePw').textContent = show ? '🙈' : '👁';
});
$('password').addEventListener('input', updatePwStrength);
$('btnClear').addEventListener('click', () => {
  clearSensitive();
  setStatus('🧹 Campi puliti.', 'ok');
  $('input').focus();
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); doEncrypt(); }
});
['click', 'keydown', 'input', 'scroll'].forEach(ev => document.addEventListener(ev, armIdleLock, { passive: true }));
armIdleLock();
$('btnDecrypt').addEventListener('click', doDecrypt);
$('btnCopy').addEventListener('click', async () => {
  if (!$('output').value) return;
  await navigator.clipboard.writeText($('output').value);
  setStatus('📋 Risultato copiato negli appunti', 'ok');
});
$('btnCopyLink').addEventListener('click', async () => {
  if (!$('shareLink').value) return;
  await navigator.clipboard.writeText($('shareLink').value);
  setStatus('🔗 Link copiato: invialo come preferisci (contiene solo testo cifrato).', 'ok');
});
$('btnQr').addEventListener('click', () => {
  const box = $('qrBox');
  if (box.hidden) {
    if (!$('output').value) { setStatus('✗ Niente da mostrare: cifra prima un messaggio.', 'err'); return; }
    const qrContent = linkShareable(location.protocol) ? $('shareLink').value : $('output').value;
    renderQr(qrContent);
  } else {
    box.hidden = true;
  }
});
$('btnShare').addEventListener('click', async () => {
  const link = $('shareLink').value;
  if (!link) { setStatus('✗ Nessun link da condividere: cifra prima un messaggio.', 'err'); return; }
  const text = buildShareText(link);
  if (navigator.share) {
    try {
      await navigator.share({ title: 'La Cassaforte — messaggio cifrato', text: text });
      setStatus('📤 Inviato dal foglio di condivisione!', 'ok');
    } catch (e) { /* l'utente ha annullato */ }
  } else {
    await navigator.clipboard.writeText(text);
    setStatus('📋 Messaggio + link copiati negli appunti (qui Web Share non è supportato).', 'ok');
  }
});
$('btnSave').addEventListener('click', () => {
  try {
    saveToVault(localStorage, $('vaultName').value, $('output').value);
    $('vaultName').value = '';
    renderVault();
    setStatus('💾 Salvato nel baule (nel browser c\'è solo il testo cifrato, mai in chiaro).', 'ok');
  } catch (e) {
    setStatus('✗ ' + e.message, 'err');
  }
});
$('btnExport').addEventListener('click', doExport);
$('btnImport').addEventListener('click', () => $('importFile').click());
$('importFile').addEventListener('change', (ev) => {
  const f = ev.target.files[0];
  if (f) doImport(f);
  ev.target.value = '';
});
$('version').textContent = APP_VERSION;
$('year').textContent = new Date().getFullYear();

const received = parseShareHash(location.hash);
if (received) {
  $('input').value = received;
  $('receivedBanner').hidden = false;
}

renderVault();