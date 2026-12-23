# Tarefas

## Plano: tabela do Brasileirão com atualização automática no computador

Ferramenta: Node.js (já instalado, v26). Sem bibliotecas extras.

### Itens
- [x] 1. Pesquisar como o site da CBF entrega os dados
  - Os dados vêm de JSON do próprio site (`/api/cbf/...`). O código do campeonato muda por ano e é lido da página HTML.
- [x] 2. Criar `config.json` (ano, destaque, zonas de cores)
- [x] 3. Criar `atualizar.js`
  - Mudança no plano: em vez de calcular a classificação, usamos a classificação oficial da CBF (mais simples, já tem os critérios de desempate).
- [x] 4. Testar com 2026: os 380 jogos somam exatamente a tabela oficial (0 diferenças). 2027 mostra "ainda não publicada".
- [x] 5. Criar `index.html` (tabela, cores das zonas, Vasco destacado, jogos por rodada)
- [x] 6. Conferir no navegador. Corrigido: a página quebrava se o navegador bloqueasse o sessionStorage.
- [x] 7. Agendamento "Competicoes Vasco 2027" (antes "Tabela Brasileirao") no Windows, a cada 15 min, sem janela. Testado: rodou e gravou no log.
- [x] 8. `LEIA-ME.md`

## Plano 2: simulador + escudos próprios

### Como vai funcionar
- A página ganha duas abas: **Tabela oficial** (a de hoje) e **Simulador**.
- No Simulador aparece a lista de jogos por rodada, com dois campos de placar em cada jogo. Ao digitar um placar, a classificação ao lado é recalculada na hora.
- Dois modos, com um botão para escolher:
  - **Do zero**: todos os 380 jogos em branco, como se o campeonato não tivesse começado.
  - **A partir de hoje**: os jogos já disputados ficam com o placar real e só os que faltam ficam em branco.
- Os placares digitados ficam salvos no navegador (não somem ao recarregar). Um botão "Limpar" apaga tudo.
- A atualização automática não mexe nos seus palpites.
- O desempate do simulador segue a CBF: pontos → vitórias → saldo → gols pró → confronto direto → menos vermelhos → menos amarelos → ordem alfabética.
- Escudos: copiar os da pasta `D:\Escudos dos Times e Foto dos Estadios\BRASILEIRÃO 2027` para `escudos/` do projeto. Quem não tiver escudo próprio usa o da CBF.

### Itens
- [x] 1. Copiar os escudos e criar a lista time → arquivo (FLAMENGO01, FLUMINENSE01; Botafogo, Chapecoense, Internacional e Remo vêm da pasta BACKUP)
- [x] 2. Usar os escudos próprios na tabela oficial
- [x] 3. Criar o cálculo da classificação com os desempates
- [x] 4. Testar o cálculo: com todos os jogos reais de 2026, tem que dar a mesma ordem da CBF
  - Corrigido: faltavam os cartões no desempate (Mirassol x Grêmio) e o aproveitamento era arredondado (a CBF corta).
- [x] 5. Criar a aba Simulador (placares, modos, salvar, limpar)
- [x] 6. Conferir no navegador: digitar placares e ver a tabela mudar
- [x] 7. Atualizar o LEIA-ME

### Limites
- O simulador só tem jogos quando a CBF publica a tabela de jogos de 2027. Até lá, dá para testar com 2026.

## Plano 3: mais campeonatos (Carioca, Copa do Brasil, Sul-Americana 2027)

### O que muda na página
- Setas ‹ › ao lado do nome do campeonato no topo para trocar: Brasileirão → Carioca → Copa do Brasil → Sul-Americana.
- O campeonato escolhido fica lembrado. Abas "Tabela oficial" e "Simulador" continuam em todos.
- Cada campeonato tem o seu formato:
  - **Brasileirão**: como está hoje.
  - **Carioca**: Taça Guanabara (2 grupos de 6) + quartas, semi e final em chave + Taça Rio + quadrangular do rebaixamento.
  - **Copa do Brasil**: só mata-mata. Cada fase mostra os confrontos (ida, volta, soma e pênaltis) e quem passou.
  - **Sul-Americana**: 8 grupos de 4 + mata-mata (playoffs, oitavas, quartas, semi e final).

