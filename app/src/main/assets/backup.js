// Only the final pointer switch publishes a restore. Failed staging leaves the old generation readable.
const backupNames={words:'Vocabulário e listas',phrases:'Frases do widget',progress:'Estatísticas de aprendizagem',awards:'Conquistas, pontos e Meu espaço'};
const storageSlots=()=>JSON.parse(localStorage.getItem('restore.slots')||'{}');
function studyKey(key){return (storageSlots()[key]||'')+key;}
function publishRestore(values){
    const slots=storageSlots(),next={...slots},written=[];
    try{
        for(const [key,value] of Object.entries(values)){
            next[key]=slots[key]==='backup.a.'?'backup.b.':'backup.a.';
            const target=next[key]+key;
            written.push(target);localStorage.setItem(target,JSON.stringify(value));
        }
        localStorage.setItem('restore.slots',JSON.stringify(next));
    }catch(e){for(const key of written)localStorage.removeItem(key);throw e;}
    for(const key of Object.keys(values))localStorage.removeItem((slots[key]||'')+key);
    if(values.rewards)syncPetWidget(values.rewards);
}
function createStudyCopy(groups){
    const data={};
    if(groups.includes('words'))data.words={lists:readPlan().lists,terms:readFocus().terms,active:encounters(),learned:archive(),contextHistory:encounterPractice().history};
    if(groups.includes('phrases'))data.phrases=savedWidgetPhrases();
    if(groups.includes('progress'))data.progress={stats:stat(),totals:totals()};
    if(groups.includes('awards'))data.awards=rewardState();
    return {format:'EntreTelas.study',version:1,date:new Date().toISOString(),data};
}
function checkCopy(ok){if(!ok)throw Error('Arquivo inválido ou incompatível com esta versão.');}
const plain=v=>v!==null && typeof v==='object' && !Array.isArray(v);
const string=(v,max)=>typeof v==='string' && v.length<=max;
const amount=v=>Number.isSafeInteger(v)&&v>=0;
const validDate=v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
function validateStudyCopy(c){
    checkCopy(plain(c)&&c.format==='EntreTelas.study'&&c.version===1&&typeof c.date==='string'&&Number.isFinite(Date.parse(c.date))&&plain(c.data));
    const keys=Object.keys(c.data);
    checkCopy(keys.length && keys.every(k=>Object.hasOwn(backupNames,k)));
    if(keys.includes('words')){
        const w=c.data.words;
        checkCopy(plain(w)&&[w.lists,w.terms,w.active,w.learned].every(Array.isArray));
        if(w.contextHistory!==undefined)checkCopy(plain(w.contextHistory)&&Object.entries(w.contextHistory).every(([key,v])=>practiceSenses.has(key)&&plain(v)&&amount(v.at)&&amount(v.streak)&&validDate(v.due)&&[0,1].includes(v.example)));
        checkCopy(w.terms.every(t=>string(t,1000)) && w.lists.every(l=>plain(l)&&string(l.id,100)&&string(l.name,100)&&Array.isArray(l.words)&&l.words.length<=200&&l.words.every(p=>plain(p)&&string(p.en,100)&&p.en.trim()&&string(p.pt,100)&&p.pt.trim()&&(!p.example||string(p.example,220)))));
        checkCopy([...w.active,...w.learned].every(r=>plain(r)&&string(r.term,1000)&&r.term.trim()&&string(r.pt,2000)&&string(r.context,20000)&&amount(r.date)&&amount(r.start)&&amount(r.end)&&Number.isInteger(r.unit)&&r.unit>=0&&r.unit<=12));
    }
    if(keys.includes('phrases'))checkCopy(Array.isArray(c.data.phrases)&&c.data.phrases.every(r=>plain(r)&&string(r.en,4000)&&r.en.trim()&&string(r.pt,4000)&&Number.isInteger(r.unit)&&r.unit>=0&&r.unit<=12));
    if(keys.includes('progress')){
        const p=c.data.progress;
        checkCopy(plain(p)&&plain(p.totals)&&plain(p.stats));
        const t=p.totals;checkCopy([t.count,t.today,t.help].every(amount)&&t.today<=t.count&&t.help<=t.count&&(validDate(t.date)||t.date===''));
        for(const [k,v] of Object.entries(p.stats)){
            checkCopy(!['__proto__','constructor','prototype'].includes(k)&&plain(v)&&[v.first,v.due,v.dir,v.box].every(amount)&&v.box<=4&&v.dir<=7&&typeof v.retained==='boolean'&&typeof v.independent==='boolean'&&(!v.soloDays||Array.isArray(v.soloDays)&&v.soloDays.every(validDate))&&(!v.level||string(v.level,100))&&(!v.topic||string(v.topic,100)));
        }
    }
    if(keys.includes('awards')){
        const a=c.data.awards,stamp=k=>typeof k==='string'&&/^(trip|music|nature)\.[0-2]$/.test(k);
        const dictionary=(v,valid)=>plain(v)&&Object.entries(v).every(([key,item])=>!['__proto__','constructor','prototype'].includes(key)&&valid(key,item));
        const pair=r=>plain(r)&&string(r.en,4000)&&string(r.pt,4000);
        checkCopy(plain(a)&&Object.hasOwn(collections,a.collection)&&[a.featured,a.active].every(k=>k===null||stamp(k)));
        checkCopy(a.wallet===undefined || validWallet(a.wallet));
        checkCopy(dictionary(a.progress,(k,v)=>stamp(k)&&Array.isArray(v)&&v.every(s=>string(s,1000)))&&dictionary(a.earned,(k,v)=>stamp(k)&&validDate(v)));
        checkCopy(dictionary(a.missed,(k,v)=>pair(v)&&validDate(v.date)&&amount(v.count))&&dictionary(a.weeks,(k,v)=>validDate(k)&&dictionary(v,(id,r)=>pair(r)&&validDate(r.missed)&&validDate(r.learned))));
    }
    return c;
}
function mergeNew(target,items,key){
    const seen=new Set(target.map(key)),result=target.slice();
    for(const item of items){const id=key(item);if(!seen.has(id)){seen.add(id);result.push(item);}}
    return result;
}
const folded=s=>s.trim().toLowerCase();
function restorePlan(c,groups){
    const values={},notes={};
    if(groups.includes('words')){
        const w=c.data.words,p=readPlan(),lists=p.lists.map(l=>({...l,words:l.words.slice()}));
        const terms=mergeNew(readFocus().terms,w.terms,folded);
        let added=terms.length-readFocus().terms.length,total=w.terms.length;
        for(const l of w.lists){
            let dest=lists.find(d=>folded(d.name)===folded(l.name));
            if(!dest){let n=lists.length+1;while(lists.some(d=>d.id==='restored-'+n))n++;dest={id:'restored-'+n,name:l.name,words:[]};lists.push(dest);}
            const merged=mergeNew(dest.words,l.words.map(({en,pt,example})=>({en,pt,topic:'personal',level:'personal',...(example?{example}:{})})),v=>folded(v.en));
            if(merged.length>200)throw Error('A lista '+dest.name+' ultrapassaria 200 palavras.');
            added+=merged.length-dest.words.length;total+=l.words.length;dest.words=merged;
        }
        values.studyPlan={...p,lists,words:lists.find(l=>l.id===p.listId).words};
        values.studyFocus={...readFocus(),terms};
        if(w.contextHistory){
            const practice=encounterPractice();
            for(const [key,h] of Object.entries(w.contextHistory)){
                if(!practice.history[key]||h.at>practice.history[key].at)practice.history[key]=h;
            }
            values.encounterPractice=practice;
        }
        const seen=new Set([...encounters(),...archive()].map(r=>folded(r.term)));
        for(const [key,local,incoming] of [['encounters',encounters(),w.active],['learnedEncounters',archive(),w.learned]]){
            values[key]=local.slice();total+=incoming.length;
            for(const r of incoming)if(!seen.has(folded(r.term))){seen.add(folded(r.term));values[key].push(r);added++;}
        }
        notes.words=added+' itens novos · '+(total-added)+' já presentes. As palavras locais têm preferência.';
    }
    if(groups.includes('phrases')){
        const local=savedWidgetPhrases(),incoming=c.data.phrases;
        values.savedWidgetPhrases=mergeNew(local,incoming,r=>JSON.stringify([r.en,r.pt]));
        const added=values.savedWidgetPhrases.length-local.length;
        notes.phrases=added+' novas · '+(incoming.length-added)+' já guardadas.';
    }
    if(groups.includes('progress')){
        values.stats=c.data.progress.stats;values.totals=c.data.progress.totals;
        notes.progress='No aparelho: '+totals().count+' respostas. Na cópia: '+values.totals.count+' respostas e '+Object.keys(values.stats).length+' conceitos. Confirmar substitui as estatísticas locais.';
    }
    if(groups.includes('awards')){
        values.rewards={...c.data.awards};
        if(!values.rewards.wallet && rewardState().wallet)values.rewards.wallet=rewardState().wallet;
        notes.awards='Selos no aparelho: '+Object.keys(rewardState().earned).length+'. Na cópia: '+Object.keys(values.rewards.earned).length+'. Confirmar substitui missões, selos e cartões.'+(c.data.awards.wallet?' Saldo local: '+walletOf(rewardState()).balance+' pontos. A cópia restaura '+values.rewards.wallet.balance+' pontos, compras e cenários.':' Cópia anterior à loja. O saldo e o espaço atuais serão mantidos.');
    }
    return {values,notes};
}
let copyPreview=null,copyMessage='',copyGroups=new Set(Object.keys(backupNames));
function receiveStudyFile(raw){
    copyPreview=null;
    try{copyPreview=validateStudyCopy(JSON.parse(raw));copyGroups=new Set(Object.keys(copyPreview.data));copyMessage='';}
    catch{copyMessage='Arquivo inválido ou versão incompatível.';}
    page='studyData';render();
}
function studyDataPage(){
    const groups=copyPreview?Object.keys(copyPreview.data):Object.keys(backupNames);
    let notes={};let error='';
    if(copyPreview)try{notes=restorePlan(copyPreview,[...copyGroups]).notes;}catch(e){error=e.message;}
    return btn('← Ajustes','settings','link')+'<h1>Dados do estudo</h1><section class="card"><h2>'+(copyPreview?'Conferir restauração':'Cópia local')+'</h2><p>'+(copyPreview?'Cópia de '+new Date(copyPreview.date).toLocaleString('pt-BR'):'Escolha o que incluir. O histórico de desafios, as sessões e os ajustes do celular ficam neste aparelho.')+'</p>'+
        groups.map(k=>'<label class="item"><input type="checkbox" data-copy-group="'+k+'" '+(copyGroups.has(k)?'checked':'')+'> '+backupNames[k]+(notes[k]?'<small>'+escapeText(notes[k])+'</small>':'')+'</label>').join('')+
        (copyPreview?(copyGroups.size&&!error?btn('Confirmar restauração','copyConfirm'):'')+btn('Cancelar','copyCancel','secondary'):(copyGroups.size?btn('Exportar seleção','copyExport'):'')+btn('Abrir cópia para restaurar','copyOpen','secondary'))+
        '<p role="status">'+escapeText(error||copyMessage)+'</p></section>'+
        (copyPreview?'':'<section class="card"><h2>Gravações de fala</h2><p>Áudios e textos em um arquivo separado.</p>'+btn('Exportar gravações','audioExport','secondary')+btn('Restaurar gravações','audioOpen','secondary')+'</section>');
}
function handleCopy(action){
    try{
        if(action==='copyConfirm'&&copyPreview&&copyGroups.size){
            publishRestore(restorePlan(copyPreview,[...copyGroups]).values);
            copyPreview=null;copyGroups=new Set(Object.keys(backupNames));copyMessage='Restauração concluída.';
            syncWordReminder();syncReminderState();updateStudyWidget();
        }else if(action==='copyCancel'){copyPreview=null;copyMessage='';copyGroups=new Set(Object.keys(backupNames));}
        else if(action==='copyExport'&&copyGroups.size)phone?.studyFile?.('export',JSON.stringify(createStudyCopy([...copyGroups])));
        else if(action==='copyOpen')phone?.studyFile?.('import','');
        else if(action==='audioExport'||action==='audioOpen')phone?.studyFile?.(action,'');
    }catch(e){copyMessage=e.name==='QuotaExceededError'?'Espaço insuficiente para restaurar a seleção.':e.message;}
    render();
}
