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
- Sul-Americana (manual de 2027): pontos, confronto direto entre os empatados (2 ou mais), saldo, gols pró, ordem alfabética (a ESPN não traz os cartões).
- Brasileirão e Carioca: pontos, vitórias, saldo, gols pró, confronto direto, cartões, ordem alfabética (no lugar do sorteio).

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
São **dois atualizadores** trabalhando juntos, de 15 em 15 minutos:
- **O computador** (tarefa do Windows **"Competicoes Vasco 2027"**, pasta `E:\(CLAUDE)\PROJETOS-DIVERSOS\competicoes-vasco-2027`): pontual, mas só com o PC ligado e a conta do Windows aberta.
- **Os servidores do GitHub** (`.github/workflows/atualizar.yml`, nos minutos 7, 22, 37 e 52): funcionam com o PC desligado, mas o GitHub atrasa ou pula execuções quando está lotado (em 12–13/12/2026 rodou só 2 vezes em 28 horas).
- Os dois rodam `atualizar.js` e `publicar.js`; o site mostra a novidade 1 a 2 minutos depois. Se os dois enviarem o mesmo arquivo de dados ao mesmo tempo, fica o mais novo (`git pull --rebase -X theirs` no `publicar.js`).
- "Dados atualizados em", no topo da página, é a hora da **última mudança de verdade** nos dados (placar, jogo, chances). Sem novidade, nada é enviado e a hora não muda.
- Para ver o GitHub: aba **Actions** → "Atualizar dados" (um aviso por campeonato). Para rodar na hora: **Run workflow**.
- Se o repositório ficar **60 dias sem nenhuma mudança**, o GitHub pausa a rotina e manda um e-mail; é só reativar na aba Actions.
- Antes de enviar mudanças de código pelo computador, rode `git pull --rebase`: os atualizadores fazem commits de dados sozinhos.
- Futuro (com domínio próprio): um "despertador" da Cloudflare pode chamar o GitHub a cada 15 min, e aí o PC deixa de ser necessário.

Para atualizar na hora, abra o PowerShell nesta pasta e rode:
```
node atualizar.js
```
Só um campeonato: `node atualizar.js carioca` (ids: `brasileirao`, `carioca`, `copa-do-brasil`, `sul-americana`, `copinha`).

**Sub-20** (`sub-20.html`): mesma `pagina.js`, sem simulador; mostra só os campeonatos carregados nela (hoje, `dados/copinha.js`). O estilo das duas páginas fica em `estilo/pagina.css`. A Copinha vem do ge (`fontes/copinha.js`), que só mostra uma rodada por vez: os 192 jogos da 1ª fase estão em `fontes/tabela-copinha-2027.json` e os placares antigos são guardados do próprio `dados/copinha.js`.

As regras e as datas do mata-mata da Copinha estão em `REGULAMENTO`, na `pagina.js`, copiadas do regulamento da FPF; só aparecem no ano indicado ali.

**Feminino** (`feminino.html`) e as outras abas do **Sub-20**: `competicoes.js` tem os times, as datas e a situação do Vasco em cada competição sem tabela, editados à mão. Quando a CBF ou a FERJ publicar uma tabela, a competição sai dali e passa a usar `pagina.js`, como a Copinha.

**Topo das páginas internas**: a data, a assinatura e as bandeiras são montadas pelo `tema.js` em toda página que tem o `botaoTema` solto no `<header>`.

**Outros esportes** (`outros-esportes.html`): modalidades além do futebol, uma aba por esporte na faixa preta (`outros-esportes.js`), texto editado à mão no HTML (mude também a data da última atualização, em `data-info` do `<header>`); o botão fica à esquerda na faixa branca (`apoio.js`).

**Colaboradores** (`colaboradores.html`): os nomes ficam em `colaboradores.js`, uma linha por pessoa, só com autorização e sem valores.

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
- Brasileirão: Título, Libertadores (1º–5º), Sul-Americana (6º–11º), Rebaixamento (17º–20º). Carioca: Título (mata-mata e pênaltis simulados) e Rebaixamento (quadrangular). As faixas ficam em `"chances"` no `config.json`.
- Recalcula sozinho no `atualizar.js` só quando uma rodada termina (jogo adiado não trava); entre uma rodada e outra, mantém os números.
- Teste "voltando no tempo": `node chances.js brasileirao 30` mostra as chances como se só 30 rodadas tivessem sido jogadas, ao lado da posição final real.
- O motor do simulador fica em `simulacao.js` (usado pela página e pelas chances).

## Conferir o cálculo
`node teste.js` compara o cálculo do simulador com as tabelas oficiais (Brasileirão e Sul-Americana).

## Se der problema
Veja a aba **Actions** do repositório (um aviso por campeonato). Rodando pelo computador, veja `logs/atualizacao.log`; erros começam com `ERRO`.
Se um campeonato der erro, a página continua mostrando os últimos dados dele que deram certo; os outros seguem normais.

