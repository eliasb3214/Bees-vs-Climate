<<<<<<< HEAD
import Plot from 'react-plotly.js';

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
    }
  ];

  const layout = {
    title: `${metricName} ${dataset === 'climate' ? 'Monthly' : 'Yearly'} Trend`,
    xaxis: { title: dataset === 'climate' ? 'Month' : 'Year' },
    yaxis: { title: metricName },
  };

  return (
    <div className="trend-chart-container">
      <Plot 
        data={data} 
        layout={layout}
        style={{ width: '100%', height: '100%' }} 
      />
=======
export default function TrendGraph({ data }){
  return(
    <div>
      <p>data</p>
>>>>>>> d63f800 (add trend graph component)
    </div>
  );
}