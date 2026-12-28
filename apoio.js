// Faixa "Inscreva-se no canal" + "Apoie o site" (sempre visível, logo abaixo do topo) e a janela do Pix.
// Não guarda nada no navegador e não usa cookies. O QR Code (pix-qrcode.svg) foi gerado a partir do código Pix "copia e cola" desta chave:
// 00020126580014br.gov.bcb.pix0136240bb285-0439-4756-a948-5e915efb98365204000053039865802BR5916TRIBUNA VASCAINA6014RIO DE JANEIRO62070503***6304AF4B
(function () {
  const CANAL = 'https://www.youtube.com/@tribunavascaina?sub_confirmation=1';
  const CHAVE = '240bb285-0439-4756-a948-5e915efb9836';

  // O botão Outros esportes só aparece na principal, no Sub-20 e no Feminino: <script src="apoio.js" data-esportes>.
  const ESPORTES = 'esportes' in document.currentScript.dataset ? '<span class="faixa-esportes"><a class="apoio-botao canal" href="outros-esportes.html">Outros esportes</a></span>' : '';
  const faixa = document.createElement('div');
  faixa.className = 'apoio';
  const YOUTUBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.5" width="22" height="15" rx="4" fill="#ff0000"/><path d="M10 8.8v6.4l5.6-3.2z" fill="#fff"/></svg>';
  // Cédula verde com cifrão (ícone de valor).
  const DINHEIRO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="5" width="22" height="14" rx="1.5" fill="#1f9d55"/><rect x="2.8" y="6.8" width="18.4" height="10.4" rx=".8" fill="none" stroke="#bfe8cf" stroke-width=".9"/><text x="12" y="16.1" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="#fff">$</text></svg>';
  faixa.innerHTML = `${ESPORTES}
    <a class="apoio-botao canal" href="${CANAL}" target="_blank" rel="noopener">${YOUTUBE}Inscreva-se no canal</a>
    <button class="apoio-botao pix" type="button">${DINHEIRO}Apoie o site</button>
    <span class="faixa-links"><a class="apoio-botao canal" href="quem-somos.html">Quem somos</a><a class="apoio-botao canal" href="colaboradores.html">Colaboradores</a></span>`;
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
      </div>
      <p class="pix-dica">Quer seu nome na página <a href="colaboradores.html">Colaboradores</a>? Escreva na mensagem do Pix como quer aparecer.</p>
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
