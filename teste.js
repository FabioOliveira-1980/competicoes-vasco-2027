// Testes do cálculo da classificação. Uso: node teste.js
const fs = require('fs');
const assert = require('assert');
const { calcularClassificacao } = require('./classificacao.js');

global.window = {};
eval(fs.readFileSync(__dirname + '/dados/brasileirao.js', 'utf8'));
const camp = window.CAMPEONATOS && window.CAMPEONATOS.brasileirao;
if (!camp || camp.status !== 'ok') { console.log('Sem dados para testar. Rode node atualizar.js'); process.exit(1); }
const d = { classificacao: camp.fases[0].grupos[0].oficial, jogos: camp.fases[0].jogos };

const times = d.classificacao.map((x) => ({ id: x.id, time: x.time, escudo: x.escudo, vermelhos: x.vermelhos, amarelos: x.amarelos }));
const comPlacar = d.jogos.map((j) => ({ ...j, gm: j.mandante.gols, gv: j.visitante.gols }));
let falhas = 0;
function teste(nome, fn) {
  try { fn(); console.log('ok   ', nome); } catch (e) { falhas++; console.log('FALHA', nome, '\n      ', e.message); }
}

teste('com os jogos encerrados, a ordem e os números batem com a CBF', () => {
  if (!d.jogos.every((j) => j.encerrado)) return console.log('      (campeonato em andamento: só confere os números)');
  const calc = calcularClassificacao(times, comPlacar);
  assert.deepStrictEqual(calc.map((x) => x.id), d.classificacao.map((x) => x.id));
  for (const oficial of d.classificacao) {
    const c = calc.find((x) => x.id === oficial.id);
    for (const k of ['pts', 'j', 'v', 'e', 'd', 'gp', 'gc', 'sg', 'aprov']) assert.strictEqual(c[k], oficial[k], `${oficial.time} ${k}`);
  }
});

