import Plot from './Plot';

/**
 * Renders a line chart for climate or bee data.
 * @param {object} props component inputs
 * @param {object} props.chartData keyed numeric series
 * @param {string} props.metricName label for the plotted metric
 * @param {string} props.dataset data source type
 * @returns {JSX.Element} trend chart
 */
export default function TrendGraph({ chartData, metricName = 'Data', dataset }) {
  let entries = Object.entries(chartData);
  if (dataset === 'climate') {
    entries = entries.filter(([key]) => key !== 'Year');
  }

  const xData = entries.map(([key]) => key);
  const yData = entries.map(([, value]) => value);

  if (xData.length === 0) {
    return (
      <div className="trend-chart-container">
        <p>No data available for the trend chart.</p>
      </div>
    );
  }

  const data = [
    {
      x: xData,
      y: yData,
      type: 'scatter',
      mode: 'lines+markers',
      name: metricName,
      marker:{color: 'LightGreen'}
    }
  ];

  const layout = {
    title: `${metricName} ${dataset === 'climate' ? 'Monthly' : 'Yearly'} Trend`,
    xaxis: { title: dataset === 'climate' ? 'Month' : 'Year' },
    yaxis: { title: metricName },
  };

  return (
    <div className="trend-chart-container">
      <h2>General Climate and Bee related charts</h2>
      <Plot 
        data={data} 
        layout={layout}
        style={{ width: '100%', height: '100%' }} 
      />
    </div>
  );
}