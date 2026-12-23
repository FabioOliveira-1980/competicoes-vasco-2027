// Alerta da chave Pix: baixa o site publicado e confere se a chave e o QR Code são os do Fabio.
// Roda no GitHub junto com a atualização. Se algo estiver diferente, a execução falha e o GitHub avisa por e-mail.
// Trocou a chave de propósito? Mude também aqui. Uso: node confere-pix.js [endereço do site]
const { createHash } = require('crypto');

const SITE = process.argv[2] || 'https://fabiooliveira-1980.github.io/competicoes-vasco-2027';
const CHAVE = '240bb285-0439-4756-a948-5e915efb9836';
const QRCODE = 'ee31c8f32dd985d80da43d40e276bcef15ef25bd6b45100f9348aa582ec43a7d'; // sha256 do pix-qrcode.svg

async function baixar(arquivo) {
  const resp = await fetch(`${SITE}/${arquivo}?v=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
  if (resp.status >= 500) throw new Error(`HTTP ${resp.status}`);
  return resp.ok ? (await resp.text()).replace(/\r\n/g, '\n') : ''; // arquivo sumiu = diferente
}

(async () => {
  let apoio, qr;
  try {
    [apoio, qr] = await Promise.all([baixar('apoio.js'), baixar('pix-qrcode.svg')]);
  } catch (e) {
    // Site fora do ar ou internet caiu: não é troca de chave. Confere na próxima.
    console.log(`::warning title=Pix::Não deu para conferir agora (${e.message}).`);
    return;
  }
  const chaves = apoio.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi) || [];
  const erros = [];
  if (!apoio.includes(`const CHAVE = '${CHAVE}';`) || chaves.some((k) => k !== CHAVE)) erros.push('a chave Pix do site está diferente');
  if (createHash('sha256').update(qr).digest('hex') !== QRCODE) erros.push('o QR Code do Pix está diferente');
  if (erros.length) {
    console.log(`::error title=ALERTA PIX::${erros.join(' e ')}. Confira o site agora.`);
    process.exitCode = 1;
  } else console.log('::notice title=Pix::chave e QR Code conferidos');
})();
