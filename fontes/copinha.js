// Fonte: Copinha (Copa São Paulo de Futebol Júnior), sub-20.
// - ge.globo (página da Copinha): grupos, classificação, chave do mata-mata e jogos da rodada atual.
// - fontes/tabela-copinha-{ano}.json: os 192 jogos da 1ª fase (o ge só mostra uma rodada de cada vez).
// - dados/copinha.js já salvo: guarda os placares das rodadas que o ge deixou de mostrar.
const fs = require('fs');
const path = require('path');
const { PASTA, baixar, num, escudoPorNome, dataBr } = require('../comum');

const URL_GE = 'https://ge.globo.com/futebol/copa-sp-de-futebol-junior/';
const COR = ['#1f9d55', '#2f6fdb', '#7cc576'];

function jogosSalvos(camp) {
  try {
    const texto = fs.readFileSync(path.join(PASTA, 'dados', `${camp.id}.js`), 'utf8');
    const c = JSON.parse(texto.slice(texto.indexOf('] = ') + 4).trim().replace(/;$/, ''));
    return c.ano === camp.ano && c.fases ? c.fases.flatMap((f) => (f.tipo === 'pontos' ? f.jogos : f.confrontos.flatMap((x) => x.jogos))) : [];
  } catch { return []; }
}

const coluna = (r, slug) => num(((r.standingColumns || []).find((c) => c.slug === slug) || {}).value) || 0;