### Simulador em cada um
- **Carioca**: digita os placares da Taça Guanabara, a tabela dos grupos muda e a chave das quartas se monta sozinha (1º A x 4º A etc.). Dá para simular até o campeão.
- **Copa do Brasil**: digita os placares (e pênaltis se empatar) e vê quem passa. As fases seguintes dependem de sorteio da CBF, então só aparecem depois do sorteio.
- **Sul-Americana**: simula os grupos (tabela muda) e os confrontos já sorteados.

### De onde vêm os dados (pesquisado)
| Campeonato | Fonte | Observação |
|---|---|---|
| Copa do Brasil | CBF (mesmo site do Brasileirão) | 2027 já existe na CBF, sem jogos ainda |
| Sul-Americana | API pública da ESPN | não é da CONMEBOL; a CONMEBOL não deixa ler os dados sem navegador |
| Carioca | ge.globo (tabela e chave) + FERJ (lista de jogos) | o ge já mostra o Carioca 2027 com os jogos da 1ª rodada (13/01) |

- ESPN e ge não são fontes oficiais nem têm garantia: podem mudar sem aviso. Para uso pessoal tudo bem; se for mostrar em live, os dados (placares) não são problema, e os escudos são os seus.

### Itens (um campeonato por vez, testando cada um)
- [x] 1. Reorganizar o projeto para vários campeonatos (comum.js, fontes/, dados/<id>.js, pagina.js). Brasileirão conferido: 0 diferenças.
- [x] 2. Setas ‹ › no topo para trocar de campeonato
- [x] 3. Carioca: ge + FERJ, grupos A/B, 36 jogos da Taça Guanabara (os sem data ficam em "Jogos ainda sem data"), chave automática até a final e Taça Rio. Testado no simulador.
- [x] 4. Copa do Brasil: CBF, 9 fases de 2026, ida/volta/pênaltis. 2027 mostra "não publicado".
- [x] 5. Sul-Americana: ESPN, 7 fases de 2026, os 8 grupos batem com a tabela oficial.
  - Corrigido: desempate da CONMEBOL (saldo antes de vitórias).
- [x] 6. Escudos do Carioca (8 novos, conferidos um a um)
- [x] 7. Tarefa agendada atualiza os 4 (testada), testes (6 passando) e LEIA-ME

### Pendências conhecidas
- Quadrangular do rebaixamento do Carioca: só aparece quando o ge definir os times; o simulador não monta esse grupo sozinho.
- Mata-mata do Carioca com jogos reais: o formato dos jogos dentro da chave do ge ainda não foi visto (só aparece quando houver jogos). Conferir nas quartas de 2027.
- Placares do Carioca dependem da FERJ publicar os jogos de 2027.

### Limites
- O Carioca de 2026 não dá mais para testar pelo ge (ele só mostra 2027). Os testes do Carioca serão com os jogos de 2026 da FERJ e com a 1ª rodada de 2027.
- Em 11/12 o site da CBF ficou fora do ar por um tempo (erro 504) e depois voltou.

