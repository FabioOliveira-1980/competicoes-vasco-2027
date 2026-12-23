// Aviso de cookies (LGPD) e rodapé com o link da Política de Privacidade.
// A escolha fica em localStorage: 'aceito' ou 'recusado'.
// Para anúncios no futuro: coloque o código que carrega o AdSense dentro de
// quandoAceitarCookies(function () { ... }); ele só roda se a pessoa aceitar.
(function () {
  const CHAVE = 'consentimento-cookies';
  const aoAceitar = [];

  function ler() { try { return localStorage.getItem(CHAVE); } catch { return null; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, v); } catch {} }

  window.quandoAceitarCookies = function (fn) {
    if (ler() === 'aceito') fn(); else aoAceitar.push(fn);
  };

  const estilo = document.createElement('style');
  estilo.textContent = `
    .rodape { text-align:center; color:var(--suave); font-size:15px; padding:24px 16px 32px; }
    .rodape .assinatura-rodape { display:flex; align-items:center; justify-content:center; gap:8px; margin-bottom:6px; color:var(--suave); font-weight:500; font-size:12.5px; }
    .rodape .assinatura-rodape img { width:12px; height:12px; }
    .rodape .assinatura-rodape a { color:inherit; text-decoration:none; }
    .rodape .assinatura-rodape a:hover { text-decoration:underline; }
    .rodape a, .rodape button { color:var(--suave); font:inherit; background:none; border:0; padding:0; cursor:pointer; text-decoration:underline; }
    .rodape .nao-oficial { max-width:640px; margin:10px auto 0; font-size:13px; line-height:1.5; }
    .rodape a:hover, .rodape button:hover { color:var(--texto); }
    [data-tema="escuro"] .aviso-cookies { border:1px solid #3a404b; }
    .aviso-cookies { position:fixed; left:16px; right:16px; bottom:16px; z-index:1000; max-width:860px; margin:0 auto;
      background:#111; color:#eee; border-radius:2px; border-top:3px solid #c8102e;
      padding:16px 20px; display:flex; flex-wrap:wrap; align-items:center; gap:12px 20px; font-family:"Segoe UI",system-ui,sans-serif; font-size:15.5px; line-height:1.5; }
    .aviso-cookies p { margin:0; flex:1 1 380px; }
    .aviso-cookies a { color:#fff; }
    .aviso-cookies .botoes { display:flex; gap:10px; }
    .aviso-cookies button { font:inherit; font-weight:600; border-radius:2px; padding:9px 20px; cursor:pointer; }
    .aviso-cookies .aceitar { background:#fff; color:#111; border:1px solid #fff; }
    .aviso-cookies .recusar { background:transparent; color:#fff; border:1px solid #888; }
  `;
  document.head.appendChild(estilo);

  const rodape = document.createElement('footer');
  rodape.className = 'rodape';
  rodape.innerHTML = '<div class="assinatura-rodape"><img src="estilo/cruz.svg" alt="">Desenvolvido por Fabio Oliveira · <a href="https://www.youtube.com/@tribunavascaina" target="_blank" rel="noopener">Tribuna Vascaína</a></div>' +
    '<a href="quem-somos.html">Quem somos</a> · <a href="privacidade.html">Política de Privacidade</a> · <button type="button">Preferências de cookies</button>' +
    '<p class="nao-oficial">Site independente, feito por torcedor. Não é oficial nem tem ligação com o Vasco da Gama, a CBF, a FERJ ou a CONMEBOL. Os escudos pertencem aos clubes e servem só para identificar os times.</p>';
  document.body.appendChild(rodape);
  rodape.querySelector('button').addEventListener('click', mostrarAviso);

  function mostrarAviso() {
    if (document.querySelector('.aviso-cookies')) return;
    const aviso = document.createElement('div');
    aviso.className = 'aviso-cookies';
    aviso.setAttribute('role', 'dialog');
    aviso.setAttribute('aria-label', 'Aviso de cookies');
    aviso.innerHTML =
      '<p>Usamos o armazenamento do navegador só para o site funcionar (como guardar a sua simulação). ' +
      'Com a sua permissão, também poderemos usar cookies de anúncios do Google. ' +
      'Veja a <a href="privacidade.html">Política de Privacidade</a>.</p>' +
      '<div class="botoes"><button type="button" class="recusar">Recusar</button><button type="button" class="aceitar">Aceitar</button></div>';
    document.body.appendChild(aviso);
    aviso.querySelector('.aceitar').addEventListener('click', function () {
      gravar('aceito');
      aviso.remove();
      while (aoAceitar.length) aoAceitar.shift()();
    });
    aviso.querySelector('.recusar').addEventListener('click', function () {
      const antes = ler();
      gravar('recusado');
      aviso.remove();
      // Quem tinha aceitado e agora recusou: recarrega para tirar o que já foi carregado.
      if (antes === 'aceito') location.reload();
    });
  }

  if (!ler()) mostrarAviso();
})();
