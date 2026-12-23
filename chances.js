// Chances (%) de título, vagas e rebaixamento: joga o resto do campeonato milhares de vezes, sorteando os placares.
// Força de cada time: gols marcados e sofridos por jogo, comparados com a média (no começo, puxados para a média).
// Gols de cada jogo: sorteio de Poisson com a média esperada (ataque de um × defesa do outro × mando de campo).
// Classificação, desempate e mata-mata: os mesmos do simulador (simulacao.js). Pênaltis: 50% para cada lado.
//
// Teste "voltando no tempo": node chances.js brasileirao 30   (finge que só as 30 primeiras rodadas foram jogadas)
const { simular } = require('./simulacao');
const { calcularClassificacao } = require('./classificacao');

const SIMULACOES = 20000;
const GOLS_PADRAO = { casa: 1.35, fora: 1.05 }; // médias de partida, até haver jogos suficientes
const PESO_MEDIA = 50;  // a média do campeonato vale como 50 jogos de partida
const PESO_TIME = Number(process.env.PESO_TIME || 15);  // a força de cada time começa como se tivesse 15 gols (uns 12 jogos) "na média"
const INCERTEZA = Number(process.env.INCERTEZA || 0.15); // em cada simulação, a força de cada time varia um pouco (ninguém sabe a força exata)

