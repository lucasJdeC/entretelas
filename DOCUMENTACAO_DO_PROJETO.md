# EntreTelas — documentação completa do projeto

> Documento de referência da versão **V1.11.1**. Atualizado em 5 de dezembro de 2026.

> **Versão publicada:** o app roda no plano geral. O conteúdo das unidades do livro (Workbook) foi removido desta versão publicada; as menções ao Workbook no histórico de versões referem-se à versão interna.

## 1. Visão geral

**EntreTelas** é um aplicativo Android offline de prática de inglês em momentos curtos. Seu fluxo principal propõe uma atividade quando o celular é desbloqueado, sem substituir a tela de bloqueio do Android. Também há prática livre, biblioteca de conteúdos, revisão de erros, cartões de palavras, leitura em voz alta, temas, widgets e progresso local.

O projeto foi pensado para estudo recorrente e rápido. A pessoa escolhe o conteúdo que deseja praticar e o aplicativo alterna atividades para reduzir repetição. Todo o estado de estudo fica no aparelho.

| Item | Estado atual |
| --- | --- |
| Plataforma | Android 10 ou superior, API mínima 29 |
| Versão | V1.11.1, `versionCode` 38 |
| Nome do pacote | `br.com.entretelas.ingles` |
| Interface | HTML, CSS e JavaScript locais em uma WebView |
| Componentes Android | Java nativo |
| Internet | Não usada nem exigida |
| Armazenamento | Local ao aparelho |
| Backup automático | Desativado |

## 2. Objetivo e limites do produto

O objetivo é criar contato frequente com inglês de forma leve, aproveitando intervalos do dia. O desbloqueio é um convite ou uma janela de estudo, de acordo com a configuração da pessoa.

O aplicativo **não** é uma tela de bloqueio, não substitui a segurança do aparelho e não pode impedir de forma absoluta ações do sistema, como chamadas, alarmes, Início, Recentes ou a tela de emergência do Android. Essa limitação é intencional e necessária para segurança e compatibilidade. O modo automático mantém uma pergunta disponível por até dois minutos e possui saída de emergência.

## 3. Funcionalidades entregues

Na V1.4, a barra fixa contém Início, Atividades, Biblioteca e Ajustes. Fala e as atividades dirigidas ficam em Atividades; Temas fica em Ajustes → Aparência e temas. O histórico é acessível no Início. Ao abrir uma unidade na Biblioteca, seu conteúdo aparece sob demanda.

Na V1.5, Início → Últimos desafios guarda até 30 atividades por origem com enunciado, alternativas apresentadas, data, tema ou unidade, resultado e ajuda. Rever atividade abre uma tentativa separada e registra a última revisão no histórico, preservando a pontuação e a resposta original. As antigas contagens ficam disponíveis como estatísticas. O plano geral mantém filas de formatos por origem com memória compartilhada de conceitos e palavras difíceis.

### 3.1 Estudo e navegação

- **Início** reúne o convite para prática livre, progresso do dia, acesso à leitura em voz alta e estado dos desafios ao desbloquear.
- **Biblioteca** concentra o plano geral e as listas pessoais.
- **Temas** permite usar o visual original ou o tema especial de casas, com variações de estampa e modo de cor.
- **Ajustes** reúne regra da resposta, personalização visual, prioridades, monitor de desbloqueio e configuração dos widgets.
- **Praticar agora** inicia uma sessão sem esperar o próximo desbloqueio.
- **Revisar** oferece uma rodada de itens que tiveram erro ou resposta assistida.

### 3.2 Formatos de atividade

O plano geral reúne 112 expressões, cada uma com exercícios relacionados, e 54 palavras em três níveis para cartões.

| Formato | O que a pessoa faz |
| --- | --- |
| Palavra | Traduz uma palavra isolada por alternativas |
| Tradução para português | Escolhe o sentido em português de uma frase em inglês |
| Tradução para inglês | Escolhe como dizer em inglês uma frase em português |
| Lacuna | Completa uma frase com a palavra ou expressão adequada |
| Situação | Escolhe a frase mais apropriada para um contexto cotidiano |
| Leitura rápida | Responde uma pergunta curta sobre uma frase ou cena |
| Diálogo | Completa ou identifica uma fala em uma conversa curta |
| Ordem da frase | Monta uma frase em inglês tocando nas palavras na ordem correta |
| Interpretação de texto | Lê um texto curto original e responde perguntas de compreensão |

Em **Variado**, o plano geral completo busca 25% de palavras. A Biblioteca mostra as últimas 30 seleções por origem. Prática livre e desbloqueio mantêm rotações próprias, e uma atividade interrompida fica pendente para a próxima oportunidade. O seletor considera exposição anterior, conceitos recentes, itens de foco e revisões necessárias para evitar mostrar a mesma ideia em sequência.

