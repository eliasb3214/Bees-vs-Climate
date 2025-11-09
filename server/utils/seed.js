
import * as fs from 'fs/promises';
import { extname } from 'path';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Year'
];

async function getAllCSV(folder){
  const files = await fs.readdir(folder);
  return files.filter(file => extname(file).toLowerCase() === '.csv');
}

function parseLine(line) {
  return line.split(',').map(x => x.replace(/^"|"$/g, '').trim());
}

async function parseMetaData(data){
  const raw = await fs.readFile(
    './server/utils/climateData/1991_2020_Canadian_Climate_Normals_CANADA_station_inventory.csv',
    'utf8'
  );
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

export async function seedClimateData(){
  let data = {};
  const files = await getAllCSV('./server/utils/climateData/');
  for (const file of files){
    // eslint-disable-next-line no-await-in-loop
    const raw = await fs.readFile('./server/utils/climateData/' + file, 'latin1');
    const allLines = raw.split(/\r?\n/);

    const dataStartIndex = allLines.findIndex(l => l.includes(',"NORMALS_ELEMENT",')); 
    if (dataStartIndex === -1) continue;
  
    for (let i = dataStartIndex + 1; i < allLines.length; i++) {
      const line = allLines[i].trim();
      if (!line) continue;

      const parts = parseLine(line);
      if (parts.length < 10) continue;

      const location = parts[0];
      const province = parts[1];
      const elementGroup = parts[3];
      const normalsElement = parts[4];

      // Next 13 entries are Jan-Dec + Year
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
  }
  data = await parseMetaData(data);
  const docs = Object.entries(data).map(([location, value]) => ({
    location,
    ...value
  }));
  return docs;
}
seedClimateData();