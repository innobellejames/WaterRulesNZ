// Run from the repository root: node _scripts/refresh-laboratories.mjs
// Saves a copy of the public HineKōrako laboratory register (no sign-in) to laboratories.json for the static site.
import {writeFile,rename} from 'node:fs/promises';
import {readOfficialLaboratories} from './laboratory-register-service.mjs';
const SOURCE='https://hinekorako.taumataarowai.govt.nz/publicregister/laboratories/';
const records=await readOfficialLaboratories();
if(records.length<5)throw Error('Too few laboratory records returned; keeping the previous copy.');
const checkedAt=new Date().toISOString();
const body={status:'available',source:SOURCE,checkedAt,records:records.map(r=>({...r,checkedAt})),
 message:`${records.length} laboratory records copied from the HineKōrako public register on ${checkedAt.slice(0,10)}. Select the exact laboratory and city; test-specific scope requires separate evidence.`};
const file=new URL('../laboratories.json',import.meta.url),tmp=new URL('../laboratories.pending.json',import.meta.url);
await writeFile(tmp,JSON.stringify(body,null,1)+'\n');await rename(tmp,file);
console.log(JSON.stringify({records:records.length,checkedAt}));