Os desafios respeitam um intervalo por palavra difícil em inglês, compartilhado entre as unidades: 48 horas e 12 outras respostas após acerto independente, ou até o próximo dia após erro ou ajuda. O histórico e a prática livre oferecem exemplos de cada dinâmica.

### 3.3 Cartões de palavra

O carrossel apresenta até cinco cartões por rodada. A pessoa vê a palavra, revela ou responde a tradução e pode avançar para a próxima. No material que tem exemplos, há frase de uso.

### 3.4 Revisão e evolução

- Erros e acertos com ajuda entram na fila de revisão.
- Acertar sem ajuda remove o item da fila.
- Em uma revisão, erro ou resposta assistida agenda uma nova tentativa para o dia seguinte.
- Há sugestão opcional de avanço quando um nível específico acumula cinco conceitos acertados sem ajuda em pelo menos dois dias.
- O aplicativo registra respostas, acertos do dia, conceitos lembrados e prática independente.

### 3.5 Prioridades e listas pessoais

Em **Biblioteca → Meu estudo → Palavras difíceis**, é possível informar termos e temas, por exemplo `bread, comidas, transporte`, ou selecionar uma lista bilíngue já salva. No plano geral, aproximadamente uma em cada três oportunidades elegíveis dá preferência a esses conteúdos, respeitando um espaçamento de 48 horas quando houver alternativas.

Em **Biblioteca → Meu estudo**, a pessoa pode criar listas próprias. Cada linha deve ter um par, por exemplo:

```text
bread = pão
bus = ônibus = I take the bus every day.
```

É possível nomear cada lista e escolhê-la como plano de estudo. A lista antiga padrão é preservada como **Minha lista**.

### 3.6 Vocabulário básico e consultas durante a leitura

Na Biblioteca, Vocabulário básico oferece palavras e atividades mais simples. No plano geral usa o nível iniciante; listas pessoais preservam os termos escolhidos. Desativar a opção recupera a seleção normal.

Um toque longo consulta um glossário local, com preferência por expressões de várias palavras. A Biblioteca guarda o termo, o significado disponível, a frase e a unidade. A seção Palavras que consultei permite revelar a tradução, retirar o que já foi aprendido ou mover para as prioridades. A pessoa pode copiar as consultas recentes e habilitar uma notificação de segunda-feira. As alças de seleção permitem ampliar e reduzir o trecho por palavras antes de salvá-lo. Uma expressão reconhecida oferece escolha entre salvar a palavra tocada ou a expressão. Termos sem significado ficam em Para pesquisar e aceitam uma tradução manual. Aprendidas permite recolocar termos na revisão. O cartão Meu plano de estudo informa que você está usando o plano geral.

## 4. Conteúdo do livro (removido da versão publicada)

A versão interna do projeto incluía um catálogo de 12 unidades alinhado a um livro didático, com atividades, textos e interpretação. Esse conteúdo foi removido desta versão publicada: o app roda no plano geral (catálogo de expressões, situações do dia a dia e listas pessoais). O arquivo `workbook.js` permanece apenas como compatibilidade, com o workbook desativado, e `passages.js` foi removido. Os scripts de validação do Workbook (`check-study.cjs` e `check-lookup-ui.cjs`) também foram removidos desta versão publicada.

## 5. Desafio ao desbloquear

### Configuração

Em **Ajustes → Ativar desafios**, há dois modos:

1. **Convite por notificação**. O serviço detecta um desbloqueio elegível e envia uma notificação. A pessoa toca nela para estudar.
2. **Abrir pergunta automaticamente**. Após conceder a permissão de sobreposição do Android, uma janela aparece sobre os aplicativos com a pergunta.

O primeiro modo é recomendado para a primeira validação em cada aparelho. O segundo depende fortemente do fabricante, versão do Android, economia de bateria e permissões concedidas.

### Regra de resposta

A pessoa pode escolher se o botão **Pular pergunta** aparece ou não. Quando aparece, ele apenas dispensa a prática sem registrar resposta. Também pode usar a regra **Acertar para liberar**, que mantém o fluxo de estudo até que haja resposta correta, sempre preservando o acesso de emergência.

### Segurança, intervalo e recuperação

