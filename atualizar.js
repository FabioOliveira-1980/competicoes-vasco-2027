// Busca os dados de cada campeonato do config.json e salva em dados/<id>.js.
// Uso: node atualizar.js                  (todos)
//      node atualizar.js carioca          (só um)
//      node atualizar.js carioca 2026     (só um, testando outro ano)
const fs = require('fs');
const path = require('path');
const { PASTA } = require('./comum');
const { calcularChances, situacao } = require('./chances');
const { artilharia } = require('./fontes/artilharia');

const FONTES = {
  'cbf-brasileirao': (camp, ctx) => require('./fontes/cbf').brasileirao(camp, ctx),
  'ge-ferj-carioca': (camp, ctx) => require('./fontes/carioca').carioca(camp, ctx),
  'cbf-copa': (camp, ctx) => require('./fontes/cbf').copaDoBrasil(camp, ctx),
  'ge-copinha': (camp, ctx) => require('./fontes/copinha').copinha(camp, ctx),
  'espn-sul-americana': (camp, ctx) => require('./fontes/espn').sulAmericana(camp, ctx),
};

const config = JSON.parse(fs.readFileSync(path.join(PASTA, 'config.json'), 'utf8'));
const ARQ_LOG = path.join(PASTA, 'logs', 'atualizacao.log');
const ARQ_IDS = path.join(PASTA, 'dados', 'escudos-por-id.json');

function registrar(msg) {
  const linha = `${new Date().toLocaleString('pt-BR')}  ${msg}\n`;
  fs.mkdirSync(path.dirname(ARQ_LOG), { recursive: true });
  fs.appendFileSync(ARQ_LOG, linha);
  console.log(linha.trim());
}

function salvar(camp, dados) {
  const arq = path.join(PASTA, 'dados', `${camp.id}.js`);
  const tudo = { id: camp.id, nome: camp.nome, ano: camp.ano, destaque: config.destaque, atualizadoEm: new Date().toLocaleString('pt-BR'), ...dados };
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  // Arquivo .js (e não .json) para a página funcionar aberta direto do disco, sem servidor.
  const temp = arq + '.tmp';
  fs.writeFileSync(temp, `(window.CAMPEONATOS = window.CAMPEONATOS || {})[${JSON.stringify(camp.id)}] = ${JSON.stringify(tudo)};\n`);
  fs.renameSync(temp, arq);
}

function resumo(dados) {
  if (dados.status !== 'ok') return dados.mensagem;
  return dados.fases.map((f) => {
    const jogos = f.tipo === 'pontos' ? f.jogos : f.confrontos.flatMap((c) => c.jogos);
    return `${f.nome}: ${jogos.filter((j) => j.encerrado).length}/${jogos.length} jogos`;
  }).join(' | ');
}

// A página já mostra a edição nova com dados? (evita voltar ao ano anterior por uma falha passageira da fonte)
function jaTemEdicaoNova(camp) {
  try {
    const texto = fs.readFileSync(path.join(PASTA, 'dados', `${camp.id}.js`), 'utf8');
    return texto.includes(`"ano":${camp.ano},`) && texto.includes('"status":"ok"');
  } catch { return false; }
}

// Dados que já estão salvos (para reaproveitar as chances quando nenhuma rodada nova terminou).
function lerSalvo(camp) {
  try {
    const texto = fs.readFileSync(path.join(PASTA, 'dados', `${camp.id}.js`), 'utf8');
    return JSON.parse(texto.slice(texto.indexOf('] = ') + 4).trim().replace(/;$/, ''));
  } catch { return null; }
}

// Chances (%): recalcula só quando uma rodada termina; senão, mantém as que já estavam.
function anexarChances(camp, dados) {
  if (!camp.chances || dados.status !== 'ok') return;
  const c = { ...dados, ano: camp.ano };
  const sit = situacao(c);
  const antes = (lerSalvo(camp) || {}).chances;
  const doMesmoAno = antes && String(antes.assinatura || '').startsWith(`${camp.ano}|`);
  if (!sit) { if (doMesmoAno) dados.chances = antes; return; }
  if (doMesmoAno && antes.assinatura === sit.assinatura) { dados.chances = antes; return; }
  const inicio = Date.now();
  dados.chances = { ...calcularChances(c, camp.chances, sit.assinatura), rodada: sit.rodada };
  registrar(`${camp.id} ${camp.ano}: chances calculadas após a ${sit.rodada}ª rodada (${((Date.now() - inicio) / 1000).toFixed(1)} s)`);
}

// Artilharia: se a fonte falhar, mantém a que já estava salva (da mesma edição).
async function anexarArtilharia(camp, dados, ctx) {
  if (!camp.artilharia || dados.status !== 'ok') return;
  try {
    const a = await artilharia(camp, ctx);
    if (a) dados.artilharia = a;
  } catch (erro) {
    const antes = lerSalvo(camp);
    if (antes && antes.ano === camp.ano && antes.artilharia) dados.artilharia = antes.artilharia;
    registrar(`${camp.id} ${camp.ano}: artilharia não atualizada (${erro.message}); mantida a anterior`);
  }
}

async function principal() {
  const [soId, soAno] = process.argv.slice(2);
  const lista = config.campeonatos.filter((c) => !soId || c.id === soId);
  if (!lista.length) throw new Error(`Campeonato "${soId}" não existe no config.json`);

  // Escudos já descobertos por código de time (o Brasileirão ensina os da Copa do Brasil).
  let escudoPorId = {};
  try { escudoPorId = JSON.parse(fs.readFileSync(ARQ_IDS, 'utf8')); } catch {}

  for (const base of lista) {
    const camp = { ...base, ano: parseInt(soAno, 10) || base.ano };
    // Copa do Brasil tem times de nome parecido (ex.: Botafogo-SP): lá o escudo próprio vai só pelo código do time.
    const escudosNome = camp.escudosPorNome === false ? {} : { ...config.escudos, ...(camp.escudos || {}) };
    const ctx = { escudoPorId, escudosNome };
    try {
      const fonte = FONTES[camp.fonte];
      if (!fonte) throw new Error(`fonte "${camp.fonte}" desconhecida`);
      let dados = await fonte(camp, ctx);
      // Troca automática de ano: enquanto a edição nova ("ano") não for publicada, mostra a anterior ("anoReserva").
      // Só quando a fonte diz "aguardando"; erro de internet não troca nada. E não volta atrás se a edição nova já apareceu.
      if (dados.status === 'aguardando' && jaTemEdicaoNova(camp)) {
        registrar(`${camp.id} ${camp.ano}: a fonte respondeu sem dados; mantidos os dados anteriores`);
        continue;
      }
      if (dados.status === 'aguardando' && !soAno && camp.anoReserva) {
        const aviso = dados.mensagem;
        camp.ano = camp.anoReserva;
        dados = await fonte(camp, ctx);
        if (dados.status === 'ok') dados.aviso = [dados.aviso, `${aviso} Exibindo ${camp.ano}.`].filter(Boolean).join(' ');
      }
      anexarChances(camp, dados);
      await anexarArtilharia(camp, dados, ctx);
      salvar(camp, dados);
      registrar(`${camp.id} ${camp.ano}: ${resumo(dados)}`);
    } catch (erro) {
      // Em caso de erro, os dados anteriores desse campeonato continuam valendo.
      registrar(`ERRO ${camp.id} ${camp.ano}: ${erro.message}`);
      process.exitCode = 1;
    }
  }
  fs.writeFileSync(ARQ_IDS, JSON.stringify(escudoPorId));
}

principal().catch((erro) => { registrar(`ERRO: ${erro.message}`); process.exitCode = 1; });
