#!/usr/bin/env bash
# run_mcp.sh — Wrapper per chiamare un LLM locale via llama-server e lanciare
# l'interfaccia web MCP Apps UI.
#
# Uso:
#   ./scripts/run_mcp.sh [prompt]
#
# Variabili d'ambiente (leggibili da .env o impostate dall'utente):
#   LLM_HOST   — host del llama-server (default: localhost)
#   LLM_PORT   — porta del llama-server (default: 8080)
#   UI_PORT    — porta del server web (default: 8081)
#   LLM_MODEL  — path del modello GGUF (opzionale, usato solo se il server non è già avviato)
#   LLM_N_PROMPT — numero di token da riservare al prompt (default: 2048)
#   LLM_N_CTX  — contesto totale (default: 4096)
#   LLM_N_THREADS — thread CPU (default: numero di core disponibili)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# ── Carica .env se presente ──────────────────────────────────────────────────
if [[ -f "$PROJECT_DIR/.env" ]]; then
    set -a
    source "$PROJECT_DIR/.env"
    set +a
fi

# ── Valori di default ────────────────────────────────────────────────────────
LLM_HOST="${LLM_HOST:-localhost}"
LLM_PORT="${LLM_PORT:-8080}"
UI_PORT="${UI_PORT:-8081}"
LLM_MODEL="${LLM_MODEL:-}"
LLM_N_PROMPT="${LLM_N_PROMPT:-2048}"
LLM_N_CTX="${LLM_N_CTX:-4096}"
LLM_N_THREADS="${LLM_N_THREADS:-$(nproc 2>/dev/null || echo 4)}"

PROMPT="${1:-}"

# ── Funzioni di utilità ──────────────────────────────────────────────────────
log() { printf '[run_mcp] %s\n' "$*" >&2; }

check_llm_server() {
    # Verifica se il llama-server è già in ascolto sulla porta indicata
    if curl -sf "http://${LLM_HOST}:${LLM_PORT}/health" >/dev/null 2>&1; then
        return 0
    fi
    return 1
}

# ── Verifica prerequisiti ────────────────────────────────────────────────────
if ! command -v curl &>/dev/null; then
    log "ERRORE: curl non trovato. Installalo con: sudo apt install curl"
    exit 1
fi

if ! command -v python3 &>/dev/null; then
    log "ERRORE: python3 non trovato. Installalo con: sudo apt install python3"
    exit 1
fi

# ── Avvia llama-server se necessario e MODEL_PATH è impostato ─────────────────
if [[ -n "$LLM_MODEL" ]]; then
    if ! check_llm_server; then
        log "llama-server non attivo. Avvio con modello: $LLM_MODEL"
        llama-server \
            --model "$LLM_MODEL" \
            -c "$LLM_N_CTX" \
            --n-prompt-wlen "$LLM_N_PROMPT" \
            -t "$LLM_N_THREADS" \
            --host "$LLM_HOST" \
            --port "$LLM_PORT" \
            &
        LLM_PID=$!
        log "llama-server avviato (PID: $LLM_PID)"

        # Attendi che il server sia pronto (max 30 secondi)
        log "Attesa che llama-server sia pronto..."
        for i in $(seq 1 30); do
            if check_llm_server; then
                log "llama-server pronto."
                break
            fi
            sleep 1
        done

        if ! check_llm_server; then
            log "ERRORE: llama-server non è diventato pronto entro 30 secondi."
            kill "$LLM_PID" 2>/dev/null || true
            exit 1
        fi
    else
        log "llama-server già attivo su ${LLM_HOST}:${LLM_PORT}."
    fi
else
    if ! check_llm_server; then
        log "ATTENZIONE: llama-server non attivo su ${LLM_HOST}:${LLM_PORT}."
        log "Avvialo manualmente prima di inviare prompt, oppure imposta LLM_MODEL."
    else
        log "llama-server attivo su ${LLM_HOST}:${LLM_PORT}."
    fi
fi

# ── Invia prompt se fornito ──────────────────────────────────────────────────
if [[ -n "$PROMPT" ]]; then
    log "Invio prompt al llama-server..."

    # Costruisci la payload JSON per /completion
    PAYLOAD=$(python3 -c "
import json, sys
payload = {
    'prompt': sys.argv[1],
    'n_predict': 1024,
    'temperature': 0.7,
    'top_k': 50,
    'top_p': 0.95,
    'stop': ['</s>', '<|im_end|>']
}
print(json.dumps(payload))
" "$PROMPT")

    RESPONSE=$(curl -sf "http://${LLM_HOST}:${LLM_PORT}${LLM_ENDPOINT:-/completion}" \
        -H "Content-Type: application/json" \
        -d "$PAYLOAD" 2>/dev/null) || {
        log "ERRORE: chiamata al llama-server fallita."
        log "Assicurati che il server sia attivo e che l'endpoint sia corretto."
        exit 1
    }

    # Salva la risposta in un file JSON che il server Python leggerà
    echo "$RESPONSE" > "$PROJECT_DIR/output.json"
    log "Risposta salvata in output.json"
fi

# ── Avvia il server web ──────────────────────────────────────────────────────
log "Avvio server web su http://${LLM_HOST}:${UI_PORT}"
log "Apri il browser a http://localhost:${UI_PORT}"

python3 "$PROJECT_DIR/server.py" \
    --host "$LLM_HOST" \
    --port "$UI_PORT" \
    --project-dir "$PROJECT_DIR"