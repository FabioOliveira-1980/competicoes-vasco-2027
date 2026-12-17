// Artilharia (os 10 primeiros) de cada campeonato. Mostra o escudo do time, não a foto do jogador (decisão do Fabio).
// - ge: seção "Artilharia" da página do campeonato (Brasileirão, Sul-Americana, Copa do Brasil).
//   Só vale se a página do ge for da mesma edição (ano de início) que o site mostra.
// - CBF (reserva da Copa do Brasil): API de artilheiros do site da CBF. Só usada quando o ge não tem a edição (o ge só mostra a atual).
//   Só a 1ª página (10 atletas). A foto vem junto, mas não é usada.
// - FERJ: aba "artilheiros" da competição (Carioca). O código da competição vem do índice da FERJ guardado em dados/cache-ferj.ndjson.
const fs = require('fs');
const path = require('path');
const { PASTA, baixar, escudoPorNome } = require('../comum');

const MAXIMO = 10;
const semTags = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const atributo = (html, nome) => ((html.match(new RegExp(`${nome}="([^"]*)"`)) || [])[1] || '').replace(/&amp;/g, '&');
// "KEVIN SERNA" -> "Kevin Serna" (a FERJ escreve tudo em maiúsculas).
const capitalizar = (s) => String(s).toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

// Posição com empate: quem tem os mesmos gols fica na mesma posição.
function ranquear(lista) {
  lista.sort((a, b) => b.gols - a.gols);
  lista.forEach((x, i) => { x.pos = i > 0 && x.gols === lista[i - 1].gols ? lista[i - 1].pos : i + 1; });
  return lista.slice(0, MAXIMO);
}

async function doGe(camp, ctx) {
  const html = await baixar(camp.artilharia.url, false);
  // Edição que o ge está mostrando: "edicao":{"data_fim":...,"data_inicio":"2026-03-03",...}
  const inicio = (html.match(/"edicao":\{[^}]*?"data_inicio":"(\d{4})/) || [])[1];
  if (inicio !== String(camp.ano)) return null; // o ge está mostrando outra edição
  const i = html.indexOf('class="artilharia-wrapper"');
  if (i < 0) return null;
  const secao = html.slice(i, html.indexOf('</section>', i));
  const lista = secao.split('class="ranking-item-wrapper"').slice(1).map((item) => {
    const escudoHtml = (item.match(/class="jogador-escudo">\s*<img[^>]*>/) || [''])[0];
    // O ge às vezes quebra o nome no "alt" (O'Higgins vira "O"); aí usa o nome do arquivo do escudo.
    let time = atributo(escudoHtml, 'alt');
    if (time.length < 3) time = (atributo(escudoHtml, 'src').split('/').pop() || '').replace(/\.\w+$/, '').replace(/[-_]?\d+(x\d+)?|^\d+[-_]?/g, '').replace(/[-_]/g, ' ').trim() || time;
    return {
      nome: semTags((item.match(/class="jogador-nome">([\s\S]*?)<\/div>/) || [])[1]),
      time,
      escudo: escudoPorNome(time, ctx.escudosNome, atributo(escudoHtml, 'src')),
      gols: parseInt(semTags((item.match(/class="jogador-gols">([\s\S]*?)<\/div>/) || [])[1]), 10),
    };
  }).filter((x) => x.nome && Number.isInteger(x.gols));
  return lista.length ? ranquear(lista) : null;
}

async function daFerj(camp, ctx) {
  let cab;
  try { cab = JSON.parse(fs.readFileSync(path.join(PASTA, 'dados', 'cache-ferj.ndjson'), 'utf8').split('\n')[0]); } catch { return null; }
  const comp = (cab.competicoes || []).find((c) => c.ano === camp.ano && /S[ÉE]RIE A - PROFISSIONAL/i.test(c.campeonato));
  if (!comp) return null;
  const html = await baixar(`https://ferj360.azurewebsites.net/futebolcarioca/cartoes.php?competicao=${comp.codigo}&ano=${camp.ano}&aba=artilheiros`, false);
  // Aceita espaços e atributos entre as tags: a FERJ mudou o HTML desta página em 15/12/2026.
  const lista = [...html.matchAll(/<td class="position">\d+<\/td>\s*<th[^>]*>\s*<a[^>]*>([^<]*)<small>[\s\S]*?<\/th>\s*<td[^>]*>([^<]*)<\/td>[\s\S]*?<strong class="goals">(\d+)<\/strong>/g)]
    .map((m) => {
      const time = semTags(m[2]).replace(/\s+S\.?A\.?F\.?$/i, '');
      return { nome: capitalizar(semTags(m[1])), time, escudo: escudoPorNome(time, ctx.escudosNome, ''), gols: parseInt(m[3], 10) };
    });
  if (!lista.length && /class="position"/.test(html)) throw new Error('FERJ: formato da artilharia mudou, nenhum artilheiro lido');
  return lista.length ? ranquear(lista) : null;
}

async function daCbf(camp, ctx) {
  const { campeonato, categoria } = camp.artilharia;
  const r = await baixar(`https://www.cbf.com.br/api/cbf/artilheiros/${campeonato}/${categoria}/${camp.ano}`, true);
  const lista = (r.atletas || []).map((a) => {
    const c = a.clube || {};
    const nome = a.apelido || a.nome || '';
    return { nome: nome === nome.toUpperCase() ? capitalizar(nome) : nome, time: c.nome || '', escudo: ctx.escudoPorId[String(c.id)] || escudoPorNome(c.nome, ctx.escudosNome, c.url_escudo || ''), gols: parseInt(a.gols, 10) };
  }).filter((x) => x.nome && Number.isInteger(x.gols));
  return lista.length ? ranquear(lista) : null;
}

const FONTES = { ge: doGe, ferj: daFerj, cbf: daCbf };

// Devolve { fonte, lista } ou null (sem artilharia para a edição mostrada).
async function artilharia(camp, ctx) {
  const cfg = camp.artilharia;
  if (!cfg || !FONTES[cfg.fonte]) return null;
  // O ge vale sempre que tiver a edição mostrada (decisão do Fabio, mesmo se a CBF disser outro número).
  // A "reserva" só entra quando a fonte principal não tem essa edição.
  for (const fonte of [cfg.fonte, cfg.reserva].filter((f) => FONTES[f])) {
    const lista = await FONTES[fonte](camp, ctx);
    if (lista) return { fonte: { ge: 'ge', ferj: 'FERJ', cbf: 'CBF' }[fonte], lista };
  }
  return null;
}

module.exports = { artilharia };
