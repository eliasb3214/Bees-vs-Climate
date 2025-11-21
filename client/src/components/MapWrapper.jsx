import { useEffect, useState, useRef } from 'react';
import ClotlyMap from './Map.jsx';
import { getLimits, getMapAll } from '../utils.js';

/**
 * Shows a climate map with a year selector and fetches map data when the year changes.
 * @param {object} props component inputs
 * @param {function(Array)} props.setChoices setter for selected map details
 * @returns {JSX.Element} map view with controls
 */
export default function MapWrapper({ setChoices }) {
  // store all years' data without re-rendering  const [year, setYear] = useState(2020);
  const allData = useRef({});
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
        const initialData = await getMapAll();
        allData.current = initialData;

        const range = await getLimits();
        setMin(range.min);
        setMax(range.max);

        // getMap()
        //   .then((fullData) => {
        //     allData.current = fullData;
        //   })
        //   .catch((e) => console.error('Background fetch failed:', e));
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
      <div className="mapWrapper">
        {loading && <p style={{ textAlign: 'center', fontWeight: 'bold'}}>Loading…</p>}
        <ClotlyMap rows={allData.current[year]} setChoices={setChoices} min={min} max={max}/>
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