teste('sem placares, todos zerados e em ordem alfabética', () => {
  // Modo "do zero": sem placares e sem cartões.
  const semCartoes = times.map((x) => ({ ...x, vermelhos: 0, amarelos: 0 }));
  const calc = calcularClassificacao(semCartoes, comPlacar.map((j) => ({ ...j, gm: null, gv: null })));
  assert.ok(calc.every((x) => x.pts === 0 && x.j === 0));
  const nomes = calc.map((x) => x.time);
  assert.deepStrictEqual(nomes, [...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')));
});

teste('um placar muda a tabela (vitória dá 3 pontos e saldo)', () => {
  const jogos = comPlacar.map((j) => ({ ...j, gm: null, gv: null }));
  jogos[0].gm = 3; jogos[0].gv = 1;
  const calc = calcularClassificacao(times, jogos);
  assert.strictEqual(calc[0].id, jogos[0].mandante.id);
  assert.strictEqual(calc[0].pts, 3); assert.strictEqual(calc[0].sg, 2);
  assert.strictEqual(calc[calc.length - 1].id, jogos[0].visitante.id);
});

teste('confronto direto desempata só quando 2 times estão iguais em tudo', () => {
  const T = [{ id: 'a', time: 'Alfa' }, { id: 'b', time: 'Beta' }, { id: 'c', time: 'Gama' }];
  const J = (m, v, gm, gv) => ({ mandante: { id: m }, visitante: { id: v }, gm, gv });
  // Alfa e Beta: 3 pts, 1 V, saldo 0, 2 gols pró. Gama: 3 pts, 1 V, saldo 0, 1 gol pró.
  // Beta venceu Alfa, então Beta fica na frente mesmo sendo depois na ordem alfabética.
  let calc = calcularClassificacao(T, [J('b', 'a', 2, 1), J('a', 'c', 1, 0), J('c', 'b', 1, 0)]);
  assert.deepStrictEqual(calc.map((x) => x.id), ['b', 'a', 'c']);
  // Três times iguais em tudo: confronto direto não se aplica, vale a ordem alfabética.
  calc = calcularClassificacao(T, [J('b', 'a', 1, 0), J('a', 'c', 1, 0), J('c', 'b', 1, 0)]);
  assert.deepStrictEqual(calc.map((x) => x.id), ['a', 'b', 'c']);
});

teste('conta jogos contra times de fora do grupo (formato do Carioca)', () => {
  const grupoA = [{ id: 'a1', time: 'A1' }, { id: 'a2', time: 'A2' }];
  const J = (m, v, gm, gv) => ({ mandante: { id: m }, visitante: { id: v }, gm, gv });
  // A1 e A2 só jogam contra times do grupo B (b1, b2).
  const calc = calcularClassificacao(grupoA, [J('a1', 'b1', 2, 0), J('b2', 'a1', 1, 1), J('a2', 'b2', 0, 1), J('b1', 'b2', 3, 3)]);
  assert.deepStrictEqual(calc.map((x) => [x.id, x.pts, x.j, x.sg]), [['a1', 4, 2, 2], ['a2', 0, 1, -1]]);
});

teste('Sul-Americana: grupos batem com a tabela oficial (desempate da CONMEBOL)', () => {
  let sa;
  try { eval(fs.readFileSync(__dirname + '/dados/sul-americana.js', 'utf8')); sa = window.CAMPEONATOS['sul-americana']; } catch {}
  const f = sa && sa.status === 'ok' && sa.fases.find((x) => x.tipo === 'pontos');
  if (!f) return console.log('      (sem dados da fase de grupos)');
  const jogos = f.jogos.map((j) => ({ mandante: j.mandante, visitante: j.visitante, gm: j.mandante.gols, gv: j.visitante.gols }));
  for (const g of f.grupos) {
    if (!g.oficial.every((t) => t.j === 6)) continue; // só grupos completos
    assert.deepStrictEqual(calcularClassificacao(g.times, jogos, f.desempate).map((x) => x.id), g.oficial.map((x) => x.id), g.nome);
  }
});

teste('Sul-Americana 2027: confronto direto vem antes do saldo, com 2 ou mais times empatados', () => {
  const T = ['A', 'B', 'C', 'D'].map((id) => ({ id, time: id }));
  const ordem = (txt) => calcularClassificacao(T, txt.split(' ').map((s) => { const [, m, gm, gv, v] = /(\w)(\d)-(\d)(\w)/.exec(s); return { mandante: { id: m }, visitante: { id: v }, gm: +gm, gv: +gv }; }), 'conmebol').map((x) => x.id).join('');
  // A e B com 3 pontos: B ganhou de A e fica na frente, mesmo com saldo geral muito pior (-1 contra +4).
  assert.strictEqual(ordem('B1-0A A5-0D C2-0B D0-0C'), 'CBAD');
  // A, B e C com 6 pontos (um ganhou do outro, em círculo): decide o saldo entre os três (A +2, C 0, B -2), não o saldo geral, em que B é o melhor.
  assert.strictEqual(ordem('A3-0B B2-1C C3-2A A1-0D B9-0D C1-0D'), 'ACBD');
  // Os quatro iguais no confronto entre eles: vai para a ordem alfabética.
  assert.strictEqual(ordem('A0-0B C0-0D'), 'ABCD');
});

// Campeonato de mentira: 4 times, turno e returno (12 jogos, 6 rodadas).
function mini() {
  const rod = [['1-2', '3-4'], ['1-3', '2-4'], ['1-4', '2-3'], ['2-1', '4-3'], ['3-1', '4-2'], ['4-1', '3-2']];
  const jogos = rod.flatMap((r, i) => r.map((p) => { const [a, b] = p.split('-'); return { rodada: i + 1, data: '', encerrado: false, mandante: { id: a, gols: null }, visitante: { id: b, gols: null } }; }));
  return { ano: 2027, fases: [{ id: 'p', tipo: 'pontos', grupos: [{ times: ['1', '2', '3', '4'].map((id) => ({ id })) }], jogos }] };
}
const jogar = (j, data) => { j.data = data; j.encerrado = true; j.mandante.gols = 1; j.visitante.gols = 0; };
teste('chances: só com a rodada completa; jogo adiado não trava', () => {
  const { situacao } = require('./chances');
  const c = mini(), [a, b] = c.fases[0].jogos;
  assert.strictEqual(situacao(c, 20270130), null);
  jogar(a, '30/01/2027'); b.data = '31/01/2027';
  assert.strictEqual(situacao(c, 20270130), null, 'meia rodada');
  b.data = '10/03/2027';
  assert.strictEqual(situacao(c, 20270130).rodada, 1, 'adiado');
  assert.strictEqual(situacao(c, 20270310).rodada, 1, 'no dia do jogo adiado');
  jogar(b, '31/01/2027');
  assert.strictEqual(situacao(c, 20270131).rodada, 1, 'completa');
});
teste('chances: não calcula se faltam jogos do turno e returno', () => {
  const { situacao } = require('./chances');
  const c = mini(); c.fases[0].jogos = c.fases[0].jogos.slice(0, 4);
  c.fases[0].jogos.slice(0, 2).forEach((j) => jogar(j, '30/01/2027'));
  assert.strictEqual(situacao(c, 20270131), null);
});
teste('tabela básica 2027: 38 rodadas de 10 jogos, 380 confrontos, e a API vale mais', () => {
  const { completarComTabelaBasica } = require('./fontes/cbf');
  const { rodadas } = require('./fontes/tabela-basica-brasileirao-2027.json');
  assert.strictEqual(rodadas.length, 38);
  for (const r of rodadas) assert.strictEqual(new Set(r.jogos.flatMap((j) => [j.mandante, j.visitante])).size, 20, `rodada ${r.rodada}`);
  assert.strictEqual(new Set(rodadas.flatMap((r) => r.jogos.map((j) => `${j.mandante}-${j.visitante}`))).size, 380);
  const times = [...new Set(rodadas[0].jogos.flatMap((j) => [j.mandante, j.visitante]))].map((id) => ({ id, time: id, escudo: '' }));
  const p = rodadas[2].jogos[0];
  const api = { id: 'api', rodada: 3, data: '10/02/2027', mandante: { id: p.mandante }, visitante: { id: p.visitante } };
  const todos = completarComTabelaBasica([api], times, 2027);
  assert.strictEqual(todos.length, 380);
  assert.strictEqual(todos.filter((j) => j.mandante.id === p.mandante && j.visitante.id === p.visitante).length, 1);
  assert.strictEqual(api.dataBase, undefined);
});

teste('Carioca 2027: tabela da FERJ (PDF) completa só jogo sem data', () => {
  const { completarComTabelaFerj } = require('./fontes/carioca');
  const { jogos } = require('./fontes/tabela-carioca-2027.json');
  assert.strictEqual(new Set(jogos.map((j) => j[1])).size, 36);
  for (let r = 1; r <= 6; r++) assert.strictEqual(new Set(jogos.filter((j) => j[0] === r).flatMap((j) => j[1].split(' x '))).size, 12);
  const jogo = (data, local) => ({ rodada: 1, data, hora: '', local, mandante: { nome: 'Vasco' }, visitante: { nome: 'Madureira' } });
  const [sem, com] = completarComTabelaFerj([jogo('', 'São Januário'), jogo('15/01/2027', 'Maracanã')], 2027);
  assert.deepStrictEqual([sem.data, sem.hora, sem.local], ['13/01/2027', '21:30', 'Arena da Amazônia (AM)']);
  assert.deepStrictEqual([com.data, com.local], ['15/01/2027', 'Maracanã']);
});

teste('Copinha: guarda placares das rodadas antigas, corrige ano errado do ge e lê o mata-mata', () => {
  const { montar } = require('./fontes/copinha');
  const tabela = require('./fontes/tabela-copinha-2027.json');
  assert.strictEqual(tabela.jogos.length, 192);
  for (let g = 1; g <= 32; g++) for (let r = 1; r <= 3; r++) assert.strictEqual(new Set(tabela.jogos.filter((j) => j[0] === g && j[1] === r).flatMap((j) => j[2].split(' x '))).size, 4);
  const t = { vas: { id: 1, popularName: 'Vasco' }, cam: { id: 2, popularName: 'Camaçariense' }, bar: { id: 3, popularName: 'Barra-SC' }, uni: { id: 4, popularName: 'União Mogi' }, out: { id: 5, popularName: 'Outro' } };
  const jogo = (id, a, b, round, home, away, startDate, penalty = null) => ({ match: { id, firstContestant: a, secondContestant: b, round, startDate, moment: home === null ? 'FUTURE' : 'PAST', scoreboard: { home, away, penalty } } });
  const pagina = (eventos, lados = [{ label: '1º Grupo 21' }, { label: '2º Grupo 22' }], jogosChave = []) => ({
    getStandingData: { body: { standings: { championshipEdition: { name: 'Copinha 2027' }, multisportStandings: [
      { phase: { id: 1, name: 'Fase de grupos' }, standing: [{ name: 'Grupo 21', ratings: [t.vas, t.cam, t.bar, t.uni].map((x, i) => ({ order: i, contestant: { contestantData: x } })) }] },
      { phase: { id: 2, name: 'Segunda fase' }, standing: [{ brackets: [{ id: 9, name: 'Segunda fase 1', order: 1, contestants: lados, events: jogosChave }] }] }] } } },
    getMatchListData: { body: { matches: [{ items: [{ events: eventos }] }] } } });
  const camp = { id: 'copinha', ano: 2027 }, ctx = { escudosNome: {} };
  const acha = (d, a, b) => d.fases[0].jogos.find((j) => j.mandante.nome === a && j.visitante.nome === b);
  const r1 = montar(pagina([jogo(10, t.vas, t.cam, 1, 3, 0, '2026-01-03')]), tabela, [], camp, ctx);
  assert.strictEqual(r1.fases[0].jogos.length, 6);
  assert.deepStrictEqual([acha(r1, 'Vasco', 'Camaçariense').data, acha(r1, 'Vasco', 'Camaçariense').mandante.gols], ['03/01/2027', 3]);
  const r2 = montar(pagina([jogo(11, t.bar, t.vas, 2, 1, 1, '2027-01-06')]), tabela, r1.fases[0].jogos, camp, ctx);
  assert.strictEqual(r2.fases[0].jogos.length, 6);
  assert.deepStrictEqual([acha(r2, 'Vasco', 'Camaçariense').mandante.gols, acha(r2, 'Barra-SC', 'Vasco').encerrado, acha(r2, 'União Mogi', 'Vasco').encerrado], [3, true, false]);
  const r3 = montar(pagina([], [{ contestantData: t.vas }, { contestantData: t.out }], [jogo(12, t.vas, t.out, null, 1, 1, '2027-01-12', { home: 5, away: 4 })]), tabela, r2.fases[0].jogos, camp, ctx);
  const [mata] = r3.fases[1].confrontos[0].jogos;
  assert.deepStrictEqual([mata.mandante.gols, mata.mandante.penaltis, mata.visitante.penaltis, r3.fases[0].jogos.filter((j) => j.encerrado).length], [1, 5, 4, 2]);
  assert.strictEqual(montar(pagina([]), tabela, [], { ...camp, ano: 2028 }, ctx).status, 'aguardando');
});

console.log(falhas ? `\n${falhas} teste(s) falharam` : '\nTodos os testes passaram');
process.exitCode = falhas ? 1 : 0;
