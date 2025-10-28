import * as fs from 'fs/promises';
import { extname } from 'path';


async function getAllCSV(folder){
  const files = await fs.readdir(folder);
  return files.filter(file => extname(file).toLowerCase() === '.csv');
}

export async function seedClimateData(){
  const data = {};
  const files = await getAllCSV('./utils/climateData/');
  for (const file of files){
    let heading;
    const dict = {};
    // eslint-disable-next-line no-await-in-loop
    const raw = await fs.readFile('./utils/climateData/' + file, 'latin1');
    const allLines = raw.split(/\r?\n/);
  
    const metaData = allLines[4].split(',');
    dict['id'] = metaData[5];
    dict['latitude'] = metaData[2];
    dict['longitude'] = metaData[3];
  
    //those are the only lines that will work with that way of iterating
    const lines = allLines.slice(15, 87);
    for (const line of lines) {
      if (!line.trim()) continue;
  
      const parts = line.split(',');
      const cleaned = parts.map(x => x.replace(/^"|"$/g, '').trim());
      if(cleaned.length === 1){
        heading = cleaned[0]; 
        dict[heading] = {};
      } else{
        const key = cleaned[0];
        const values = cleaned.slice(1);
        dict[heading][key] = values;
      }
    }
    data[dict['id']] = dict;
  }
  return data;
}
