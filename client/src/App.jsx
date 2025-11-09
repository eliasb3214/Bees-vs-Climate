import { useState, useEffect } from 'react';
import './App.css';
import TrendGraph from './components/TrendGraphView';

function App() {

  return (
    <div>
      <h1>Climate Summary</h1>
      <TrendGraph/>
    </div>
  );
}

export default App;
