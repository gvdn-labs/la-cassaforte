const APP_VERSION = '1.4';

const $ = (id) => document.getElementById(id);

function trErr(e) {
  if (e && e.message && e.message.indexOf('ERR_') === 0) return t(e.message);
  return e ? e.message : '';
}

function setStatus(msg, type) {
  const s = $('status');
  s.textContent = msg;
  s.className = type || '';
}

function applyLang() {
  document.documentElement.lang = getLang();
  document.title = t('docTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.setAttribute('title', t(el.getAttribute('data-i18n-title'))); });
  $('langIt').classList.toggle('active', getLang() === 'it');
  $('langEn').classList.toggle('active', getLang() === 'en');
  renderVault();
}

async function doEncrypt() {
  if (!$('input').value) { setStatus(t('stNoInput'), 'err'); return; }
  if (!$('password').value) { setStatus(t('stNoPw'), 'err'); return; }
  try {
    setStatus(t('stEncrypting'));
    $('output').value = await encryptText($('input').value, $('password').value);
    $('btnSave').disabled = false;
    showSharePanel();
    setStatus(t('stEncrypted'), 'ok');
  } catch (e) {
    setStatus(t('stEncryptErr'), 'err');
  }
}

async function doDecrypt() {
  if (!$('input').value.trim()) { setStatus(t('stNoInputDec'), 'err'); return; }
  if (!$('password').value) { setStatus(t('stNoPw'), 'err'); return; }
  try {
    setStatus(t('stDecrypting'));
    $('output').value = await decryptText($('input').value.trim(), $('password').value);
    $('btnSave').disabled = true;
    $('sharePanel').hidden = true;
    $('shareLink').value = '';
    setStatus(t('stDecrypted'), 'ok');
  } catch (e) {
    setStatus(t('stDecryptErr'), 'err');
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
    empty.textContent = t('vaultEmpty');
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
    meta.textContent = t('vaultSaved') + new Date(entry.savedAt).toLocaleString(getLang() === 'it' ? 'it-IT' : 'en-US');
    left.append(nameSpan, meta);

    const right = document.createElement('span');
    right.className = 'vault-actions';
    const loadBtn = document.createElement('button');
    loadBtn.className = 'secondary';
    loadBtn.textContent = t('btnLoad');
    loadBtn.addEventListener('click', () => {
      $('input').value = entry.payload;
      setStatus(t('stLoaded'), 'ok');
    });
    const delBtn = document.createElement('button');
    delBtn.className = 'secondary';
    delBtn.textContent = '✕';
    delBtn.title = t('btnDelete');
    delBtn.addEventListener('click', () => {
      deleteFromVault(localStorage, entry.name);
      renderVault();
      setStatus(t('stDeleted'), 'ok');
    });
    right.append(loadBtn, delBtn);

    const shareBtn = document.createElement('button');
    shareBtn.className = 'secondary';
    shareBtn.textContent = '🔗';
    shareBtn.title = t('btnShareEntry');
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
  if (!listVault(localStorage).length) { setStatus(t('stVaultEmptyExport'), 'err'); return; }
  const blob = new Blob([exportVault(localStorage)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'vault-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
  setStatus(t('stExported'), 'ok');
}

function doImport(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const res = importVault(localStorage, String(reader.result));
      renderVault();
      setStatus(t('stImportedA') + res.added + t('stImportedB') + res.skipped + t('stImportedC') + res.total + '.', 'ok');
    } catch (e) {
      setStatus(t('stImportErr') + trErr(e), 'err');
    }
  };
  reader.onerror = () => setStatus(t('stImportReadErr'), 'err');
  reader.readAsText(file);
}

function showSharePanel() {
  const payload = $('output').value;
  if (!payload) { setStatus(t('stNoShare'), 'err'); return; }
  const link = buildShareLink(location.href.split('#')[0], payload) + '&lang=' + getLang();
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
  img.alt = t('qrAlt');
  box.appendChild(img);
  box.hidden = false;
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
  $('pwLabel').textContent = s <= 2 ? (getLang() === 'it' ? 'debole' : 'weak') : s === 3 ? (getLang() === 'it' ? 'media' : 'medium') : s === 4 ? (getLang() === 'it' ? 'forte' : 'strong') : (getLang() === 'it' ? 'molto forte' : 'very strong');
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
  setStatus(t('stLocked'), 'ok');
}

$('btnEncrypt').addEventListener('click', doEncrypt);
$('btnDecrypt').addEventListener('click', doDecrypt);
$('btnCopy').addEventListener('click', async () => {
  if (!$('output').value) return;
  await navigator.clipboard.writeText($('output').value);
  setStatus(t('stCopied'), 'ok');
});
$('btnClear').addEventListener('click', () => {
  clearSensitive();
  setStatus(t('stCleared'), 'ok');
  $('input').focus();
});
$('btnCopyLink').addEventListener('click', async () => {
  if (!$('shareLink').value) return;
  await navigator.clipboard.writeText($('shareLink').value);
  setStatus(t('stLinkCopied'), 'ok');
});
$('btnQr').addEventListener('click', () => {
  const box = $('qrBox');
  if (box.hidden) {
    if (!$('output').value) { setStatus(t('stNoShare'), 'err'); return; }
    const qrContent = linkShareable(location.protocol) ? $('shareLink').value : $('output').value;
    renderQr(qrContent);
  } else {
    box.hidden = true;
  }
});
$('btnShare').addEventListener('click', async () => {
  const link = $('shareLink').value;
  if (!link) { setStatus(t('stNoShare'), 'err'); return; }
  const text = t('shareText') + link;
  if (navigator.share) {
    try {
      await navigator.share({ title: t('docTitle'), text: text });
      setStatus(t('stShareSent'), 'ok');
    } catch (e) { /* l'utente ha annullato */ }
  } else {
    await navigator.clipboard.writeText(text);
    setStatus(t('stShareFallback'), 'ok');
  }
});
$('btnSave').addEventListener('click', () => {
  try {
    saveToVault(localStorage, $('vaultName').value, $('output').value);
    $('vaultName').value = '';
    renderVault();
    setStatus(t('stSaved'), 'ok');
  } catch (e) {
    setStatus('✗ ' + trErr(e), 'err');
  }
});
$('btnExport').addEventListener('click', doExport);
$('btnImport').addEventListener('click', () => $('importFile').click());
$('importFile').addEventListener('change', (ev) => {
  const f = ev.target.files[0];
  if (f) doImport(f);
  ev.target.value = '';
});
$('btnTogglePw').addEventListener('click', () => {
  const inp = $('password');
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  $('btnTogglePw').textContent = show ? '🙈' : '👁';
});
$('password').addEventListener('input', updatePwStrength);
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); doEncrypt(); }
});
['click', 'keydown', 'input', 'scroll'].forEach(ev => document.addEventListener(ev, armIdleLock, { passive: true }));

function switchLang(l) {
  setLang(l);
  try { localStorage.setItem(LANG_KEY, getLang()); } catch (e) { /* localStorage non disponibile */ }
  applyLang();
}
$('langIt').addEventListener('click', () => switchLang('it'));
$('langEn').addEventListener('click', () => switchLang('en'));

setLang(detectLang(location.search, location.hash, (function () { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } })(), navigator.language));
$('version').textContent = APP_VERSION;
$('year').textContent = new Date().getFullYear();

const received = parseShareHash(location.hash);
if (received) {
  $('input').value = received;
  $('receivedBanner').hidden = false;
}

applyLang();
armIdleLock();
