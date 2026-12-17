const SHARE_PARAM = 'msg';

function buildShareLink(baseUrl, payload) {
  if (!payload) throw new Error('Nessun messaggio da condividere');
  const cleanBase = String(baseUrl || '').split('#')[0];
  return cleanBase + '#' + SHARE_PARAM + '=' + encodeURIComponent(payload);
}

function parseShareHash(hash) {
  if (!hash) return null;
  const h = hash.startsWith('#') ? hash.slice(1) : hash;
  let params;
  try {
    params = new URLSearchParams(h);
  } catch (e) {
    return null;
  }
  const msg = params.get(SHARE_PARAM);
  return msg || null;
}

function linkShareable(protocol) {
  return protocol === 'https:' || protocol === 'http:';
}

function buildShareText(link) {
  return 'Messaggio cifrato con La Cassaforte 🔐 Apri questo link e inserisci la parola d\'ordine che ti ho dato a voce: ' + link;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { buildShareLink, parseShareHash, buildShareText, linkShareable, SHARE_PARAM };
}
