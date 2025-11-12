import { useEffect, useState } from 'react';
import Plot from 'react-plotly.js';
import { getBeeSummary, processClimateData } from '../utils.js';

export default function CorrelationSummary({ from = 2000, to = 2020 }) {
  const [data, setData] = useState([]);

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

  return (
    <div className="w-full flex flex-col items-center p-4 space-y-6"
      style={{ width: '100%', height: '500px' }}>
      <h2 className="text-xl font-semibold">
        Bee–Climate Correlations ({from}–{to})
      </h2>
      <Plot
        data={[
          {
            x: data.map(d => d.avgPrecip),
            y: data.map(d => d.avgYield),
            text: data.map(d => d.province),
            mode: 'markers+text',
            type: 'scatter',
            name: 'Honey vs Temp',
            xLabel: 'Avg Precipitation (mm)',
            yLabel: 'Avg Yield/Colony (kg)',
            textposition: 'top center',
            hovertemplate: 
                `<b>%{text}</b><br>Avg Precipitation (mm): %{x:.2f}
                <br>Avg Yield/Colony (kg): %{y:.2f}<extra></extra>`
          }
          
        ]}
        layout={{
          title: 'Avg Yield/Colony vs Avg Precipitation',
          xaxis: { title: 'Avg Precipitation (mm)' },
          yaxis: { title: 'Avg Yield/Colony (kg)' },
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