// "contexto" = JSON da página do ge; "tabela" = fontes/tabela-copinha-{ano}.json (ou null); "salvos" = jogos já gravados.
function montar(contexto, tabela, salvos, camp, ctx) {
  const st = contexto.getStandingData.body.standings;
  const edicao = String(st.championshipEdition.name);
  if (!edicao.includes(String(camp.ano))) return { status: 'aguardando', mensagem: `O ge mostra "${edicao}"; a edição ${camp.ano} ainda não está lá.` };

  const times = {};
  const time = (cd) => {
    if (!cd) return null;
    const id = String(cd.id);
    if (!times[id]) { const n = cd.popularName || cd.name; times[id] = { id, nome: n, escudo: escudoPorNome(n, ctx.escudosNome, cd.badge) }; }
    return times[id];
  };

  // Partida do ge -> jogo da página. Devolve null se ainda não há os dois times.
  const doGe = (mt, rodada) => {
    const m = mt && time(mt.firstContestant), v = mt && time(mt.secondContestant);
    if (!m || !v) return null;
    const pl = mt.scoreboard || {}, pen = pl.penalty || {};
    const gm = num(pl.home), gv = num(pl.away), acabou = mt.moment === 'PAST' && gm !== null && gv !== null;
    let data = dataBr(mt.startDate);
    if (data && !data.endsWith(`/${camp.ano}`)) data = ''; // o ge já publicou jogo de 2027 com o ano de 2026
    return { id: `ge${mt.id}`, rodada: rodada ?? mt.round ?? null, data, hora: mt.startHour ? String(mt.startHour).slice(0, 5) : '',
      local: String((mt.location && mt.location.popularName) || '').trim(),
      mandante: { ...m, gols: acabou ? gm : null, penaltis: acabou ? num(pen.home) : null },
      visitante: { ...v, gols: acabou ? gv : null, penaltis: acabou ? num(pen.away) : null }, encerrado: acabou };
  };

  const fases = [];
  for (const p of st.multisportStandings) {
    const id = `f${p.phase.id}`;
    if ((p.standing || []).some((s) => s.brackets)) {
      fases.push({ id, nome: p.phase.name, tipo: 'mata-mata', confrontos: p.standing.flatMap((s) => s.brackets || []).sort((a, b) => a.order - b.order).map((b) => {
        const lados = [0, 1].map((i) => { const c = (b.contestants || [])[i] || {}; return { time: time(c.contestantData), rotulo: c.label || '', fonte: null }; });
        return { id: `b${b.id}`, nome: b.name, pernas: 1, a: lados[0], b: lados[1], jogos: (b.events || []).map((e) => doGe(e.match || e)).filter(Boolean) };
      }) });
      continue;
    }
    const zonas = [];
    const grupos = (p.standing || []).map((g, n) => {
      const linhas = (g.ratings || []).filter((r) => r.contestant && r.contestant.contestantData).sort((a, b) => a.order - b.order);
      if (n === 0) linhas.forEach((r, i) => {
        const faixa = (r.classificationRange || {}).name;
        if (!faixa) return;
        const z = zonas.find((x) => x.nome === faixa);
        if (z) z.ate = i + 1; else zonas.push({ de: i + 1, ate: i + 1, nome: faixa, cor: COR[zonas.length % 3] });
      });
      const oficial = linhas.map((r, i) => {
        const t = time(r.contestant.contestantData), j = coluna(r, 'jogos'), pts = coluna(r, 'pontos');
        return { pos: i + 1, id: t.id, time: t.nome, escudo: t.escudo, pts, j, v: coluna(r, 'vitorias'), e: coluna(r, 'empates'), d: coluna(r, 'derrotas'),
          gp: coluna(r, 'gols-pro'), gc: coluna(r, 'gols-contra'), sg: coluna(r, 'saldo-de-gols'), aprov: j ? Math.floor((pts * 100) / (j * 3)) : 0 };
      });
      return { nome: g.name, oficial, times: oficial.map((t) => ({ id: t.id, time: t.time, escudo: t.escudo })) };
    });
    fases.push({ id, nome: p.phase.name, tipo: 'pontos', zonas: zonas.map((z) => (z.nome === 'Classificação' ? { ...z, nome: 'Segunda fase' } : z)), grupos, jogos: [] });
  }

  // 1ª fase: começa pela tabela completa e põe por cima o que já estava salvo e o que o ge mostra agora.
  const f1 = fases.find((f) => f.tipo === 'pontos');
  const chave = (j) => `${j.mandante.id}-${j.visitante.id}`;
  const doGeAgora = (contexto.getMatchListData.body.matches || []).flatMap((b) => (b.items || []).flatMap((it) => (it.events || [it]).map((e) => doGe(e.match || e)))).filter(Boolean);
  if (f1) {
    const jogos = new Map();
    for (const [grupo, rodada, nome, data, hora] of (tabela || {}).jogos || []) {
      const g = f1.grupos.find((x) => x.nome === `Grupo ${grupo}`);
      const [m, v] = nome.split(' x ').map((n) => g && g.times.find((t) => t.time === n));
      if (!m || !v) continue; // o ge trocou o nome do time: o jogo entra quando o ge mostrar a rodada
      const j = { id: `t${grupo}-${m.id}-${v.id}`, grupo: g.nome, rodada, data, hora, local: (tabela.locais || {})[grupo] || '',
        mandante: { ...times[m.id], gols: null }, visitante: { ...times[v.id], gols: null }, encerrado: false };
      jogos.set(chave(j), j);
    }
    const porCima = (j, atual) => {
      const g = f1.grupos.find((x) => x.times.some((t) => t.id === j.mandante.id) && x.times.some((t) => t.id === j.visitante.id));
      if (!g || !j.rodada) return;
      const antes = jogos.get(chave(j)) || {};
      if (!atual && !j.encerrado) return; // do que estava salvo só interessam os placares
      jogos.set(chave(j), { ...antes, ...j, grupo: g.nome, data: j.data || antes.data || '', hora: j.hora || antes.hora || '', local: j.local || antes.local || '' });
    };
    salvos.forEach((j) => porCima(j, false));
    doGeAgora.forEach((j) => porCima(j, true));
    f1.jogos = [...jogos.values()].sort((a, b) => a.rodada - b.rodada || f1.grupos.findIndex((g) => g.nome === a.grupo) - f1.grupos.findIndex((g) => g.nome === b.grupo));
  }

  // Mata-mata: completa cada confronto com o jogo da lista do ge ou com o que já estava salvo.
  for (const cf of fases.filter((f) => f.tipo === 'mata-mata').flatMap((f) => f.confrontos)) {
    if (!cf.a.time || !cf.b.time) continue;
    const par = (j) => !f1.jogos.some((x) => x.id === j.id) && [cf.a.time.id, cf.b.time.id].includes(j.mandante.id) && [cf.a.time.id, cf.b.time.id].includes(j.visitante.id);
    const achado = [...cf.jogos, ...doGeAgora, ...salvos].filter(par);
    const j = achado.find((x) => x.encerrado) || achado[0];
    cf.jogos = j ? [{ ...j, rodada: null }] : [];
  }
  return { status: 'ok', fases, aviso: '' };
}

async function copinha(camp, ctx) {
  const html = await baixar(URL_GE, false);
  const m = html.match(/<script id="tabela-context" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('ge: dados da Copinha não encontrados na página');
  const arq = path.join(__dirname, `tabela-copinha-${camp.ano}.json`);
  const tabela = fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : null;
  return montar(JSON.parse(m[1]), tabela, jogosSalvos(camp), camp, ctx);
}

module.exports = { copinha, montar };
