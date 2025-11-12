/* eslint-disable @stylistic/max-len */
import './App.css';
import CorrelationSummary from './components/CorrelatedPlot';
import MapWrapper from './components/MapWrapper';
import TrendGraph from './components/TrendGraphView';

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
      <MapWrapper/>
      <p>
        While Canada&apos;s overall honey production has increased in recent years, the 
        yield per colony tells a different story. 
        Provinces that are traditionally strong honey producers, such as 
        <strong> Alberta</strong>, <strong>Manitoba</strong>, and <strong>Saskatchewan</strong>, 
        have shown more consistent growth, while regions like <strong>Ontario</strong> and 
        <strong> Quebec</strong> have experienced greater variability in yield. 
        The following visualizations help paint a broader picture of how environmental 
        factors may be influencing these trends.
      </p>
      <TrendGraph/>
      <p>
        In other words, increases in the <strong>number of colonies </strong> 
        don&apos;t always translate into an equal increase in <strong>production</strong>. 
        One key factor behind this imbalance lies in environmental differences,
        particularly weather conditions such as average temperature, 
        rainfall, and seasonal extremes.
      </p>
      <CorrelationSummary></CorrelationSummary>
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
                <a href="https://gist.github.com/M1r1k/d5731bf39e1dfda5b53b4e4c560d968d#file-canada_provinces-geo-json" target="_blank" rel="noopener noreferrer">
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
