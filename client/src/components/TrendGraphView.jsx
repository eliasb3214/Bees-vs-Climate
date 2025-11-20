import { useState, useEffect } from 'react';
import TrendGraph from './TrendGraph';
import DataSelector from './DataSelector';

/**
 * Renders a trend graph with selectors for dataset, location, metric and submetric.
 * Fetches data when inputs change.
 * @param {object} props component state and setters
 * @returns {JSX.Element} view with selector and graph
 */
export default function TrendGraphView(props){

  const { 
    metric,
    setMetric,
    subMetric, 
    setSubMetric, 
    location, 
    setLocation, 
    dataset, 
    setDataset} = props;

  const [chartData, setChartData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    if (!(dataset && metric && subMetric && location)) {
      return;
    }
    const fetchData = async () => {
      setIsLoading(true);
      setFetchError('');
      try {
        const queryParam = dataset === 'bees' ? `province=${location}` : `location=${location}`;
        const res = await fetch(`/api/${dataset}?metric=${metric}&${queryParam}`);
        const json = await res.json();

        if (dataset === 'climate') {
          const final = json[0][metric][subMetric] ?? {};
          setChartData(final);
        } else if (dataset === 'bees') {
          const yearlyData = {};
          json.forEach(d => {
            yearlyData[d.year] = d[subMetric];
          });
          setChartData(yearlyData);
        }
      } catch (err) {
        console.error(err);
        setFetchError(err.message);
        setChartData({});
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dataset, metric, subMetric, location]);

  return (
    <div>
      <DataSelector 
        setError={setFetchError}
        dataset={dataset}
        setDataset={setDataset}
        location={location}
        setLocation={setLocation}
        setMetric={setMetric}
        metric={metric}
        subMetric={subMetric}
        setSubMetric={setSubMetric}/> 
      {fetchError && <p style={{ color: 'red' }}>{fetchError}</p>}
      {isLoading && <p>Loading...</p>}
      <TrendGraph
        chartData={chartData}
        metricName={subMetric}
        dataset={dataset}
      />
    </div>
  );
}
