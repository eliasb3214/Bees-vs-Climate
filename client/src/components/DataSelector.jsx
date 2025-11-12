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

  async function onMetricChange(newMetric){
    setMetric(newMetric);
    if (!newMetric) return;
    if (dataset === 'climate') {
      const fetchSubMetrics = async () => {
        const res = await fetch(`/api/${dataset}/metrics/${newMetric}`);
        const data = await res.json();
        setSubMetricsList(data);
        setSubMetric('');
      };
      fetchSubMetrics();
    } else {
      setSubMetricsList([]);
      setSubMetric(newMetric);
    }
  }

  useEffect(() => {
    if (dataset && metric && subMetric && location) {
      onSelectionChange({ dataset, metric, subMetric, location });
    }
  }, [dataset, metric, subMetric, location, onSelectionChange]);

  return (
    <div className="data-selector">
      <select value={dataset} onChange={onDataSetChange}>
        <option value="" disabled={dataset !== ''}>Select DataSet</option>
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
    </div>
  );
}
