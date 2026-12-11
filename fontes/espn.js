// Fonte: API pública da ESPN (Sul-Americana). Não é oficial da CONMEBOL e pode mudar sem aviso.
const { baixar, num, escudoPorNome } = require('../comum');

const BASE = 'https://site.api.espn.com/apis';
const FASES = [
  ['first-stage', 'Primeira fase'],
  ['group-stage', 'Fase de grupos'],
  ['knockout-round-playoffs', 'Playoffs das oitavas'],
  ['round-of-16', 'Oitavas de final'],
  ['quarterfinals', 'Quartas de final'],
  ['semifinals', 'Semifinal'],
  ['final', 'Final'],
];

const horaBrasil = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { data: '', hora: '' };
  const fmt = (o) => d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', ...o });
  return { data: fmt({ day: '2-digit', month: '2-digit', year: 'numeric' }), hora: fmt({ hour: '2-digit', minute: '2-digit' }) };
};

async function sulAmericana(camp, ctx) {
  const liga = camp.ligaEspn || 'conmebol.sudamericana';
  const [placar, tabela] = await Promise.all([
    baixar(`${BASE}/site/v2/sports/soccer/${liga}/scoreboard?dates=${camp.ano}&limit=1000`, true),
    baixar(`${BASE}/v2/sports/soccer/${liga}/standings?season=${camp.ano}`, true),
  ]);
  const eventos = (placar.events || []).filter((e) => e.season && e.season.year === camp.ano);
  if (!eventos.length) return { status: 'aguardando', mensagem: `A ${camp.nome} ${camp.ano} ainda não tem jogos publicados.` };

  const times = {};
  const time = (t) => {
    const id = String(t.id);
    if (!times[id]) times[id] = { id, nome: t.shortDisplayName || t.displayName, escudo: escudoPorNome(t.displayName, ctx.escudosNome, t.logo || (t.logos && t.logos[0] && t.logos[0].href)) };
    return times[id];
  };

  const jogo = (e) => {
    const c = e.competitions[0];
    const casa = c.competitors.find((x) => x.homeAway === 'home'), fora = c.competitors.find((x) => x.homeAway === 'away');
    const fim = !!(e.status && e.status.type && e.status.type.completed);
    const { data, hora } = horaBrasil(e.date);
    const lado = (x) => ({ ...time(x.team), gols: fim ? num(x.score) : null, penaltis: fim && x.shootoutScore != null ? num(x.shootoutScore) : null });
    return {
      id: `espn${e.id}`, rodada: null, data, hora,
      local: [c.venue && c.venue.fullName, c.venue && c.venue.address && c.venue.address.city].filter(Boolean).join(' - '),
      grupo: ((c.altGameNote || '').match(/Group ([A-H])/) || [])[1] || '',
      perna: (c.leg && c.leg.value) || 1, data_iso: e.date,
      mandante: lado(casa), visitante: lado(fora), encerrado: fim,
    };
  };

  const fases = [];
  for (const [slug, nomeFase] of FASES) {
    const doEstagio = eventos.filter((e) => e.season.slug === slug).map(jogo).sort((a, b) => a.data_iso.localeCompare(b.data_iso));
    if (!doEstagio.length) continue;

    if (slug === 'group-stage') {
      const grupos = ((tabela && tabela.children) || []).map((g) => {
        const letra = (String(g.name).match(/Group ([A-H])/) || [])[1] || g.name;
        const stat = (en, nomeStat) => num(((en.stats || []).find((s) => s.name === nomeStat) || {}).value) || 0;
        const oficial = (g.standings.entries || []).slice().sort((a, b) => stat(a, 'rank') - stat(b, 'rank')).map((en, i) => {
          const t = time({ ...en.team, logo: en.team.logos && en.team.logos[0] && en.team.logos[0].href });
          const j = stat(en, 'gamesPlayed'), pts = stat(en, 'points');
          return { pos: i + 1, id: t.id, time: t.nome, escudo: t.escudo, pts, j, v: stat(en, 'wins'), e: stat(en, 'ties'), d: stat(en, 'losses'),
            gp: stat(en, 'pointsFor'), gc: stat(en, 'pointsAgainst'), sg: stat(en, 'pointDifferential'), aprov: j ? Math.floor((pts * 100) / (j * 3)) : 0 };
        });
        return { nome: `Grupo ${letra}`, letra, oficial, times: oficial.map((t) => ({ id: t.id, time: t.time, escudo: t.escudo })) };
      });
      // Rodada de cada jogo: em cada grupo, os jogos em ordem de data, 2 por rodada.
      for (const g of grupos) {
        doEstagio.filter((j) => j.grupo === g.letra).forEach((j, i) => { j.rodada = Math.floor(i / 2) + 1; });
        delete g.letra;
      }
      doEstagio.forEach((j) => { if (!j.rodada) j.rodada = 0; });
      fases.push({ id: slug, nome: nomeFase, tipo: 'pontos', desempate: 'conmebol', grupos,
        zonas: [{ de: 1, ate: 1, nome: 'Oitavas de final', cor: '#1f9d55' }, { de: 2, ate: 2, nome: 'Playoffs das oitavas', cor: '#2f6fdb' }],
        jogos: doEstagio });
      continue;
    }

    // Mata-mata: junta ida e volta pelos dois times.
    const pares = new Map();
    for (const j of doEstagio) {
      const chave = [j.mandante.id, j.visitante.id].sort().join('-');
      if (!pares.has(chave)) pares.set(chave, []);
      pares.get(chave).push(j);
    }
    const pernas = slug === 'first-stage' || slug === 'final' ? 1 : 2;
    const confrontos = [...pares.entries()].map(([chave, legs]) => {
      legs.sort((a, b) => a.perna - b.perna || a.data_iso.localeCompare(b.data_iso));
      const t = (l) => ({ id: l.id, nome: l.nome, escudo: l.escudo });
      return { id: `${slug}-${chave}`, nome: '', pernas, a: { time: t(legs[0].mandante), rotulo: '' }, b: { time: t(legs[0].visitante), rotulo: '' }, jogos: legs };
    });
    const destaque = (cf) => [cf.a.time.nome, cf.b.time.nome].some((n) => /vasco/i.test(n));
    confrontos.sort((a, b) => destaque(b) - destaque(a));
    fases.push({ id: slug, nome: nomeFase, tipo: 'mata-mata', confrontos });
  }
  fases.forEach((f) => (f.tipo === 'pontos' ? f.jogos : f.confrontos.flatMap((c) => c.jogos)).forEach((j) => { delete j.data_iso; delete j.perna; }));

  return { status: 'ok', fases, aviso: 'Dados da Sul-Americana: ESPN (fonte não oficial). Os confrontos do mata-mata aparecem depois de cada sorteio.' };
}

module.exports = { sulAmericana };
