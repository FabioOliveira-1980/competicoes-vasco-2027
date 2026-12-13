// Envia ao GitHub os dados novos (dados/*.js), para o link do GitHub Pages ficar em dia.
// Roda depois do atualizar.js. Só envia quando algo mudou de verdade (placar, jogo, classificação):
// a data "atualizadoEm" muda a cada 15 minutos e sozinha não conta.
// Uso: node publicar.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { PASTA } = require('./comum');

const ARQ_LOG = path.join(PASTA, 'logs', 'atualizacao.log');
const registrar = (msg) => fs.appendFileSync(ARQ_LOG, `${new Date().toLocaleString('pt-BR')}  ${msg}\n`);
const git = (...args) => execFileSync('git', args, { cwd: PASTA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const semData = (texto) => texto.replace(/"atualizadoEm":"[^"]*"/, '');

function mudou(arquivo) {
  let anterior;
  try { anterior = git('show', `HEAD:dados/${arquivo}`); } catch { return true; } // arquivo novo
  return semData(anterior) !== semData(fs.readFileSync(path.join(PASTA, 'dados', arquivo), 'utf8'));
}

try {
  const arquivos = fs.readdirSync(path.join(PASTA, 'dados')).filter((a) => a.endsWith('.js'));
  const mudados = arquivos.filter(mudou);
  if (mudados.length) {
    git('add', '--', ...arquivos.map((a) => `dados/${a}`));
    const quando = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    git('commit', '-m', `Dados atualizados ${quando}: ${mudados.map((a) => a.replace('.js', '')).join(', ')}`, '--', ...arquivos.map((a) => `dados/${a}`));
  }
  // Envia também commits que ficaram para trás (ex.: internet caiu na vez anterior).
  const pendentes = git('rev-list', '--count', '@{u}..HEAD').trim();
  if (pendentes !== '0') {
    // Traz antes o que chegou no GitHub nesse meio-tempo (código, ou dados enviados pelo outro atualizador: PC ou GitHub).
    // Se os dois mexeram no mesmo arquivo de dados, fica o daqui, que acabou de ser buscado (-X theirs no rebase = o nosso).
    try { git('pull', '--rebase', '--autostash', '-X', 'theirs', '--quiet'); } catch (e) { try { git('rebase', '--abort'); } catch {} throw e; }
    git('push', '--quiet');
    registrar(`GitHub: enviado (${mudados.length ? mudados.map((a) => a.replace('.js', '')).join(', ') : 'commits pendentes'})`);
  }
} catch (erro) {
  // Falha no envio não apaga nada: tenta de novo na próxima atualização.
  registrar(`ERRO GitHub: ${String(erro.stderr || erro.message).trim().split('\n').pop()}`);
  process.exitCode = 1;
}
