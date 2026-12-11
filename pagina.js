// Monta a página: troca de campeonato, fases, tabela oficial e simulador.
// Os dados vêm de dados/<campeonato>.js (window.CAMPEONATOS), gerados por atualizar.js.
(function () {
  const CAMPS = window.CAMPEONATOS || {};
  const ORDEM = ['carioca', 'brasileirao', 'sul-americana', 'copa-do-brasil'].filter((id) => CAMPS[id]);
  Object.keys(CAMPS).forEach((id) => { if (!ORDEM.includes(id)) ORDEM.push(id); });

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nome = (n) => String(n || '').replace(/\s+(SAF|Saf|S\.A\.F\.?|S\/A|FC)$/, '');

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
  let aba = guardar.ler('aba', 'oficial');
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
  $('abaOficial').onclick = () => { aba = 'oficial'; guardar.salvar('aba', aba); desenhar(); };
  $('abaSimulador').onclick = () => { aba = 'simulador'; guardar.salvar('aba', aba); desenhar(); };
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

  function tabelaHtml(lista, zonas, comUltimos) {
    const zonaDe = (pos) => (zonas || []).find((z) => pos >= z.de && pos <= z.ate);
    const linhas = lista.map((t) => {
      const z = zonaDe(t.pos);
      const ult = (t.ultimos || []).filter((r) => /^[VED]$/.test(r)).map((r) => `<span class="${r}">${r}</span>`).join('');
      return `<tr class="${ehDestaque(t.time) ? 'destaque' : ''}">
        <td class="pos" style="border-left-color:${z ? z.cor : 'transparent'}" title="${z ? esc(z.nome) : ''}">${t.pos}</td>
        <td class="time"><img class="escudo" src="${esc(t.escudo)}" alt="">${esc(nome(t.time))}</td>
        <td class="pts">${t.pts}</td><td>${t.j}</td><td>${t.v}</td><td>${t.e}</td><td>${t.d}</td>
        <td class="esconde-celular">${t.gp}</td><td class="esconde-celular">${t.gc}</td><td>${t.sg}</td>
        <td class="esconde-celular">${t.aprov}%</td>${comUltimos ? `<td class="ultimos esconde-celular">${ult}</td>` : ''}</tr>`;
    }).join('');
    return `<table>
      <thead><tr><th>#</th><th class="time">Time</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th>
        <th class="esconde-celular">GP</th><th class="esconde-celular">GC</th><th>SG</th>
        <th class="esconde-celular">%</th>${comUltimos ? '<th class="esconde-celular">Últimos</th>' : ''}</tr></thead>
      <tbody>${linhas}</tbody></table>`;
  }
  const legendaHtml = (zonas) => (zonas && zonas.length
    ? `<div class="legenda">${zonas.map((z) => `<span><i style="background:${z.cor}"></i>${esc(z.nome)} (${z.de}º–${z.ate}º)</span>`).join('')}</div>` : '');

  const timeHtml = (t, rotulo) => (t
    ? `${esc(nome(t.nome || t.time))}`
    : `<span class="rotulo">${esc(rotulo || 'A definir')}</span>`);
  const escudoHtml = (t) => (t && t.escudo ? `<img class="escudo" src="${esc(t.escudo)}" alt="">` : '<img class="escudo" alt="" style="visibility:hidden">');

  function jogoHtml(j, mandante, visitante, meio, rotulos = []) {
    const quando = j && j.data ? `${j.data} ${j.hora || ''}` : (j && j.rodada ? '' : '');
    const info = [quando.trim() || (j && j.data === '' ? 'Data a definir' : ''), j && j.local].filter(Boolean).join(' · ');
    const dest = ehDestaque(mandante && (mandante.nome || mandante.time)) || ehDestaque(visitante && (visitante.nome || visitante.time));
    return `<div class="jogo ${dest ? 'destaque' : ''}">
      ${info ? `<div class="info">${esc(info)}</div>` : ''}
      <div class="placar">
        <div class="m">${timeHtml(mandante, rotulos[0])}${escudoHtml(mandante)}</div>
        <div class="gols">${meio}</div>
        <div class="v">${escudoHtml(visitante)}${timeHtml(visitante, rotulos[1])}</div>
      </div></div>`;
  }

  const campo = (chave, lado, valor, rotulo, desligado) => `<input type="number" min="0" max="99" inputmode="numeric"
    data-chave="${esc(chave)}" data-lado="${lado}" value="${valor ?? ''}" aria-label="${esc(rotulo)}" ${desligado ? 'disabled' : ''}>`;

  // ---------- Simulação: placares efetivos, classificações e vencedores ----------
  // palpites: { chave: [gols do mandante, gols do visitante] }
  function simular(c, modoSim, palpites) {
    const est = { classif: {}, confrontos: {} };
    const placar = (f, j) => {
      if (modoSim === 'hoje' && j.encerrado) return [j.mandante.gols, j.visitante.gols, true];
      const p = palpites[`${f.id}|${j.rodada}-${j.mandante.id}-${j.visitante.id}`] || [];
      return [p[0] ?? null, p[1] ?? null, false];
    };
    // 1) Fases de pontos: classificação de cada grupo.
    for (const f of c.fases.filter((x) => x.tipo === 'pontos')) {
      const jogos = f.jogos.map((j) => { const [gm, gv] = placar(f, j); return { mandante: j.mandante, visitante: j.visitante, gm, gv }; });
      est.classif[f.id] = {};
      for (const g of f.grupos) {
        const times = g.times.map((t) => ({ ...t, vermelhos: modoSim === 'hoje' ? t.vermelhos : 0, amarelos: modoSim === 'hoje' ? t.amarelos : 0 }));
        est.classif[f.id][g.nome] = calcularClassificacao(times, jogos, f.desempate);
      }
    }
    // 2) Mata-mata: resolve lados (posição no grupo, vencedor ou perdedor de outro confronto) e o resultado.
    const indice = {};
    c.fases.filter((x) => x.tipo === 'mata-mata').forEach((f) => f.confrontos.forEach((cf) => { indice[cf.id] = { f, cf }; }));
    const resolver = (lado) => {
      const usarFonte = lado.fonte && (modoSim === 'zero' || !lado.time);
      if (!usarFonte) return lado.time || null;
      const fo = lado.fonte;
      if (fo.tipo === 'posicao') {
        const t = ((est.classif[fo.fase] || {})[fo.grupo] || [])[fo.pos - 1];
        return t ? { id: t.id, nome: t.time, escudo: t.escudo } : null;
      }
      const r = fo.confronto && indice[fo.confronto] ? avaliar(indice[fo.confronto].f, indice[fo.confronto].cf) : null;
      return r ? r[fo.tipo] || null : null;
    };
    function avaliar(f, cf) {
      if (est.confrontos[cf.id] !== undefined) return est.confrontos[cf.id];
      est.confrontos[cf.id] = null; // evita laço
      const A = resolver(cf.a), B = resolver(cf.b);
      const n = cf.pernas || cf.jogos.length || 1;
      const pernas = [];
      for (let i = 0; i < n; i++) {
        const real = cf.jogos[i];
        const ids = real ? [real.mandante.id, real.visitante.id] : [];
        const confere = real && A && B && ids.includes(A.id) && ids.includes(B.id);
        const mandante = confere ? (real.mandante.id === A.id ? A : B) : (i % 2 === 0 ? A : B);
        const visitante = mandante === A ? B : A;
        const chave = `${f.id}|${cf.id}|${i}`;
        if (confere && real.encerrado && modoSim === 'hoje') {
          pernas.push({ chave, real, mandante, visitante, gm: real.mandante.gols, gv: real.visitante.gols, fixo: true,
            pen: real.mandante.penaltis != null || real.visitante.penaltis != null ? [real.mandante.penaltis, real.visitante.penaltis] : null });
        } else {
          const p = palpites[chave] || [];
          pernas.push({ chave, real: confere ? real : (A && B ? null : real), mandante, visitante, gm: p[0] ?? null, gv: p[1] ?? null, fixo: false, pen: null });
        }
      }
      const golsDe = (t) => pernas.reduce((s, p) => s + (p.mandante === t ? p.gm : p.gv), 0);
      const completo = A && B && pernas.every((p) => Number.isInteger(p.gm) && Number.isInteger(p.gv));
      const r = { A, B, pernas, completo, aggA: completo ? golsDe(A) : null, aggB: completo ? golsDe(B) : null, vencedor: null, perdedor: null, precisaPen: false, penA: null, penB: null };
      if (completo) {
        if (r.aggA !== r.aggB) {
          r.vencedor = r.aggA > r.aggB ? A : B;
        } else {
          r.precisaPen = true;
          const ultima = pernas[pernas.length - 1];
          let pen = ultima.pen && Number.isInteger(ultima.pen[0]) && Number.isInteger(ultima.pen[1]) ? ultima.pen : null;
          if (pen) pen = ultima.mandante === A ? pen : [pen[1], pen[0]];
          else { const p = palpites[`${f.id}|${cf.id}|pen`] || []; pen = [p[0] ?? null, p[1] ?? null]; r.penEditavel = true; }
          r.penA = pen[0]; r.penB = pen[1];
          if (Number.isInteger(r.penA) && Number.isInteger(r.penB) && r.penA !== r.penB) r.vencedor = r.penA > r.penB ? A : B;
        }
        if (r.vencedor) r.perdedor = r.vencedor === A ? B : A;
      }
      est.confrontos[cf.id] = r;
      return r;
    }
    est.avaliar = avaliar;
    return est;
  }

  // ---------- Desenho ----------
  function desenhar() {
    const c = camp();
    $('titulo').textContent = `${c.nome} ${c.ano}`;
    $('atualizado').textContent = `Dados verificados em ${c.atualizadoEm}`;
    $('abaOficial').classList.toggle('ativa', aba === 'oficial');
    $('abaSimulador').classList.toggle('ativa', aba === 'simulador');
    if (c.status !== 'ok' || !c.fases || !c.fases.length) {
      $('conteudo').innerHTML = `<p class="aviso">${esc(c.mensagem || 'Ainda sem dados.')}<br><small>Assim que for publicado, aparece aqui sozinho.</small></p>`;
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
    $('conteudo').innerHTML = pilulas + aviso + (f.tipo === 'pontos'
      ? `<main><section><h2>${aba === 'oficial' ? 'Classificação' : 'Classificação simulada'}</h2>${controles}<div id="tabelas"></div></section>
           <section><div class="nav"><button id="ant" aria-label="Rodada anterior">‹</button><h2 id="nomeRodada" style="margin:0"></h2><button id="prox" aria-label="Próxima rodada">›</button></div><div id="jogos"></div></section></main>`
      : `<main class="mata"><section><h2>${esc(f.nome)}</h2>${controles}<div id="confrontos" class="confrontos"></div></section></main>`);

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

    function desenharTabelas() {
      const est = simular(c, sim ? modo : 'hoje', palpites);
      $('tabelas').innerHTML = f.grupos.map((g) => {
        const lista = !sim && g.oficial ? g.oficial : est.classif[f.id][g.nome];
        const titulo = comGrupos ? `<h3 class="grupo">${esc(g.nome)}</h3>` : '';
        if (!lista.length) return titulo + '<p class="rotulo">Os times desta fase ainda não foram definidos.</p>';
        return titulo + tabelaHtml(lista, f.zonas, !sim && lista.some((t) => (t.ultimos || []).length));
      }).join('') + legendaHtml(f.zonas);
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
      const jogos = f.jogos.filter((j) => j.rodada === rodadas[i]);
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
            return jogoHtml(j, p.mandante, p.visitante, meio + (sim ? '<span class="real">jogo encerrado</span>' : ''), rotulos);
          }
          if (Number.isInteger(p.gm) && Number.isInteger(p.gv)) comPlacar++;
          const sem = !r.A || !r.B;
          return jogoHtml(j, p.mandante, p.visitante,
            `${campo(p.chave, 0, p.gm, 'Gols do mandante', sem)} × ${campo(p.chave, 1, p.gv, 'Gols do visitante', sem)}`, rotulos);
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
        if (r.vencedor) resumo += ` <b>${esc(nome(r.vencedor.nome))} passa</b>`;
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
