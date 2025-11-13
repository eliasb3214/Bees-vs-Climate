import { useState} from 'react';
import Selector from './Selector';

export default function DataSelector(props) {
  const { 
    metric,
    setMetric,
    subMetric, 
    setSubMetric, 
    location, 
    setLocation, 
    dataset, 
    setDataset} = props;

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
