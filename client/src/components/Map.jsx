import Plotly from 'plotly.js-dist-min';
import createPlotlyComponent from 'react-plotly.js/factory';
const Plot = createPlotlyComponent(Plotly);
import canadaGeo from '../assets/canada_provinces.geo.json';
import { toPlotlyChoropleth } from '../utils.js';
import { useMemo } from 'react';

export default function Map({ rows = [], onProvinceClick }) {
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
    colorscale: 'Blues',
    marker: { line: { width: 0.7, color: 'red' } },
    showscale: true,
    colorbar: { title: 'kg per colony' },
    zmin: hasData ? Math.min(...nums) : undefined,
    zmax: hasData ? Math.max(...nums) : undefined
  };

  const layout = {
    title: {
      text: 'Yield per Colony (kg)',
      x: 1,
      xanchor: 'right',
      font: { size: 20, color: 'white' }
    },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    geo: {
        scope: 'north america',
        projection: { type: 'mercator' },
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
      style={{ width: '100%', height: 520 }}
      useResizeHandler
      onClick={e => {
        const p = e.points?.[0];
        const province = p?.customdata?.[0];
        if (province && onProvinceClick) onProvinceClick(province);
      }}
    />
  );
}
