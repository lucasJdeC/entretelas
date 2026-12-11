# App de inglês com desafios ao desbloquear o celular

*Conceito v2.1 · escopo atual: uso pessoal e de amigos próximos · revisado após avaliação técnica e de mercado · 23/11/2026*

## 0. Parecer de viabilidade

**É possível realizar? Sim. Para uso pessoal e de amigos próximos é mais simples do que um lançamento público, desde que todos usem Android.**

- **Android: viável.** O comportamento central (um desafio logo após o desbloqueio, que não some ao apertar Início) é tecnicamente possível com a permissão de “exibir sobre outros apps” e um serviço em primeiro plano, sem usar a API de Acessibilidade. No escopo atual, o risco restante é o mecanismo funcionar em cada aparelho do grupo.
- **iOS: fora do escopo atual.** A versão original não é possível no iOS, e uma versão adaptada depende de uma autorização da Apple com prazo incerto. Amigos com iPhone ficam de fora nesta fase.
- **Mercado: já tem concorrentes, mas isso pesa pouco agora.** A diferenciação (seção 3) só importa se o app for aberto ao público.
- **Escopo: realizável por uma pessoa.** O MVP é enxuto (200 a 300 itens, sem loja e sem contas) e depende do protótipo da Fase 0 passar nos critérios da seção 6.

**Limite desta análise:** a avaliação se baseia na documentação oficial do Android e da Apple, nas políticas da Google Play e em relatos públicos de desenvolvedores. Nada foi testado em aparelhos reais. Por isso a Fase 0 existe: ela transforma as estimativas abaixo em fatos antes de qualquer investimento maior.

## Escopo atual: uso pessoal e de amigos próximos

Por enquanto o app é só seu e de amigos próximos. Isso dispensa a Google Play, a monetização e quase toda a exigência legal, e reduz o conteúdo e o prazo do MVP. O desafio ao desbloquear continua sendo o centro do produto.

**Premissa a confirmar:** todos os usuários têm Android. Quem usar iPhone fica de fora nesta fase (seção 2.2).

### O que muda no escopo atual

- **Distribuição:** APK assinado enviado direto ao grupo, sem revisão de loja.
- **Aparelhos:** o app só precisa funcionar nos celulares do grupo, não em todas as marcas.
- **Conteúdo:** 200 a 300 itens revisados, em três níveis.
- **Teste:** você e 3 a 5 amigos por pelo menos 2 semanas já valem como beta.
- **Dados:** tudo local, sem conta, sem telemetria e sem backup em nuvem. O backup é manual, por exportação de arquivo.
- **Fora por enquanto:** monetização, rankings e Play Console.
- **Questões legais:** bem mais leves. Se algum amigo for menor de idade, convém avisar os responsáveis.

### O que continua obrigatório

- Saída de emergência sempre visível e modo de segurança que libera o aparelho se o app falhar. Com amigos usando, um bug que deixe alguém sem o celular custa mais caro do que no uso só seu.
- Permissões explicadas antes de pedidas, pausas planejadas e a semana de adaptação.
- Nenhum amigo ativa o modo rígido sem ter visto a regra e a saída de emergência.

### Requisitos para construir

- Aparelho físico para testar: o emulador não reproduz bem o bloqueio de tela nem a economia de bateria. O ideal é testar no seu celular e em um de cada amigo que vai usar.
- Android Studio, Kotlin, Jetpack Compose e banco local Room.
- Compilar mirando o Android 15 ou superior, que tem o comportamento mais restrito conhecido para serviços em primeiro plano.
- Android mínimo: o do aparelho mais antigo do grupo. Sugestão: Android 10 ou superior, onde começam as restrições para abrir telas em segundo plano.
- Uma chave de assinatura guardada com cuidado: sem a mesma chave, não dá para atualizar o app por cima nos celulares dos amigos.

### Como instalar no celular de um amigo

