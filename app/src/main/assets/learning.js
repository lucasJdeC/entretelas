// Offline study aids. Entries store the sentence that prompted each lookup.
const simpleScenes=[
    ['Your name is Leo. Meet your teacher.','Ask for the letters in a name.'],
    ['Your cousins live in Brazil. Say where they are from.','Ask a friend for their email.'],
    ['Those are your keys. Tell a friend.','You see your watches. Tell the shop worker.'],
    ['You go to work by bike. Tell a friend.','Tell a friend when you eat on Sundays.'],
    ['You play games, but not every day.','Ask the price of a ticket.'],
    ['Call Nina. Her friend answers.','Your friend draws cats and dogs. Talk about him.'],
    ['You need eggs. Ask the cook.','You want to buy apples. Ask how many.'],
    ['Help a friend turn left by the library.','Help a friend get to the bookstore. It is one block away.'],
    ['You are at the bus stop. Tell a friend why.','You are busy. Ask to talk later.'],
    ['Tell a friend what you cooked last night.','Ask about a movie your friend may have seen.'],
    ['Tell a friend where your hotel was.','Ask a friend about their hotel.'],
    ['You have eggs and flour. Tell a friend your plan.','A friend asks you to come to a party. Say yes.']
];
function basicEligible(q){
    if(!get('basicVocabulary',false))return true;
    if(q.topic==='personal'||q.id.startsWith('own:'))return true;
    if(q.topic!=='workbook')return q.level==='basic';
    if(q.beginner)return true;
    if(q.word)return /:word:[0-9]+$/.test(q.id) && Number(q.id.split(':').pop())<12;
    if(q.textId)return q.textId.endsWith(':2');
    if(q.dir===4||q.dir===5)return Number(q.id.split(':').pop())<2;
    const index=Number(q.id.split(':')[3]);
    return q.id.includes(':phrase:') && (index<4 || (q.dir===6 && index<9));
}
function easierScene(q){
    if(!get('basicVocabulary',false)||q.dir!==3||!q.unit)return q.prompt;
    const scenes=workbookUnits[q.unit-1].rows.filter(row=>row[2]);
    const index=scenes.findIndex(row=>row[2]===q.prompt);
    return simpleScenes[q.unit-1]?.[index]||q.prompt;
}
const basicToggle=()=>'<label class="item"><input type="checkbox" id="basicVocabulary" '+(get('basicVocabulary',false)?'checked':'')+'> Vocabulário básico</label><p class="sub">Pratique com palavras e atividades mais simples Listas pessoais mantêm as palavras que você escolheu.</p>';
function addCatalogGlosses(add){
    const entries=`a an=um, uma|about=sobre; aproximadamente|accept=aceitar|accommodation=hospedagem|across=do outro lado|activity=atividade|added=adicionou|admission=entrada|adventure=aventura|ago=atrás (tempo)|ahead=à frente|airline=companhia aérea|alarm=alarme|all=todos|alone=sozinho|also=também|altogether=ao todo|am=sou, estou|among=entre|and=e|angry=com raiva|animals=animais|announced=anunciado|another=outro|answer=resposta; responder|answers=respostas; responde|any=algum, qualquer|apartment=apartamento|apples=maçãs|appointment=compromisso|are=são, estão|arrange=combinar|arrive=chegar|arrived=chegou|arrives=chega|art=arte|ask=perguntar; pedir|asked=perguntou; pediu|asks=pergunta; pede|asleep=dormindo|assignment=tarefa|at=em; às|attendant=atendente|away=longe
baby=bebê|back=de volta|badge=crachá|bag=bolsa|bags=bolsas|bake=assar|ball=bola|balloons=balões|barely=mal, por pouco|battery=bateria|be=ser, estar|bed=cama|beef=carne bovina|begins=começa|being=sendo, estando|bell=sino|belong=pertencer|belongs=pertence|beside=ao lado de|big=grande|bike=bicicleta|bikes=bicicletas|bill=conta|bills=contas|bird=pássaro|black=preto|blocking=bloqueando|blocks=quarteirões|board=tabuleiro; embarcar|boats=barcos|boil=ferver|bookshops=livrarias|bored=entediado|borrow=pegar emprestado|both=ambos|box=caixa|boy=menino|brazil=Brasil|break=pausa; quebrar|bridges=pontes|bringing=trazendo|broken=quebrado|brought=trouxe|bumped=esbarrou|but=mas|butterfly=borboleta|buying=comprando|by=por; perto de|cab=táxi|café=cafeteria
call=ligar; ligação|called=ligou; chamou|caller=quem está ligando|calling=ligando|calls=liga; chama|calm=calmo|came=veio|camp=acampamento|can=poder; conseguir|can't cannot=não pode; não consegue|canada=Canadá|canceled=cancelado|candles=velas|carrots=cenouras|cars=carros|cat=gato|catch=pegar|cats=gatos|celebrate=comemorar|celebrating=comemorando|center=centro|ceremony=cerimônia|change=mudar; troco|changes=muda; mudanças|check=verificar|checkout=saída do hotel|chess=xadrez|chessboard=tabuleiro de xadrez|children=crianças|chile=Chile|choose=escolher|choosing=escolhendo|chop=picar|chose=escolheu|cinema=cinema|circle=círculo|cities=cidades|claim=reivindicar|class=aula; turma|classmates=colegas de turma|cleaned=limpou|clear=claro; desobstruído|clinic=clínica|clock=relógio|close=fechar; próximo|closed=fechado|closes=fecha|club=clube|club's=do clube|coast=litoral|coffee=café|cold=frio|colder=mais frio|colleague coworker=colega de trabalho|color=cor|come=vir|comedies=comédias|comes=vem|coming=vindo|community=comunidade|commute=trajeto habitual|completes=completa|congratulations=parabéns|connection=conexão|consulate=consulado|contact=contato|cooked=cozinhou|cooking=cozinhando|cooks=cozinheiros; cozinha|correct=correto|cost=custar; custo|costs=custa|could=poderia; conseguia|couldn't=não conseguiu|cousins=primos|covers=cobre|cross=atravessar|crossed=atravessou|customer=cliente|cut=cortar|cuts=corta
dad=pai|danced=dançou|dark=escuro|daughters=filhas|dawn=amanhecer|day=dia|days=dias|decorate=decorar|delay=atraso|delayed=atrasado|delivery=entrega|describe=descrever|details=detalhes|did=fez; auxiliar de passado|didn't=auxiliar de negação no passado|difficult=difícil|digit=dígito|directions=instruções de caminho|dish=prato|dishes=pratos|dislike=não gostar|do=fazer; auxiliar|document=documento|does=faz; auxiliar|doesn't=auxiliar de negação no presente|dogs=cães|doing=fazendo|dollars=dólares|don't=auxiliar de negação no presente|door=porta|dot=ponto|doubled=dobrou|down=para baixo|downtown=centro da cidade|drawing=desenhando; desenho|draws=desenha|dressed=vestido|dresses=vestidos|drinks=bebidas; bebe|drivers=motoristas|drives=dirige|driving=dirigindo|ducks=patos
earlier=mais cedo|eating=comendo|eats=come|eggs=ovos|egypt=Egito|eight=oito|eighteen=dezoito|eighteenth=décimo oitavo|elevator=elevador|eleven=onze|email=e-mail|empty=vazio|end=fim|ended=terminou|ends=termina|english=inglês|enjoyed=gostou; aproveitou|enough=suficiente|enthusiasm=entusiasmo|especially=especialmente|ever=alguma vez|every=cada|everyone=todos|exam=prova|excuse=desculpar; desculpa|experience=experiência|explain=explicar|father's=do pai|favorite=favorito|feel=sentir|fell=caiu|ferry=balsa|few=poucos|field=campo|fifteen=quinze|fifth=quinto|fifty=cinquenta|filling=recheio|film=filme|films=filmes|finally=finalmente|find=encontrar|finding=encontrando|finds=encontra|finished=terminou|finishes=termina|first=primeiro|fits=serve; combina|five=cinco|fixes=conserta|flew=voou|flies=voa|flour=farinha|food=comida|foot=pé|football=futebol|for=para; por|forgets=esquece|forgot=esqueceu|found=encontrou; encontrado|four=quatro|free=livre; gratuito|french=francês|fridays=sextas-feiras|fridge=geladeira|friend's=do amigo|friends=amigos|from=de; vindo de|front=frente|fruit=fruta|funding=financiamento|funny=engraçado
gallery=galeria|game=jogo|games=jogos|garage=garagem; oficina|garden=jardim|gas=gás; gasolina|gate=portão|gets=pega; fica|get=pegar; ficar|getting=pegando; ficando|girl=menina|give=dar|gives=dá|glasses=óculos; copos|go=ir|going=indo|good=bom|got=pegou; ficou|grandma=avó|grandma's=da avó|granted=concedido|grape=uva|great=ótimo|greet=cumprimentar|grew=cresceu|groceries=compras de mercado|group=grupo|guest's=do convidado|guests=convidados|had=tinha; teve|half=metade|hall=salão|hand=mão|happened=aconteceu|happening=acontecendo|hard=difícil; duro|hardly=quase não|has=tem|have=ter|having=tendo|he=ele|he's=ele é; ele está|hear=ouvir|heard=ouviu|help=ajudar; ajuda|helped=ajudou|helps=ajuda|her=ela; dela|here=aqui|here's=aqui está|hers=dela|herself=ela mesma|hide=esconder|him=ele|hinges=depende; dobradiças|his=dele|hold=segurar; aguardar|holding=segurando|holiday=férias; feriado|home=casa|homework=dever de casa|horse=cavalo|hot=quente|hour=hora|hours=horas|house=casa|how=como|hug=abraçar|hugs=abraça|hundred=cem|i=eu|i'd=eu gostaria; eu teria|i'll=eu vou|i'm=eu sou; eu estou|if=se|immigration=imigração|in=em; dentro de|include=incluir|included=incluso|includes=inclui|informally=informalmente|inside=dentro|instead=em vez disso|instrument=instrumento|internet=internet|introduce=apresentar|introduces=apresenta|invitations=convites|invited=convidou|invites=convida|iron=ferro; passar a ferro|is=é, está|isn't=não é; não está|it=isso|it's=é; está|item=item|its=seu; sua|japan=Japão|jar=pote|jeans=calça jeans|join=participar|just=apenas; agora mesmo|keep=manter|keys=chaves|kids=crianças|know=saber; conhecer|large=grande|last=último; durar|lasted=durou|leaf=folha|learning=aprendendo|leave=sair; deixar|leaves=sai; folhas|leaving=saindo|left=esquerda; saiu|lemon=limão|lesson=lição|let=deixar|let's=vamos|letters=letras|leverage=poder de negociação|light=luz; leve|lights=luzes|like=gostar; como|liked=gostou|likes=gosta|line=linha|list=lista|listener=ouvinte|listens=escuta|little=pequeno; pouco|live=morar; viver|lives=mora|living=morando|local=local|locked=trancado|locker=armário|long=longo|longer=mais longo|look=olhar|looking=olhando|looks=olha; parece|lose=perder|lost=perdeu; perdido|loud=barulhento|love=amar|low=baixo
made=fez|make=fazer|making=fazendo|mall=shopping center|manages=administra|many=muitos|marked=marcado|married=casado|me=me; mim|mean=significar|media=mídia|meet=encontrar; conhecer|meeting=reunião|meets=encontra|mention=mencionar|mentions=menciona|messages=mensagens|met=encontrou; conheceu|meters=metros|mexico=México|midday=meio-dia|might=talvez; poderia|mind=mente; importar-se|mine=meu; minha|minutes=minutos|miss=perder; sentir falta|missed=perdeu|moment=momento|month=mês|more=mais|mornings=manhãs|mother's=da mãe|moved=mudou|movies=filmes|much=muito|museums=museus|my=meu; minha|name=nome|near=perto|nearby=por perto|nearest=mais próximo|neighbor's=do vizinho|neither=nenhum dos dois|nephew=sobrinho|nervous=nervoso|news=notícias|newspaper=jornal|next=próximo|nice=agradável|night=noite|nights=noites|nine=nove|no=não; nenhum|nobody=ninguém|noise=barulho|normally=normalmente|not=não|note=anotação|now=agora|number=número|o'clock=horas|oak=carvalho; nome de rua|of=de|off=desligado; afastado|offer=oferecer|offered=ofereceu|offers=oferece|officer=agente|old=velho; de idade|older=mais velho|on=em; sobre|once=uma vez|one=um; aquele|onions=cebolas|online=na internet|open=abrir; aberto|opens=abre|or=ou|order=ordem; pedido|origin=origem|other=outro|others=outros|our=nosso|out=para fora|outside=do lado de fora|oven=forno|over=sobre; por cima|own=próprio|owner=dono|owns=possui
packed=arrumou; levou|page=página|painting=pintura; pintando|paints=pinta|parent=pai ou mãe|pass=passar|passed=passou|passengers=passageiros|past=passado; depois de|patient=paciente|pay=pagar|pear=pera|pedal=pedalar|people=pessoas|person=pessoa|peru=Peru|pets=animais de estimação|phone=telefone|phones=telefones|photos=fotos|piano=piano|picture=imagem|pictures=imagens|pizza=pizza|place=lugar|plan=plano; planejar|plane=avião|planes=aviões|planning=planejando|plates=pratos|play=jogar; tocar|played=jogou; tocou|playing=jogando; tocando|playlist=lista de músicas|plays=joga; toca|please=por favor|point=apontar; ponto|points=aponta; pontos|politely=educadamente|popcorn=pipoca|pork=carne suína|portuguese=português|possible=possível|post=publicar; posto|potatoes=batatas|practiced=praticou|preference=preferência|preheat=preaquecer|prepared=preparou|preparing=preparando|printed=impresso|problem=problema|project=projeto|property=propriedade; bens|proposal=proposta|proud=orgulhoso|pull=puxar|punctuation=pontuação|put=colocar|putting=colocando|quantity=quantidade|quarter=um quarto|quick=rápido|radio=rádio|rain=chuva|raise=levantar; aumentar|reach=alcançar|reached=chegou; alcançou|reaches=alcança|reading=leitura; lendo|ready=pronto|receipts=recibos|recipe=receita|recognize=reconhecer|refund=reembolso|related=relacionado|relief=alívio|repairs=consertos|repeat=repetir|reply=responder; resposta|report=relatar; relatório|reservation=reserva|retrace=refazer o caminho|return=voltar; devolver|returned=voltou; devolveu|ride=andar de|rides=anda de|right=direita; certo|ring=anel; tocar|rings=toca|river=rio|room=quarto; espaço|rooms=quartos|route=rota|running=correndo
said=disse|salary=salário|sale=venda|sales=vendas|same=mesmo|saturdays=sábados|save=salvar; economizar|saw=viu|say=dizer|says=diz|scared=assustado|scheduled=agendado|schoolbag=mochila escolar|sea=mar|seat=assento|seats=assentos|see=ver|seen=visto|sees=vê|sell=vender|seller=vendedor|send=enviar|sending=enviando|sends=envia|sent=enviou|sentence=frase|set=conjunto; colocar|settle=resolver|seven=sete|seventy=setenta|she=ela|she's=ela é; ela está|shell=concha|short=curto|should=deveria|show=mostrar; espetáculo|shower=banho|shows=mostra|sick=doente|side=lado|sign=placa; assinar|sings=canta|sister's=da irmã|sisters=irmãs|site=local|sitting=sentado|situation=situação|six=seis|sixty=sessenta|size=tamanho|sketching=desenhando|skill=habilidade|skip=pular|sky=céu|sleeping=dormindo|slipped=escorregou|slowly=devagar|small=pequeno|smaller=menor|snack=lanche|so=então; tão|social=social|sold=vendeu; vendido|some=alguns; um pouco|someone=alguém|someone's=de alguém|songbook=livro de músicas|sorry=desculpe|souvenirs=lembranças|speak=falar|speaker=quem fala|special=especial|speed=velocidade|spell=soletrar|spend=gastar; passar tempo|spent=gastou; passou tempo|spoons=colheres|sports=esportes|square=praça|staff=equipe de funcionários|stamp=selo|standing=em pé|star=estrela|start=começar|starts=começa|stay=ficar|stayed=ficou|step=passo|steps=passos|still=ainda|stir=mexer|stop=parar; parada|stopped=parou|stopping=parando|story=história|straight=em frente; reto|streets=ruas|strong=forte|stuck=preso|students=estudantes|studying=estudando|subject=assunto|suggest=sugerir|suitcases=malas|summer=verão|sundays=domingos|sunny=ensolarado; apelido Sunny|sure=certo|surprise=surpresa|surprised=surpreso|swam=nadou
table=mesa|tag=etiqueta|take=pegar; levar|takes=pega; leva|taking=pegando; levando|talking=conversando|task=tarefa|teachers=professores|teaches=ensina|teaching=ensinando|tell=contar; dizer|temperature=temperatura|ten=dez|tend=costumar|tenth=décimo|than=do que|that=aquele; que|that's=isso é|the=o, a, os, as|their=deles; delas|them=eles; elas|then=então|there=lá|there's=há|these=estes; estas|they=eles; elas|think=pensar|thinks=pensa|thirty=trinta|this=este; esta|those=aqueles; aquelas|three=três|through=através de|thursdays=quintas-feiras|tickets=ingressos; passagens|tidied=arrumou|tight=apertado|time=tempo; hora|timetable=horário|title=título|to=para; marca de infinitivo|toast=torrada|tomatoes=tomates|too=também; demais|took=pegou; levou|top=topo|tourist=turista|tours=passeios|towel=toalha|tower=torre|town=cidade|trade-offs=vantagens e desvantagens|trail=trilha|trains=trens|travel=viajar|travelers=viajantes|tree=árvore|trees=árvores|try=tentar|trying=tentando|tuesdays=terças-feiras|turn=virar; vez|turning=virando; completando|turns=vira|twelve=doze|twenty=vinte|twice=duas vezes|twins=gêmeos|two=dois|unable=incapaz|unfamiliar=desconhecido|up=para cima|upstairs=no andar de cima|us=nós|use=usar|used=usou; usado|using=usando|usual=habitual|very=muito|videos=vídeos|view=vista|visited=visitou|visiting=visitando|visitor=visitante|visitor's=do visitante|waiter=garçom|waiting=esperando|wake=acordar|wakes=acorda|walked=caminhou|walking=caminhando|walks=caminha|warmly=calorosamente|was=era; estava|washed=lavou|washes=lava|wasn't=não era; não estava|watched=assistiu|watches=relógios; assiste|way=caminho; maneira|we=nós|wearing=vestindo|week=semana|weekdays=dias úteis|weeks=semanas|weigh=pesar; avaliar|well=bem|went=foi|were=eram; estavam|wet=molhado|what=o que; qual|what's=o que é|wheels=rodas|when=quando|where=onde|whether=se|which=qual|while=enquanto|who=quem|who's=quem é|whose=de quem|why=por quê|will=auxiliar de futuro|win=vencer|winds=ventos|windy=com vento|wins=vence|within=dentro de|wooden=de madeira|word=palavra|words=palavras|work=trabalho; trabalhar|worker=trabalhador|working=trabalhando|works=trabalha; funciona|would=auxiliar de condição|writer's=do narrador|writes=escreve|writing=escrevendo|wrong=errado|yard=quintal|year=ano|years=anos|yellow=amarelo|yes=sim|yesterday's=de ontem|yet=ainda|you=você|your=seu; sua|yours=seu; sua|yourself=você mesmo|zero=zero`;
    for(const group of entries.split(/[|\n]/)){
        const [terms,meaning]=group.split('=');for(const term of terms.split(' '))add(term,meaning);
    }
    const pilotGlosses='sugar=açúcar|add=adicionar|bananas=bananas|chocolate=chocolate|cookies=biscoitos|cool=fresco; legal|cup=xícara|cups=xícaras|dog=cachorro|each=cada|feed=alimentar|glass=copo; vidro|hands=mãos; ponteiros|honey=mel|missing=faltando|mom=mãe|numbers=números|oh=ah|ok=certo|oranges=laranjas|pancake=panqueca|pancakes=panquecas|pears=peras|picks=pega; escolhe|picnic=piquenique|plate=prato|pocket=bolso|puts=coloca|reads=lê|shoe=sapato|thank=agradecer|theirs=deles ou delas|wall=parede|picks up=pega|on top=por cima|here you are=aqui está; aqui estão|give away=dar; doar|takes out=tira; retira|move=mudança; mover';
    const unitGlosses="a-n-a=A-N-A (Ana soletrado)|animal=animal|ate=comeu; comeram|aunt's=da tia|bakery=padaria|basketball=basquete|bathroom=banheiro|bedroom=quarto|books=livros|boss=chefe|buses=ônibus|cafe=cafeteria|cards=cartas; cartões|celebrates=comemora|checks=confere|cleaning=limpando|clocks=relógios|dad's=do pai|desert=deserto|drew=desenhou|drum=tambor|falling=caindo|far=longe|feeds=alimenta|fine=bem|fix=consertar|floor=chão|flowers=flores|fun=diversão|happy=feliz|kind=tipo; gentil|king=rei|language=idioma|m-i-a=M-I-A (Mia soletrado)|marks=marca|mondays=segundas-feiras|money=dinheiro|mountains=montanhas|neighbors=vizinhos|opening=abrindo|pack=arrumar a mala; levar|part=parte|parties=festas|pool=piscina|prefer=preferir|raining=chovendo|rains=chove|recife=Recife|road=estrada|rome=Roma|sells=vende|sits=senta-se|slept=dormiu|snow=neve|snowing=nevando|sofa=sofá|song=música|soon=em breve|spanish=espanhol|spells=soletra|started=começou|staying=ficando; hospedando-se|store=loja|swimming=nadando|swimsuit=roupa de banho|tablet=tablet|tags=etiquetas; crachás|tells=diz; conta|tennis=tênis (esporte)|tent=barraca|tokyo=Tóquio|toward=em direção a|tv=televisão|until=até|violin=violino|warm=quente; que aquece|watching=observando; assistindo|west=oeste|wild=selvagem|wish=desejar|name tags=crachás|last name=sobrenome|on foot=a pé|hold on=aguarde na linha|living room=sala de estar";
    for(const pair of (pilotGlosses+'|'+unitGlosses).split('|'))add(...pair.split('='));
    for(const name of "Ada Alice Ana Ben Dan Eva Evie Jo Kim Leo Lima London Luis Mara Marco Maya Mia Nina Peru Rosa Rui Ruiz Sam Sara Silva Tom Vera".split(' ')){
        const key=name.toLowerCase();add(key,name+' (nome próprio)');add(key+"'s",'de '+name);
    }
    for(const letter of ['b','k','s','p','a','r'])if(letter!=='a')add(letter,'letra '+letter.toUpperCase());
    add('cafés','cafeterias');add('b-e-l-l','soletração de Bell');add('p-a-r-k','soletração de Park');
    for(const pair of 'point out=indicar, mostrar qual é|points out=indica|pointing out=indicando|belong to=pertencer a|belongs to=pertence a|belonging to=pertencendo a|looking forward to=aguardando com expectativa|iron out=resolver, acertar|slipped my mind=me fugiu da memória|sold out=esgotado|get through=conseguir passar|grew up=cresceu|out of reach=fora de alcance'.split('|'))add(...pair.split('='));
}
let dictionary;
function lookupDictionary(){
    if(dictionary)return dictionary;
    dictionary=new Map();
    const add=(en,pt)=>{if(en&&pt)dictionary.set(en.toLowerCase(),pt);};
    for(const w of vocabulary)add(w.en,w.pt);
    for(const u of workbookUnits){
        const extra=workbookExpansion.find(e=>e.id===u.id);
        for(const pair of (u.words+'|'+extra.words).split('|'))add(...pair.split('='));
    }
    for(const [en,pt] of wordContrasts)add(en,pt);
    // Glossário do plano geral: palavras do catálogo que antes eram cobertas
    // pelas listas de vocabulário das unidades do livro.
    for(const pair of ('afternoon=tarde|airport=aeroporto|backpack=mochila|bank=banco|between=entre|block=quarteirão|bookstore=livraria|bridge=ponte|busy=ocupado; movimentado|butter=manteiga|clean=limpo; limpar|cook=cozinhar; cozinheiro|corner=esquina; canto|cousin=primo|crowded=lotado; cheio|eat=comer|enjoy=gostar; aproveitar|expensive=caro|family=família|flight=voo|friday=sexta-feira|friend=amigo|hospital=hospital|later=mais tarde|library=biblioteca|manager=gerente|may=poder|menu=cardápio; menu|message=mensagem|monday=segunda-feira|movie=filme|museum=museu|new=novo|noon=meio-dia|notebook=caderno|park=parque|party=festa|passport=passaporte|price=preço|quiet=silencioso; tranquilo|read=ler|restaurant=restaurante|rice=arroz|sister=irmã|soup=sopa|station=estação|street=rua|student=aluno; estudante|talk=falar; conversar|tea=chá|teacher=professor|tour=passeio; excursão|trip=viagem|umbrella=guarda-chuva|uncle=tio|walk=caminhar; andar|wallet=carteira|water=água|write=escrever').split('|'))add(...pair.split('='));
    for(const pair of ('grocery store=supermercado|give me a hand=me dar uma ajuda|give you a hand=te ajudar|look for=procurar|looks for=procura|looking for=procurando|check in=fazer o check-in|go back=voltar|at home=em casa|on foot=a pé|bread=pão|brings=traz|bring=trazer|hungry=com fome|thirsty=com sede|sandwiches=sanduíches|kitchen=cozinha|shop=loja|share=dividir|comes back=volta|goes=vai|makes=faz|little brother=irmão mais novo|wake up=acordar|takes care of=cuida de|a seat=um lugar para sentar|for lunch=no almoço|for breakfast=no café da manhã|would like=gostaria de|how much=quanto|how many=quantos|bus stop=ponto de ônibus').split('|'))add(...pair.split('='));
    for(const pair of ('breakfast=café da manhã|lunch=almoço|dinner=jantar|buy=comprar|buys=compra|bought=comprou|bring home=levar para casa|wants=quer|want=querer|need=precisar|needs=precisa|after=depois de|before=antes de|with=com|without=sem|during=durante|sometimes=às vezes|always=sempre|usually=geralmente|never=nunca|because=porque|today=hoje|tomorrow=amanhã|yesterday=ontem|only=apenas|together=juntos|again=novamente|late=atrasado|early=cedo|next to=ao lado de|across from=em frente a|in front of=na frente de|instead of=em vez de|on time=no horário|how often=com que frequência|a few=alguns|a little=um pouco|would you like=você gostaria de|lost and found=achados e perdidos|last name=sobrenome|first name=primeiro nome|take a break=fazer uma pausa|on the way=a caminho|look after=cuidar de|in a hurry=com pressa|o’clock=horas').split('|'))add(...pair.split('='));
    addCatalogGlosses(add);
    return dictionary;
}
function lookupAt(text,offset,q){
    const words=Array.from(text.matchAll(/[A-Za-zÀ-ÿ]+(?:['’\-][A-Za-zÀ-ÿ]+)*/g));
    const at=words.findIndex(m=>offset>=m.index && offset<m.index+m[0].length);
    if(at<0)return null;
    const dict=lookupDictionary();
    for(let n=Math.min(5,words.length);n>=1;n--)for(let i=Math.max(0,at-n+1);i<=at && i+n<=words.length;i++){
        const first=words[i].index,last=words[i+n-1],end=last.index+last[0].length;
        const term=text.slice(first,end).toLowerCase().replace(/’/g,"'");
        let contextual='';
        if(/^watch(es)?$/.test(term) && /watch(?:es)? (?:a |the )?(?:movie|film|video|TV|game)/i.test(text))contextual=term==='watch'?'assistir':'assiste';
        const pt=contextual || (q?.word && term===q.en.toLowerCase()?q.pt:dict.get(term));
        if(pt || n===1)return {term,pt:pt||'',start:first,end,context:text,unit:q?.unit||0};
    }
}
const encounters=()=>get('encounters',[]).map(r=>r.pt?r:{...r,pt:lookupDictionary().get(r.term.toLowerCase())||''});
function syncWordReminder(){
    if(phone?.syncVocabularyReminder)phone.syncVocabularyReminder(get('wordReminder',false),get('encounters',[]).reduce((latest,entry)=>Math.max(latest,entry.date),0));
}
function saveEncounters(rows){put('encounters',rows);syncWordReminder();if(phraseSettings().source==='consults')syncPhraseWidget();}
let reviewingTerm='',revealed=false,reviewQueue=[],reviewIndex=0,encFilter='all';
const archive=()=>get('learnedEncounters',[]);
function unitSummary(book){
    if(!book.enabled)return 'Você está usando o plano geral';
    const labels=workbookUnits.filter(u=>book.units.includes(u.id)).map(u=>'Unidade '+u.id+' · '+u.title);
    return labels.slice(0,2).join(' e ')+(labels.length>2?' · + '+(labels.length-2)+' '+(labels.length===3?'unidade':'unidades'):'');
}
// Each entry is tied to the meaning saved at lookup, including separate senses of watch.
const encounterPracticeCatalog=[
    ["block","quarteirão",["The bank is two blocks from my house.","How far is the bank?","Two blocks","One block","Three blocks"],["Walk one block, then turn left at the park.","When do you turn left?","After one block","Before the park opens","After three blocks"]],
    ["bread","pão",["We have cheese but no bread for our sandwiches.","What should we buy?","Bread","Cheese","Butter"],["Nina brings the bread. Leo brings the soup.","Who brings something to dip in the soup?","Nina","Leo","Both of them"]],
    ["library","biblioteca",["The library is closed today. I'll borrow the book tomorrow.","Where will I get the book?","At the library","At the bakery","At the station"],["Meet me outside the library after you return your books.","What should you do first?","Return the books","Buy a book","Wait outside"]],
    ["bakery","padaria",["The bakery opens at seven. I want fresh rolls for breakfast.","Where will I go at seven?","To the bakery","To the bank","To the library"],["Ana works at the bakery next to the bank.","Where does Ana make bread?","Next to the bank","Inside the bank","Across from the park"]],
    ["corner","esquina",["Wait on the corner where Oak Street meets Hill Street.","Where should you wait?","Where the streets meet","In the middle of the park","Inside the station"],["The café is on the corner. My house is halfway down the street.","Which place is where two streets meet?","The café","My house","Both places"]],
    ["bridge","ponte",["We cross the bridge to reach the village.","How do we get across the river?","Over the bridge","By train","By boat"],["The bridge is closed, so we take a boat.","Why do we need the boat?","We can't use the bridge","We lost our tickets","The village is closed"]],
    ["bus stop","ponto de ônibus",["Mila waits at the bus stop with her school bag.","What is Mila waiting for?","A bus","A plane","A boat"],["The bus stop is outside the clinic today.","Where should passengers wait?","Outside the clinic","Inside the school","Behind the bank"]],
    ["breakfast","café da manhã",["My breakfast is yogurt and a pear. Lunch is rice and beans.","What do I eat in the morning?","Yogurt and a pear","Rice and beans","An egg and toast"],["We have breakfast at home before we catch the train.","What happens first?","We eat at home","We catch the train","We arrive at work"]],
    ["lunch","almoço",["I pack a sandwich for lunch and an apple for later.","What will I eat at lunchtime?","A sandwich","An apple","Soup"],["Lunch is at noon. Please come ten minutes early.","When should you arrive for the meal?","Before noon","At noon","After noon"]],
    ["on foot","a pé",["The bus is late, so we go to class on foot.","How do we get to class?","We walk","We drive","We take the bus"],["Jo comes on foot. Ben rides a bike.","Who walks here?","Jo","Ben","Both of them"]],
    ["behind","atrás de",["The garden is behind the house. The shop is in front.","What is at the back of the house?","The garden","The shop","The street"],["My bag is behind the chair, not on the seat.","Where should you look for my bag?","At the back of the chair","On the seat","Under the table"]],
    ["next to","ao lado de",["Sit next to Sara. There is an empty chair by her desk.","Where should you sit?","Beside Sara","Behind the door","Across the room"],["The bakery is next to the hotel. The bank is across the road.","Which building is beside the hotel?","The bakery","The bank","The school"]],
    ["first name","primeiro nome",["My full name is Ana Lima. I write my first name on my cup.","What is on my cup?","Ana","Lima","Ana Lima"],["The teacher asks for Luis Costa's first name only.","How should he answer?","Luis","Costa","Luis Costa"]],
    ["last name","sobrenome",["Rita Melo signs the form. The last name goes in the second box.","What goes in the second box?","Melo","Rita","Rita Melo"],["Leo and Ana Silva share a last name.","Which part of their names is the same?","Silva","Leo","Ana"]],
    ["sister","irmã",["Eva is my sister. Her son is five.","Who is the boy's mother?","My sister","My aunt","My cousin"],["My sister and I visit our mother together.","Who comes with me?","My mother's daughter","My mother's sister","My mother's friend"]],
    ["umbrella","guarda-chuva",["Take my umbrella. It's raining outside.","What will help you stay dry?","The umbrella","A map","A wallet"],["My umbrella is by the door. My keys are on the table.","What should I pick up for the rain?","The item by the door","The item on the table","Both keys"]],
    ["wallet","carteira",["I keep the bus money in my wallet.","What should I open to pay?","My wallet","My notebook","My lunch box"],["I found a wallet with three coins inside.","What did I find inside the wallet?","Money","Tickets","Keys"]],
    ["often","com frequência",["I often cycle to work, about four days a week.","How common is the bike ride for me?","It happens many times","It never happens","It happens once a year"],["Rosa often calls on Sundays, but last Sunday she was busy.","Does Rosa call every single Sunday?","No, but she calls many Sundays","Yes, every Sunday","No, she never calls"]],
    ["shift","turno",["My shift starts at eight and ends at four.","When do I finish work?","At four","At eight","At noon"],["Ben works the night shift. Rosa works in the morning.","Who works after dark?","Ben","Rosa","Both of them"]],
    ["wait","esperar",["Wait here while I buy the tickets.","What should you do?","Stay here","Buy two tickets","Go inside now"],["We wait for Mia before we start the game.","When does the game start?","After Mia arrives","Before Mia arrives","While Mia is at home"]],
    ["yesterday","ontem",["Today is Friday. I washed my bike yesterday.","When did I wash it?","On Thursday","On Friday","On Saturday"],["I cooked yesterday. Today my brother is cooking.","Who cooked the day before today?","I did","My brother did","We both did"]],
    ["suitcase","mala",["My suitcase is full of clothes for the trip.","Where are my travel clothes?","In my suitcase","On the bed","In the closet"],["I leave my suitcase at the hotel and take a small bag to the beach.","What stays at the hotel?","My suitcase","My small bag","My towel for the beach"]],
    ["guest","convidado",["Each guest brings a card to my birthday party.","Who brings the cards?","The people I invited","Only the host","The neighbors who stayed home"],["I am a guest at Kim's wedding.","Why am I there?","Kim invited me","I work at the hotel","I am getting married"]],
    ["watch","relógio de pulso",["My watch is on my wrist. It says nine.","How do I know the time?","I look at my wrist","I call my friend","I check the wall"],["Tom lends me his watch so I can catch the train on time.","What can I check with it?","The time","The platform number","The ticket price"]],
    ["watch","assistir",["We watch a film after dinner.","What do we do after dinner?","See a film","Make a film","Read a book"],["I watch the game at home. My sister plays on the team.","Who is a spectator?","I am","My sister is","We both are"]],
    ["point out","indicar, mostrar qual é",["Please point out the bus stop on this map.","What am I asking you to do?","Show me its location","Drive the bus","Buy the map"],["I point out the red door to a visitor.","What does the visitor learn?","Which door I mean","Who painted the door","How much the door costs"]]
];

function practiceSense(term,pt){return normalizeTerm(term)+'|'+normalizeTerm(pt);}
const practiceSenses=new Map(encounterPracticeCatalog.map(row=>[practiceSense(row[0],row[1]),row]));
function nextPracticeDate(date,days){
    const next=new Date(date);
    next.setDate(next.getDate()+days);
    return next.toLocaleDateString('sv-SE');
}
function encounterPractice(){
    return get('encounterPractice',{history:{},round:null});
}
function consultedExamples(state){
    const candidates=[];
    for(const entry of encounters()){
        const key=practiceSense(entry.term,entry.pt||''),row=practiceSenses.get(key);
        if(!row)continue;
        const previous=state.history[key];
        let due=nextPracticeDate(entry.date,1);
        if(previous&&!(entry.date>previous.at&&due<previous.due))due=previous.due;
        if(due>day())continue;
        const examples=[0,1].filter(i=>!normalizeTerm(entry.context||'').includes(normalizeTerm(row[i+2][0])));
        if(!examples.length)continue;
        const example=examples.find(i=>i!==previous?.example)??examples[0];
        candidates.push({key,example,due});
    }
    return candidates.sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
}
function contextTile(){
    const state=encounterPractice(),n=state.round?state.round.items.length:consultedExamples(state).length;
    if(!n)return '';
    return tile(state.round?'Continuar rodada':'Praticar '+n+(n===1?' palavra consultada':' palavras consultadas'),'Palavras que você encontrou, agora em outras frases','context:start','cards');
}
function contextPage(){
    const round=encounterPractice().round;
    if(!round)return activitiesPage();
    const item=round.items[round.index];
    if(!item)return '<h1>Rodada concluída</h1><section class="card"><p>'+round.items.filter(x=>x.choice===0&&!x.help).length+' de '+round.items.length+' sem ajuda.</p>'+btn('Voltar às atividades','context:finish')+'</section>';
    const row=practiceSenses.get(item.key),[sentence,ask,...choices]=row[2+item.example];
    const answered=item.choice!==undefined;
    const options=item.order.map(i=>'<button class="context-choice" data-act="context:answer:'+round.index+':'+i+'" '+(answered?'disabled':'')+'>'+escapeText(choices[i])+'</button>').join('');
    return btn('← Atividades','activities','link')+'<h1>Palavras em contexto</h1><section class="card context-practice"><small>Palavra '+(round.index+1)+' de '+round.items.length+'</small><h2 lang="en">'+escapeText(sentence)+'</h2><p lang="en">'+escapeText(ask)+'</p><div lang="en">'+options+'</div>'+
        (answered?'<p role="status">'+(item.choice===0?'Você acertou.':'Resposta correta: '+escapeText(choices[0])+'.')+'</p><p>'+escapeText(row[0])+' · '+escapeText(row[1])+'</p>'+btn(round.index+1===round.items.length?'Concluir rodada':'Próxima palavra','context:next:'+round.index):
        item.help?'<p>'+escapeText(row[0])+' · '+escapeText(row[1])+'</p>':btn('Ver significado','context:help','link'))+'</section>';
}
function contextAction(action){
    const [,verb,index,answer]=action.split(':'),state=encounterPractice();
    let round=state.round;
    if(verb==='start'&&page==='activities'){
        if(!round){
            const items=consultedExamples(state).map(({key,example})=>({key,example,order:shuffled([0,1,2])}));
            if(!items.length){render();return;}
            round=state.round={items,index:0};
        }else{
            const saved=new Set(encounters().map(e=>practiceSense(e.term,e.pt||'')));
            round.items=round.items.filter((item,i)=>i<round.index||item.choice!==undefined||saved.has(item.key));
        }
        page='contextPractice';
    }else if(page==='contextPractice'&&round){
        const item=round.items[round.index];
        if(verb==='finish'&&!item){state.round=null;page='activities';}
        else if(!item)return;
        else if(verb==='help'&&item.choice===undefined)item.help=true;
        else if(verb==='answer'&&String(round.index)===index&&['0','1','2'].includes(answer)&&item.choice===undefined){
            item.choice=Number(answer);
            const old=state.history[item.key],at=Date.now();
            const streak=item.choice===0&&!item.help?(old?.streak||0)+1:0;
            state.history[item.key]={example:item.example,at,streak,due:nextPracticeDate(at,[1,3,7,14][Math.min(streak,3)])};
        }else if(verb==='next'&&item.choice!==undefined&&String(round.index)===index)round.index++;
        else return;
    }else return;
    put('encounterPractice',state);render();
}
function encountersHTML(){
    const rows=encounters(),known=rows.filter(r=>r.pt),pending=rows.length-known.length;
    const learned=archive(),entry=rows.find(r=>r.term===reviewingTerm);
    if(page==='encCard' && entry){
        const line=escapeText(entry.context.slice(0,entry.start))+'<mark>'+escapeText(entry.context.slice(entry.start,entry.end))+'</mark>'+escapeText(entry.context.slice(entry.end));
        let html=btn('← Minhas consultas','encClose','link')+'<h1>'+(entry.pt?'Revisão':'Para pesquisar')+'</h1><section class="card"><small>'+(entry.pt?(reviewIndex+1)+' de '+reviewQueue.length:'Significado em aberto')+'</small><h2>'+escapeText(entry.term)+'</h2><p>'+line+'</p>'+(entry.unit?'<p class="sub">Unidade '+entry.unit+'</p>':'');
        if(!entry.pt)return html+'<label for="encMeaning">Adicionar significado</label><input id="encMeaning" maxlength="240">'+btn('Salvar significado','encMeaning')+' '+btn('Copiar frase','encSentence','secondary')+'<p id="encStatus" role="status"></p></section>';
        return html+(revealed?'<p>'+escapeText(entry.pt)+'</p>'+btn('Já aprendi','encLearned','secondary')+' '+btn('Praticar mais','encPriority'):btn('Revelar significado','encReveal'))+'</section>';
    }
    let html=btn('← Biblioteca','library','link')+'<h1>Palavras que consultei</h1>';
    if(known.length)html+=btn('Revisar '+Math.min(known.length,5)+' '+(known.length===1?'termo':'termos'),'encReview');
    html+='<div class="enc-filters">'+[['all','Todas'],['pending','Para pesquisar · '+pending],['learned','Aprendidas · '+learned.length]].map(([key,label])=>'<button class="'+(key===encFilter?'':'secondary')+'" aria-pressed="'+(key===encFilter)+'" data-act="encFilter'+key+'">'+label+'</button>').join(' ')+'</div>';
    const list=encFilter==='learned'?learned:rows;
    html+='<section class="card">'+list.map((r,i)=>encFilter==='pending'&&r.pt?'':'<button class="enc-row" data-act="'+(encFilter==='learned'?'encRestore':'encItem')+i+'"><strong>'+escapeText(r.term)+'</strong><small>'+escapeText(r.pt||'Para pesquisar')+(r.unit?' · Unidade '+r.unit:'')+(encFilter==='learned'?' · Voltar à revisão':'')+'</small></button>').join('');
    if(!list.length || (encFilter==='pending' && !pending))html+='<p>'+(encFilter==='all'?'Segure uma palavra em inglês durante a prática para começar.':encFilter==='pending'?'Todas as consultas têm significado.':'Os termos marcados como aprendidos aparecerão aqui.')+'</p>';
    return html+'</section>'+btn('Copiar últimos 7 dias','encCopy','secondary')+'<p id="encStatus" role="status"></p><details><summary>Opções de lembrete</summary><label><input type="checkbox" id="wordReminder" '+(get('wordReminder',false)?'checked':'')+'> Lembrar semanalmente se houver palavras novas</label></details>';
}
function handleEncounter(action){
    const rows=encounters(),entry=rows.find(r=>r.term===reviewingTerm);
    if(action==='encCopy'||action==='encSentence'){
        const lines=action==='encSentence'&&entry?[entry.context]:rows.filter(r=>r.date>=Date.now()-7*DAY).map(r=>r.term+' — '+(r.pt||'para pesquisar')+'\n'+r.context);
        const status=document.querySelector('#encStatus');
        if(!lines.length){status.textContent='Nenhuma consulta nos últimos sete dias.';return;}
        const value=lines.join('\n\n');
        if(phone?.copyStudyText){phone.copyStudyText(value);status.textContent='Copiado.';}
        else if(navigator.clipboard)navigator.clipboard.writeText(value).then(()=>status.textContent='Copiado.',()=>status.textContent=value);
        else status.textContent=value;
        return;
    }
    if(action.startsWith('encFilter'))encFilter=action.slice(9);
    else if(action.startsWith('encRestore')){
        const learned=archive(),item=learned[Number(action.slice(10))];
        if(item){saveEncounters([item,...rows.filter(r=>r.term!==item.term)]);put('learnedEncounters',learned.filter(r=>r.term!==item.term));}
    }else if(action==='encReview'||action.startsWith('encItem')){
        reviewQueue=action==='encReview'?rows.filter(r=>r.pt).slice(0,5).map(r=>r.term):[rows[Number(action.slice(7))]?.term];
        reviewIndex=0;reviewingTerm=reviewQueue[0];revealed=false;page='encCard';
    }else if(action==='encReveal')revealed=true;
    else if(action==='encClose'){page='consults';reviewingTerm='';}
    else if(action==='encMeaning'&&entry){
        const meaning=document.querySelector('#encMeaning').value.trim();
        if(!meaning){document.querySelector('#encStatus').textContent='Digite um significado.';return;}
        entry.pt=meaning;saveEncounters(rows);page='consults';encFilter='all';
    }else if(entry && (action==='encLearned'||action==='encPriority')){
        if(action==='encPriority'){
            const f=readFocus();if(!f.terms.includes(entry.term))f.terms.push(entry.term);put('studyFocus',f);
        }else put('learnedEncounters',[entry,...archive().filter(r=>r.term!==entry.term)]);
        saveEncounters(rows.filter(r=>r.term!==entry.term));
        reviewingTerm=reviewQueue[++reviewIndex];revealed=false;page=reviewingTerm?'encCard':'consults';
    }
    render();
}
// Keep touch handles inside the quiz even when the Android overlay hides native handles.
function lookupHandles(root,area,initial,onChange){
    const words=[],walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);
    for(let node=walker.nextNode();node;node=walker.nextNode()){
        for(const match of node.data.matchAll(/[A-Za-zÀ-ÿ]+(?:['’\-][A-Za-zÀ-ÿ]+)*/g))
            words.push({node,start:match.index,end:match.index+match[0].length});
    }
    let first=words.findIndex(w=>w.node===initial.startContainer&&w.start===initial.startOffset);
    let last=words.findIndex(w=>w.node===initial.endContainer&&w.end===initial.endOffset);
    if(first<0||last<first)return ()=>{};
    const handles=['Início','Fim'].map((label,index)=>{
        const h=document.createElement('button');h.className='lookup-handle';
        h.setAttribute('aria-label',label+' da seleção');h.dataset.edge=index?'end':'start';root.appendChild(h);return h;
    });
    function rangeFor(i,j){
        const r=document.createRange();r.setStart(words[i].node,words[i].start);r.setEnd(words[j].node,words[j].end);return r;
    }
    function place(){
        if(!area.isConnected)return;
        const rects=rangeFor(first,last).getClientRects();if(!rects.length)return;
        const popup=root.querySelector('.lookup-panel');
        if(popup){
            const top=rects[0].top,bottom=rects[rects.length-1].bottom;
            const roomBelow=window.innerHeight-bottom;
            popup.classList.toggle('lookup-at-top',roomBelow<popup.offsetHeight+48 && top>roomBelow);
        }
        for(const [i,h] of handles.entries()){
            const rect=i?rects[rects.length-1]:rects[0];
            h.style.left=(i?rect.right:rect.left)+'px';h.style.top=(i?rect.bottom:rect.top)+'px';
        }
    }
    function update(i,target){
        const next=i?Math.max(first,target):Math.min(last,target);
        if(next===(i?last:first))return;
        if(i)last=next;else first=next;
        const r=rangeFor(first,last),selection=window.getSelection();selection.removeAllRanges();selection.addRange(r);
        const prefix=r.cloneRange();prefix.selectNodeContents(area);prefix.setEnd(r.startContainer,r.startOffset);
        const start=prefix.toString().length,text=r.toString(),term=text.toLowerCase().replace(/’/g,"'");
        onChange({term,pt:lookupDictionary().get(term)||'',context:area.textContent,start,end:start+text.length});place();
    }
    handles.forEach((h,i)=>{
        let dx=0,dy=0;
        h.onpointerdown=e=>{
            e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);
            const rect=rangeFor(i?last:first,i?last:first).getBoundingClientRect();
            dx=(i?rect.right-1:rect.left+1)-e.clientX;dy=(rect.top+rect.bottom)/2-e.clientY;
        };
        h.onpointermove=e=>{
            if(!h.hasPointerCapture(e.pointerId))return;
            e.preventDefault();e.stopPropagation();
            const hit=document.caretRangeFromPoint(e.clientX+dx,e.clientY+dy);
            if(!hit||!area.contains(hit.startContainer))return;
            const indices=words.map((w,n)=>({w,n})).filter(({w})=>w.node===hit.startContainer);
            if(!indices.length)return;
            update(i,(indices.find(({w})=>w.end>=hit.startOffset)||indices[indices.length-1]).n);
        };
        h.onkeydown=e=>{
            if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();
            update(i,Math.min(words.length-1,Math.max(0,(i?last:first)+(e.key==='ArrowRight'?1:-1))));
        };
    });
    place();document.addEventListener('scroll',place,true);window.addEventListener('resize',place);
    const observer=new MutationObserver(()=>{if(!area.isConnected)dispose();});
    observer.observe(root,{childList:true});
    function dispose(){observer.disconnect();document.removeEventListener('scroll',place,true);window.removeEventListener('resize',place);handles.forEach(h=>h.remove());}
    return dispose;
}
function installLookup(root){
    if(!root.addEventListener||!document.createRange)return;
    let timer,origin,panel,blockClick=false,disposeHandles;
    
    const cancel=()=>{clearTimeout(timer);origin=null;};
    const close=()=>{disposeHandles?.();disposeHandles=null;panel?.remove();panel=null;window.getSelection()?.removeAllRanges();};
    root.addEventListener('pointerdown',e=>{
        cancel();blockClick=false;
        if(panel && !panel.contains(e.target)){close();blockClick=true;return;}
        if(page!=='quiz'||panel||e.button!==0)return;
        const q=findQ(),area=e.target.closest('.story-body,.question,.vocab-card h1,.instruction,.answer b,.pieces button');
        if(!area)return;
        if(area.matches('.question') && [1,6].includes(q.dir))return;
        if(area.matches('.answer b') && (q.word||q.dir===0||q.dir===4))return;
        if(area.matches('.instruction') && q.word)return;
        const range=document.caretRangeFromPoint(e.clientX,e.clientY),node=range?.startContainer;
        if(node?.nodeType!==3||!area.contains(node))return;
        const offset=range.startOffset;const entry=lookupAt(node.textContent,offset,q);if(!entry)return;
        origin=[e.clientX,e.clientY];
        timer=setTimeout(()=>{
            if(!node.isConnected)return;
            if(!active.result && entry.pt){active.usedLookup=true;put(slot,active);}
            swipeOrigin=null;blockClick=true;
            range.setStart(node,entry.start);range.setEnd(node,entry.end);
            const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
            const rows=encounters(),wasLearned=archive().find(r=>r.term===entry.term);
            const before=entry.context.slice(0,entry.start);
            const boundary=before.match(/[.!?]\s+[^.!?]*$/);
            const from=boundary?boundary.index+boundary[0].match(/^[.!?]\s+/)[0].length:0;
            const tail=entry.context.slice(entry.end).search(/[.!?](?:\s|$)/);
            const contextStart=from>=0 && from<=entry.start?from:0;
            const saved={...entry,context:entry.context.slice(contextStart,tail<0?undefined:entry.end+tail+1),
                start:entry.start-contextStart,end:entry.end-contextStart,date:Date.now()};
            const single=Array.from(node.textContent.matchAll(/[A-Za-zÀ-ÿ]+(?:['’\-][A-Za-zÀ-ÿ]+)*/g)).find(m=>offset>=m.index&&offset<m.index+m[0].length);
            const token=single?.[0].toLowerCase().replace(/’/g,"'"),dual=token && token!==entry.term;
            const word=dual?{...saved,term:token,start:single.index-contextStart,end:single.index-contextStart+single[0].length,pt:lookupDictionary().get(token)||''}:saved;
            const save=item=>{
                const previous=encounters().find(r=>r.term===item.term);
                if(previous?.pt&&!item.pt)item.pt=previous.pt;
                saveEncounters([item,...encounters().filter(r=>r.term!==item.term)]);
                put('learnedEncounters',archive().filter(r=>r.term!==item.term));
            };
            if(!dual)save(saved);
            if(entry.pt && !active.result && (q.word || (area.matches('.pieces button') || normalizeTerm(entry.term)===normalizeTerm(q.answer)))){
                active.usedTranslation=true;put(slot,active);
            }
            panel=document.createElement('aside');panel.className='lookup-panel';panel.setAttribute('role','dialog');
            panel.innerHTML=dual?'<b>'+escapeText(word.term)+'</b><p>'+escapeText(word.pt||'Para pesquisar')+'</p><small>Nesta frase</small><p><b>'+escapeText(entry.term)+'</b> · '+escapeText(entry.pt)+'</p><button data-lookup="word">Salvar “'+escapeText(word.term)+'”</button> <button data-lookup="phrase">Salvar “'+escapeText(entry.term)+'”</button> <button data-lookup="close">Continuar exercício</button>':'<b>'+escapeText(entry.term)+'</b><p>'+escapeText(saved.pt||'Para pesquisar')+'</p><small>Salva em Palavras que consultei</small><div><button data-lookup="close">Continuar exercício</button> <button class="secondary" data-lookup="undo">Desfazer salvamento</button></div>';
            panel.insertAdjacentHTML('afterbegin','<small>Consulta na leitura</small>');panel.insertAdjacentHTML('beforeend','<small>Arraste as alças para ajustar o trecho.</small>');root.appendChild(panel);
            const restore=()=>{
                const previous=rows.find(r=>r.term===entry.term);
                const others=encounters().filter(r=>r.term!==entry.term);
                saveEncounters(previous?[previous,...others]:others);
                if(wasLearned&&!archive().some(r=>r.term===entry.term))put('learnedEncounters',[wasLearned,...archive()]);
            };
            let adjusted=null;
            disposeHandles=lookupHandles(root,area,range,newSelection=>{
                if(!dual&&!adjusted)restore();
                adjusted={...newSelection,unit:q.unit||0,date:Date.now()};
                if(adjusted.pt&&!active.result){active.usedLookup=true;put(slot,active);}
                if(adjusted.pt&&!active.result&&(q.word||area.matches('.pieces button')||normalizeTerm(adjusted.term)===normalizeTerm(q.answer))){
                    active.usedTranslation=true;put(slot,active);
                }
                panel.innerHTML='<b>'+escapeText(adjusted.term)+'</b><p>'+escapeText(adjusted.pt||'Para pesquisar')+'</p><button data-lookup="selection">Salvar seleção</button> <button data-lookup="close">Continuar exercício</button>';
            });
            panel.onclick=event=>{
                const choice=event.target.closest('[data-lookup]');if(!choice)return;
                if(choice.dataset.lookup==='selection'&&adjusted)save(adjusted);
                if(choice.dataset.lookup==='word')save(word);
                if(choice.dataset.lookup==='phrase')save(saved);
                if(choice.dataset.lookup==='undo')restore();
                const term=({word:word.term,phrase:saved.term,selection:adjusted?.term,close:!adjusted&&!dual?saved.term:null})[choice.dataset.lookup];
                close();
                root.querySelector('.lookup-receipt')?.remove();
                if(term){const note=document.createElement('p');note.className='lookup-receipt';note.setAttribute('role','status');note.textContent='✓ Palavra salva · '+term;root.querySelector('.response .measure')?.prepend(note);}
            };
        },500);
    });
    root.addEventListener('pointermove',e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>10)cancel();});
    for(const event of ['pointerup','pointercancel','scroll'])root.addEventListener(event,cancel,true);
    root.addEventListener('contextmenu',e=>{if(origin||panel)e.preventDefault();});
    root.addEventListener('click',e=>{if(blockClick&&!panel?.contains(e.target)){blockClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
}

