// Ficha de um jogo do Vasco: preenche data, estádio, placar, classificação e caminho com os dados do site (dados/*.js).
// O jogo vem do <main data-camp data-rodada data-adversario>. Os textos e as opiniões ficam no HTML da ficha.
(function () {
  const ficha = document.querySelector('main').dataset;
  const c = window.CAMPEONATOS[ficha.camp];
  const f = c.fases.find((x) => x.tipo === 'pontos');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const $ = (id) => document.getElementById(id);
  const doVasco = f.jogos.filter((j) => j.mandante.nome === 'Vasco' || j.visitante.nome === 'Vasco').sort((a, b) => a.rodada - b.rodada);
  const jogo = doVasco.find((j) => j.rodada === Number(ficha.rodada) && [j.mandante.nome, j.visitante.nome].includes(ficha.adversario));
  if (!jogo) return;
  const temPlacar = (j) => Number.isInteger(j.mandante.gols) && Number.isInteger(j.visitante.gols);
  const quando = (j) => [j.data, j.hora].filter(Boolean).join(' · ') || (j.dataBase ? `Data-base: ${j.dataBase}` : 'Data a definir');
  const time = (t) => `<div class="time"><img src="${esc(t.escudo)}" alt="">${esc(t.nome)}</div>`;

  $('jogo').innerHTML = `<p class="info">${esc(c.nome)} ${c.ano} · ${esc(f.nome)} · ${jogo.rodada}ª rodada</p>
    <div class="duelo">${time(jogo.mandante)}<div class="placar">${temPlacar(jogo) ? `${jogo.mandante.gols} × ${jogo.visitante.gols}` : '×'}</div>${time(jogo.visitante)}</div>
    <p class="info">${esc(quando(jogo))} · ${esc(jogo.local || 'Estádio a definir')}</p>`;

  const grupo = f.grupos.find((g) => g.times.some((t) => t.time === 'Vasco'));
  const jogos = f.jogos.map((j) => ({ ...j, gm: j.mandante.gols, gv: j.visitante.gols }));
  // Na Copinha a ordem vem pronta da fonte, como na tabela do Sub-20.
  const tabela = ficha.camp === 'copinha' && grupo.oficial ? grupo.oficial : calcularClassificacao(grupo.times, jogos, f.desempate);
  const vasco = tabela.find((t) => t.time === 'Vasco');

  // A conta de pontos só aparece quando este é o próximo jogo e o Vasco já jogou no campeonato. Antes disso ela não quer dizer nada.
  const anteriores = doVasco.slice(0, doVasco.indexOf(jogo));
  const contaVale = anteriores.length > 0 && anteriores.every(temPlacar) && vasco.j === anteriores.length;
  $('cenarios').hidden = !contaVale;
  if (temPlacar(jogo)) $('emJogo').hidden = true;
  else if (contaVale) {
    const pontos = (n) => (n === 1 ? 'ponto' : 'pontos');
    const restam = doVasco.filter((j) => !temPlacar(j)).length - 1;
    $('cenarios').innerHTML = '<tr><th>Se o Vasco…</th><th>Fica com</th><th>Pode chegar a</th></tr>' +
      [['vencer', 3], ['empatar', 1], ['perder', 0]].map(([r, p]) => `<tr><td>${r}</td><td><b>${vasco.pts + p}</b> ${pontos(vasco.pts + p)}</td><td>${vasco.pts + p + restam * 3} ${pontos(vasco.pts + p + restam * 3)}</td></tr>`).join('');
  }

  $('nomeGrupo').textContent = grupo.nome;
  $('tabela').innerHTML = '<tr><th>#</th><th>Time</th><th>P</th><th>J</th><th>V</th><th>SG</th></tr>' + tabela.map((t) => {
    const z = f.zonas.find((x) => t.pos >= x.de && t.pos <= x.ate);
    return `<tr class="${t.time === 'Vasco' ? 'vasco' : ''}"><td style="border-left:4px solid ${z ? z.cor : 'transparent'}">${t.pos}</td><td>${esc(t.time)}</td><td><b>${t.pts}</b></td><td>${t.j}</td><td>${t.v}</td><td>${t.sg}</td></tr>`;
  }).join('');

  $('caminho').innerHTML = doVasco.map((j) => `<tr class="${j === jogo ? 'vasco' : ''}"><td>${j.rodada}ª</td><td>${esc(j.mandante.nome)} ${temPlacar(j) ? `<b>${j.mandante.gols} × ${j.visitante.gols}</b>` : '×'} ${esc(j.visitante.nome)}</td><td>${esc(quando(j))}<br><small>${esc(j.local || 'Estádio a definir')}</small></td></tr>`).join('');
})();