1. Gerar o APK assinado (versão de release), aumentando o número de versão a cada atualização.
2. Enviar o arquivo por link ou mensageiro.
3. No celular, permitir “instalar apps desconhecidos” para o app que abriu o arquivo (navegador ou mensageiro) e instalar. O Play Protect pode avisar que o app não foi verificado; isso é esperado.
4. Abrir o app e seguir o onboarding: permissão de exibir sobre outros apps, notificações, exclusão da economia de bateria e, só se usar o gatilho por app, o acesso a estatísticas de uso.
5. Fazer o desafio de teste do app, bloquear e desbloquear o celular para ver o desafio aparecer.
6. Para atualizar, enviar o novo APK assinado com a mesma chave; os dados ficam.

### Checklist de testes antes de entregar a um amigo

- O desafio aparece após desbloquear, inclusive depois de reiniciar o aparelho e depois de horas parado.
- Apertar Início reabre o desafio pendente sem “pisca-pisca”; apagar a tela retoma de onde parou.
- Ligações, alarmes e apps essenciais escolhidos não são afetados.
- A saída de emergência funciona com o toque longo e informa quando o modo volta.
- Com o app forçado a falhar, o modo de segurança libera o aparelho e desativa o modo com aviso.
- Tudo funciona em modo avião.
- Atualizar por cima mantém o histórico.
- A economia de bateria do fabricante não mata o serviço (conferir na tela “saúde do modo”).

### O que volta se o app for aberto ao público

Declarações da Google Play, idade mínima e consentimento com assessoria jurídica, modelo comercial, conteúdo maior (500 a 1.000 itens), telemetria opcional, backup entre aparelhos e a versão iOS adaptada.

## 1. O que mudou em relação à versão anterior

O conceito central foi mantido: o desbloqueio vira um momento curto de prática de inglês, com dois modos de liberação, saída de emergência, revisão de erros e progresso. O que foi acrescentado ou ajustado:

- **Plataforma explícita.** Android primeiro; iOS como adaptação posterior, com expectativas honestas.
- **Gatilhos configuráveis.** Além do desbloqueio, a pessoa pode escolher desafios ao abrir apps específicos ou em horários.
- **Semana de adaptação.** O modo rígido não é o padrão no primeiro dia.
- **Válvulas de segurança como parte do produto**, com desenho concreto (seção 4.6), inclusive um modo de segurança automático quando o app falha.
- **Modelo de aprendizado definido:** revisão espaçada simples e distinção entre acerto independente e acerto com ajuda.
- **Estratégia de conteúdo**, que antes estava em aberto.
- **Diferenciação de mercado** voltada a quem fala português brasileiro.
- **Arquitetura, roadmap com critérios de go/no-go, riscos e decisões em aberto.**

A versão 2.1 reduz o escopo para uso pessoal e de amigos próximos, sem mudar o conceito. O que muda e o passo a passo de instalação estão na seção “Escopo atual”.

## 2. Avaliação técnica

### 2.1 Android

**Como o fluxo funciona na prática**

1. **Detectar o desbloqueio.** Desde o Android 8, apps modernos não recebem eventos implícitos do sistema por declaração no manifesto; é preciso registrar o receptor em tempo de execução. Isso exige que o app tenha um **serviço em primeiro plano** ativo, com notificação fixa. É um custo inevitável e deve ser explicado à pessoa.
2. **Abrir a tela do desafio.** A partir do Android 10, apps em segundo plano têm restrições para iniciar telas. Uma das exceções é o app ter recebido do usuário a permissão de exibir sobre outros apps (SYSTEM\_ALERT\_WINDOW). Portanto, o app precisa pedir essa permissão no onboarding.
3. **Android 15 muda um detalhe importante.** Para apps que miram o Android 15 ou superior, ter essa permissão deixou de bastar para iniciar serviços em primeiro plano a partir do segundo plano: é preciso também ter uma janela de sobreposição visível. Consequência para o projeto: o serviço deve ser iniciado com o app visível (quando a pessoa ativa o modo) e reiniciado com cuidado após o boot do aparelho. **Testar no protótipo** quais tipos de serviço podem ser iniciados após reinicialização.
4. **“Segundo bloqueio” firme, mas não absoluto.** Não é possível impedir de forma garantida o botão Início. O padrão que apps de bloqueio usam é detectar que a pessoa saiu e reabrir o desafio pendente, com uma trava contra reaberturas em sequência (efeito “pisca-pisca”). Isso entrega o comportamento descrito no conceito (desafio continua pendente) sem tentar “prender” o aparelho, o que também é mais saudável do ponto de vista ético.

