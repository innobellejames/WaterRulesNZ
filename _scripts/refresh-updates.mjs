// Run from the repository root: node _scripts/refresh-updates.mjs
// Reads official sources only and writes updates.json. If sources cannot be read, the previous snapshot is kept.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {refreshUpdates} from './updates-service.mjs';
const file=new URL('../updates.json',import.meta.url), tmp=new URL('../updates.pending.json',import.meta.url);
let previous;try{previous=JSON.parse(await readFile(file,'utf8'));}catch{}
const result=await refreshUpdates(previous);
if(!result.news.length||!result.projects.length)throw Error('Incomplete source retrieval; retain the prior snapshot.');
const failed=result.warnings.filter(w=>/could not be refreshed/.test(w)).length;
if(failed>=1+result.projects.length){console.log('No official source could be reached; keeping the previous snapshot.');process.exit(0);}
const same=previous&&JSON.stringify({...previous,checkedAt:0})===JSON.stringify({...result,checkedAt:0});
if(same&&previous.warnings?.length===result.warnings.length){console.log('No changes in official sources.');process.exit(0);}
await writeFile(tmp,JSON.stringify(result,null,2)+'\n');
await rename(tmp,file);
console.log(JSON.stringify({checkedAt:result.checkedAt,news:result.news.length,projects:result.projects.length,warnings:result.warnings}));
