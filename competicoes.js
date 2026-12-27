// Competições do Feminino e do Sub-20 que ainda não têm tabela: uma aba para cada, com os times, as datas e a situação do Vasco.
// Para mudar, edite as listas abaixo. Time: ['Nome', 'UF', escudo, 'observação'].
// Escudo: 'nome' = arquivo da pasta escudos/; número = clube na CBF; 'ferj:N' = clube na FERJ; 'espn:N' = clube na ESPN; '' = sem escudo.
(function () {
  const A1 = [
    ['América', 'MG', 59897], ['Atlético Mineiro', 'MG', 'atletico-mg'], ['Atlético Piauiense', 'PI', 59737, 'Subiu da A2'],
    ['Bahia', 'BA', 'bahia'], ['Corinthians', 'SP', 'corinthians'], ['Cruzeiro', 'MG', 'cruzeiro'], ['Ferroviária', 'SP', 20038],
    ['Flamengo', 'RJ', 'flamengo'], ['Fluminense', 'RJ', 'fluminense'], ['Grêmio', 'RS', 'gremio'], ['Internacional', 'RS', 'internacional'],
    ['Juventude', 'RS', 'juventude'], ['Minas Brasília', 'DF', 40164, 'Subiu da A2'], ['Minas do Sul', 'MG', 60368, 'Subiu da A2'],
    ['Mixto', 'MT', 20064], ['Palmeiras', 'SP', 'palmeiras'], ['Red Bull Bragantino', 'SP', 'bragantino'], ['Santos', 'SP', 'santos'],
    ['São Paulo', 'SP', 'sao-paulo'], ['Vasco', 'RJ', 'vasco', 'Subiu da A2'],
  ];
  // A2 de 2027: 10 que ficaram, 2 que caíram do A1 e 4 que subiram da A3.
  const A2 = [
    ['3B', 'AM', 55491], ['Ação', 'MT', 35054], ['Botafogo', 'RJ', 'botafogo'], ['Ceará', 'CE', 20031], ['Doce Mel', 'BA', 35125],
    ['Juventude', 'SE', 63107], ['Paysandu', 'PA', 20017], ['Pérolas Negras', 'RJ', 54897], ['Planalto', 'GO', 37668],
    ['Portuguesa', 'AP', 57406], ['Realidade Jovem', 'SP', 57068], ['Rio Negro', 'RR', 20772], ['Sport', 'PE', 20010],
    ['Taubaté', 'SP', 58117], ['Vila Nova', 'GO', 'vila-nova'], ['Vitória', 'BA', 'vitoria'],
  ];
  const semObs = (lista) => lista.map((t) => t.slice(0, 3));

  const FEMININO = [
    {
      aba: 'Brasileirão A1', titulo: 'Brasileirão Feminino A1 2027',
      listas: [{ nome: 'Os 20 times de 2027', times: A1 }],
      notas: ['Ficaram os 16 primeiros de 2026 e subiram quatro da A2. O Minas do Sul é o antigo Itabirito, que mudou de nome.'],
      dados: [
        ['Quando', '14/02 a 03/10'],
        ['Vasco', 'Vaga garantida', 'Subiu como campeão da A2 de 2026. Na final, venceu o Minas do Sul por 3 a 1 fora e perdeu por 2 a 1 em São Januário (4 a 3 na soma).'],
        ['Pausa', '24/06 a 25/07', 'Copa do Mundo Feminina, no Brasil'],
      ],
      fim: 'A classificação, os jogos e a artilharia entram aqui quando a CBF publicar a tabela.',
    },
    {
      aba: 'Copa do Brasil', titulo: 'Copa do Brasil Feminina 2027',
      listas: [{ nome: 'Times do A1', times: semObs(A1) }, { nome: 'Times da A2', times: A2 }],
      notas: ['São 68 clubes: estes 36 e mais 32 da A3, que ainda não estão definidos. A lista segue a regra de 2026, que dava vaga a todos os clubes das três divisões. A CBF ainda não publicou a relação oficial.'],
      dados: [
        ['Quando', '07/04 a 14/11'],
        ['Vasco', 'Vaga esperada, por estar no A1', 'O regulamento de 2027 ainda não saiu.'],
        ['Em 2026', 'Vasco eliminado pelo São Paulo', 'Antes, passou por Araguari e América-MG.'],
      ],
      fim: 'Os confrontos entram aqui quando a CBF publicar a tabela.',
    },
    {
      aba: 'Carioca', titulo: 'Carioca Feminino 2027',
      listas: [{ nome: 'Quem jogou em 2026', times: [
        ['Araruama', 'RJ', 'ferj:60116'], ['Botafogo', 'RJ', 'botafogo'], ['Búzios', 'RJ', 'ferj:60148'], ['Cabofriense', 'RJ', 20218],
        ['Campos', 'RJ', 'ferj:60106'], ['Flamengo', 'RJ', 'flamengo'], ['Fluminense', 'RJ', 'fluminense', 'Campeão'], ['Heips', 'RJ', 32479],
        ['Pérolas Negras', 'RJ', 54897], ['Vasco', 'RJ', 'vasco'],
      ] }],
      notas: ['A lista de 2027 pode mudar. A FERJ ainda não divulgou a competição.'],
      dados: [
        ['Quando', 'Entre 04/08 e 22/12', 'Período que a CBF reservou aos estaduais. Em 2026, foi de 10/10 a 30/11.'],
        ['Vasco', 'Participação esperada', 'Jogou a edição de 2026.'],
      ],
      fim: 'Os times e os jogos de 2027 entram aqui quando a FERJ publicar a tabela.',
    },
  ];

  const SUB20 = [
    {
      aba: 'Libertadores', titulo: 'Libertadores Sub-20 2027',
      listas: [{ nome: 'Os 12 times de 2027', times: [
        ['Academia Cantolao', 'Peru', 'espn:18442'], ['Cerro Porteño', 'Paraguai', 'espn:2671'], ['Deportes Tolima', 'Colômbia', 'espn:5489'],
        ['Huracán', 'Argentina', 'espn:10'], ['LDU Quito', 'Equador', 'espn:4816'], ['Nacional', 'Paraguai', 'espn:5584'],
        ['Peñarol', 'Uruguai', 'espn:2683'], ['Santiago Wanderers', 'Chile', 'espn:3552', 'Atual campeão'],
        ['Universidad Católica', 'Chile', 'espn:885'], ['Vasco', 'Brasil', 'vasco'],
        ['A definir', 'Bolívia', ''], ['A definir', 'Venezuela', ''],
      ] }],
      notas: ['Lista divulgada pela imprensa em 12/12/2026. A Conmebol ainda vai confirmar os 12.'],
      dados: [
        ['Quando', '06/03 a 21/03'],
        ['Onde', 'Paraguai'],
        ['Vasco', 'Vaga garantida', 'Veio com o título da Supercopa do Brasil Sub-20 de 2026: 3 a 1 no Atlético Mineiro. É a primeira vez do Vasco na competição.'],
      ],
      fim: 'Os grupos e os jogos entram aqui depois do sorteio.',
    },
    {
      aba: 'Brasileirão', titulo: 'Brasileirão Sub-20 2027',
      listas: [{ nome: 'Os 20 times de 2027', times: [
        ['América', 'MG', 59897], ['Athletico Paranaense', 'PR', 'athletico-pr'], ['Atlético Mineiro', 'MG', 'atletico-mg', 'Subiu da Série B'],
        ['Bahia', 'BA', 'bahia'], ['Botafogo', 'RJ', 'botafogo'], ['Ceará', 'CE', 20031, 'Subiu da Série B'], ['Corinthians', 'SP', 'corinthians'],
        ['Cruzeiro', 'MG', 'cruzeiro'], ['Cuiabá', 'MT', 20800], ['Flamengo', 'RJ', 'flamengo'], ['Fluminense', 'RJ', 'fluminense'],
        ['Goiás', 'GO', 20028, 'Subiu da Série B'], ['Grêmio', 'RS', 'gremio'], ['Juventude', 'RS', 'juventude'], ['Palmeiras', 'SP', 'palmeiras'],
        ['Red Bull Bragantino', 'SP', 'bragantino'], ['Santos', 'SP', 'santos'], ['São Paulo', 'SP', 'sao-paulo'],
        ['Vasco', 'RJ', 'vasco', 'Atual campeão'], ['Vitória', 'BA', 'vitoria'],
      ] }],
      notas: ['Ficaram os 17 primeiros de 2026 e subiram três da Série B, como manda o regulamento. A CBF ainda não publicou a relação oficial.'],
      dados: [
        ['Quando', 'Datas de 2027 ainda não divulgadas', 'Em 2026, foi de 20/02 a 04/09.'],
        ['Vasco', 'Vaga garantida', 'É o atual campeão. Na final de 2026, perdeu por 1 a 0 em casa e venceu o Palmeiras por 2 a 0 fora.'],
      ],
      fim: 'A classificação, os jogos e a artilharia entram aqui quando a CBF publicar a tabela.',
    },
    {
      aba: 'Copa do Brasil', titulo: 'Copa do Brasil Sub-20 2027',
      listas: [{ nome: 'Os 64 times de 2026', times: [
        ['Amazonas','AM',64052], ['América','PE',20403], ['América','RN',62025], ['Athletic','MG',59896],
        ['Athletico Paranaense','PR','athletico-pr'], ['Atlético de Alagoinhas','BA',20236], ['Atlético Mineiro','MG','atletico-mg'], ['Atlético Piauiense','PI',59737],
        ['Bahia','BA','bahia'], ['Barra','SC',40387], ['Batalhão','TO',38083], ['Botafogo','RJ','botafogo'],
        ['Cascavel','PR',21922], ['Ceará','CE',20031], ['Chapecoense','SC','chapecoense'], ['Confiança','PB',37800],
        ['Criciúma','SC',20019], ['Cruzeiro','MG','cruzeiro'], ['CSA','AL',20045], ['CSE','AL',35522],
        ['Cuiabá','MT',20800], ['Esporte de Patos','PB',37796], ['Estrela de Março','BA',35150], ['Falcon','SE',58978],
        ['Ferroviário','CE',20091], ['Flamengo','RJ','flamengo'], ['Fortaleza','CE','fortaleza'], ['Forte','ES',35481],
        ['Galvez','AC',32816], ['Genus','RO',20259], ['Goiás','GO',20028], ['Grêmio','RS','gremio'],
        ['Grêmio Santo Antônio','MS',55602], ['Guanabara City','GO',37579], ['Independente','AP',21010], ['Internacional','RS','internacional'],
        ['Liga de Miranda','MA',59331], ['Luverdense','MT',21725], ['Macapá','AP',20401], ['Monte Roraima','RR',62190],
        ['Nacional','AM',20050], ['Náutico','PE',20023], ['Naviraiense','MS',21821], ['Operário','PR',20106],
        ['Palmeiras','SP','palmeiras'], ['Paysandu','PA',20017], ['Piauí','PI',20111], ['QFC','RN',62340],
        ['Real','RS',55113], ['Real Brasília','DF',20263], ['Rio Branco','ES',62546], ['Santa Cruz','AC',61294],
        ['Santa Cruz','PE',20039], ['Santos','SP','santos'], ['São Luís','MA',54321], ['São Paulo','SP','sao-paulo'],
        ['São Raimundo','RR',21638], ['Sergipe','SE',20034], ['Sobradinho','DF',20124], ['Trindade','GO',21748],
        ['Tuna Luso','PA',20100], ['União','RO',35665], ['União Atlético Clube','TO',20389], ['Vasco','RJ','vasco'],
      ] }],
      notas: ['A lista de 2027 vai mudar, porque as vagas dependem dos estaduais sub-20.'],
      dados: [
        ['Quando', 'Datas de 2027 ainda não divulgadas', 'Em 2026, foi de 08/09 a 04/12.'],
        ['Vasco', 'Vaga esperada', 'É o atual campeão carioca sub-20. O regulamento de 2027 ainda não saiu.'],
        ['Em 2026', 'Vasco eliminado pelo Flamengo, nos pênaltis'],
      ],
      fim: 'Os confrontos entram aqui quando a CBF publicar a tabela.',
    },
    {
      aba: 'Carioca', titulo: 'Carioca Sub-20 2027',
      listas: [{ nome: 'Quem jogou em 2026', times: [
        ['Bangu', 'RJ', 'bangu'], ['Boavista', 'RJ', 'boavista'], ['Botafogo', 'RJ', 'botafogo'], ['Flamengo', 'RJ', 'flamengo'],
        ['Fluminense', 'RJ', 'fluminense'], ['Madureira', 'RJ', 'madureira'], ['Maricá', 'RJ', 'ferj:60118'], ['Nova Iguaçu', 'RJ', 'nova-iguacu'],
        ['Portuguesa', 'RJ', 'portuguesa-rj'], ['Sampaio Corrêa', 'RJ', 'sampaio-correa'], ['Vasco', 'RJ', 'vasco', 'Campeão'], ['Volta Redonda', 'RJ', 'volta-redonda'],
      ] }],
      notas: ['A lista de 2027 pode mudar. A FERJ ainda não divulgou a competição.'],
      dados: [
        ['Quando', 'Datas de 2027 ainda não divulgadas', 'Em 2026, foi de 08/08 a 28/11.'],
        ['Vasco', 'Participação esperada', 'É o atual campeão. Ganhou do Botafogo nos pênaltis na final de 2026.'],
      ],
      fim: 'Os times e os jogos de 2027 entram aqui quando a FERJ publicar a tabela.',
    },
    {
      aba: 'Copa Rio', titulo: 'Copa Rio Sub-20 2027',
      listas: [{ nome: 'Quem jogou em 2026', times: [
        ['America', 'RJ', 20046], ['Bangu', 'RJ', 'bangu'], ['Boavista', 'RJ', 'boavista'], ['Botafogo', 'RJ', 'botafogo'],
        ['Cabofriense', 'RJ', 20218], ['Flamengo', 'RJ', 'flamengo'], ['Fluminense', 'RJ', 'fluminense'], ['Madureira', 'RJ', 'madureira'],
        ['Maricá', 'RJ', 'ferj:60118'], ['Nova Iguaçu', 'RJ', 'nova-iguacu'], ['Olaria', 'RJ', 20054], ['Portuguesa', 'RJ', 'portuguesa-rj'],
        ['Resende', 'RJ', 21881], ['Sampaio Corrêa', 'RJ', 'sampaio-correa'], ['Vasco', 'RJ', 'vasco', 'Campeão'], ['Volta Redonda', 'RJ', 'volta-redonda'],
      ] }],
      notas: ['A lista de 2027 pode mudar. A FERJ ainda não divulgou a competição.'],
      dados: [
        ['Quando', 'Datas de 2027 ainda não divulgadas', 'Em 2026, foi de 07/03 a 10/05.'],
        ['Vasco', 'Participação esperada', 'É o atual campeão. Ganhou do America na final de 2026.'],
      ],
      fim: 'Os times e os jogos de 2027 entram aqui quando a FERJ publicar a tabela.',
    },
  ];

  const COMPS = document.body.dataset.pagina === 'feminino' ? FEMININO : SUB20;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const urlEscudo = (e) => {
    if (typeof e === 'number') return `https://conteudo.cbf.com.br/clubes/${e}/escudo.jpg`;
    const [origem, id] = e.split(':');
    if (origem === 'ferj') return `https://ferj360.azurewebsites.net/futebolcarioca/logo/${id}.jpg`;
    if (origem === 'espn') return `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`;
    return `escudos/${e}.png`;
  };
  const timeHtml = ([nome, uf, escudo, obs]) => `<li${nome === 'Vasco' ? ' class="destaque"' : ''}>
    ${escudo ? `<img class="escudo" src="${urlEscudo(escudo)}" alt="" loading="lazy">` : '<span class="escudo"></span>'}
    <span>${esc(nome)} <small>${esc(uf)}</small></span>${obs ? `<em>${esc(obs)}</em>` : ''}</li>`;
  const compHtml = (c) => `<section>
      ${c.listas.map((l) => `<h2>${esc(l.nome)}</h2><ul class="times-a1">${l.times.map(timeHtml).join('')}</ul>`).join('')}
      ${c.notas.map((n) => `<p class="obs">${esc(n)}</p>`).join('')}
    </section>
    <section>
      <h2>Sobre a competição</h2>
      <dl class="datas-fem">${c.dados.map(([t, v, d]) => `<dt>${esc(t)}</dt><dd>${esc(v)}${d ? `<small>${esc(d)}</small>` : ''}</dd>`).join('')}</dl>
      <p class="obs">${esc(c.fim)}</p>
    </section>`;

  // Abas: no Sub-20 a primeira (Copinha) é da pagina.js; as outras são criadas aqui. O endereço (#libertadores) guarda a aba aberta.
  const $ = (id) => document.getElementById(id);
  const chave = (c) => c.aba.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
  const nav = document.querySelector('.abas');
  const copinha = $('abaOficial');
  const area = document.createElement('main');
  area.className = 'feminino';
  area.hidden = true;
  $('conteudo').after(area);
  const botoes = COMPS.map((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.aba;
    b.onclick = () => { history.replaceState(null, '', '#' + chave(c)); abrir(c); };
    nav.appendChild(b);
    return b;
  });
  function abrir(c) {
    if (copinha) { copinha.classList.remove('ativa'); $('atualizado').textContent = ''; }
    botoes.forEach((b, i) => b.classList.toggle('ativa', COMPS[i] === c));
    $('titulo').textContent = c.titulo.replace(/-/g, '\u2011');
    area.innerHTML = compHtml(c);
    area.hidden = false;
    $('conteudo').hidden = true;
  }
  if (copinha) {
    copinha.addEventListener('click', () => {
      history.replaceState(null, '', location.pathname + location.search);
      botoes.forEach((b) => b.classList.remove('ativa'));
      area.hidden = true;
      $('conteudo').hidden = false;
    });
  }
  const pedida = COMPS.find((c) => '#' + chave(c) === location.hash) || (copinha ? null : COMPS[0]);
  if (pedida) abrir(pedida);
})();
