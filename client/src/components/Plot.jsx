import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-geo-dist';

// according to react-plotly documentation this is the proper way to modularize it:
// https://github.com/plotly/react-plotly.js/issues/98
const Plot = createPlotlyComponent(Plotly);

export default Plot;