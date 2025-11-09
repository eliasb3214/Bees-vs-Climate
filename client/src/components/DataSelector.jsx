import { useState, useEffect } from 'react';
import Selector from './Selector';

export default function DataSelector({ onSelectionChange }) {
  const [dataset, setDataset] = useState('');
  const [metric, setMetric] = useState('');
  const [subMetric, setSubMetric] = useState('');
  const [location, setLocation] = useState('');

  const [metricsList, setMetricsList] = useState([]);
  const [subMetricsList, setSubMetricsList] = useState([]);
  const [locationsList, setLocationsList] = useState([]);

  async function onDataSetChange(e){
    const newDataSet = e.target.value;
    setDataset(newDataSet);
    setLocation('');
    setMetric('');
    setSubMetric('');
    const metricsRes = await fetch(`/api/${newDataSet}/metrics`);
    setMetricsList(await metricsRes.json());
    
    const locationsRes = await fetch(`/api/${newDataSet}/locations`);
    setLocationsList(await locationsRes.json());
  }

<<<<<<< HEAD
  async function onMetricChange(newMetric){
    setMetric(newMetric);
    if (!newMetric) return;
    if (dataset === 'climate') {
      const fetchSubMetrics = async () => {
        const res = await fetch(`/api/${dataset}/metrics/${newMetric}`);
=======
  
  useEffect(() => {
    if (!metric) return;
    if (dataset === 'climate') {
      const fetchSubMetrics = async () => {
        const res = await fetch(`/api/${dataset}/metrics/${metric}`);
>>>>>>> 5b2e561 (start adding features for bee data displaying)
        const data = await res.json();
        setSubMetricsList(data);
        setSubMetric('');
      };
      fetchSubMetrics();
    } else {
      setSubMetricsList([]);
<<<<<<< HEAD
      setSubMetric(newMetric);
    }
  }
=======
      setSubMetric(metric);
    }
  }, [dataset, metric]);

  useEffect(() => {
    const fetchLocations = async () => {
      const res = await fetch(`/api/${dataset}/locations`);
      const data = await res.json();
      setLocationsList(data);
      setLocation('');
    };
    fetchLocations();
  }, [dataset]);
>>>>>>> 5b2e561 (start adding features for bee data displaying)

  useEffect(() => {
    if (dataset && metric && subMetric && location) {
      onSelectionChange({ dataset, metric, subMetric, location });
    }
  }, [dataset, metric, subMetric, location, onSelectionChange]);

  return (
    <div className="data-selector">
<<<<<<< HEAD
      <select value={dataset} onChange={onDataSetChange}>
        <option value="">Select DataSet</option>
        <option value="climate">Climate</option>
        <option value="bees">Bees</option>
      </select>
      <Selector name="Metric" value={metric} onChange={onMetricChange} list={metricsList}/>
      {dataset === 'climate' &&
        <Selector 
          value={subMetric} 
          onChange={setSubMetric} 
          list={subMetricsList} 
          name="Sub-Metric" 
        />
      }
      <Selector value={location} onChange={setLocation} list={locationsList} name="location"/>
=======
      <select value={dataset} onChange={e => setDataset(e.target.value)}>
        <option value="climate">Climate</option>
        <option value="bees">Bees</option>
      </select>

      <select value={metric} onChange={e => setMetric(e.target.value)}>
        <option value="">Select Metric</option>
        {metricsList.map(m => <option key={m} value={m}>{m}</option>)}
      </select>

      {dataset === 'climate' && (
        <select value={subMetric} onChange={e => setSubMetric(e.target.value)}>
          <option value="">Select Sub-Metric</option>
          {subMetricsList.map(sm => <option key={sm} value={sm}>{sm}</option>)}
        </select>
      )}

      <select value={location} onChange={e => setLocation(e.target.value)}>
        <option value="">Select Location</option>
        {locationsList.map(loc => <option key={loc} value={loc}>{loc}</option>)}
      </select>

>>>>>>> 5b2e561 (start adding features for bee data displaying)
    </div>
  );
}