**Acessibilidade: evitar.** A Google Play permite o uso da API, mas exige declaração específica no Play Console e aviso destacado com consentimento para apps que não sejam ferramentas de acessibilidade. Há relatos de rejeições por esse motivo. Para o gatilho “ao abrir um app específico”, a alternativa mais leve é o acesso a estatísticas de uso (permissão concedida manualmente nas configurações), que é menos invasiva.

**Fabricantes e bateria.** Alguns fabricantes encerram serviços em segundo plano de forma agressiva. Análises de apps do mesmo tipo já registraram o desafio “às vezes não aparecer”. Mitigações: guia de configuração por marca (Xiaomi, Samsung, Motorola, entre outras), pedido de exclusão da otimização de bateria, verificação periódica de saúde do serviço e aviso claro ao usuário quando o modo estiver inativo.

**Tela de bloqueio nativa.** O app não substitui a tela de bloqueio do sistema, por segurança e por política. O desafio vem depois do desbloqueio, como no conceito. Uma variante é exibir uma Activity sobre a tela de bloqueio (antes de digitar o PIN), mas ela não faz parte do conceito e fica fora do MVP.

**Distribuição.** No escopo atual, o caminho é um APK assinado enviado direto ao grupo, sem Google Play (passo a passo na seção “Escopo atual”). Em um lançamento público, seria preciso justificar a permissão de sobreposição e o tipo de serviço em primeiro plano na Google Play e cumprir a exigência de API alvo vigente.

**Avaliação do Android:** viável, esforço médio, risco principal em confiabilidade entre aparelhos.

### 2.2 iOS

- **Não há API para um segundo bloqueio no desbloqueio.** Apps não podem desenhar sobre o sistema nem interceptar o desbloqueio. O conceito original, como escrito, não existe no iOS.
- **O que existe:** as APIs de Tempo de Uso (Family Controls, Managed Settings, Device Activity) permitem “escudar” apps ou categorias escolhidos pela pessoa, com uma tela de escudo personalizável.
- **Autorização da Apple.** Para distribuir, é preciso solicitar o entitlement de Family Controls, e a solicitação vale também para cada extensão do app. Desenvolvedores relatam esperas de semanas sem retorno.
- **Limitações relatadas.** Abrir o app principal a partir do escudo é restrito, então o fluxo típico é: tentar abrir o app bloqueado, ver o escudo, tocar no botão ou notificação, responder ao desafio no app e liberar o app por um tempo. Há também relatos de instabilidade em versões recentes do iOS (gatilhos de limite que não disparam, permissão de Tempo de Uso que se perde).
- **Prova de viabilidade.** Há apps na App Store que fazem exatamente esse modelo de “quiz para abrir apps” (por exemplo, QuizPass, VocaLock e LearnScreen).
- **Widgets de tela de bloqueio.** Mostram cartões de vocabulário e, em alguns casos, permitem interação, mas não impõem nenhuma exigência.

**Avaliação do iOS:** a versão adaptada (“desafio para abrir apps escolhidos”) é viável, com aprovação da Apple e esforço maior. Fica para a Fase 3.

**No escopo atual:** distribuir para amigos com iPhone exigiria TestFlight ou instalação ad hoc, e a documentação da Apple informa que o entitlement de distribuição do Family Controls é necessário para distribuir o app, inclusive em perfis Ad Hoc e App Store. Por isso, amigos com iPhone ficam de fora por enquanto. Uma alternativa simples para eles seria apenas a prática livre (por exemplo, uma versão web), sem exigência no desbloqueio.

### 2.3 Resumo da viabilidade

