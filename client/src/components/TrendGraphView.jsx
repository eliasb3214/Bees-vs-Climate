import { useState, useEffect } from 'react';
import TrendGraph from './TrendGraph';

export default function TrendGraphView(){
  const [selectedMetric, setSelectedMetric] = useState('Temperature');
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!selectedMetric) return;
    const fetchFilteredData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/climate-summary?metric=${selectedMetric}`);
        if (!response.ok) {
          throw new Error('Server response was not ok');
        }
        const data = await response.json();
        setChartData(data);
      } catch (error) {
        console.error('Fetching data failed:', error);
        setChartData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFilteredData();
  }, [selectedMetric]);

  return(
    <div>
      {isLoading && (
        <p>Loading...</p>
      )}
      <TrendGraph data={chartData}/>
    </div>
  );
}