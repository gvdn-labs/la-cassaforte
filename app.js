const $ = (id) => document.getElementById(id);

function setStatus(msg, type) {
  const s = $('status');
  s.textContent = msg;
  s.className = type || '';
}

async function doEncrypt() {
  if (!$('input').value) { setStatus('✗ Scrivi prima un testo da cifrare.', 'err'); return; }
  if (!$('password').value) { setStatus('✗ Inserisci la parola d\'ordine.', 'err'); return; }
  try {
    setStatus('Cifratura in corso...');
    $('output').value = await encryptText($('input').value, $('password').value);
    $('btnSave').disabled = false;
    setStatus('✓ Testo cifrato! Copia il risultato oppure salvalo nel baule.', 'ok');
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
    setStatus('✓ Testo decifrato!', 'ok');
  } catch (e) {
    setStatus('✗ Parola d\'ordine errata o messaggio corrotto.', 'err');
  }
}

function renderVault() {
  const ul = $('vaultList');
  ul.innerHTML = '';
  const entries = listVault(localStorage);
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

    li.append(left, right);
    ul.appendChild(li);
  }
}

$('btnEncrypt').addEventListener('click', doEncrypt);
$('btnDecrypt').addEventListener('click', doDecrypt);
$('btnCopy').addEventListener('click', async () => {
  if (!$('output').value) return;
  await navigator.clipboard.writeText($('output').value);
  setStatus('📋 Risultato copiato negli appunti', 'ok');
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

renderVault();