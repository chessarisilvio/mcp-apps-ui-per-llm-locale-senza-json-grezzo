# MCP Apps: UI per LLM locale senza JSON grezzo

Implementa l'estensione MCP Apps per trasformare l'output JSON dei modelli LLM in interfacce HTML interattive. Permette di creare dashboard locali per llama.cpp, migliorando l'esperienza utente senza dipendere da servizi cloud.

## Descrizione
Questo progetto fornisce un modo semplice per visualizzare e interagire con gli output dei modelli LLM locali tramite UI web, evitando di dover parsare JSON grezzo. Include un renderer che converte JSON strutturato in componenti HTML riutilizzabili, uno script wrapper per chiamare il LLM locale e un esempio di dashboard con dati mock.

## Architettura
- `index.html`: pagina principale con struttura base
- `assets/style.css`: stile comune
- `assets/script.js`: logica di frontend e gestione eventi
- `utils/renderer.js`: modulo per trasformare JSON in HTML
- `scripts/run_mcp.sh`: script wrapper per avviare il server e chiamare il LLM
- `server.py`: semplice server HTTP che serve l'UI e gestisce le richieste al LLM
- `mock_data.json`: dati di esempio per testare l'UI
- `dashboard.html`: esempio di utilizzo con dati mock

## Installazione
1. Clonare il repository
2. Assicurarsi di avere Python 3 installato
3. (Opzionale) Creare un ambiente virtuale: `python3 -m venv venv && source venv/bin/activate`
4. Installare le dipendenze: `pip install -r requirements.txt` (se presente)
5. Configurare le variabili d'ambiente copiando `.env.example` in `.env` e impostando i valori appropriati
6. Avviare lo script: `./scripts/run_mcp.sh` oppure `python server.py`

## Uso
- Avviare lo script di avvio
- Aprire il browser su `http://localhost:8080` (porta configurabile)
- L'UI mostrerà i dati trasformati dal renderer
- Per testare con dati mock, visitare `dashboard.html`

## Esempi
Vedere il file `dashboard.html` per un esempio di come strutturare i dati JSON e come il renderer li converte in elementi UI interattivi.

## Stato
✅ COMPLETATO — 2026-06-09
Tutte le fasi sono state realizzate:
1. Inizializza repository progetto
2. Scaffold front‑end statico
3. Implementa modulo renderer JSON→HTML
4. Wrapper script per chiamare LLM locale
5. Esempio dashboard con dati mock