- Há um intervalo inicial de 30 minutos entre convites elegíveis. **Testar próximo desbloqueio** ignora esse intervalo uma vez para teste.
- A janela automática expira após dois minutos, evitando bloqueio indevido.
- O botão nativo **Emergência** abre uma confirmação e permite **Liberar agora**. A pergunta continua pendente para uma próxima oportunidade.
- Chamada ou áudio em uso adiam a atividade quando o Android fornece esse sinal.
- Se a janela automática não puder ser criada ou carregada, o serviço registra o motivo e usa o convite por notificação como alternativa.
- Após reiniciar o aparelho, o monitor precisa ser reativado manualmente.

## 6. Temas e personalização visual

O aplicativo mantém a identidade original EntreTelas e oferece tema especial de casas com Grifinória, Sonserina, Corvinal e Lufa-Lufa. Cada casa possui símbolo, paleta e duas estampas, **Clássica** e **Natalina**. O tema é aplicado tanto nas telas do aplicativo quanto no desafio ao desbloquear e nos widgets compatíveis.

O modo de exibição pode seguir o sistema, ser claro ou escuro. O tema especial adapta superfícies, contraste e detalhes para o modo escolhido, em vez de forçar uma interface clara. A personalização também inclui paleta, tamanho de leitura, fonte e prévia da atividade.

## 7. Widgets da tela inicial

O widget nativo pode ser adicionado pelo menu Widgets do Android ou pelo botão **Adicionar à tela inicial**, que pede confirmação ao sistema.

| Modo | Finalidade |
| --- | --- |
| Nota | Exibe uma anotação escrita pela pessoa |
| Dificuldades | Mostra palavras que precisam de mais atenção |
| Palavra fixada | Exibe um item fixado a partir de um resultado de prática |
| Agora eu lembro | Mostra recuperações agrupadas por semana, a partir da segunda-feira local |
| Cartões do meu estudo | Mostra palavra e tradução do plano ativo, com avançar e abrir prática |

No modo de cartões, tocar na palavra revela a tradução, **Próxima** troca o item e **Praticar** abre o aplicativo naquela palavra. Widgets distintos compartilham configuração de conteúdo, mas podem avançar em ritmos próprios.

## 8. Leitura em voz alta

**Leitura em voz alta** é uma atividade extra acessada pela tela inicial, não uma etapa obrigatória do desbloqueio. A pessoa lê um trecho, grava, reproduz sua tentativa e pode salvar a gravação. As duas mais recentes ficam disponíveis para comparação de evolução.

Há uma opção para convidar a reler após 14 dias. O Android também pode apresentar uma notificação própria, com acesso à leitura e adiamento para amanhã. O convite aparece na abertura do aplicativo ou depois de responder um desafio. **Depois** adia o lembrete para o dia seguinte.

O recurso atual não dá nota de pronúncia nem faz reconhecimento automático de fala. Essa escolha evita prometer avaliação imprecisa sem um mecanismo apropriado de reconhecimento e critérios pedagógicos. As gravações permanecem locais, em área privada sem backup, e a permissão de microfone só é pedida ao iniciar uma gravação.

## 9. Progresso, missões e recompensas

O painel mostra respostas, acertos do dia e itens lembrados. A seção opcional **Minhas conquistas** permite selecionar uma coleção e uma missão. As coleções oferecem marcas por:

- recuperar três itens diferentes que tiveram erro em dias anteriores
- acertar cinco itens diferentes sem ajuda
- praticar independentemente em três dias distintos

Trocar ou pausar uma missão não apaga marcas anteriores. A seção pode ser ocultada nos Ajustes. Os dados de recuperações semanais começaram a ser registrados na versão 0.9, portanto versões anteriores não podem reconstruir histórico semanal sem dados de erro datados.

## 10. Arquitetura técnica

### Organização do código

| Camada | Arquivos principais | Responsabilidade |
| --- | --- | --- |
| Activity principal | `app/src/main/java/br/com/entretelas/ingles/Main.java` | WebView, ponte limitada para JavaScript, cores do sistema, widgets e monitor |
| Desafio | `Challenge.java` e `QuestionWindow.java` | Activity de desafio e janela de sobreposição com barra de emergência |
| Monitor | `Monitor.java` | Serviço em primeiro plano que observa desbloqueios e dispara convite ou janela |
| Leitura | `Reading.java` | Permissão de microfone, gravação e reprodução locais |
| Widget | `StudyWidget.java` | Renderização e ações dos widgets nativos |
| Interface | `app/src/main/assets/index.html` e `style.css` | Telas, navegação, responsividade e temas |
| Catálogo geral | `deck.js` e `engine.js` | Questões-base, revisão, seleção e rotação |
| Compatibilidade do Workbook | `workbook.js` | Funções de compatibilidade com o workbook desativado (sem conteúdo de unidades) |
| Recursos de estudo | `study.js`, `rewards.js` e `app.js` | Listas, foco, progresso, missões e eventos da interface |
| Recursos Android | `app/src/main/res/` | Ícone, XML do widget, estilos e demais recursos |

