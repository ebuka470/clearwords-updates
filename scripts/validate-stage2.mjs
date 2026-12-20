import fs from 'node:fs/promises';
import path from 'node:path';
const languages=['yoruba','igbo','hausa','pidgin'];
let failures=0;
for(const language of languages){
  const file=path.resolve('data/v2/'+language+'.json');
  const data=JSON.parse(await fs.readFile(file,'utf8'));
  if(data.schemaVersion!==2) { console.error(language+': missing schemaVersion 2'); failures++; }
  if(!Array.isArray(data.levels)||data.levels.length!==50) { console.error(language+': expected 50 levels'); failures++; }
  const ids=new Set();
  for(const level of data.levels||[]){
    if(!level.levelId||!Number.isInteger(level.difficulty)||level.difficulty<1||level.difficulty>5){console.error(language+': invalid level metadata '+level.level);failures++;}
    for(const key of ['vocabulary','dialogue','grammarPoints','practiceExercises']){
      for(const item of level[key]||[]){
        if(!item.id||ids.has(item.id)){console.error(language+': missing or duplicate content id '+item.id);failures++;} else ids.add(item.id);
        if(!Array.isArray(item.skillTags)||!Array.isArray(item.acceptedResponses)){console.error(language+': incomplete metadata '+item.id);failures++;}
        if(!['verified','needs_review'].includes(item.reviewStatus)){console.error(language+': invalid review status '+item.id);failures++;}
      }
    }
  }
  console.log(language+': '+data.levels.length+' levels, '+ids.size+' content IDs');
}
for(const language of ['yoruba','igbo','hausa','pidgin','urhobo','itsekiri']){
  const bank=JSON.parse(await fs.readFile(path.resolve('data/assessment/'+language+'.json'),'utf8'));
  if(bank.language!==language||!Array.isArray(bank.items)){console.error(language+': invalid assessment bank');failures++;}
  for(const item of bank.items){
    if(item.reviewStatus==='verified'&&(!item.id||!item.correctAnswerId||!item.options?.length)){console.error(language+': invalid verified assessment item '+item.id);failures++;}
  }
}
if(failures) process.exit(1);
console.log('Stage 2 data validation passed.');
