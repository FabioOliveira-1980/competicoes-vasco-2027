// Fonte: site da CBF (Brasileirão e Copa do Brasil).
const fs = require('fs');
const path = require('path');
const { baixar, num, escudoPorNome, dataBr } = require('../comum');

const BASE = 'https://www.cbf.com.br';
const aspas = '\\\\?"';

// O site usa um código interno por ano (ex.: Série A 2026 = 1260611), que fica na página HTML do campeonato.
async function paginaDoCampeonato(caminho, ano) {
  const html = await baixar(`${BASE}/futebol-brasileiro/tabelas/${caminho}/${ano}`, false);
  return { html, id: codigoNoHtml(html, ano) };
}
async function codigoDoCampeonato(caminho, ano) { return (await paginaDoCampeonato(caminho, ano)).id; }
function codigoNoHtml(html, ano) {
  const direto = html.match(new RegExp(`${aspas}competitionId${aspas}:${aspas}(\\d+)${aspas}`));
  if (direto) return direto[1];
  const naLista = html.match(new RegExp(`${aspas}year${aspas}:${aspas}${ano}${aspas},${aspas}id${aspas}:${aspas}(\\d+)`));
  return naLista ? naLista[1] : null;
}

const idDoEscudo = (url) => ((String(url || '').match(/clubes\/(\d+)/) || [])[1]) || null;

function lado(l, ctx) {
  const id = l.id ? String(l.id) : idDoEscudo(l.url_escudo);
  return {
    id, nome: l.nome,
    escudo: ctx.escudoPorId[id] || escudoPorNome(l.nome, ctx.escudosNome, l.url_escudo),
    gols: num(l.gols), penaltis: num(l.panaltis) || null,
  };
}

function montarJogo(j, ctx, extra = {}) {
  const m = lado(j.mandante, ctx), v = lado(j.visitante, ctx);
  const local = j.local || [j.estadio, j.cidade].filter(Boolean).join(' - ');
  return {
    id: String(j.ref_jogo || j.id_jogo || j.num_jogo || ''), rodada: num(j.rodada), data: dataBr(j.data), hora: j.hora || '',
    local, mandante: m, visitante: v, encerrado: m.gols !== null && v.gols !== null, ...extra,
  };
}

// ---------- Brasileirão (pontos corridos) ----------
// Tabela básica (PDF da CBF): confrontos e datas-base das rodadas que ainda não estão na API.
// O que vem da API sempre vale mais: daqui entram só os jogos que faltam e a data-base dos que estão sem data.
function completarComTabelaBasica(jogos, times, ano) {
  const arq = path.join(__dirname, `tabela-basica-brasileirao-${ano}.json`);
  if (!fs.existsSync(arq)) return jogos;
  const par = (m, v) => `${m}-${v}`;
  const daApi = new Map(jogos.map((j) => [par(j.mandante.id, j.visitante.id), j]));
  const ocupado = new Set(jogos.flatMap((j) => [`${j.rodada}|${j.mandante.id}`, `${j.rodada}|${j.visitante.id}`]));
  const porId = new Map(times.map((t) => [t.id, { id: t.id, nome: t.time, escudo: t.escudo, gols: null, penaltis: null }]));
  const faltam = [];
  for (const r of JSON.parse(fs.readFileSync(arq, 'utf8')).rodadas) {
    r.jogos.forEach((b, i) => {
      const base = { dataBase: r.dataBase, inicioBase: r.inicio };
      const j = daApi.get(par(b.mandante, b.visitante));
      if (j) { if (!j.data && j.rodada === r.rodada) Object.assign(j, base); return; }
      const m = porId.get(b.mandante), v = porId.get(b.visitante);
      // Time que já tem jogo na API nessa rodada (ex.: mando invertido): vale o da API.
      if (!m || !v || ocupado.has(`${r.rodada}|${m.id}`) || ocupado.has(`${r.rodada}|${v.id}`)) return;
      faltam.push({ id: `base${(r.rodada - 1) * 10 + i + 1}`, rodada: r.rodada, data: '', hora: '', local: '', mandante: { ...m }, visitante: { ...v }, encerrado: false, ...base });
    });
  }
  return [...jogos, ...faltam];
}

