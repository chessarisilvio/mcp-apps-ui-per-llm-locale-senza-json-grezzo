// utils/renderer.js
// Funzioni per trasformare oggetti JSON (output LLM) in componenti HTML interattivi

/**
 * Renderizza una tabella HTML da un array di oggetti.
 * @param {Array<Object>} data - Array di oggetti dove ogni oggetto rappresenta una riga.
 * @param {Array<string>} [columns] - Elenco delle colonne da visualizzare (se omesso, usa tutte le chiavi del primo oggetto).
 * @returns {string} HTML della tabella.
 */
function renderTable(data, columns) {
  if (!Array.isArray(data) || data.length === 0) {
    return '<p>Nessun dato da visualizzare.</p>';
  }

  // Determina le colonne da visualizzare
  const cols = columns || Object.keys(data[0]);

  // Crea l'header
  const header = cols.map(col => `<th>${escapeHtml(col)}</th>`).join('');

  // Crea le righe
  const rows = data.map(row => {
    return `<tr>${cols.map(col => `<td>${escapeHtml(row[col] !== undefined && row[col] !== null ? row[col] : '')}</td>`).join('')}</tr>`;
  }).join('');

  return `
    <table class="data-table">
      <thead><tr>${header}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

/**
 * Renderizza un grafico semplice (barre o linee) usando Canvas.
 * Nota: Questa funzione crea un elemento canvas e restituisce lo script per disegnarlo.
 * Per un uso reale, si consiglia di integrare una libreria come Chart.js.
 * @param {Object} config - Configurazione del grafico.
 * @param {string} config.type - Tipo di grafico: 'bar' o 'line'.
 * @param {Array<string>} config.labels - Etichette sull'asse X.
 * @param {Array<Object>} config.datasets - Array di dataset, ciascuno con label e data.
 * @returns {string} HTML con canvas e script di inizializzazione.
 */
function renderChart(config) {
  const { type = 'bar', labels = [], datasets = [] } = config;
  const canvasId = `chart-${Math.random().toString(36).substr(2, 9)}`;

  // Script semplificato: in un progetto reale si userebbe Chart.js
  const script = `
    // Placeholder per la renderizzazione del grafico
    // Integrazione con Chart.js o simile consigliata
    const ctx = document.getElementById('${canvasId}').getContext('2d');
    // Esempio di disegno molto basilare (solo per dimostrazione)
    // Questo NON è un grafico funzionale, ma mostra dove inserire la logica
    console.log('Renderizza grafico ${type} con id ${canvasId}', { labels, datasets });
  `;

  return `
    <div class="chart-container">
      <canvas id="${canvasId}" width="400" height="200"></canvas>
      <script>${script}</script>
    </div>
  `;
}

/**
 * Renderizza un form HTML da uno schema JSON.
 * @param {Array<Object>} schema - Array di oggetti che descrivono i campi del form.
 * Oggetto schema: { name, type, label, placeholder?, options? (per select/radio/checkbox) }
 * @returns {string} HTML del form.
 */
function renderForm(schema) {
  if (!Array.isArray(schema) || schema.length === 0) {
    return '<p>Nessuno schema di form fornito.</p>';
  }

  const fields = schema.map(field => {
    const { name, type, label, placeholder, options } = field;
    let input = '';

    switch (type) {
      case 'text':
      case 'email':
      case 'password':
      case 'number':
        input = `<input type="${type}" id="${name}" name="${name}" placeholder="${placeholder || ''}" required>`;
        break;
      case 'textarea':
        input = `<textarea id="${name}" name="${name}" placeholder="${placeholder || ''}" required></textarea>`;
        break;
      case 'select':
        const optionsHtml = options.map(opt => `<option value="${escapeHtml(opt.value || opt)}">${escapeHtml(opt.label || opt)}</option>`).join('');
        input = `<select id="${name}" name="${name}" required>${optionsHtml}</select>`;
        break;
      case 'radio':
      case 'checkbox':
        // Per semplicità, creiamo un gruppo di input
        const itemsHtml = options.map(opt => {
          const value = escapeHtml(opt.value || opt);
          const label = escapeHtml(opt.label || opt);
          return `<label><input type="${type}" id="${name}-${value}" name="${name}" value="${value}"> ${label}</label><br>`;
        }).join('');
        input = `<fieldset>${itemsHtml}</fieldset>`;
        break;
      default:
        input = `<input type="text" id="${name}" name="${name}" placeholder="${placeholder || ''}" required>`;
    }

    return `
      <div class="form-field">
        <label for="${name}">${escapeHtml(label)}</label>
        ${input}
      </div>
    `;
  }).join('');

  return `
    <form class="dynamic-form">
      ${fields}
      <button type="submit">Invia</button>
    </form>
  `;
}

/**
 * Escape HTML per evitare XSS.
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

/* --- Esempi di utilizzo --- */
// Questi esempi mostrano come utilizzare le funzioni sopra.
// In un'applicazione reale, si prenderebbe il JSON dall'LLM e si chiamerebbe la funzione appropriata.

/*
// Esempio 1: Tabella
const jsonData = [
  { nome: 'Mario Rossi', eta: 30, citta: 'Roma' },
  { nome: 'Laura Bianchi', eta: 25, citta: 'Milano' },
  { nome: 'Giovanni Verdi', eta: 35, citta: 'Napoli' }
];
document.getElementById('app').querySelector('main').innerHTML = renderTable(jsonData);

// Esempio 2: Grafico (placeholder)
const chartConfig = {
  type: 'bar',
  labels: ['Gen', 'Feb', 'Mar', 'Apr'],
  datasets: [
    { label: 'Vendite 2024', data: [120, 150, 180, 130] },
    { label: 'Vendite 2025', data: [90, 110, 140, 160] }
  ]
};
document.getElementById('app').querySelector('main').innerHTML = renderChart(chartConfig);

// Esempio 3: Form
const formSchema = [
  { name: 'username', type: 'text', label: 'Nome utente', placeholder: 'Inserisci il tuo nome' },
  { name: 'email', type: 'email', label: 'Email', placeholder: 'tua@email.com' },
  { name: 'password', type: 'password', label: 'Password', placeholder: '••••••••' },
  { name: 'role', type: 'select', label: 'Ruolo', options: [
    { value: 'admin', label: 'Amministratore' },
    { value: 'user', label: 'Utente' },
    { value: 'guest', label: 'Ospite' }
  ]},
  { name: 'newsletter', type: 'checkbox', label: 'Iscriviti alla newsletter', options: [
    { value: 'yes', label: 'Sì, voglio ricevere aggiornamenti' }
  ]}
];
document.getElementById('app').querySelector('main').innerHTML = renderForm(formSchema);
*/

// Esporta le funzioni per l'uso in altri moduli (se si usa un bundler)
// In questo semplice progetto, le funzioni sono globali tramite l'inclusione nello script principale.
// Se si desidera utilizzare moduli ES6, rimuovere il commento dalle righe seguenti:
// export { renderTable, renderChart, renderForm };
