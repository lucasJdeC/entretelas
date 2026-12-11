const levels={all:'Todos os níveis',basic:'Iniciante',middle:'Intermediário',higher:'Avançado'};
const topics={all:'Todos os temas',life:'Dia a dia',trip:'Viagens',work:'Trabalho e estudo',personal:'Minha lista'};
const wordGroups=[
 ['life','basic','bread=pão|milk=leite|chair=cadeira|apple=maçã|window=janela|key=chave'],
 ['life','middle','cupboard=armário|receipt=recibo|laundry=roupa para lavar|neighborhood=bairro|shelf=prateleira|drawer=gaveta'],
 ['life','higher','upkeep=manutenção|clutter=bagunça acumulada|thrift=frugalidade|keepsake=lembrança afetiva|heirloom=relíquia de família|household=unidade familiar'],
 ['trip','basic','ticket=bilhete|map=mapa|train=trem|hotel=hotel|beach=praia|bus=ônibus'],
 ['trip','middle','luggage=bagagem|platform=plataforma|departure=partida|border=fronteira|fare=tarifa|landmark=ponto de referência'],
 ['trip','higher','layover=escala entre voos|detour=desvio de rota|stopover=parada prolongada|customs=alfândega|overbooking=excesso de reservas|reimbursement=reembolso de despesas'],
 ['work','basic','desk=escrivaninha|book=livro|pen=caneta|school=escola|office=escritório|team=equipe'],
 ['work','middle','deadline=prazo final|schedule=cronograma|feedback=retorno sobre o desempenho|workshop=oficina prática|budget=orçamento|draft=rascunho'],
 ['work','higher','shortfall=déficit|turnover=rotatividade|procurement=aquisição de insumos|tenure=permanência no cargo|milestone=marco de um projeto|trade-off=escolha entre vantagens conflitantes']
];
const vocabulary=wordGroups.flatMap(([topic,level,rows])=>rows.split('|').map(pair=>{
    const [en,pt]=pair.split('=');return {en,pt,topic,level};
}));
const examples=Object.fromEntries(`bread|We need more bread.|Precisamos de mais pão.
milk|I take milk in my coffee.|Tomo café com leite.
chair|Pull up a chair.|Puxe uma cadeira.
apple|I packed an apple for lunch.|Levei uma maçã para o almoço.
window|Could you open the window?|Você pode abrir a janela?
key|Here's your room key.|Aqui está a chave do seu quarto.
cupboard|The plates are in the cupboard.|Os pratos estão no armário.
receipt|Keep the receipt for the return.|Guarde o recibo para a devolução.
laundry|I do the laundry on Sundays.|Lavo a roupa aos domingos.
neighborhood|It's a quiet neighborhood.|É um bairro tranquilo.
shelf|Put the jar on the top shelf.|Coloque o pote na prateleira de cima.
drawer|The spoons are in the drawer.|As colheres estão na gaveta.
upkeep|The upkeep of this house is expensive.|A manutenção desta casa é cara.
clutter|Let's clear the clutter off the table.|Vamos tirar a bagunça acumulada da mesa.
thrift|Thrift helped her save for the trip.|A frugalidade ajudou a economizar para a viagem.
keepsake|This shell is a keepsake from our trip.|Esta concha é uma lembrança da nossa viagem.
heirloom|That ring is a family heirloom.|Aquele anel é uma relíquia de família.
household|Everyone in our household cooks.|Todos na nossa casa cozinham.
ticket|I bought a ticket to London.|Comprei um bilhete para Londres.
map|Show me the station on the map.|Mostre a estação no mapa.
train|The train leaves at six.|O trem parte às seis.
hotel|Our hotel is near the station.|Nosso hotel fica perto da estação.
beach|We walked to the beach.|Fomos a pé até a praia.
bus|This bus goes downtown.|Este ônibus vai para o centro.
luggage|Where can I leave my luggage?|Onde posso deixar minha bagagem?
platform|The train leaves from platform two.|O trem parte da plataforma dois.
departure|Please arrive an hour before departure.|Chegue uma hora antes da partida.
border|We crossed the border by train.|Cruzamos a fronteira de trem.
fare|The fare includes one bag.|A tarifa inclui uma mala.
landmark|The tower is a local landmark.|A torre é um ponto de referência local.
layover|We have a short layover in Lima.|Temos uma escala curta em Lima.
detour|A detour added an hour to the trip.|Um desvio acrescentou uma hora à viagem.
stopover|Our stopover lasted two nights.|Nossa parada entre voos durou duas noites.
customs|We went through customs at the airport.|Passamos pela alfândega no aeroporto.
overbooking|Overbooking left two passengers without seats.|O excesso de reservas deixou dois passageiros sem assento.
reimbursement|Keep your receipts for reimbursement.|Guarde os recibos para o reembolso.
desk|I left a note on your desk.|Deixei um bilhete na sua escrivaninha.
book|Open your book to page ten.|Abra seu livro na página dez.
pen|May I borrow your pen?|Posso pegar sua caneta emprestada?
school|We walk to school together.|Vamos juntos a pé para a escola.
office|I'll be at the office this afternoon.|Estarei no escritório hoje à tarde.
team|Our team meets every Friday.|Nossa equipe se reúne toda sexta-feira.
deadline|The deadline is next Monday.|O prazo final é na próxima segunda-feira.
schedule|Can we change the schedule?|Podemos mudar o cronograma?
feedback|I asked for feedback on my report.|Pedi uma avaliação do meu relatório.
workshop|We practiced writing at the workshop.|Praticamos escrita na oficina.
budget|This project is within budget.|Este projeto está dentro do orçamento.
draft|I'll send a draft this afternoon.|Enviarei um rascunho hoje à tarde.
shortfall|We found a shortfall in the budget.|Encontramos um déficit no orçamento.
turnover|Staff turnover fell this year.|A rotatividade da equipe caiu neste ano.
procurement|She manages procurement for the hospital.|Ela gerencia as compras do hospital.
tenure|Sales doubled during her tenure.|As vendas dobraram durante sua permanência no cargo.
milestone|The first delivery was a milestone.|A primeira entrega foi um marco.
trade-off|There's a trade-off between speed and cost.|Ganhar velocidade tem um custo.`.split('\n').map(line=>{
    const [key,en,pt]=line.split('|');return [key,{en,pt}];
}));
function wordExample(q){
    if(q.example)return {en:q.example,pt:''};
    const known=vocabulary.find(w=>w.en.toLowerCase()===q.en.toLowerCase() && w.pt.toLowerCase()===q.pt.toLowerCase());
    return known?examples[known.en]:null;
}
// Within each topic, mark expressions needing idioms, phrasal verbs or more complex structures.
const intermediateByTopic=['','03','023','3','13','1','13','','3','123','13','23','023','1','01','23','03','023','13','23','23','23','23','023','13'];
for(const q of deck){
    const [g,i]=q.concept.split('-').map(Number);
    q.topic=[8,9,10,11,22,23].includes(g)?'trip':[12,13,14,20].includes(g)?'work':'life';
    q.level=intermediateByTopic[g].includes(String(i))?'middle':'basic';
}
// Extend the upper level with context-rich expressions in each study topic.
for(const [topic,theme,pairs] of [
    ['life','Decisões do cotidiano',["It slipped my mind.=Acabei me esquecendo.=slipped","We take clean water for granted.=Damos a água limpa por garantida.=granted","I'm trying to make ends meet.=Estou tentando fechar as contas.=ends","That rings a bell.=Isso me soa familiar.=bell"]],
    ['trip','Mudanças de itinerário',["We were bumped off the flight.=Ficamos sem lugar no voo por excesso de reservas.=bumped","The fare is subject to change.=A tarifa está sujeita a alteração.=subject","Our connection fell through.=Nossa conexão acabou não dando certo.=through","We had to retrace our steps.=Tivemos que refazer o caminho de volta.=retrace"]],
    ['work','Negociação',["Let's weigh the trade-offs.=Vamos ponderar as vantagens e desvantagens.=weigh","We need to iron out the details.=Precisamos acertar os detalhes.=iron","The proposal hinges on funding.=A proposta depende do financiamento.=hinges","There's little room for leverage.=Há pouca margem de negociação.=leverage"]]
]){
    const rows=pairs.map(s=>s.split('='));
    rows.forEach(([en,pt,gap],i)=>[0,1,2].forEach(dir=>{
        const concept='advanced-'+topic+'-'+i;
        deck.push({id:concept+'-'+dir,concept,en,pt,dir,topic,theme,level:'higher',
            prompt:dir===0?en:dir===1?pt:en.replace(gap,'_____'),
            answer:dir===0?pt:dir===1?en:gap,options:rows.map(row=>row[dir===0?1:dir===1?0:2])});
    }));
}
function escapeText(value){
    return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function parseWordList(text){
    const words=[],seen=new Set();
    for(const [i,line] of text.split(/\r?\n/).entries()){
        if(!line.trim())continue;
        const pair=line.split('=').map(t=>t.trim());
        if((pair.length!==2 && pair.length!==3) || pair.slice(0,2).some(t=>!t || t.length>100) || (pair[2]||'').length>220)throw Error('Linha '+(i+1)+': use inglês = português, com até 100 caracteres por campo.');
        const key=pair[0].toLocaleLowerCase('en');
        if(seen.has(key))throw Error('Linha '+(i+1)+': esta palavra já está na lista.');
        seen.add(key);words.push({en:pair[0],pt:pair[1],topic:'personal',level:'personal',...(pair[2]?{example:pair[2]}:{})});
    }
    if(words.length>200)throw Error('Use até 200 pares por lista.');
    return words;
}
function readPlan(){
    const p=get('studyPlan',{topic:'all',level:'all'});
    const lists=p.lists && p.lists.length?p.lists:[{id:'first',name:'Minha lista',words:p.words||[]}];
    const chosen=lists.find(list=>list.id===p.listId)||lists[0];
    return {...p,lists,listId:chosen.id,words:chosen.words};
}
function studyTitle(p){
    if(p.topic==='personal')return p.lists.find(list=>list.id===p.listId).name;
    return {all:'Seu inglês de hoje',life:'Inglês do dia a dia',trip:'Inglês para viagens',work:'Inglês para trabalho e estudo'}[p.topic];
}
function nextLevel(p){
    const next={basic:'middle',middle:'higher'}[p.level];
    if(!next || p.topic==='personal')return null;
    const entries=Object.values(stat()).filter(s=>s.level===p.level && (p.topic==='all'||s.topic===p.topic) && s.soloDays);
    const days=new Set(entries.flatMap(s=>s.soloDays));
    return entries.length>=5 && days.size>=2?next:null;
}
function formatList(words){return words.map(w=>[w.en,w.pt,w.example].filter(Boolean).join(' = ')).join('\n');}
let draftLists=[],editingList='';
function openLists(){
    const p=readPlan();
    draftLists=p.lists.map(l=>({id:l.id,name:l.name,text:formatList(l.words)}));
    editingList=p.listId;
}
function rememberList(){
    const draft=draftLists.find(l=>l.id===editingList);
    draft.name=document.querySelector('#listName').value.trim();
    draft.text=document.querySelector('#ownWords').value;
}
function listOptions(){return draftLists.map(l=>'<option value="'+escapeText(l.id)+'" '+(editingList===l.id?'selected':'')+'>'+escapeText(l.name||'Sem nome')+'</option>').join('');}
function switchList(id){
    rememberList();
    if(id==='new'){
        id='list-'+Date.now().toString(36);
        draftLists.push({id,name:'Lista '+(draftLists.length+1),text:''});
    }
    editingList=id;
    const l=draftLists.find(l=>l.id===id);
    document.querySelector('#listChoice').innerHTML=listOptions();
    document.querySelector('#listName').value=l.name;
    document.querySelector('#ownWords').value=l.text;
    document.querySelector('#planError').textContent='';
}
function packLists(){
    rememberList();
    const names=new Set();
    return draftLists.map(l=>{
        if(!l.name || l.name.length>60)throw Error('Dê a cada lista um nome de até 60 caracteres.');
        if(names.has(l.name.toLowerCase()))throw Error('Escolha nomes diferentes para suas listas.');
        names.add(l.name.toLowerCase());
        try{return {id:l.id,name:l.name,words:parseWordList(l.text)};}
        catch(err){throw Error(l.name+' · '+err.message);}
    });
}
function fitsPlan(q,plan){return (plan.topic==='all'||plan.topic===q.topic) && (plan.level==='all'||plan.level===q.level);}
function wordQuestions(plan){
    const personal=plan.topic==='personal';
    const words=personal?plan.words:vocabulary.filter(q=>fitsPlan(q,plan));
    return words.map(w=>{
        const concept=(personal?'own:':'word:')+w.en.toLowerCase()+'='+w.pt.toLowerCase();
        const other=[...words,...vocabulary].filter(v=>v.en.toLowerCase()!==w.en.toLowerCase());
        const seen=new Set([w.pt.toLowerCase()]),choices=[w.pt];
        for(const v of other){if(!seen.has(v.pt.toLowerCase())){seen.add(v.pt.toLowerCase());choices.push(v.pt);}if(choices.length===4)break;}
        return {...w,id:concept,concept,dir:0,theme:topics[w.topic],prompt:w.en,answer:w.pt,options:choices,word:true};
    });
}
function selectOptions(options,value){
    return Object.entries(options).map(([key,label])=>'<option value="'+key+'" '+(key===value?'selected':'')+'>'+label+'</option>').join('');
}
function planPage(){
    const p=readPlan();
    openLists();
    const draft=draftLists.find(l=>l.id===editingList);
    const book=workbookSettings();
    return '<h1>Meu estudo</h1><div class="card"><label for="studyTopic">O que quero estudar</label><select id="studyTopic">'+selectOptions(topics,p.topic)+'</select><label for="studyLevel">Meu nível</label><select id="studyLevel" '+(p.topic==='personal'?'disabled':'')+'>'+selectOptions(levels,p.level)+'</select><label for="studyFormat">Como quero praticar</label><select id="studyFormat" '+(p.topic==='personal'?'disabled':'')+'>'+selectOptions(preferences.format.options,p.topic==='personal'?'words':preference('format'))+'</select><p class="sub">Variado alterna palavras, traduções, lacunas e situações nos novos desafios, inclusive ao desbloquear.</p><label for="listChoice">Lista pessoal para praticar</label><select id="listChoice">'+listOptions()+'</select>'+btn('Criar outra lista','newList','link')+'<label for="listName">Nome da lista</label><input id="listName" maxlength="60" value="'+escapeText(draft.name)+'"><label for="ownWords">Meu vocabulário</label><p class="sub">Use inglês = português. Para incluir um exemplo, acrescente = frase em inglês. Escolha “Minha lista” como tema para praticar a lista selecionada.</p><textarea id="ownWords" maxlength="40500" rows="4" placeholder="bread = pão&#10;boarding pass = cartão de embarque">'+escapeText(draft.text)+'</textarea><p id="planError" role="alert"></p>'+btn('Salvar plano','savePlan')+'</div>';
}
function savePlan(){
    const field=id=>document.querySelector('#'+id);
    try{
        const lists=packLists(),words=lists.find(l=>l.id===editingList).words,topic=field('studyTopic').value,level=field('studyLevel').value;
        if(topic==='personal' && !words.length)throw Error('Adicione ao menos um par para praticar com sua lista.');
        const plan={topic,level,words,lists,listId:editingList};
        const format=topic==='personal'?'words':field('studyFormat').value;
        if(JSON.stringify(plan)!==JSON.stringify(readPlan()) || format!==preference('format')){
            put('studyPlan',plan);put('pref.format',format);
            for(const key of ['variedQuiz','conversationQuiz','freeQuiz','wordQuiz','unlockQuiz'])put(key,null);
        }
        const book=workbookSettings();
        if(book.enabled)storeWorkbook(false,book.units);
        updateStudyWidget();
        page=studyReturn;render();window.scrollTo(0,0);
    }catch(err){field('planError').textContent=err.message;}
}
const situations={
    '0-2':"The butter is out of reach at dinner. Ask someone to pass it.",
    '4-0':"Someone has left the door open. Let them know.",
    '1-3':"You have finished eating at a restaurant. Ask the waiter to bring the bill.",
    '4-1':"The window will not open when you try it. Explain the problem.",
    '8-0':"A visitor needs to turn left at the corner. Give directions.",
    '10-2':"Hand your passport to the officer at immigration.",
    '9-2':"You reached the stop after the bus left. Explain what happened.",
    '11-3':"Find out when you have to leave your hotel room.",
    '13-0':"Ask a student to open their notebook.",
    '12-1':"A colleague asks when the nine o'clock meeting begins. Answer them.",
    '12-2':"Your team met the deadline. Give your manager the news.",
    '14-1':"You hear a new word and want to write it down. Ask for the letters.",
    'advanced-life-0':"You forgot an appointment. Explain what happened informally.",
    'advanced-life-2':"Your salary barely covers the bills. Describe your situation.",
    'advanced-trip-0':"The airline sold too many seats and you could not board. Explain what happened.",
    'advanced-trip-3':"The trail ended and you had to go back the way you came. Describe what you did.",
    'advanced-work-1':"There are a few details to settle before you sign. Explain the next step.",
    'advanced-work-2':"The proposal can only go ahead if it gets funding. Explain the connection."
};
const scenarios=deck.filter(q=>q.dir===1 && situations[q.concept]).map(q=>({
    ...q,id:'scene:'+q.concept,dir:3,prompt:situations[q.concept]
}));
function normalizeTerm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
const priorityTopics={
    comidas:['alimentacao','comida','comidas','food','alimentos','cafe da manha','no restaurante','na cozinha','bread','milk','apple'],
    transporte:['transport','transporte','onibus','no onibus','no aeroporto','direcoes','train','bus','ticket','platform','fare','departure','layover']
};
function readFocus(){return get('studyFocus',{terms:[],listId:''});}
function focusWords(plan=readPlan(),focus=readFocus()){
    const list=plan.lists.find(l=>l.id===focus.listId);
    return list?wordQuestions({...plan,topic:'personal',words:list.words}):[];
}
function matchesFocus(q,focus=readFocus(),plan=readPlan()){
    const list=plan.lists.find(l=>l.id===focus.listId);
    const keys=focus.terms.map(normalizeTerm).filter(Boolean);
    if(list)for(const w of list.words)keys.push(normalizeTerm(w.en));
    if(!keys.length)return false;
    const corpus=' '+[q.en,q.pt,q.theme].map(normalizeTerm).join(' ')+' ';
    const matches=term=>term && corpus.includes(' '+term+' ');
    return keys.some(key=>matches(key)||Object.values(priorityTopics).some(group=>group.includes(key) && group.some(matches)));
}
function focusPage(){
    const p=readPlan(),f=readFocus();
    const lists=p.lists.filter(l=>l.words.length);
    return '<h2>Quero praticar mais</h2><p class="sub">Dê mais espaço às palavras que costuma confundir. Elas revezam com o restante do plano.</p><section class="card"><label for="focusTerms">Palavras ou temas</label><textarea rows="3" maxlength="1000" id="focusTerms" placeholder="borrow, bread, comidas, transporte">'+escapeText(f.terms.join(', '))+'</textarea><p class="sub">Separe por vírgula. Buscamos termos nas expressões e nos temas disponíveis.</p><label for="focusList">Incluir o vocabulário de uma lista</label><select id="focusList"><option value="">Nenhuma lista</option>'+lists.map(l=>'<option value="'+escapeText(l.id)+'" '+(l.id===f.listId?'selected':'')+'>'+escapeText(l.name)+'</option>').join('')+'</select><p class="sub">Basta escrever a palavra em inglês. Você pode salvar palavras que ainda não estão no plano.</p>'+btn('Salvar prioridades','saveFocus')+'<p role="status" id="focusStatus"></p></section>';
}
function saveFocus(){
    const terms=[...new Set(document.querySelector('#focusTerms').value.split(/[,;\n]/).map(t=>t.trim()).filter(Boolean))];
    const f={terms,listId:document.querySelector('#focusList').value};
    put('studyFocus',f);
    if(widgetSettings().mode==='cards')updateStudyWidget();
    const p=readPlan(),catalog=[...deck,...scenarios,...wordQuestions(p)].filter(q=>p.topic==='personal'?q.word:fitsPlan(q,p));
    const book=workbookSettings();
    const eligible=book.enabled?workbookItems(book.units):[...catalog,...focusWords(p,f)];
    const otherUnits=book.enabled?workbookUnits.filter(u=>!book.units.includes(u.id)):[];
    const status=document.querySelector('#focusStatus');
    status.textContent=terms.map(term=>{
        const target={terms:[term],listId:''};
        const card=eligible.some(q=>q.word && normalizeTerm(q.en)===normalizeTerm(term));
        const context=eligible.some(q=>matchesFocus(q,target,p));
        const elsewhere=!card && !context && otherUnits.find(u=>unitDeck(u.id).some(q=>q.word && normalizeTerm(q.en)===normalizeTerm(term)));
        return term+' — '+(card?'disponível para praticar':context?'disponível em contexto':elsewhere?'disponível na unidade '+elsewhere.id+' · '+elsewhere.title:'salva, aguardando conteúdo no plano');
    }).join(' · ') || 'Prioridades salvas.';
}
