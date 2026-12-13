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

  document.addEventListener('DOMContentLoaded', function () {
    const b = document.getElementById('botaoTema');
    if (!b) return;
    rotulo(b);
    b.addEventListener('click', function () {
      const novo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      document.documentElement.dataset.tema = novo;
      try { localStorage.setItem(CHAVE, novo); } catch {}
      rotulo(b);
    });
  });
})();
