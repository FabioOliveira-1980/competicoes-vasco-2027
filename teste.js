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

console.log(falhas ? `\n${falhas} teste(s) falharam` : '\nTodos os testes passaram');
process.exitCode = falhas ? 1 : 0;
