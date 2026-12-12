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
    b.textContent = escuro ? '☀ Modo claro' : '☾ Modo escuro';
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
