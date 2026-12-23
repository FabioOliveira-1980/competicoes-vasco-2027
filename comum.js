// Funções usadas por todas as fontes de dados.
const fs = require('fs');
const path = require('path');

const PASTA = __dirname;

async function baixar(url, comoJson, cabecalhos = {}) {
  const resp = await fetch(url, {
    headers: { Accept: comoJson ? 'application/json' : 'text/html', 'User-Agent': 'Mozilla/5.0', ...cabecalhos },
    signal: AbortSignal.timeout(60000),
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} em ${url}`);
  return comoJson ? resp.json() : resp.text();
}

const num = (v) => (v === '' || v == null || Number.isNaN(parseInt(v, 10)) ? null : parseInt(v, 10));

// Texto sem acento, minúsculo, só letras e números, com espaço nas pontas (para comparar palavras inteiras).
const normalizar = (s) => ` ${String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

// Escudo próprio (pasta escudos/) pelo nome do time; senão o da fonte.
function escudoPorNome(nome, mapa, urlFonte) {
  const n = normalizar(nome);
  for (const [chave, arquivo] of Object.entries(mapa || {})) {
    if (n.includes(normalizar(chave)) && fs.existsSync(path.join(PASTA, 'escudos', arquivo))) return `escudos/${arquivo}`;
  }
  return urlFonte || '';
}

// Data "DD/MM/AAAA" (com ou sem espaço) ou "AAAA-MM-DD" vira "DD/MM/AAAA"; "a definir" vira "".
function dataBr(s) {
  const t = String(s || '').trim();
  // A CBF manda 01/01/1900 enquanto o jogo não tem data marcada.
  if (!t || /a definir/i.test(t) || /\b1900\b/.test(t)) return '';
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : t;
}

module.exports = { PASTA, baixar, num, normalizar, escudoPorNome, dataBr };
