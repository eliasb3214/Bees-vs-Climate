import { useEffect, useState, useRef } from 'react';
import { getBeeClimateCorrelation } from '../utils.js';
import Plot from './Plot';

/**
 * Shows a bee vs climate correlation scatter plot for a year range.
 * @param {object} props component inputs
 * @param {number} [props.from] start year, defaults to 1991
 * @param {number} [props.to] end year, defaults to 2020
 * @returns {JSX.Element} correlation summary section
 */
export default function CorrelationSummary({ from = 1991, to = 2020 }) {
  const [data, setData] = useState([]);
  const [xVar, setXVar] = useState('avgTemp');
  const [yVar, setYVar] = useState('avgYield');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { root: null, rootMargin: '250px 0px', threshold: 0.25 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setErr(null);
        const merged = await getBeeClimateCorrelation(from, to);
        setData(merged);
      } catch (e) {
        setErr(e.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    if (isVisible) fetchData();
  }, [from, to, isVisible]);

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
    <div
      className="w-full flex flex-col items-center p-4 space-y-6"
      style={{ minHeight: '500px', width: '100%' }}
      ref={containerRef}
    >
      <h2 className="text-xl font-semibold">
        Bee-Climate Correlations ({from}-{to})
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

      {err && <p style={{ color: 'red' }}>{err}</p>}
      {loading && <p style={{ textAlign: 'center', fontWeight: 'bold' }}>Loading…</p>}

      {isVisible && !loading && !err && (
        <Plot
          data={[
            {
              x: data.map(d => d[xVar]),
              y: data.map(d => d[yVar]),
              text: data.map(d => d.province),
              mode: 'markers+text',
              marker: { color: 'LightGreen' },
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
            hovermode: 'closest'
          }}
          style={{ width: '100%' }}
          config={{ responsive: true }}
        />
      )}
    </div>
  );
}