- Desafio ao desbloquear, Android: **viável** (validar na Fase 0).
- Desafio ao abrir apps específicos, Android: **viável**, usando acesso a estatísticas de uso.
- Desafio ao desbloquear, iOS: **não viável**.
- Desafio ao abrir apps específicos, iOS: **viável com autorização da Apple**.
- Modo offline, listas pessoais, revisão espaçada, áudio por voz sintetizada do aparelho: **viáveis nas duas plataformas**.
- Exigência 100% inescapável: **não viável e não desejável** (conflita com o princípio de saída de emergência).

### 2.4 Tecnologia recomendada

- **Android nativo (Kotlin + Jetpack Compose)** para o motor de bloqueio, que depende de serviços, permissões e janelas do sistema. Frameworks multiplataforma acrescentam uma camada de ponte justamente onde há mais risco.
- **Banco local (Room)** para conteúdo, histórico e estado de revisão; **WorkManager** para tarefas periódicas.
- **Conteúdo em formato JSON versionado**, independente de plataforma, para reaproveitar no iOS depois.
- **Voz sintetizada do próprio aparelho** para áudio no MVP, sem custo e funcionando offline.
- **Sem conta de usuário no MVP.** Dados locais, com exportação e backup opcional depois.

## 3. Mercado e diferenciação

**Já existe:** UnlockYourBrain (quiz ao desbloquear, Android; uma análise antiga já citava falhas ocasionais em que a pergunta não aparecia), WordBit (estudo na tela de bloqueio, Android, com atualização recente), CashVoca (vocabulário no desbloqueio), além de vários apps de iOS que bloqueiam apps até concluir um quiz de vocabulário ou que exibem palavras em widgets.

**Consequência:** a proposta “aprender no desbloqueio” sozinha não é um diferencial. O que pode ser, e precisa ser validado com usuários:

1. **Pacto explícito com válvulas de segurança visíveis.** Confiança como característica do produto, não como letra miúda.
2. **Aprendizado medido com honestidade.** Distinguir acerto independente de acerto com ajuda e usar revisão espaçada para mostrar o que a pessoa de fato retém.
3. **Feito para falantes de português brasileiro.** Explicações em português, falsos cognatos, erros típicos e pronúncia.
4. **Listas pessoais** ligadas ao trabalho, à escola ou a uma viagem.
5. **Offline e privacidade local.**

**No escopo atual**, a concorrência importa pouco: o objetivo é resolver o seu uso e o dos amigos. Esta seção volta a pesar se o app for aberto ao público.

## 4. Conceito atualizado (v2)

### 4.1 Visão

O desbloqueio do celular vira uma oportunidade breve de praticar inglês. Depois de desbloquear a tela normalmente, a pessoa encontra uma pergunta curta e a conclui conforme a regra escolhida antes de continuar. O desafio é a porta de entrada; o restante do app (conteúdo, personalização, progresso, rotina) dá sentido e continuidade ao estudo. O app complementa outras formas de estudo e não promete fluência.

### 4.2 Público inicial

Por enquanto, você e amigos próximos, de iniciantes a quem já tem alguma base, em uso voluntário e sem lançamento público. A faixa etária mínima e a política para adolescentes só precisam ser definidas se o app for aberto ao público (seção 4.13). Outros idiomas e matérias ficam como visão futura.

### 4.3 Gatilhos (novo)

- **Ao desbloquear (padrão no Android).**
- **Ao abrir apps escolhidos** (opcional no Android; principal no iOS).
- **Em horários definidos**, com intervalo mínimo entre desafios.

O gatilho e o modo de liberação são escolhas independentes.

### 4.4 Jornada

- **Apresentação direta** da regra, dos modos, das saídas de emergência e do que o app precisa do aparelho (permissão de sobreposição, notificação fixa, exclusão da economia de bateria), **explicando o motivo de cada permissão antes de pedi-la**.
- **Demonstração** de uma pergunta, mostrando o que acontece ao acertar, errar ou pedir ajuda.
- **Configuração em poucos passos:** objetivo, nível (avaliação breve e opcional), modo, frequência, temas. Uma configuração pronta permite começar rápido.
- **Semana de adaptação (novo).** Nos primeiros 7 dias o padrão é “Responder e aprender”, com uma pergunta por sessão. Depois, o app oferece, sem forçar, subir para “Acertar para liberar”.
- **Meta de sessão (novo):** até cerca de 10 segundos, com resposta por um toque como padrão e teclado só em atividades de escrita.

