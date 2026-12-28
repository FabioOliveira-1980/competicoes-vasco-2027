// Abas da página "Outros esportes": mostra um esporte por vez. O endereço guarda a escolha (outros-esportes.html#remo).
// Esporte novo: um link em .abas (#nome) e um bloco com id "esporte-nome" no HTML.
(function () {
  const abas = [...document.querySelectorAll('.abas a')];
  function mostrar() {
    const atual = abas.find((a) => a.hash === location.hash) || abas[0];
    for (const a of abas) {
      a.classList.toggle('ativa', a === atual);
      if (a === atual) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      document.getElementById('esporte-' + a.hash.slice(1)).hidden = a !== atual;
    }
  }
  window.addEventListener('hashchange', mostrar);
  mostrar();
})();
