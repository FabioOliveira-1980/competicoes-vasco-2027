// Faixa "Inscreva-se no canal" + "Apoie o site" (sempre visível, logo abaixo do topo) e a janela do Pix.
// Não guarda nada no navegador e não usa cookies. O QR Code (pix-qrcode.svg) foi gerado a partir de PIX_COPIA_COLA.
(function () {
  const CANAL = 'https://www.youtube.com/@tribunavascaina?sub_confirmation=1';
  const CHAVE = '240bb285-0439-4756-a948-5e915efb9836';
  const PIX_COPIA_COLA = '00020126580014br.gov.bcb.pix0136240bb285-0439-4756-a948-5e915efb98365204000053039865802BR5916TRIBUNA VASCAINA6014RIO DE JANEIRO62070503***6304AF4B';

  const faixa = document.createElement('div');
  faixa.className = 'apoio';
  faixa.innerHTML = `<span class="apoio-texto">Site feito por um torcedor, sem fins lucrativos.</span>
    <a class="apoio-botao canal" href="${CANAL}" target="_blank" rel="noopener">▶ Inscreva-se no canal</a>
    <button class="apoio-botao pix" type="button">💚 Apoie o site</button>`;
  const cabecalho = document.querySelector('header');
  cabecalho.after(faixa);

  const janela = document.createElement('div');
  janela.className = 'pix-fundo';
  janela.hidden = true;
  janela.innerHTML = `<div class="pix-janela" role="dialog" aria-modal="true" aria-labelledby="pixTitulo">
      <button class="pix-fechar" type="button" aria-label="Fechar">×</button>
      <h2 id="pixTitulo">Apoie o site</h2>
      <p>Este site é feito por um torcedor, o Fabio Oliveira, do Tribuna Vascaína. Qualquer valor ajuda a manter e melhorar o site, e não é obrigatório. Obrigado!</p>
      <img class="pix-qr" src="pix-qrcode.svg" alt="QR Code do Pix" width="200" height="200">
      <p class="pix-dica">Abra o app do seu banco, escolha <strong>Pix → Ler QR Code</strong> ou use a chave abaixo.</p>
      <div class="pix-chave"><span>Chave Pix (aleatória)</span><code>${CHAVE}</code></div>
      <div class="pix-acoes">
        <button type="button" data-copiar="${CHAVE}">Copiar chave Pix</button>
        <button type="button" data-copiar="${PIX_COPIA_COLA}">Copiar Pix copia e cola</button>
      </div>
      <p class="pix-aviso" aria-live="polite"></p>
    </div>`;
  document.body.appendChild(janela);

  const aviso = janela.querySelector('.pix-aviso');
  const abrir = () => { janela.hidden = false; aviso.textContent = ''; janela.querySelector('.pix-fechar').focus(); };
  const fechar = () => { janela.hidden = true; faixa.querySelector('.pix').focus(); };
  faixa.querySelector('.pix').addEventListener('click', abrir);
  janela.querySelector('.pix-fechar').addEventListener('click', fechar);
  janela.addEventListener('click', (e) => { if (e.target === janela) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !janela.hidden) fechar(); });

  janela.querySelectorAll('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copiar);
      aviso.textContent = 'Copiado! Agora é só colar no app do banco.';
    } catch {
      aviso.textContent = 'Não deu para copiar sozinho. Selecione a chave acima e copie.';
    }
  }));
})();
