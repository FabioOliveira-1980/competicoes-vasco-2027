# Competições Vasco 2027

Tabela oficial e simulador de 4 campeonatos: **Brasileirão Série A**, **Campeonato Carioca**, **Copa do Brasil** e **Sul-Americana**.

## Como abrir
Dê dois cliques em `index.html`. A página recarrega sozinha a cada 5 minutos (na aba Tabela oficial).
- **‹ ›** ao lado do nome: troca de campeonato.
- Botões redondos abaixo do topo: troca de fase (grupos, quartas, semifinal…).

## Simulador
Na aba **Simulador**, digite os placares e tudo é recalculado na hora.
- **A partir de hoje**: jogos já disputados ficam com o placar real; você preenche os que faltam.
- **Do zero**: todos os jogos em branco.
- Mata-mata: com ida e volta, mostra a soma. Se empatar, aparecem os campos de **pênaltis**.
- **Carioca**: a chave se monta sozinha (1º A x 4º A, vencedores para a semifinal, perdedores das quartas para a Taça Rio).
- **Copa do Brasil** e **Sul-Americana**: as fases seguintes dependem de sorteio, então só aparecem depois do sorteio.
- Os palpites ficam salvos no navegador, separados por campeonato e por modo. **Limpar palpites** apaga os do campeonato aberto.
- A atualização automática não mexe nos palpites.

Desempate usado no simulador:
- Brasileirão e Carioca: pontos, vitórias, saldo, gols pró, confronto direto, cartões, ordem alfabética (no lugar do sorteio).
- Sul-Americana: pontos, saldo, gols pró, gols como visitante, ordem alfabética.

## De onde vêm os dados
| Campeonato | Fonte |
|---|---|
| Brasileirão, Copa do Brasil | site da CBF |
| Carioca | ge.globo (grupos e chave) + FERJ (lista de jogos) |
| Sul-Americana | ESPN (não oficial) |

ge e ESPN não são fontes oficiais e podem mudar sem aviso. O ge só mostra a edição atual do Carioca.

## Troca de ano (automática)
Em `config.json`, cada campeonato tem `"ano": 2027` e `"anoReserva": 2026`.
Enquanto a edição 2027 não for publicada, a página mostra a de 2026 com um aviso. Quando a tabela de 2027 sair, ela troca sozinha.
Depois de trocar, não volta para 2026 nem se a fonte falhar: mantém os dados de 2027 que já tinha.
O Carioca já está em 2027 e não tem reserva (o ge só mostra a edição atual).
Para 2028: mude `"ano"` para 2028 e `"anoReserva"` para 2027.

Outras opções do `config.json`:
- `destaque`: time destacado (hoje "Vasco").
- `zonas` (Brasileirão): faixas de cores. Confira a cada temporada.
- `escudos`: qual arquivo da pasta `escudos/` cada time usa.

## Escudos
Ficam na pasta `escudos/` (copiados de `D:\Escudos dos Times e Foto dos Estadios\BRASILEIRÃO 2027` e `CARIOCÃO 2027`).
Para trocar um escudo, substitua o arquivo mantendo o mesmo nome. Time sem escudo próprio usa o da fonte.
Sem logos das competições (decisão do Fabio).

## Como atualiza
Desde 12/12/2026 quem atualiza são os **servidores do GitHub** (GitHub Actions), de 15 em 15 minutos, **com o computador desligado**.
- A rotina fica em `.github/workflows/atualizar.yml`: roda `atualizar.js` (um campeonato por vez) e `publicar.js` (envia só se algo mudou de verdade). O site mostra a novidade 1 a 2 minutos depois.
- Para ver como foi: no GitHub, aba **Actions** → "Atualizar dados" → a execução mostra um aviso por campeonato (ERRO em vermelho se a fonte falhar).
- Para rodar na hora: Actions → "Atualizar dados" → **Run workflow**.
- O GitHub às vezes atrasa as execuções agendadas (de alguns minutos a meia hora, em horário de muito movimento).
- Se o repositório ficar **60 dias sem nenhuma mudança**, o GitHub pausa a rotina e manda um e-mail; é só reativar na aba Actions. (Em época de jogos, os próprios dados mudam e isso não acontece.)
- A tarefa do Windows **"Competicoes Vasco 2027"** ficou **desligada**, para não brigar com o GitHub. Religar só se desligar a rotina do GitHub (aba Actions → "Atualizar dados" → Disable workflow).
- Antes de enviar mudanças de código pelo computador, rode `git pull --rebase`: o GitHub faz commits de dados sozinho.

