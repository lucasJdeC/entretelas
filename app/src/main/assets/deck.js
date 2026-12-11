// Each line groups expressions from the same context. Both translation directions are available.
const source = `Café da manhã|I'd like some tea.=Eu gostaria de chá.|Is the coffee hot?=O café está quente?|Pass the butter, please.=Passe a manteiga, por favor.|We need more bread.=Precisamos de mais pão.
No restaurante|A table for two, please.=Uma mesa para dois, por favor.|Can we see the menu?=Podemos ver o cardápio?|The soup is cold.=A sopa está fria.|Could we have the bill?=Pode trazer a conta?
Na cozinha|Chop the onions.=Pique as cebolas.|Boil the water.=Ferva a água.|Preheat the oven.=Preaqueça o forno.|Stir the soup.=Mexa a sopa.
No mercado|How much is this?=Quanto custa isto?|Do you sell rice?=Vocês vendem arroz?|I brought a bag.=Eu trouxe uma sacola.|Keep the change.=Fique com o troco.
Em casa|The door is open.=A porta está aberta.|The window is stuck.=A janela está emperrada.|The light is on.=A luz está acesa.|The keys are upstairs.=As chaves estão no andar de cima.
Rotina|I wake up early.=Eu acordo cedo.|I take a shower.=Eu tomo banho.|I walk to work.=Eu vou a pé para o trabalho.|I get home late.=Eu chego tarde em casa.
Família|My sister lives nearby.=Minha irmã mora perto.|My uncle is visiting.=Meu tio está nos visitando.|Our twins are asleep.=Nossos gêmeos estão dormindo.|My cousin called yesterday.=Minha prima ligou ontem.
Apresentações|What's your name?=Qual é o seu nome?|Nice to meet you.=Prazer em conhecer você.|Where are you from?=De onde você é?|This is my friend.=Este é meu amigo.
Direções|Turn left at the corner.=Vire à esquerda na esquina.|Go straight ahead.=Siga em frente.|Cross the street.=Atravesse a rua.|It's next to the bank.=Fica ao lado do banco.
No ônibus|Where is the bus stop?=Onde fica o ponto de ônibus?|Does this bus stop downtown?=Este ônibus para no centro?|I missed my bus.=Perdi meu ônibus.|Get off at the next stop.=Desça no próximo ponto.
No aeroporto|Where is gate six?=Onde fica o portão seis?|My flight is delayed.=Meu voo está atrasado.|Here is my passport.=Aqui está meu passaporte.|I only have a backpack.=Só tenho uma mochila.
No hotel|I have a reservation.=Tenho uma reserva.|Is breakfast included?=O café da manhã está incluído?|Can I have a towel?=Pode me dar uma toalha?|What time is checkout?=A que horas é a saída do hotel?
No trabalho|I'll send the report.=Vou enviar o relatório.|The meeting starts at nine.=A reunião começa às nove.|We met the deadline.=Cumprimos o prazo.|Can we take a break?=Podemos fazer uma pausa?
Na escola|Open your notebook.=Abra seu caderno.|Read the first sentence.=Leia a primeira frase.|Write down the answer.=Anote a resposta.|Raise your hand.=Levante a mão.
Aprendendo|Could you repeat that?=Pode repetir isso?|How do you spell it?=Como se soletra isso?|What does it mean?=O que isso significa?|Please speak slowly.=Por favor, fale devagar.
Tempo|It might rain.=Talvez chova.|It's windy outside.=Está ventando lá fora.|The sky is clear.=O céu está limpo.|It's getting colder.=Está ficando mais frio.
Horários|It's half past eight.=São oito e meia.|See you at noon.=Até o meio-dia.|We leave at dawn.=Saímos ao amanhecer.|I'll be there after lunch.=Estarei lá depois do almoço.
Compras|Can I try this on?=Posso experimentar isto?|Do you have a smaller size?=Tem um tamanho menor?|I'd like a refund.=Gostaria de um reembolso.|The jeans are too tight.=A calça jeans está apertada demais.
Lazer|Let's go for a walk.=Vamos dar uma caminhada.|The tickets sold out.=Os ingressos esgotaram.|I enjoy drawing.=Gosto de desenhar.|Do you play chess?=Você joga xadrez?
Planos|I'm free on Friday.=Estou livre na sexta-feira.|Let's meet at the park.=Vamos nos encontrar no parque.|Can we go later?=Podemos ir mais tarde?|I'll let you know.=Vou avisar você.
No telefone|Can you hear me?=Você consegue me ouvir?|The line is busy.=A linha está ocupada.|I'll call you back.=Vou ligar de volta.|Leave a message.=Deixe um recado.
Sentimentos|I'm proud of you.=Tenho orgulho de você.|I'm a little nervous.=Estou um pouco nervoso.|What a relief!=Que alívio!|That surprised me.=Isso me surpreendeu.
No passeio|The museum is closed.=O museu está fechado.|Can we take pictures?=Podemos tirar fotos?|The tour takes an hour.=O passeio dura uma hora.|Admission is free.=A entrada é gratuita.
Na cidade|The streets are crowded.=As ruas estão lotadas.|The bridge is nearby.=A ponte fica perto.|The library opens tomorrow.=A biblioteca abre amanhã.|The square is quiet.=A praça está tranquila.
Pequenos imprevistos|I lost my wallet.=Perdi minha carteira.|My battery is low.=Minha bateria está fraca.|The elevator is broken.=O elevador está quebrado.|I forgot my umbrella.=Esqueci meu guarda-chuva.`;
const deck = source.split('\n').flatMap((line,g)=>{
    const [theme,...rows]=line.split('|');
    const pairs=rows.map(v=>v.split('='));
    return pairs.flatMap(([en,pt],i)=>[0,1].map(dir=>({
        id:g+'-'+i+'-'+dir, concept:g+'-'+i, theme, en, pt,
        prompt:dir ? pt : en, answer:dir ? en : pt,
        options:pairs.map(pair=>pair[dir ? 0 : 1]), dir
    })));
});
// The Portuguese reference disambiguates sentences with multiple grammatical completions.
const gaps = [
    'tea hot butter bread','table menu soup bill','Chop Boil Preheat Stir','much rice bag change',
    'door window light keys','early shower walk late','sister uncle twins cousin','name meet from friend',
    'left straight street bank','stop downtown missed next','gate delayed passport backpack',
    'reservation breakfast towel checkout','report meeting deadline break','notebook sentence answer hand',
    'repeat spell mean slowly','rain windy clear colder','eight noon dawn lunch','try smaller refund tight',
    'walk tickets drawing chess','Friday park later know','hear busy back message','proud nervous relief surprised',
    'closed pictures hour free','crowded nearby tomorrow quiet','wallet battery elevator umbrella'
];
for(const q of deck.filter(q=>q.dir===0)){
    const [g,i]=q.concept.split('-').map(Number);
    const options=gaps[g].split(' '),answer=options[i];
    deck.push({...q,id:q.concept+'-2',dir:2,prompt:q.en.replace(new RegExp('\\b'+answer+'\\b','i'),'_____'),options,answer});
}