## Como desligar
- Computador: no PowerShell, `Disable-ScheduledTask -TaskName "Competicoes Vasco 2027"` (religar: `Enable-ScheduledTask`).
- GitHub: aba Actions → "Atualizar dados" → "..." → **Disable workflow** (religar: Enable workflow).

## Artilharia
- Coluna "Artilharia" na Tabela oficial (os 10 primeiros, com o **escudo do time**, sem foto do jogador: as fotos têm dono). No computador largo fica à esquerda da classificação; em telas menores, abaixo dela.
- Fontes (`fontes/artilharia.js`, campo `artilharia` de cada campeonato no `config.json`): **ge** para Brasileirão, Copa do Brasil e Sul-Americana; **FERJ** para o Carioca. Se o ge e a CBF tiverem números diferentes, vale o ge. A **CBF** só entra como reserva na Copa do Brasil, quando o ge não tem a edição mostrada (o ge só guarda a atual).
- Se a fonte falhar, fica a artilharia que já estava salva.

## Faixa de apoio
- `apoio.js` e `estilo/apoio.css`: faixa branca de todas as páginas (o botão Outros esportes só entra com `data-esportes` no `<script>`), abaixo do topo, com "Inscreva-se no canal" (YouTube com `?sub_confirmation=1`) e "Apoie o site" (janela do Pix).
- Pix: chave aleatória e o código "copia e cola" estão no `apoio.js`. O QR Code (`pix-qrcode.svg`) foi gerado a partir desse código (pacote `qrcode` do npm). **Se trocar a chave, gere o QR Code de novo**, senão ele aponta para a chave antiga.
- Não guarda nada no navegador e não usa cookies.

## Visual
- Cores do Vasco (preto, branco e um detalhe vermelho) e uma faixa diagonal discreta no topo. Fonte **Barlow Condensed** (licença livre OFL, arquivos e licença na pasta `estilo/`) nos títulos, abas e placares; o resto usa a fonte do sistema.
- Ícone da aba do navegador: `icone.png`; na tela inicial do celular: `icone-celular.png`. Os dois são o logo do Tribuna reduzido.
- Compartilhamento (WhatsApp e redes): a imagem é `compartilhar.jpg`, feita a partir do molde `tasks/imagem-compartilhar.html` (captura em 1200 x 630). Título e descrição ficam nas linhas `og:` do começo de cada página. Ao trocar de domínio, trocar o endereço da imagem em `og:image` em todas as páginas; ao virar o ano, refazer a imagem.
- Cantos quase retos, linhas no lugar de sombras, fases como abas sublinhadas, ícones desenhados (sem emojis), textos curtos.

## Escale o Vasco (campinho)
- `escale.html`, `escale.js` e `estilo/escale.css`: escolher a tática, arrastar as fotos para o campo (ou tocar na foto e na posição), tirar no X vermelho e baixar ou compartilhar a imagem. Campo deitado com as fotos na lateral no computador (de 761 a 1200 px, fotos embaixo); em pé no celular e na imagem. A escalação fica no navegador (`escalacao`).
- **Próximo jogo:** sai sozinho de `dados/`, conforme a linha `jogos` de cada time em `elencos.js`. O Feminino fica com "Ainda sem data confirmada" até ter tabela em `dados/`.
- **Elenco:** `elencos.js`, feito à mão. O capitão é fixo, na linha `capitao` do time. O link do menu abre o Profissional; o do Sub-20 (`escale.html#sub-20`) e o do Feminino (`escale.html#feminino`) ficam na página de cada um.
- **Fotos:** recorte de 220 x 220 do rosto, solto em `jogadores/`, e a linha do jogador em `fotos`. As subpastas (`profissional`, `sub-20`, `feminino`) guardam os originais e não vão para o GitHub. O pedido de retirada fica em `quem-somos.html`. Se o dono pedir, apague o arquivo e a linha: voltam as iniciais. Reserva de fotos livres: `tasks/fotos-livres.md`.

## Segurança
- `index.html` e `privacidade.html` têm uma trava (CSP): só rodam scripts do próprio site.
- `confere-pix.js` roda no GitHub junto com a atualização e avisa por e-mail se a chave Pix ou o QR Code do site mudarem. Trocou a chave de propósito? Mude também nele.

## Tabela básica do Brasileirão (datas-base)
`fontes/tabela-basica-brasileirao-2027.json` tem os 380 confrontos e as datas-base do PDF da CBF (18/12/2026). Ela só preenche o que falta: jogo ou data que já estiver na API da CBF vale mais. Se a CBF publicar um PDF novo, troque os confrontos nesse arquivo. As chances (%) só são calculadas com os 380 jogos na lista e com a rodada completa (jogo adiado não trava).

`fontes/tabela-carioca-2027.json` tem data, hora e estádio dos 36 jogos da Taça Guanabara, passados à mão do PDF da FERJ (23/12/2026, só imagem). Vale apenas enquanto o jogo estiver sem data no sistema da FERJ. Se a FERJ trocar o PDF antes disso, corrija o jogo nesse arquivo. No estádio, a FERJ vale mais que o ge.