### 4.5 Regras de liberação

- **Acertar para liberar.** Para continuar, a pessoa chega à resposta correta. Erro gera dica ou explicação e nova tentativa, sem espera punitiva, sem perda de pontos e sem aumento automático de questões. Após erros repetidos, o app mostra um exemplo resolvido e pede uma confirmação simples, que ainda exige resposta correta.
- **Responder e aprender.** Basta responder e revisar o resultado e a explicação.
- **Desafio pendente.** Sair para a tela inicial não conta como conclusão. O app detecta a saída e reabre o desafio pendente, com trava contra reaberturas em sequência. Apagar a tela não gera acerto nem sequência de desafios: ao voltar, a atividade continua de onde parou.
- **Aumentos de exigência** só entram em vigor depois de a nova regra ser mostrada e confirmada.

### 4.6 Válvulas de segurança (novo)

O conceito original prometia saída de emergência e tolerância a falhas. Na v2 isso ganha desenho concreto:

- **Saída de emergência sempre visível**, acionada com um toque longo de cerca de 2 segundos (atrito mínimo para evitar toques acidentais). Libera o aparelho naquela situação, sem punição e sem apagar progresso. Mostra quando o modo volta.
- **Exceções automáticas:** ligação em andamento ou recebida, alarme, chamada de emergência e apps essenciais escolhidos pela pessoa (mapas, transporte, bancos, comunicação).
- **Modo de segurança.** Se o serviço falhar, a tela do desafio travar ou o app ficar sem conteúdo, o aparelho é liberado e o modo se desativa sozinho após falhas repetidas, com um aviso claro. Uma falha do app nunca deixa a pessoa sem o celular.
- **Pausas planejadas** (por horas, por dia, até retomar), sempre com indicador visível e sem cobrança acumulada ao voltar.
- **Transparência de uso das saídas.** O app mostra, sem julgamento, quantas vezes a saída foi usada. Se o uso for muito frequente, sugere reduzir a frequência ou o nível de exigência.
- **Pagamento nunca bloqueia o aparelho.** Nenhuma assinatura, anúncio ou limite de plano interrompe a liberação nem a saída de emergência.

**Valores iniciais sugeridos** (a ajustar nos testes): toque longo de 2 segundos na saída de emergência; modo de segurança após 3 falhas seguidas; intervalo de cerca de 3 segundos entre reaberturas do mesmo desafio, para evitar o “pisca-pisca”.

### 4.7 Conteúdo

- **Base inicial:** vocabulário frequente, expressões do cotidiano e estruturas simples, em temas como alimentação, casa, família, estudos, trabalho, viagens, compras, transporte, saúde e lazer.
- **Formatos do MVP:** tradução de palavras (nos dois sentidos) e completar frases, ambos em múltipla escolha. **Formatos seguintes:** associação, compreensão de frase, resposta escrita (com aceitação de equivalentes quando o objetivo é o significado), áudio com voz sintetizada. Atividades de fala continuam opcionais e nunca obrigatórias.
- **Estratégia de produção de conteúdo (novo):** itens escritos ou gerados com apoio de IA e **sempre revisados por pessoa** antes de entrar no banco; cada item tem objetivo claro, resposta defensável e explicação curta em português. Meta do MVP: cerca de 500 a 1.000 itens bem feitos em três níveis, em vez de milhares sem revisão.
- **Sinalização de questões ruins:** a pessoa pode marcar uma questão como confusa; o item é substituído sem prejuízo ao progresso e entra numa fila de revisão.
- **Direitos de uso:** listas de palavras e textos de terceiros só entram com licença compatível; a origem de cada lista é registrada.
- **Listas pessoais:** palavras e expressões com significado, exemplo e tema, combinadas ao conteúdo do app.

