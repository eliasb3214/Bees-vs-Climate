/**
 * Fetches bee records filtered by year and province.
 * @param {number|string} year optional year filter
 * @param {string} province optional province filter
 * @returns {Promise<Array>} bee records
 */
export async function getBees(year, province) {
  let url = '/api/bees';
  if (year && province) { 
    url += `?year=${year}&province=${province}`; 
  } else if (year) { 
    url += `?year=${year}`; 
  } else if (province) { 
    url += `?province=${province}`; 
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch bees data');
  }
  return response.json();
}

/**
 * Fetches climate records filtered by province and metric.
 * @param {string} province optional province filter
 * @param {string} metric optional metric filter
 * @returns {Promise<Array>} climate records
 */
export async function getClimate(province, metric) {
  let url = '/api/climate';
  if (province && metric) {
    url += `?province=${province}&metric=${metric}`;
  } else if (province) {
    url += `?province=${province}`; 
  } else if (metric) {
    url += `?metric=${metric}`; 
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch climate data');
  }
  return res.json();
}

/**
 * Fetches merged bee and climate map data filtered by year and province.
 * @param {number|string} year optional year filter
 * @param {string} province optional province filter
 * @returns {Promise<Array>} map records
 */
export async function getMap(year, province) {
  let url = '/api/map';
  if (year && province) { 
    url += `?year=${year}&province=${province}`; 
  } else if (year) { 
    url += `?year=${year}`; 
  } else if (province) { 
    url += `?province=${province}`; 
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch map data');
  }
  return response.json();
}

/**
 * Fetches the complete set of map data.
 * Returns every bee and climate record with no filters.
 *
 * @returns {Promise<Array>} full map dataset
 */
export async function getMapAll() {
  const url = '/api/map/all';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch map data');
  }
  return response.json();
}

/**
 * Fetches the yield range limits for bees.
 * Used to determine minimum and maximum values for UI controls.
 *
 * @returns {Promise<Object>} yield range limits
 */
export async function getLimits() {
  const url = '/api/bees/yield-range';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch yield range data');
  }
  return response.json();
}

/**
 * Fetches climate averages for all provinces.
 * @returns {Promise<Map>} Map of province -> {avgTemp, avgPrecip}
 */
export async function getAverages() {
  const url = '/api/climate/averages';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch map data');
  }
  const json = await response.json();
  const resultMap = new Map(
    json.map(item => [
      item[0],
      { avgTemp: item[1].avgTemp, avgPrecip: item[1].avgPrecip }
    ])
  );
  return resultMap;
}

/**
 * Builds data structures for a Plotly choropleth map.
 * @param {Array} rows merged bee and climate records
 * @returns {Object} plot data with {locations, z, customdata, hovertemplate}
 */
export function toPlotlyChoropleth(rows = []) {
  const locations = rows.map(row => row.province);
  const z = rows.map(r => r.yield);
  const customdata = rows.map(r => [r.province, r.yield, r.avgTemp, r.avgPrecip]);
  const hovertemplate =
    '<b>%{customdata[0]}</b><br>' +
    'Yield/Colony: %{customdata[1]:.1f} kg<br>' +
    'Avg Temp: %{customdata[2]:.2f} °C<br>' +
    'Avg Precip: %{customdata[3]:.2f} mm<extra></extra>';
  return { locations, z, customdata, hovertemplate };
}

/**
 * Fetches a summary of bee data for a year range.
 * @param {number|string} from start year
 * @param {number|string} to end year
 * @returns {Promise<Array>} summary records
 */
export async function getBeeSummary(from, to) {
  const url = `/api/bees/summary?from=${from}&to=${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch bee summary');
  return res.json();
}

export async function getBeeClimateCorrelation(from, to) {
  const url = `/api/map/bee-climate?from=${from}&to=${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch bee-climate correlation data');
  return res.json();
}
