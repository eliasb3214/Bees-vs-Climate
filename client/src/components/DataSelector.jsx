import { useState, useEffect } from 'react';
import Selector from './Selector';

export default function DataSelector({ onSelectionChange }) {
  const [dataset, setDataset] = useState('climate');
  const [metric, setMetric] = useState('');
  const [subMetric, setSubMetric] = useState('');
  const [location, setLocation] = useState('');

  const [metricsList, setMetricsList] = useState([]);
  const [subMetricsList, setSubMetricsList] = useState([]);
  const [locationsList, setLocationsList] = useState([]);

  useEffect(() => {
    const fetchMetrics = async () => {
      const res = await fetch(`/api/${dataset}/metrics`);
      const data = await res.json();
      setMetricsList(data);
      setMetric('');
      setSubMetric('');
    };
    const fetchLocations = async () => {
      const res = await fetch(`/api/${dataset}/locations`);
      const data = await res.json();
      setLocationsList(data);
      setLocation('');
    };
    fetchLocations();
    fetchMetrics();
  }, [dataset]);

  
  useEffect(() => {
    if (!metric) return;
    if (dataset === 'climate') {
      const fetchSubMetrics = async () => {
        const res = await fetch(`/api/${dataset}/metrics/${metric}`);
        const data = await res.json();
        setSubMetricsList(data);
        setSubMetric('');
      };
      fetchSubMetrics();
    } else {
      setSubMetricsList([]);
      setSubMetric(metric);
    }
  }, [dataset, metric]);

  useEffect(() => {
    if (dataset && metric && subMetric && location) {
      onSelectionChange({ dataset, metric, subMetric, location });
    }
  }, [dataset, metric, subMetric, location, onSelectionChange]);

  return (
    <div className="data-selector">
      <select value={dataset} onChange={e => {
        setSubMetric('');
        setMetric('');
        setLocation('');
        setDataset(e.target.value);
      }}
      >
        <option value="climate">Climate</option>
        <option value="bees">Bees</option>
      </select>
      <Selector name="Metric" value={metric} onChange={setMetric} list={metricsList}/>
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
