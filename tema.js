// Modo claro / escuro. Carregado no <head> para a página já abrir na cor certa.
// A escolha fica em localStorage ('claro' ou 'escuro'); sem escolha, segue o aparelho.
(function () {
  const CHAVE = 'tema';
  let tema = null;
  try { tema = localStorage.getItem(CHAVE); } catch {}
  if (tema !== 'claro' && tema !== 'escuro') {
    tema = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  document.documentElement.dataset.tema = tema;

  function rotulo(b) {
    const escuro = document.documentElement.dataset.tema === 'escuro';
    // Ícones desenhados (sol / lua), em vez de símbolos de texto.
    const sol = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
    const lua = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/></svg>';
    b.innerHTML = escuro ? sol + 'Modo claro' : lua + 'Modo escuro';
    b.setAttribute('aria-label', escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro');
  }

  // Bloco da direita do topo (data, assinatura, modo escuro e bandeiras) nas páginas internas, igual ao da principal.
  // Na principal, no Sub-20 e no Feminino ele já está no HTML; nas outras, o botão fica solto no <header> e o bloco é montado aqui.
  const ESTILO = `
    header .bloco-topo { margin-left:auto; flex:none; text-align:right; color:var(--faixa-suave); font-size:16px; line-height:1.4; }
    header .bloco-topo .assinatura { color:var(--faixa-texto); font-weight:500; font-size:12px; }
    header .bloco-topo .botao-tema { margin:2px 0 0; white-space:nowrap; }
    header .bandeiras { display:flex; justify-content:flex-end; gap:6px; margin-top:6px; }
    header .bandeiras img { width:auto; height:18px; display:block; box-shadow:0 0 0 1px rgba(127,127,127,.45); }
    header > div:not(.bloco-topo) { min-width:0; }
    @media (max-width:700px) {
      header { flex-wrap:wrap; row-gap:8px; }
      header > div:not(.bloco-topo) { flex:1 1 0; }
      header .bloco-topo { flex:1 0 100%; grid-column:1 / -1; margin:0; text-align:left; font-size:14px; display:grid; grid-template-columns:1fr auto; align-items:end; }
      header .bloco-topo .data-topo { grid-column:1 / -1; }
      header .bloco-topo .assinatura { grid-column:1; } header .bloco-topo .botao-tema { grid-column:1; justify-self:start; }
      header .bloco-topo .bandeiras { grid-column:2; margin:0 0 4px; } header .bandeiras img { height:15px; }
    }`;
  function montarBloco(b) {
    const estilo = document.createElement('style');
    estilo.textContent = ESTILO;
    document.head.appendChild(estilo);
    const bloco = document.createElement('div');
    bloco.className = 'bloco-topo';
    bloco.innerHTML = '<div class="data-topo" hidden></div><div class="assinatura">Desenvolvido por Fabio Oliveira</div>';
    b.replaceWith(bloco);
    bloco.appendChild(b);
    bloco.insertAdjacentHTML('beforeend', '<div class="bandeiras" aria-label="Site carioca, feito no Brasil, de um canal do Vasco">' +
      [['rj', 'do Rio de Janeiro', 'Rio de Janeiro'], ['brasil', 'do Brasil', 'Brasil'], ['portugal', 'de Portugal', 'Portugal'], ['israel', 'de Israel', 'Israel']]
        .map(([a, alt, n]) => `<img src="estilo/bandeira-${a}.svg" alt="Bandeira ${alt}" title="${n}">`).join('') + '</div>');
    window.dataNoTopo();
  }
  // Página com dados automáticos: a data mais nova entre os campeonatos carregados. Página feita à mão: o texto de <header data-info="...">.
  window.dataNoTopo = function () {
    const alvo = document.querySelector('.data-topo');
    if (!alvo) return;
    const ordem = (s) => s.replace(/^(\d{2})\/(\d{2})\/(\d{4})/, '$3$2$1');
    const datas = Object.values(window.CAMPEONATOS || {}).map((c) => c.atualizadoEm).filter(Boolean).sort((x, y) => ordem(x).localeCompare(ordem(y)));
    alvo.textContent = document.querySelector('header').dataset.info || (datas.length ? 'Dados atualizados em ' + datas.pop() : '');
    alvo.hidden = !alvo.textContent;
  };

  document.addEventListener('DOMContentLoaded', function () {
    const b = document.getElementById('botaoTema');
    if (!b) return;
    if (b.parentElement.tagName === 'HEADER') montarBloco(b);
    rotulo(b);
    b.addEventListener('click', function () {
      const novo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      document.documentElement.dataset.tema = novo;
      try { localStorage.setItem(CHAVE, novo); } catch {}
      rotulo(b);
    });
  });
})();
