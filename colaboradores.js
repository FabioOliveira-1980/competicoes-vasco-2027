// Lista da página "Colaboradores do site". Só entra quem autorizou. Não colocar valores.
// Para incluir alguém, copie uma linha e troque o que está entre aspas. A página põe em ordem alfabética.
(function () {
  // Quem deu ideias: ['Nome', 'o que sugeriu']
  const IDEIAS = [
    ['Marcone Santos Anízio', 'Sugeriu colocar no site o futebol feminino e o sub-20 do Vasco.'],
  ];
  // Quem apoiou pelo Pix: 'Nome',
  const APOIO = [
  ];

  const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const ordem = (a, b) => String(a).localeCompare(String(b), 'pt-BR');
  const bloco = (titulo, itens) => (itens.length ? `<h2>${titulo}</h2><ul class="nomes">${itens.join('')}</ul>` : '');
  document.getElementById('nomes').innerHTML =
    bloco('Deram ideias', [...IDEIAS].sort((a, b) => ordem(a[0], b[0])).map(([n, i]) => `<li><b>${esc(n)}</b><span>${esc(i)}</span></li>`))
    + bloco('Apoiaram o site', [...APOIO].sort(ordem).map((n) => `<li><b>${esc(n)}</b></li>`));
})();
