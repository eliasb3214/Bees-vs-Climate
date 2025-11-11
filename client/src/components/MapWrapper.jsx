import { useEffect, useState } from 'react';
import ClotlyMap from './Map.jsx';
import { load } from '../utils.js';

export default function MapWrapper() {
  const [rows, setRows] = useState([]);
    const [uiYear, setUiYear] = useState(2020);
    const [year, setYear] = useState(2020);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(null);
    const MIN_YEAR = 1991;
    const MAX_YEAR = 2024;
  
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
      <div>
        <label>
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
      </div>
    );
}