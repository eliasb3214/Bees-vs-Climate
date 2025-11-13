import MapWrapper from './MapWrapper';
import TrendGraphView from './TrendGraphView';
import { useState } from 'react';

export default function MapAndTrend(){
  const [selection, setSelection] = useState(null);
  return(
    <div>
      <MapWrapper setSelection={setSelection}/>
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
      <TrendGraphView selection={selection} setSelection={setSelection}/>
    </div>
  );
}