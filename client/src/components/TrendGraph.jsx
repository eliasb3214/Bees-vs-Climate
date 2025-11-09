import Plot from 'react-plotly.js';

export default function TrendGraph({ chartData, metricName = 'Data' }){
  const monthlyDataEntries = Object.entries(chartData)
    .filter(([key]) => key !== 'Year');

  const xData = monthlyDataEntries.map(([month]) => month);
  const yData = monthlyDataEntries.map(([, value]) => value);

  if (xData.length === 0) {
    return (
      <div className="trend-chart-container">
        <p>No monthly data available for the trend chart.</p>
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
    title: `${metricName} Monthly Trend`,
    xaxis: {
      title: 'Month',
    },
    yaxis: {
      title: `${metricName} (\u00b0C)`,
    },
  };

  return (
    <div className="trend-chart-container">
      <Plot 
        data={data} 
        layout={layout}
        style={{ width: '100%', height: '100%' }} 
      />
    </div>
  );
}