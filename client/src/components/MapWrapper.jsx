import { useEffect, useState } from 'react';
import ClotlyMap from './Map.jsx';
import { getMap, toPlotlyChoropleth } from '../utils.js';

export default function MapWrapper({ setChoices }) {
  const [allData, setData] = useState([]);
  const [year, setYear] = useState(2020);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const MIN_YEAR = 1991;
  const MAX_YEAR = 2020;
  const [min, setMin] = useState();
  const [max, setMax] = useState();
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErr(null);
        const data = await getMap(year);
        setData(data);
        

        const allZ = Object.values(data)
          .flatMap(rows => toPlotlyChoropleth(rows || []).z)
          .filter(Number.isFinite);

        setMin(Math.min(...allZ));
        setMax(Math.max(...allZ));
      } catch (e) {
        setErr(e.message || 'Load failed');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  
  return (
    <div>
      <h2>Climate Summary</h2>
      <label>
        Year: {year}
        <br />
      </label>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <div>
        {<ClotlyMap rows={allData[year]} setChoices={setChoices} min={min} max={max}/>}
      </div>
      <input
        type="range"
        min={MIN_YEAR}
        max={MAX_YEAR}
        value={year}
        onChange={e => {
          setYear(Number(e.target.value));
        }}
      />
      {loading && <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>}
    </div>
  );
}