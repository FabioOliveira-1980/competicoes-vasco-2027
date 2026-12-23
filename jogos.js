// Página "Jogos do Vasco": junta os jogos do Vasco de todos os campeonatos do ano, com filtro e campanha.
(function () {
  const ORDEM = ['carioca', 'brasileirao', 'copa-do-brasil', 'sul-americana'];
  const camps = ORDEM.map((id) => window.CAMPEONATOS[id]).filter((c) => c && c.fases);
  const ano = Math.max(...camps.map((c) => c.ano)); // campeonato ainda no ano anterior não entra
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const nome = window.nomeTime;
  const temPlacar = (j) => Number.isInteger(j.mandante.gols) && Number.isInteger(j.visitante.gols);
  const dia = (j) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(j.data || j.inicioBase || ''); return m ? `${m[3]}${m[2]}${m[1]}${j.hora || ''}` : ''; };

  const todos = camps.filter((c) => c.ano === ano).flatMap((c, ordem) => c.fases.flatMap((f, fase) => {
    const pontos = f.tipo === 'pontos';
    return (pontos ? f.jogos : f.confrontos.flatMap((cf) => cf.jogos || []))
      .filter((j) => j.mandante && j.visitante && [nome(j.mandante.nome), nome(j.visitante.nome)].includes('Vasco'))
      .map((j) => ({ j, c, ordem, fase, etapa: pontos && j.rodada ? `${j.rodada}ª rodada` : f.nome, ficha: window.fichaDoJogo(c.id, pontos ? j.rodada : f.nome, j) }));
  }));

  let filtro = 'todos';
  $('ano').textContent = ano;

  const time = (t, lado) => `<span class="time ${lado}"><img src="${esc(t.escudo)}" alt=""><span>${esc(nome(t.nome))}</span></span>`;
  function linha({ j, c, etapa, ficha }) {
    const quando = [j.data, j.hora].filter(Boolean).join(' · ') || (j.dataBase ? `Data-base: ${j.dataBase}` : 'Data a definir');
    const pen = Number.isInteger(j.mandante.penaltis) && Number.isInteger(j.visitante.penaltis) ? `<small>pênaltis ${j.mandante.penaltis} × ${j.visitante.penaltis}</small>` : '';
    return `<li><p class="info"><b>${esc(c.nome)}</b> · ${esc(etapa)}<br>${esc(quando)} · ${esc(j.local || 'Estádio a definir')}</p>
      <div class="duelo">${time(j.mandante, 'm')}<span class="placar">${temPlacar(j) ? `${j.mandante.gols} × ${j.visitante.gols}` : '×'}${pen}</span>${time(j.visitante, 'v')}</div>
      ${ficha ? `<a class="ver" href="${esc(ficha)}">Ver ficha do jogo ›</a>` : ''}</li>`;
  }

  function desenhar() {
    const lista = todos.filter((x) => filtro === 'todos' || x.c.id === filtro);
    const porData = (a, b) => dia(a.j).localeCompare(dia(b.j));
    const feitos = lista.filter((x) => temPlacar(x.j)).sort((a, b) => porData(b, a));
    const faltam = lista.filter((x) => !temPlacar(x.j));
    const marcados = faltam.filter((x) => x.j.data).sort(porData);
    const comBase = faltam.filter((x) => !x.j.data && dia(x.j)).sort(porData);
    const semData = faltam.filter((x) => !dia(x.j)).sort((a, b) => a.ordem - b.ordem || a.fase - b.fase || (a.j.rodada || 0) - (b.j.rodada || 0));

    $('filtro').innerHTML = [['todos', 'Todos'], ...camps.map((c) => [c.id, c.nome.replace('Campeonato ', '').replace(' Série A', '')])]
      .map(([id, n]) => `<button type="button" data-id="${id}" aria-pressed="${id === filtro}">${esc(n)}</button>`).join('');

    const k = { v: 0, e: 0, d: 0, gp: 0, gc: 0 };
    for (const { j } of feitos) {
      const casa = nome(j.mandante.nome) === 'Vasco', p = casa ? j.mandante.gols : j.visitante.gols, s = casa ? j.visitante.gols : j.mandante.gols;
      k.gp += p; k.gc += s; k[p > s ? 'v' : p < s ? 'd' : 'e']++;
    }
    $('campanha').innerHTML = [['Jogos', feitos.length], ['Vitórias', k.v], ['Empates', k.e], ['Derrotas', k.d], ['Gols pró', k.gp], ['Gols contra', k.gc]]
      .map(([r, n]) => `<div><b>${n}</b>${r}</div>`).join('');

    const bloco = (titulo, itens) => (itens.length ? `<h2>${titulo}</h2><ul class="jogos">${itens.map(linha).join('')}</ul>` : '');
    $('lista').innerHTML = bloco('Próximos jogos', marcados) + bloco('Ainda sem data', semData) + bloco('Com data-base (a CBF ainda vai confirmar)', comBase) + bloco('Já disputados', feitos)
      || '<p class="vazio">Os jogos do Vasco neste campeonato ainda não foram definidos. Entram aqui assim que saírem.</p>';
  }
  $('filtro').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) { filtro = b.dataset.id; desenhar(); } });
  desenhar();
})();
