// Fichas dos jogos do Vasco já publicadas e nomes curtos dos times. Usado pela tabela (pagina.js) e por jogos.js.
// Ficha nova: crie a página e acrescente uma linha aqui: 'campeonato|rodada|Mandante x Visitante': 'arquivo.html'
// (em mata-mata, no lugar da rodada vai o nome da fase; a ordem dos times separa a ida da volta).
(function () {
  const FICHAS = {
    'carioca|1|Vasco x Madureira': 'vasco-x-madureira-carioca-2027.html',
    'carioca|2|Boavista x Vasco': 'boavista-x-vasco-carioca-2027.html',
    'carioca|3|Vasco x Botafogo': 'vasco-x-botafogo-carioca-2027.html',
    'carioca|4|Fluminense x Vasco': 'fluminense-x-vasco-carioca-2027.html',
    'carioca|5|Americano x Vasco': 'americano-x-vasco-carioca-2027.html',
    'carioca|6|Vasco x Portuguesa-RJ': 'vasco-x-portuguesa-carioca-2027.html',
    'copinha|1|Vasco x Camaçariense': 'vasco-x-camacariense-copinha-2027.html',
    'copinha|2|Barra-SC x Vasco': 'barra-x-vasco-copinha-2027.html',
    'copinha|3|União Mogi x Vasco': 'uniao-mogi-x-vasco-copinha-2027.html',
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
