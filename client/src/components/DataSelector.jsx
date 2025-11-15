import { useState, useEffect } from 'react';
import Selector from './Selector';

export default function DataSelector(props) {
  const { 
    setError,
    metric,
    setMetric,
    subMetric, 
    setSubMetric, 
    location, 
    setLocation, 
    dataset,
    setDataset } = props;

  const [metricsList, setMetricsList] = useState([]);
  const [subMetricsList, setSubMetricsList] = useState([]);
  const [locationsList, setLocationsList] = useState([]);
  //I decided to use useEffect here because the dataset
  //  and other states can be updated by the map also,
  //  so it will not trigger the onChange function of the select tag,
  //  so I need a way to fetch metadata not depending on how the state was updated
  useEffect( () => {
    if (!dataset) return;

    async function onDataSetChange(){
      try {
        const metricsRes = await fetch(`/api/${dataset}/metrics`);
        setMetricsList(await metricsRes.json());
      } catch (err) {
        console.error(err);
        setError(err.message);
        setMetricsList([]);
      }
      
      try {
        const locationsRes = await fetch(`/api/${dataset}/locations`);
        setLocationsList(await locationsRes.json());
      } catch (err) {
        console.error(err);
        setError(err.message);
        setLocationsList([]);
      }
    }
    onDataSetChange();
  }, [dataset, setError]);

  useEffect(() => {
    if (!metric) return;
    async function onMetricChange(){
      if (dataset === 'climate') {
        const fetchSubMetrics = async () => {
          try {
            const res = await fetch(`/api/${dataset}/metrics/${metric}`);
            const data = await res.json();
            setSubMetricsList(data);
            setSubMetric('');
          } catch (err) {
            console.error(err);
            setError(err.message);
            setSubMetricsList([]);
            setSubMetric('');
          }
        };
        fetchSubMetrics();
      } else {
        setSubMetricsList([]);
        setSubMetric(metric);
      }
    }
    onMetricChange();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metric]);

  async function onDataSetChange(e){
    setLocation('');
    setMetric('');
    setSubMetric('');
    setDataset(e.target.value);
  }




  return (
    <div className="data-selector">
      <select value={dataset} onChange={onDataSetChange}>
        <option value="" disabled={dataset !== ''}>Select DataSet</option>
        <option value="climate">Climate</option>
        <option value="bees">Bees</option>
      </select>
      <Selector 
        name="Metric" 
        value={metric} 
        setValue={setMetric}
        list={metricsList}/>
      {dataset === 'climate' &&
        <Selector 
          setValue={setSubMetric} 
          value={subMetric} 
          list={subMetricsList} 
          name="Sub-Metric" 
        />
      }
      <Selector 
        value={location}  
        setValue={setLocation} 
        list={locationsList} 
        name="location"/>
    </div>
  );
}
