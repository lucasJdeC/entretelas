const goods={
    pet:{name:'Hipogrifo',price:4000,category:4,text:'Inclui o Refúgio das Nuvens, um viveiro permanente para cumprimentar seu hipogrifo e voar com ele.'},
    winter:{name:'Aurora de Inverno',price:1500,category:7,text:'Um tema permanente para o aplicativo e os desafios, com céu polar, pinheiros e detalhes em ametista.'},
    bed:{name:'Caminha de linho',price:220,place:'Chão',scene:'room',text:'Uma almofada acolchoada para o descanso do seu companheiro.'},
    mug:{name:'Caneca de cerâmica',price:90,place:'Acessório',text:'Uma caneca esmaltada para a mesa ou para o balcão.'},
    flowers:{name:'Vaso de flores',price:140,place:'Janela',text:'Um pequeno arranjo para a janela.'},
    reading:{name:'Luminária de leitura',price:160,place:'Mesa',scene:'room',text:'Luz articulada para a escrivaninha.'},
    board:{name:'Mural de estudos',price:180,place:'Entrada',scene:'room',text:'Um mural de cortiça para as anotações.'},
    pastry:{name:'Vitrine de doces',price:280,place:'Mesa',scene:'cafe',text:'Uma vitrine de vidro com doces para o balcão.'},
    chalk:{name:'Lousa do cardápio',price:200,place:'Entrada',scene:'cafe',text:'Exibe a bebida escolhida para o período.'},
    dog:{name:'Shih Tzu',price:450,scene:'room',text:'Um companheiro para o quarto. Dê um nome e alimente-o para aumentar o vínculo.'},
    lamp:{name:'Luminária de latão',price:80,place:'Mesa',text:'Uma luz quente para a escrivaninha ou o balcão.'},
    plant:{name:'Samambaia em vaso',price:80,place:'Janela',text:'Folhagem verde junto à janela dos dois cenários.'},
    sign:{name:'Placa entalhada',price:80,place:'Entrada',text:'Uma placa de boas-vindas para a entrada.'},
    cafe:{name:'Cafeteria',price:600,text:'Dê um nome ao seu café e escolha a bebida. Inclui 10 dias aberto.'}
};
const scenes={room:'Quarto de estudo',cafe:'Cafeteria',garden:'Jardim',loft:'Apartamento moderno',cabin:'Cabana na montanha'};
const fees={garden:40,cabin:60};
const newScenes=['garden','loft','cabin'];
const bondLevels=[[0,'Conhecendo'],[3,'Amiguinho'],[7,'Companheiro'],[15,'Melhor amigo'],[30,'Inseparável'],[60,'Grande amizade'],[100,'Companheiro lendário']];
const shopTabs=['Destaques','Ambientes','Decoração','Móveis','Companheiros','Acessórios','Minha coleção','Temas'];
let shopTab=0,exploring=false,petGame=null;
const furnishings=[
    ['Vaso de barro','Vase'],['Pilha de livros','Books'],['Vela','Candle'],['Vaso azul','Blue pot'],['Cesto','Basket'],
    ['Porta-retrato','Photo frame'],['Globo','Globe'],['Lanterna','Lantern'],['Suculenta','Succulent'],['Relógio','Clock'],
    ['Casinha','Doghouse'],['Bebedouro de aves','Birdbath'],['Regador','Watering can'],['Roseira','Rose bush'],['Gnomo','Gnome'],
    ['Televisão','Television'],['Luminária de piso','Floor lamp'],['Tela abstrata','Painting'],['Toca-discos','Record player'],['Escultura','Sculpture'],
    ['Lenha','Firewood'],['Manta','Blanket'],['Globo de neve','Snow globe'],['Pinheiro','Pine tree'],['Esquis','Skis'],
    ['Banco de carvalho','Oak bench'],['Banco de ferro','Iron bench'],['Poltrona mostarda','Armchair'],['Mesa de centro','Coffee table'],
    ['Poltrona azul','Blue armchair'],['Banqueta','Stool'],['Baú','Chest'],['Pufe','Ottoman']
];
newScenes.forEach((id,i)=>{
    goods[id]={name:scenes[id],price:[850,1200,1800][i],category:1,text:fees[id]?'Inclui 10 dias. Renovação manual por '+fees[id]+' pontos a cada 10 dias.':'Acesso permanente.'};
});
furnishings.forEach(([name,en],i)=>{
    const furniture=i>=25;
    const scene=furniture?['garden','garden','loft','loft','loft','cabin','cabin','cabin'][i-25]:i>=10?newScenes[Math.floor((i-10)/5)]:null;
    const place=furniture?'Móvel':i>=10?(i%5<2&&i!==16?'Fundo':'Lateral'):i%2?'Detalhe':'Enfeite';
    goods['piece'+i]={name,en,scene,place,price:furniture?300+(i-25)*35:100+i*7,category:furniture?3:2,text:en+' · '+name};
});
const gear={
    scarf:['Bandana',120,'wear'],collar:['Coleira personalizada',150,'wear'],ball:['Bolinha azul',180,'toy'],bone:['Ossinho',200,'toy'],
    pillow:['Caminha de luxo',350,'pillow'],knit:['Suéter',400,'wear'],santa:['Roupa natalina',600,'wear'],mage:['Traje de magia',900,'wear']
};
for(const [id,[name,price,type]] of Object.entries(gear))goods[id]={name,price,type,category:5,text:'Para o Shih Tzu · '+name};
const artFile=id=>['bone','pillow'].includes(id)?'space_'+id+'.svg':'space_'+id+'.png';
function expandWallet(w){
    for(const id of newScenes)w.decor[id]??=[];
    w.expiry??={};
    w.gear??={};
    return w;
}
function availableScene(w,id){
    return !fees[id]||w.expiry[id]>Date.now();
}
function lightPeriod(){
    const hour=globalThis.spaceLab?.active&&spaceLab.hour!=null?spaceLab.hour:new Date().getHours();
    if(hour>=5&&hour<8)return 'dawn';
    if(hour>=8&&hour<17)return 'day';
    return hour>=17&&hour<19?'sunset':'night';
}
function canBuy(w,g){
    if(g.type)return w.items.includes('dog');
    return !g.scene||g.scene==='room'||w.items.includes(g.scene);
}
function catalogCategory(id){
    return goods[id].category||({dog:4,cafe:1})[id]||2;
}
function shopProducts(w){
    const ids=Object.keys(goods).filter(id=>shopTab===0?['pet','winter','dog','garden','cafe','loft','cabin','bed','scarf','piece10'].includes(id):shopTab===6?w.items.includes(id):catalogCategory(id)===shopTab);
    return '<div class="catalog-tabs">'+shopTabs.map((label,index)=>choice(label,'catalog:'+index,index===shopTab)).join('')+'</div>'+
        (ids.length?'<div class="shop-grid">'+ids.map(id=>{
            const g=goods[id],where=id==='pet'?'Companheiro e viveiro':id==='winter'?'Tema do app':g.type?'Shih Tzu':g.scene?scenes[g.scene]:g.category===1||id==='cafe'?'Ambiente':g.en?'Todos os ambientes':locationLabel(g);
            return '<button class="shop-item" data-act="space:preview:'+id+'"><img src="'+asset(id)+'" alt=""><strong>'+g.name+'</strong><small>'+where+' · '+(w.items.includes(id)?'Na coleção':g.price+' pts')+'</small></button>';
        }).join('')+'</div>':'<p>Seus resgates aparecerão aqui.</p>');
}
function extraPreview(w){
    const {key,renew,until}=preview,g=goods[key],owned=w.items.includes(key),price=renew?fees[key]:g.price;
    const scene=g.scene||w.scene;
    let art;
    if(key==='pet')art=roostArt('stand');
    else if(key==='winter')art='<div class="aurora-preview"><small>Prévia do tema</small><h2>Under the northern lights.</h2></div>';
    else if(newScenes.includes(key))art=sceneArt(key,w.decor[key],w);
    else if(g.type)art='<div class="gear-preview"><img src="'+asset(key)+'" alt=""></div>';
    else art=sceneArt(scene,withItem(w.decor[scene],key),w);
    let action='';
    if(owned&&key==='pet')action=btn('Visitar o refúgio','space:tab:roost');
    else if(owned&&key==='winter')action=btn('Escolher em Aparência','themes');
    else if(owned&&g.place)action=btn('Experimentar no cenário','space:placeTry:'+key);
    else if(owned&&!renew)action=g.type?btn('Usar no companheiro','space:equip:'+key):btn('Abrir ambiente','space:scene:'+(g.scene|| (newScenes.includes(key)?key:scene)));
    else if(!canBuy(w,g))action='<p>Resgate primeiro '+(g.type?'o Shih Tzu':scenes[g.scene])+'.</p>';
    else action=w.balance>=price?btn('Confirmar · '+price+' pts','space:confirm'):'<p>Faltam '+(price-w.balance)+' pts.</p>';
    return btn('‹ Voltar','space:cancel','link')+'<h2>'+g.name+'</h2>'+art+'<p>'+g.text+'</p>'+
        (fees[key]&&(!owned||renew)?'<p>Acesso até '+when(until)+'</p>':'')+action+
        (!owned?btn(w.goal===key?'Remover objetivo':'Definir como objetivo','space:goal:'+key,'secondary'):'');
}
function buyExtra(w,p){
    const id=p.key,g=goods[id],price=p.renew?fees[id]:g.price;
    if(w.balance!==p.balance||w.balance<price||!canBuy(w,g)||w.items.includes(id)!==p.renew||p.oldExpiry!==w.expiry[id])return false;
    if(!p.renew)w.items.push(id);
    if(fees[id])w.expiry[id]=p.until;
    if(w.goal===id)w.goal='';
    if(newScenes.includes(id))w.scene=id;
    if(g.scene)w.scene=g.scene;
    if(g.type)w.gear[g.type]=id;
    logPoints(w,-price,(p.renew?'Renovação · ':'')+g.name);
    return true;
}
const decorIds=Object.keys(goods).filter(id=>goods[id].place);
const fits=(id,scene)=>decorIds.includes(id)&&(goods[id].en||!newScenes.includes(scene))&&(!goods[id].scene||goods[id].scene===scene);
const withItem=(items,id)=>[...items.filter(other=>goods[other].place!==goods[id].place),id];
const asset=id=>id==='pet'?'hippo_stand.png':id==='winter'?'aurora.jpg':newScenes.includes(id)?'space_'+id+'.jpg':goods[id]?.category?artFile(id):'space_'+id+(id==='cafe'?'.jpg':['lamp','plant','sign','dog'].includes(id)?'.png':'.svg');
const locationLabel=g=>g.scene==='room'?'Quarto':g.scene==='cafe'||g===goods.cafe?'Cafeteria':'Ambos';
const emptyCare=()=>({name:'Pingo',bond:0,food:0,earned:'',fed:''});
let draftInterior,draftBed,decorQuote=null,decorScene,decorPlace='',decorTab='objects',petPanel='';
function earnPortion(w,date){
    if(!w.items.includes('dog'))return;
    const care=w.care||(w.care=emptyCare());
    if(care.earned!==date){care.earned=date;care.food++;}
}
const drinks={coffee:['Café','Coffee','☕'],tea:['Chá','Tea','🍵'],chocolate:['Chocolate quente','Hot chocolate','☕']};
const goals=goods;
const landmarks=[['lake','Lago'],['tower','Torre'],['mountain','Montanha']];
let flight=null,roostPose='stand';
let lakeTrip=null;
function roostArt(pose){
    return '<div class="roost-art"><img class="hippogriff '+pose+'" src="hippo_'+pose+'.png" alt="Hipogrifo no Refúgio das Nuvens"></div>';
}
const towerTargets={left:'A · Janela esquerda',right:'B · Janela direita',bell:'C · Sino'};
const postcards={
    lake:{name:'Lago',image:'lake_landed.jpg',caption:'We landed by the lake.'},
    tower:{name:'Torre',image:'tower_postal.jpg',caption:'We landed at the tower.'}
};
function postcardHTML(place){
    const card=postcards[place];
    return '<figure class="lake-postcard"><img src="'+card.image+'" alt="Hipogrifo no destino '+card.name+'"><figcaption><small>Refúgio das Nuvens · '+card.name+'</small><p lang="en">'+card.caption+'</p></figcaption></figure>'+btn('Ver galeria','space:gallery:list');
}
function galleryHTML(care){
    return '<div class="postal-grid">'+Object.entries(postcards).map(([id,card])=>{
        if(!care[id+'Postcard'])return '<div class="postal-empty">'+card.name+'<small>Complete o voo para guardar.</small></div>';
        return '<button class="postal-thumb" data-act="space:gallery:'+id+'"><img src="'+card.image+'" alt=""><strong>'+card.name+'</strong></button>';
    }).join('')+'</div>';
}
function towerHTML(trip){
    const bell=trip.target==='bell',done=trip.stage==='towerArrived';
    const controls=Object.entries(towerTargets);
    return '<div class="tower-scene"><img src="tower_scene.jpg" alt="Hipogrifo no parapeito ao lado de duas janelas e um sino">'+
        (done?'<img src="tower_scene.jpg" alt="" class="tower-motion '+trip.target+'"><span class="tower-hit found '+trip.target+'"></span>':controls.map(([id,name])=>'<button class="tower-hit '+id+'" aria-label="'+name+'" data-act="space:tower:'+id+'"></button>').join(''))+'</div>'+
        (done?'<h2>'+ (bell?'Você encontrou o sino!':'Você encontrou a janela iluminada!')+'</h2><p>'+ (trip.first?'O postal da Torre foi guardado.':'O postal da Torre está na sua galeria.')+'</p>'+btn('Ver postal da Torre','space:gallery:tower'):
        '<h2 lang="en">'+(bell?'Find the bell.':'Find the window with the light on.')+'</h2>'+
        (trip.help?'<p>'+(bell?'Encontre o sino.':'Encontre a janela que está iluminada.')+'</p>':btn('Ver tradução','space:tower:help','link'))+
        '<div class="tower-options">'+controls.map(([id,name])=>btn(name,'space:tower:'+id,'secondary')).join('')+'</div>');
}
function roostHTML(w){
    if(!w.items.includes('pet'))return '';
    const care=w.hippogriff||{visits:0,flights:0};
    if(lakeTrip){
        if(['tower','towerArrived'].includes(lakeTrip.stage))return towerHTML(lakeTrip);
        if(lakeTrip.stage==='gallery')return galleryHTML(care);
        if(lakeTrip.stage==='towerPostal')return postcardHTML('tower');
        if(lakeTrip.stage==='approach'){
            const target=(id,name)=>'<button class="lake-target '+id+'" aria-label="'+name+'" data-act="space:lake:'+id+'"></button>';
            return '<div class="lake-map"><img src="lake_approach.jpg" alt="Lago com juncos à esquerda e um cais à direita">'+target('reeds','Juncos')+target('dock','Cais')+'</div><h2 lang="en">Land by the dock.</h2>'+
                (lakeTrip.help?'<p>Pouse junto ao cais.</p>':btn('Ver tradução','space:lake:help','link'))+
                '<div class="scene-actions">'+btn('Cais','space:lake:dock')+btn('Juncos','space:lake:reeds','secondary')+'</div>';
        }
        if(lakeTrip.stage==='landing')return '<canvas id="lakeLanding" class="lake-film" width="800" height="1000" aria-label="O hipogrifo freia com as asas e pousa no cais"></canvas>'+btn('Concluir sem animação','space:lake:finish','link');
        if(lakeTrip.stage==='arrived')return '<img class="lake-film" src="lake_landed.jpg" alt="Hipogrifo de asas recolhidas no cais"><h2>Vocês pousaram no cais.</h2>'+
            (lakeTrip.first?'<p role="status">Seu primeiro postal foi guardado em Lugares visitados.</p>':'')+
            btn(lakeTrip.first?'Ver primeiro postal':'Rever postal','space:lake:postal')+btn('Voltar ao refúgio','space:lake:home','link');
        if(lakeTrip.stage==='postal')return postcardHTML('lake');
    }
    const command=flight?'Fly to the '+landmarks[flight.route[flight.step]][0]+'.':'';
    return roostArt(roostPose)+(flight?'<h2>'+command+'</h2><p>Destino '+(flight.step+1)+' de 3</p><div class="catalog-tabs">'+landmarks.map(([,name],i)=>btn(name,'space:land:'+i,'secondary')).join('')+'</div>':
        '<p>'+care.visits+' dias de aproximação · '+care.flights+' voos completos</p><div class="scene-actions">'+btn('Fazer reverência','space:bow','secondary')+(roostPose==='bow'?btn('Voar até o lago','space:lake:start')+btn('Voar até a torre','space:tower:start'):'')+'</div>'+
        btn('Galeria de postais','space:gallery:list','secondary')+btn('Treinar destinos','space:fly','link'));
}
const walletOf=s=>s.wallet||{balance:0,items:[],scene:'room',decor:{room:[],cafe:[]},goal:'',name:'Café da Janela',drink:'coffee',until:0,ledger:[],receipts:{}};
let spaceTab='room',preview=null,editingDecor=null,spaceNote='';
function rewardLock(work){
    return globalThis.navigator?.locks?.request? navigator.locks.request('entretelas-rewards',work):work();
}
function logPoints(w,delta,label){
    w.balance+=delta;
    w.ledger.unshift({at:Date.now(),delta,label});
    w.ledger=w.ledger.slice(0,100);
}
function creditPoints(state,recovered){
    const w=walletOf(state),id=active.historyId;
    if(!id || w.receipts[slot]?.id===id)return;
    const gain=recovered?3:1;
    logPoints(w,gain,(recovered?'Recuperação · ':'Acerto · ')+findQ().en);
    w.receipts[slot]={id,gain};
    active.points=gain;state.wallet=w;
}
function expiresAfterTen(until,now=Date.now()){
    const date=new Date(Math.max(now,until));date.setDate(date.getDate()+10);return date.getTime();
}
const when=ts=>new Date(ts).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'});
let dogReaction='';
function dogSprite(interactive,resting=false,w=null){
    const wear=w?.gear?.wear;
    const pose=wear&&wear!=='medal'?artFile(wear):'space_dog.png';
    const tag=wear==='collar'&&!resting?'<span class="dog-tag">'+escapeText(w.care?.name||'Pingo')+'</span>':'';
    const art=tag+'<span class="dog-pose"><img class="dog-sitting" src="'+(resting?(w?.care?.bond%2?'space_nap.png':'space_dog_sleep.png'):dogReaction==='paw'?'space_dog_paw.png':pose)+'" alt=""><img class="dog-bowing" src="space_dog_play.png" alt=""></span><span class="dog-effect" aria-hidden="true"></span>';
    const classes='dog-sprite '+(wear==='medal'?'pet-medal ':'')+(dogReaction?'dog-'+dogReaction:'');
    return interactive?'<button class="'+classes+'" data-act="space:stroke" aria-label="Fazer carinho no Shih Tzu">'+art+'</button>':'<span class="'+classes+'" role="img" aria-label="Shih Tzu">'+art+'</span>';
}
function sceneArt(scene,items,w){
    const cafe=scene==='cafe',open=w.until>Date.now();
    const interior=w.interior||baseInterior,modern=scene==='room'&&interior.style==='modern';
    const bedSide=(editingDecor?draftBed:w.bedSide)||'right',resting=!!w.care?.resting;
    const bedClass=(items.includes('bed')||w.gear.pillow)&&bedSide==='left'?' bed-left':'';
    const dog=!cafe&&availableScene(w,scene)&&w.items.includes('dog')?'<div class="scene-dog'+bedClass+(!preview&&!editingDecor&&!resting?' idle-dog':'')+'">'+dogSprite(!preview&&!editingDecor,resting,w)+'</div>':'';
    return '<div class="space-art light-'+lightPeriod()+' scene-'+scene+(modern?' modern':'')+bedClass+((cafe&&!open)||(!preview&&!availableScene(w,scene))?' closed':'')+'">'+(modern?modernRoom(interior):'<img class="space-bg" src="space_'+scene+'.jpg" alt="'+scenes[scene]+'">')+
        (!cafe&&w.gear.pillow?'<img class="prop prop-bed luxury-bed" src="space_pillow.svg" alt="Caminha de luxo">':'')+
        (exploring&&!preview&&!editingDecor?sceneWords[scene].map(([label],i)=>'<button class="explore-pin pin-'+i+'" aria-label="'+label+'" data-act="space:word:'+i+'">+</button>').join('')+(exploring.ball!=null?'<button class="lost-ball pin-'+exploring.ball+'" data-act="space:found" aria-label="Ball"></button>':''):'')+
        items.filter(id=>id!=='bed'||!w.gear.pillow||editingDecor).map(id=>exploring&&goods[id].en&&!preview?'<button class="prop prop-'+id+' spot-'+goods[id].place+' decor-hotspot" data-act="space:word:'+(3+items.filter(x=>goods[x].en).indexOf(id))+'"><img src="'+asset(id)+'" alt="'+goods[id].name+'"></button>':editingDecor?'<button class="prop prop-'+id+' spot-'+goods[id].place+' decor-hotspot" data-act="space:place:'+id+'" aria-label="Experimentar peças · '+goods[id].place+'"><img src="'+asset(id)+'" alt=""></button>':'<img class="prop prop-'+id+' spot-'+goods[id].place+'" src="'+asset(id)+'" alt="'+goods[id].name+'">').join('')+
        (items.includes('chalk')?'<span class="chalk-drink">'+drinks[w.drink][1]+'</span>':'')+dog+
        (cafe?'<span class="open-sign">'+(open?'OPEN':'CLOSED')+'</span>'+(open?'<span class="counter-cup cup-'+w.drink+'" aria-hidden="true"></span><span class="cafe-menu">'+drinks[w.drink][1]+'</span>':''):'')+'</div>';
}
function shopHTML(w){
    const target=goals[w.goal];
    return (target?'<section class="item"><small>Objetivo de economia</small><h3>'+target.name+'</h3><progress max="'+target.price+'" value="'+Math.min(w.balance,target.price)+'"></progress><p>'+w.balance+' de '+target.price+' pontos</p></section>':'')+
        shopProducts(w);
}
function ledgerHTML(w){
    return '<details class="item"><summary>Extrato de pontos</summary>'+(w.ledger.length?w.ledger.map(row=>'<p class="transaction"><span>'+escapeText(row.label)+'<small>'+when(row.at)+'</small></span><b>'+(row.delta>0?'+':'')+row.delta+'</b></p>').join(''):'<p>O primeiro acerto sem ajuda vale 1 ponto.</p>')+'</details>';
}
function cafeFields(w){
    return '<label for="cafeName">Nome do café</label><input id="cafeName" maxlength="40" value="'+escapeText(w.name)+'"><label for="cafeDrink">Especial do período</label><select id="cafeDrink">'+Object.entries(drinks).map(([id,d])=>'<option value="'+id+'" '+(id===w.drink?'selected':'')+'>'+d[0]+'</option>').join('')+'</select>';
}
function previewHTML(w){
    if(goods[preview.key]?.category)return extraPreview(w);
    const key=preview.key,renew=key==='renew',cafe=renew||key==='cafe',g=cafe?goods.cafe:goods[key];
    const price=renew?35:g.price,owned=!renew&&w.items.includes(key);
    const scene=cafe?'cafe':g.scene||(newScenes.includes(w.scene)?'room':w.scene);
    const mock={...w,items:key==='dog'?[...w.items,'dog']:w.items,until:cafe?preview.until:w.until};
    return btn('‹ Voltar','space:cancel','link')+'<h2>'+ (renew?'Abastecer cafeteria':g.name)+'</h2>'+
        sceneArt(scene,g.place?withItem(w.decor[scene],key):w.decor[scene],mock)+
        '<p>'+(renew?'Mais 10 dias de funcionamento.':g.text)+'</p>'+
        (cafe&&!owned?cafeFields(w)+'<p>Aberta até '+when(preview.until)+'</p>':'')+
        (owned?'<p>Item na sua coleção.</p>'+(g.place?btn('Experimentar no cenário','space:placeTry:'+key):''):g.scene==='cafe'&&!w.items.includes('cafe')?'<p>Resgate a cafeteria para usar esta peça.</p>':w.balance>=price?'<p>Saldo após confirmar: <b>'+(w.balance-price)+' pontos</b></p>'+btn('Confirmar · '+price+' pontos','space:confirm'):'<p>Faltam '+(price-w.balance)+' pontos.</p>')+
        (!renew&&!owned?btn(w.goal===key?'Remover objetivo':'Definir como objetivo','space:goal:'+key,'secondary'):'');
}
function choice(label,action,on){
    return '<button class="decor-choice" aria-pressed="'+on+'" data-act="space:'+action+'">'+label+(on?' ✓':'')+'</button>';
}
function decorEditor(w){
    const room=w.scene==='room',current=w.interior||baseInterior;
    const available=decorIds.filter(id=>fits(id,w.scene));
    let panel='';
    if(decorTab==='objects'){
        const places=[...new Set(available.map(id=>goods[id].place))];
        const activePlace=decorPlace||places[0];
        panel='<div class="decor-places">'+places.map(place=>choice(place,'place:'+available.find(id=>goods[id].place===place),activePlace===place)).join('')+'</div>'+places.filter(place=>activePlace===place).map(place=>'<h3>'+place+'</h3>'+available.filter(id=>goods[id].place===place).map(id=>choice('<img src="'+asset(id)+'" alt=""><span>'+goods[id].name+'</span><small>'+(w.items.includes(id)?'Na coleção':goods[id].price+' pts')+'</small>','toggle:'+id,editingDecor.includes(id))).join('')).join('');
        if(activePlace==='Chão'&&editingDecor.includes('bed'))panel+='<h3>Posição da caminha</h3>'+choice('À esquerda','bed:left',draftBed==='left')+choice('À direita','bed:right',draftBed==='right');
    }else{
        panel=choice('Clássico','style:classic',draftInterior.style==='classic')+choice('Contemporâneo','style:modern',draftInterior.style==='modern');
        if(draftInterior.style==='modern'){
            const walls=decorTab==='wall',options=walls?roomColours:deskStyles;
            panel+='<h3>'+(walls?'Cor da parede':'Escrivaninha')+'</h3>'+Object.entries(options).map(([id,v])=>choice(walls?v[0]:v,(walls?'wall:':'desk:')+id,draftInterior[walls?'wall':'desk']===id)).join('');
        }
    }
    const purchases=editingDecor.filter(id=>!w.items.includes(id)),cost=purchases.reduce((v,id)=>v+goods[id].price,0);
    const dirty=draftBed!==(w.bedSide||'right')||JSON.stringify(draftInterior)!==JSON.stringify(current)||editingDecor.length!==w.decor[w.scene].length||editingDecor.some(id=>!w.decor[w.scene].includes(id));
    return (decorQuote?'<div class="card"><h3>Confirmar resgate</h3><p>'+purchases.map(id=>goods[id].name).join(' · ')+'</p><p>'+cost+' pontos · Saldo após resgate: '+(w.balance-cost)+'</p>'+btn('Confirmar e usar','space:buyDecor')+btn('Continuar editando','space:editAgain','link')+'</div>':'')+'<div class="decor-tabs">'+(room?[['objects','Objetos'],['wall','Parede'],['desk','Móveis']]:[['objects','Objetos']]).map(([id,label])=>choice(label,'category:'+id,decorTab===id)).join('')+'</div><div class="decor-grid">'+panel+'</div><div class="decor-actions"><button data-act="space:apply" '+(dirty&&cost<=w.balance&&!decorQuote?'':'disabled')+'>'+(cost>w.balance?'Faltam '+(cost-w.balance)+' pts':cost?'Resgatar por '+cost+' pts e usar':'Salvar decoração')+'</button>'+btn('Cancelar','space:cancel','link')+'</div>';
}
const trailWords=[['tree','árvore'],['bench','banco'],['flower','flor'],['ball','bola'],['dog','cachorro'],['grass','grama'],['path','caminho'],['bird','pássaro'],['leaf','folha']];
const sceneWords={
    room:[['Window','Janela'],['Chair','Cadeira'],['Desk','Escrivaninha']],
    cafe:[['Window','Janela'],['Coffee machine','Cafeteira'],['Counter','Balcão']],
    garden:[['Tree','Árvore'],['Gate','Portão'],['Grass','Grama']],
    loft:[['Sofa','Sofá'],['Window','Janela'],['Floor','Piso']],
    cabin:[['Fireplace','Lareira'],['Window','Janela'],['Rug','Tapete']]
};
function exploreHTML(scene,items){
    const words=sceneWords[scene].concat(items.filter(id=>goods[id].en).map(id=>[goods[id].en,goods[id].name]));
    const [en,pt]=words[exploring.index]||words[0];
    return '<div class="explore-box">'+(exploring.ball!=null?'<p>Can you find my ball?</p>':exploring.hasPet?btn('Procurar a bolinha','space:findBall','secondary'):'')+'<strong>'+en+' · '+pt+'</strong><div class="decor-tabs">'+words.map(([label],i)=>choice(label,'word:'+i,i===exploring.index)).join('')+'</div>'+btn('Encerrar exploração','space:explore','link')+'</div>';
}
const petActions={play:'Brincar',care:'Cuidar',tricks:'Truques',gear:'Acessórios',rename:'Editar nome'};
const gearGroups={wear:'Roupas',toy:'Brinquedos',pillow:'Camas'};
const petSymbols={
    play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M3 7q10 0 10 15M11 2q0 14 10 15',
    care:'M12 21 3 12C-2 5 7-1 12 6 17-1 26 5 21 12Z',
    tricks:'M5 17Q12 4 19 17C22 24 14 20 12 20S2 24 5 17ZM4 8a2 3 0 1 0 .1 0M9 2a2 3 0 1 0 .1 0M16 2a2 3 0 1 0 .1 0M21 8a2 3 0 1 0 .1 0',
    gear:'M9 6a3 3 0 1 1 3 3v2L2 18v2h20v-2l-10-7',
    rename:'m4 16 12-12 4 4-12 12-5 1zM14 6l4 4'
};
function petIcon(id){
    return '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+petSymbols[id]+'"/></svg>';
}
let gearGroup='wear',tryItem=null;
function closePetPanel(){
    petPanel='';petGame=null;tryItem=null;
}
function gearOptions(w,c){
    const ids=w.items.filter(id=>gear[id]?.[2]===gearGroup);
    if(gearGroup==='wear'&&c.bond>=30)ids.push('medal');
    if(gearGroup==='wear'&&c.bond>=100)ids.push('crown');
    if(gearGroup==='pillow'&&w.items.includes('bed'))ids.unshift('bed');
    return ['none',...ids];
}
function currentGear(w){
    return w.gear[gearGroup]||(gearGroup==='pillow'&&w.decor.room.includes('bed')?'bed':'none');
}
function gearName(id){
    if(id==='none')return {wear:'Sem roupa',pillow:'Tapete',toy:'Bolinha comum'}[gearGroup];
    return ({santa:'Natal',mage:'Magia',medal:'Laço',crown:'Coroa',collar:'Coleira',pillow:'Luxo',bed:'Linho',bone:'Ossinho'})[id]||goods[id].name;
}
function tryGear(w,id){
    const copy={...w,gear:{...w.gear},decor:{...w.decor}};
    if(gearGroup==='pillow'){
        copy.decor.room=w.decor.room.filter(key=>key!=='bed');
        if(id==='bed')copy.decor.room.push('bed');
    }
    if(id==='none'||id==='bed')delete copy.gear[gearGroup];
    else copy.gear[gearGroup]=id;
    return copy;
}
function gearPanel(w,c){
    const current=currentGear(w),selected=tryItem??current;
    const options=gearOptions(w,c);
    const tabs=Object.entries(gearGroups).map(([id,label])=>'<button aria-pressed="'+(gearGroup===id)+'" data-act="space:group:'+id+'">'+label+'</button>').join('');
    const cards=options.map(id=>{
        const src=['scarf','collar','knit','santa','mage','crown','medal','none','pillow'].includes(id)?'wardrobe_'+id+'.png':asset(id);
        return '<button data-act="space:try:'+id+'" aria-pressed="'+(selected===id)+'"><img src="'+src+'" alt="">'+gearName(id)+'</button>';
    }).join('');
    return '<div class="gear-tabs">'+tabs+'</div><div class="gear-rail">'+cards+'</div>'+
        (current!==selected?btn('Aplicar · '+gearName(selected),'space:applyGear','apply-gear'):'')+btn('Ver na loja','space:accessories','link');
}
function petSheet(panel){
    if(!petPanel)return '';
    return '<section class="pet-sheet" role="dialog" aria-label="'+petActions[petPanel]+'"><div class="sheet-grip"><h3>'+petActions[petPanel]+'</h3><button class="link" aria-label="Fechar" data-act="space:dismiss">×</button></div><div class="sheet-content">'+panel+'</div></section>';
}
function petHome(w,c,panel){
    const dressed=petPanel==='gear'&&tryItem!==null?tryGear(w,tryItem):w;
    const bed=dressed.decor.room.includes('bed'),luxury=dressed.gear.pillow;
    const resting=c.resting&&petPanel!=='gear';
    const backdrop=w.scene==='room'&&w.interior?.style==='modern'?'modern_'+w.interior.wall:w.scene;
    const toy=dogReaction==='play'&&spaceNote.includes('graveto')?'stick':dressed.gear.toy||'plain';
    const stageClass='pet-stage light-'+lightPeriod()+' toy-'+toy+(luxury?' luxury':bed?' with-bed':'')+(petGame?.mode==='brush'?' brushing':'');
    const status=resting?'Descansando '+(bed||luxury?'na caminha.':'no tapete.'):'';
    const note=spaceNote||status;
    const modes=['play','care','tricks','gear'].map(id=>btn(petIcon(id)+petActions[id],'space:petPanel:'+id,'decor-choice')).join('');
    return '<section class="pet-home companion"><div class="pet-name"><h2>'+escapeText(c.name)+'</h2><button class="link" aria-label="Editar nome" data-act="space:petPanel:rename">'+petIcon('rename')+'</button></div>'+
        '<div class="'+stageClass+'"><img class="pet-landscape" src="space_'+backdrop+'.jpg" alt=""><div class="pet-portrait">'+dogSprite(true,resting,dressed)+'</div>'+
        (petPanel==='gear'&&gearGroup==='toy'?'<span class="toy-sample" aria-hidden="true"></span>':'')+
        (note?'<span role="status" class="pet-toast">'+escapeText(note)+'</span>':'')+'</div>'+
        bondInfo(c)+'<div class="pet-modes">'+modes+'</div>'+petSheet(panel)+'</section>';
}
function gamePanel(w,c){
    if(petGame?.mode==='walk'){
        const q=petGame.questions[petGame.step];
        if(!q)return '<p>Passeio concluído! Você encontrou os três objetos.</p>'+btn('Outro passeio','space:walk');
        return '<p>'+ (petGame.step+1)+' de 3 · Find the '+trailWords[q][0]+'.</p><div class="decor-tabs">'+petGame.options.map(i=>btn(trailWords[i][1],'space:walkAnswer:'+i,'secondary')).join('')+'</div>';
    }
    if(petGame?.mode==='hide'){
        return '<p>Onde esconder o brinquedo?</p>'+['Atrás do vaso','No cesto','Sob a manta'].map((label,i)=>btn(label,'space:seek:'+i,'secondary')).join('');
    }
    if(petGame?.mode==='brush')return '<p>Deslize sobre o pelo · '+petGame.strokes+' de 3</p>'+btn('Passar a escova','space:brushStroke','secondary');
    const toy=w.gear.toy==='bone'?'Buscar ossinho':'Lançar a bolinha';
    return '<div class="pet-actions">'+btn(toy,'space:play')+btn('Passear','space:walk','secondary')+btn('Esconde-esconde','space:hide','secondary')+
        (c.bond>=15?btn('Buscar graveto','space:stick','secondary'):'')+
        (c.bond>=60?btn('Dança da amizade','space:dance','secondary'):'')+'</div>';
}
function handleGame(kind,id,w,c){
    if(kind==='walk'){
        const pool=trailWords.map((_,i)=>i);
        for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
        petGame={mode:'walk',questions:pool.slice(0,3),options:pool.slice(0,3).sort((a,b)=>a-b),step:0};
    }
    if(kind==='walkAnswer'&&petGame?.mode==='walk'){
        if(petGame.questions[petGame.step]===Number(id)){petGame.step++;dogReaction='happy';spaceNote='Muito bem!';}
        else spaceNote='Procure outra opção.';
    }
    if(kind==='hide')petGame={mode:'hide'};
    if(kind==='seek'&&petGame?.mode==='hide'&&['0','1','2'].includes(id)){
        petGame=null;dogReaction='seek'+id;spaceNote=c.name+' foi procurar '+['atrás do vaso','no cesto','sob a manta'][id]+'.';
    }
    if(kind==='brush')petGame={mode:'brush',strokes:0};
    if(kind==='brushStroke'&&petGame?.mode==='brush'&&++petGame.strokes===3){
        petGame=null;dogReaction='happy';spaceNote='Pelo escovado!';
    }
    if(kind==='stick'&&c.bond>=15){dogReaction='play';spaceNote='Buscando o graveto!';}
    if(kind==='dance'&&c.bond>=60){dogReaction='dance';spaceNote='Dança da amizade!';}
    if(kind==='spin'&&c.bond>=7){dogReaction='spin';spaceNote='Uma voltinha completa!';}
    if(kind==='sit'&&c.bond>=7){dogReaction='sit';spaceNote=c.name+' sentou.';}
}
function bondInfo(c){
    const index=bondLevels.filter(([limit])=>c.bond>=limit).length-1;
    const next=bondLevels[index+1];
    const rewards=['Dar a pata','Sentar e girar','Buscar graveto','Laço de amizade','Dança da amizade','Coroa lendária'];
    return '<div class="bond-line">'+petIcon('care')+bondLevels[index][1]+'<span>'+c.bond+(next?'/'+next[0]:'')+' dias</span></div>'+
        (next?'<progress aria-label="Vínculo" value="'+c.bond+'" max="'+next[0]+'"></progress><small>Próximo desbloqueio · '+rewards[index]+'</small>':'');
}
function equipmentSlot(id,c){
    if((id==='medal'&&c.bond>=30)||(id==='crown'&&c.bond>=100))return 'wear';
    return gear[id]?.[2];
}
function companionHTML(w){
    if(!w.items.includes('dog')&&globalThis.spaceLab){
        const test=spaceLab.active,other=test?walletOf(rewardState()):spaceLab.wallet();
        if(other.items.includes('dog')){
            const label=test?'coleção de estudo':'simulação';
            return '<section class="card companion"><div class="pet-portrait">'+dogSprite(false,other.care?.resting)+'</div><p>'+escapeText(other.care?.name||'Pingo')+' está na '+label+'.</p>'+btn('Abrir na '+label,'space:lab:companion')+
                (test?'':btn('Ver resgate na coleção de estudo','space:preview:dog','link'))+'</section>';
        }
    }
    if(!w.items.includes('dog'))return '<section class="card companion"><div class="pet-portrait">'+dogSprite(false)+'</div><h2>Shih Tzu</h2>'+btn('Ver resgate · 450 pts','space:preview:dog')+'</section>';
    const c=w.care||emptyCare(),fed=c.fed===day(),bed=w.decor.room.includes('bed');
    const panel=petPanel==='gear'?gearPanel(w,c):petPanel==='play'?gamePanel(w,c):petPanel==='care'?(petGame?.mode==='brush'?gamePanel(w,c):btn('Escovar','space:brush','secondary'))+'<p>'+ (fed?'Já comeu hoje.':c.food?'Porções guardadas: '+c.food:'Conclua um desafio para ganhar uma porção.')+'</p>'+(c.food&&!fed?btn('Oferecer porção','space:feed'):'')+btn(c.resting?'Acordar':'Descansar','space:rest','secondary'):
        petPanel==='tricks'?(c.bond>=3?'<button class="paw-pad" data-act="space:paw" aria-label="Dar a pata">✋ Segure para dar a pata</button>'+(c.bond>=7?btn('Sentar','space:sit','secondary')+btn('Girar','space:spin','secondary'):''):'<p>Dar a pata · '+c.bond+' de 3 dias de alimentação</p>'):'';
    const rename='<label for="dogName">Nome do companheiro</label><input id="dogName" maxlength="30" value="'+escapeText(c.name)+'">'+btn('Salvar nome','space:name','apply-gear');
    const tools=globalThis.spaceLab?.active?btn('Simular outro dia','space:lab:practiceDay','link'):btn('Adicionar widget à tela inicial','petPin','link');
    return petHome(w,c,petPanel==='rename'?rename:panel+(petPanel==='care'?tools:''));
}
let placement=null;
function placementScene(w,id){
    return goods[id].scene||(fits(id,w.scene)?w.scene:'room');
}
function placementHTML(w){
    const {id,trying}=placement,g=goods[id],scene=placementScene(w,id),name=scene==='cafe'?w.name:scenes[scene];
    const items=trying?withItem(w.decor[scene],id):w.decor[scene];
    return sceneArt(scene,items,w)+'<section class="journey-card">'+(trying?'':'<img class="receipt-thumb" src="'+asset(id)+'" alt="">')+'<small>'+(trying?'Prévia em '+escapeText(name):'Resgate concluído')+'</small><h2>'+g.name+'</h2><p>'+(trying?'Posição · '+g.place:'Guardado em Minha coleção · '+escapeText(name))+'</p>'+
        btn((trying?'Salvar em ':'Usar em ')+escapeText(name),trying?'space:placeSave':'space:placeTry:'+id)+btn(trying?'Voltar sem aplicar':'Decidir depois','space:placeLater','secondary')+'</section>';
}
let scenePicker=null;
function dismissScenePicker(){
    const dialog=scenePicker;
    if(!dialog||dialog.dataset.closing)return;
    dialog.dataset.closing='true';
    const finish=()=>{
        dialog.close();
        dialog.remove();
        scenePicker=null;
        document.querySelector('[data-act="space:pickScene"]')?.focus({preventScroll:true});
    };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
    dialog.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(14px)',opacity:0}],{duration:85,easing:'ease-in',fill:'forwards'}).finished.then(finish,finish);
}
function showScenePicker(w){
    if(scenePicker)return;
    const dialog=document.createElement('dialog');
    scenePicker=dialog;
    dialog.className='scene-picker';
    dialog.setAttribute('aria-labelledby','scene-picker-title');
    const rows=Object.entries(scenes).map(([id,title])=>{
        const current=w.scene===id,owned=id==='room'||w.items.includes(id);
        const label=id==='cafe'?w.name:title;
        const status=current?'Em uso':!owned?'Ver resgate':!availableScene(w,id)?'Renovar acesso':'';
        const art=id==='room'&&w.interior?.style==='modern'?'modern_'+w.interior.wall:id;
        return '<button class="scene-option" data-scene="'+id+'" aria-current="'+current+'"><img alt="" src="thumb_'+art+'.jpg"><span>'+escapeText(label)+(status?'<small>'+status+'</small>':'')+'</span><b aria-hidden="true">'+(current?'✓':'›')+'</b></button>';
    }).join('');
    dialog.innerHTML='<header><h2 id="scene-picker-title">Escolher cenário</h2><button class="secondary" aria-label="Fechar">×</button></header><div class="scene-list">'+rows+'</div>';
    document.body.append(dialog);
    dialog.addEventListener('cancel',e=>{e.preventDefault();dismissScenePicker();});
    dialog.addEventListener('click',e=>{
        if(dialog.dataset.closing)return;
        const choice=e.target.closest('[data-scene]');
        if(choice){
            const id=choice.dataset.scene;
            if(id!==w.scene)rewardLock(()=>{if(page==='space'&&spaceTab==='room')handleSpace('space:scene:'+id);});
            dismissScenePicker();
        }else if(e.target.closest('button')){
            dismissScenePicker();
        }else if(e.target===dialog){
            const rect=dialog.getBoundingClientRect();
            if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dismissScenePicker();
        }
    });
    dialog.showModal();
}
function mySpaceHTML(w){
    const scene=w.scene,cafe=scene==='cafe',open=w.until>Date.now();
    let html=sceneArt(scene,editingDecor||w.decor[scene],editingDecor?{...w,interior:draftInterior}:w)+'<div class="scene-caption"><h2>'+escapeText(cafe?w.name:scenes[scene])+'</h2>'+(editingDecor?'':'<button class="secondary" data-act="space:pickScene" aria-haspopup="dialog">Cenários ⌄</button>')+'</div>';
    if(fees[scene]&&!editingDecor){
        const open=availableScene(w,scene);
        html+='<div class="scene-access"><span>'+(open?'Acesso até '+when(w.expiry[scene]):'Acesso encerrado')+'</span>'+btn((open?'Renovar':'Reabrir')+' · '+fees[scene]+' pts','space:extend:'+scene,open?'link':'')+'</div>';
        if(!open)return html;
    }
    if(editingDecor){
        return html+decorEditor(w);
    }
    if(cafe)html+='<p>'+(open?'Aberta até '+when(w.until)+' · '+drinks[w.drink][0]:'Fechada')+'</p>'+btn((open?'Abastecer':'Reabrir')+' · 35 pontos','space:preview:renew');
    if(exploring)return html+exploreHTML(scene,w.decor[scene]);
    return html+'<div class="scene-actions">'+btn('Decorar','space:decorate')+btn('Explorar em inglês','space:explore','secondary')+'</div>';
}
function spacePage(brand=''){
    const lab=globalThis.spaceLab,w=lab?.active?lab.wallet():walletOf(rewardState());
    expandWallet(w);
    const mainArea=!preview&&!editingDecor&&['room','companion'].includes(spaceTab);
    if(mainArea&&w.items.includes('dog')&&(spaceTab==='companion'||w.scene!=='cafe')&&!document.hidden){
        const key=lab?.active?'labPetGreeting':'petGreeting';
        if(get(key,'')!==day()){put(key,day());if(!dogReaction&&!w.care?.resting){dogReaction='happy';spaceNote=(w.care||emptyCare()).name+' veio dar oi!';}}
    }
    const lakeTitle=({approach:'Voo ao lago',landing:'Pouso no cais',arrived:'Chegada ao lago',postal:'Postal do lago',tower:'Torre ao entardecer',towerArrived:'Chegada à torre',towerPostal:'Postal da torre',gallery:'Galeria de postais'})[lakeTrip?.stage];
    const title=preview?'Prévia':editingDecor?'Decorar':({room:'Meu espaço',companion:'Meu companheiro',roost:lakeTitle||'Refúgio das Nuvens',shop:'Loja',ledger:'Extrato',lab:'Desenvolvedor'})[spaceTab];
    const body=preview?previewHTML(w):spaceTab==='shop'?shopHTML(w):spaceTab==='ledger'?ledgerHTML(w).replace('<details class="item">','<details open class="item">'):spaceTab==='lab'?lab.panel():spaceTab==='companion'?companionHTML(w):mySpaceHTML(w);
    dogReaction='';
    const overview=spaceTab==='room'&&!preview&&!editingDecor;
    const balance=btn(w.balance.toLocaleString('pt-BR')+' pts','space:tab:ledger','space-balance');
    return (mainArea?'<header class="space-top">'+'<h1 class="space-title">Meu espaço</h1>'+balance+'</header>':'<div class="space-header"><h1>'+title+'</h1>'+balance+'</div>')+
        (lab?.active?'<p class="lab-strip">Simulação · '+btn('Créditos de teste','space:tab:lab','link')+btn('Sair','space:lab:exit','link')+'</p>':'')+
        (mainArea?'<div class="space-sections">'+['room','companion'].map(id=>'<button class="decor-choice" data-act="space:tab:'+id+'" aria-pressed="'+(spaceTab===id)+'">'+(id==='room'?'Ambiente':'Companheiro')+'</button>').join('')+'</div>':'')+
        (!mainArea&&!preview&&!editingDecor?(spaceTab==='roost'?(lakeTrip?btn('‹ Refúgio','space:lake:home','link'):btn('‹ Companheiro','space:tab:companion','link')):btn('‹ Meu espaço','space:tab:room','link')):'')+(placement&&overview&&w.items.includes(placement.id)?placementHTML(w):spaceTab==='roost'&&!preview?roostHTML(w):body)+
        (mainArea&&spaceTab==='companion'&&w.items.includes('pet')?btn('Visitar o refúgio do hipogrifo','space:tab:roost','secondary'):'')+
        (spaceNote&&spaceTab!=='companion'?'<p class="sub" role="status">'+escapeText(spaceNote)+'</p>':'')+
        (overview&&!placement?'<div class="space-links">'+btn('Abrir loja','space:tab:shop','secondary')+(lab&&!lab.active?btn('Desenvolvedor','space:tab:lab','link'):'')+'</div>':'');
}
function spaceBack(){
    if(scenePicker){dismissScenePicker();return true;}
    if(spaceTab==='roost'&&lakeTrip){handleSpace(['postal','towerPostal'].includes(lakeTrip.stage)?'space:gallery:list':'space:lake:home');return true;}
    if(placement){handleSpace('space:placeLater');return true;}
    if(spaceTab==='companion'&&petPanel&&!preview){handleSpace('space:dismiss');return true;}
    if(preview||editingDecor){handleSpace('space:cancel');return true;}
    if(exploring){exploring=false;render();return true;}
    if(spaceTab==='roost'){handleSpace('space:tab:companion');return true;}
    if(spaceTab!=='room'){handleSpace('space:tab:room');return true;}
    return false;
}
function handleSpace(action){
    const [,kind,id]=action.split(':'),lab=globalThis.spaceLab,s=rewardState(),w=lab?.active?lab.wallet():walletOf(s);
    expandWallet(w);
    const save=()=>{if(lab?.active)lab.save(w);else{s.wallet=w;put('rewards',s);}};
    spaceNote='';
    if(kind==='pickScene'){if(spaceTab==='room'&&!editingDecor&&!preview)showScenePicker(w);return;}
    if(['tab','lab','preview','scene','decorate'].includes(kind))lakeTrip=null;
    if(kind==='placeLater'){placement=null;render();return;}
    if(kind==='placeTry'||kind==='placeSave'){
        const key=kind==='placeTry'?id:placement?.id;
        if(!goods[key]?.place||!w.items.includes(key)||(kind==='placeSave'&&!placement?.trying))return;
        const scene=placementScene(w,key);
        preview=null;spaceTab='room';editingDecor=null;
        if(!availableScene(w,scene)){placement=null;w.scene=scene;save();spaceNote='Renove o acesso para decorar este ambiente.';}
        else if(kind==='placeTry'){placement={id:key,trying:true};}
        else{w.scene=scene;w.decor[scene]=withItem(w.decor[scene],key);save();placement=null;spaceNote='Decoração salva.';}
        render();return;
    }
    if(['tab','lab','preview','decorate','scene'].includes(kind))placement=null;
    if(kind==='lab'&&lab){flight=null;roostPose='stand';exploring=false;petGame=null;lab.action(id);preview=null;editingDecor=null;render();return;}
    if(kind==='tab'){if(id==='shop')shopTab=0;if(!['room','shop','ledger','companion'].includes(id)&&!(id==='lab'&&lab)&&!(id==='roost'&&w.items.includes('pet')))return;flight=null;roostPose='stand';closePetPanel();spaceTab=id;preview=null;editingDecor=null;}
    if(spaceTab==='roost'&&!preview&&w.items.includes('pet')){
        const care=w.hippogriff??={visits:0,flights:0,greeted:''};
        if(kind==='gallery'){
            if(id==='list')lakeTrip={stage:'gallery'};
            else if(Object.hasOwn(postcards,id)&&care[id+'Postcard'])lakeTrip={stage:id==='tower'?'towerPostal':'postal'};
            else return;
            render();return;
        }
        if(kind==='tower'){
            if(id==='start'&&!lakeTrip&&!flight&&roostPose==='bow'){
                lakeTrip={stage:'tower',target:(care.towerFlights||0)%2?'bell':'right',help:false};
            }else if(lakeTrip?.stage==='tower'){
                if(id==='help')lakeTrip.help=true;
                else if(!Object.hasOwn(towerTargets,id))return;
                else if(id!==lakeTrip.target)spaceNote=lakeTrip.target==='bell'?'Procure o objeto de bronze pendurado.':'Observe qual janela tem um brilho dourado.';
                else{
                    lakeTrip.first=!care.towerPostcard;
                    care.towerPostcard??=day();
                    care.towerFlights=(care.towerFlights||0)+1;
                    care.flights++;
                    save();
                    lakeTrip.stage='towerArrived';
                }
            }else return;
            render();return;
        }
        if(kind==='lake'){
            const stage=lakeTrip?.stage;
            if(id==='home'){lakeTrip=null;roostPose='stand';}
            else if(id==='start'&&!stage&&!flight&&roostPose==='bow')lakeTrip={stage:'approach',help:false};
            else if(id==='help'&&stage==='approach')lakeTrip.help=true;
            else if(id==='reeds'&&stage==='approach')spaceNote='Procure a plataforma de madeira à beira do lago.';
            else if(id==='dock'&&stage==='approach')lakeTrip.stage='landing';
            else if(id==='finish'&&stage==='landing'){
                const first=!care.lakePostcard;
                care.flights++;
                if(first)care.lakePostcard=day();
                save();lakeTrip={stage:'arrived',first};
            }else if(id==='postal'&&care.lakePostcard&&(!stage||stage==='arrived'))lakeTrip={stage:'postal'};
            else return;
            render();return;
        }
        if(kind==='bow'&&!flight){roostPose='bow';if(care.greeted!==day()){care.greeted=day();care.visits++;save();}spaceNote='O hipogrifo retribuiu sua reverência.';}
        if(kind==='fly'&&!flight){
            const first=Math.floor(Math.random()*3),direction=Math.random()<0.5?1:2;
            flight={route:[first,(first+direction)%3,(first+2*direction)%3],step:0};roostPose='fly';
        }
        if(kind==='land'&&flight){
            if(String(flight.route[flight.step])!==id)spaceNote='Observe o nome do destino e tente novamente.';
            else if(++flight.step===3){flight=null;roostPose='stand';care.flights++;save();spaceNote='Pouso no refúgio. Voo completo!';}
        }
    }
    if(kind==='cancel'){preview=null;editingDecor=null;}
    if(kind==='equip'&&w.items.includes('dog')){
        const slot=equipmentSlot(id,w.care||emptyCare());
        if(slot&&(w.items.includes(id)||id==='medal'||id==='crown')){
            if(w.gear[slot]===id&&!preview)delete w.gear[slot];else w.gear[slot]=id;
            preview=null;spaceTab='companion';closePetPanel();save();
        }
    }
    if(kind==='explore')exploring=exploring?false:{index:0,hasPet:w.scene!=='cafe'&&w.items.includes('dog')};
    if(kind==='findBall'&&exploring)exploring.ball=Math.floor(Math.random()*3);
    if(kind==='found'&&exploring&&exploring.ball!=null){
        delete exploring.ball;dogReaction='happy';spaceNote='You found it! · Você encontrou!';
        if(w.care?.resting){w.care.resting=false;save();}
    }
    if(kind==='word'&&exploring)exploring.index=Number(id);
    if(['scene','tab','decorate','lab','preview'].includes(kind)){exploring=false;petGame=null;}
    if(kind==='catalog'&&shopTabs[id])shopTab=Number(id);
    if(kind==='scene'){
        if(!Object.hasOwn(scenes,id))return;
        preview=null;spaceTab='room';
        if(newScenes.includes(id)&&!w.items.includes(id))return handleSpace('space:preview:'+id);
        editingDecor=null;
        if(id==='cafe'&&!w.items.includes('cafe'))return handleSpace('space:preview:cafe');
        w.scene=id;save();
    }
    if(kind==='extend'&&fees[id]&&w.items.includes(id)){
        preview={key:id,renew:true,balance:w.balance,oldExpiry:w.expiry[id],until:expiresAfterTen(w.expiry[id]||0)};
    }
    if(kind==='preview'){
        if(id!=='renew'&&!Object.hasOwn(goods,id))return;
        if(goods[id]?.category){
            preview={key:id,balance:w.balance,renew:false,oldExpiry:w.expiry[id],until:expiresAfterTen(0)};
            editingDecor=null;render();return;
        }
        preview={key:id,balance:w.balance,oldUntil:w.until,until:expiresAfterTen(w.until)};
        editingDecor=null;
    }
    if(kind==='goal'){w.goal=w.goal===id?'':id;save();spaceNote=w.goal?'Objetivo definido.':'Objetivo removido.';}
    if(kind==='confirm'&&preview&&goods[preview.key]?.category){
        const purchased=goods[preview.key];
        if(buyExtra(w,preview)){
            save();spaceTab=preview.key==='pet'?'roost':purchased.type?'companion':'room';
            if(preview.key==='winter'){preview=null;page='themes';render();document.querySelector('[data-look="aurora"]')?.scrollIntoView?.({block:'center'});return;}
            if(purchased.place)placement={id:preview.key,trying:false};else spaceNote='Resgate confirmado.';
        }else spaceNote='Confira a coleção e o saldo novamente.';
        preview=null;render();return;
    }
    if(kind==='confirm'&&preview){
        const p=preview,key=p.key,renew=key==='renew',cafe=renew||key==='cafe',price=renew?35:goods[key].price;
        if(w.balance!==p.balance || w.balance<price || (goods[key]?.scene==='cafe'&&!w.items.includes('cafe')) || (renew?(!w.items.includes('cafe')||w.until!==p.oldUntil):w.items.includes(key))){
            preview=null;spaceNote='O saldo ou a coleção mudou. Confira a prévia novamente.';
        }else{
            if(cafe){
                w.name=(document.querySelector('#cafeName').value.trim()||'Café da Janela').slice(0,40);
                w.drink=document.querySelector('#cafeDrink').value;
                w.until=p.until;w.scene='cafe';
            }
            if(!renew)w.items.push(key);
            if(key==='dog'){w.scene='room';w.care=emptyCare();if(lab?.active)earnPortion(w,day());}
            if(w.goal===key)w.goal='';
            logPoints(w,-price,renew?'Abastecimento':goods[key].name);save();
            preview=null;spaceTab='room';spaceNote=cafe?'Cafeteria aberta até '+when(w.until)+'.':'Item guardado. Toque em Decorar para experimentar.';
            if(goods[key]?.place){placement={id:key,trying:false};spaceNote='';}
            if(key==='dog'){spaceTab='companion';spaceNote='Seu Shih Tzu chegou!';}
        }
    }
    if(kind==='decorate'&&availableScene(w,w.scene)){decorPlace='';decorQuote=null;decorScene=w.scene;draftBed=w.bedSide||'right';editingDecor=w.decor[w.scene].slice();draftInterior={...(w.interior||baseInterior)};decorTab='objects';}
    if(editingDecor){
        if(!availableScene(w,w.scene)||w.scene!==decorScene){editingDecor=null;spaceNote='O cenário mudou. Abra o editor novamente.';render();return;}
        if(kind!=='buyDecor')decorQuote=null;
        if(kind==='place'&&fits(id,w.scene)){decorTab='objects';decorPlace=goods[id].place;}
        if(kind==='bed'&&['left','right'].includes(id))draftBed=id;
        if(kind==='category'&&['objects','wall','desk'].includes(id)){decorTab=id;decorPlace='';}
        if(kind==='style'&&['modern','classic'].includes(id))draftInterior.style=id;
        if(kind==='wall'&&Object.hasOwn(roomColours,id))draftInterior.wall=id;
        if(kind==='desk'&&Object.hasOwn(deskStyles,id))draftInterior.desk=id;
        if(kind==='toggle'&&fits(id,w.scene))editingDecor=editingDecor.includes(id)?editingDecor.filter(x=>x!==id):withItem(editingDecor,id);
        if(kind==='apply'||kind==='buyDecor'){
            const ids=editingDecor.filter(id=>!w.items.includes(id)),cost=ids.reduce((sum,id)=>sum+goods[id].price,0);
            const quote=JSON.stringify([w.balance,ids]);
            if(cost>w.balance){decorQuote=null;spaceNote='Saldo insuficiente.';}
            else if(kind==='buyDecor'&&decorQuote!==quote){decorQuote=null;spaceNote='Confira o saldo e confirme o resgate novamente.';}
            else if(kind==='apply'&&cost){decorQuote=quote;}
            else{
                for(const id of ids){w.items.push(id);logPoints(w,-goods[id].price,goods[id].name);if(w.goal===id)w.goal='';}
                w.decor[w.scene]=editingDecor;
                if(w.scene==='room'){w.interior=draftInterior;w.bedSide=draftBed;}
                save();editingDecor=null;decorQuote=null;spaceNote='Decoração salva.';
            }
        }
    }
    if(w.items.includes('dog')&&spaceTab==='companion'){
        const c=w.care||(w.care=emptyCare());
        if(kind==='petPanel'&&Object.hasOwn(petActions,id)){closePetPanel();petPanel=id;gearGroup='wear';}
        if(kind==='dismiss')closePetPanel();
        if(kind==='group'&&Object.hasOwn(gearGroups,id)){gearGroup=id;tryItem=null;}
        if(kind==='try'&&petPanel==='gear'&&gearOptions(w,c).includes(id))tryItem=id;
        if(kind==='applyGear'&&petPanel==='gear'&&gearOptions(w,c).includes(tryItem)){
            const next=tryGear(w,tryItem);
            w.gear=next.gear;w.decor=next.decor;save();closePetPanel();spaceNote='Alteração aplicada.';
        }
        if(kind==='accessories'){closePetPanel();shopTab=5;spaceTab='shop';}
        handleGame(kind,id,w,c);
        if(c.resting&&(dogReaction||['walk','hide','brush'].includes(kind))){c.resting=false;save();}
        if(kind==='rest'){c.resting=!c.resting;save();}
        if(kind==='paw'&&c.bond>=3){c.resting=false;save();dogReaction='paw';spaceNote=c.name+' deu a pata!';}
        if(kind==='feed'&&c.food>0&&c.fed!==day()){c.resting=false;c.food--;c.fed=day();c.bond++;save();dogReaction='eat';spaceNote=c.name+' comeu a porção. Vínculo +1.';}
        if(kind==='name'){const name=document.querySelector('#dogName').value.trim().slice(0,30);if(name){c.name=name;save();closePetPanel();spaceNote='Nome salvo.';}else spaceNote='Digite um nome.';}
    }
    if(!preview&&!editingDecor&&w.items.includes('dog')&&(spaceTab==='companion'||(spaceTab==='room'&&w.scene!=='cafe'))){
        const c=w.care||(w.care=emptyCare());
        if(kind==='idle'&&spaceTab==='room'&&!document.hidden){c.resting=true;save();}
        if((kind==='play'||kind==='stroke')&&c.resting){c.resting=false;save();}
        if(kind==='stroke'){dogReaction=id==='ear'?'ear':'happy';spaceNote=(w.care||emptyCare()).name+(id==='ear'?' adorou o carinho na orelha.':' gostou do carinho.');}
        if(kind==='play'){dogReaction='play';spaceNote=c.name+(w.gear.toy==='bone'?' buscou o ossinho.':' brincou com a bolinha.');}
    }
    render();
    if(kind==='petPanel'){
        document.querySelector('.pet-sheet')?.classList?.add('sheet-enter');
        if(id==='rename')document.querySelector('#dogName')?.focus?.();
    }
    if(kind==='try'||kind==='group'||(kind==='petPanel'&&id==='gear')){
        const selected=document.querySelector('.gear-rail button[aria-pressed=true]');
        if(selected?.parentElement)selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.offsetLeft-12;
    }
    if(kind==='apply'&&decorQuote)document.querySelector('[data-act="space:buyDecor"]')?.focus?.();
    dogReaction='';
}
function validWallet(w){
    const item=id=>Object.hasOwn(goods,id),unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
    return plain(w)&&amount(w.balance)&&unique(w.items)&&w.items.every(item)&&Object.hasOwn(scenes,w.scene)&&
        (w.scene==='room'||w.items.includes(w.scene))&&plain(w.decor)&&
        (w.expiry===undefined||plain(w.expiry)&&Object.entries(w.expiry).every(([id,value])=>Object.hasOwn(fees,id)&&amount(value)&&value<8640000000000000))&&
        (w.gear===undefined||plain(w.gear)&&Object.entries(w.gear).every(([slot,id])=>typeof id==='string'&&w.items.includes('dog')&&equipmentSlot(id,w.care||emptyCare())===slot&&(w.items.includes(id)||id==='medal'||id==='crown')))&&
        Object.keys(w.decor).every(id=>Object.hasOwn(scenes,id))&&['room','cafe',...newScenes.filter(id=>w.decor[id]!==undefined)].every(k=>unique(w.decor[k])&&w.decor[k].every(id=>fits(id,k)&&w.items.includes(id))&&unique(w.decor[k].map(id=>goods[id].place)))&&
        (w.aurora===undefined||typeof w.aurora==='boolean'&&(!w.aurora||w.items.includes('winter')))&&
        (w.hippogriff===undefined||plain(w.hippogriff)&&w.items.includes('pet')&&amount(w.hippogriff.visits)&&amount(w.hippogriff.flights)&&(w.hippogriff.lakePostcard===undefined||validDate(w.hippogriff.lakePostcard))&&(w.hippogriff.towerPostcard===undefined||validDate(w.hippogriff.towerPostcard))&&(w.hippogriff.towerFlights===undefined||amount(w.hippogriff.towerFlights))&&typeof w.hippogriff.greeted==='string'&&/^(?:\d{4}-\d{2}-\d{2})?$/.test(w.hippogriff.greeted))&&
        (w.bedSide===undefined||['left','right'].includes(w.bedSide))&&
        (w.interior===undefined||(plain(w.interior)&&['modern','classic'].includes(w.interior.style)&&Object.hasOwn(roomColours,w.interior.wall)&&Object.hasOwn(deskStyles,w.interior.desk)))&&
        (w.care===undefined||(plain(w.care)&&(w.care.resting===undefined||typeof w.care.resting==='boolean')&&w.items.includes('dog')&&string(w.care.name,30)&&amount(w.care.food)&&amount(w.care.bond)&&[w.care.earned,w.care.fed].every(d=>typeof d==='string'&&(d===''||/^\d{4}-\d{2}-\d{2}$/.test(d)))))&&
        (w.goal===''||Object.hasOwn(goals,w.goal))&&string(w.name,40)&&Object.hasOwn(drinks,w.drink)&&amount(w.until)&&w.until<8640000000000000&&
        Array.isArray(w.ledger)&&w.ledger.length<=100&&w.ledger.every(e=>plain(e)&&amount(e.at)&&Number.isSafeInteger(e.delta)&&string(e.label,10000))&&
        plain(w.receipts)&&Object.values(w.receipts).every(r=>plain(r)&&string(r.id,128)&&[1,3].includes(r.gain));
}
