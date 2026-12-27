// Monta a página: troca de campeonato, fases, tabela oficial e simulador.
// Os dados vêm de dados/<campeonato>.js (window.CAMPEONATOS), gerados por atualizar.js.
(function () {
  const CAMPS = window.CAMPEONATOS || {};
  const ORDEM = ['carioca', 'brasileirao', 'sul-americana', 'copa-do-brasil'].filter((id) => CAMPS[id]);
  Object.keys(CAMPS).forEach((id) => { if (!ORDEM.includes(id)) ORDEM.push(id); });

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nome = window.nomeTime; // nomes curtos: fichas.js

  // Armazenamento do navegador pode estar bloqueado: nunca deixar a página quebrar por isso.
  const guardar = {
    ler(chave, padrao) { try { const v = localStorage.getItem(chave); return v == null ? padrao : JSON.parse(v); } catch { return padrao; } },
    salvar(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch {} },
    apagar(chave) { try { localStorage.removeItem(chave); } catch {} },
  };

  if (!ORDEM.length) {
    $('conteudo').innerHTML = '<p class="aviso">Ainda não há dados. Rode <b>node atualizar.js</b> na pasta do projeto.</p>';
    return;
  }

  // Ao abrir a página começa sempre pelo primeiro (Carioca); a recarga automática mantém o campeonato que estava aberto.
  let campId = ORDEM[0];
  try { campId = sessionStorage.getItem('campeonato') || ORDEM[0]; } catch {}
  if (!CAMPS[campId]) campId = ORDEM[0];
  const comSimulador = !!$('abaSimulador'); // a página do sub-20 só tem a tabela
  let aba = comSimulador ? guardar.ler('aba', 'oficial') : 'oficial';
  let modo = guardar.ler('modo-simulador', 'hoje');

  // ---------- Topo: setas, abas, recarga ----------
  $('campAnt').hidden = $('campProx').hidden = ORDEM.length < 2;
  const trocarCamp = (passo) => {
    campId = ORDEM[(ORDEM.indexOf(campId) + passo + ORDEM.length) % ORDEM.length];
    try { sessionStorage.setItem('campeonato', campId); } catch {}
    desenhar();
  };
  $('campAnt').onclick = () => trocarCamp(-1);
  $('campProx').onclick = () => trocarCamp(1);
  $('abaOficial').onclick = () => { aba = 'oficial'; if (comSimulador) guardar.salvar('aba', aba); desenhar(); };
  if (comSimulador) $('abaSimulador').onclick = () => { aba = 'simulador'; guardar.salvar('aba', aba); desenhar(); };
  // A cada 5 min recarrega para pegar dados novos; no simulador não, para não atrapalhar a digitação.
  setInterval(() => { if (aba === 'oficial') location.reload(); }, 5 * 60 * 1000);

  // ---------- Peças comuns ----------
  const camp = () => CAMPS[campId];
  const destaque = () => String(camp().destaque || '').toLowerCase();
  const ehDestaque = (n) => destaque() && String(n || '').toLowerCase().includes(destaque());
  const jogosDaFase = (f) => (f.tipo === 'pontos' ? f.jogos : f.confrontos.flatMap((c) => c.jogos));
  const chavePalpites = () => `palpites-${campId}-${camp().ano}-${modo}`;

  function faseInicial(c) {
    // A primeira fase com jogo por terminar; se tudo terminou, a última com jogos.
    const comPendente = c.fases.find((f) => jogosDaFase(f).some((j) => !j.encerrado));
    if (comPendente) return comPendente.id;
    const comJogos = c.fases.filter((f) => jogosDaFase(f).length);
    return (comJogos[comJogos.length - 1] || c.fases[0]).id;
  }

  // Chances (%) vindas de chances.js: "<1%" e ">99%" para não parecer certeza quando não é.
  const pct = (x) => (x == null ? '' : x === 0 ? '0%' : x === 100 ? '100%' : x < 1 ? '<1%' : x > 99 ? '>99%' : `${Math.round(x)}%`);
  // No celular ficam só Título e Rebaixamento.
  const colunaCelular = (nomeCol) => /título|rebaix/i.test(nomeCol);
  const ABREV = { Libertadores: 'Liberta.', 'Sul-Americana': 'Sula', Rebaixamento: 'Rebaix.' };
  // As vagas são para a edição do ano seguinte: "Liberta. 2028".
  const anoDaVaga = (col) => (/libertadores|sul-americana/i.test(col) ? ` ${camp().ano + 1}` : '');

  function tabelaHtml(lista, zonas, comUltimos, chances) {
    // Com as chances, no celular saem V, E e D para caberem Título e Rebaixamento.
    const ced = chances ? ' class="esconde-celular"' : '';
    const zonaDe = (pos) => (zonas || []).find((z) => pos >= z.de && pos <= z.ate);
    const linhas = lista.map((t) => {
      const z = zonaDe(t.pos);
      const ult = (t.ultimos || []).filter((r) => /^[VED]$/.test(r)).map((r) => `<span class="${r}">${r}</span>`).join('');
      return `<tr class="${ehDestaque(t.time) ? 'destaque' : ''}">
        <td class="pos" style="border-left-color:${z ? z.cor : 'transparent'}" title="${z ? esc(z.nome) : ''}">${t.pos}</td>
        <td class="time"><img class="escudo" src="${esc(t.escudo)}" alt="">${esc(nome(t.time))}</td>
        <td class="pts">${t.pts}</td><td${ced}>${t.j}</td><td${ced}>${t.v}</td><td${ced}>${t.e}</td><td${ced}>${t.d}</td>
        <td class="esconde-celular">${t.gp}</td><td class="esconde-celular">${t.gc}</td><td>${t.sg}</td>
        <td class="esconde-celular">${t.aprov}%</td>${comUltimos ? `<td class="ultimos esconde-celular">${ult}</td>` : ''}${chances
          ? chances.colunas.map((col, k) => `<td class="chance${k === 0 ? ' primeira' : ''}${colunaCelular(col) ? '' : ' esconde-celular'}">${pct((chances.times[t.id] || [])[k])}</td>`).join('') : ''}</tr>`;
    }).join('');
    // Linha de cima com "Probabilidades por Time" sobre as colunas de chances.
    // No celular há menos colunas visíveis, então essa linha tem uma versão própria para cada tamanho.
    let grupo = '';
    if (chances) {
      const antesPc = 11 + (comUltimos ? 1 : 0), antesCel = 4;
      const nPc = chances.colunas.length, nCel = chances.colunas.filter(colunaCelular).length;
      grupo = `<tr class="grupo-chances"><th colspan="${antesPc}" class="esconde-celular"></th><th colspan="${antesCel}" class="so-celular"></th>
        <th colspan="${nPc}" class="chance primeira esconde-celular">Probabilidades por Time</th><th colspan="${nCel}" class="chance primeira so-celular">Probabilidades por Time</th></tr>`;
    }
    return `<table>
      <thead>${grupo}<tr><th>#</th><th class="time">Time</th><th>P</th><th${ced}>J</th><th${ced}>V</th><th${ced}>E</th><th${ced}>D</th>
        <th class="esconde-celular">GP</th><th class="esconde-celular">GC</th><th>SG</th>
        <th class="esconde-celular">%</th>${comUltimos ? '<th class="esconde-celular">Últimos</th>' : ''}${chances
          ? chances.colunas.map((col, k) => `<th class="chance${k === 0 ? ' primeira' : ''}${colunaCelular(col) ? '' : ' esconde-celular'}" title="Chance de ${esc(col + anoDaVaga(col))}">${esc((ABREV[col] || col) + anoDaVaga(col))}</th>`).join('') : ''}</tr></thead>
      <tbody>${linhas}</tbody></table>`;
  }
  // Os 10 primeiros da artilharia (dados de fontes/artilharia.js), com o escudo do time.
  function artilhariaHtml(c) {
    const a = c.artilharia;
    const itens = a && a.lista.length
      ? `<div class="a-cab"><span>Jogador</span><span>Gols</span></div><ol class="artilheiros">${a.lista.map((x) => `<li class="${ehDestaque(x.time) ? 'destaque' : ''}">
          <span class="a-pos">${x.pos}º</span>${x.escudo ? `<img class="escudo" src="${esc(x.escudo)}" alt="" title="${esc(x.time)}">` : '<span class="escudo"></span>'}
          <span class="a-nome" title="${esc(x.time)}">${esc(x.nome)}</span><span class="a-gols">${x.gols}</span></li>`).join('')}</ol>
         <p class="a-fonte">Fonte: ${esc(a.fonte)}</p>`
      : '<p class="rotulo">Artilharia ainda não divulgada.</p>';
    return `<section class="artilharia"><h2>Artilharia</h2>${itens}</section>`;
  }
  // Regulamento do Brasileirão 2027, artigos 6º e 7º.
  const NOTA_VAGAS = '<p class="nota-chances">As vagas podem aumentar conforme os campeões da Copa do Brasil, da Libertadores e da Sul-Americana.</p>';
  const legendaHtml = (zonas) => (zonas && zonas.length
    ? `<div class="legenda">${zonas.map((z) => `<span><i style="background:${z.cor}"></i>${esc(z.nome)} (${z.de}º${z.ate > z.de ? `–${z.ate}º` : ''})</span>`).join('')}</div>` : '');

  const timeHtml = (t, rotulo) => (t
    ? `${esc(nome(t.nome || t.time))}`
    : `<span class="rotulo">${esc(rotulo || 'A definir')}</span>`);
  const escudoHtml = (t) => (t && t.escudo ? `<img class="escudo" src="${esc(t.escudo)}" alt="">` : '<img class="escudo" alt="" style="visibility:hidden">');

  function jogoHtml(j, mandante, visitante, meio, rotulos = [], etapa = j && j.rodada) {
    const ficha = window.fichaDoJogo(campId, etapa, j);
    const quando = j && j.data ? `${j.data} ${j.hora || ''}` : j && j.dataBase ? `Data-base: ${j.dataBase}` : '';
    const info = [quando.trim() || (j && j.data === '' ? 'Data a definir' : ''), j && j.local].filter(Boolean).join(' · ');
    const dest = ehDestaque(mandante && (mandante.nome || mandante.time)) || ehDestaque(visitante && (visitante.nome || visitante.time));
    return `<div class="jogo ${dest ? 'destaque' : ''}">
      ${info ? `<div class="info">${esc(info)}</div>` : ''}
      <div class="placar">
        <div class="m">${timeHtml(mandante, rotulos[0])}${escudoHtml(mandante)}</div>
        <div class="gols">${meio}</div>
        <div class="v">${escudoHtml(visitante)}${timeHtml(visitante, rotulos[1])}</div>
      </div>${ficha ? `<a class="ver-ficha" href="${esc(ficha)}">Ver ficha do jogo ›</a>` : ''}</div>`;
  }

  const campo = (chave, lado, valor, rotulo, desligado) => `<input type="number" min="0" max="99" inputmode="numeric"
    data-chave="${esc(chave)}" data-lado="${lado}" value="${valor ?? ''}" aria-label="${esc(rotulo)}" ${desligado ? 'disabled' : ''}>`;

  // Datas do mata-mata e regras, tiradas do regulamento da competição. Só aparecem no ano indicado.
  const REGULAMENTO = {
    copinha: {
      ano: 2027,
      link: 'https://futebolpaulista.com.br/Repositorio/Noticia/33717/33717_15122026194011_1.pdf',
      datas: { 'Segunda fase': '12 e 13/01', 'Terceira fase': '14 e 15/01', 'Oitavas de final': '16 e 17/01',
        'Quartas de final': '18 e 19/01', Semifinal: '21 e 22/01', Final: '25/01, no Pacaembu' },
      nota: 'Jogo único. Se empatar, a vaga sai nos pênaltis.',
      notaFinal: 'Jogo único. Se empatar, o título sai nos pênaltis.',
      regras: [
        ['Quem passa', 'Os dois primeiros de cada grupo'],
        ['Próximo adversário do Vasco', 'Se passar em 1º, o 2º do Grupo 22. Se passar em 2º, o 1º do Grupo 22.'],
        ['Desempate no grupo', 'Vitórias, saldo de gols, gols marcados, menos vermelhos, menos amarelos, confronto direto (só entre dois times) e sorteio'],
        ['Mata-mata', 'Jogo único, com pênaltis em caso de empate'],
      ],
    },
  };
  const regulamento = (c) => { const r = REGULAMENTO[c.id]; return r && r.ano === c.ano ? r : null; };
  const regrasHtml = (r) => `<h2 class="titulo-regras">Regras e datas</h2>
    <dl class="datas-fem">${r.regras.map(([t, v]) => `<dt>${esc(t)}</dt><dd>${esc(v)}</dd>`).join('')}
      <dt>Datas do mata-mata</dt><dd><ul class="datas-fases">${Object.entries(r.datas).map(([f, d]) => `<li><span>${esc(f)}</span><span>${esc(d)}</span></li>`).join('')}</ul></dd></dl>
    <p class="a-fonte">Fonte: <a href="${esc(r.link)}" target="_blank" rel="noopener">regulamento da FPF</a></p>`;
  const dataFaseHtml = (r, nomeFase) => (r && r.datas[nomeFase]
    ? `<p class="data-fase"><b>${esc(r.datas[nomeFase])}</b> · ${esc(nomeFase === 'Final' ? r.notaFinal : r.nota)}</p>` : '');

  // A simulação (placares, classificações e mata-mata) fica em simulacao.js.

  // ---------- Desenho ----------
  function desenhar() {
    const c = camp();
    // Hífen que não quebra linha (no celular, "Sul-Americana" não vira "Sul-" / "Americana").
    $('titulo').textContent = `${c.nome} ${c.ano}`.replace(/-/g, '\u2011');
    $('atualizado').textContent = `Dados atualizados em ${c.atualizadoEm}`;
    $('abaOficial').classList.toggle('ativa', aba === 'oficial');
    if (comSimulador) $('abaSimulador').classList.toggle('ativa', aba === 'simulador');
    if (c.status !== 'ok' || !c.fases || !c.fases.length) {
      $('conteudo').innerHTML = `<p class="aviso">${esc(c.mensagem || 'Ainda sem dados.')}<br><small>Entra aqui assim que for publicado.</small></p>`;
      return;
    }
    let faseId = guardar.ler(`fase-${campId}`, null);
    if (!c.fases.some((f) => f.id === faseId)) faseId = faseInicial(c);
    const f = c.fases.find((x) => x.id === faseId);

    const pilulas = c.fases.length > 1
      ? `<nav class="fases">${c.fases.map((x) => `<button data-fase="${esc(x.id)}" class="${x.id === faseId ? 'ativa' : ''}">${esc(x.nome)}</button>`).join('')}</nav>` : '';
    const controles = aba === 'simulador' ? `<div class="controles">
        <span class="grupo">
          <button data-modo="hoje" class="${modo === 'hoje' ? 'ativo' : ''}">A partir de hoje</button>
          <button data-modo="zero" class="${modo === 'zero' ? 'ativo' : ''}">Do zero</button>
        </span>
        <button class="limpar" id="limpar">Limpar palpites</button>
        <span class="conta" id="conta"></span>
      </div>` : '';

    const aviso = c.aviso ? `<p class="aviso-pequeno">${esc(c.aviso)}</p>` : '';
    // Artilharia: só na Tabela oficial. No computador fica à esquerda; no celular, logo abaixo da classificação.
    const artil = aba === 'oficial' ? artilhariaHtml(c) : '';
    const reg = regulamento(c);
    const comArtil = artil ? ' com-artilharia' : '';
    $('conteudo').innerHTML = pilulas + aviso + (f.tipo === 'pontos'
      ? `<main class="${comArtil}"><section><h2>${aba === 'oficial' ? 'Classificação' : 'Classificação simulada'}</h2>${controles}<div id="tabelas"></div></section>
           ${artil}<section><div class="nav"><button id="ant" aria-label="Rodada anterior">‹</button><h2 id="nomeRodada" style="margin:0"></h2><button id="prox" aria-label="Próxima rodada">›</button></div><div id="jogos"></div>${reg ? regrasHtml(reg) : ''}</section></main>`
      : `<main class="mata${comArtil}"><section><h2>${esc(f.nome)}</h2>${dataFaseHtml(reg, f.nome)}${controles}<div id="confrontos" class="confrontos"></div></section>${artil}</main>`);

    document.querySelectorAll('[data-fase]').forEach((b) => { b.onclick = () => { guardar.salvar(`fase-${campId}`, b.dataset.fase); desenhar(); }; });
    document.querySelectorAll('[data-modo]').forEach((b) => { b.onclick = () => { modo = b.dataset.modo; guardar.salvar('modo-simulador', modo); desenhar(); }; });
    if ($('limpar')) {
      $('limpar').onclick = () => {
        const texto = modo === 'hoje' ? `Apagar os palpites dos jogos que faltam (${c.nome})?` : `Apagar todos os palpites do modo "Do zero" (${c.nome})?`;
        if (confirm(texto)) { guardar.apagar(chavePalpites()); desenhar(); }
      };
    }
    f.tipo === 'pontos' ? desenharPontos(c, f) : desenharMataMata(c, f);
  }

  function desenharPontos(c, f) {
    const sim = aba === 'simulador';
    const palpites = sim ? guardar.ler(chavePalpites(), {}) : {};
    const comGrupos = f.grupos.length > 1 || f.grupos[0].nome;

    const chances = !sim && c.chances && c.chances.fase === f.id ? c.chances : null;
    // Com as chances a tabela fica mais larga: ela ganha mais espaço que a lista de jogos.
    document.querySelector('main').classList.toggle('com-chances', !!chances);

    // Muitos grupos (Copinha): abre no grupo do Vasco, com um seletor para ver os outros.
    const chaveGrupo = `grupo-${campId}`;
    const meu = f.grupos.find((g) => g.times.some((t) => ehDestaque(t.time)));
    const escolheGrupo = !sim && f.grupos.length > 4 && meu;
    let grupo = escolheGrupo ? guardar.ler(chaveGrupo, meu.nome) : 'todos';
    if (grupo !== 'todos' && !f.grupos.some((g) => g.nome === grupo)) grupo = meu.nome;
    if (escolheGrupo) {
      $('tabelas').insertAdjacentHTML('beforebegin', `<label class="escolhe-grupo">Ver <select id="grupo">
        ${f.grupos.map((g) => `<option value="${esc(g.nome)}">${esc(g.nome)}${g === meu ? ' (Vasco)' : ''}</option>`).join('')}<option value="todos">Todos os grupos</option></select></label>`);
      $('grupo').value = grupo;
      $('grupo').onchange = (ev) => { grupo = ev.target.value; guardar.salvar(chaveGrupo, grupo); desenharTabelas(); desenharRodada(); };
    }
    const noGrupo = (nomeGrupo) => grupo === 'todos' || grupo === nomeGrupo;

    function desenharTabelas() {
      const est = simular(c, sim ? modo : 'hoje', palpites);
      $('tabelas').innerHTML = f.grupos.filter((g) => noGrupo(g.nome)).map((g) => {
        const lista = !sim && g.oficial ? g.oficial : est.classif[f.id][g.nome];
        const titulo = comGrupos ? `<h3 class="grupo">${esc(g.nome)}</h3>` : '';
        if (!lista.length) return titulo + '<p class="rotulo">Os times desta fase ainda não foram definidos.</p>';
        return titulo + '<div class="rolagem">' + tabelaHtml(lista, f.zonas, !sim && lista.some((t) => (t.ultimos || []).length), chances) + '</div>';
      }).join('') + legendaHtml(f.zonas) + (campId === 'brasileirao' ? NOTA_VAGAS : '') + (chances
        ? `<p class="nota-chances">Probabilidades após a ${chances.rodada}ª rodada, em ${chances.simulacoes.toLocaleString('pt-BR')} simulações do restante do campeonato.</p>` : '');
      if (sim) {
        const jogos = f.jogos;
        const feitos = jogos.filter((j) => (modo === 'hoje' && j.encerrado) || ((palpites[`${f.id}|${j.rodada}-${j.mandante.id}-${j.visitante.id}`] || []).filter(Number.isInteger).length === 2)).length;
        $('conta').textContent = `${feitos} de ${jogos.length} jogos com placar`;
      }
    }

    // Rodadas: só as que existem, em ordem.
    // Rodada 0 = jogos ainda sem data/rodada definida: ficam por último.
    const rodadas = [...new Set(f.jogos.map((j) => j.rodada))].sort((a, b) => (a === 0) - (b === 0) || a - b);
    const pendentes = f.jogos.filter((j) => !j.encerrado && j.rodada).map((j) => j.rodada);
    const atual = pendentes.length ? Math.min(...pendentes) : rodadas.filter(Boolean).pop() ?? rodadas[0];
    const chaveRodada = `rodada-${campId}-${f.id}-${aba}`;
    let i = rodadas.indexOf(guardar.ler(chaveRodada, atual));
    if (i < 0) i = Math.max(0, rodadas.indexOf(atual));

    function desenharRodada() {
      i = Math.min(Math.max(i, 0), rodadas.length - 1);
      guardar.salvar(chaveRodada, rodadas[i]);
      $('nomeRodada').textContent = !rodadas.length ? 'Sem jogos' : rodadas[i] === 0 ? 'Jogos ainda sem data' : `${rodadas[i]}ª rodada`;
      $('ant').disabled = i <= 0;
      $('prox').disabled = i >= rodadas.length - 1;
      const jogos = f.jogos.filter((j) => j.rodada === rodadas[i] && noGrupo(j.grupo));
      $('jogos').innerHTML = jogos.map((j) => {
        const placarReal = j.encerrado ? `${j.mandante.gols} × ${j.visitante.gols}` : '×';
        if (!sim) return jogoHtml(j, j.mandante, j.visitante, placarReal);
        if (modo === 'hoje' && j.encerrado) return jogoHtml(j, j.mandante, j.visitante, `${placarReal}<span class="real">jogo encerrado</span>`);
        const chave = `${f.id}|${j.rodada}-${j.mandante.id}-${j.visitante.id}`;
        const p = palpites[chave] || [];
        return jogoHtml(j, j.mandante, j.visitante,
          `${campo(chave, 0, p[0], `Gols do ${nome(j.mandante.nome)}`)} × ${campo(chave, 1, p[1], `Gols do ${nome(j.visitante.nome)}`)}`);
      }).join('') || '<p>Sem jogos nesta rodada.</p>';
    }
    $('ant').onclick = () => { i--; desenharRodada(); };
    $('prox').onclick = () => { i++; desenharRodada(); };
    if (sim) $('jogos').oninput = (ev) => { if (anotar(ev.target, palpites)) desenharTabelas(); };
    desenharRodada();
    desenharTabelas();
  }

  function desenharMataMata(c, f) {
    const sim = aba === 'simulador';
    const palpites = sim ? guardar.ler(chavePalpites(), {}) : {};

    // Na final não tem próxima fase: o vencedor é campeão ("Taça Rio (Final)" -> "campeão da Taça Rio").
    const nomeFase = f.nome.trim(), taca = /^(.+?)\s*\(final\)$/i.exec(nomeFase);
    const vitoria = /^final$/i.test(nomeFase) ? 'campeão' : taca ? `campeão da ${taca[1]}` : 'passa';

    function desenharCartoes() {
      const est = simular(c, sim ? modo : 'hoje', palpites);
      let comPlacar = 0, total = 0;
      $('confrontos').innerHTML = f.confrontos.map((cf) => {
        const r = est.avaliar(f, cf);
        const rotA = cf.a.rotulo, rotB = cf.b.rotulo;
        const pernas = r.pernas.map((p, i) => {
          total++;
          const rotulos = p.mandante === r.A ? [rotA, rotB] : [rotB, rotA];
          const j = p.real || {};
          if (!sim || p.fixo) {
            if (Number.isInteger(p.gm) && Number.isInteger(p.gv)) comPlacar++;
            const meio = Number.isInteger(p.gm) ? `${p.gm} × ${p.gv}` : '×';
            return jogoHtml(j, p.mandante, p.visitante, meio + (sim ? '<span class="real">jogo encerrado</span>' : ''), rotulos, f.nome);
          }
          if (Number.isInteger(p.gm) && Number.isInteger(p.gv)) comPlacar++;
          const sem = !r.A || !r.B;
          return jogoHtml(j, p.mandante, p.visitante,
            `${campo(p.chave, 0, p.gm, 'Gols do mandante', sem)} × ${campo(p.chave, 1, p.gv, 'Gols do visitante', sem)}`, rotulos, f.nome);
        }).join('');

        let resumo = '';
        const nA = r.A ? nome(r.A.nome) : rotA, nB = r.B ? nome(r.B.nome) : rotB;
        if (r.completo && r.pernas.length > 1) resumo += `Soma: ${esc(nA)} ${r.aggA} × ${r.aggB} ${esc(nB)}. `;
        if (r.precisaPen) {
          if (sim && r.penEditavel) {
            resumo += `<div class="penaltis">Pênaltis: ${esc(nA)} ${campo(`${f.id}|${cf.id}|pen`, 0, r.penA, `Pênaltis do ${nA}`)} × ${campo(`${f.id}|${cf.id}|pen`, 1, r.penB, `Pênaltis do ${nB}`)} ${esc(nB)}</div>`;
          } else if (Number.isInteger(r.penA)) {
            resumo += `Pênaltis: ${r.penA} × ${r.penB}. `;
          }
        }
        if (r.vencedor) resumo += ` <b>${esc(nome(r.vencedor.nome))} ${vitoria}</b>`;
        return `<div class="confronto">${cf.nome ? `<h3>${esc(cf.nome)}</h3>` : ''}${pernas}${resumo ? `<div class="resumo">${resumo}</div>` : ''}</div>`;
      }).join('') || '<p>Os confrontos desta fase ainda não foram definidos.</p>';
      if (sim) $('conta').textContent = `${comPlacar} de ${total} jogos com placar`;
    }

    if (sim) {
      $('confrontos').oninput = (ev) => {
        if (!anotar(ev.target, palpites)) return;
        const { chave, lado } = ev.target.dataset;
        desenharCartoes();
        // Redesenhar troca os campos; devolve o cursor para o mesmo campo.
        const volta = document.querySelector(`input[data-chave="${CSS.escape(chave)}"][data-lado="${lado}"]`);
        if (volta) { volta.focus(); const v = volta.value; volta.value = ''; volta.value = v; }
      };
    }
    desenharCartoes();
  }

  // Guarda o que foi digitado num campo de placar. Devolve true se mudou algo.
  function anotar(campoEl, palpites) {
    const { chave, lado } = campoEl.dataset || {};
    if (!chave) return false;
    const valor = campoEl.value === '' ? null : Math.max(0, Math.min(99, parseInt(campoEl.value, 10)));
    const atual = palpites[chave] || [null, null];
    atual[Number(lado)] = Number.isInteger(valor) ? valor : null;
    if (atual[0] == null && atual[1] == null) delete palpites[chave];
    else palpites[chave] = atual;
    guardar.salvar(chavePalpites(), palpites);
    return true;
  }

  desenhar();
})();
