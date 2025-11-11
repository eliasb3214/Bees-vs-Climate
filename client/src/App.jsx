<<<<<<< HEAD
import './App.css';
<<<<<<< HEAD
<<<<<<< HEAD
import Map from './components/MapWrapper.jsx';

export default function App() {

  return (
    <div>
      <h1>Bee Production vs Climate</h1>
      <Map />
=======
import TrendGraph from './components/TrendGraph';
=======
import TrendGraph from './components/TrendGraphView';
>>>>>>> fa6499b (add trend graph component)

<<<<<<< HEAD
function App() {
=======
import TrendGraphView from './components/TrendGraphView';
>>>>>>> d63f800 (add trend graph component)

  return (
    <div className="app-container">
      <h1>Climate Summary</h1>
<<<<<<< HEAD
      <TrendGraph/>
<<<<<<< HEAD
>>>>>>> ec1252d (add plotly dependency)
=======
=======
import { useEffect, useState } from 'react';
import './App.css';
import ClotlyMap from './components/Map.jsx';
import { getBees, getClimate } from './utils.js';

const PROVINCES = [
  'Ontario','Quebec','Alberta','British Columbia','Manitoba',
  'Saskatchewan','Nova Scotia','New Brunswick',
  'Newfoundland and Labrador','Prince Edward Island'
];

const CODE_TO_NAME = {
  AB:'Alberta', BC:'British Columbia', MB:'Manitoba', NB:'New Brunswick',
  NL:'Newfoundland and Labrador', NS:'Nova Scotia', ON:'Ontario',
  PE:'Prince Edward Island', QC:'Quebec', SK:'Saskatchewan',
};

function toName(province) {
  const raw = province ?? '';
  if (!raw) { 
    return null; 
  }
  if (PROVINCES.includes(raw)) { 
    return raw;          
  }
  const code = raw.toUpperCase();
  return CODE_TO_NAME[code] ?? null;           
};

export default function App() {
  const [rows, setRows] = useState([]);
  const [uiYear, setUiYear] = useState(2020);
  const [year, setYear] = useState(2020);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
<<<<<<< HEAD
=======
  const MIN_YEAR = 1991;
  const MAX_YEAR = 2024;
>>>>>>> de8642a (fix slider bug multiple fetches while sliding, minor tweaks)

  useEffect(() => {
    load(year);
  }, [year]);

  async function load(y) {
    try {
      setLoading(true);
      setErr(null);

      const bees = await getBees(y);
      const climate = await getClimate();
      console.log(climate[0]);
      const buckets = new Map();
      for (const c of climate) {
        const provName = toName(c.province);
        if (!provName) continue;
          const tempSeries =
          c?.Temperature?.['Daily Average (Â°C)'] ??
          c?.Temperature?.['Daily Average (°C)'];
          const t = Number(tempSeries?.Year);
          const p = Number(c?.Precipitation?.['Precipitation (mm)']?.Year);
        if (!buckets.has(provName)) buckets.set(provName, { t: [], p: [] });
        if (Number.isFinite(t)) buckets.get(provName).t.push(t);
        if (Number.isFinite(p)) buckets.get(provName).p.push(p);
      }

      const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
      const cByProv = new Map(
        [...buckets.entries()].map(([name, vals]) => [
          name,
          { avgTemp: avg(vals.t), avgPrecip: avg(vals.p) }
        ])
      );

      const merged = bees
        .filter(b => PROVINCES.includes(b.province) && Number(b.colonyCount) > 0)
        .map(b => {
          const c = cByProv.get(b.province);
          const yieldPerColony = Number(b.production) / Number(b.colonyCount);
          return {
            province: b.province,
            yield: Number.isFinite(yieldPerColony) ? yieldPerColony : null,
            avgTemp: c?.avgTemp ?? null,
            avgPrecip: c?.avgPrecip ?? null,
          };
        });

      setRows(merged);
    } catch (e) {
      setErr(e.message || 'Load failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Bee Production vs Climate</h1>
      <label>
<<<<<<< HEAD
        Year:
        <br />
        <select value={year} onChange={e => setYear(Number(e.target.value))}>
          {Array.from({ length: 2024 - 1991 + 1 }, (_, i) => 1991 + i).map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
=======
        Year: {uiYear}
        <br />
      </label>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <div>
        {loading && <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>}
        {rows.length > 0 && <ClotlyMap rows={rows} />}
      </div>
      <input
        type="range"
        min={MIN_YEAR}
        max={MAX_YEAR}
        value={uiYear}
        onChange={e => setUiYear(e.target.value)}
        onMouseUp={e => setYear(e.target.value)}
        />
<<<<<<< HEAD
>>>>>>> de8642a (fix slider bug multiple fetches while sliding, minor tweaks)
      </label>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <div style={{ marginTop: 8 }}>
        {loading ? (
          <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>
        ) : ( rows.length > 0 && <ClotlyMap rows={rows} /> )}
      </div>
>>>>>>> ee0b5d5 (fix utils, implement app, implement map and add geo json file for canada)
<<<<<<< HEAD
>>>>>>> bb1d3f7 (fix utils, implement app, implement map and add geo json file for canada)
=======
=======
>>>>>>> f677050 (fix slider bug multiple fetches while sliding, minor tweaks)
<<<<<<< HEAD
>>>>>>> de8642a (fix slider bug multiple fetches while sliding, minor tweaks)
=======
=======
      <Map />
      <TrendGraphView/>
>>>>>>> d63f800 (add trend graph component)
>>>>>>> 8fb67a9 (add trend graph component)
    </div>
  );
}
