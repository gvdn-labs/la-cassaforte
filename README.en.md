# 🔐 The Vault

🇮🇹 **Versione italiana → [README.md](README.md)**

![test](https://github.com/gvdn-labs/la-cassaforte/actions/workflows/test.yml/badge.svg)

A static web page to **encrypt and decrypt messages right in the browser**.
**100% client-side**: no server, no sign-up, no network calls — your text never leaves your device.
Zero external dependencies (everything vendored locally). Available in **English and Italian** (ITA/ENG switcher at the top).

## ✨ Features

- **AES-256-GCM encryption** with a key derived from your passphrase via **PBKDF2-SHA-256** (210,000 iterations); random salt and IV per message; integrity check (a tampered message is rejected)
- **Vault** in `localStorage` to store encrypted messages by name, with **JSON backup export/import** (contains only ciphertext)
- **Sharing**: `#msg=` link, locally generated QR code, or the device share sheet (Web Share API)
- **UX & safety**: show/hide passphrase, passphrase strength meter, `Ctrl+Enter` to encrypt, "Clear all", **auto-lock after 5 minutes idle**
- "Classified dossier" theme in pure HTML/CSS, responsive and accessible (`aria-live`, visible focus)

## 🚀 How to use

1. Open the page: locally by double-clicking `index.html`, or online (GitHub Pages). Language: ITA/ENG switcher, or `?lang=en` in the URL
2. Type your **passphrase**, then the message → **🔒 Encrypt** → get a Base64 string
3. The recipient: pastes the string (or opens the link/QR) → enters the same passphrase → **🔓 Decrypt**

### Sharing safely

- The generated link is `index.html#msg=<ciphertext>`: everything after `#` **is never sent to a server**
- **Golden rule**: communicate the passphrase **only on a separate channel** (voice, SMS), never in the same message as the link
- Locally (`file://`) the link contains your PC path and is useless to others: use the QR (it encodes the ciphertext) or **📋 Copy**, or host the page online
- Note: the link may end up in browser history — it only contains ciphertext, so it's harmless

## 🔒 Security & privacy

- Encryption happens in the browser via the Web Crypto API; the page makes **no** network requests (enforced by a strict **Content-Security-Policy**)
- The passphrase is **not recoverable**: losing it means losing the encrypted messages
- Data lives only in that browser's `localStorage`; the JSON backup contains only ciphertext
- No trackers, no analytics, no cookies
- See also [SECURITY.md](SECURITY.md)

## 🧪 Development

| File | Role |
|---|---|
| `index.html` | structure + CSP |
| `style.css` | theme |
| `crypto.js` | pure crypto (AES-GCM + PBKDF2) |
| `vault.js` | vault + JSON backup |
| `share.js` | share links/QR |
| `i18n.js` | EN/IT dictionary + language detection |
| `qr.js` | vendored QR generator (MIT, qrcode-generator 1.4.4) |
| `app.js` | UI wiring |
| `test.mjs` | automated tests (crypto, security, vault, sharing, i18n) |

```bash
node test.mjs   # run all tests (requires Node.js)
```

Tests run automatically on every push via **GitHub Actions** (badge at the top).

## 📜 License

[MIT](LICENSE)
