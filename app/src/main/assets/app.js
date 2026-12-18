const phone=window.Phone, locked=!!(phone && phone.isChallenge()), app=document.querySelector('#app');
const get=(key,def)=>{try{return JSON.parse(localStorage.getItem(studyKey(key)) || JSON.stringify(def))}catch{return def}};
const put=(key,v)=>{
    localStorage.setItem(studyKey(key),JSON.stringify(v));
    if(key==='rewards')syncPetWidget(v);
    if(['rewards','totals','workbook','basicVocabulary','mistakes'].includes(key))syncReminderState();
};
function syncReminderState(){
    if(!phone?.reminderSnapshot)return;
    const w=get('rewards',{}).wallet,book=workbookSettings();
    let due=0;
    for(const entry of Object.values(get('mistakes',{}))){
        if(basicEligible(entry.q)&&inWorkbookScope(entry.q,book)&&(!due||entry.due<due))due=entry.due;
    }
    const fed=w?.items.includes('dog')?(w.care?.fed||'pending'):'';
    phone.reminderSnapshot(due,fed,totals().date,w?.until||0,w?.expiry?.garden||0,w?.expiry?.cabin||0);
}
const reminderDays=['segunda','terça','quarta','quinta','sexta','sábado','domingo'];
function reminderPage(){
    const settings=JSON.parse(phone.reminderOptions());
    const entries=[
        ['words','Palavras consultadas','Quando houver palavras novas na semana.','Dia da semana',[1,2,3,4,5,6,7]],
        ['reading','Leitura em voz alta','Compare uma nova leitura com a última gravação.','Após gravar',[7,14,21,30]],
        ['review','Revisões pendentes','Quando houver erros para revisar no conteúdo selecionado.','Intervalo mínimo',[1,2,3,7]],
        ['pet','Companheiro','Se o seu Shih Tzu ainda não comeu hoje.','Intervalo mínimo',[1,2,3,7]],
        ['expiry','Ambientes','Um aviso antes de vencer o acesso à cafeteria, ao jardim ou à cabana.','Antecedência',[1,2,3]],
        ['idle','Voltar a estudar','Um convite por período sem responder a desafios.','Após uma pausa de',[2,3,5,7,14]]
    ];
    const select=(key,label,values,format)=>'<label>'+label+'<select data-reminder="'+key+'">'+values.map(v=>'<option value="'+v+'" '+(settings[key]===v?'selected':'')+'>'+format(v)+'</option>').join('')+'</select></label>';
    let html=btn('← Ajustes','settings','link')+'<h1>Lembretes</h1>';
    if(!settings.allowed)html+='<div class="item">Notificações desativadas no Android. '+btn('Abrir permissões','notificationSettings','link')+'</div>';
    html+='<section class="item">'+select('limit','Limite diário',[1,2,3,4,5,6],v=>v===1?'1 lembrete':v+' lembretes')+'<small>Vale para os seis avisos abaixo. O Android pode ajustar os horários.</small></section>';
    for(const [id,title,description,label,values] of entries){
        const on=settings[id],minute=settings[id+'Time'];
        const time=[Math.floor(minute/60),minute%60].map(v=>String(v).padStart(2,'0')).join(':');
        html+='<section class="item reminder"><label><input type="checkbox" data-reminder="'+id+'" '+(on?'checked':'')+'> '+title+'</label><small>'+description+'</small>';
        if(on)html+='<div>'+select(id+'Days',label,values,v=>id==='words'?reminderDays[v-1]:v===1?'1 dia':v+' dias')+'<label>Horário<input type="time" data-reminder="'+id+'Time" value="'+time+'"></label></div>';
        html+='</section>';
    }
    return html;
}
function widgetPet(state){
    const real=state?.wallet;
    const test=real?.items?.includes('dog')?null:globalThis.spaceLab?.wallet();
    const simulated=!!test?.items.includes('dog');
    const wallet=simulated?test:real;
    if(!wallet?.items?.includes('dog'))return {name:'',resting:false,simulated:false};
    const name=wallet.care?.name||'Pingo';
    return {name:simulated?'Teste · '+name:name,resting:!!wallet.care?.resting,simulated,wear:wallet.gear?.wear||''};
}
function syncPetWidget(state){
    if(!phone?.updatePet)return;
    const pet=widgetPet(state);
    phone.updatePet(pet.name,pet.resting,pet.wear||'');
}
function petWidgetTile(){
    const pet=widgetPet(rewardState()),owned=!!pet.name;
    const label=owned?escapeText(pet.name):'Meu companheiro';
    const pose=pet.resting?'space_dog_sleep.png':pet.wear&&pet.wear!=='medal'?artFile(pet.wear):'space_dog.png';
    return '<button data-act="'+(owned?'petPin':'petOpen')+'"><span class="widget-thumb pet-thumb"><img src="'+pose+'" alt=""></span><strong>'+label+'</strong><small>'+(owned?'Adicionar à tela inicial':'Conhecer o Shih Tzu')+'</small></button>';
}
const preferences={
    skip:{label:'Botão Pular pergunta ao desbloquear',options:{show:'Mostrar',hide:'Ocultar'}},
    season:{label:'Tema especial',options:{off:'Desativado',hogwarts:'Natal em Hogwarts'}},
    house:{label:'Casa',options:{lion:'Grifinória',snake:'Sonserina',eagle:'Corvinal',badger:'Lufa-Lufa'}},
    print:{label:'Estampa',options:{classic:'Clássica',winter:'Natalina'}},
    theme:{label:'Modo de exibição',options:{system:'Do celular',light:'Claro',dark:'Escuro'}},
    palette:{label:'Paleta',options:{forest:'Floresta',ocean:'Oceano',plum:'Ameixa'}},
    size:{label:'Tamanho da leitura',options:{normal:'Padrão',large:'Grande',larger:'Extra grande'}},
    type:{label:'Fonte da pergunta',options:{editorial:'Editorial',simple:'Simples'}},
    format:{label:'Formato das próximas perguntas',options:{mix:'Variado',translate:'Traduzir frases',gap:'Completar a frase',scene:'Escolher o que dizer',words:'Traduzir uma palavra'}}
};
function preference(key){
    if(globalThis.spaceLab?.active&&(key==='house'||key==='season')){
        const look=spaceLab.wallet().look;
        if(look==='off'&&key==='season')return 'off';
        if(Object.hasOwn(preferences.house.options,look))return key==='house'?look:'hogwarts';
    }
    const options=preferences[key].options,saved=get('pref.'+key,null);
    return Object.prototype.hasOwnProperty.call(options,saved)?saved:Object.keys(options)[0];
}
const houseColors={lion:'#692838',snake:'#164c40',eagle:'#203753',badger:'#705317'};
function applyAppearance(){
    const root=document.documentElement.dataset;
    const systemDark=phone && phone.systemDark ? phone.systemDark() : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme=preference('theme');
    root.theme=theme==='system'?(systemDark?'dark':'light'):theme;
    root.palette=preference('palette');root.size=preference('size');root.type=preference('type');
    const wallet=appearanceWallet();
    root.season=wallet?.aurora&&wallet.items.includes('winter')?'aurora':preference('season');root.house=preference('house');root.print=preference('print');
    root.page=page;
    if(phone && phone.applySystemTheme)phone.applySystemTheme(root.theme==='dark');
    if(locked && phone.tintHeader)phone.tintHeader(root.season==='aurora'?'#233854':root.season==='hogwarts'?houseColors[root.house]:{forest:'#174b42',ocean:'#203f69',plum:'#52304e'}[root.palette]);
}
function practicePlan(){const plan=readPlan();return get('basicVocabulary',false)&&plan.topic!=='personal'?{...plan,level:'basic'}:plan;}
function availableWords(plan){
    if(get('basicVocabulary',false)&&plan.topic!=='personal')plan={...plan,level:'basic'};
    const book=workbookSettings();
    if(book.enabled)return workbookItems(book.units).filter(q=>q.word && basicEligible(q));
    const words=wordQuestions(plan);
    if(plan.topic==='personal')return words;
    const known=new Set(words.map(q=>normalizeTerm(q.en)+'='+normalizeTerm(q.pt)));
    return words.concat(focusWords(plan).filter(q=>!get('basicVocabulary',false) && !known.has(normalizeTerm(q.en)+'='+normalizeTerm(q.pt))));
}
function practiceItems(override){
    const plan=practicePlan(),book=workbookSettings();
    const format=override || (book.enabled?book.format:preference('format'));
    if(book.enabled){
        const pool=workbookItems(book.units).filter(basicEligible);
        if(wordMode || format==='words')return pool.filter(q=>q.word);
        if(format==='mix')return pool;
        const directions={gap:2,scene:3,reading:4,dialog:5,order:6,passage:7};
        return pool.filter(q=>!q.word && (format==='translate'?q.dir<2:q.dir===directions[format]));
    }
    if(wordMode || format==='words' || plan.topic==='personal')return availableWords(plan);
    const phrases=deck.filter(q=>fitsPlan(q,plan));
    const scenes=scenarios.filter(q=>fitsPlan(q,plan));
    if(format==='scene')return scenes.length?scenes:phrases.filter(q=>q.dir===1);
    if(format==='mix')return [...availableWords(plan),...phrases,...scenes];
    return phrases.filter(q=>format==='gap'?q.dir===2:q.dir!==2);
}

