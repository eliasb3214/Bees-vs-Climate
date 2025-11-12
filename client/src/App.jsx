import './App.css';
import TrendGraph from './components/TrendGraphView';
import MapWrapper from './components/MapWrapper';

export default function App() {
  return (
    <div>
      <h1>Climate Summary</h1>
      <MapWrapper/>
      <TrendGraph/>
    </div>
  );
}
