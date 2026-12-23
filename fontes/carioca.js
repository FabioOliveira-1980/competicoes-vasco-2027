// Fonte: Campeonato Carioca.
// - ge.globo (página do Carioca): fases, grupos, classificação e chave do mata-mata. Só mostra a edição atual.
// - FERJ (arquivos portal-*.json): lista de todos os jogos e placares da temporada.
const fs = require('fs');
const path = require('path');
const { PASTA, baixar, num, normalizar, escudoPorNome, dataBr } = require('../comum');

const URL_GE = 'https://ge.globo.com/rj/futebol/campeonato-carioca/';
const URL_FERJ = 'https://ferj360.azurewebsites.net/futebolcarioca/cache/';
const CACHE_FERJ = path.join(PASTA, 'dados', 'cache-ferj.ndjson');

// ---------- FERJ ----------
// Desde 15/12/2026 a FERJ publica arquivos pequenos em vez do portal.ndjson (que parou de ser atualizado):
//   portal-indice.json           -> lista das competições (código, ano, nome)
//   portal-{ano}-{codigo}.json   -> jogos da competição (sem o HTML), cada um com o número do "bloco"
//   portal-{ano}-{codigo}-p{bloco}.json -> { "<código do jogo>": "<cartão HTML do jogo>" }
// Aqui baixa só as competições da Série A profissional e monta o mesmo formato de antes
// (1ª linha = índice, depois um jogo por linha com o HTML), guardado em dados/cache-ferj.ndjson,
// que a artilharia também lê para achar o código da competição.
async function baixarFerj(arquivo) {
  const resp = await fetch(`${URL_FERJ}${arquivo}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(60000) });
  if (!resp.ok) throw new Error(`FERJ: HTTP ${resp.status} em ${arquivo}`);
  return resp.json();
}

async function lerFerj() {
  const indice = await baixarFerj('portal-indice.json');
  const linhas = [JSON.stringify(indice)];
  for (const comp of (indice.competicoes || []).filter((c) => /S[ÉE]RIE A - PROFISSIONAL/i.test(c.campeonato))) {
    const { jogos = [] } = await baixarFerj(`portal-${comp.ano}-${comp.codigo}.json`);
    const cartoes = {};
    for (const bloco of [...new Set(jogos.map((j) => j.bloco))]) {
      Object.assign(cartoes, await baixarFerj(`portal-${comp.ano}-${comp.codigo}-p${bloco}.json`));
    }
    for (const j of jogos) linhas.push(JSON.stringify({ ...j, html: cartoes[j.codigo] || '' }));
  }
  const texto = linhas.join('\n') + '\n';
  fs.mkdirSync(path.dirname(CACHE_FERJ), { recursive: true });
  fs.writeFileSync(CACHE_FERJ, texto);
  return texto;
}

const semTags = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();

// Estádio como a FERJ escreve ("MOCA BONITA", "--DEFINIR") -> "Moca Bonita" / vazio.
function localFerj(s) {
  const t = String(s || '').trim();
  if (!t || /definir/i.test(t)) return '';
  const nome = t.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (x, a, b) => a + b.toUpperCase()).replace(/ De /g, ' de ');
  return ESTADIOS[nome] || nome;
}
// A FERJ escreve alguns estádios sem acento.
const ESTADIOS = { 'Maracana': 'Maracanã', 'Moca Bonita': 'Moça Bonita', 'Sao Januario': 'São Januário', 'Nílton Santos': 'Nilton Santos (Engenhão)',
  'Arena Amazonia': 'Arena da Amazônia (AM)', 'Mangueirão -Pa': 'Mangueirão (PA)', 'Kleber Andrade': 'Kleber Andrade (ES)',
  'Laranjão': 'Jânio Moraes (Laranjão)', 'Conselheiro Galvão': 'Aniceto Moscoso' };

// Tabela dirigida da FERJ (PDF em imagem, passado à mão para fontes/tabela-carioca-{ano}.json).
// Vale só enquanto o jogo estiver sem data no sistema da FERJ; depois disso manda o sistema.
function completarComTabelaFerj(jogos, ano) {
  const arq = path.join(__dirname, `tabela-carioca-${ano}.json`);
  if (!fs.existsSync(arq)) return jogos;
  const curto = (n) => normalizar(String(n).replace(/-RJ$/i, ''));
  const tabela = new Map(JSON.parse(fs.readFileSync(arq, 'utf8')).jogos.map(([rodada, jogo, data, hora, local]) =>
    [`${rodada}|${jogo.split(' x ').map(curto).join('|')}`, { data, hora, local }]));
  for (const j of jogos) {
    const t = !j.data && tabela.get(`${j.rodada}|${curto(j.mandante.nome)}|${curto(j.visitante.nome)}`);
    if (t) Object.assign(j, t);
  }
  return jogos;
}

function jogosDaFerj(texto, ano) {
  const linhas = texto.split('\n').filter(Boolean);
  const cab = JSON.parse(linhas[0]);
  const comp = (cab.competicoes || []).find((c) => c.ano === ano && /S[ÉE]RIE A - PROFISSIONAL/i.test(c.campeonato));
  if (!comp) return [];
  const linhasDoCamp = linhas.slice(1).map((l) => JSON.parse(l)).filter((j) => j.competicao === comp.codigo);
  const jogos = linhasDoCamp.map((j) => {
    const h = j.html || '';
    // Escudo + nome de cada time. A FERJ já mudou o endereço do escudo ("/img/logo/elio/N.jpg" -> "logo/N.png"):
    // por isso aceita qualquer caminho que termine no número do clube.
    const times = [...h.matchAll(/<img\b[^>]*\bsrc="[^"]*?(\d+)\.(?:jpg|png|webp)"[^>]*>\s*<span class="team-name"><span>([^<]+)<\/span>/g)];
    const placar = (h.match(/data-score-value>([^<]*)</) || [])[1] || '';
    const gols = placar.match(/(\d+)\s*×\s*(\d+)/);
    const hora = (h.match(/às (\d{1,2}:\d{2})/) || [])[1] || '';
    if (times.length < 2) return null;
    return {
      codigo: j.codigo, rotulo: semTags((h.match(/round-label">([\s\S]*?)<\/span>/) || [])[1]),
      data: dataBr(j.data), hora, local: semTags((h.match(/location_on<\/span><span>([^<]*)</) || [])[1]),
      m: { ferjId: times[0][1], nome: times[0][2] }, v: { ferjId: times[1][1], nome: times[1][2] },
      gm: gols && j.finalizado ? num(gols[1]) : null, gv: gols && j.finalizado ? num(gols[2]) : null,
    };
  }).filter(Boolean);
  // Se a FERJ tem jogos e nenhum foi lido, o formato da página mudou: dá erro (o site mantém os dados anteriores)
  // em vez de trocar a tabela da FERJ pela do ge sem avisar.
  if (linhasDoCamp.length && !jogos.length) throw new Error('FERJ: formato dos jogos mudou, nenhum jogo lido');
  return jogos;
}

// ---------- ge ----------
async function lerGe() {
  const html = await baixar(URL_GE, false);
  const m = html.match(/<script id="tabela-context" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('ge: dados da tabela não encontrados na página');
  return JSON.parse(m[1]);
}

const coluna = (r, slug) => num(((r.standingColumns || []).find((c) => c.slug === slug) || {}).value) || 0;
const COR_ZONA = (nome, i) => (/rebaix/i.test(nome) ? '#d64545' : ['#1f9d55', '#2f6fdb', '#7cc576'][i % 3]);

async function carioca(camp, ctx) {
  const ge = await lerGe();
  const st = ge.getStandingData.body.standings;
  const edicao = st.championshipEdition.name;
  if (!String(edicao).includes(String(camp.ano))) {
    return { status: 'aguardando', mensagem: `O ge mostra o "${edicao}"; o Carioca ${camp.ano} não está disponível lá.` };
  }

  // Times (código do ge -> time). Escudo próprio pelo nome; senão o do ge.
  const times = {};
  const time = (cd) => {
    if (!cd) return null;
    const id = String(cd.id);
    if (!times[id]) times[id] = { id, nome: cd.popularName || cd.name, escudo: escudoPorNome(cd.popularName || cd.name, ctx.escudosNome, cd.badge) };
    return times[id];
  };
  // Liga o nome da FERJ ("NOVA IGUAÇU S.A.F") ao time do ge ("Nova Iguaçu").
  const peloNomeFerj = (nomeFerj) => {
    const n = normalizar(nomeFerj);
    return Object.values(times).find((t) => n.includes(normalizar(String(t.nome).replace(/-RJ$/i, '')))) || null;
  };

  const fases = [];
  const faseDoGe = {};
  for (const p of st.multisportStandings) {
    const fid = `f${p.phase.id}`;
    faseDoGe[p.phase.id] = fid;
    if ((p.standing || []).some((s) => s.brackets)) {
      const pernas = /dois/i.test(p.phase.format || '') ? 2 : 1;
      const brackets = p.standing.flatMap((s) => s.brackets || []).sort((a, b) => a.order - b.order);
      fases.push({ id: fid, nome: p.phase.name, tipo: 'mata-mata', pernas, brackets });
    } else {
      const grupos = (p.standing || []).map((g) => {
        const ratings = (g.ratings || []).slice().sort((a, b) => a.order - b.order);
        ratings.forEach((r) => time(r.contestant.contestantData));
        // Com todos empatados (ex.: antes da 1ª rodada) o ge dá a mesma ordem a todos: numera pela posição na lista.
        const oficial = ratings.filter((r) => r.contestant.contestantData).map((r, i) => {
          const t = time(r.contestant.contestantData);
          const j = coluna(r, 'jogos'), pts = coluna(r, 'pontos');
          return { pos: i + 1, id: t.id, time: t.nome, escudo: t.escudo, pts, j, v: coluna(r, 'vitorias'), e: coluna(r, 'empates'),
            d: coluna(r, 'derrotas'), gp: coluna(r, 'gols-pro'), gc: coluna(r, 'gols-contra'), sg: coluna(r, 'saldo-de-gols'),
            aprov: j ? Math.floor((pts * 100) / (j * 3)) : 0 };
        });
        return { nome: g.name, totalRodadas: g.totalRounds, oficial, times: oficial.map((t) => ({ id: t.id, time: t.time, escudo: t.escudo })),
          faixas: ratings.map((r) => r.classificationRange && r.classificationRange.name) };
      });
      // Zonas de cor a partir das faixas do ge (ex.: 1º–4º quartas, 5º–6º rebaixamento).
      const zonas = [];
      const faixas = (grupos[0] && grupos[0].faixas) || [];
      faixas.forEach((nomeFaixa, i) => {
        if (!nomeFaixa) return;
        const z = zonas.find((x) => x.nome === nomeFaixa);
        if (z) z.ate = i + 1; else zonas.push({ de: i + 1, ate: i + 1, nome: nomeFaixa, cor: COR_ZONA(nomeFaixa, zonas.length) });
      });
      fases.push({ id: fid, nome: p.phase.name, tipo: 'pontos', zonas, grupos, jogos: [] });
    }
  }

  // Jogos da FERJ (todos) + jogos da rodada atual do ge.
  // O ge completa o que a FERJ não tiver: jogos que faltam e, nos que os dois têm, data, hora e estádio
  // (a FERJ publica a tabela antes de marcar as datas: "Data a definir" e estádio "--DEFINIR").
  const doGe = [];
  for (const bloco of ge.getMatchListData.body.matches || []) {
    for (const it of bloco.items || []) {
      const mt = it.match || it;
      const m = time(mt.firstContestant), v = time(mt.secondContestant);
      if (!m || !v) continue;
      const gm = num(mt.scoreboard && mt.scoreboard.home), gv = num(mt.scoreboard && mt.scoreboard.away);
      doGe.push({ id: `ge${mt.id}`, rodada: mt.round, data: dataBr(mt.startDate), hora: mt.startHour ? String(mt.startHour).slice(0, 5) : '',
        local: (mt.location && mt.location.popularName) || '', mandante: { ...m, gols: gm }, visitante: { ...v, gols: gv },
        encerrado: mt.moment === 'PAST' && gm !== null && gv !== null });
    }
  }
  const mesmoJogo = (a, b) => a.mandante.id === b.mandante.id && a.visitante.id === b.visitante.id && a.rodada === b.rodada;
  const ferj = jogosDaFerj(await lerFerj(), camp.ano);
  const jogos = [];
  for (const j of ferj) {
    const m = peloNomeFerj(j.m.nome), v = peloNomeFerj(j.v.nome);
    if (!m || !v) continue;
    const rod = (j.rotulo.match(/^(\d+)ª Rodada/i) || [])[1];
    const jogo = { id: `ferj${j.codigo}`, rodada: rod ? num(rod) : null, rotulo: j.rotulo, data: j.data, hora: j.hora, local: localFerj(j.local),
      mandante: { ...m, gols: j.gm }, visitante: { ...v, gols: j.gv }, encerrado: j.gm !== null && j.gv !== null };
    completarComTabelaFerj([jogo], camp.ano);
    const g = doGe.find((x) => mesmoJogo(x, jogo));
    if (g) {
      if (!jogo.data) { jogo.data = g.data; jogo.hora = jogo.hora || g.hora; }
      if (!jogo.local) jogo.local = g.local; // a FERJ manda no estádio: o ge demora a trocar quando o jogo muda de lugar
    }
    jogos.push(jogo);
  }
  for (const g of doGe) if (!jogos.some((j) => mesmoJogo(j, g))) jogos.push(g);

  // Distribui os jogos pelas fases.
  const usados = new Set();
  const doGrupo = (f, id) => f.grupos.find((g) => g.times.some((t) => t.id === id));
  for (const f of fases.filter((x) => x.tipo === 'pontos')) {
    const cruzado = f.grupos.length > 1; // Taça Guanabara: cada time enfrenta os do outro grupo
    const maxRod = Math.max(0, ...f.grupos.map((g) => g.totalRodadas || 0));
    for (const j of jogos) {
      if (usados.has(j.id)) continue;
      const gm = doGrupo(f, j.mandante.id), gv = doGrupo(f, j.visitante.id);
      if (!gm || !gv || (cruzado && gm === gv) || (maxRod && j.rodada && j.rodada > maxRod)) continue;
      f.jogos.push(j); usados.add(j.id);
    }
    // Confrontos que ainda não têm data: entram como "rodada 0" para já poder simular.
    if (cruzado && f.grupos.length === 2) {
      const [ga, gb] = f.grupos;
      for (const a of ga.times) for (const b of gb.times) {
        if (f.jogos.some((j) => [j.mandante.id, j.visitante.id].includes(a.id) && [j.mandante.id, j.visitante.id].includes(b.id))) continue;
        f.jogos.push({ id: `sem-${a.id}-${b.id}`, rodada: 0, data: '', hora: '', local: '', mandante: { ...times[a.id], gols: null }, visitante: { ...times[b.id], gols: null }, encerrado: false });
      }
    }
    f.grupos.forEach((g) => { delete g.faixas; delete g.totalRodadas; });
  }

  // Mata-mata: lados vêm de posição no grupo ("1º A"), vencedor ("Venc. Quartas 1 ou 2") ou perdedor ("Perd. ...").
  const todosBrackets = fases.filter((x) => x.tipo === 'mata-mata').flatMap((f) => f.brackets);
  const porNome = (n) => todosBrackets.find((b) => b.name.trim().toLowerCase() === n.trim().toLowerCase());
  const faseTG = fases.find((x) => x.tipo === 'pontos' && x.grupos.length > 1);
  function fonteDe(rotulo, slot) {
    const pos = String(rotulo).match(/^(\d+)º\s+([A-Z])$/);
    if (pos && faseTG) return { tipo: 'posicao', fase: faseTG.id, grupo: `Grupo ${pos[2]}`, pos: num(pos[1]) };
    const vp = String(rotulo).match(/^(Venc|Perd)\.\s+(.*?)(\d+)\s+ou\s+(\d+)$/i);
    if (vp) {
      const b = porNome(vp[2] + (slot === 0 ? vp[3] : vp[4]));
      if (b) return { tipo: /^venc/i.test(vp[1]) ? 'vencedor' : 'perdedor', confronto: `b${b.id}` };
    }
    return null;
  }
  for (const f of fases.filter((x) => x.tipo === 'mata-mata')) {
    f.confrontos = f.brackets.map((b) => {
      const lados = [0, 1].map((i) => {
        const c = b.contestants[i] || {};
        return { time: time(c.contestantData), rotulo: c.label || '', fonte: fonteDe(c.label || '', i) };
      });
      const [A, B] = lados.map((l) => l.time);
      const legs = A && B ? jogos.filter((j) => !usados.has(j.id) && [j.mandante.id, j.visitante.id].includes(A.id) && [j.mandante.id, j.visitante.id].includes(B.id)) : [];
      legs.forEach((j) => usados.add(j.id));
      return { id: `b${b.id}`, nome: b.name, pernas: f.pernas, a: lados[0], b: lados[1], jogos: legs };
    });
    delete f.brackets; delete f.pernas;
  }

  return { status: 'ok', fases, aviso: ferj.length ? '' : 'Tabela da FERJ ainda não divulgada. Jogos conforme o ge.' };
}

module.exports = { carioca, jogosDaFerj, completarComTabelaFerj };
