import * as fs from 'fs/promises';
import path from 'path';
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Year'
];

/**
 * Parses one CSV line into fields.
 * Removes surrounding quotes and trims whitespace.
 * @param {string} line raw CSV line
 * @returns {string[]} parsed fields
 */
function parseLine(line) {
  return line.split(',').map(x => x.replace(/^"|"$/g, '').trim());
}

/**
 * Adds metadata fields to parsed climate station data.
 * Reads the metadata file and merges selected columns into the data object.
 * @param {string} filePath path to the metadata CSV
 * @param {object} data climate data keyed by station name
 * @returns {Promise<object>} updated data with merged metadata
 */
async function parseMetaData(filePath, data){
  const raw = await fs.readFile(filePath, 'latin1');
  const allLines = raw.split(/\r?\n/).filter(l => l.trim() !== '');
  const headers = parseLine(allLines[0]);
  const usedStations = [];
  for(let i = 1; i < allLines.length; i++){
    const line = allLines[i].trim();
    if (!line) continue;
    const parts = parseLine(line);
    if(usedStations.includes(parts[0])){
      continue;
    }
    data[parts[0]][headers[7]] = parts[7];
    data[parts[0]][headers[8]] = parts[8];
    usedStations.push(parts[0]);
  }
  return data;
}

/**
 * Parses climate normals and station metadata, then merges both into documents.
 * @param {string} filePath base directory for the files
 * @param {string} dataFile name of the climate data CSV
 * @param {string} metadata name of the station metadata CSV
 * @returns {Promise<Array>} list of climate documents per station
 */
export async function seedClimateData(filePath, datafile, metadata){
  let data = {};
  const raw = await fs.readFile(path.join(filePath, datafile), 'latin1');
  const allLines = raw.split(/\r?\n/);

  const dataStartIndex = allLines.findIndex(l => l.includes(',"NORMALS_ELEMENT",')); 

  for (let i = dataStartIndex + 1; i < allLines.length; i++) {
    const line = allLines[i].trim();
    if (!line) continue;

    const parts = parseLine(line);
    if (parts.length < 10) continue;

    const location = parts[0];
    const province = parts[1];
    const elementGroup = parts[3];
    const normalsElement = parts[4];

    /* Next 13 entries are Jan-Dec + Year */
    const valueSlice = parts.slice(5, 5 + MONTHS.length);
    const values = {};

    for (let m = 0; m < MONTHS.length; m++) {
      const val = valueSlice[m];
      const num = Number(val);
      values[MONTHS[m]] = isNaN(num) ? val : num;
    }

    if (!data[location]){
      data[location] = {};
    }
    if (!data[location][elementGroup]){
      data[location][elementGroup] = {};
    }
    data[location][elementGroup][normalsElement] = values;
    data[location]['province'] = province;
  }
  data = await parseMetaData(path.join(filePath, metadata), data);
  const docs = Object.entries(data).map(([location, value]) => ({
    location,
    ...value
  }));
  return docs;
}