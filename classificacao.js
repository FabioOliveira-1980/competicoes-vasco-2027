// Calcula a classificação a partir dos jogos. Usado pelo simulador (navegador) e pelos testes (Node).
// times: [{ id, time, escudo, vermelhos, amarelos }]  (cartões: os reais da CBF; o simulador não prevê cartões)
// jogos: [{ mandante: { id }, visitante: { id }, gm, gv }]  (gm/gv null = jogo sem placar)
// Desempate (regulamento CBF): pontos, vitórias, saldo, gols pró, confronto direto (só entre 2 times),
// menos cartões vermelhos, menos cartões amarelos. No lugar do sorteio, ordem alfabética.
// Com desempate = "conmebol": pontos, saldo, gols pró, gols como visitante, ordem alfabética.
(function (raiz) {
  function calcularClassificacao(times, jogos, desempate) {
    const t = {};
    for (const x of times) {
      t[x.id] = { id: x.id, time: x.time, escudo: x.escudo, vermelhos: x.vermelhos || 0, amarelos: x.amarelos || 0,
        pts: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, aprov: 0, golsFora: 0 };
    }
    // Conta também jogos contra times de fora da lista (no Carioca, os grupos se enfrentam entre si).
    const validos = jogos.filter((j) => Number.isInteger(j.gm) && Number.isInteger(j.gv) && (t[j.mandante.id] || t[j.visitante.id]));
    const somar = (x, pro, contra) => {
      if (!x) return;
      x.j++; x.gp += pro; x.gc += contra;
      if (pro > contra) { x.v++; x.pts += 3; } else if (pro < contra) { x.d++; } else { x.e++; x.pts++; }
    };
    for (const j of validos) {
      somar(t[j.mandante.id], j.gm, j.gv);
      somar(t[j.visitante.id], j.gv, j.gm);
      if (t[j.visitante.id]) t[j.visitante.id].golsFora += j.gv;
    }
    const lista = Object.values(t);
    // Aproveitamento: a CBF corta as casas decimais (71,9% vira 71%).
    for (const x of lista) { x.sg = x.gp - x.gc; x.aprov = x.j ? Math.floor((x.pts * 100) / (x.j * 3)) : 0; }

    // Pontos e gols de "a" contra "b" (só os jogos entre os dois).
    function confronto(a, b) {
      let pa = 0, pb = 0, ga = 0, gb = 0;
      for (const j of validos) {
        if (!((j.mandante.id === a.id && j.visitante.id === b.id) || (j.mandante.id === b.id && j.visitante.id === a.id))) continue;
        const golsA = j.mandante.id === a.id ? j.gm : j.gv, golsB = j.mandante.id === a.id ? j.gv : j.gm;
        ga += golsA; gb += golsB;
        if (golsA > golsB) pa += 3; else if (golsA < golsB) pb += 3; else { pa++; pb++; }
      }
      return pb - pa || gb - ga;
    }

    if (desempate === 'conmebol') {
      lista.sort((a, b) => b.pts - a.pts || b.sg - a.sg || b.gp - a.gp || b.golsFora - a.golsFora || a.time.localeCompare(b.time, 'pt-BR'));
      lista.forEach((x, i) => { x.pos = i + 1; });
      return lista;
    }
    const principais = (a, b) => b.pts - a.pts || b.v - a.v || b.sg - a.sg || b.gp - a.gp;
    const finais = (a, b) => a.vermelhos - b.vermelhos || a.amarelos - b.amarelos || a.time.localeCompare(b.time, 'pt-BR');
    lista.sort(principais);

    // Desempata cada grupo de times iguais nos critérios principais.
    const resultado = [];
    for (let i = 0; i < lista.length;) {
      let f = i + 1;
      while (f < lista.length && principais(lista[i], lista[f]) === 0) f++;
      const grupo = lista.slice(i, f);
      grupo.sort((a, b) => (grupo.length === 2 ? confronto(a, b) : 0) || finais(a, b));
      resultado.push(...grupo);
      i = f;
    }
    resultado.forEach((x, i) => { x.pos = i + 1; });
    return resultado;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { calcularClassificacao };
  else raiz.calcularClassificacao = calcularClassificacao;
})(this);
