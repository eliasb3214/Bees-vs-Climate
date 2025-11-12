import './App.css';
import MapWrapper from './components/MapWrapper';
import TrendGraph from './components/TrendGraphView';

export default function App() {
  return (
    <div>
      <h1>Climate Summary</h1>
      <MapWrapper/>
      <TrendGraph/>
    </div>
  );
}
