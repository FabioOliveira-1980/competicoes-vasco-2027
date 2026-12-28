// Campinho "Escale o Vasco": escolher a tática e arrastar as fotos para as posições (ou tocar na foto e depois na posição).
// No computador o campo fica deitado, com as fotos na lateral; no celular, em pé, com as fotos embaixo.
// A escalação de cada time fica só no aparelho da pessoa (localStorage "escalacao").
(() => {
  const TIMES = window.ELENCOS.filter((t) => t.mostrar);
  // O time vem do endereço: escale.html (profissional), escale.html#sub-20 e escale.html#feminino.
  const time = TIMES.find((t) => '#' + t.id === location.hash) || TIMES[0];
  const g = (dele, dela) => (time.fem ? dela : dele);
  const SETORES = { gol: g('Goleiros', 'Goleiras'), lat: 'Laterais', zag: g('Zagueiros', 'Zagueiras'), mei: 'Meio-campo', ata: 'Ataque' };
  const NOMES = { GOL: g('Goleiro', 'Goleira'), LE: g('Lateral-esquerdo', 'Lateral-esquerda'), LD: g('Lateral-direito', 'Lateral-direita'),
    ZAG: g('Zagueiro', 'Zagueira'), ALE: g('Ala-esquerdo', 'Ala-esquerda'), ALD: g('Ala-direito', 'Ala-direita'),
    VOL: 'Volante', MEI: 'Meia', PE: 'Ponta-esquerda', PD: 'Ponta-direita', ATA: 'Atacante' };
  const SETOR = { GOL: 'gol', LE: 'lat', LD: 'lat', ALE: 'lat', ALD: 'lat', ZAG: 'zag', VOL: 'mei', MEI: 'mei', PE: 'ata', PD: 'ata', ATA: 'ata' };
  // Linhas da defesa para o ataque; o goleiro entra sozinho em todas.
  const TATICAS = {
    '4-3-3': ['LE ZAG ZAG LD', 'VOL VOL MEI', 'PE ATA PD'],
    '4-2-3-1': ['LE ZAG ZAG LD', 'VOL VOL', 'PE MEI PD', 'ATA'],
    '4-4-2': ['LE ZAG ZAG LD', 'MEI VOL VOL MEI', 'ATA ATA'],
    '4-1-4-1': ['LE ZAG ZAG LD', 'VOL', 'PE MEI MEI PD', 'ATA'],
    '3-5-2': ['ZAG ZAG ZAG', 'ALE VOL MEI VOL ALD', 'ATA ATA'],
    '3-4-3': ['ZAG ZAG ZAG', 'ALE VOL VOL ALD', 'PE ATA PD'],
    '5-3-2': ['ALE ZAG ZAG ZAG ALD', 'VOL MEI VOL', 'ATA ATA'],
  };
  const PASSO = { 1: 0, 2: 34, 3: 30, 4: 24, 5: 19.4 };

  // Posições com x e y em % do campo (y = 0 é o gol do adversário).
  function posicoes(tatica) {
    const linhas = TATICAS[tatica];
    const lista = [{ pos: 'GOL', x: 50, y: 91 }];
    linhas.forEach((l, i) => {
      const p = l.split(' '), y = 72.5 - (i * 62) / (linhas.length - 1);
      p.forEach((pos, k) => {
        const lado = /^(LE|LD|ALE|ALD|PE|PD)$/.test(pos);
        lista.push({ pos, x: 50 + (k - (p.length - 1) / 2) * PASSO[p.length], y: y + (lado ? (pos[0] === 'P' ? 3 : -3) : 0) });
      });
    });
    return lista;
  }

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- O que fica guardado ----------
  let tudo = {};
  try { tudo = JSON.parse(localStorage.getItem('escalacao')) || {}; } catch {}
  const salvar = () => { try { localStorage.setItem('escalacao', JSON.stringify(tudo)); } catch {} };
  const vazia = () => ({ tatica: '4-3-3', nomes: Array(11).fill(null), livre: {} });
  function atual() {
    const e = tudo[time.id];
    if (!e || !TATICAS[e.tatica] || !Array.isArray(e.nomes) || e.nomes.length !== 11) tudo[time.id] = vazia();
    if (!tudo[time.id].livre) tudo[time.id].livre = {};
    return tudo[time.id];
  }
  // Posições da tática, com as que a pessoa arrastou por cima (livre = { vaga: [x, y] }).
  const pontos = (e) => posicoes(e.tatica).map((p, i) => (e.livre[i] ? { ...p, x: e.livre[i][0], y: e.livre[i][1] } : p));

  // As contas são sempre com o campo em pé. Deitado, o Vasco ataca para a direita.
  const TELA_LARGA = matchMedia('(min-width:761px)');
  const naTela = (p) => (TELA_LARGA.matches ? { left: 100 - p.y + '%', top: p.x + '%' } : { left: p.x + '%', top: p.y + '%' });
  // Quanto o dedo andou na tela (0 a 1), em % do campo em pé.
  const doDedo = (h, v) => (TELA_LARGA.matches ? { x: v * 100, y: -h * 100 } : { x: h * 100, y: v * 100 });

  // Trocar a tática sem perder ninguém: primeiro a mesma posição, depois o mesmo setor, depois onde sobrar.
  function mudarTatica(nova) {
    const e = atual(), antes = posicoes(e.tatica), depois = posicoes(nova);
    const nomes = Array(11).fill(null);
    let resto = e.nomes.map((nome, i) => ({ nome, pos: antes[i].pos })).filter((x) => x.nome);
    const regras = [(a, b) => a === b, (a, b) => SETOR[a] === SETOR[b], (a, b) => a !== 'GOL' && b !== 'GOL'];
    for (const serve of regras) {
      depois.forEach((d, i) => {
        if (nomes[i]) return;
        const k = resto.findIndex((x) => serve(x.pos, d.pos));
        if (k >= 0) { nomes[i] = resto[k].nome; resto.splice(k, 1); }
      });
    }
    e.tatica = nova;
    e.livre = {};
    e.nomes = nomes;
  }

  // ---------- Desenho ----------
  // Círculo com a foto; sem foto livre, as iniciais; vaga vazia, um "+".
  const fotoDe = (nome) => ((time.fotos || {})[nome] || {}).arquivo;
  const iniciais = (nome) => { const p = nome.split(' '); return (p.length > 1 ? p[0][0] + p[p.length - 1][0] : nome.slice(0, 2)).toUpperCase(); };
  const circulo = (nome) => (!nome ? '<b class="foto vazia">+</b>' : fotoDe(nome)
    ? `<b class="foto"><img src="${esc(fotoDe(nome))}" alt="" draggable="false"></b>` : `<b class="foto">${esc(iniciais(nome))}</b>`);

  // ---------- Fotos na lateral ----------
  let escolhido = null; // foto tocada, esperando a posição
  function desenharBanco() {
    const e = atual(), rola = [$('banco').scrollLeft, $('banco').scrollTop];
    $('banco').innerHTML = Object.keys(SETORES).filter((s) => time[s].length).map((s) => `<h3>${SETORES[s]}</h3><div>${time[s].map((n) =>
      `<button type="button" data-nome="${esc(n)}" aria-pressed="${n === escolhido}" class="${e.nomes.includes(n) ? 'em-campo' : ''}">${circulo(n)}<span>${esc(n)}</span></button>`).join('')}</div>`).join('');
    [$('banco').scrollLeft, $('banco').scrollTop] = rola;
  }

  function desenhar() {
    desenharBanco();
    const e = atual(), pos = pontos(e);
    $('taticas').innerHTML = Object.keys(TATICAS).map((t) => `<button type="button" data-tatica="${t}" aria-pressed="${t === e.tatica}">${t}</button>`).join('');
    $('vagas').innerHTML = pos.map((p, i) => {
      const nome = e.nomes[i];
      return `<button type="button" class="vaga${nome ? ' cheia' : ''}" data-vaga="${i}" style="left:${naTela(p).left};top:${naTela(p).top}"
        aria-label="${esc(NOMES[p.pos] + ': ' + (nome || g('escolher jogador', 'escolher jogadora')))}">${circulo(nome)}${nome && nome === time.capitao ? '<i class="faixa" title="Capitão">C</i>' : ''}${nome ? '<i class="fora" title="Tirar do time">×</i>' : ''}
        <span>${esc(nome || p.pos)}</span></button>`;
    }).join('');
    const n = e.nomes.filter(Boolean).length;
    $('campo').classList.toggle('esperando', !!escolhido);
    $('conta').textContent = escolhido ? `Agora toque na posição: ${escolhido}` : n === 11 ? 'Time completo. Agora é só compartilhar.' : n ? `Faltam ${11 - n} de 11` : 'Arraste as fotos para o campo. Se preferir, toque na foto e depois na posição.';
    $('compartilhar').disabled = $('baixar').disabled = n < 11;
    $('limpar').disabled = !n;
    $('arrumar').hidden = !Object.keys(e.livre).length;
    $('creditos').hidden = !Object.keys(time.fotos || {}).length;
    $('conferido').textContent = time.conferido ? `Elenco conferido em ${time.conferido}. Faltou alguém? Digite o nome na hora de escolher.` : '';
  }

  // ---------- Próximo jogo do Vasco ----------
  // Sai dos mesmos dados das tabelas. Só entra jogo com dia e hora marcados; 2 horas depois do começo, passa para o seguinte.
  const carregarDados = (id) => new Promise((ok) => { const s = document.createElement('script'); s.onload = s.onerror = ok; s.src = `dados/${id}.js`; document.head.append(s); });
  async function mostrarProximo() {
    await Promise.all((time.jogos || []).map(carregarDados));
    const curto = window.nomeTime, jogos = [];
    for (const c of (time.jogos || []).map((id) => (window.CAMPEONATOS || {})[id]).filter((x) => x && x.fases)) {
      for (const j of c.fases.flatMap((f) => (f.tipo === 'pontos' ? f.jogos : f.confrontos.flatMap((cf) => cf.jogos || [])))) {
        const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(j.data || ''), h = /^(\d{2}):(\d{2})$/.exec(j.hora || '');
        if (!d || !h || !j.mandante || !j.visitante || ![curto(j.mandante.nome), curto(j.visitante.nome)].includes('Vasco')) continue;
        // Horário de Brasília, mesmo para quem abre o site em outro país.
        const inicio = new Date(`${d[3]}-${d[2]}-${d[1]}T${j.hora}:00-03:00`);
        if (!j.encerrado && inicio.getTime() + 2 * 3600e3 > Date.now()) jogos.push({ c, j, inicio });
      }
    }
    const p = jogos.sort((a, b) => a.inicio - b.inicio)[0], lado = (t) => `<img src="${esc(t.escudo)}" alt="">`;
    if (p) {
      const semana = p.inicio.toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'America/Sao_Paulo' }).replace('-feira', '');
      $('proximo').innerHTML = `<span class="escudos">${lado(p.j.mandante)}<i>×</i>${lado(p.j.visitante)}</span>
        <p><small>Próximo jogo · ${esc(p.c.nome.replace('Campeonato ', ''))}</small><b>${esc(curto(p.j.mandante.nome))} × ${esc(curto(p.j.visitante.nome))}</b>
        <span>${semana[0].toUpperCase() + semana.slice(1)}, ${p.j.data.slice(0, 5)}, ${esc(p.j.hora)} · ${esc(p.j.local || 'Estádio a definir')}</span></p>`;
    } else $('proximo').innerHTML = '<p><small>Próximo jogo</small><span>Ainda sem data confirmada</span></p>';
    $('proximo').hidden = false;
    window.dataNoTopo();
  }

  // ---------- Escolha do jogador ----------
  const janela = $('escolha');
  let vaga = 0;
  function abrirEscolha(i) {
    vaga = i;
    const e = atual(), pos = posicoes(e.tatica)[i], dono = e.nomes[i], meu = SETOR[pos.pos];
    const ordem = [meu, ...Object.keys(SETORES).filter((s) => s !== meu)];
    $('escolhaTitulo').textContent = NOMES[pos.pos];
    $('doDono').hidden = !dono;
    $('nomeDono').textContent = dono || '';
    $('nomeLivre').value = '';
    $('lista').innerHTML = ordem.map((s) => `<h3>${SETORES[s]}</h3><div>${time[s].map((n) => {
      const emCampo = e.nomes.includes(n);
      return `<button type="button" data-nome="${esc(n)}" class="${n === dono ? 'dono' : emCampo ? 'em-campo' : ''}">${circulo(n)}${esc(n)}${emCampo && n !== dono ? ' <small>em campo</small>' : ''}</button>`;
    }).join('')}</div>`).join('');
    janela.showModal();
    $('corpoEscolha').scrollTop = 0;
  }
  // Quem já está em campo troca de lugar com o dono da vaga.
  function colocar(nome, onde = vaga) {
    vaga = onde;
    const e = atual(), antes = e.nomes.indexOf(nome);
    if (antes >= 0) e.nomes[antes] = e.nomes[vaga];
    e.nomes[vaga] = nome;
    fechar();
  }
  function tirar(i) { atual().nomes[i] = null; vaga = i; fechar(); }
  function fechar() { salvar(); janela.close(); desenhar(); const b = document.querySelector(`[data-vaga="${vaga}"]`); if (b) b.focus({ preventScroll: true }); }

  // ---------- Imagem para compartilhar (1080 x 1350) ----------
  const carregar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function imagem() {
    const e = atual(), L = 1080, A = 1350, tela = $('tela'), c = tela.getContext('2d');
    tela.width = L; tela.height = A;
    const [logo] = await Promise.all([carregar('tribuna-vascaina.png'), document.fonts.load('700 60px "Barlow Condensed"')]);
    const fonte = (t) => { c.font = `700 ${t}px "Barlow Condensed","Arial Narrow",sans-serif`; };
    const texto = (t, x, y, tam, cor, max) => { fonte(tam); while (max && c.measureText(t).width > max && tam > 18) fonte(--tam); c.fillStyle = cor; c.fillText(t, x, y); };
    c.fillStyle = '#111'; c.fillRect(0, 0, L, A);
    c.fillStyle = '#333'; c.beginPath(); c.moveTo(640, 0); c.lineTo(800, 0); c.lineTo(710, 170); c.lineTo(550, 170); c.fill();
    if (logo) c.drawImage(logo, 40, 18, 134, 134);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    texto(time.id === 'profissional' ? 'MEU VASCO' : `MEU VASCO ${time.nome.toUpperCase()}`, 200, 88, 68, '#fff', 620);
    texto('Tribuna Vascaína', 200, 134, 36, '#c9c9c9');
    c.textAlign = 'right'; texto(e.tatica, L - 40, 106, 76, '#fff');
    // Campo
    const X = 40, Y = 176, W = L - 80, H = 1080;
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#2f7d46' : '#2a7340'; c.fillRect(X, Y + (i * H) / 10, W, H / 10 + 1); }
    if (logo) { c.globalAlpha = .4; c.drawImage(logo, L / 2 - 110, Y + H / 2 - 110, 220, 220); c.globalAlpha = 1; }
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 4;
    const m = 20, cx = L / 2;
    c.strokeRect(X + m, Y + m, W - 2 * m, H - 2 * m);
    c.beginPath(); c.moveTo(X + m, Y + H / 2); c.lineTo(X + W - m, Y + H / 2); c.stroke();
    c.beginPath(); c.arc(cx, Y + H / 2, 115, 0, 7); c.stroke();
    c.strokeRect(cx - 250, Y + m, 500, 150); c.strokeRect(cx - 250, Y + H - m - 150, 500, 150);
    c.strokeRect(cx - 115, Y + m, 230, 58); c.strokeRect(cx - 115, Y + H - m - 58, 230, 58);
    // Jogadores
    const fotos = await Promise.all(e.nomes.map((n) => (fotoDe(n) ? carregar(fotoDe(n)) : null)));
    c.textAlign = 'center';
    pontos(e).forEach((p, i) => {
      const x = X + (p.x / 100) * W, y = Y + (p.y / 100) * H - 22, R = 56, nome = e.nomes[i];
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = '#111'; c.fill(); c.clip();
      if (fotos[i]) c.drawImage(fotos[i], x - R, y - R, 2 * R, 2 * R);
      c.restore();
      if (!fotos[i]) texto(iniciais(nome), x, y + 19, 54, '#fff');
      c.beginPath(); c.arc(x, y, R, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
      if (nome === time.capitao) { c.fillStyle = '#fff'; c.fillRect(x - 66, y - 60, 36, 36); texto('C', x - 48, y - 31, 32, '#111'); }
      let t = 36; fonte(t); while (c.measureText(nome).width > 180 && t > 22) fonte(--t);
      const lw = Math.min(c.measureText(nome).width, 180) + 16;
      c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(x - lw / 2, y + 60, lw, 42);
      c.fillStyle = '#fff'; c.fillText(nome, x, y + 93, 180);
    });
    c.fillStyle = '#c8102e'; c.fillRect(0, A - 8, L, 8);
    texto('Escale o seu em Competições Vasco 2027', L / 2, A - 48, 38, '#fff');
    return new Promise((ok) => tela.toBlob(ok, 'image/png'));
  }
  const LINK = location.origin + location.pathname;
  function baixar(blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `escalacao-vasco-${time.id}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $('conta').textContent = 'Imagem salva no seu aparelho.';
  }

  // ---------- Arrastar ----------
  // Dois arrastos: jogador do campo (muda de lugar; solto nas fotos, sai do time) e foto (entra na posição mais perto).
  // Mexeu mais de 6 px: é arrasto. Menos que isso: é toque.
  let pego = null, arrastou = false;
  const limite = (v, a, b) => Math.min(b, Math.max(a, v));
  const dentro = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  const daVaga = (i) => document.querySelector(`[data-vaga="${i}"]`);
  function mover(i, x, y) {
    const p = [limite(x, 10, 90), limite(y, 9, 91)].map((v) => Math.round(v * 10) / 10);
    atual().livre[i] = p; Object.assign(daVaga(i).style, naTela({ x: p[0], y: p[1] })); $('arrumar').hidden = false;
  }
  // Posição que recebe a foto: a que está debaixo dela; se não houver, a vazia mais perto.
  function alvoEm(x, y) {
    if (!dentro($('campo').getBoundingClientRect(), x, y)) return -1;
    const e = atual(), lista = [...document.querySelectorAll('[data-vaga]')].map((b, i) => {
      const r = b.getBoundingClientRect();
      return { i, d: Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)), raio: r.width / 2 };
    }).sort((a, b) => a.d - b.d);
    if (lista[0].d <= lista[0].raio) return lista[0].i;
    return (lista.find((v) => !e.nomes[v.i]) || lista[0]).i;
  }
  const marcarAlvo = (i) => document.querySelectorAll('[data-vaga]').forEach((b) => b.classList.toggle('alvo', Number(b.dataset.vaga) === i));
  function pegar(ev, dados) {
    if (ev.button) return;
    arrastou = false;
    pego = { ...dados, x: ev.clientX, y: ev.clientY, id: ev.pointerId };
  }
  $('vagas').onpointerdown = (ev) => {
    const b = ev.target.closest('[data-vaga]');
    if (!b) return;
    const i = Number(b.dataset.vaga), e = atual();
    pegar(ev, { b, i, p: pontos(e)[i], antes: e.livre[i], c: $('campo').getBoundingClientRect() });
  };
  $('banco').onpointerdown = (ev) => {
    const b = ev.target.closest('[data-nome]');
    if (b) pegar(ev, { b, nome: b.dataset.nome });
  };
  // Na página toda, para não perder o jogador quando o dedo ou o mouse anda rápido.
  document.addEventListener('pointermove', (ev) => {
    if (!pego || ev.pointerId !== pego.id) return;
    const dx = ev.clientX - pego.x, dy = ev.clientY - pego.y;
    if (!arrastou && Math.hypot(dx, dy) < 6) return;
    if (!arrastou) {
      arrastou = true;
      pego.b.classList.add('arrastando');
      if (pego.nome) {
        pego.sombra = document.createElement('div');
        pego.sombra.className = 'sombra';
        pego.sombra.innerHTML = circulo(pego.nome) + `<span>${esc(pego.nome)}</span>`;
        document.body.append(pego.sombra);
      }
    }
    if (pego.nome) {
      pego.sombra.style.left = ev.clientX + 'px'; pego.sombra.style.top = ev.clientY + 'px';
      marcarAlvo(alvoEm(ev.clientX, ev.clientY));
      return;
    }
    const d = doDedo(dx / pego.c.width, dy / pego.c.height);
    mover(pego.i, pego.p.x + d.x, pego.p.y + d.y);
    $('banco').classList.toggle('tirar', !!atual().nomes[pego.i] && dentro($('banco').getBoundingClientRect(), ev.clientX, ev.clientY));
  });
  function soltar(ev) {
    if (!pego || ev.pointerId !== pego.id) return;
    const { b, i, nome, sombra, antes } = pego, valeu = arrastou && ev.type === 'pointerup';
    pego = null;
    b.classList.remove('arrastando');
    $('banco').classList.remove('tirar');
    if (sombra) sombra.remove();
    marcarAlvo(-1);
    if (!arrastou) return;
    if (nome) {
      const alvo = valeu ? alvoEm(ev.clientX, ev.clientY) : -1;
      if (alvo >= 0) { escolhido = null; colocar(nome, alvo); }
      return;
    }
    if (dentro($('banco').getBoundingClientRect(), ev.clientX, ev.clientY)) {
      const e = atual();
      if (antes) e.livre[i] = antes; else delete e.livre[i];
      if (valeu) tirar(i); else desenhar();
    }
    salvar();
  }
  document.addEventListener('pointerup', soltar);
  document.addEventListener('pointercancel', soltar);
  // O clique que vem logo depois de um arrasto não conta como toque.
  const foiArrasto = () => { const a = arrastou; arrastou = false; return a; };
  // Pelo teclado: as setas movem o jogador do campo e Delete tira do time.
  $('vagas').onkeydown = (ev) => {
    const b = ev.target.closest('[data-vaga]'), s = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[ev.key];
    if (b && ev.key === 'Delete' && atual().nomes[b.dataset.vaga]) { tirar(Number(b.dataset.vaga)); return; }
    if (!b || !s) return;
    ev.preventDefault();
    const i = Number(b.dataset.vaga), p = pontos(atual())[i], d = doDedo(...s);
    mover(i, p.x + d.x, p.y + d.y); salvar();
  };

  // ---------- Botões ----------
  $('arrumar').onclick = () => { atual().livre = {}; salvar(); desenhar(); };
  $('taticas').onclick = (ev) => { const b = ev.target.closest('[data-tatica]'); if (!b) return; mudarTatica(b.dataset.tatica); salvar(); desenhar(); };
  $('vagas').onclick = (ev) => {
    const b = ev.target.closest('[data-vaga]');
    if (foiArrasto() || !b) return;
    const i = Number(b.dataset.vaga), nome = escolhido;
    if (ev.target.closest('.fora')) { tirar(i); return; }
    escolhido = null;
    if (nome) colocar(nome, i); else abrirEscolha(i);
  };
  $('banco').onclick = (ev) => {
    const b = ev.target.closest('[data-nome]');
    if (foiArrasto() || !b) return;
    escolhido = escolhido === b.dataset.nome ? null : b.dataset.nome;
    desenhar();
    document.querySelector(`#banco [data-nome="${CSS.escape(b.dataset.nome)}"]`).focus({ preventScroll: true });
  };
  TELA_LARGA.addEventListener('change', desenhar);
  $('lista').onclick = (ev) => { const b = ev.target.closest('[data-nome]'); if (b) colocar(b.dataset.nome); };
  $('formNome').onsubmit = (ev) => { ev.preventDefault(); const n = $('nomeLivre').value.trim().replace(/\s+/g, ' '); if (n) colocar(n); };
  $('tirar').onclick = () => tirar(vaga);
  $('fecharEscolha').onclick = () => janela.close();
  janela.addEventListener('click', (ev) => { if (ev.target === janela) janela.close(); });
  $('limpar').onclick = () => { if (confirm(`Apagar a escalação do ${time.nome}?`)) { tudo[time.id] = { ...vazia(), tatica: atual().tatica }; salvar(); desenhar(); } };
  $('baixar').onclick = async () => baixar(await imagem());
  $('compartilhar').onclick = async () => {
    const blob = await imagem();
    const arquivo = new File([blob], `escalacao-vasco-${time.id}.png`, { type: 'image/png' });
    const dados = { files: [arquivo], text: `Meu Vasco no ${atual().tatica}. Escale o seu: ${LINK}#${time.id}` };
    if (navigator.canShare && navigator.canShare(dados)) {
      try { await navigator.share(dados); } catch (erro) { if (erro.name !== 'AbortError') baixar(blob); }
    } else baixar(blob);
  };
  const nomeTime = time.volta ? 'Escale o Vasco ' + time.nome : 'Escale o Vasco';
  $('tituloTime').textContent = nomeTime;
  document.title = nomeTime + ' · Competições Vasco 2027';
  if (time.volta) { $('voltar').href = time.volta; $('voltar').textContent = '‹ Voltar para o ' + time.nome; }
  window.addEventListener('hashchange', () => location.reload());
  desenhar();
  mostrarProximo();
})();
