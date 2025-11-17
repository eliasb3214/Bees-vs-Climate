import Plotly from 'plotly.js/lib/core';
import Scatter from 'plotly.js/lib/scatter';
import Choropleth from 'plotly.js/lib/choropleth';

// only importing and bundling the charts we're using to reduce bundle size
Plotly.register([Scatter, Choropleth]);

export default Plotly;