export const PROVINCES = [
  'Ontario', 'Quebec', 'Alberta', 'British Columbia', 'Manitoba',
  'Saskatchewan', 'Nova Scotia', 'New Brunswick',
  'Newfoundland and Labrador', 'Prince Edward Island'
];

export const CODE_TO_NAME = {
  AB:'Alberta', BC:'British Columbia', MB:'Manitoba', NB:'New Brunswick',
  NL:'Newfoundland and Labrador', NS:'Nova Scotia', ON:'Ontario',
  PE:'Prince Edward Island', QC:'Quebec', SK:'Saskatchewan',
};

export function avg(arr) {
  return arr.length ? arr.reduce((sum, value) => sum + value, 0) / arr.length : null;
}

function toName(province) {
  const raw = province ?? '';
  if (PROVINCES.includes(raw)) { 
    return raw;          
  }
  const code = raw.toUpperCase();
  return CODE_TO_NAME[code] ?? null;           
};

export function averageByProvince(climateByProv) {
  return new Map(
    [...climateByProv.entries()].map(([name, vals]) => [
      name,
      { avgTemp: avg(vals.temperature), avgPrecip: avg(vals.precip) }
    ])
  );
}

async function loadMerge(bees = [], climates = []) {
  const avgByProv = await processClimateData(climates);
  const merged = bees.
    filter(bee => PROVINCES.includes(bee.province) && bee.colonyCount > 0).
    map(bee => {
      const climate = avgByProv.get(bee.province);
      const yieldPerColony = bee.production / bee.colonyCount;
      return {
        year: bee.year,
        province: bee.province,
        yield: Number.isFinite(yieldPerColony) ? yieldPerColony : null,
        avgTemp: climate?.avgTemp ?? null,
        avgPrecip: climate?.avgPrecip ?? null,
      };
    });
  return merged;
}

export const utils = {
  load: async function load(bees = [], climates = []) {
    return loadMerge(bees, climates);
  }
};

export async function processClimateData(climates = []) {
  const climateByProv = new Map();
  for (const climate of climates) {
    const provName = toName(climate.province);
    if (!provName) continue;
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