function activityName(type){
    return {word:'Traduzir uma palavra',english:'Traduzir uma frase para inglês',meaning:'Traduzir uma frase para português',gap:'Completar a frase',scene:'Escolher o que dizer',dialog:'Responder em uma conversa',order:'Colocar as palavras em ordem',reading:'Ler uma frase e responder',passage:'Ler um texto e responder'}[type];
}
function activityExample(type){
    return {word:'Bread → pão',english:'Eu gosto de chá. → I like tea.',meaning:'I like tea. → Eu gosto de chá.',gap:'I ___ coffee every morning. → drink',scene:'You would like some water. What would you say?',dialog:'“How are you?” → “I’m fine, thanks.”',order:'tea / like / I → I like tea.',reading:'“Ana works at a café.” Where does Ana work?',passage:'Read the travel story. Why was the train late?'}[type];
}
function difficultWordKey(q){
    if(!q.word)return '';
    const term=normalizeTerm(q.en), focus=readFocus();
    const list=readPlan().lists.find(l=>l.id===focus.listId);
    return focus.terms.some(t=>normalizeTerm(t)===term)||list?.words.some(w=>normalizeTerm(w.en)===term)?term:'';
}
function spacedWords(items,now,count){
    const rules=get('wordSpacing',{});
    return items.filter(q=>{
        const rule=q.word && rules[normalizeTerm(q.en)];
        return !rule || (now>=rule.after && count>=rule.count);
    });
}

