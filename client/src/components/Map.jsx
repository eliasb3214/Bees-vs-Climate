import Plot from './Plot';
import canadaGeo from '../assets/canada_provinces.geo.json';
import { toPlotlyChoropleth } from '../utils.js';
import { useMemo } from 'react';

/**
 * Renders a Plotly choropleth map for yield per colony, average temperature, etc.
 * @param {Object} props component inputs
 * @param {Array<Object>} props.rows records for the selected year
 * @param {function(string,string,string,string)} props.setChoices 
 * updates shared metric and province selections
 * @param {number} props.min lower bound for the color scale
 * @param {number} props.max upper bound for the color scale
 * @returns {JSX.Element} a Plotly choropleth map
 */
export default function Map({ rows = [], setChoices, min, max}) {
  const { locations, z, customdata, hovertemplate } = useMemo(
    () => toPlotlyChoropleth(rows),
    [rows]
  );

  const nums = z.filter(n => Number.isFinite(n));   
  const hasData = locations.length > 0 && nums.length > 0;

  const trace = {
    type: 'choropleth',
    geojson: canadaGeo,
    featureidkey: 'properties.name',
    locations,
    z,
    customdata,
    hovertemplate,
    colorscale: 'Viridis',
    marker: { line: { width: 0.7, color: 'orange' } },
    showscale: true,
    colorbar: { title: 'kg per colony' },
    zmin: min,
    zmax: max
  };

  const layout = {
    title: {
      text: 'Yield per Colony (kg)',
      x: 1,
      xanchor: 'right',
      font: { size: 20, color: 'orange' }
    },
    // eslint-disable-next-line camelcase
    paper_bgcolor: 'rgba(0,0,0,0)',
    // eslint-disable-next-line camelcase
    plot_bgcolor: 'rgba(0,0,0,0)',
    geo: {
      scope: 'north america',
      projection: { type: 'natural earth' },
      fitbounds: hasData ? 'locations' : false,
      bgcolor: 'rgba(0,0,0,0)'
    },
    margin: { t: 48, r: 0, b: 0, l: 0 }
  };

  return (
    <Plot
      data={[trace]}
      layout={layout}
      config={{ displayModeBar: false }}
      style={{ width: '100%', height: 600 }}
      onClick={ (event) => {
        setChoices('bees', 'production', 'production', 
          event.points[0].customdata[0]);
        const trend = document.getElementById('TrendGraph');
        trend.scrollIntoView( { behavior: 'smooth', block: 'start' });
      } }/>
  );
}
