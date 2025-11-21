import MapWrapper from './MapWrapper';
import { useState, lazy, Suspense } from 'react';
const TrendGraphView = lazy(() => import('./TrendGraphView'));

/**
 * Renders the map view and the trend graph view.
 * Shares selected dataset, metric, submetric and location between both views.
 * @returns {JSX.Element} combined map and trend graph section
 */
export default function MapAndTrend(){
  const [dataset, setDataset] = useState('');
  const [metric, setMetric] = useState('');
  const [subMetric, setSubMetric] = useState('');
  const [location, setLocation] = useState('');

  const setChoices = function(dataset, metric, subMetric, location){
    setLocation(location);
    setMetric(metric);
    setSubMetric(subMetric);
    setDataset(dataset);
  };

  return(
    <div>
      <div 
        className="intro-hero" 
          style={{
            display: "flex",
            gap: "2rem",
            alignItems: "center",
            justifyContent: "center",
            maxWidth: "1000px",
            margin: "2rem auto 4rem auto",
            border: "1px solid rgba(0,0,0,0.1)",
            padding: "24px",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.4)",
          }}
      >
        <figure style={{ flex: 1, textAlign: 'center' }}>
          <img
            src="/images/bee-climate-hero.webp"
            alt="European honey bee"
            width="600" 
            height="474"
            style={{ borderRadius: '12px' }}
          />
          <figcaption>
            European honey bee (Apis mellifera), used in agriculture across Canada.
          </figcaption>
        </figure>
        <div style={{ flex: 1 }}>
          <h3>How to explore</h3>
          <ul style={{ listStylePosition: 'inside', padding: 0 }}>
            <li>Scroll down to the map</li>
            <li>Hover to see yield and climate details</li>
            <li>Click a province to load trend charts below</li>
          </ul>
        </div>
      </div>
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
      <div id="TrendGraph">
        <Suspense fallback={<div>Loading Trend Graph...</div>}>
          <TrendGraphView 
            dataset={dataset}
            setDataset={setDataset}
            location={location}
            setLocation={setLocation}
            setMetric={setMetric}
            metric={metric}
            subMetric={subMetric}
            setSubMetric={setSubMetric}/>
        </Suspense>
      </div>
    </div>
  );
}