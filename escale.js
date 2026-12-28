// Campinho "Escale o Vasco": escolher a tática, tocar na posição, escolher o jogador e arrastar no campo.
// A escalação de cada time fica só no aparelho da pessoa (localStorage "escalacao").
(() => {
  const TIMES = window.ELENCOS.filter((t) => t.mostrar);
  const SETORES = { gol: 'Goleiros', lat: 'Laterais', zag: 'Zagueiros', mei: 'Meio-campo', ata: 'Ataque' };
  const NOMES = { GOL: 'Goleiro', LE: 'Lateral-esquerdo', LD: 'Lateral-direito', ZAG: 'Zagueiro', ALE: 'Ala-esquerdo', ALD: 'Ala-direito',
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
  const vazia = () => ({ tatica: '4-3-3', nomes: Array(11).fill(null), capitao: null, livre: {} });
  let time = TIMES.find((t) => '#' + t.id === location.hash) || TIMES[0];
  function atual() {
    const e = tudo[time.id];
    if (!e || !TATICAS[e.tatica] || !Array.isArray(e.nomes) || e.nomes.length !== 11) tudo[time.id] = vazia();
    if (!tudo[time.id].livre) tudo[time.id].livre = {};
    return tudo[time.id];
  }
  // Posições da tática, com as que a pessoa arrastou por cima (livre = { vaga: [x, y] }).
  const pontos = (e) => posicoes(e.tatica).map((p, i) => (e.livre[i] ? { ...p, x: e.livre[i][0], y: e.livre[i][1] } : p));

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

  function desenhar() {
    const e = atual(), pos = pontos(e);
    $('times').innerHTML = TIMES.map((t) => `<button type="button" data-time="${t.id}" aria-pressed="${t === time}">${esc(t.nome)}</button>`).join('');
    $('taticas').innerHTML = Object.keys(TATICAS).map((t) => `<button type="button" data-tatica="${t}" aria-pressed="${t === e.tatica}">${t}</button>`).join('');
    $('vagas').innerHTML = pos.map((p, i) => {
      const nome = e.nomes[i];
      return `<button type="button" class="vaga${nome ? ' cheia' : ''}" data-vaga="${i}" style="left:${p.x}%;top:${p.y}%"
        aria-label="${esc(NOMES[p.pos] + ': ' + (nome || 'escolher jogador'))}">${circulo(nome)}${nome && nome === e.capitao ? '<i title="Capitão">C</i>' : ''}
        <span>${esc(nome || p.pos)}</span></button>`;
    }).join('');
    const n = e.nomes.filter(Boolean).length;
    $('conta').textContent = n === 11 ? 'Time completo. Agora é só compartilhar.' : n ? `Faltam ${11 - n} de 11` : 'Toque numa posição para escolher o jogador. Arraste para mudar de lugar.';
    $('compartilhar').disabled = $('baixar').disabled = n < 11;
    $('limpar').disabled = !n;
    $('arrumar').hidden = !Object.keys(e.livre).length;
    $('creditos').hidden = !Object.keys(time.fotos || {}).length;
    $('conferido').textContent = time.conferido ? `Elenco conferido em ${time.conferido}. Faltou alguém? Digite o nome na hora de escolher.` : '';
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
    $('capitao').textContent = dono && dono === e.capitao ? 'Tirar a faixa' : 'Dar a faixa de capitão';
    $('nomeLivre').value = '';
    $('lista').innerHTML = ordem.map((s) => `<h3>${SETORES[s]}</h3><div>${time[s].map((n) => {
      const emCampo = e.nomes.includes(n);
      return `<button type="button" data-nome="${esc(n)}" class="${n === dono ? 'dono' : emCampo ? 'em-campo' : ''}">${circulo(n)}${esc(n)}${emCampo && n !== dono ? ' <small>em campo</small>' : ''}</button>`;
    }).join('')}</div>`).join('');
    janela.showModal();
    $('corpoEscolha').scrollTop = 0;
  }
  // Quem já está em campo troca de lugar com o dono da vaga.
  function colocar(nome) {
    const e = atual(), antes = e.nomes.indexOf(nome);
    if (antes >= 0) e.nomes[antes] = e.nomes[vaga];
    else if (e.capitao && e.capitao === e.nomes[vaga]) e.capitao = null;
    e.nomes[vaga] = nome;
    fechar();
  }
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
      if (nome === e.capitao) { c.fillStyle = '#c8102e'; c.fillRect(x + 30, y - 60, 36, 36); texto('C', x + 48, y - 31, 32, '#fff'); }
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

  // ---------- Arrastar no campo ----------
  // Mexeu mais de 6 px: é arrasto. Menos que isso: é toque, e abre a escolha.
  let pego = null, arrastou = false;
  const limite = (v, a, b) => Math.min(b, Math.max(a, v));
  function mover(i, x, y) {
    const b = document.querySelector(`[data-vaga="${i}"]`), p = [limite(x, 10, 90), limite(y, 9, 91)].map((v) => Math.round(v * 10) / 10);
    atual().livre[i] = p; b.style.left = p[0] + '%'; b.style.top = p[1] + '%'; $('arrumar').hidden = false;
  }
  $('vagas').onpointerdown = (ev) => {
    const b = ev.target.closest('[data-vaga]');
    if (!b || ev.button) return;
    const i = Number(b.dataset.vaga), p = pontos(atual())[i], c = $('vagas').parentElement.getBoundingClientRect();
    arrastou = false;
    pego = { b, i, p, c, x: ev.clientX, y: ev.clientY, id: ev.pointerId };
  };
  // Na página toda, para não perder o jogador quando o dedo ou o mouse anda rápido.
  document.addEventListener('pointermove', (ev) => {
    if (!pego || ev.pointerId !== pego.id) return;
    const dx = ev.clientX - pego.x, dy = ev.clientY - pego.y;
    if (!arrastou && Math.hypot(dx, dy) < 6) return;
    if (!arrastou) { arrastou = true; pego.b.classList.add('arrastando'); }
    mover(pego.i, pego.p.x + (dx / pego.c.width) * 100, pego.p.y + (dy / pego.c.height) * 100);
  });
  const soltar = () => { if (pego && arrastou) { pego.b.classList.remove('arrastando'); salvar(); } pego = null; };
  document.addEventListener('pointerup', soltar);
  document.addEventListener('pointercancel', soltar);
  // Pelo teclado: as setas movem o jogador escolhido.
  $('vagas').onkeydown = (ev) => {
    const b = ev.target.closest('[data-vaga]'), d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[ev.key];
    if (!b || !d) return;
    ev.preventDefault();
    const i = Number(b.dataset.vaga), p = pontos(atual())[i];
    mover(i, p.x + d[0], p.y + d[1]); salvar();
  };

  // ---------- Botões ----------
  $('arrumar').onclick = () => { atual().livre = {}; salvar(); desenhar(); };
  $('times').onclick = (ev) => { const b = ev.target.closest('[data-time]'); if (!b) return; time = TIMES.find((t) => t.id === b.dataset.time); history.replaceState(null, '', '#' + time.id); desenhar(); };
  $('taticas').onclick = (ev) => { const b = ev.target.closest('[data-tatica]'); if (!b) return; mudarTatica(b.dataset.tatica); salvar(); desenhar(); };
  $('vagas').onclick = (ev) => { if (arrastou) { arrastou = false; return; } const b = ev.target.closest('[data-vaga]'); if (b) abrirEscolha(Number(b.dataset.vaga)); };
  $('lista').onclick = (ev) => { const b = ev.target.closest('[data-nome]'); if (b) colocar(b.dataset.nome); };
  $('formNome').onsubmit = (ev) => { ev.preventDefault(); const n = $('nomeLivre').value.trim().replace(/\s+/g, ' '); if (n) colocar(n); };
  $('capitao').onclick = () => { const e = atual(), n = e.nomes[vaga]; e.capitao = e.capitao === n ? null : n; fechar(); };
  $('tirar').onclick = () => { const e = atual(); if (e.capitao === e.nomes[vaga]) e.capitao = null; e.nomes[vaga] = null; fechar(); };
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
  desenhar();
})();
