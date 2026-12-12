// Simulação: placares efetivos, classificações e vencedores do mata-mata.
// Usado pelo simulador (navegador) e pelo cálculo das chances (Node).
(function (raiz) {
  const calcularClassificacao = typeof module !== 'undefined' && module.exports ? require('./classificacao').calcularClassificacao : raiz.calcularClassificacao;

  // palpites: { chave: [gols do mandante, gols do visitante] }
  // sortear (opcional, usado no cálculo das chances): (mandante, visitante) => [gm, gv] para jogo sem placar;
  //   (null, null, 'pen') => [pa, pb] para pênaltis.
  function simular(c, modoSim, palpites, sortear) {
    const est = { classif: {}, confrontos: {} };
    const placar = (f, j) => {
      if (modoSim === 'hoje' && j.encerrado) return [j.mandante.gols, j.visitante.gols, true];
      const p = palpites[`${f.id}|${j.rodada}-${j.mandante.id}-${j.visitante.id}`] || (sortear ? sortear(j.mandante, j.visitante) : []);
      return [p[0] ?? null, p[1] ?? null, false];
    };
    // 1) Fases de pontos: classificação de cada grupo.
    for (const f of c.fases.filter((x) => x.tipo === 'pontos')) {
      const jogos = f.jogos.map((j) => { const [gm, gv] = placar(f, j); return { mandante: j.mandante, visitante: j.visitante, gm, gv }; });
      est.classif[f.id] = {};
      for (const g of f.grupos) {
        const times = g.times.map((t) => ({ ...t, vermelhos: modoSim === 'hoje' ? t.vermelhos : 0, amarelos: modoSim === 'hoje' ? t.amarelos : 0 }));
        est.classif[f.id][g.nome] = calcularClassificacao(times, jogos, f.desempate);
      }
    }
    // 2) Mata-mata: resolve lados (posição no grupo, vencedor ou perdedor de outro confronto) e o resultado.
    const indice = {};
    c.fases.filter((x) => x.tipo === 'mata-mata').forEach((f) => f.confrontos.forEach((cf) => { indice[cf.id] = { f, cf }; }));
    const resolver = (lado) => {
      const usarFonte = lado.fonte && (modoSim === 'zero' || !lado.time);
      if (!usarFonte) return lado.time || null;
      const fo = lado.fonte;
      if (fo.tipo === 'posicao') {
        const t = ((est.classif[fo.fase] || {})[fo.grupo] || [])[fo.pos - 1];
        return t ? { id: t.id, nome: t.time, escudo: t.escudo } : null;
      }
      const r = fo.confronto && indice[fo.confronto] ? avaliar(indice[fo.confronto].f, indice[fo.confronto].cf) : null;
      return r ? r[fo.tipo] || null : null;
    };
    function avaliar(f, cf) {
      if (est.confrontos[cf.id] !== undefined) return est.confrontos[cf.id];
      est.confrontos[cf.id] = null; // evita laço
      const A = resolver(cf.a), B = resolver(cf.b);
      const n = cf.pernas || cf.jogos.length || 1;
      const pernas = [];
      for (let i = 0; i < n; i++) {
        const real = cf.jogos[i];
        const ids = real ? [real.mandante.id, real.visitante.id] : [];
        const confere = real && A && B && ids.includes(A.id) && ids.includes(B.id);
        const mandante = confere ? (real.mandante.id === A.id ? A : B) : (i % 2 === 0 ? A : B);
        const visitante = mandante === A ? B : A;
        const chave = `${f.id}|${cf.id}|${i}`;
        if (confere && real.encerrado && modoSim === 'hoje') {
          pernas.push({ chave, real, mandante, visitante, gm: real.mandante.gols, gv: real.visitante.gols, fixo: true,
            pen: real.mandante.penaltis != null || real.visitante.penaltis != null ? [real.mandante.penaltis, real.visitante.penaltis] : null });
        } else {
          const p = palpites[chave] || (sortear && A && B ? sortear(mandante, visitante) : []);
          pernas.push({ chave, real: confere ? real : (A && B ? null : real), mandante, visitante, gm: p[0] ?? null, gv: p[1] ?? null, fixo: false, pen: null });
        }
      }
      const golsDe = (t) => pernas.reduce((s, p) => s + (p.mandante === t ? p.gm : p.gv), 0);
      const completo = A && B && pernas.every((p) => Number.isInteger(p.gm) && Number.isInteger(p.gv));
      const r = { A, B, pernas, completo, aggA: completo ? golsDe(A) : null, aggB: completo ? golsDe(B) : null, vencedor: null, perdedor: null, precisaPen: false, penA: null, penB: null };
      if (completo) {
        if (r.aggA !== r.aggB) {
          r.vencedor = r.aggA > r.aggB ? A : B;
        } else {
          r.precisaPen = true;
          const ultima = pernas[pernas.length - 1];
          let pen = ultima.pen && Number.isInteger(ultima.pen[0]) && Number.isInteger(ultima.pen[1]) ? ultima.pen : null;
          if (pen) pen = ultima.mandante === A ? pen : [pen[1], pen[0]];
          else { const p = palpites[`${f.id}|${cf.id}|pen`] || (sortear ? sortear(null, null, 'pen') : []); pen = [p[0] ?? null, p[1] ?? null]; r.penEditavel = true; }
          r.penA = pen[0]; r.penB = pen[1];
          if (Number.isInteger(r.penA) && Number.isInteger(r.penB) && r.penA !== r.penB) r.vencedor = r.penA > r.penB ? A : B;
        }
        if (r.vencedor) r.perdedor = r.vencedor === A ? B : A;
      }
      est.confrontos[cf.id] = r;
      return r;
    }
    est.avaliar = avaliar;
    return est;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { simular };
  else raiz.simular = simular;
})(this);