### Comunicação entre interface e Android

A interface é empacotada dentro do APK e carregada por `https://appassets.androidplatform.net`. A WebView não recebe conteúdo remoto. A ponte JavaScript expõe somente operações necessárias, como iniciar ou pausar o monitor, atualizar widget, solicitar fixação de widget, abrir a atividade de leitura e ajustar cores de barras do sistema.

A política de segurança de conteúdo da página bloqueia origens externas por padrão. O manifesto também desativa tráfego em texto claro e backup automático.

## 11. Dados locais e privacidade

| Dado | Local | Observação |
| --- | --- | --- |
| Progresso, listas, ajustes e histórico de estudo | Armazenamento local da WebView | Apagar dados do app remove essas informações |
| Estado de widgets | `SharedPreferences` nativo, chave `widget-display` | Mantém modo, conteúdo e posição de cada widget |
| Estado do monitor | Preferências privadas do Android | Guarda ativação, modo e diagnóstico do serviço |
| Gravações de leitura | Diretório privado sem backup do app | Não é compartilhado automaticamente nem enviado à internet |

O aplicativo não tem servidor, conta, sincronização em nuvem, publicidade ou telemetria de uso. Por isso, trocar de aparelho ou apagar dados remove o histórico local. Uma futura sincronização precisa ser desenhada como funcionalidade nova, com consentimento e política de privacidade correspondente.

No estilo Natalino das quatro casas, a paisagem inclui neve, luzes na ponte e um pequeno pinheiro decorado à direita do castelo. O painel de leitura usa uma estampa de escudos da casa selecionada.

### Permissões

| Permissão | Motivo |
| --- | --- |
| Notificações | Exibir convite de prática e controles do monitor |
| Sobreposição de tela | Abrir pergunta automática sobre outros aplicativos, quando escolhida |
| Serviço em primeiro plano | Manter o monitor explicitamente ativo com notificação visível |
| Microfone | Gravar leitura em voz alta somente após ação da pessoa |

## 12. Construção do APK e entrega

### Requisitos de desenvolvimento

- JDK 17
- Android SDK 35
- Android Studio, caso seja desejado editar pelo IDE
- PowerShell e Node.js para o fluxo local de construção e testes

O projeto também pode ser aberto no Android Studio com Gradle 8.9 compatível com AGP 8.7.3. O script local não baixa dependências do projeto e procura ferramentas em `.toolchain` ou nas variáveis `JAVA_HOME` e `ANDROID_HOME`.

