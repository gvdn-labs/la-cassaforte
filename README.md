# 🔐 La Cassaforte

![test](https://github.com/gvdn-labs/la-cassaforte/actions/workflows/test.yml/badge.svg)

Pagina web statica per **cifrare e decifrare messaggi direttamente nel browser**.
**100% lato client**: nessun server, nessuna registrazione, nessuna chiamata di rete — il testo non esce mai dal tuo dispositivo.
Zero dipendenze esterne (tutto vendored in locale).

## ✨ Funzionalità

- **Cifratura AES-256-GCM** con chiave derivata dalla parola d'ordine via **PBKDF2-SHA-256** (210.000 iterazioni); salt e IV casuali per ogni messaggio; verifica di integrità (un messaggio manomesso viene rifiutato)
- **Baule** locale (`localStorage`) per archiviare i messaggi cifrati con un nome, con **backup esporta/importa in JSON** (contiene solo testo cifrato)
- **Condivisione**: link `#msg=`, QR generato in locale, o foglio di condivisione del dispositivo (Web Share API)
- **UX & sicurezza d'uso**: mostra/nascondi parola d'ordine, misuratore di robustezza, `Ctrl+Invio` per cifrare, pulsante "Pulisci tutto", **auto-blocco dopo 5 minuti di inattività**
- Tema "dossier riservato" in puro HTML/CSS, responsive e accessibile (`aria-live`, focus visibile)

## 🚀 Come si usa

1. Apri la pagina: in locale con doppio click su `index.html`, oppure online (GitHub Pages)
2. Scrivi la **parola d'ordine**, poi il messaggio → **🔒 Cifra** → ottieni una stringa Base64
3. Chi deve leggerlo: incolla la stringa (o apre il link/QR) → inserisce la stessa parola d'ordine → **🔓 Decifra**

### Condividere in sicurezza

- Il link generato è `index.html#msg=<cifrato>`: la parte dopo `#` **non viene mai inviata a un server**
- **Regola d'oro**: la parola d'ordine si comunica su un canale separato (voce, SMS), mai nello stesso messaggio del link
- In locale (`file://`) il link contiene il percorso del tuo PC e non serve agli altri: usa il QR (codifica il testo cifrato) o **📋 Copia**, oppure metti la pagina online
- Nota: il link può finire nella cronologia del browser — contiene solo testo cifrato, quindi è innocuo

## 🔒 Sicurezza e privacy

- Cifratura nel browser via Web Crypto API; la pagina non effettua **alcuna** richiesta di rete (imposto anche via **Content-Security-Policy** restrittiva nel `<head>`)
- La parola d'ordine **non è recuperabile**: dimenticarla significa perdere i messaggi cifrati
- I dati vivent solo nel `localStorage` di quel browser; il file di backup contiene solo testo cifrato (AES-256-GCM)
- Nessun tracker, nessun analytics, nessun cookie
- Vedi anche [SECURITY.md](SECURITY.md) per il modello di sicurezza e come segnalare vulnerabilità

## 🧪 Sviluppo

Struttura del progetto:

| File | Ruolo |
|---|---|
| `index.html` | struttura della pagina + CSP |
| `style.css` | tema grafico |
| `crypto.js` | crittografia pura (AES-GCM + PBKDF2) |
| `vault.js` | baule + backup JSON |
| `share.js` | link/QR di condivisione |
| `qr.js` | generatore QR vendored (MIT, qrcode-generator 1.4.4) |
| `app.js` | cablaggio UI |
| `test.mjs` | 26 test automatici (crittografia, sicurezza, baule, condivisione) |

```bash
node test.mjs   # esegue tutti i test (richiede Node.js)
```

I test girano automaticamente a ogni push tramite **GitHub Actions** (badge in cima a questo README).

## 📜 Licenza

[MIT](LICENSE) — libero di usare, modificare e ridistribuire.
