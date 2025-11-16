const PROVINCES = [
  'Ontario', 'Quebec', 'Alberta', 'British Columbia', 'Manitoba',
  'Saskatchewan', 'Nova Scotia', 'New Brunswick',
  'Newfoundland and Labrador', 'Prince Edward Island'
];

const CODE_TO_NAME = {
  AB:'Alberta', BC:'British Columbia', MB:'Manitoba', NB:'New Brunswick',
  NL:'Newfoundland and Labrador', NS:'Nova Scotia', ON:'Ontario',
  PE:'Prince Edward Island', QC:'Quebec', SK:'Saskatchewan',
};

function toName(province) {
  const raw = province ?? '';
  if (PROVINCES.includes(raw)) { 
    return raw;          
  }
  const code = raw.toUpperCase();
  return CODE_TO_NAME[code] ?? null;           
};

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

export async function load(year) {
  const bees = await getBees(year);
  const avgByProv = await processClimateData();
  const merged = bees
    .filter(bee => PROVINCES.includes(bee.province) && bee.colonyCount > 0)
    .map(bee => {
      const climate = avgByProv.get(bee.province);
      const yieldPerColony = bee.production / bee.colonyCount;
      return {
        province: bee.province,
        yield: Number.isFinite(yieldPerColony) ? yieldPerColony : null,
        avgTemp: climate?.avgTemp ?? null,
        avgPrecip: climate?.avgPrecip ?? null,
      };
    });
  return merged;
}

export async function processClimateData(){
  const climates = await getClimate();
  const climateByProv = new Map();
  for (const climate of climates) {
    const provName = toName(climate.province);
    // Need to account for encoding glitch
    const tempSeries =
      climate?.Temperature?.['Daily Average (Â°C)'] ??
    climate?.Temperature?.['Daily Average (°C)'];
    const temperature = tempSeries?.Year;
    const precip = climate?.Precipitation?.['Precipitation (mm)']?.Year;
    if (!climateByProv.has(provName)) {
      climateByProv.set(provName, { temperature: [], precip: [] });
    }
    // Need isFinite to check if it returns NaN, not just null or undefined
    if (Number.isFinite(temperature)) { 
      climateByProv.get(provName).temperature.push(temperature); 
    }
    if (Number.isFinite(precip)) {
      climateByProv.get(provName).precip.push(precip);
    }
  }
  // compute avg per province and merge bees and climate
  return averageByProvince(climateByProv);
}

export function avg(arr) {
  return arr.length ? arr.reduce((sum, value) => sum + value, 0) / arr.length : null;
}

export function averageByProvince(climateByProv) {
  return new Map(
    [...climateByProv.entries()].map(([name, vals]) => [
      name,
      { avgTemp: avg(vals.temperature), avgPrecip: avg(vals.precip) }
    ])
  );
}

