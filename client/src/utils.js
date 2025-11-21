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

export async function getMapAll() {
  const url = '/api/map/all';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch map data');
  }
  return response.json();
}


export async function getLimits() {
  const url = '/api/bees/yield-range';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch yield range data');
  }
  return response.json();
}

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
