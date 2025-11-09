import './App.css';
<<<<<<< HEAD
<<<<<<< HEAD
import Map from './components/MapWrapper.jsx';

export default function App() {

  return (
    <div>
      <h1>Bee Production vs Climate</h1>
      <Map />
=======
import TrendGraph from './components/TrendGraph';
=======
import TrendGraph from './components/TrendGraphView';
>>>>>>> fa6499b (add trend graph component)

function App() {
  const [data, setData] = useState(null);

  return (
    <div>
      <h1>Climate Summary</h1>
      <pre>{data ? JSON.stringify(data, null, 2) : 'Loading...'}</pre>
      <TrendGraph/>
>>>>>>> ec1252d (add plotly dependency)
    </div>
  );
}
