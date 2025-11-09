import { useState, useEffect } from 'react';
import TrendGraph from './TrendGraph';
import DataSelector from './DataSelector';

export default function TrendGraphView(){
  const [selection, setSelection] = useState(null);
  const [chartData, setChartData] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!selection) return;
    const { dataset, metric, subMetric, location } = selection;

    const fetchData = async () => {
      setIsLoading(true);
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
        setChartData({});
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [selection]);

  return (
    <div>
      <DataSelector onSelectionChange={setSelection} />
      {isLoading && <p>Loading...</p>}
      <TrendGraph
        chartData={chartData}
        metricName={selection?.subMetric}
        dataset={selection?.dataset}
      />
    </div>
  );
}