Para atualizar na hora, abra o PowerShell nesta pasta e rode:
```
node atualizar.js
```
Só um campeonato: `node atualizar.js carioca` (ids: `brasileirao`, `carioca`, `copa-do-brasil`, `sul-americana`).

## Link público (GitHub Pages)
**https://fabiooliveira-1980.github.io/competicoes-vasco-2027/** abre em qualquer lugar, para qualquer pessoa.
- Os envios de dados aparecem no histórico do repositório como "Dados atualizados dd/mm hh:mm", feitos por github-actions[bot].
- Configuração no GitHub: Settings → Pages → Fonte "Implantar a partir de uma ramificação", ramo **main**, pasta **/ (raiz)**, domínio personalizado vazio.
- Para tirar do ar: em Settings → Pages, troque o ramo para "Nenhum" e salve.

## Privacidade e cookies (LGPD)
- `privacidade.html`: Política de Privacidade (contato: ascomtribunavascaina@gmail.com). Mudou algo no site (por exemplo, anúncios)? Atualize o texto e a data do topo.
- `cookies.js`: aviso de cookies (Aceitar/Recusar) e rodapé com "Política de Privacidade" e "Preferências de cookies". A escolha fica no navegador do visitante.
- Anúncios no futuro: o código do Google AdSense vai dentro de `quandoAceitarCookies(function () { ... })`, que só roda para quem clicou em "Aceitar".

## Modo claro e escuro
- `tema.js` (carregado no topo das duas páginas) liga o modo escuro e o botão "Modo escuro / Modo claro" embaixo da assinatura.
- Sem escolha, segue o aparelho da pessoa; a escolha fica no navegador. As cores do modo escuro estão no fim do `<style>` de `index.html` e `privacidade.html` (`[data-tema="escuro"]`).

## Chances (%) na tabela oficial
- `chances.js` joga o resto do campeonato 20 mil vezes, sorteando placares pela força de cada time (gols marcados e sofridos, mando de campo), e conta quantas vezes cada time terminou em cada faixa.
- Brasileirão: Título, Libertadores (1º–6º), Sul-Americana (7º–12º), Rebaixamento (17º–20º). Carioca: Título (mata-mata e pênaltis simulados) e Rebaixamento (quadrangular). As faixas ficam em `"chances"` no `config.json`.
- Recalcula sozinho no `atualizar.js` só quando uma rodada termina (jogo adiado não trava); entre uma rodada e outra, mantém os números.
- Teste "voltando no tempo": `node chances.js brasileirao 30` mostra as chances como se só 30 rodadas tivessem sido jogadas, ao lado da posição final real.
- O motor do simulador fica em `simulacao.js` (usado pela página e pelas chances).

## Conferir o cálculo
`node teste.js` compara o cálculo do simulador com as tabelas oficiais (Brasileirão e Sul-Americana).

## Se der problema
Veja a aba **Actions** do repositório (um aviso por campeonato). Rodando pelo computador, veja `logs/atualizacao.log`; erros começam com `ERRO`.
Se um campeonato der erro, a página continua mostrando os últimos dados dele que deram certo; os outros seguem normais.

## Como desligar
No GitHub: aba Actions → "Atualizar dados" → "..." → **Disable workflow** (para religar, Enable workflow).
A tarefa antiga do Windows já está desligada; para voltar a atualizar pelo computador, rode no PowerShell `Enable-ScheduledTask -TaskName "Competicoes Vasco 2027"` (e desligue a do GitHub).
