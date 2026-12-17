# Security Policy

## Modello di sicurezza

La Cassaforte è una pagina **100% lato client**: la cifratura è AES-256-GCM (Web Crypto API) con chiave derivata dalla parola d'ordine via PBKDF2-SHA-256 (210.000 iterazioni), salt e IV casuali per ogni messaggio.

- Nessun dato, nessuna password e nessun testo cifrato viene mai inviato a un server.
- La pagina non effettua chiamate di rete: è imposta una Content-Security-Policy restrittiva (`connect-src 'self'`) che lo impedisce a livello di browser.
- I messaggi cifrati vivent solo nel `localStorage` del browser; il backup JSON esportato contiene solo testo cifrato.

## Regole d'uso

- Scegli una parola d'ordine robusta (usa il misuratore nella pagina).
- Comunica la parola d'ordine **solo su un canale separato** dal messaggio cifrato (voce, SMS), mai nello stesso messaggio.
- La parola d'ordine **non è recuperabile**: dimenticarla significa perdere i messaggi cifrati.

## Segnalare una vulnerabilità

Se trovi un problema di sicurezza, ti prego di **non** pubblicare dettagli dell'exploit: contattami in privato (email) descrivendo il problema. Grazie!