function family(q){return q.word?'word':['meaning','english','gap','scene','reading','dialog','order','passage'][q.dir];}
function chooseWorkbookSession(items,mixed){
    const history=get('workbookRotation',{shown:{},recent:[],step:0,turn:0});
    const now=Date.now(),stats=stat(),focus=readFocus(),plan=readPlan();
    const cooldown=get('priorityLastSeen',{});
    const termDates=get('workbookFocusTerms',{}),terms=[...new Set([...focus.terms,...(plan.lists.find(l=>l.id===focus.listId)?.words||[]).map(w=>w.en)])];
    const eligibleTerms=q=>terms.filter(t=>now-(termDates[normalizeTerm(t)]||0)>=2*DAY && matchesFocus(q,{terms:[t],listId:''},plan));
    const hasFocus=focus.terms.length>0 || !!focus.listId;
    const cycle=['word','english','reading','gap','dialog','word','meaning','order','scene','passage'];
    let focusPick=false;
    let pool=items.filter(q=>!history.recent.includes(q.textId||q.concept));
    if(!pool.length){
        const earliest=Math.min(...items.map(q=>history.recent.indexOf(q.textId||q.concept)));
        pool=items.filter(q=>history.recent.indexOf(q.textId||q.concept)===earliest);
    }
    if(mixed){
        const origin=locked?'unlock':'free';
        if(!history.queues){
            const inherited=history.queue||[];
            history.queues={unlock:[...inherited],free:[...inherited]};
            delete history.queue;
        }
        let queue=history.queues[origin];
        const available=new Set(pool.map(family));
        if(!queue.some(type=>available.has(type)))queue=cycle.slice();
        const index=queue.findIndex(type=>available.has(type));
        if(index>=0){
            const [type]=queue.splice(index,1);
            pool=pool.filter(q=>family(q)===type);
        }
        history.queues[origin]=queue;
    }
    if(history.turn%4===3){
        const due=pool.filter(q=>stats[q.concept]?.due<=now);
        const targets=hasFocus?pool.filter(q=>now-(cooldown[q.concept]||0)>=2*DAY && eligibleTerms(q).length):[];
        const direct=targets.filter(q=>eligibleTerms(q).some(t=>normalizeTerm(q.en)===normalizeTerm(t) || (' '+normalizeTerm(q.answer)+' ').includes(' '+normalizeTerm(t)+' ')));
        if(targets.length || due.length){
            pool=direct.length?direct:due.length?due:targets;
            focusPick=!!direct.length||!due.length;
        }
    }
    const least=Math.min(...pool.map(q=>history.shown[q.id]||0));
    pool=pool.filter(q=>(history.shown[q.id]||0)===least);
    const session=nextQuestion(pool,stats,now),q=pool.find(item=>item.id===session.id);
    session.focusPick=focusPick;
    if(focusPick){
        for(const term of eligibleTerms(q))termDates[normalizeTerm(term)]=now;
        put('workbookFocusTerms',termDates);
    }
    history.shown[q.id]=(history.shown[q.id]||0)+1;
    const recentKey=q.textId||q.concept;
    history.recent=history.recent.filter(id=>id!==recentKey).concat(recentKey).slice(workbookSettings().units.length>1?-20:-12);
    history.turn++;put('workbookRotation',history);
    if(hasFocus && matchesFocus(q,focus,plan)){cooldown[q.concept]=now;put('priorityLastSeen',cooldown);}
    return session;
}
function chooseSession(items,mixed){
    if(items[0].topic==='workbook')return chooseWorkbookSession(items,mixed);
    const rotation=get('rotation.'+slot,{step:0,turns:{},recent:[]});
    const sequence=['word','english','gap','scene','meaning'].filter(k=>items.some(q=>family(q)===k));
    if(sequence.length===5)sequence.push('word','english','gap','word','scene','meaning','english','word','gap','scene','meaning');
    const type=mixed?sequence[rotation.step%sequence.length]:'any';
    let pool=mixed?items.filter(q=>family(q)===type):items;
    const turns=rotation.turns[type]||0;
    const focus=readFocus(),plan=readPlan(),hasFocus=focus.terms.length||focus.listId;
    const cooldown=get('priorityLastSeen',{}),now=Date.now();
    const eligible=q=>now-(cooldown[q.concept]||0)>=2*DAY;
    if(hasFocus){
        const outsideCooldown=pool.filter(eligible);
        if(outsideCooldown.length)pool=outsideCooldown;
    }
    const recentCount=Math.min(4,new Set(pool.map(q=>q.concept)).size-1);
    const recent=recentCount?rotation.recent.slice(-recentCount):[];
    const fresh=pool.filter(q=>!recent.includes(q.concept));
    if(fresh.length)pool=fresh;
    let focusPick=false;
    if(hasFocus && turns%3===0){
        const prioritized=pool.filter(q=>eligible(q) && matchesFocus(q,focus,plan));
        if(prioritized.length){pool=prioritized;focusPick=true;}
    }
    const session=nextQuestion(pool,stat(),now),q=pool.find(item=>item.id===session.id);
    if(hasFocus && matchesFocus(q,focus,plan)){
        cooldown[q.concept]=now;put('priorityLastSeen',cooldown);
    }
    session.focusPick=focusPick;
    if(mixed)rotation.step++;
    rotation.turns[type]=turns+1;rotation.recent=rotation.recent.concat(q.concept).slice(-12);
    put('rotation.'+slot,rotation);
    return session;
}
function choices(key){
    const pref=preferences[key],value=preference(key);
    return '<fieldset><legend>'+pref.label+'</legend><div class="choices">'+Object.entries(pref.options).map(([id,name])=>
        '<label class="chip"><input type="radio" name="'+key+'" value="'+id+'" '+(id===value?'checked':'')+'><span>'+name+'</span></label>').join('')+'</div></fieldset>';
}
function appearancePage(){
    return btn('← Ajustes','settings','link')+'<h1>Personalização</h1><section class="sample" aria-label="Prévia da aparência"><small>Prévia do desafio</small><h2>One more chapter.</h2><p>Mais um capítulo.</p></section>'+
        btn('Escolher um tema','themes','secondary')+'<div class="card preferences">'+choices('theme')+'<div class="base-settings">'+choices('palette')+'</div>'+choices('size')+choices('type')+'</div>';
}
function appearanceWallet(){
    return globalThis.spaceLab?.active?spaceLab.wallet():rewardState().wallet;
}
function brandMark(date=new Date()){
    const festive=date.getMonth()===11||(date.getMonth()===0&&date.getDate()<=15);
    return '<span class="mark book-mark" aria-hidden="true"><img alt="" src="book_'+(festive?'december':'original')+'.png"></span>';
}
function themesPage(){
    const season=document.documentElement.dataset.season,special=season==='hogwarts';
    const current=season==='aurora'?'aurora':special?preference('house'):'off';
    const name=current==='aurora'?'Aurora de Inverno':special?preferences.house.options[current]:'EntreTelas';
    const option=(id,label,content)=>'<label class="theme-option" data-look="'+id+'"><input type="radio" name="look" value="'+id+'" '+(id===current?'checked':'')+'><span class="theme-swatch">'+content+'<strong>'+label+'</strong><i aria-hidden="true"></i></span></label>';
    const houses=Object.entries(preferences.house.options).map(([id,label])=>option(id,label,'<img src="crest_'+id+'.png" alt="">')).join('');
    return '<h1>Temas</h1><p class="sub">Escolha o visual do app e dos desafios ao desbloquear.</p>'+
        '<fieldset class="theme-list"><legend>Tema do app</legend>'+option('off','EntreTelas original',brandMark())+
        '<h2>Natal em Hogwarts</h2><div class="house-gallery">'+houses+'</div>'+
        (appearanceWallet()?.items.includes('winter')?'<h2>Temas resgatados</h2>'+option('aurora','Aurora de Inverno','<img src="aurora.jpg" alt="">'):'')+'</fieldset>'+
        (special?choices('print'):'')+
        '<section class="look-preview" aria-label="Prévia do desafio"><div class="question-hero"><div class="question-meta"><span>Prévia</span><span>'+name+'</span></div><h2 class="question">One more chapter.</h2></div>'+
        '<div class="response"><div class="measure"><p class="instruction">What does this sentence mean in Portuguese?</p><div class="answer"><span>A</span><b>Mais um capítulo.</b></div></div></div></section>';
}
const day=()=>new Date().toLocaleDateString('sv-SE');
let page=locked?'quiz':'home', message='', active=null;
let wordMode=false,slot=locked?'unlockQuiz':'freeQuiz';
function sessionQuestion(session){
    return session && (session.replayQuestion||session.reviewQuestion||session.widgetQuestion||workbookQuestion(session.id)||deck.find(q=>q.id===session.id)||scenarios.find(q=>q.id===session.id)||availableWords(readPlan()).find(q=>q.id===session.id));
}
const findQ=()=>sessionQuestion(active);
const btn=(text,action,cls='')=>'<button class="'+cls+'" data-act="'+action+'">'+text+'</button>';
const stat=()=>get('stats',{});
const totals=()=>get('totals',{count:0,today:0,date:'',help:0});
const historyResults={pending:'Em aberto',solo:'Acerto sem ajuda',help:'Acerto com ajuda',miss:'Resposta incorreta',skipped:'Pulada'};
function logSelection(){
    const q=findQ();
    if(!q || active.historyId)return;
    const origin=locked?'unlockQuiz':'freeQuiz',key='history.'+origin,previous=get(key,[]);
    const old=previous.filter(row=>!row.question);
    if(old.length)put('historyLegacy.'+origin,old);
    const at=Date.now();
    active.historyId=at.toString(36)+'-'+Math.random().toString(36).slice(2);
    const question={...q,prompt:q.dir===3?easierScene(q):q.prompt,options:[...active.options]};
    if(q.textId){
        const story=storyForQuestion(q);
        question.story={title:story.title,lines:story.lines};
    }
    const row={id:active.historyId,at,type:family(q),slot,question,result:'pending',help:false,
        focus:!!active.focusPick,due:stat()[q.concept]?.due<=at};
    put(key,previous.filter(item=>item.question).concat(row).slice(-30));
}
function updateHistory(changes){
    if(!active.historyId)return;
    const key='history.'+(active.replayOrigin||(locked?'unlockQuiz':'freeQuiz'));
    const rows=get(key,[]),row=rows.find(item=>item.id===active.historyId);
    if(row){Object.assign(row,changes);put(key,rows);}
}
function openHistoryReplay(id){
    const origin=get('histMode','unlockQuiz');
    const row=get('history.'+origin,[]).find(item=>item.id===id);
    if(!row?.question)return;
    slot='historyQuiz';practiceReturn='history';wordMode=false;message='';
    active={id:row.question.id,options:[...row.question.options],hint:false,attempts:0,result:null,
        replayQuestion:row.question,historyId:id,replayOrigin:origin,seen:[],limit:1};
    page='quiz';
}
function historyPage(){
    const origin=get('histMode','unlockQuiz'),stored=get('history.'+origin,[]);
    const rows=stored.filter(row=>row.question).reverse();
    const legacy=get('historyLegacy.'+origin,stored.filter(row=>!row.question));
    const title=origin==='unlockQuiz'?'Ao desbloquear':'Prática livre';
    const tab=(text,id,selected)=>'<button data-act="'+id+'" aria-pressed="'+selected+'">'+text+'</button>';
    let html='<h1>Últimos desafios</h1><div class="phrase-tabs">'+tab('Ao desbloquear','histUnlock',origin==='unlockQuiz')+
        tab('Prática livre','histFree',origin==='freeQuiz')+'</div><h2>'+title+'</h2>';
    if(!rows.length)html+='<p class="sub">As próximas atividades aparecem aqui com a pergunta e o resultado.</p>';
    for(const row of rows){
        const q=row.question;
        const metadata=[new Date(row.at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),q.theme,activityName(row.type)];
        html+='<article class="item history-entry"><small>'+metadata.filter(Boolean).map(escapeText).join(' · ')+'</small><strong>'+
            escapeText(q.ask||q.prompt)+'</strong><span>'+historyResults[row.result]+(row.help && row.result!=='help'?' · Com ajuda':'')+'</span>'+
            (row.lastReview?'<small>Última revisão · '+historyResults[row.lastReview.result]+(row.lastReview.help && row.lastReview.result!=='help'?' · Com ajuda':'')+'</small>':'')+
            btn('Rever atividade','replay:'+row.id,'link')+'</article>';
    }
    function distribution(entries){
        return ['word','english','meaning','gap','scene','dialog','order','reading','passage'].map(type=>'<p>'+activityName(type)+' · '+entries.filter(r=>r.type===type).length+'</p>').join('')+
            '<p>Seleções por prioridade · '+entries.filter(r=>r.focus).length+'　 Revisões vencidas · '+entries.filter(r=>r.due).length+'</p>';
    }
    html+='<details class="item"><summary>Ver distribuição · '+rows.length+' atividades recentes</summary>'+distribution(rows)+'</details>';
    if(legacy.length)html+='<details class="item"><summary>Estatísticas anteriores à V1.5 · '+legacy.length+' registros</summary>'+distribution(legacy)+'</details>';
    return html;
}
function dueErrors(){
    const book=workbookSettings();
    return Object.values(get('mistakes',{})).filter(e=>e.due<=Date.now() && basicEligible(e.q) && inWorkbookScope(e.q,book)).sort((a,b)=>a.due-b.due);
}
function trackMistake(q,wrong){
    const errors=get('mistakes',{});
    errors[q.id]={q:{...q,options:[...active.options]},wrong,due:Date.now()+(active.reviewQuestion?DAY:0)};
    put('mistakes',errors);
}
function openReviewRound(){
    slot='reviewQuiz';wordMode=false;active=get(slot,null);
    if(!active){
        const batch=dueErrors().slice(0,5);
        if(!batch.length){page='home';render();return;}
        loadReviewCard(batch,0);
    }
    page='quiz';message='';
}
function loadReviewCard(batch,index){
    const entry=batch[index],q=entry.q;
    active={...nextQuestion([q],{},Date.now()),reviewQuestion:q,batch,index,confused:entry.wrong};
    logSelection();
    if(q.word){active.seen=batch.slice(0,index).map(e=>e.q.id);active.limit=batch.length;}
    put(slot,active);
}
function advanceReview(){
    if(!active || !active.reviewQuestion || !active.result)return;
    if(active.index+1>=active.batch.length)return finish();
    loadReviewCard(active.batch,active.index+1);message='';render();window.scrollTo(0,0);
}
function resumablePractice(){
    const routes={freeQuiz:'start',variedQuiz:'varied',conversationQuiz:'conversation',textQuiz:'startText',wordQuiz:'carousel'};
    const recent=get('history.freeQuiz',[]).slice().reverse().map(row=>row.slot);
    for(const key of new Set([get('lastPracticeSlot',''),...recent,...Object.keys(routes)])){
        if(!Object.hasOwn(routes,key))continue;
        const session=get(key,null),q=sessionQuestion(session);
        if(q && inWorkbookScope(q) && basicEligible(q))return {session,q,action:routes[key]};
    }
    return null;
}
function hero(){
    const plan=readPlan(),book=workbookSettings(),resume=resumablePractice();
    let label='Prática livre';
    let title=studyTitle(plan);
    let detail=plan.topic==='personal'?'Lista pessoal':levels[practicePlan().level];
    if(resume){
        const {q,session}=resume;
        label=q.unit?'Unidade '+q.unit:'Prática livre';
        title='Continue de onde parou';
        detail=activityName(family(q));
        if(q.textId)detail+=' · Pergunta '+((session.textSeen||[]).length+1)+' de '+storyForQuestion(q).questions.length;
    }
    const due=dueErrors().slice(0,5),unfinished=get('reviewQuiz',null);
    const levelUp=book.enabled?null:nextLevel(plan);
    return '<section class="hero home-hero"><span class="label">'+escapeText(label)+'</span><h1>'+escapeText(title)+'</h1><p>'+escapeText(detail)+'</p><div class="hero-actions">'+
        btn(resume?'Continuar prática':'Praticar agora',resume?.action||'start')+btn(book.enabled?'Escolher unidades':'Meu estudo',book.enabled?'workbook':'plan','hero-link')+'</div></section>'+
        (unfinished||due.length?btn(unfinished?'Continuar revisão':'Revisar '+due.length+(due.length===1?' erro':' erros'),'review','home-review'):'')+
        (levelUp?'<section class="item"><h3>Quer aumentar a dificuldade?</h3><p>Você acertou sem ajuda em dias diferentes.</p>'+btn('Experimentar nível '+levels[levelUp],'raiseLevel','secondary')+'</section>':'');
}
function start(carousel=false,previous=[],kind=''){
    wordMode=carousel;
    slot=locked?'unlockQuiz':carousel?'wordQuiz':kind==='conversation'?'conversationQuiz':kind==='varied'?'variedQuiz':'freeQuiz';
    active=get(slot,null);
    const pending=findQ();
    if(!pending || !basicEligible(pending) || !inWorkbookScope(pending)){
        const available=kind==='conversation'?conversationItems():practiceItems(kind==='varied'?'mix':undefined);
        const items=carousel?available:spacedWords(available,Date.now(),totals().count);
        if(!items.length){active=null;page='rest';return;}
        const skipped=locked && get('lastSkipped',null);
        const remaining=items.filter(q=>q.concept!==skipped && !previous.includes(q.id));
        const book=workbookSettings();
        const mixed=kind==='varied' || (!kind && !carousel && (book.enabled?book.format==='mix':preference('format')==='mix' && readPlan().topic!=='personal'));
        active=chooseSession(remaining.length?remaining:items,mixed);
        logSelection();
        if(findQ().word){active.seen=previous;active.limit=mixed?1:Math.min(items.length,5);active.mixedWord=mixed;}
        put(slot,active);
        if(skipped)put('lastSkipped',null);
    }
    if(!locked)put('lastPracticeSlot',slot);
    page='quiz';message='';
}
function startText(){
    const book=workbookSettings();
    if(locked || !book.enabled)return;
    slot='textQuiz';wordMode=false;active=get(slot,null);
    const pending=findQ();
    if(!pending || !pending.textId || !inWorkbookScope(pending,book)){
        const texts=book.units.flatMap(id=>unitDeck(id).filter(q=>q.textId && basicEligible(q) && q.id===q.textId+':0'));
        active=chooseWorkbookSession(texts,false);logSelection();put(slot,active);
    }
    put('lastPracticeSlot',slot);
    page='quiz';message='';
}
function nextTextQuestion(){
    const q=findQ();
    if(locked || !active?.result || !q?.textId || active.reviewQuestion || !['freeQuiz','variedQuiz','textQuiz'].includes(slot) || !inWorkbookScope(q))return;
    const seen=[...(active.textSeen||[]),q.id];
    const cards=unitDeck(q.unit).filter(item=>item.textId===q.textId);
    const index=cards.findIndex(item=>item.id===q.id);
    const next=cards.slice(index+1).concat(cards.slice(0,index)).find(item=>!seen.includes(item.id));
    if(!next)return;
    active=chooseWorkbookSession([next],false);active.textSeen=seen;logSelection();
    put(slot,active);message='';render();window.scrollTo(0,0);
}
function skipUnlockQuestion(){
    if(!locked || !active || active.result || preference('skip')!=='show')return;
    updateHistory({result:'skipped',help:!!(active.hint||active.usedTranslation)});
    put('lastSkipped',findQ().concept);
    put(slot,null);
    phone.done();
}
function canSlide(){return page==='quiz' && active && !active.reviewQuestion && active.seen && ['solo','help'].includes(active.result) && active.seen.length+1<active.limit;}
function slide(){
    if(!canSlide())return;
    const visited=active.seen.concat(active.id);
    put(slot,null);start(wordMode,visited);render();window.scrollTo(0,0);
}

