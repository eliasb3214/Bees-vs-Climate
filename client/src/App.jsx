import { useEffect, useState } from 'react';
import './App.css';
import ClotlyMap from './components/Map.jsx';
import { load } from './utils.js';

export default function App() {
  const [rows, setRows] = useState([]);
  const [year, setYear] = useState(2020);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const MIN_YEAR = 1991;
  const MAX_YEAR = 2024;
  const YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErr(null);
        const data = await load(year);
        setRows(data);
      } catch (e) {
        setErr(e.message || 'Load failed');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year]);

  return (
    <div style={{ padding: 16 }}>
      <h1>Bee Production vs Climate</h1>
      <label>
        Year: {year}
        <br />
        <input
        type="range"
        min={MIN_YEAR}
        max={MAX_YEAR}
        value={year}
        onChange={e => setYear(e.target.value)}
        />
      </label>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <div style={{ marginTop: 8 }}>
        {loading ? (
          <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>
        ) : ( rows.length > 0 && <ClotlyMap rows={rows} /> )}
      </div>
    </div>
  );
}
