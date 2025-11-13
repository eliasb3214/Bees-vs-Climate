import MapWrapper from './MapWrapper';
import TrendGraphView from './TrendGraphView';
import { useState } from 'react';

export default function MapAndTrend(){
  const [dataset, setDataset] = useState('');
  const [metric, setMetric] = useState('');
  const [subMetric, setSubMetric] = useState('');
  const [location, setLocation] = useState('');

  const setChoices = function(dataset, metric, subMetric, location){
    console.log(location);
    setLocation(location);
    setMetric(metric);
    setSubMetric(subMetric);
    setDataset(dataset);
    console.log('set everything');
  };

  return(
    <div>
      <MapWrapper setChoices={setChoices}/>
      <p>
        While Canada&apos;s overall honey production has increased in recent years, the 
        yield per colony tells a different story. 
        Provinces that are traditionally strong honey producers, such as 
        <strong> Alberta</strong>, <strong>Manitoba</strong>, and <strong>Saskatchewan</strong>, 
        have shown more consistent growth, while regions like <strong>Ontario</strong> and 
        <strong> Quebec</strong> have experienced greater variability in yield. 
        The following visualizations help paint a broader picture of how environmental 
        factors may be influencing these trends.
      </p>
      <TrendGraphView 
        dataset={dataset}
        setDataset={setDataset}
        location={location}
        setLocation={setLocation}
        setMetric={setMetric}
        metric={metric}
        subMetric={subMetric}
        setSubMetric={setSubMetric}/>
    </div>
  );
}