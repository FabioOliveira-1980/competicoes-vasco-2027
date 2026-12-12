# Lições aprendidas

- **sessionStorage/localStorage podem ser bloqueados** (página aberta do disco ou em visualizações). Toda leitura e gravação de armazenamento do navegador vai dentro de try/catch, para a página não parar de funcionar.
- **A página é aberta direto do disco (file://)**, então ela não pode usar fetch para ler JSON. Os dados vão em `dados/<campeonato>.js` (`window.CAMPEONATOS[id] = ...`), carregado por `<script src>`.
- **Desempate da CBF vai até os cartões**: pontos → vitórias → saldo → gols pró → confronto direto (2 times) → menos vermelhos → menos amarelos → sorteio. Em 2026, Mirassol e Grêmio empataram até no confronto direto e só os amarelos (96 x 97) decidiram. Todo cálculo de classificação tem que ser testado contra a tabela oficial (`node teste.js`).
- **CONMEBOL desempata diferente da CBF**: pontos → saldo → gols pró → gols fora (saldo antes de vitórias). Em 2026, Juventud (7 pts, 1 V, +3) ficou à frente de Puerto Cabello (7 pts, 2 V, −3). Cada campeonato tem seu `desempate` na fase; teste contra a tabela oficial.
- **Erro da API nem sempre é "sem dados"**: a CBF dá HTTP 500 na Copa do Brasil 2027 só porque não há jogos. Detecte "não publicado" por um sinal próprio (`phasesList:[]`), nunca pelo erro, senão um dia de instabilidade apaga dados bons.
- **Não rodar o atualizador várias vezes seguidas contra a CBF**: depois de ~8 execuções em 10 min ela respondeu HTTP 429 (pedidos demais). Nos testes, rode um campeonato só (`node atualizar.js carioca`) e espere entre as rodadas.
- **git push que pede login: rodar numa aba visível do Terminal**, não em segundo plano. Em segundo plano o login do navegador não se completou e o GitHub respondeu "Repository not found" (que, em repositório privado, quer dizer "sem acesso", não "não existe").
- **GitHub Pages sem montar nada = configuração não salva**: a Fonte veio em "Ações do GitHub" (precisa de "Implantar a partir de uma ramificação" + main). Para conferir, olhe `/actions/runs` na API: sem nenhuma execução, o Pages não está lendo o ramo. No caso do Fabio só funcionou trocando o ramo para "Nenhum", salvando e depois "main" e salvando de novo.
- **Domínio personalizado só depois de comprado**: preencher um domínio que não existe no campo do Pages quebra o link github.io.
- **Aproveitamento da CBF é cortado, não arredondado** (82 pts em 38 jogos = 71,9% → 71%). Use Math.floor.
- **Comentário `//` no fim de uma linha com `}`** engole a chave. Ponha o comentário na linha de cima.
- **Para ver a página no painel do app, use o servidor local** (`.claude/launch.json`, "pagina", porta 8765). Cópias de teste embutidas confundiram o Fabio (achou que faltavam escudos) e o painel não abre arquivos da pasta do projeto direto.
- **Nome de arquivo engana**: "TRIBUNA VASCAÍNA.png" era um quadro "Placar 0 x 0". Sempre olhe a imagem antes de usar. O logo oficial está em `D:\Matrizes\Logo Oficial do Canal\3º VERSÃO LOGO PADRÃO TRANSPARENTE.png`.
- **Pasta de página web: sem acentos e sem espaços.** "D:\Competições Vasco 2027" virou `Competi%C3%A7%C3%B5es%20Vasco%202027` na barra de endereço. O projeto fica em `D:\competicoes-vasco-2027`; o nome bonito vai só no título da página.
- **Dados da CBF vêm como texto** ("82", " 28/01/2026"): sempre use parseInt e trim. Ligue os times pelo id do escudo (`/clubes/{id}/`), nunca pelo nome.
