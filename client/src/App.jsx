import { useState, useEffect } from 'react';
import './App.css';
import TrendGraph from './components/TrendGraphView';

function App() {
  const [data, setData] = useState(null);

  return (
    <div>
      <h1>Climate Summary</h1>
      <pre>{data ? JSON.stringify(data, null, 2) : 'Loading...'}</pre>
      <TrendGraph/>
    </div>
  );
}

export default App;
