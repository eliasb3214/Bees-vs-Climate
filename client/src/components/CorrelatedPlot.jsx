import { useEffect, useState } from 'react';
import Plot from 'react-plotly.js';
import { getBeeSummary, processClimateData } from '../utils.js';

export default function CorrelationSummary({ from = 2000, to = 2020 }) {
  const [data, setData] = useState([]);

  const [xVar, setXVar] = useState('avgTemp');
  const [yVar, setYVar] = useState('avgYield');

  useEffect(() => {
    async function fetchData() {
      try {
        // fetch both datasets
        const [beeSummary, avgClimateByProv] = await Promise.all([
          getBeeSummary(from, to),
          processClimateData()
        ]);

        const merged = [];
        const missingClimate = [];

        beeSummary.forEach(bee => {
          const climate = avgClimateByProv.get(bee.province);

          if (!climate) {
            missingClimate.push(bee.province);
          }

          merged.push({
            province: bee.province,
            totalHoney: bee.totalHoneyProduction,
            avgColonies: bee.avgColonies,
            avgYield: bee.avgYieldPerColony,
            avgTemp: climate?.avgTemp ?? null,
            avgPrecip: climate?.avgPrecip ?? null
          });
        });

        if (missingClimate.length) {
          console.error('Missing climate data for provinces:', missingClimate);
        }

        // filter only fully numeric rows for plotting
        setData(
          merged.filter(
            d =>
              Number.isFinite(d.avgTemp) &&
              Number.isFinite(d.avgPrecip) &&
              Number.isFinite(d.totalHoney)
          )
        );
      } catch (err) {
        console.error('Failed to load bee-climate summary:', err);
      }
    }

    fetchData();
  }, [from, to]);

  const xLabels = {
    avgTemp: 'Avg Temperature (°C)',
    avgPrecip: 'Avg Precipitation (mm)'
  };

  const yLabels = {
    totalHoney: 'Total Honey Production (tonnes)',
    avgColonies: 'Avg Colonies',
    avgYield: 'Avg Yield/Colony (kg)'
  };

  const xLabel = xLabels[xVar];
  const yLabel = yLabels[yVar];

  return (
    <div className="w-full flex flex-col items-center p-4 space-y-6"
      style={{ width: '100%', height: '500px' }}>
      <h2 className="text-xl font-semibold">
        Bee–Climate Correlations ({from}–{to})
      </h2>

      <div className="flex space-x-4">
        <div className="flex flex-col items-start">
          <label className="text-sm font-medium mb-1">X-Axis:</label>
          <select
            value={xVar}
            onChange={e => setXVar(e.target.value)}
            className="border rounded-lg p-2"
          >
            <option value="avgTemp">Avg Temperature (°C)</option>
            <option value="avgPrecip">Avg Precipitation (mm)</option>
          </select>
        </div>

        <div className="flex flex-col items-start">
          <label className="text-sm font-medium mb-1">Y-Axis:</label>
          <select
            value={yVar}
            onChange={e => setYVar(e.target.value)}
            className="border rounded-lg p-2"
          >
            <option value="totalHoney">Total Honey Production</option>
            <option value="avgColonies">Avg Colonies</option>
            <option value="avgYield">Avg Yield/Colony</option>
          </select>
        </div>
      </div>

      <Plot
        data={[
          {
            x: data.map(d => d[xVar]),
            y: data.map(d => d[yVar]),
            text: data.map(d => d.province),
            mode: 'markers+text',
            type: 'scatter',
            textposition: 'top center',
            hovertemplate:
              `<b>%{text}</b><br>${xLabel}: %{x:.2f}<br>${yLabel}: %{y:.2f}<extra></extra>`
          }
        ]}
        layout={{
          title: `${yLabel} vs ${xLabel}`,
          xaxis: { title: xLabel },
          yaxis: { title: yLabel },
          hovermode: 'closest',
          margin: { l: 80, r: 40, b: 80, t: 80 },
          height: 500
        }}
        style={{ width: '100%' }}
        config={{ responsive: true }}
      />
    </div>
  );
}