// Sorteio com semente: os mesmos jogos dão sempre as mesmas chances.
function sorteador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function semente(texto) {
  let h = 2166136261;
  for (const ch of String(texto)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
function poisson(media, r) {
  const limite = Math.exp(-media);
  let k = 0, p = 1;
  do { k++; p *= r(); } while (p > limite);
  return k - 1;
}

const jogosDe = (c) => c.fases.flatMap((f) => (f.tipo === 'pontos' ? f.jogos : f.confrontos.flatMap((cf) => cf.jogos)));
const temPlacar = (j) => j.encerrado && Number.isInteger(j.mandante.gols) && Number.isInteger(j.visitante.gols);

function forcas(c) {
  const jogos = jogosDe(c).filter(temPlacar);
  const casa = (jogos.reduce((s, j) => s + j.mandante.gols, 0) + GOLS_PADRAO.casa * PESO_MEDIA) / (jogos.length + PESO_MEDIA);
  const fora = (jogos.reduce((s, j) => s + j.visitante.gols, 0) + GOLS_PADRAO.fora * PESO_MEDIA) / (jogos.length + PESO_MEDIA);
  const t = {};
  const de = (id) => (t[id] = t[id] || { marcou: 0, sofreu: 0, esperaMarcar: 0, esperaSofrer: 0 });
  for (const j of jogos) {
    const m = de(j.mandante.id), v = de(j.visitante.id);
    m.marcou += j.mandante.gols; m.sofreu += j.visitante.gols; m.esperaMarcar += casa; m.esperaSofrer += fora;
    v.marcou += j.visitante.gols; v.sofreu += j.mandante.gols; v.esperaMarcar += fora; v.esperaSofrer += casa;
  }
  const ataque = {}, defesa = {};
  for (const [id, x] of Object.entries(t)) {
    ataque[id] = (x.marcou + PESO_TIME) / (x.esperaMarcar + PESO_TIME);
    defesa[id] = (x.sofreu + PESO_TIME) / (x.esperaSofrer + PESO_TIME);
  }
  return { casa, fora, ataque, defesa };
}

// Dia de hoje em Brasília, como número aaaammdd.
function hojeBrasilia() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return Number(p.replace(/-/g, ''));
}
function diaDoJogo(j) {
  const m = /^\s*(\d{2})\/(\d{2})\/(\d{4})/.exec(j.data || '');
  return m ? Number(m[3] + m[2] + m[1]) : null; // sem data = ainda não marcado
}

const diasDoJogo = (j) => { const d = diaDoJogo(j); return d == null ? null : Date.UTC(Math.floor(d / 1e4), (Math.floor(d / 100) % 100) - 1, d % 100) / 864e5; };

// Última rodada completa. Rodada completa = pelo menos metade dos jogos com placar e nenhum outro por jogar
// até 5 dias depois. Jogo adiado (para mais tarde, ou sem data) não trava a rodada.
// Devolve null se ainda não há rodada completa, ou se faltam jogos do turno e returno na fonte.
function situacao(c, hoje = hojeBrasilia()) {
  const pontos = c.fases.find((f) => f.tipo === 'pontos');
  if (!pontos) return null;
  const n = pontos.grupos[0].times.length;
  if (pontos.grupos.length === 1 && pontos.jogos.length < n * (n - 1)) return null;
  const trava = (j) => !temPlacar(j) && diaDoJogo(j) != null && diaDoJogo(j) <= hoje;
  let fechada = 0;
  for (const r of new Set(pontos.jogos.map((j) => j.rodada).filter(Boolean))) {
    const jogos = pontos.jogos.filter((j) => j.rodada === r), feitos = jogos.filter(temPlacar);
    if (feitos.length * 2 < jogos.length) continue;
    const dias = feitos.map(diasDoJogo).filter((d) => d != null).sort((x, y) => x - y);
    const limite = dias.length ? dias[Math.floor(dias.length / 2)] + 5 : Infinity;
    if (jogos.some((j) => !temPlacar(j) && diasDoJogo(j) != null && diasDoJogo(j) <= limite)) continue;
    fechada = Math.max(fechada, r);
  }
  const mata = c.fases.filter((f) => f.tipo === 'mata-mata').flatMap((f) => f.confrontos.flatMap((cf) => cf.jogos));
  if (mata.some(trava)) return null; // mata-mata em andamento: espera terminar
  if (!fechada) return null;
  const encerrados = pontos.jogos.filter((j) => j.rodada && j.rodada <= fechada && temPlacar(j)).length;
  const encMata = mata.filter(temPlacar).length;
  return { rodada: fechada, assinatura: `${c.ano}|${fechada}|${encerrados}|${encMata}` };
}

// cfg (do config.json):
//   { faixas: [{ nome, de, ate }] }                      → % de terminar em cada faixa de posições
//   { titulo: "Final", quadrangular: { fase, zona, turnos, rebaixados } }  → Carioca
function calcularChances(c, cfg, assinatura, n = Number(process.env.SIMULACOES || SIMULACOES)) {
  const pontos = c.fases.find((f) => f.tipo === 'pontos');
  const fz = forcas(c);
  const r = sorteador(semente(assinatura));
  // Variação da força nesta simulação (sorteio normal, desvio INCERTEZA).
  let ruido = {};
  const normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const fator = (id, tipo) => {
    const x = ruido[id] || (ruido[id] = [Math.exp(INCERTEZA * normal()), Math.exp(INCERTEZA * normal())]);
    return tipo === 'ataque' ? x[0] : x[1];
  };
  const sortear = (m, v, tipo) => {
    if (tipo === 'pen') return r() < 0.5 ? [5, 4] : [4, 5];
    const lm = fz.casa * (fz.ataque[m.id] || 1) * fator(m.id, 'ataque') * (fz.defesa[v.id] || 1) * fator(v.id, 'defesa');
    const lv = fz.fora * (fz.ataque[v.id] || 1) * fator(v.id, 'ataque') * (fz.defesa[m.id] || 1) * fator(m.id, 'defesa');
    return [poisson(lm, r), poisson(lv, r)];
  };

  const colunas = cfg.faixas ? cfg.faixas.map((x) => x.nome) : ['Título', 'Rebaixamento'];
  const conta = {};
  for (const g of pontos.grupos) for (const t of g.times) conta[t.id] = colunas.map(() => 0);
  const somar = (id, col) => { if (conta[id]) conta[id][col]++; };

  const faseTitulo = cfg.titulo && c.fases.find((f) => f.nome === cfg.titulo && f.tipo === 'mata-mata');
  const q = cfg.quadrangular;
  const faseQuad = q && c.fases.find((f) => f.nome === q.fase && f.tipo === 'pontos');
  const zonaQuad = q && (pontos.zonas || []).find((z) => z.nome === q.zona);

  for (let s = 0; s < n; s++) {
    ruido = {};
    const est = simular(c, 'hoje', {}, sortear);
    if (cfg.faixas) {
      for (const g of pontos.grupos) {
        for (const t of est.classif[pontos.id][g.nome]) {
          cfg.faixas.forEach((x, i) => { if (t.pos >= x.de && t.pos <= x.ate) somar(t.id, i); });
        }
      }
      continue;
    }
    // Carioca: campeão = vencedor da final.
    if (faseTitulo && faseTitulo.confrontos[0]) {
      const res = est.avaliar(faseTitulo, faseTitulo.confrontos[0]);
      if (res && res.vencedor) somar(res.vencedor.id, 0);
    }
    // Rebaixamento: quadrangular (com os times reais, se já definidos; senão, monta com as posições da zona).
    if (q) {
      let lista = null;
      const g = faseQuad && faseQuad.grupos[0];
      if (g && g.times.length) {
        lista = est.classif[faseQuad.id][g.nome];
      } else if (zonaQuad) {
        const times = [];
        for (const gr of pontos.grupos) {
          for (const t of est.classif[pontos.id][gr.nome]) if (t.pos >= zonaQuad.de && t.pos <= zonaQuad.ate) times.push({ id: t.id, time: t.time });
        }
        const jogos = [];
        for (let i = 0; i < times.length; i++) {
          for (let k = i + 1; k < times.length; k++) {
            const ida = r() < 0.5 ? [times[i], times[k]] : [times[k], times[i]];
            for (let tu = 0; tu < (q.turnos || 1); tu++) {
              const [m, v] = tu % 2 === 0 ? ida : [ida[1], ida[0]];
              const [gm, gv] = sortear(m, v);
              jogos.push({ mandante: m, visitante: v, gm, gv });
            }
          }
        }
        lista = calcularClassificacao(times, jogos);
      }
      if (lista && lista.length) lista.slice(-(q.rebaixados || 1)).forEach((t) => somar(t.id, 1));
    }
  }

  const times = {};
  for (const [id, v] of Object.entries(conta)) times[id] = v.map((x) => Math.round((x * 1000) / n) / 10);
  return { rodada: null, assinatura, simulacoes: n, fase: pontos.id, colunas, times };
}

module.exports = { calcularChances, situacao, forcas };

// ---------- Teste pelo terminal ----------
if (require.main === module) {
  const fs = require('fs');
  const path = require('path');
  const [id, ate] = process.argv.slice(2);
  const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
  const cfgCamp = config.campeonatos.find((x) => x.id === id);
  if (!cfgCamp || !cfgCamp.chances) { console.log('Uso: node chances.js <campeonato com "chances" no config> [até a rodada]'); process.exit(1); }
  global.window = {};
  require(path.join(__dirname, 'dados', `${id}.js`));
  const c = JSON.parse(JSON.stringify(window.CAMPEONATOS[id]));
  const pontos = c.fases.find((f) => f.tipo === 'pontos');
  if (ate) {
    for (const j of pontos.jogos) {
      if (j.rodada > Number(ate)) { j.encerrado = false; j.mandante.gols = j.visitante.gols = null; }
    }
    for (const f of c.fases.filter((x) => x.tipo === 'mata-mata')) for (const cf of f.confrontos) cf.jogos = [];
  }
  const inicio = Date.now();
  const sit = situacao(c, 99999999);
  const ch = calcularChances(c, cfgCamp.chances, sit ? sit.assinatura : 'teste');
  const real = {};
  for (const g of pontos.grupos) for (const t of g.oficial || []) real[t.id] = t.pos;
  const est = simular(c, 'hoje', {});
  console.log(`${c.nome} ${c.ano}, depois da ${sit ? sit.rodada : '?'}ª rodada, ${ch.simulacoes} simulações em ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
  for (const g of pontos.grupos) {
    if (g.nome) console.log(`\n${g.nome}`);
    console.log(['pos'.padEnd(4), 'time'.padEnd(22), 'pts'.padStart(4), ...ch.colunas.map((x) => x.slice(0, 8).padStart(9)), '  final real'].join(''));
    for (const t of est.classif[pontos.id][g.nome]) {
      console.log([String(t.pos).padEnd(4), t.time.slice(0, 21).padEnd(22), String(t.pts).padStart(4),
        ...ch.times[t.id].map((x) => `${x}%`.padStart(9)), real[t.id] ? `  ${real[t.id]}º` : ''].join(''));
    }
  }
}