async function brasileirao(camp, ctx) {
  const id = await codigoDoCampeonato(`campeonato-brasileiro/serie-${camp.serie || 'a'}`, camp.ano);
  if (!id) return { status: 'aguardando', mensagem: `A CBF ainda não publicou o ${camp.nome} ${camp.ano}.` };

  const [classif, detalhada] = await Promise.all([
    baixar(`${BASE}/api/cbf/campeonatos/classificacao/${id}`, true),
    baixar(`${BASE}/api/cbf/jogos/tabela-detalhada/campeonato/${id}`, true),
  ]);
  const fase = (classif.fases || [])[0];
  if (!fase || !Array.isArray(fase.classificacao)) throw new Error('Formato da classificação mudou');

  const oficial = fase.classificacao.map((t) => {
    const escudo = escudoPorNome(t.time, ctx.escudosNome, t.escudo);
    ctx.escudoPorId[t.cod_time] = escudo; // a Copa do Brasil usa os mesmos códigos de time
    return {
      pos: num(t.posicao), id: t.cod_time, time: t.time, escudo,
      pts: num(t.pontos), j: num(t.jogos), v: num(t.vitorias), e: num(t.empates), d: num(t.derrotas),
      gp: num(t.gols_pro), gc: num(t.gols_contra), sg: num(t.gols_saldo),
      aprov: num(t.aproveitamento), ultimos: t.ultimos_jogos || [],
      vermelhos: num(t.cartoes_vermelho) || 0, amarelos: num(t.cartoes_amarelo) || 0,
    };
  }).sort((a, b) => a.pos - b.pos);

  const jogos = Object.values(detalhada).flatMap((f) => (f && f.jogos) || []).map((j) => montarJogo(j, ctx));
  if (!jogos.length) throw new Error('Formato da lista de jogos mudou');
  const todos = completarComTabelaBasica(jogos, oficial, camp.ano);

  return {
    status: 'ok',
    fases: [{
      id: 'pontos', nome: 'Pontos corridos', tipo: 'pontos', zonas: camp.zonas || [],
      grupos: [{ nome: '', oficial, times: oficial.map(({ id, time, escudo, vermelhos, amarelos }) => ({ id, time, escudo, vermelhos, amarelos })) }],
      jogos: todos,
    }],
  };
}

// ---------- Copa do Brasil (mata-mata) ----------
// Cada fase vem com os jogos; "grupo" liga ida e volta do mesmo confronto. As fases seguintes dependem de sorteio.
async function copaDoBrasil(camp, ctx) {
  const { id, html } = await paginaDoCampeonato('copa-do-brasil/masculino', camp.ano);
  // Edição criada mas sem fases (antes do sorteio): a página traz "phasesList":[] e a API de jogos dá erro.
  if (id && new RegExp(`${aspas}phasesList${aspas}:\\[\\]`).test(html)) return { status: 'aguardando', mensagem: `A CBF ainda não publicou os jogos da ${camp.nome} ${camp.ano}.` };
  if (!id) return { status: 'aguardando', mensagem: `A CBF ainda não publicou a ${camp.nome} ${camp.ano}.` };
  const detalhada = await baixar(`${BASE}/api/cbf/jogos/tabela-detalhada/campeonato/${id}`, true);
  const nomes = Object.keys(detalhada || {}).filter((k) => detalhada[k] && Array.isArray(detalhada[k].jogos) && detalhada[k].jogos.length);
  if (!nomes.length) return { status: 'aguardando', mensagem: `A CBF ainda não publicou os jogos da ${camp.nome} ${camp.ano}.` };

  const fases = nomes.map((nomeFase, i) => {
    const jogos = detalhada[nomeFase].jogos.map((j) => ({ ...montarJogo(j, ctx), grupo: j.grupo || '' }));
    const pernas = Math.max(1, ...jogos.map((j) => j.rodada || 1));
    const porGrupo = new Map();
    for (const j of jogos) {
      // Sem "grupo", junta pelos dois times.
      const chave = j.grupo || [j.mandante.id, j.visitante.id].sort().join('-');
      if (!porGrupo.has(chave)) porGrupo.set(chave, []);
      porGrupo.get(chave).push(j);
    }
    const confrontos = [...porGrupo.entries()].map(([chave, legs]) => {
      legs.sort((a, b) => (a.rodada || 0) - (b.rodada || 0));
      const ida = legs[0];
      const time = (l) => ({ id: l.id, nome: l.nome, escudo: l.escudo });
      return { id: `c${i}-${chave.replace(/\W+/g, '')}`, nome: '', pernas, a: { time: time(ida.mandante), rotulo: '' }, b: { time: time(ida.visitante), rotulo: '' }, jogos: legs };
    });
    // Confrontos do Vasco primeiro.
    const vasco = (cf) => [cf.a.time.nome, cf.b.time.nome].some((n) => /vasco/i.test(n));
    confrontos.sort((a, b) => vasco(b) - vasco(a));
    return { id: `fase${i + 1}`, nome: nomeFase.replace(/\bfase\b/, 'Fase').replace('Semi Finais', 'Semifinais'), tipo: 'mata-mata', confrontos };
  });
  return { status: 'ok', fases, aviso: 'Próximas fases entram após cada sorteio da CBF.' };
}

module.exports = { completarComTabelaBasica, brasileirao, copaDoBrasil, codigoDoCampeonato, montarJogo, BASE };