let studyReturn='library',practiceReturn='home';
const parents={contextPractice:'activities',studyData:'settings',widgetPhrase:'library',savedPhrases:'library',phraseReview:'activities',history:'home',rewards:'home',consults:'library',encCard:'consults',focus:'library',themes:'appearance',appearance:'settings',widgets:'settings',widget:'widgets',phraseWidget:'widgets',unlockSettings:'settings',sessionSettings:'unlockSettings'};
function parentPage(id){
    if(id==='reminders')return 'settings';
    if(id==='quiz'||id==='rest')return practiceReturn;
    if(id==='workbook'||id==='plan')return studyReturn;
    return parents[id]||'home';
}
function nav(){
    const tabs=[['home','Início'],['activities','Atividades'],['library','Biblioteca'],['space','Espaço'],['settings','Ajustes']];
    const shapes={space:'M2 12l10-8 10 8 M5 11v9h14v-9 M8 17h8 M8 17v-3h8v3',home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',activities:'M4 5h16v14H4z M10 9l5 3-5 3z',library:'M2 5q5-2 10 2 5-4 10-2v14q-5-2-10 2-5-4-10-2z M12 7v14',settings:'M4 7h5m4 0h7M4 17h9m4 0h3 M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'};
    let root=page;
    while(!tabs.some(([id])=>id===root))root=parentPage(root);
    return '<nav aria-label="Navegação">'+tabs.map(([id,name])=>'<button data-act="'+id+'" '+(root===id?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+shapes[id]+'"/></svg>'+name+'</button>').join('')+'</nav>';
}
function conversationItems(){
    const book=workbookSettings();
    if(book.enabled)return workbookItems(book.units).filter(q=>(q.dir===3||q.dir===5)&&basicEligible(q));
    return scenarios.filter(q=>fitsPlan(q,practicePlan()));
}
function tile(title,description,action,art){
    return '<button class="route-tile" data-act="'+action+'"><strong>'+title+'</strong><small>'+description+'</small><span aria-hidden="true" class="tile-art art-'+art+'"></span></button>';
}
function activitiesPage(){
    const book=workbookSettings(),plan=practicePlan();
    const hasConversation=book.enabled || conversationItems().length>0;
    const summary=book.enabled?'Unidades '+book.units.join(', '):studyTitle(plan);
    const level=levels[plan.level];
    return '<h1>Atividades</h1><section class="practice-banner"><small>'+escapeText(summary)+' · '+escapeText(level)+'</small>'+
        btn('Meu estudo','plan','link')+btn('Começar prática variada','varied')+'</section><div class="route-grid">'+
        contextTile()+tile('Palavras','Carrossel de traduções','carousel','cards')+
        tile('Conversa',hasConversation?'Escolher o que dizer':'Ver meu plano',hasConversation?'conversation':'plan','chat')+
        (savedWidgetPhrases().length?tile('Frases do widget','Relembrar as traduções','reviewWidgetPhrases','cards'):'')+
        (phone?.openReading?tile('Fala','Gravar e comparar minhas leituras','reading','voice'):'')+'</div>'+
        (dueErrors().length||get('reviewQuiz',null)?btn('Revisar meus erros','review','secondary'):'');
}
function metrics(){const t=totals();return '<div class="card metrics"><div><strong>'+(t.date===day()?t.today:0)+'</strong><small>Respostas hoje</small></div><div><strong>'+Object.values(stat()).filter(s=>s.retained).length+'</strong><small>Expressões recordadas</small></div></div><details class="metric-note"><summary>Como a revisão é contada</summary>Uma expressão conta quando você acerta sem ajuda depois de pelo menos um dia.</details>'}
if(locked)start();
function render(){
    applyAppearance();
    const run=!!(phone && phone.running());
    const modeStatus=!run?'Prática pausada':!phone.direct()?'Apenas notificação':!phone.overlay()?'Falta permitir a abertura automática':'Abertura automática configurada';
    const brand='<div class="brand">'+brandMark()+'EntreTelas</div>';
    let html='<header>'+brand+'<span class="tag">Inglês · PT-BR</span></header>';
    if(page==='rest')html+='<section class="card"><h2>Palavras em revisão</h2><p>As palavras deste plano já foram praticadas. Você pode revê-las pelo carrossel em Atividades.</p>'+btn('Concluir','finish')+'</section>';
    if(page==='activities')html+=activitiesPage();
    if(page==='contextPractice')html+=contextPage();
    if(page==='home'){
        html+=hero()+'<h2>Seu progresso</h2>'+metrics()+btn('Últimos desafios','history','link');
        if(phone?.openReading && phone.readingDue() && !dueErrors().length && !get('reviewQuiz',null))html+=btn('Reler meu trecho em voz alta','reading','secondary');
        if(!get('showPrizes',true))html+=btn('Minhas conquistas','rewards','link');
    }
    if(page==='home' && get('showPrizes',true))html+=rewardSummary();
    if(page==='home')html+='<p class="sub">Ao desbloquear · '+modeStatus+'</p>';
    if(page==='space'){
        const mainArea=!preview&&!editingDecor&&['room','companion'].includes(spaceTab);
        html=(mainArea?'':html)+spacePage(brand);
    }
    if(page==='rewards')html+='<h1>Conquistas</h1>'+rewardPage()+'<label class="item"><input type="checkbox" id="showPrizes" '+(get('showPrizes',true)?'checked':'')+'> Mostrar conquistas no início</label>';
    if(page==='widgetPhrase')html+=tappedPhrasePage();
    if(page==='savedPhrases')html+=savedPhrasesPage();
    if(page==='phraseReview')html+=phraseReviewPage();
    if(page==='phraseWidget')html+=phrasePage();
    if(page==='widget')html+=widgetPage();
    if(page==='plan')html+=planPage();
    if(page==='focus')html+=btn('← Biblioteca','library','link')+focusPage();
    if(page==='consults'||page==='encCard')html+=encountersHTML();
    if(page==='history')html+=historyPage();
    if(page==='workbook')html+=workbookPage();
    if(page==='library'){
        const book=workbookSettings();
        html+='<h1>Biblioteca</h1><section class="card"><h2>Meu vocabulário</h2><button class="enc-row" data-act="savedPhrases"><strong>Frases do widget</strong><small>Consulte as frases que guardou ao tocar no widget</small></button><button class="enc-row" data-act="consults"><strong>Palavras que consultei</strong><small>Reveja as palavras dos exercícios</small></button><button class="enc-row" data-act="focus"><strong>Quero praticar mais</strong><small>Escolha suas prioridades</small></button></section><section class="card"><h2>Meu plano de estudo</h2><p>'+escapeText(unitSummary(book))+'</p>'+btn('Meu estudo','plan')+' '+basicToggle()+'</section>';
        if(book.enabled){
            html+=workbookUnits.filter(u=>book.units.includes(u.id)).map(u=>'<details class="item" data-unit="'+u.id+'"><summary>'+u.id+'. '+escapeText(u.title)+'</summary><div></div></details>').join('');
        }else html+='<p class="sub">Expressões organizadas por situação. Pratique com traduções nos dois sentidos e frases para completar.</p>'+[...new Set(deck.map(q=>q.theme))].map(theme=>'<details class="item"><summary>'+theme+'</summary>'+deck.filter(q=>!q.dir&&q.theme===theme).map(q=>'<p><b>'+q.en+'</b><br>'+q.pt+'</p>').join('')+'</details>').join('');
    }
    if(page==='appearance')html+=appearancePage();
    if(page==='themes')html+=themesPage();
    if(page==='settings'){
        html+='<h1>Ajustes</h1><section class="monitor-strip"><div><strong>Prática ao desbloquear</strong><small>'+modeStatus+'</small></div>'+
            (phone?btn(run?'Pausar':'Retomar',run?'pause':'activate','secondary'):'')+'</section><div class="route-grid settings-grid">'+
            tile('Desafios','Frequência e resposta','unlockSettings','flag')+tile('Widgets','Frases, notas e pet','widgets','cards')+
            tile('Aparência e temas','Cores, casas e leitura','appearance','sky')+tile('Dados do estudo','Cópia local e restauração','studyData','book')+'</div>';
        if(phone?.reminderOptions)html+=btn('Lembretes','reminders','secondary reminder-entry');
    }
    if(page==='reminders')html+=reminderPage();
    if(page==='studyData')html+=studyDataPage();
    if(page==='widgets')html+=btn('← Ajustes','settings','link')+'<h1>Widgets</h1><div class="widget-gallery">'+
        '<button data-act="phraseWidget"><span class="widget-thumb phrase-wall"><b>Take your time.</b><small>Vá com calma.</small></span><strong>Frase da vez</strong><small>Frases rotativas ou seu texto fixo</small></button>'+
        '<button data-act="widget"><span class="widget-thumb note-thumb"><b>bread</b><small>pão</small></span><strong>Nota de estudo</strong><small>Notas e cartões na tela inicial</small></button>'+petWidgetTile()+'</div>';
    if(page==='sessionSettings'){
        const strict=get('strict',false);
        html+=btn('← Desafios','unlockSettings','link')+'<h1>Resposta e saída</h1>'+'<section class="card"><h3>Regra da resposta</h3><label for="rule">Para concluir uma pergunta</label><select id="rule"><option value="soft">Responder e aprender</option><option value="strict" '+(strict?'selected':'')+'>Acertar para liberar</option></select><p class="sub">A saída de emergência exige confirmação e mantém a pergunta pendente.</p>'+choices('skip')+'<p class="sub">Pular libera o celular sem registrar resposta.</p></section>';
    }
    if(page==='unlockSettings'){
        html+=btn('← Ajustes','settings','link')+'<h1>Ao desbloquear</h1>'+btn('Resposta e saída','sessionSettings','secondary');
        if(phone){
            const direct=phone.direct();
            html+='<section class="card"><div class="row"><h3>Ao desbloquear</h3><span class="tag">'+modeStatus+'</span></div><label for="trigger">Apresentação</label><select id="trigger"><option value="notice">Convite por notificação</option><option value="direct" '+(direct?'selected':'')+'>Abrir pergunta automaticamente</option></select><p class="sub">A abertura automática usa a permissão de aparecer sobre outros apps. Use o convite quando precisar manter outros apps em primeiro plano.</p>'+(direct&&!phone.overlay()?btn('Permitir abertura automática','permit','secondary')+'<p>Enquanto faltar permissão, você receberá o convite.</p>':'')+'<label for="interval">Intervalo mínimo</label><select id="interval">'+[0,15,30,60,120].map(m=>'<option value="'+m+'" '+(phone.interval()===m?'selected':'')+'>'+(m?m+' minutos':'A cada desbloqueio')+'</option>').join('')+'</select><p class="sub">O Android exibirá uma notificação com a ação Pausar. Após reiniciar o aparelho, ative o modo novamente.</p>'+btn(run?'Pausar desafios':'Ativar desafios',run?'pause':'activate')+'</section>';
            const last=phone.lastSeen();html+='<div class="item"><h3>Estado do monitor</h3><p>'+(last?'Último desbloqueio observado em '+new Date(last).toLocaleString('pt-BR'):'Nenhum desbloqueio registrado ainda.')+'</p><p>'+phone.diagnostic()+'</p>'+(run && direct && phone.overlay()?btn('Testar próximo desbloqueio','testNext','secondary'):'')+(phone.recovered()?'<p>A abertura automática foi pausada após três tentativas sem confirmação. O convite continua disponível.</p>':'')+'</div>';
        }else html+='<p class="item">O desafio ao desbloquear está disponível no aplicativo Android.</p>';
    }
    if(page==='quiz'){
        const raw=findQ(), result=active.result;
        const q={...raw};
        // Older review snapshots may still contain a Portuguese situation.
        if(raw.dir===3 && !active.replayQuestion)q.prompt=easierScene(workbookQuestion(raw.id)||scenarios.find(item=>item.id===raw.id)||raw);
        const review=!!active.reviewQuestion;
        for(const key of ['prompt','answer','en','pt','theme'])q[key]=escapeText(q[key]);
        const nativeHeader=locked && phone.nativeHeader && phone.nativeHeader();
        const bar=nativeHeader?'':'<div class="quiz-bar"><strong>EntreTelas</strong>'+btn(locked?'Emergência':'Voltar　×',locked?'emergency':active.replayQuestion?'finish':practiceReturn,'quiet')+'</div>';
        const houseLabel=document.documentElement.dataset.season==='hogwarts'?'<div class="house-signature"><img src="shields_'+preference('house')+'.svg#badge" alt="">'+preferences.house.options[preference('house')]+'</div>':'';
        html='<section class="question-hero"><div class="measure">'+bar+houseLabel+'<div class="question-meta"><span>'+q.theme+'</span><span>'+activityName(family(raw))+'</span></div><h1 class="question'+(q.dir===4 || (q.dir===5 && raw.prompt.includes('\n'))?' passage':'')+'">'+q.prompt+'</h1>'+(q.dir===2?'<p class="reference">'+q.pt+'</p>':'')+'</div></section><section class="response"><div class="measure">';
        const story=raw.story || (q.textId && storyForQuestion(q));
        const textRound=story && !locked && !review && ['freeQuiz','variedQuiz','textQuiz'].includes(slot);
        const textStep=textRound?(active.textSeen||[]).length+1:0;
        if(story){
            const lines=story.lines.map(([en],i)=>{
                const line=escapeText(en);
                return i===q.evidence && (result || active.hint)?'<mark>'+line+'</mark>':line;
            });
            html='<section class="question-hero story-hero"><div class="measure">'+bar+houseLabel+
                '<div class="question-meta"><span>'+q.theme+'</span></div><h1 class="story-title" lang="en">'+escapeText(story.title)+'</h1>'+
                '<p class="story-body" lang="en">'+lines.join(' ')+'</p></div></section><section class="response"><div class="measure">';
            if(textRound)html+='<p class="review-count">Pergunta '+textStep+' de '+story.questions.length+'</p>';
        }
        if(q.word){
            const position=active.seen.length+1;
            const dots=Array.from({length:active.limit},(_,i)=>'<i class="'+(i<position?'filled':'')+'"></i>').join('');
            html='<section class="question-hero word-hero"><div class="measure">'+bar+houseLabel+
                '<div class="round-meta"><span>'+q.theme+'</span><span>'+position+' / '+active.limit+'</span></div>'+
                '<div class="vocab-card card-enter"><small>Traduza para o português</small><h1>'+q.prompt+'</h1></div>'+
                '<div class="round-dots" aria-hidden="true">'+dots+'</div></div></section><section class="response"><div class="measure">';
        }
        if(!locked && !review)html+='<details><summary>Ver exemplo · '+activityName(family(raw))+'</summary><p>'+activityExample(family(raw))+'</p></details>';
        if(active.replayQuestion)html+='<p class="review-count">Revisão do histórico</p>';
        if(review)html+='<p class="review-count">Revisão de erros · '+(active.index+1)+' de '+active.batch.length+'</p>';
        if(story || q.dir===4){
            html+=btn(active.translation?'Ocultar tradução':'Ver tradução','translation','link');
            if(active.translation)html+='<p class="card">'+escapeText(story?story.lines.map(line=>line[1]).join(' '):raw.pt)+'</p>';
        }
        if(story || q.dir===4){
            const current=active.replayQuestion||workbookQuestion(raw.id)||raw;
            html+='<h2 class="instruction" lang="en">'+escapeText(current.ask)+'</h2>';
        }
        else if(!result){
            const instructions=['What does this sentence mean in Portuguese?','How do you say this in English?','Which word completes the sentence?','What would you say?','','How would you reply?','Put the words in the correct order.'];
            html+='<h2 class="instruction" lang="'+(q.word?'pt-BR':'en')+'">'+(q.word?'O que significa “'+q.prompt+'”?':instructions[q.dir])+'</h2>';
        }
        if(q.dir===6){
            const picked=active.picked||[];
            html+='<div class="assembly" aria-live="polite"><b>'+escapeText(raw.lead)+'</b> '+picked.map(i=>escapeText(active.options[i])).join(' ')+'</div>';
            if(!result){
                html+='<div class="pieces">'+active.options.map((part,i)=>'<button class="secondary" data-act="piece'+i+'" '+(picked.includes(i)?'disabled':'')+'>'+escapeText(part)+'</button>').join('')+'</div>'+
                    '<button class="link" data-act="undoPiece" '+(!picked.length?'disabled':'')+'>Desfazer</button><button data-act="checkOrder" '+(picked.length!==active.options.length?'disabled':'')+'>Conferir</button>';
            }
        }else html+='<div class="stack">'+active.options.map((option,i)=>{
            const right=result && option===raw.answer;
            const wrong=option===active.lastWrong && !right;
            const label=right?'✓ Resposta correta':wrong?'✕ Resposta incorreta':'';
            return '<button class="answer'+(right?' right':wrong?' wrong':'')+'" data-act="answer'+i+'" '+(result?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span><b>'+escapeText(option)+(label?'<small>'+label+'</small>':'')+'</b></button>';
        }).join('')+'</div>';
        if(!result)html+=btn(story?'Destacar trecho':'Ver dica','hint','link');
        if(!result && (active.hint||message))html+='<div class="feedback" role="status">'+(message||'Dica')+' · '+(story?'Releia a frase destacada no texto.':q.dir===6 && active.attempts<2?'Depois de “'+escapeText(raw.lead)+'”, vem “'+escapeText(raw.answer.slice(raw.lead.length+1).split(' ')[0])+'”.':active.attempts>=2?'A resposta é “'+q.answer+'”.':'A resposta começa com “'+escapeText(raw.answer.slice(0,2))+'…”.')+'</div>';
        const example=result && q.word && wordExample(raw);
        if(result)html+='<div class="feedback" role="status"><strong>'+({solo:'Você acertou!',help:'Acerto com ajuda',miss:'Confira a resposta'}[result])+'</strong>'+(story?'<p>Resposta: <b lang="en">'+q.answer+'</b></p>':'')+'<p>'+q.en+'<br>'+q.pt+'</p>'+(example?'<div class="example"><small>Em uma frase</small><p lang="en">'+escapeText(example.en)+'</p>'+(example.pt?'<p>'+escapeText(example.pt)+'</p>':'')+'</div>':'')+(review && active.confused?'<p>Na tentativa anterior, você escolheu “'+escapeText(active.confused)+'”.</p>':'')+'</div>'+(active.replayQuestion?btn('Voltar ao histórico','finish'):review?btn(active.index+1===active.batch.length?'Concluir revisão':'Próximo da revisão','advanceReview'):textRound?(textStep<story.questions.length?btn('Próxima pergunta do texto','nextText')+' ':'')+btn('Concluir leitura','finish',textStep<story.questions.length?'secondary':''):q.word?(canSlide()?'<p class="swipe-note">Deslize para a esquerda ou toque para avançar.</p>'+btn('Próxima palavra　→','slide'):'')+' '+btn(locked?'Concluir e sair':'Concluir','finish','secondary'):btn(locked?'Concluir e sair':'Próxima pergunta',locked?'finish':'next')+(locked?'':' '+btn('Concluir','finish','secondary')));
        if(result && raw.contrast)html+='<p class="item">'+escapeText(raw.contrast)+'</p>';
        if(result && raw.word)html+=btn(readFocus().terms.includes(raw.en)?'Nas minhas palavras difíceis':'Praticar mais esta palavra','focusWord','link');
        if(result && active.mixedWord && !locked && !review)html+=btn('Próxima atividade','next','link');
        if(result && active.points)html+='<p class="points-result" role="status">+'+active.points+(active.points===3?' pontos · Você relembrou ':' ponto · Acerto sem ajuda')+(active.points===3?escapeText(raw.en):'')+'</p>';
        if(result && active.award)html+='<p class="item" role="status">Selo conquistado · '+escapeText(active.award)+'</p>';
        if(result && !locked && !review)html+=btn(widgetSettings().mode==='fixed' && widgetSettings().fixed && widgetSettings().fixed.id===raw.id?'Fixado no widget':'Fixar no widget','fixWord','link');
        if(locked && !result && preference('skip')==='show')html+=btn('Pular pergunta','skip','link');
        if(locked && result && phone.readingDue && phone.readingDue())html+='<aside class="item"><h3>Hora de reler seu trecho</h3><p>Compare sua leitura com a gravação anterior.</p>'+btn('Abrir leitura','reading')+' '+btn('Depois','readingLater','link')+'</aside>';
        html+='<small class="sub">Segure uma palavra em inglês para consultar e salvar.</small></div></section>';
    }
    app.innerHTML=html+(['quiz','rest','workbook'].includes(page)?'':nav());
    if(page==='space'&&spaceTab==='roost'&&lakeTrip?.stage==='landing'){
        const canvas=document.querySelector('#lakeLanding'),trip=lakeTrip;
        if(canvas)playLakeLanding(canvas,trip,()=>rewardLock(()=>{
            if(canvas.isConnected&&lakeTrip===trip&&page==='space')handleSpace('space:lake:finish');
        }));
    }
}
function goHome(){if(page==='widgetPhrase'&&phone?.leaveWidget){phone.leaveWidget();return true;}if(page==='space'&&spaceBack())return true;if(page==='home')return false;page=parentPage(page);render();return true}
window.goHome=goHome;
function finish(){put(slot,null);if(locked)phone.done();else{page=practiceReturn;render()}}
function answer(index){
    if(active.result || findQ().dir===6)return;
    gradeChoice(active.options[index]);
}
function gradeChoice(choice){
    const session=active,sessionSlot=slot;
    return rewardLock(()=>{
        if(active!==session||slot!==sessionSlot||page!=='quiz')return;
        const persisted=get(slot,null);
        if(persisted?.historyId && persisted.historyId===session.historyId && persisted.result && !session.result){
            active=persisted;render();return;
        }
        gradeAnswer(choice);
    });
}
function gradeAnswer(choice){
    if(active.usedTranslation || active.usedLookup)active.hint=true;
    if(active.result)return;
    const q=findQ();
    if(choice===undefined)return;
    const correct=choice===q.answer;
    if(!active.historyId && !active.replayQuestion)logSelection();
    if(!correct){
        active.lastWrong=choice;
        if(!active.replayQuestion){
            trackMistake(q,choice);
            if(!active.missCounted){recordMiss(q);active.missCounted=true;}
        }
    }
    if(!correct&&(get('strict',false) || (q.word && !locked))){active.attempts++;if(q.dir===6)active.picked=[];message='Tente novamente';active.hint=true;if(!active.replayQuestion)updateHistory({help:true});put(slot,active);render();return}
    if(active.replayQuestion){
        active.result=correct?(active.hint||active.attempts?'help':'solo'):'miss';
        updateHistory({lastReview:{at:Date.now(),result:active.result,help:!!active.hint}});
        put(slot,active);render();return;
    }
    const all=stat(),r=record(q,active,correct,all[q.concept],Date.now());
    r.soloDays=(all[q.concept] && all[q.concept].soloDays)||[];
    r.topic=q.topic;r.level=q.level;
    if(r.independent){
        r.soloDays=[...new Set([...r.soloDays,day()])].slice(-2);
        const errors=get('mistakes',{});
        if(errors[q.id]){delete errors[q.id];put('mistakes',errors);}
    }else if(active.reviewQuestion && correct){
        const errors=get('mistakes',{});
        if(errors[q.id]){errors[q.id].due=Date.now()+DAY;put('mistakes',errors);}
    }
    all[q.concept]=r;
    const t=totals();t.today=(t.date===day()?t.today:0)+1;t.date=day();t.count++;if(!r.independent)t.help++;
    const word=difficultWordKey(q);
    if(word){
        const rules=get('wordSpacing',{});
        const tomorrow=new Date();tomorrow.setHours(24,0,0,0);
        rules[word]={after:r.independent?Date.now()+2*DAY:tomorrow.getTime(),count:r.independent?t.count+12:t.count};
        put('wordSpacing',rules);
    }
    active.result=correct?(r.independent?'solo':'help'):'miss';
    updateHistory({result:active.result,help:!!active.hint});
    active.award=creditLearning(q,r.independent,day(),true);
    put(slot,active);put('stats',all);put('totals',t);render();
}
app.addEventListener('toggle',e=>{
    const el=e.target;
    if(page!=='library'||!el.open||!el.dataset?.unit||el.dataset.loaded)return;
    const rows=unitDeck(Number(el.dataset.unit)).filter(q=>q.dir===0);
    el.querySelector('div').innerHTML=rows.map(q=>'<p><b>'+escapeText(q.en)+'</b><br>'+escapeText(q.pt)+'</p>').join('');
    el.dataset.loaded='1';
},true);
let pawHold,brushStart,sheetStart;
app.addEventListener('pointerup',e=>{
    if(sheetStart&&sheetStart.id===e.pointerId&&e.clientY-sheetStart.y>45&&page==='space'&&petPanel){
        handleSpace('space:dismiss');
    }
    sheetStart=null;
});
app.addEventListener('pointercancel',()=>{sheetStart=null;});
document.addEventListener?.('keydown',e=>{
    if(e.key==='Escape'&&page==='space'&&petPanel)handleSpace('space:dismiss');
});
app.addEventListener('pointermove',e=>{
    if(!brushStart||brushStart.id!==e.pointerId||!brushStart.node.isConnected)return;
    if(Math.hypot(e.clientX-brushStart.x,e.clientY-brushStart.y)<32)return;
    brushStart=null;
    rewardLock(()=>{if(page==='space'&&petGame?.mode==='brush')handleSpace('space:brushStroke');});
});
function cancelPawHold(){clearTimeout(pawHold);}
app.addEventListener('pointerdown',e=>{
    const grip=e.target.closest('.sheet-grip');
    if(grip&&!e.target.closest('button')){
        sheetStart={id:e.pointerId,y:e.clientY};
        grip.setPointerCapture(e.pointerId);
    }
    const coat=e.target.closest('.brushing .dog-sprite');
    brushStart=coat?{node:coat,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
    const hand=e.target.closest('.paw-pad');
    if(!hand||!e.isPrimary||e.button!==0)return;
    cancelPawHold();
    hand.setPointerCapture(e.pointerId);
    pawHold=setTimeout(()=>rewardLock(()=>{if(hand.isConnected&&page==='space'&&!document.hidden)handleSpace('space:paw');}),550);
});
app.addEventListener('pointerup',cancelPawHold);
app.addEventListener('pointercancel',cancelPawHold);
app.addEventListener('animationend',e=>{
    if(e.animationName==='room-idle'&&page==='space'&&!document.hidden&&e.target.isConnected){
        rewardLock(()=>{if(e.target.isConnected&&page==='space'&&!document.hidden)handleSpace('space:idle');});
    }
});
document.addEventListener?.('visibilitychange',()=>{
    document.documentElement.classList.toggle('pet-paused',document.hidden);
    if(document.hidden)cancelPawHold();
});
app.addEventListener('click',e=>{
    const control=e.target.closest('[data-act]');if(!control)return;const a=control.dataset.act;
    if(a==='space:paw'&&e.detail>0)return;
    if(a.startsWith('space:')){
        if(a==='space:stroke'&&petGame?.mode==='brush')return;
        const ear=a==='space:stroke'&&e.detail>0&&e.clientY<control.getBoundingClientRect().top+control.clientHeight*.45;
        return rewardLock(()=>{if(page==='space')handleSpace(ear?'space:stroke:ear':a);});
    }
    if(a==='copyConfirm')return rewardLock(()=>handleCopy(a));
    if(a.startsWith('context:'))return rewardLock(()=>contextAction(a));
    if(a.startsWith('enc'))return handleEncounter(a);
    if((a.startsWith('piece') || a==='undoPiece' || a==='checkOrder') && page==='quiz' && findQ().dir===6 && !active.result){
        const picked=active.picked||(active.picked=[]);
        if(a==='checkOrder'){
            if(picked.length===active.options.length)gradeChoice([findQ().lead,...picked.map(i=>active.options[i])].join(' '));
            return;
        }
        if(a==='undoPiece')picked.pop();
        else{
            const i=Number(a.slice(5));
            if(!Number.isInteger(i) || active.options[i]===undefined || picked.includes(i))return;
            picked.push(i);
        }
        put(slot,active);render();return;
    }
    if(a.startsWith('answer'))return answer(Number(a.slice(6)));
    if(a.startsWith('replay:')){openHistoryReplay(a.slice(7));render();window.scrollTo(0,0);return;}
    if(a==='histUnlock'||a==='histFree')put('histMode',a==='histUnlock'?'unlockQuiz':'freeQuiz');
    if(['workbook','plan'].includes(a) && ['home','activities','library'].includes(page))studyReturn=page;
    if(['varied','conversation','startText','start','carousel','review'].includes(a))practiceReturn=page==='activities'?'activities':'home';
    if(a==='space'){lakeTrip=null;exploring=false;closePetPanel();spaceTab='room';preview=null;editingDecor=null;spaceNote='';}
    if(['activities','widgets','consults','history','home','library','workbook','themes','settings','appearance','plan','rewards','space','widget','phraseWidget','focus','unlockSettings','sessionSettings'].includes(a))page=a;
    if(a.startsWith('collection:')||a.startsWith('stamp:'))return rewardLock(()=>{
        if(a.startsWith('stamp:'))changeStamp(a.slice(6));
        else{const s=rewardState();s.collection=a.slice(11);put('rewards',s);}
        render();
    });
    if(a.startsWith('week:')){const w=widgetSettings();w.week=a.slice(5);w.mode='week';put('studyWidget',w);updateStudyWidget();page='widget';}
    if(a==='fixWord' && active && active.result){
        const w=widgetSettings();w.fixed=findQ();w.mode='fixed';put('studyWidget',w);updateStudyWidget();
    }
    if(page==='widget' && (a==='previewFlip' || a==='previewNext')){
        if(a==='previewNext'){previewOffset++;previewBack=false;}
        else previewBack=!previewBack;
        refreshWidgetPreview();return;
    }
    if(a==='studyData')page='studyData';
    if(a==='notificationSettings')return phone.notificationSettings();
    if(a==='reminders')page='reminders';
    if(['copyConfirm','copyCancel','copyExport','copyOpen','audioExport','audioOpen'].includes(a))return handleCopy(a);
    if(a==='leaveWidget'){if(phone?.leaveWidget)phone.leaveWidget();else{page='home';render();}return;}
    if(a==='saveTappedPhrase')saveTappedPhrase();
    if(a==='savedPhrases'){widgetNotice='';page='savedPhrases';}
    if(a==='reviewWidgetPhrases')startPhraseReview();
    if(a==='revealPhrase')translationVisible=true;
    if(a==='advancePhrase'){
        reviewPosition++;
        translationVisible=false;
        if(reviewPosition>=phraseReview.length)page='activities';
    }
    if(a==='phraseNext'){phrasePreviewIndex++;render();return;}
    if(a==='phraseWidget')openPhraseEditor();
    if(a.startsWith('phraseTab:')){phraseDraft.mode=a.slice('phraseTab:'.length);phraseFeedback='';render();return;}
    if(a==='phraseApply')return applyPhraseChanges();
    if(a==='phraseTest'){
        phraseFeedback=JSON.stringify(phraseDraft)!==JSON.stringify(phraseSettings())?'Aplique as alterações antes de testar.':
            phone?.testPhraseRotation?.()||'Teste disponível no aplicativo Android.';
        render();return;
    }
    if(a==='pinPhrase'){phone?.pinPhrase?.();return;}
    if(a==='widgetSave')return saveWidgetInput();
    if(a==='petPin'){syncPetWidget(rewardState());phone?.pinPet?.();return;}
    if(a==='petOpen'){if(globalThis.spaceLab)spaceLab.active=false;page='space';handleSpace('space:tab:companion');return;}
    if(a==='widgetPin'){if(saveWidgetInput() && phone && phone.pinWidget)phone.pinWidget();return;}
    if(a==='reading' && phone && phone.openReading && (!locked || active.result)){
        if(locked)put(slot,null);
        phone.openReading(document.documentElement.dataset.theme==='dark',document.documentElement.dataset.season==='aurora'?'#233854':document.documentElement.dataset.season==='hogwarts'?houseColors[preference('house')]:{forest:'#174b42',ocean:'#203f69',plum:'#52304e'}[preference('palette')]);return;
    }
    if(a==='readingLater' && locked && active.result){phone.readingLater();return finish();}
    if(a==='startText')startText();
    if(a==='nextText')return nextTextQuestion();
    if(a==='review')openReviewRound();
    if(a==='advanceReview')return advanceReview();
    if(a==='newList')return switchList('new');
    if(a==='raiseLevel'){
        const p=readPlan(),level=nextLevel(p);
        if(level){put('studyPlan',{...p,level});for(const key of ['variedQuiz','conversationQuiz','unlockQuiz','freeQuiz','wordQuiz'])put(key,null);}
    }
    if(a==='saveFocus')return saveFocus();
    if(a==='saveWorkbook' || a==='useGeneral')return saveWorkbook(a==='saveWorkbook');
    if(a==='savePlan')return savePlan();
    if(a==='carousel')start(true);
    if(a==='varied'||a==='conversation')start(false,[],a);
    if(a==='slide')return slide();
    if(a==='start')start();
    if(a==='next'){const kind=slot==='conversationQuiz'?'conversation':slot==='variedQuiz'?'varied':'';put(slot,null);start(false,[],kind)}
    if(a==='translation'){active.translation=!active.translation;if(active.translation && !active.result){active.usedTranslation=true;if(!active.replayQuestion)updateHistory({help:true});}put(slot,active);}
    if(a==='focusWord'){const term=findQ().en,f=readFocus();if(!f.terms.includes(term))f.terms.push(term);put('studyFocus',f);}
    if(a==='hint'){active.hint=true;if(!active.replayQuestion)updateHistory({help:true});put(slot,active)}
    if(a==='finish')return finish();
    if(a==='skip')return skipUnlockQuestion();
    if(a==='emergency' && locked)return phone.emergency();
    if(a==='setupDirect'){page='unlockSettings';phone.config(true,phone.interval())}
    if(a==='permit')phone.config(true,phone.interval());
    if(a==='activate')phone.activate();
    if(a==='testNext')phone.testNext();
    if(a==='pause')phone.pause();
    render();window.scrollTo(0,0);
});
app.addEventListener('change',e=>{
    if(page==='reminders'&&e.target.dataset.reminder){
        const input=e.target,key=input.dataset.reminder;
        if(!input.value){render();return;}
        if(key==='words'){put('wordReminder',input.checked);syncWordReminder();}
        else{
            let value=Number(input.value);
            if(input.type==='checkbox')value=Number(input.checked);
            if(input.type==='time')value=input.valueAsNumber/60000;
            phone.setReminder(key,value);
        }
        if(input.checked)phone.requestVocabularyNotifications();
        if(input.type==='checkbox')render();
        return;
    }
    if(page==='studyData' && e.target.dataset?.copyGroup){
        const group=e.target.dataset.copyGroup;
        if(e.target.checked)copyGroups.add(group);else copyGroups.delete(group);
        render();return;
    }
    if(page==='workbook'){
        if(e.target.name==='workbookUnit'){
            document.querySelector('#unitCount').textContent=unitCountLabel(document.querySelectorAll('input[name="workbookUnit"]:checked').length);
            document.querySelector('#bookError').textContent='';
        }
        return;
    }
    if(page==='focus'||page==='consults'){
        if(e.target.id==='wordReminder'){put('wordReminder',e.target.checked);if(e.target.checked)phone?.requestVocabularyNotifications?.();syncWordReminder();}
        return;
    }
    if(e.target.id==='showPrizes'){put('showPrizes',e.target.checked);return;}
    if(page==='phraseWidget'){
        const settings=phraseDraft;
        if(e.target.id==='phraseSource'){settings.source=e.target.value;phrasePreviewIndex=0;}
        else if(e.target.id==='phraseHours')settings.hours=Number(e.target.value);
        else if(e.target.id==='phraseAppearance')settings.appearance=e.target.value;
        else if(e.target.id==='phraseBilingual')settings.bilingual=e.target.checked;
        else return;
        phraseFeedback='';render();return;
    }
    if(page==='widget'){
        if(e.target.id==='widgetMode'){previewOffset=0;previewBack=false;refreshWidgetPreview();}
        return;
    }
    if(page==='plan'){
        if(e.target.id==='listChoice')return switchList(e.target.value);
        if(e.target.id==='studyTopic'){
            const personal=e.target.value==='personal';
            document.querySelector('#studyLevel').disabled=personal;
            const format=document.querySelector('#studyFormat');format.disabled=personal;
            if(personal)format.value='words';
        }
        return;
    }
    const key=e.target.name;
    if(page==='themes' && key==='look'){
        const id=e.target.value;
        if(id!=='off' && id!=='aurora' && !Object.prototype.hasOwnProperty.call(preferences.house.options,id))return;
        return rewardLock(()=>{
        const state=rewardState(),simulation=globalThis.spaceLab?.active;
        const wallet=simulation?spaceLab.wallet():state.wallet;
        if(id==='aurora'&&!wallet?.items.includes('winter'))return;
        if(simulation){
            wallet.aurora=id==='aurora';
            if(id!=='aurora')wallet.look=id;
            spaceLab.save(wallet);
        }else if(wallet?.items.includes('winter')){wallet.aurora=id==='aurora';put('rewards',state);}
        if(id!=='aurora'&&!simulation){
            if(id!=='off')put('pref.house',id);
            put('pref.season',id==='off'?'off':'hogwarts');
        }
        render();updateStudyWidget();
        document.querySelector('input[name="look"]:checked')?.focus?.({preventScroll:true});
        });
    }
    if(Object.prototype.hasOwnProperty.call(preferences,key) && Object.prototype.hasOwnProperty.call(preferences[key].options,e.target.value)){
        put('pref.'+key,e.target.value);
        applyAppearance();updateStudyWidget();
        return;
    }
    if(e.target.id==='basicVocabulary'){
        put('basicVocabulary',e.target.checked);
        for(const name of ['variedQuiz','conversationQuiz','freeQuiz','wordQuiz','unlockQuiz','textQuiz','reviewQuiz'])put(name,null);
        updateStudyWidget();render();return;
    }
    if(e.target.id==='rule')put('strict',e.target.value==='strict');
    else if(phone)phone.config(document.querySelector('#trigger').value==='direct',Number(document.querySelector('#interval').value));
    render();
});
if(window.addEventListener)window.addEventListener('focus',()=>{if(page==='home')render();});
app.addEventListener('input',e=>{
    if(page==='phraseWidget' && e.target.id==='phraseText'){
        phraseDraft.text=e.target.value;
        document.querySelector('#phrasePreviewText').textContent=e.target.value||'Seu texto aparece aqui.';
        phraseFeedback='';
        document.querySelector('#phraseStatus').textContent='';
    }
});
app.addEventListener('input',e=>{if(page==='widget' && e.target.id==='widgetNote')refreshWidgetPreview();});
if(window.matchMedia){const media=window.matchMedia('(prefers-color-scheme: dark)');media.addListener(applyAppearance);}
let swipeOrigin=null;
app.addEventListener('touchstart',e=>{
    swipeOrigin=canSlide() && e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,id:active.id}:null;
},{passive:true});
app.addEventListener('touchcancel',()=>{swipeOrigin=null;});
app.addEventListener('touchend',e=>{
    const from=swipeOrigin;swipeOrigin=null;
    if(!from || !canSlide() || active.id!==from.id)return;
    const dx=from.x-e.changedTouches[0].clientX,dy=from.y-e.changedTouches[0].clientY;
    if(dx>48 && dx>Math.abs(dy)*1.5)slide();
},{passive:true});
if(window.addEventListener)window.addEventListener('storage',e=>{
    if(e.key==='workbook'){
        if(page==='quiz'){if(locked)start();else{active=null;page='home';}}
        if(page!=='plan' && page!=='focus' && page!=='workbook')render();
    }
    if(!locked && e.key==='rewards' && (page==='home'||page==='rewards'||(page==='space'&&!preview&&!editingDecor)))render();
});
let observed='';
if(phone)setInterval(()=>{
    if(locked){if(!phone.running())phone.done();return}
    if(document.hidden || !['unlockSettings','settings','home'].includes(page))return;
    const signature=[phone.running(),phone.overlay(),phone.direct(),phone.interval(),phone.lastSeen(),phone.diagnostic()].join();
    if(signature!==observed){observed=signature;if(page==='unlockSettings'||page==='settings'||page==='home')render()}
},600);
if(!locked){
    const selection=phone?.widgetSelection?.();
    if(selection)openWidgetSelection(selection);
    else if(phone?.openedPhrase?.())page='phraseWidget';
}
if(!locked && phone && phone.fromWidget && phone.fromWidget()){
    const w=widgetSettings();
    if(w.mode==='difficult' && (dueErrors().length || get('reviewQuiz',null)))openReviewRound();
    else if(w.mode==='week')page='rewards';
    else{
        let q;
        if(w.mode==='fixed' && w.fixed && inWorkbookScope(w.fixed))q=w.fixed;
        if(w.mode==='cards' && phone.widgetWord){
            const id=phone.widgetWord();
            q=availableWords(readPlan()).find(word=>word.id===id);
        }
        if(q){
            slot='widgetQuiz';active={...nextQuestion([q],stat(),Date.now()),widgetQuestion:q,seen:[],limit:1};
            logSelection();put(slot,active);page='quiz';
        }else page='widget';
    }
}
if(!locked&&phone?.fromPet?.()){
    if(globalThis.spaceLab)spaceLab.active=widgetPet(rewardState()).simulated;
    page='space';spaceTab='companion';
}
syncPetWidget(rewardState());
render();
if(!locked && phone?.openVocabularyList?.()){page='consults';render();}
if(!locked&&phone?.reminderOptions){
    syncWordReminder();
    syncReminderState();
    const target=phone.reminderTarget();
    if(target==='review'&&dueErrors().length){openReviewRound();render();}
    else if(target==='pet'||target==='expiry'){
        if(globalThis.spaceLab)spaceLab.active=false;
        page='space';spaceTab=target==='pet'?'companion':'room';render();
        if(target==='expiry')handleSpace('space:pickScene');
    }else if(target==='idle'){page='activities';render();}
    document.addEventListener('visibilitychange',()=>{
        if(!document.hidden&&(page==='reminders'||page==='consults'))render();
    });
}
installLookup(app);
if(locked)phone.ready();else updateStudyWidget();
