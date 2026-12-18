const collections={
    trip:{name:'Viagem',stamps:[['🧭','Bússola'],['🎫','Bilhete'],['🗺️','Mapa']]},
    music:{name:'Música',stamps:[['🎧','Fone'],['🎸','Guitarra'],['🎹','Teclado']]},
    nature:{name:'Natureza',stamps:[['🌿','Samambaia'],['🦋','Borboleta'],['🌻','Girassol']]}
};
const missions=[
    {goal:3,label:'Recupere 3 itens diferentes que você errou em dias anteriores.'},
    {goal:5,label:'Acerte 5 itens diferentes sem dica.'},
    {goal:3,label:'Acerte sem ajuda em 3 dias diferentes.'}
];
function rewardState(){
    return get('rewards',{collection:'trip',active:null,progress:{},earned:{},featured:null,missed:{},weeks:{}});
}
function weekOf(date){
    const d=new Date(date+'T12:00:00');
    d.setDate(d.getDate()-(d.getDay()+6)%7);
    return d.toLocaleDateString('sv-SE');
}
function shortDate(date){return date.slice(8,10)+'/'+date.slice(5,7);}
function stampInfo(id){
    const [collection,i]=id.split('.');
    return {art:collections[collection].stamps[i][0],name:collections[collection].stamps[i][1],mission:missions[i],index:Number(i)};
}
function recordMiss(q,date=day()){
    const state=rewardState(),old=state.missed[q.concept];
    state.missed[q.concept]={en:q.en,pt:q.pt,date,count:(old?old.count:0)+1};
    put('rewards',state);
    if(widgetSettings().mode==='difficult')updateStudyWidget();
}
function creditLearning(q,independent,date=day(),score=false){
    const state=rewardState(),miss=state.missed[q.concept];
    if(score&&state.wallet?.items.includes('dog')){
        earnPortion(state.wallet,date);
        put('rewards',state);
    }
    if(!independent)return '';
    if(score && state.wallet?.receipts[slot]?.id===active.historyId && active.historyId){
        active.points=state.wallet.receipts[slot].gain;return '';
    }
    const recovered=!!miss && miss.date<date;
    if(score)creditPoints(state,recovered);
    if(recovered){
        const week=weekOf(date),card=state.weeks[week]||(state.weeks[week]={});
        if(!card[q.concept])card[q.concept]={en:q.en,pt:q.pt,missed:miss.date,learned:date};
        delete state.missed[q.concept];
    }
    let award='';
    if(state.active){
        const id=state.active,stamp=stampInfo(id),marks=state.progress[id]||(state.progress[id]=[]);
        const token=stamp.index===2?date:q.concept;
        if((stamp.index!==0 || recovered) && !marks.includes(token))marks.push(token);
        if(marks.length>=stamp.mission.goal){
            state.earned[id]=date;state.active=null;
            if(!state.featured)state.featured=id;
            award=stamp.art+' '+stamp.name;
        }
    }
    put('rewards',state);
    if(recovered && ['difficult','week'].includes(widgetSettings().mode))updateStudyWidget();
    return award;
}
function rewardSummary(){
    const s=rewardState(),id=s.active,featured=s.featured && stampInfo(s.featured);
    let detail='Escolher uma missão';
    if(id){const item=stampInfo(id);detail=item.name+' · '+(s.progress[id]||[]).length+' de '+item.mission.goal;}
    else if(Object.keys(s.weeks).length)detail='Ver cartões e coleção';
    return '<button class="word-launch" data-act="rewards"><span><small>'+detail+'</small><strong>Minhas conquistas</strong></span><b>'+(featured?featured.art:'✧')+'</b></button>';
}
function rewardPage(){
    const s=rewardState(),c=collections[s.collection],weeks=Object.keys(s.weeks).sort().reverse();
    const tabs=Object.entries(collections).map(([id,item])=>btn(item.name,'collection:'+id,id===s.collection?'':'secondary')).join(' ');
    const stamps=c.stamps.map(([art,name],i)=>{
        const id=s.collection+'.'+i,won=s.earned[id],picked=s.active===id;
        const label=won?(s.featured===id?'No painel inicial':'Exibir no início'):picked?'Pausar missão':'Escolher missão';
        return '<section class="item seal"><div class="seal-art">'+art+'</div><div><h3>'+name+'</h3><p>'+missions[i].label+'</p><small>'+(won?'Conquistado em '+shortDate(won):(s.progress[id]||[]).length+' de '+missions[i].goal)+'</small><br>'+btn(label,'stamp:'+id,'link')+'</div></section>';
    }).join('');
    const cards=weeks.map((w,i)=>{
        const entries=Object.values(s.weeks[w]);
        return '<details class="item" '+(i===0?'open':'')+'><summary>Semana de '+shortDate(w)+'/'+w.slice(0,4)+' · '+entries.length+' lembrado(s)</summary>'+entries.map(row=>'<p><strong>'+escapeText(row.en)+'</strong> · '+escapeText(row.pt)+'<br><small>Erro em '+shortDate(row.missed)+' · Acerto sem ajuda em '+shortDate(row.learned)+'</small></p>').join('')+btn('Fixar semana no widget','week:'+w,'secondary')+'</details>';
    }).join('');
    return '<p class="sub">Escolha um selo e cumpra a missão no seu ritmo. Trocar ou pausar preserva seu progresso.</p><div class="collection-tabs">'+tabs+'</div>'+stamps+'<h2>Agora eu lembro</h2>'+(cards||'<p class="sub">Seu cartão semanal aparece quando você acerta sem ajuda, em outro dia, algo que tinha errado. Os cartões ficam guardados aqui.</p>');
}
function changeStamp(id){
    const s=rewardState();
    if(s.earned[id])s.featured=id;
    else s.active=s.active===id?null:id;
    put('rewards',s);
}
function widgetSettings(){return get('studyWidget',{mode:'note',note:'',fixed:null,week:null});}
function widgetSnapshot(w=widgetSettings()){
    if(w.mode==='cards'){
        const plan=readPlan(),book=workbookSettings();
        let words;
        if(book.enabled){
            const groups=book.units.map(id=>unitDeck(id).filter(q=>q.word && basicEligible(q)));
            words=[];
            for(let i=0;i<Math.max(...groups.map(g=>g.length));i++)
                for(const group of groups)if(group[i])words.push(group[i]);
        }else words=availableWords(plan);
        return {label:'Cartões do meu estudo',lines:[],cards:words.map(q=>[q.id,q.en,q.pt,q.theme])};
    }
    if(w.mode==='note')return {label:'Minha nota',lines:[w.note||'Toque para escrever uma nota.']};
    if(w.mode==='fixed')return {label:'Palavra fixada',lines:[w.fixed?w.fixed.en+' · '+w.fixed.pt:'Fixe um item depois de responder.']};
    const s=rewardState();
    if(w.mode==='week'){
        const rows=Object.values(s.weeks[w.week]||{});
        return {label:'Agora eu lembro'+(w.week?' · '+shortDate(w.week):''),lines:rows.slice(0,5).map(r=>r.en+' · '+r.pt)};
    }
    const book=workbookSettings();
    const scoped=Object.entries(s.missed).filter(([id])=>book.enabled?id.startsWith("fc1:") && book.units.includes(Number(id.split(":")[1])):!id.startsWith("fc1:"));
    const top=scoped.map(([,entry])=>entry).sort((a,b)=>b.count-a.count || b.date.localeCompare(a.date)).slice(0,5);
    return {label:'Para lembrar',lines:top.length?top.map(r=>r.en+' · '+r.pt):['As dificuldades aparecem aqui depois de uma tentativa incorreta.']};
}
function updateStudyWidget(){
    syncPhraseWidget();
    if(!phone || !phone.updateWidget)return;
    const w=widgetSettings(),snap=widgetSnapshot(w);
    phone.updateWidget(JSON.stringify({mode:w.mode,label:snap.label,lines:snap.lines,cards:snap.cards,displayMode:preference('theme'),palette:preference('palette'),house:preference("season")==="hogwarts"?preference("house"):"",winter:preference("print")==="winter"}));
}
const widgetModes={cards:'Cartões do meu estudo',note:'Minha nota',difficult:'Palavras difíceis',fixed:'Palavra fixada',week:'Cartão semanal'};
let previewOffset=0,previewBack=false;
function previewWidgetContent(w){
    const snap=widgetSnapshot(w),now=new Date();
    const dayIndex=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/DAY);
    if(snap.cards && snap.cards.length){
        const c=snap.cards[(dayIndex+previewOffset)%snap.cards.length];
        return '<small>'+escapeText(c[3])+'</small><h2>'+escapeText(c[previewBack?2:1])+'</h2><div class="preview-actions">'+btn(previewBack?'Ver inglês':'Traduzir','previewFlip','quiet')+btn('Próxima →','previewNext','quiet')+'</div>';
    }
    return '<small>'+escapeText(snap.label)+'</small><h2>'+escapeText(snap.lines[dayIndex%snap.lines.length]||'Escolha um item para o widget.')+'</h2>';
}
function refreshWidgetPreview(){
    const mode=document.querySelector('#widgetMode').value;
    document.querySelector('#widgetNoteFields').hidden=mode!=='note';
    document.querySelector('#widgetPreview').innerHTML=previewWidgetContent({...widgetSettings(),mode,note:document.querySelector('#widgetNote').value});
    document.querySelector('#widgetHelp').textContent=widgetHelp[mode];
}
const widgetHelp={cards:'Toque na palavra para ver a tradução. Use Próxima para trocar ou Praticar para responder no app.',note:'Escreva o lembrete que você quer ver na tela inicial.',difficult:'Alterna diariamente entre até cinco itens que você mais errou.',fixed:'Escolha Fixar no widget depois de responder uma atividade.',week:'Escolha um cartão semanal em Conquistas.'};
function widgetPage(){
    const w=widgetSettings();
    return '<h1>Widget de estudo</h1><label for="widgetMode">Na tela inicial do celular</label><select id="widgetMode">'+selectOptions(widgetModes,w.mode)+'</select><p class="sub" id="widgetHelp">'+widgetHelp[w.mode]+'</p><section id="widgetPreview" class="sample widget-preview" aria-label="Prévia do widget">'+previewWidgetContent(w)+'</section><div class="card" id="widgetNoteFields" '+(w.mode==='note'?'':'hidden')+'><label for="widgetNote">Minha nota</label><textarea rows="3" maxlength="320" id="widgetNote" placeholder="borrow = pegar emprestado">'+escapeText(w.note)+'</textarea></div><p id="widgetMessage" role="status"></p><div class="widget-buttons">'+btn('Salvar widget','widgetSave')+btn('Adicionar à tela inicial','widgetPin','secondary')+'</div>';
}
function saveWidgetInput(){
    const w=widgetSettings(),mode=document.querySelector('#widgetMode').value;
    const message=document.querySelector('#widgetMessage');
    if(mode==='fixed' && !w.fixed){message.textContent='Responda a uma pergunta e toque em Fixar no widget.';return false;}
    if(mode==='week' && !w.week){
        w.week=Object.keys(rewardState().weeks).sort().pop();
        if(!w.week){message.textContent='Seu primeiro cartão aparece após uma recuperação em outro dia.';return false;}
    }
    w.note=document.querySelector('#widgetNote').value.trim().slice(0,320);
    w.mode=mode;put('studyWidget',w);updateStudyWidget();render();
    document.querySelector('#widgetMessage').textContent='Widget salvo.';return true;
}
const phraseSources={auto:'Frases para iniciantes',sample:'Frases de teste',units:'Unidades ativas do livro',consults:'Palavras que consultei',personal:'Minha lista pessoal'};
const phraseLooks={lightText:'Transparente · texto claro',darkText:'Transparente · texto escuro',greenCard:'Cartão verde'};
const phraseSettings=()=>({mode:'phrases',text:'',appearance:'lightText',source:'auto',hours:1,bilingual:true,...get('phraseWidget',{})});
let phrasePreviewIndex=0;
function phraseRows(source){
    if(source==='sample')return JSON.parse(phone?.phraseSamples?.()||'[]');
    if(source==='consults')return encounters().filter(r=>r.pt).map(r=>[r.term,r.pt,r.unit||0]);
    if(source==='personal')return readPlan().words.map(w=>[w.en,w.pt]);
    const book=workbookSettings();
    if(!book.enabled)return source==='auto'?deck.filter(q=>q.dir===0 && q.level==='basic').map(q=>[q.en,q.pt]):[];
    const groups=book.units.map(id=>unitDeck(id).filter(q=>q.dir===0 && q.id.includes(':phrase:') && (source==='auto'?Number(q.id.split(':')[3])<4:basicEligible(q))));
    const rows=[];
    for(let i=0;groups.some(group=>group[i]);i++)
        for(const group of groups)if(group[i])rows.push([group[i].en,group[i].pt,group[i].unit]);
    return rows;
}
function syncPhraseWidget(){
    if(!phone?.updatePhraseWidget)return;
    const settings=phraseSettings();
    const rows=settings.mode==='custom'?[[settings.text,'']]:settings.source==='sample'?[]:phraseRows(settings.source);
    phone.updatePhraseWidget(JSON.stringify({...settings,rows}));
}
const savedWidgetPhrases=()=>get('savedWidgetPhrases',[]);
let tappedPhrase=null,widgetNotice='',phraseReview=[],reviewPosition=0,translationVisible=false;
function openWidgetSelection(raw){
    let selection;
    try{selection=JSON.parse(raw);}catch{return;}
    if(!Array.isArray(selection))return;
    const [action,en,pt,unit]=selection;
    if(action==='editor'){openPhraseEditor();page='phraseWidget';return;}
    if(action!=='save'||typeof en!=='string'||!en.trim()||typeof pt!=='string')return;
    tappedPhrase={en,pt,unit:workbookUnits.some(u=>u.id===unit)?unit:0};
    page='widgetPhrase';
}
function tappedPhrasePage(){
    const {en,pt,unit}=tappedPhrase;
    const saved=savedWidgetPhrases().some(row=>row.en===en && row.pt===pt);
    return '<h1>Frase do widget</h1><section class="journey-card widget-arrival"><small>Widget de frases'+(unit?' · Unidade '+unit:'')+'</small><h2 lang="en">'+escapeText(en)+'</h2><p>'+escapeText(pt)+'</p>'+
        (saved?'<p role="status">✓ Guardada em Biblioteca › Frases do widget</p>'+btn('Voltar à tela inicial do celular','leaveWidget')+btn('Ver frases guardadas','savedPhrases','secondary'):
        btn('Guardar na Biblioteca','saveTappedPhrase')+btn('Voltar à tela inicial do celular','leaveWidget','secondary'))+'</section>';
}
function saveTappedPhrase(){
    if(!tappedPhrase)return;
    const {en,pt,unit}=tappedPhrase;
    const rows=savedWidgetPhrases();
    const index=rows.findIndex(r=>r.en===en && r.pt===pt);
    const prior=index>=0?rows.splice(index,1)[0]:null;
    rows.unshift({en,pt,unit:unit||prior?.unit||0});
    put('savedWidgetPhrases',rows);
    widgetNotice=prior?'Esta frase já estava na sua Biblioteca.':'Frase guardada na Biblioteca.';
    page='widgetPhrase';
}
function savedPhrasesPage(){
    const rows=savedWidgetPhrases();
    return btn('← Biblioteca','library','link')+'<h1>Frases do widget</h1>'+
        (widgetNotice?'<p role="status">'+escapeText(widgetNotice)+'</p>':'')+
        (rows.length?rows.map(r=>'<details class="item"><summary>'+escapeText(r.en)+'</summary><p>'+escapeText(r.pt)+'</p>'+(r.unit?'<small>Unidade '+r.unit+'</small>':'')+'</details>').join(''):
        '<p>Toque em uma frase automática no widget Frase da vez e escolha Guardar para revisar.</p>');
}
function startPhraseReview(){
    phraseReview=savedWidgetPhrases();
    reviewPosition=0;
    translationVisible=false;
    page='phraseReview';
}
function phraseReviewPage(){
    const row=phraseReview[reviewPosition];
    return btn('← Atividades','activities','link')+'<h1>Revisão de frases</h1>'+
        (row?'<section class="card"><small>Frase '+(reviewPosition+1)+' de '+phraseReview.length+(row.unit?' · Unidade '+row.unit:'')+'</small><h2>'+escapeText(row.en)+'</h2>'+
            (translationVisible?'<p>'+escapeText(row.pt)+'</p>'+btn(reviewPosition+1===phraseReview.length?'Concluir revisão':'Próxima frase','advancePhrase'):
            btn('Ver tradução','revealPhrase','secondary'))+'</section>':
            '<p>As frases que você guardar pelo widget estarão disponíveis aqui.</p>');
}
let phraseDraft=null,phraseFeedback='';
function openPhraseEditor(){
    phraseDraft=phraseSettings();
    phrasePreviewIndex=0;
    phraseFeedback='';
}
function applyPhraseChanges(){
    const custom=phraseDraft.mode==='custom';
    if(custom && !phraseDraft.text.trim())phraseFeedback='Escreva algo antes de aplicar.';
    else if(!custom && !phraseRows(phraseDraft.source).length)phraseFeedback='Escolha uma fonte que tenha frases.';
    else{
        put('phraseWidget',{...phraseDraft});
        syncPhraseWidget();
        phraseFeedback='Alterações aplicadas.';
    }
    render();
}
function phrasePage(){
    if(!phraseDraft)openPhraseEditor();
    const settings=phraseDraft,custom=settings.mode==='custom',saved=phraseSettings();
    const rows=custom?[]:phraseRows(settings.source);
    const pair=custom?[settings.text,'']:rows[phrasePreviewIndex%rows.length];

    const modeName=mode=>mode==='custom'?'Personalizado':'Frases';
    const tabs=['phrases','custom'].map(mode=>'<button aria-pressed="'+(settings.mode===mode)+'" data-act="phraseTab:'+mode+'">'+modeName(mode)+'</button>').join('');
    return btn('← Widgets','widgets','link')+'<h1>Frase da vez</h1>'+
        '<div class="phrase-toolbar">'+btn('Aplicar alterações','phraseApply')+'<small>Em uso: '+modeName(saved.mode)+'</small></div>'+
        '<div class="phrase-tabs" role="group" aria-label="Modo do widget">'+tabs+'</div>'+
        '<div id="phraseStatus" role="status">'+escapeText(phraseFeedback)+'</div>'+
        (custom?'<label for="phraseText">O que você quer ver na tela bloqueada?</label><textarea id="phraseText" rows="3" maxlength="400" placeholder="Escreva sua frase ou lembrete">'+escapeText(settings.text)+'</textarea><small>Texto fixo · visível para quem olhar a tela.</small>':
        '<label for="phraseSource">Conteúdo</label><select id="phraseSource">'+selectOptions(phraseSources,settings.source)+'</select>'+
        (settings.source==='auto'?'<small>'+escapeText(workbookSettings().enabled?'Das unidades '+workbookSettings().units.join(', '):'Frases do dia a dia')+'</small>':'')+
        '<label for="phraseHours">Trocar aproximadamente a cada</label><select id="phraseHours">'+selectOptions({1:'1 hora',3:'3 horas',6:'6 horas',24:'24 horas'},String(settings.hours))+'</select>'+
        '<label class="item"><input id="phraseBilingual" type="checkbox" '+(settings.bilingual?'checked':'')+'> Mostrar tradução</label>')+
        '<p class="sub">Prévia</p><div class="phrase-wall"><div class="phrase-look '+(Object.hasOwn(phraseLooks,settings.appearance)?settings.appearance:'lightText')+'"><strong id="phrasePreviewText">'+escapeText(pair?.[0]||(custom?'Seu texto aparece aqui.':'Sem itens nesta fonte.'))+'</strong>'+
        (!custom && settings.bilingual && pair?'<div>'+escapeText(pair[1])+'</div>':'')+'</div></div>'+
        (rows.length>1?btn('Ver outra na prévia','phraseNext','link'):'')+
        '<label for="phraseAppearance">Aparência</label><select id="phraseAppearance">'+selectOptions(phraseLooks,settings.appearance)+'</select>'+
        (!custom?btn('Testar uma troca em 10 segundos','phraseTest','secondary'):'')+
        '<details><summary>Como adicionar o widget</summary><p>No Galaxy, use Good Lock → LockStar para posicionar o widget na tela bloqueada. Na tela inicial, use o seletor de widgets.</p>'+btn('Adicionar à tela inicial','pinPhrase','secondary')+'</details>';
}