**No escopo atual**, o banco inicial tem 200 a 300 itens, por volta de 70 a 100 por nível. O formato de cada item está na seção 5.

### 4.8 Aprendizado e revisão (novo detalhamento)

- **Revisão espaçada simples**, no estilo de caixas (Leitner) com poucos intervalos, é suficiente para o MVP. Um algoritmo mais sofisticado só se os dados reais justificarem.
- **Cada resposta é registrada como independente ou com ajuda.** Um acerto logo após uma dica não conta como domínio; o item volta em outro dia e em outra frase.
- **Mistura de novidade e revisão** ajustável pela pessoa. Com dificuldade frequente, o app simplifica e oferece mais apoio; com facilidade consistente, propõe avanços pequenos.
- **Indicador principal de progresso:** itens recordados de forma independente em revisões posteriores, não o número de respostas.
- **Prática livre:** sessões maiores, revisão de erros e de temas, sem bloquear nem desbloquear nada.

**Regra inicial de revisão (cinco caixas).** Caixa 1: volta no mesmo dia; caixa 2: em 1 dia; caixa 3: em 3 dias; caixa 4: em 7 dias; caixa 5: em 21 dias. Acerto independente sobe uma caixa; acerto com ajuda mantém a caixa; erro volta à caixa 1. São valores iniciais, a ajustar com o uso.

### 4.9 Personalização

- **Aparência:** tema claro, escuro ou automático, cores, tamanho de texto, modo simples com menos animações e sons, com contraste preservado.
- **Conteúdo:** nível, objetivo, temas, listas, formatos e proporção entre novidade e revisão.
- **Frequência:** a cada desbloqueio (padrão), por horários ou com intervalo mínimo; meta diária com pausa automática opcional.
- **Intensidade:** uma pergunta por sessão (padrão). Sequências mais longas só por escolha explícita, com a quantidade informada de antemão.
- **Acessibilidade e contexto:** textos maiores, alternativas ao som e à imagem, modo só texto para ambientes silenciosos.

### 4.10 Telas

- **Desafio:** pergunta, opções, dica, confirmação; resultado e explicação breve; ação seguinte inequívoca.
- **Painel:** estado do modo (ativo, pausado, gatilhos), meta do dia, atividades concluídas, resumo da evolução.
- **Biblioteca:** temas, níveis, listas pessoais, favoritos e itens em revisão.
- **Progresso e histórico:** prática por dia, temas trabalhados, itens que precisam de revisão, erros com explicações, e separação entre respostas independentes e com ajuda.
- **Configurações:** aparência, acessibilidade, nível, temas, gatilhos, modo, exceções e privacidade, com exemplos do efeito de cada escolha.
- **Saúde do modo (novo):** tela que mostra se as permissões e a economia de bateria estão corretas e orienta a corrigir.

### 4.11 Rotina e situações especiais

- **Desbloqueios próximos:** com “a cada desbloqueio”, nova sessão; com intervalo ativo, a liberação vale até o fim do período.
- **Interrupções:** atividade interrompida continua pendente, sem contar como erro nem aumentar a quantidade de perguntas.
- **Sem internet:** tudo funciona com o conteúdo já baixado.
- **Equilíbrio:** se houver abandono ou incômodo frequente, o app sugere menos frequência ou desafios mais simples; a decisão é da pessoa. O app não incentiva desbloqueios desnecessários para somar atividades.

### 4.12 Motivação

- Metas de prática, dias de participação, temas concluídos e conteúdos consolidados; conquistas visuais desativáveis.
- Nenhuma mensagem de culpa por dia sem uso, e nenhuma perda de aprendizado acumulado.
- Sem rankings nem comparação pública; compartilhar progresso é sempre uma escolha.

### 4.13 Confiança, privacidade e menores