### Comandos

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-apk.ps1
node scripts/check-study.cjs
```

O APK gerado fica em:

```text
app/build/outputs/apk/debug/EntreTelas.apk
```

Para distribuir uma atualização de teste, use o mesmo arquivo de assinatura `.toolchain/signing/debug.jks`. Trocar a chave impede que o Android instale a nova versão sobre a anterior. Antes de gerar uma nova versão, atualize conjuntamente `versionCode` e `versionName` em `app/build.gradle` e no manifesto preparado por `scripts/build-apk.ps1`.

## 13. Estratégia de validação

### Testes automatizados atuais

`node scripts/check-glossary.cjs` valida a cobertura lexical do catálogo geral (todas as palavras do plano geral têm tradução no dicionário local).

O APK é compilado, alinhado e assinado pelo script de construção, que também verifica a assinatura ao final.

### Teste recomendado em aparelho

1. Instale o APK e abra o aplicativo.
2. Faça uma prática livre e confirme que o progresso e a revisão são atualizados.
3. Em Biblioteca, confira o resumo do plano geral e as listas pessoais.
4. Em Ajustes, ative o modo de convite, bloqueie e desbloqueie o aparelho e toque na notificação.
5. Depois teste abertura automática, concedendo a permissão de sobreposição. Use **Testar próximo desbloqueio**.
6. Com a janela aberta, teste Início, Recentes, retorno ao aplicativo, Emergência, pausa pela notificação, permissão revogada e reinício do telefone.
7. Teste cada modo de widget no lançador instalado do aparelho.
8. Grave uma leitura, reproduza-a, salve e confirme que as duas mais recentes aparecem para comparação.

Em aparelhos Samsung e outros fabricantes, também é importante desativar restrições agressivas de bateria para o aplicativo durante a validação, pois elas podem encerrar serviços em primeiro plano ou atrasar notificações.

## 14. Limites conhecidos e itens ainda em aberto

| Tema | Situação |
| --- | --- |
| Importar PDF do usuário dentro do app | Ainda não implementado. O app não é um leitor ou importador de PDF. |
| Avaliação automática de pronúncia | Ainda não implementada. Há gravação e comparação local, sem pontuação de fala. |
| Sincronização, login e backup entre aparelhos | Não implementados. O app é offline e local. |
| Lista de aplicativos essenciais liberados | Não implementada. O mecanismo de segurança atual usa emergência e expiração de dois minutos. |
| Distribuição pública | O APK atual é de teste local com assinatura de desenvolvimento. Publicação em loja exige chave de produção, política de privacidade e testes adicionais. |
| Comportamento de sobreposição | Varia por marca, Android, bateria e permissões. Deve ser validado no aparelho alvo. |
| Novos temas | A estrutura de temas permite acrescentar outros no futuro. |

## 15. Manutenção futura

Ao acrescentar uma funcionalidade, atualize esta documentação e o `README.md` quando o fluxo de uso mudar. Para conteúdos novos, preserve identificadores de conceito estáveis para que o histórico de revisão não se perca. Para uma unidade adicional, inclua conteúdo, texto de interpretação, filtros de seleção e testes no script de verificação.

Antes de qualquer distribuição, execute a suíte de estudo, gere o APK, instale-o sobre a versão anterior em ao menos um aparelho real e valide os fluxos de desbloqueio com as permissões novamente concedidas e revogadas. Mudanças em `Monitor.java`, `QuestionWindow.java`, permissões ou tema do desafio merecem sempre esse teste físico.

## 16. Roteiro para revisão após a V1.3

A V1.4 implementa a primeira entrega. A validação física de atualização e reprodução de voz no Galaxy segue pendente. A sequência abaixo define o escopo proposto de cada atualização. As seções seguintes detalham as funcionalidades por assunto.

### Plano de entregas por versão

| Versão | Entrega | Critério para fechar |
| --- | --- | --- |
| V1.4 · Navegação | Validar as três prévias juntas e então implementar as quatro abas, os atalhos de atividades, o Início simplificado, a Biblioteca por conteúdo e a grade de Ajustes com miniaturas dos widgets. Carregar cada unidade da Biblioteca ao expandir. | No Galaxy, encontrar conversa, unidades e widget; alterar a unidade e retornar à atividade; conferir claro/escuro, fonte ampliada, navegação assistida, desbloqueio e retomada de sessão após instalar sobre V1.3. Comparar abertura da Biblioteca com várias unidades. |
| V1.5 · Histórico e rotação | Registrar as novas atividades reais com origem, data, unidade, resultado e uso de ajuda. Permitir rever e consultar distribuição. Separar a fila de formatos por origem, com exposição recente compartilhada. | Alternar prática livre e desbloqueio, localizar a atividade exata, conferir o espaçamento de palavras difíceis e manter os registros antigos disponíveis como estatísticas. |
| V1.6 · Conteúdo piloto | Nas duas unidades mais usadas, acrescentar por unidade dois textos, três minidiálogos e exercícios em novos contextos. Escolher unidades pelo uso ou indicação da aluna; revisar inglês e gabaritos com a professora. | Usar ambas as unidades juntas e separadas; conferir nível iniciante, respostas, consulta de termos, rotação e preservação do progresso anterior. |
| V1.7 · Do widget à revisão | Guardar a frase automática tocada na Biblioteca, com tradução e unidade quando disponível. Revisá-la em Atividades. Abrir o editor pelo widget personalizado. | Guardar a frase correta mesmo perto da troca do intervalo, evitar duplicatas e validar a rotação em repouso, com economia de bateria e após reiniciar. |
| V1.8 · Cópia local | Abrir Dados do estudo na grade. Exportar categorias e restaurar por uma prévia visual com data, quantidades, conflitos e confirmação; incluir gravações por escolha explícita. | Restaurar numa instalação limpa e numa com dados existentes, mesclar palavras e testar arquivo inválido e interrupção sem perda parcial. |
| V1.9 · Navegação e Início | Barra flutuante com quatro abas, cartão de prática contextual, retomada da sessão e atalho de revisão. | Conferir destaque nas subtelas, fonte ampliada, último botão acessível e retomada de leitura após reabrir o app. |
| V1.10 · Fala | Em Atividades → Fala, reunir trecho, datas, primeira gravação, última gravação e nova tentativa; aproveitar o lembrete quinzenal. | Comparar duas leituras do mesmo trecho e reproduzir gravações anteriores após atualizar. |
| V1.11 · Pontos | Cada nova tentativa acertada de primeira sem ajuda vale 1 ponto, sem teto diário. Recuperar um conceito errado em dia anterior vale 3 ao todo. Replays do histórico não pontuam. | Conferir saldo e resgate após fechar ou retomar sessão, impedir crédito duplicado e avaliar o ritmo de ganho com uso real. |
| V1.12 · Tema permanente | Validar uma composição completa com texto longo e alternativas; expandir a proposta aprovada aos desafios, respeitando claro/escuro e tamanho da leitura. | Ler e responder confortavelmente no Galaxy com fonte ampliada e alternar entre o tema novo e os atuais. |

Na V1.11.1 a aba fixa Espaço abre o cenário. Cenários, loja, prévia de compra e edição da decoração são acessados conforme a ação; o saldo abre o extrato. Conquistas mantém missões, selos e cartões. O APK de teste inclui o painel Desenvolvedor e uma carteira local independente, excluída da cópia de estudo. O extrato mostra as últimas 100 movimentações. O quarto é gratuito. Luminária, samambaia e placa custam 80 pontos cada e podem ser equipadas independentemente nos dois cenários. A cafeteria custa 600 pontos e inclui 10 dias. Abastecer custa 35 por mais 10 dias a partir do vencimento ou da reabertura. O saldo, o objetivo, as compras, as composições e o vencimento ficam em Conquistas na cópia local. Restaurar uma cópia antiga sem carteira preserva a carteira atual.

O tema especial (1.500) e o hipogrifo (4.000) são metas futuras. A V1.11.2 inclui o Shih Tzu por 450 pontos. Ele mora no quarto e ganha uma porção no primeiro desafio concluído por dia após o resgate. Alimentá-lo consome uma porção e aumenta o vínculo uma vez ao dia. A simulação inclui uma porção inicial. O widget Meu companheiro permanece planejado. O editor guarda a composição de cada ambiente. Além das três peças clássicas, inclui caneca (90), flores (140), luminária de leitura (160), mural (180), vitrine (280) e lousa (200). O quarto contemporâneo inclui três paredes e duas escrivaninhas. A cópia de Conquistas inclui o interior e o companheiro. A expansão de conteúdo para as 12 unidades do Workbook foi entregue na V1.6.1. As opções de longo prazo permanecem abertas para decisão posterior.

### 1. Validar a navegação e a reformulação visual

| Aba fixa | Destino proposto |
| --- | --- |
| Início | Praticar agora, retomar sessão, progresso, histórico e conquistas. Destacar uma revisão ou releitura disponível. |
| Atividades | Prática variada e entradas Palavras, Leitura, Conversa e Fala. Mostrar unidades e nível ativos com atalho para alterar e retornar. A revisão aparece quando houver itens. Os nove formatos continuam dentro das experiências. |
| Biblioteca | Unidades, módulos futuros, nível, vocabulário básico, listas, prioridades, consultas e materiais da professora. Um material ou palavra pode abrir diretamente sua prática. |
| Ajustes | Estado da prática automática e Pausar/Retomar no topo. Grade com Desafios ao desbloquear, Widgets e Aparência e temas. Incluir Dados do estudo quando houver exportação e restauração. |

Preparar prévias de Atividades, Biblioteca e Ajustes com a mesma barra inferior. Usar a composição escura escolhida também como referência para o modo claro. Preservar as casas, o tamanho de leitura e a distinção entre os dois widgets por miniaturas. Validar com três tarefas no celular: praticar uma conversa, trocar unidades e editar a frase do widget. Verificar leitor de tela, fonte ampliada, voltar à origem e continuidade de uma sessão em andamento.

### 2. Ampliar conteúdo, melhorar o histórico e ajustar a rotação

- Escolher as duas unidades mais usadas pela aluna. Piloto por unidade: dois novos textos curtos, três minidiálogos e variações de contexto. Rever nível, preposições, expressões e distratores com a professora. Preservar os identificadores existentes.
- Mostrar as atividades reais no histórico, com frase, unidade, data, origem, resultado e ação Rever. Manter as contagens anteriores como estatísticas. Registrar se uma revisão foi feita com ajuda.
- No Workbook, compartilhar a memória dos conceitos vistos e separar a sequência dos formatos entre prática livre e desbloqueio. Medir repetição de pergunta, de conceito e de texto com uma e várias unidades, incluindo o espaçamento das palavras difíceis.
- Carregar os itens das unidades ao expandi-las na Biblioteca. Medir abertura em um Galaxy com várias unidades selecionadas.

### 3. Dar continuidade ao estudo e proteger os dados

- Na V1.7, o widget automático abre a frase exata tocada e oferece **Guardar para revisar**, com tradução e unidade quando disponível. A coleção fica em Biblioteca e a revisão em Atividades. O widget personalizado abre o editor. Medir rotação com aparelho em repouso, depois de reiniciar e com economia de bateria.
- **V1.8 — Ajustes → Dados do estudo.** O seletor de arquivos do Android exporta JSON versionado. A prévia mostra a data e permite selecionar categorias. Listas de mesmo nome recebem apenas palavras novas. Consultas, termos prioritários e frases do widget preservam os itens locais. Estatísticas (contadores e conceitos estudados) e conquistas (missões, selos e cartões) substituem a respectiva categoria após confirmação. O histórico de desafios, as sessões e as configurações permanecem no aparelho.
- A restauração do estudo prepara os valores em chaves alternadas e publica a seleção em uma única escrita. As gravações têm ZIP separado com data, identificadores, áudio e texto de cada leitura. O app valida as entradas em uma pasta privada temporária e apresenta a contagem de novas e repetidas. A confirmação publica o lote por renomeação atômica. Limites de leitura: 6 MB para JSON e 256 MB para o conteúdo descompactado de áudio.

### 4. Aula guiada (ideia adiada, sem versão definida)

Com uma aula real e a divisão de módulos confirmada, agrupar unidades sem perder a escolha individual. Receber resumo ou páginas indicadas e preparar material revisável em Markdown ou JSON com gabarito. Em Biblioteca, selecionar e consultar o pacote. Em Atividades, abrir uma aula guiada, como Uma ida ao mercado: diálogo curto com tradução opcional, escolha de resposta e aplicação em nova situação. Manter a atividade principal visível com fonte ampliada. A expansão para outras aulas depende do retorno do piloto.

### 5. Evoluir fala, conquistas e temas

- Na V1.10, Atividades → Fala mostra a primeira e a mais recente gravação do trecho selecionado, com datas e reprodução individual. O histórico inclui as intermediárias e os arquivos restaurados. O botão Gravar de novo usa o trecho exibido. O lembrete quinzenal continua opcional. Avaliar depois transcrição experimental e eventual feedback de pronúncia calibrado.
- Pilotar pontos, com valores sugeridos de 1 por conceito acertado sem ajuda no dia e bônus de 2 pela recuperação em outro dia. Evitar crédito duplicado ao retomar. Começar com resgate cosmético. Avaliar um pet opcional com nome, cenário e acessórios conforme o interesse.
- Testar um tema permanente além do sazonal, primeiro numa tela completa com texto longo, respostas e fonte ampliada.

### V1.13 — Recompensas especiais

O resgate do Hipogrifo custa 4.000 pontos e abre o Refúgio das Nuvens. O atalho aparece em Ambiente e Companheiro. Fazer uma reverência registra um dia de aproximação. Em Voar juntos, a pessoa segue três instruções em inglês para chegar ao lago, à torre e à montanha em ordem variável. Ao completar o percurso, o contador de voos avança. O refúgio tem acesso permanente.

Aurora de Inverno custa 1.500 pontos. A partir da V1.13.1, o resgate abre Aparência → Temas. Selecione Aurora de Inverno em Temas resgatados. A paisagem aparece nos cabeçalhos das cinco abas e nos desafios. A simulação acompanha a navegação até a pessoa sair dela. O app respeita a preferência de modo claro ou escuro. A carteira guarda a propriedade dos resgates, a seleção do tema, os dias de aproximação e os voos completos. Esses dados acompanham a cópia de conquistas. A edição de teste usa uma carteira separada.

### Atualizações V1.13.2 a V1.15

- **V1.13.2 — Espaço.** O ambiente reúne o prazo e a renovação, com Decorar e Explorar em inglês em uma grade adaptável. O refúgio fica em Companheiro. A carteira de simulação tem acesso aos créditos no topo.
- **V1.14 — Workbook.** Cada unidade recebeu quatro palavras e quatro frases inéditas com tradução nos dois sentidos e preenchimento de lacuna. São 192 atividades adicionais, 1.668 no total. O histórico recente considera 12 conceitos com uma unidade e 20 com várias. Quando o filtro tem poucos candidatos, o mais antigo volta a ficar disponível. Os identificadores das atividades anteriores foram preservados.
- **V1.15 — Identidade e navegação.** O livro aberto incorpora a ponta de um balão de conversa. O aplicativo usa uma variante monocromática nas notificações e mantém os brasões das casas nos temas. O botão Voltar no treino acompanha a origem, e o refúgio retorna à aba Companheiro. O teste visual cobre Quarto e Jardim em 320 e 360 pixels de largura com fonte ampliada. A avaliação com pessoas usando o Samsung permanece como etapa de feedback.

### V1.15.1 — Marca sazonal e percursos aprovados

Desde a V2.0.1, o livro usa gorro de 1º de dezembro a 15 de janeiro, inclusive. A arte original volta em 16 de janeiro. O Android alterna os atalhos de inicialização conforme a data local, com agendamento inexato para a próxima mudança e conferência ao abrir, reiniciar ou ajustar o relógio. O monitor de desbloqueio mantém o símbolo monocromático nas notificações.

Após o resgate de decoração, a pessoa pode experimentar a peça, confirmar sua posição ou decidir depois. A peça continua disponível em Minha coleção. Uma consulta por pressão longa mantém as alças de seleção e identifica a palavra salva quando a pessoa continua o exercício. Ao guardar uma frase do widget, a confirmação fica junto da frase e oferece acesso à Biblioteca ou à tela inicial do celular.

### V1.16 — Palavras em contexto

Em Atividades, a rodada opcional usa de uma a três consultas com um sentido disponível e dois exemplos revisados por sentido. A primeira revisão pode aparecer no dia seguinte à consulta. A seleção considera as consultas ativas da Biblioteca, inclusive as anteriores à instalação, e prioriza as revisões há mais tempo disponíveis. Um acerto independente aumenta o intervalo para 3, 7 e depois 14 dias. Erro ou consulta ao significado durante a questão marca revisão para o dia seguinte. Uma nova consulta pode antecipar a revisão. A rodada interrompida fica salva no aparelho. O histórico de intervalos integra a cópia de vocabulário. O desbloqueio continua usando sua própria seleção de desafios.

Próxima pauta para avaliação com o usuário: interações e experiência do hipogrifo. A atividade de escuta curta ficou como ideia futura, sem versão definida.

### V1.17 — Percurso do lago

O hipogrifo dourado retribui a reverência e libera Voar até o lago. Na aproximação, a pessoa segue “Land by the dock.”, com tradução opcional, alvos na paisagem e botões equivalentes. A resposta correta inicia o pouso articulado de sete segundos. Movimento reduzido ou Concluir sem animação permite chegar diretamente. Sair para o refúgio durante a animação cancela a chegada. Cada chegada completa incrementa os voos e a primeira guarda o postal do lago, acessível em Lugares visitados. A data do primeiro postal acompanha a cópia das conquistas. Visitas e voos anteriores são preservados. O treino anterior de três destinos continua em Treinar destinos.

### V1.18 — Torre ao entardecer e galeria

Após a reverência, o refúgio oferece dois destinos. Na Torre, a primeira visita pede a janela iluminada. Os voos concluídos alternam essa instrução com a do sino. A imagem e os botões acionam os mesmos três alvos. A tradução e as tentativas extras são livres. Sair antes de acertar preserva a contagem de voos.

A galeria usa a data original de cada postal na carteira ativa. O Lago mantém o campo da V1.17. A Torre acrescenta a data do primeiro acerto e um contador para alternar as instruções. Ambos acompanham o backup de conquistas.

### V1.19 — Escolher cenário

Em Espaço → Ambiente, Cenários abre um painel com miniaturas locais e a indicação do ambiente atual. Um toque aplica um ambiente adquirido. Os demais preservam o fluxo de prévia e resgate. Voltar ou tocar fora fecha o painel. A abertura dura 140 ms e a saída 85 ms, com aplicação independente da animação. A preferência por movimento reduzido suprime as transições.

### V2.0 — Central de lembretes

Ajustes mantém os quatro botões em grade e abre Lembretes logo abaixo. A central usa as preferências de palavras e de leitura já existentes. As demais opções começam desligadas. O limite diário de 1 a 6 (inicialmente 2) vale para notificações da central segundo o calendário local. Os horários são aproximados. Avisos simultâneos seguem a ordem palavras, leitura, vencimento, revisão, companheiro e inatividade até o limite escolhido.

- Palavras consultadas permite escolher o dia da semana. O padrão é segunda às 10h, quando há consultas novas.
- Leitura em voz alta usa a última gravação e inicia com intervalo de 14 dias. O convite permite adiar para amanhã.
- Revisões pendentes considera erros disponíveis para revisão de acordo com as unidades e o vocabulário selecionados.
- Companheiro considera o Shih Tzu da carteira real e se ele já comeu no dia.
- Ambientes avisa sobre vencimentos da cafeteria, do jardim e da cabana.
- Voltar a estudar usa a data da última resposta ou a ativação do lembrete quando ainda não há respostas. Envia um convite por período de inatividade.

ReminderCenter centraliza o agendamento Android. Mantém localmente as preferências, as datas necessárias e o controle de envios. Reinício, instalação de atualização e alterações de horário ou fuso recalculam o alarme. As permissões de notificação dependem do Android. O limite não inclui a notificação de serviço da prática ao desbloquear.
