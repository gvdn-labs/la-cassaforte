# 🔐 La Cassaforte

🇬🇧 **English version → [README.en.md](README.en.md)**

![test](https://github.com/gvdn-labs/la-cassaforte/actions/workflows/test.yml/badge.svg)

Pagina web statica per **cifrare e decifrare messaggi direttamente nel browser**.
**100% lato client**: nessun server, nessuna registrazione, nessuna chiamata di rete — il testo non esce mai dal tuo dispositivo.
Zero dipendenze esterne (tutto in locale). Disponibile in **italiano e inglese** (selettore ITA/ENG in alto).

## ✨ Funzionalità

- **Cifratura AES-256-GCM** con chiave derivata dalla parola d'ordine via **PBKDF2-SHA-256** (210.000 iterazioni); salt e IV casuali per ogni messaggio; verifica di integrità (un messaggio manomesso viene rifiutato)
- **Baule** locale (`localStorage`) per archiviare i messaggi cifrati con un nome, con **backup esporta/importa in JSON** (contiene solo testo cifrato)
- **Condivisione**: link `#msg=`, QR generato in locale, o foglio di condivisione del dispositivo (Web Share API)
- **UX & sicurezza d'uso**: mostra/nascondi parola d'ordine, misuratore di robustezza, `Ctrl+Invio` per cifrare, "Pulisci tutto", **auto-blocco dopo 5 minuti di inattività**
- Tema "dossier riservato" in puro HTML/CSS, responsive e accessibile (`aria-live`, focus visibile)

## 🚀 Come si usa

1. Apri la pagina: in locale con doppio click su `index.html`, oppure online (GitHub Pages). Lingua: selettore ITA/ENG, oppure `?lang=en` nell'URL
2. Scrivi la **parola d'ordine**, poi il messaggio → **🔒 Cifra** → ottieni una stringa Base64
3. Chi deve leggerlo: incolla la stringa (o apre il link/QR) → inserisce la stessa parola d'ordine → **🔓 Decifra**

### Condividere in sicurezza

- Il link generato è `index.html#msg=<cifrato>`: la parte dopo `#` **non viene mai inviata a un server**
- **Regola d'oro**: la parola d'ordine si comunica **solo su un canale separato** (voce, SMS), mai nello stesso messaggio del link
- In locale (`file://`) il link contiene il percorso del tuo PC e non serve agli altri: usa il QR (codifica il testo cifrato) o **📋 Copia**, oppure metti la pagina online
- Nota: il link può finire nella cronologia del browser — contiene solo testo cifrato, quindi è innocuo

## 🔒 Sicurezza e privacy

- Cifratura nel browser via Web Crypto API; la pagina non effettua **alcuna** richiesta di rete (imposto anche via **Content-Security-Policy** restrittiva)
- La parola d'ordine **non è recuperabile**: dimenticarla significa perdere i messaggi cifrati
- I dati vivent solo nel `localStorage` di quel browser; il backup JSON contiene solo testo cifrato
- Nessun tracker, nessun analytics, nessun cookie
- Vedi anche [SECURITY.md](SECURITY.md)

## 🧪 Sviluppo

| File | Ruolo |
|---|---|
| `index.html` | struttura + CSP |
| `style.css` | tema grafico |
| `crypto.js` | crittografia pura (AES-GCM + PBKDF2) |
| `vault.js` | baule + backup JSON |
| `share.js` | link/QR di condivisione |
| `i18n.js` | dizionario ITA/ENG + rilevamento lingua |
| `qr.js` | generatore QR vendored (MIT, qrcode-generator 1.4.4) |
| `app.js` | cablaggio UI |
| `test.mjs` | test automatici (crittografia, sicurezza, baule, condivisione, i18n) |

```bash
node test.mjs   # tutti i test (richiede Node.js)
```

I test girano automaticamente a ogni push tramite **GitHub Actions** (badge in cima).

## 📜 Licenza

[MIT](LICENSE)

---

## 🔒 Versione supportata?

Questo tool è **free e open source**: lo usi, lo forki, lo modifichi.
Se però ti serve una versione **supportata**, l'integrazione nel tuo stack o un **audit di sicurezza** (review del codice, threat model, hardening), lavoriamo insieme:

👉 **[Prenota l'audit su ctrlspc.com](https://ctrlspc.com/checkout/consulenza/)**

Sito: [ctrlspc.com](https://ctrlspc.com) — automazioni e AI per aziende.
