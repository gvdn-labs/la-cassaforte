# 🔐 La Cassaforte

Pagina web statica per **cifrare e decifrare messaggi** direttamente nel browser.
Nessun server, nessuna registrazione: il testo non esce mai dal tuo computer.

## ✨ Funzionalità

- **Cifratura AES-256-GCM** con chiave derivata dalla tua "parola d'ordine" via **PBKDF2** (210.000 iterazioni, SHA-256)
- Salt e IV casuali per ogni messaggio: cifrare due volte lo stesso testo dà risultati diversi
- Verifica di integrità: un messaggio manomesso viene rifiutato
- **Baule** nel browser (`localStorage`): salva i messaggi cifrati con un nome e riaprili dopo
- **Backup del baule**: esporta/importa un file JSON (contiene solo testo cifrato, mai in chiaro)
- Interfaccia "dossier riservato" in puro HTML/CSS, zero librerie esterne

## 📁 Struttura del progetto

| File | Ruolo |
|---|---|
| `index.html` | struttura della pagina |
| `style.css` | tutto l'aspetto grafico (tema carta/timbro) |
| `crypto.js` | libreria di crittografia pura (AES-GCM + PBKDF2, Web Crypto API) |
| `vault.js` | libreria del baule: salva/elimina/esporta/importa (JSON in `localStorage`) |
| `app.js` | cablaggio UI: bottoni e campi ↔ librerie |
| `test.mjs` | test automatici (Node.js), 15 controlli |
| `README.md` | questo file |

## 🚀 Come si usa

1. Apri `index.html` con un doppio click (funziona anche da file), oppure servi la cartella in locale:
   ```bash
   python3 -m http.server 8000
   # poi vai su http://127.0.0.1:8000
2. Scrivi la parola d'ordine, poi il testo → 🔒 Cifra → copi la stringa Base64
3. Per riaprire: incolla la stringa → 🔓 Decifra → stessa parola d'ordine
4. Facoltativo: salva il messaggio cifrato nel baule con un nome, ed esporta il backup JSON

## 🔗 Condivisione sicura (v1.2)

Dopo aver cifrato si apre il pannello **Condividi**:

- **🔗 Copia link**: genera `index.html#msg=<cifrato>` — la parte dopo `#` non viene mai inviata a un server
- **📱 QR**: QR del link generato **in locale** (`qr.js`), da far scansionare di persona
- **📤 Condividi…**: usa il foglio di condivisione del telefono (WhatsApp, Telegram, email…), con fallback su copia negli appunti

Chi apre il link vede un banner e il campo già riempito: basta inserire la **parola d'ordine** e premere **🔓 Decifra**.
Regola d'oro: la parola d'ordine si comunica **su un canale diverso** dal link (voce, SMS), mai nello stesso messaggio.

Nota: se apri la pagina in locale (`file://`), il link contiene il percorso del tuo PC e non serve agli altri — in quel caso il QR codifica il testo cifrato (da incollare) e si usa **📋 Copia**; i link "veri" funzionano solo con la pagina online (GitHub Pages) o servita in rete locale (`python3 -m http.server`).

## 🧪 Test
Con  Node.js installato:

node test.mjs
Verifica: round-trip cifratura/decifratura, salt/IV random, password errata rifiutata,
manomissione rilevata, baule (salva/elimina/duplicati/JSON corrotto), backup (export/import,
anti-duplicati, file invalidi rifiutati).

## 🔒 Sicurezza
Tutta la crittografia avviene nel browser (Web Crypto API): nessun dato viene inviato da nessuna parte
La parola d'ordine non è recuperabile: dimenticarla significa perdere i messaggi cifrati
Il baule vive solo nel localStorage di quel browser: esporta il backup JSON e tienilo al sicuro
Il file di backup contiene solo testo cifrato (AES-256-GCM), mai testo in chiaro

## 🔄 Flusso di lavoro (git)
git pull                                   # prima di lavorare: prendi le novità
git add . && git commit -m "cosa ho cambiato" && git push   # dopo aver modificato
git clone https://github.com/TUO-USERNAME/la-cassaforte.git  # la prima volta, su un nuovo PC
In VS Code basta il pannello Source Control (a sinistra) per fare tutto a click.

## 🗺️ Prossime idee
PWA installabile offline (manifest + service worker)
IndexedDB al posto di localStorage
Moduli ES6 (import/export)
Test automatici su GitHub Actions a ogni push

## VERSIONE 1.2

- v1.2: condivisione in pagina (link `#msg=`, QR locale, Web Share) + test per `share.js`
- v1.1: footer con firma e info
- v0.1: versione iniziale (cifra/decifra + baule + backup JSON)