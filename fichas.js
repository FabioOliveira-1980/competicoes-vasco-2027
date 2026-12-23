// Fichas dos jogos do Vasco já publicadas e nomes curtos dos times. Usado pela tabela (pagina.js) e por jogos.js.
// Ficha nova: crie a página e acrescente uma linha aqui: 'campeonato|rodada|Mandante x Visitante': 'arquivo.html'
// (em mata-mata, no lugar da rodada vai o nome da fase; a ordem dos times separa a ida da volta).
(function () {
  const FICHAS = {
    'carioca|1|Vasco x Madureira': 'vasco-x-madureira-carioca-2027.html',
  };
  // Nomes curtos para caber na tabela (o nome oficial da fonte continua nos dados).
  const NOME_CURTO = { 'Athletico Paranaense': 'Athletico-PR', 'Atlético Mineiro': 'Atlético-MG', 'Red Bull Bragantino': 'RB Bragantino', 'Vasco da Gama': 'Vasco' };
  window.nomeTime = (n) => { const x = String(n || '').trim().replace(/\s+(SAF|Saf|S\.A\.F\.?|S\/A|FC)$/, ''); return NOME_CURTO[x] || x; };
  window.fichaDoJogo = (campId, etapa, j) => {
    if (!j || !j.mandante || !j.visitante) return null;
    const times = [window.nomeTime(j.mandante.nome), window.nomeTime(j.visitante.nome)];
    return times.includes('Vasco') ? FICHAS[`${campId}|${etapa}|${times.join(' x ')}`] || null : null;
  };
})();
