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
        const res = await fetch(`/api/${dataset}?metric=${metric}&location=${location}`);
        const json = await res.json();
        const final = json?.[0]?.[metric]?.[subMetric] ?? {};
        setChartData(final);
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
      <TrendGraph chartData={chartData} metricName={selection?.subMetric}/>
    </div>
  );
}
