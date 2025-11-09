import { useState, useEffect } from 'react';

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
    const fetchLocations = async () => {
      const res = await fetch(`/api/${dataset}/locations`);
      const data = await res.json();
      setLocationsList(data);
      setLocation('');
    };
    fetchLocations();
  }, [dataset]);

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

      <select value={metric} onChange={e => setMetric(e.target.value)}>
        <option value="">Select Metric</option>
        {metricsList.map(m => <option key={m} value={m}>{m}</option>)}
      </select>

      {dataset === 'climate' &&
        <select value={subMetric} onChange={e => setSubMetric(e.target.value)}>
          <option value="">Select Sub-Metric</option>
          {subMetricsList.map(sm => <option key={sm} value={sm}>{sm}</option>)}
        </select>
      }

      <select value={location} onChange={e => setLocation(e.target.value)}>
        <option value="">Select Location</option>
        {locationsList.map(loc => <option key={loc} value={loc}>{loc}</option>)}
      </select>

    </div>
  );
}
