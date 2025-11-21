/* eslint-disable @stylistic/max-len */
import './App.css';
import { lazy, Suspense} from 'react';
const CorrelationSummary = lazy(() => import('./components/CorrelatedPlot'));
import MapAndTrend from './components/MapAndTrend';

export default function App() {
  return (
    <div>
      <h1>Bees vs Climate</h1>
      <p>
        <strong>Bees vs Climate</strong> explores how Canada&apos;s changing climate 
        is impacting one of our planet&apos;s most essential pollinators: the honeybee.
        Using real data from <em>Statistics Canada</em> and 
        <em> Environment and Climate Change Canada</em>, 
        this site visualizes how honeybee populations 
        have shifted alongside long-term temperature and precipitation trends. 
        Explore interactive maps and charts to see how provinces differ, 
        watch colony numbers change over time, 
        and discover how climate patterns may be reshaping ecosystems one hive at a time.
      </p>
      <div className="intro-hero">
        <figure style={{ flex: 1, textAlign: 'center' }}>
          <img
            src="/images/bee-climate-hero.webp"
            alt="European honey bee"
            width="600" 
            height="474"
            style={{ borderRadius: '12px' }}
          />
          <figcaption>
            European honey bee (Apis mellifera), used in agriculture across Canada.
          </figcaption>
        </figure>
        <div style={{ flex: 1 }}>
          <h3 style = {{ textAlign: 'center' }}>How to explore</h3>
          <ul style={{ listStylePosition: 'inside', padding: 0, textAlign: 'center' }}>
            <li>Scroll down to the map</li>
            <li>Hover to see yield and climate details</li>
            <li>Click a province to load trend charts below</li>
          </ul>
        </div>
      </div>
      <MapAndTrend/>
      <p>
        In other words, increases in the <strong>number of colonies </strong> 
        don&apos;t always translate into an equal increase in <strong>production</strong>. 
        One key factor behind this imbalance lies in environmental differences,
        particularly weather conditions such as average temperature, 
        rainfall, and seasonal extremes.
      </p>
      <Suspense fallback={<div>Loading correlation plot...</div>}>
        <CorrelationSummary />
      </Suspense>
      <p>
        The correlation graph highlights how precipitation levels and rising temperatures can 
        significantly affect honey production, and by extension, bee health. 
        These weather patterns are strongly influenced by climate change, 
        underscoring the delicate balance between Canada&apos;s climate and its pollinators.
      </p>
      <footer className="footer">
        <div className="footer-section">
          <h3>Attributions</h3>

          <div className="footer-subsection">
            <h4>Datasets</h4>
            <ul>
              <li>
                <strong>Honey Bee Colonies:</strong> 
                Statistics Canada Table 32-10-0353-01
              </li>
              <li>
                <strong>Canadian Climate Normals (1991–2020):</strong> 
                Environment and Climate Change Canada
              </li>
              <li>
                <strong>Canada Provinces GeoJSON:</strong> 
                <a href="https://gist.github.com/M1r1k/d5731bf39e1dfda5b53b4e4c560d968d#file-canada_provinces-geo-json" target="_blank">
                  GitHub Gist
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-subsection">
            <h4>Libraries</h4>
            <ul>
              <li>Plotly.js (for interactive maps and charts)</li>
              <li>React (frontend framework)</li>
              <li>Vite (development environment)</li>
              <li>Node.js + Express (server)</li>
            </ul>
          </div>
          <div className="footer-subsection">
            <h4>Images</h4>
            <ul>
              <li>
                <strong>European honey bee</strong> (<i>Apis mellifera</i>).  
                Photo by <a href="https://en.wikipedia.org/wiki/User:Severnjc" target="_blank">John Severns (Severnjc)</a>.  
                Source: <a href="https://commons.wikimedia.org/wiki/File%3AEuropean_honey_bee_extracts_nectar.jpg" target="_blank">
                  Wikimedia Commons</a>.  
                This image is in the <strong>public domain</strong>.
              </li>
            </ul>
          </div>
          <div className="footer-subsection">
            <h4>Contributers</h4>
            <ul>
              <li>David Cabanas Chiong</li>
              <li>Elias Dif</li>
              <li>Dmytro Zelenov</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