## Plano 4: GitHub e link público
- [x] Repositório no GitHub (FabioOliveira-1980/competicoes-vasco-2027), público
- [x] Dados (dados/*.js) no repositório; cache da FERJ fica de fora
- [x] publicar.js: envia ao GitHub depois de cada atualização, só quando algo muda de verdade (testado: só a data mudando não envia)
- [x] GitHub Pages ligado: https://fabiooliveira-1980.github.io/competicoes-vasco-2027/ (todos os arquivos respondem 200)
- [ ] Ver no log o primeiro "GitHub: enviado" automático, na próxima mudança real dos dados

## Plano 5: chances (%) na tabela oficial
- [x] chances.js: simula o resto do campeonato 20 mil vezes (força de cada time pelos gols marcados e sofridos, mando de campo, gols sorteados); desempate da CBF
- [x] Brasileirão: % de Título (1º), Libertadores (1º–6º), Sul-Americana (7º–12º), Rebaixamento (17º–20º), pelas zonas do config
- [x] Carioca: % de Título (simula Taça Guanabara + quartas, semi e final, com pênaltis) e % de Rebaixamento (quadrangular)
- [x] Calcula no atualizar.js e salva no dados/*.js só quando a rodada termina (jogo adiado não trava); a página só lê
- [x] Tabela oficial: colunas novas com as %; no celular, só Título e Rebaixamento; aviso "Calculado após a Xª rodada"
- [x] Antes da 1ª rodada não mostra nada
- [x] Testar com o Brasileirão 2026 "voltando no tempo" (escondendo as últimas rodadas) e conferir se faz sentido
- [ ] Ver as chances do Carioca com jogos de verdade (a partir da 1ª rodada de 2027, em 13/01) e conferir com as do ge/UFMG
- [ ] Conferir se a FERJ publicou nova versão do regulamento 2027 (prazo de ajustes até ~12/12): https://ferj360.azurewebsites.net/futebolcarioca/documentos.php?competicao=152&ano=2027
- [x] Copa do Brasil 2027: 1ª fase sorteada em 10/12/2026. Troca automática para 2027 confirmada em 17/12, 12:30 (20 confrontos, a partir de 05/01/2027).

## Plano 6: atualizar sem o computador (GitHub Actions)
- [x] Rotina .github/workflows/atualizar.yml de 15 em 15 min (fuso de Brasília, cache da FERJ)
- [x] Testado: CBF, ge, FERJ e ESPN respondem aos servidores do GitHub
- [x] Testado de ponta a ponta: o GitHub recalculou as chances, enviou (github-actions[bot]) e o site mostrou
- [x] Tarefa do Windows desligada (não brigar com o GitHub)
- [ ] Ver nos próximos dias se as execuções agendadas rodam sem atraso grande

## Plano 7: PC e GitHub juntos (13/12/2026)
- [x] publicar.js: pull --rebase -X theirs (os dois atualizadores não brigam)
- [x] GitHub nos minutos 7, 22, 37 e 52
- [x] Texto "Dados atualizados em"
- [x] Pasta nova E:\(CLAUDE)\PROJETOS-DIVERSOS\competicoes-vasco-2027; tarefa do Windows apontando para ela e religada (teste manual: resultado 0)
- [ ] Ver no primeiro dia de jogo se PC e GitHub enviaram sem "ERRO GitHub" no log

## Plano 8: Artilharia (13/12/2026)
- [x] fontes/artilharia.js: ge (Brasileirão, Sul-Americana, Copa do Brasil) e FERJ (Carioca), 10 primeiros, empate na mesma posição
- [x] Coluna à esquerda da classificação (computador largo); abaixo dela em telas menores e no celular
- [x] Escudo do time em vez de foto (decisão do Fabio)
- [ ] Conferir a artilharia do Carioca 2027 (FERJ) e da Copa do Brasil 2027 (ge) quando começarem

## Plano 9: visual sem cara de IA (13/12/2026)
- [x] Fonte Barlow Condensed guardada no site (títulos, abas, números)
- [x] Cores do Vasco (preto, branco, detalhe vermelho) e faixa diagonal discreta no topo
- [x] Cantos quase retos, linhas no lugar de sombras, fundo branco; fases como abas sublinhadas
- [x] Sem emojis: ícones desenhados (YouTube, lua/sol)
- [x] Textos curtos (avisos, nota das chances, faixa de apoio)
- [x] Conferir computador, celular, modo escuro, simulador, mata-mata, privacidade
- [ ] Mostrar antes/depois e só enviar com aprovação

## Plano 10: segurança (22/12/2026)
- [x] Duas etapas no GitHub e no e-mail (Fabio)
- [x] Regra "proteger main" no GitHub: não apaga o branch nem reescreve o histórico
- [x] Trava de conteúdo (CSP) no index.html e privacidade.html. Se um dia entrar anúncio do Google, ela precisa ser ajustada
- [x] confere-pix.js: confere a chave e o QR Code do site publicado; roda no fim do atualizar.yml e falha (e-mail) se mudar
- [ ] Publicar com aprovação do Fabio e conferir a primeira execução no GitHub
