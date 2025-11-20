import { useEffect, useState, useRef } from 'react';
import ClotlyMap from './Map.jsx';
import { getMap } from '../utils.js';

export default function MapWrapper({ setChoices }) {
  const [rows, setRows] = useState([]);
  // ui changes can be instant
  const [uiYear, setUiYear] = useState(2020);
  // map year triggers a fetch so it should be throttled to avoid race conditions
  const [year, setYear] = useState(2020);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  // saved setTimeout to discard if year changes before it runs out
  // if year, then changes again before 300ms, it will only trigger the second fetch
  const debounceTimer = useRef(null);
  // we are trying to avoid map re-rendering/fetching when user goes too fast over a value to see
  // useState would re-render the component every time a timer is set
  // even in the times a new value for map isn't fetched
  // useRef doesn't trigger re-renders when timer updates
  const MIN_YEAR = 1991;
  const MAX_YEAR = 2020;
  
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

  const handleYearChange = (newYear) => {
    setUiYear(newYear);
    
    // clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    // set new timer to update year after 300ms of no changes
    debounceTimer.current = setTimeout(() => {
      setYear(newYear);
    }, 300);
  };
  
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
        onChange={e => {
          handleYearChange(Number(e.target.value));
        }}
      />
      {loading && <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>}
    </div>
  );
}