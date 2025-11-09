import { useState, useEffect } from 'react';
import TrendGraph from './TrendGraph';

export default function TrendGraphView(){
  const [selectedMetric, setSelectedMetric] = useState('Temperature');
  const [selectedLocation, setSelectedLocation] = useState('BANFF');
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!selectedMetric) return;
    const fetchFilteredData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/climate-summary?metric=${selectedMetric}&location=${selectedLocation}`);
        if (!response.ok) {
          throw new Error('Server response was not ok');
        }
        const data = await response.json();
        if(data.length > 0){
          const metricData = data[0][selectedMetric];
          const subMetricKeys = Object.keys(metricData);
          if(subMetricKeys.length > 0){
            const finalData = metricData[subMetricKeys[0]];
            setChartData(finalData);
          }
        }
      } catch (error) {
        console.error('Fetching data failed:', error);
        setChartData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFilteredData();
  }, [selectedMetric, selectedLocation]);

  return(
    <div>
      {isLoading && 
        <p>Loading...</p>
      }
      <TrendGraph chartData={
        Object.keys(chartData).length !== 0 ? chartData : { }
      }
      metricName={selectedMetric}/>
    </div>
  );
}