- **Dados locais por padrão.** O app registra apenas o necessário para o estudo (respostas, itens, tempo de sessão), explica o que guarda e permite consultar, exportar, apagar e reiniciar tudo.
- **Sem leitura do conteúdo de outros apps.** Pela escolha de não usar Acessibilidade, o app não vê o que aparece na tela.
- **Permissões explicadas antes de pedidas**, cada uma com o motivo em linguagem simples.
- **Menores de idade:** o uso de um app que restringe o acesso ao celular por adolescentes exige atenção às regras brasileiras de proteção de crianças e adolescentes (LGPD e legislação específica para ambiente digital). **Definir a idade mínima e o consentimento com assessoria jurídica antes do lançamento público.**

**No escopo atual**, nada disso exige formalização: os dados ficam no aparelho de cada pessoa e o app não coleta nada. Cada amigo deve saber o que o app guarda e como apagar.

### 4.14 Modelo comercial (hipótese)

- **Gratuito:** experiência principal completa (desafio, dois modos, conteúdo básico, revisão, progresso).
- **Pago (hipótese):** coleções especializadas, relatórios detalhados, mais personalização e backup entre aparelhos.
- **Regras inegociáveis:** nada de anúncios na tela de desafio; pagamento nunca é exigido para concluir uma atividade, recuperar o aparelho ou usar a saída de emergência.

**No escopo atual** não há cobrança nem plano pago. Esta seção só vale se houver lançamento.

## 5. Arquitetura recomendada (MVP Android)

- **Serviço de monitoramento** em primeiro plano, com receptor de eventos de tela registrado em tempo de execução, trava anti-reabertura e verificação de saúde.
- **Tela do desafio** (Activity em tela cheia) com estado persistido: retoma exatamente onde parou.
- **Motor de sessão:** escolhe o próximo item (novidade ou revisão), aplica a regra do modo, registra independente/com ajuda e atualiza a revisão espaçada.
- **Gerenciador de exceções e pausas:** ligações, alarmes, apps essenciais, horários e pausas.
- **Módulo de segurança:** contador de falhas, liberação automática e desativação do modo com aviso.
- **Camada de conteúdo:** pacotes JSON versionados, importados para o banco local; listas pessoais no mesmo formato.
- **Telemetria mínima e opcional**, anonimizada, apenas para medir continuidade e falhas (com consentimento).

**No escopo atual**, telemetria, contas e backup em nuvem ficam de fora. O backup é manual, por exportação do histórico e das listas em um arquivo.

**Formato do item de conteúdo** (um item por pergunta, em JSON versionado):

```json
{
  "id": "voc-0001",
  "tipo": "traducao",
  "nivel": "iniciante",
  "tema": "alimentacao",
  "enunciado": "O que significa apple?",
  "opcoes": ["maçã", "janela", "cadeira"],
  "correta": 0,
  "dica": "É uma fruta.",
  "explicacao": "Apple é maçã. Exemplo: I eat an apple every day.",
  "origem": "autoral"
}
```

O campo `origem` registra de onde veio o item (autoral, gerado e revisado, ou lista de terceiros com licença).

## 6. Roadmap e critérios de validação

### Fase 0: protótipo técnico (1 a 2 semanas, estimativa)

Objetivo: provar o mecanismo, sem conteúdo real. Um serviço, uma pergunta fixa e a saída de emergência.

**Critérios de go/no-go (sugestão):**

- O desafio aparece de forma consistente após o desbloqueio em todos os aparelhos do grupo (o seu e os dos amigos que vão usar).
- Funciona após reinicialização e após horas de aparelho parado.
- Sair para a tela inicial reabre o desafio pendente sem efeito “pisca-pisca”.
- Ligações e alarmes não são afetados.
- Consumo de bateria atribuível ao app em nível aceitável.
- Se o resultado for ruim nos aparelhos do grupo, o plano passa a ser o gatilho “ao abrir apps escolhidos” ou um modelo mais suave baseado em notificação e widget.

### Fase 1: MVP Android (4 a 8 semanas no escopo atual, estimativa para uma pessoa)

Núcleo: desafio ao desbloquear, dois modos, uma pergunta por sessão, 200 a 300 itens em três níveis, dicas e explicações, revisão espaçada simples, painel de progresso, frequência e pausas, aparência básica, acessibilidade básica, saída de emergência e modo de segurança.

### Fase 2: beta fechada (2 a 4 semanas)

