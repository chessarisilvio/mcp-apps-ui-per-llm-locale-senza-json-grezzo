// Fetch mock data and render components
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const response = await fetch('../mock_data.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    // Render table
    if (data.tableData) {
      const tableHtml = renderTable(data.tableData);
      document.getElementById('table-container').innerHTML = tableHtml;
    }

    // Render chart
    if (data.chartConfig) {
      const chartHtml = renderChart(data.chartConfig);
      document.getElementById('chart-container').innerHTML = chartHtml;
    }

    // Render form
    if (data.formSchema) {
      const formHtml = renderForm(data.formSchema);
      document.getElementById('form-container').innerHTML = formHtml;
    }
  } catch (error) {
    console.error('Error loading mock data:', error);
    document.getElementById('app').innerHTML += `<p style="color:red;">Errore nel caricamento dei dati: ${error.message}</p>`;
  }
});