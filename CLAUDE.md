# CLAUDE.md

## Sobre o projeto
**Competições Vasco 2027**: página (site) com tabela oficial e simulador das competições do Vasco em 2027 (Brasileirão Série A, Carioca, Copa do Brasil, Sul-Americana), atualizada sozinha a cada 15 minutos.
- Fontes: CBF (Brasileirão, Copa do Brasil), ge.globo + FERJ (Carioca), ESPN (Sul-Americana).
- Enquanto as edições de 2027 não começarem, teste com os dados de 2026.
- O ano de cada campeonato deve ficar numa configuração fácil de trocar.
- Sem logos das competições (decisão do Fabio). Escudos dos clubes e logo da Tribuna Vascaína podem.

## Como trabalhar

### 1. Planejar antes de executar
- Tarefa que não é simples: comece pelo plano
- Mostre o plano antes de escrever código
- Deu errado? Pare e refaça o plano
- Tarefa simples (uma pergunta, uma correção pequena): não precisa de plano nem de tasks/todo.md

### 2. Usar subagentes
- Pesquisa e exploração vão para subagentes
- Um subagente para cada tarefa
- Mantenha a conversa principal limpa

### 3. Aprender com os erros
- Depois de cada correção, atualize tasks/lessons.md
- Escreva a regra que evita o mesmo erro
- Leia as lições no começo de cada sessão

### 4. Conferir antes de dizer que terminou
- Prove que funciona antes de marcar como pronto
- Rode os testes e olhe os registros de erro
- Pergunte: um engenheiro sênior aprovaria isso?

### 5. Buscar a solução simples
- Mudança grande: existe um jeito mais simples?
- Correção pequena: não complique

### 6. Corrigir erros sozinho
- Recebeu um erro: ache a causa e corrija
- Não peça ajuda a cada passo

## Tarefas
- Escreva o plano em tasks/todo.md, com itens marcáveis
- Marque cada item ao terminar
- Resuma o que mudou a cada passo
- Registre as correções em tasks/lessons.md

## Princípios
- Simplicidade: mude só o necessário
- Sem remendo: ache a causa do problema