3 a 5 pessoas (você e os amigos) por pelo menos 2 semanas. Medir continuidade de uso, motivo de pausa ou desativação, uso da saída de emergência, percepção de incômodo e **recordação dos conteúdos em revisões posteriores** (o indicador mais importante).

### Fase 3: expansão

Opcional, só depois de validar o uso pessoal: listas pessoais avançadas, áudio, pronúncia, relatórios, gatilho por app, versão iOS adaptada (pedir o entitlement da Apple cedo, pois o prazo é incerto), outros idiomas e matérias.

*As estimativas de tempo são suposições para uma pessoa trabalhando sozinha e devem ser revistas depois da Fase 0.*

## 7. Riscos e mitigações

- **O mecanismo não funciona de forma confiável em todos os aparelhos.** Fase 0 com critérios; guias por marca; tela de saúde do modo; plano alternativo por gatilho ou notificação.
- **Rejeição ou restrição na Google Play.** Não usar Acessibilidade; justificar permissões com clareza; vídeo e textos de divulgação; plano B por APK.
- **Abandono no primeiro dia ruim.** Semana de adaptação, modo suave, sugestões de reduzir a exigência, reativação gentil sem culpa.
- **Abuso da saída de emergência.** Atrito mínimo, contador transparente e sugestão de ajuste, sem punição.
- **Conteúdo fraco ou insuficiente.** Meta enxuta, revisão humana, sinalização de itens ruins e expansão gradual.
- **Concorrência.** Diferenciação por pacto claro, medição honesta, público brasileiro e privacidade; validar essas hipóteses na beta.
- **Dependência da Apple (iOS).** Entrar depois do Android; não prometer o desbloqueio no iOS.
- **Questões legais com menores e dados.** Definir idade mínima, minimizar dados e consultar assessoria jurídica.
- **Percepção de coerção.** Comunicar o app como ferramenta de autocontrole voluntário, com controle sempre nas mãos da pessoa.

**No escopo atual**, os riscos que mais pesam são o mecanismo falhar em algum aparelho do grupo, um amigo ficar sem acesso ao celular por falha do app (mitigado pelo modo de segurança e pela saída de emergência) e o abandono depois da primeira semana. Os riscos de Google Play, concorrência, questões legais e iOS só voltam se o app for aberto ao público.

## 8. Decisões em aberto

1. Quais celulares e versões do Android o grupo usa? Alguém usa iPhone? (A premissa atual é que todos usam Android.)
2. Conteúdo: totalmente autoral, gerado por IA com revisão humana ou misto? (Recomendação: misto, com revisão humana obrigatória.)
3. Como os amigos recebem o APK e as atualizações (link, grupo de mensagens) e quem dá suporte.
4. Algum amigo é menor de idade? Se sim, avisar os responsáveis.
5. Nome e identidade visual, que podem esperar.
6. Prática livre também como versão web? (Opcional; serviria também a amigos com iPhone.)
7. O app será aberto ao público no futuro? Se sim, voltam Google Play, aspectos legais, monetização e iOS.

## 9. Fontes consultadas

- Android Developers: mudanças de comportamento do Android 15 (https://developer.android.com/about/versions/15/behavior-changes-15)
- Android Developers: restrições para iniciar atividades em segundo plano (https://developer.android.com/guide/components/activities/background-starts)
- Android Developers: limites de execução em segundo plano do Android 8 (https://developer.android.com/about/versions/oreo/background)
- Google Play Console Help: política da API de Acessibilidade (https://support.google.com/googleplay/android-developer/answer/10964491)
- Apple Developer: configurando o Family Controls (https://developer.apple.com/documentation/xcode/configuring-family-controls)
- Apple Developer Forums: tags Screen Time, Family Controls e Managed Settings (https://developer.apple.com/forums/tags/screen-time)
- Páginas públicas de lojas e análises de apps concorrentes (UnlockYourBrain, WordBit, CashVoca, QuizPass, VocaLock, LearnScreen)

*Este documento é uma análise técnica e de produto, não substitui aconselhamento jurídico.*
