const fs=require('fs'),vm=require('vm'),path=require('path');
const env=vm.createContext({});
for(const name of ['deck','engine','workbook','study','rewards','learning'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets',name+'.js'),'utf8'),env);
const missing=vm.runInContext(`(()=>{
 const texts=simpleScenes.flat().concat(Object.values(situations),Object.values(examples).map(x=>x.en||''),['How do you say this in English?','What does this sentence mean in Portuguese?','Which word completes the sentence?','What would you say?','How would you reply?','Put the words in the correct order.']);
 for(const q of [...deck,...scenarios,...workbookItems(workbookUnits.map(u=>u.id))]){
 texts.push(q.en,q.ask,q.dir===1||q.dir===6?'':q.prompt,...(q.dir===0||q.dir===4?[]:q.options));
 }
 const tokens=new Set(texts.filter(Boolean).flatMap(t=>(t.toLowerCase().replace(/’/g,"'").match(/[a-zà-ÿ]+(?:['-][a-zà-ÿ]+)*/g)||[])));
 return [...tokens].filter(k=>!lookupDictionary().has(k)).sort();
})()`,env);if(missing.length)throw Error('Faltam traduções: '+missing.join(', '));
console.log('Cobertura lexical do catálogo verificada.');
