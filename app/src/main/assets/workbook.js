// EntreTelas — plano geral (versão publicada).
// O conteúdo das unidades do livro (Workbook) foi removido desta versão publicada.
// O app roda no plano geral: catálogo de expressões, situações do dia a dia e listas pessoais.
// As definições abaixo existem apenas para compatibilidade com o restante do app,
// sempre com o workbook desativado. Nenhum conteúdo de aula está incluído aqui.
const workbookUnits = [];
const workbookExpansion = [];
const wordContrasts=[["surname","sobrenome","apelido","nome","idade","Apelido se diz nickname."],["relatives","parentes","relações","conhecidos","colegas","Parents significa pais; relatives significa parentes."],["fabric","tecido","fábrica","molde","costura","Fábrica se diz factory."],["push","empurrar","puxar","abrir","segurar","Puxar se diz pull."],["novel","romance literário","novela de televisão","notícia","revista","Novela de televisão se diz soap opera."],["college","faculdade","colégio de ensino básico","escritório","curso de idiomas","No inglês americano, college é uma instituição de ensino superior."],["pasta","massa alimentícia","pasta de documentos","bandeja","panela","Para uma pasta de documentos, use folder."],["bookshop","livraria","biblioteca","banca de jornal","papelaria","Library significa biblioteca; bookshop e bookstore significam livraria."],["costume","fantasia de vestir","costume habitual","uniforme escolar","casaco","Um costume de uma comunidade é um custom."],["pretend","fingir","pretender fazer algo","lembrar","adivinhar","Para dizer que pretende fazer algo, use intend ou plan."],["exit","saída","êxito","bagagem","chegada","Êxito se diz success."],["reunion","reencontro","reunião de trabalho","ensaio","desfile","Uma reunião comum de trabalho é uma meeting."]];
function workbookSettings(){ return {enabled:false, units:[], format:'mix'}; }
function workbookItems(units){ return []; }
function unitDeck(id){ return []; }
function workbookQuestion(id){ return null; }
function inWorkbookScope(q, book){
    book = book || workbookSettings();
    return book.enabled ? (q.topic==='workbook' && book.units.includes(q.unit)) : q.topic!=='workbook';
}
function storyForQuestion(q){ return {title:'', lines:[], questions:[]}; }
function unitCountLabel(n){ return n===1 ? '1 unidade marcada' : n+' unidades marcadas'; }
function storeWorkbook(enabled, units, format){}
function saveWorkbook(enabled){ page='plan'; render(); window.scrollTo(0,0); }
function workbookPage(){ return planPage(); }
