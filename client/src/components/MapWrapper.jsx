import { useEffect, useState } from 'react';
import ClotlyMap from './Map.jsx';
import { getMap } from '../utils.js';

export default function MapWrapper({ setChoices }) {
  const [rows, setRows] = useState([]);
  const [uiYear, setUiYear] = useState(2020);
  const [year, setYear] = useState(2020);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const MIN_YEAR = 1924;
  const MAX_YEAR = 2024;
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErr(null);
        const data = await getMap(year);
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
    <div>
      <h2>Climate Summary</h2>
      <label>
        Year: {uiYear}
        <br />
      </label>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <div className="mapWrapper">
        {loading && <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>}
        {rows.length > 0 && <ClotlyMap rows={rows} setChoices={setChoices}/>}
      </div>
      <input
        type="range"
        min={MIN_YEAR}
        max={MAX_YEAR}
        value={uiYear}
        onChange={e => setUiYear(e.target.value)}
        onMouseUp={e => setYear(e.target.value)}
      />
    </div>
  );
}