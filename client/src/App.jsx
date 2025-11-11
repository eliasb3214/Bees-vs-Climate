import { useEffect, useState } from 'react';
import './App.css';
import Map from './components/MapWrapper.jsx'

export default function App() {

  return (
    <div>
      <h1>Bee Production vs Climate</h1>
      <Map />
    </div>
  );
}
