import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [data, setData] = useState(null)

  useEffect(() => {
    fetch('http://localhost:5001/api/climate-summary')
      .then(res => res.json())
      .then(json => setData(json))
      .catch(err => console.error(err))
  }, [])

  return (
    <div>
      <h1>Climate Summary</h1>
      <pre>{data ? JSON.stringify(data, null, 2) : 'Loading...'}</pre>
    </div>
  )
}

export default App
