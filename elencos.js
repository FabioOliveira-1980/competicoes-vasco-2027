// Elencos do campinho (escale.html). Lista feita à mão: chegou ou saiu alguém, mude aqui.
// Quem entra e quem sai: decisão do Fabio, pelas pastas de jogadores/profissional. "mostrar: false" esconde o time. "volta": página do time, que tem o link para o campinho dele.
// Fotos: 220x220, soltas em jogadores/. Sem foto, aparecem as iniciais.
// Setores: gol, lat, zag, mei (volantes e meias), ata (pontas e centroavantes).
window.ELENCOS = [
  {
    id: 'profissional', nome: 'Profissional', mostrar: true, conferido: '27/12/2026',
    gol: ['Léo Jardim', 'Pablo', 'Phillipe Gabriel'],
    lat: ['Paulo Henrique', 'Puma Rodríguez', 'João Vitor', 'Lucas Piton', 'Cuiabano', 'Paulinho'],
    zag: ['Robert Renan', 'Saldivia', 'Lucas Freitas', 'Gabriel Pereira', 'Breno Sales'],
    mei: ['Thiago Mendes', 'Santiago Sosa', 'Cauan Barros', 'Mateus Carvalho', 'Euder', 'Lescano', 'Guilherme Estrella', 'Ramon Rique'],
    ata: ['Andrés Gómez', 'Carlos Vinícius', 'Mosquera', 'David', 'Hinestroza', 'Loide Augusto', 'Colidio', 'Bruno Duarte', 'Brenner', 'Spinelli', 'Adson', 'Andrey Fernandes'],
    // Fotos escolhidas pelo Fabio, que decidiu publicar sem autorização do clube (27/12/2026).
    // Se alguém pedir a retirada: apague a linha do jogador e o arquivo; volta a aparecer com as iniciais.
    fotos: {
      'Léo Jardim': { arquivo: 'jogadores/leo-jardim.jpg' },
      'Pablo': { arquivo: 'jogadores/pablo.jpg' },
      'Puma Rodríguez': { arquivo: 'jogadores/puma-rodriguez.jpg' },
      'Paulo Henrique': { arquivo: 'jogadores/paulo-henrique.jpg' },
      'João Vitor': { arquivo: 'jogadores/joao-vitor.jpg' },
      'Gabriel Pereira': { arquivo: 'jogadores/gabriel-pereira.jpg' },
      'Saldivia': { arquivo: 'jogadores/saldivia.jpg' },
      'Robert Renan': { arquivo: 'jogadores/robert-renan.jpg' },
      'Lucas Freitas': { arquivo: 'jogadores/lucas-freitas.jpg' },
      'Lucas Piton': { arquivo: 'jogadores/lucas-piton.jpg' },
      'Cuiabano': { arquivo: 'jogadores/cuiabano.jpg' },
      'Paulinho': { arquivo: 'jogadores/paulinho.jpg' },
      'Thiago Mendes': { arquivo: 'jogadores/thiago-mendes.jpg' },
      'Mateus Carvalho': { arquivo: 'jogadores/mateus-carvalho.jpg' },
      'Cauan Barros': { arquivo: 'jogadores/cauan-barros.jpg' },
      'Ramon Rique': { arquivo: 'jogadores/ramon-rique.jpg' },
      'Santiago Sosa': { arquivo: 'jogadores/santiago-sosa.jpg' },
      'Lescano': { arquivo: 'jogadores/lescano.jpg' },
      'David': { arquivo: 'jogadores/david.jpg' },
      'Andrés Gómez': { arquivo: 'jogadores/andres-gomez.jpg' },
      'Adson': { arquivo: 'jogadores/adson.jpg' },
      'Hinestroza': { arquivo: 'jogadores/hinestroza.jpg' },
      'Brenner': { arquivo: 'jogadores/brenner.jpg' },
      'Spinelli': { arquivo: 'jogadores/spinelli.jpg' },
      'Colidio': { arquivo: 'jogadores/colidio.jpg' },
      'Bruno Duarte': { arquivo: 'jogadores/bruno-duarte.jpg' },
      'Loide Augusto': { arquivo: 'jogadores/loide-augusto.jpg' },
      'Carlos Vinícius': { arquivo: 'jogadores/carlos-vinicius.jpg' },
      'Mosquera': { arquivo: 'jogadores/mosquera.jpg' },
      'Breno Sales': { arquivo: 'jogadores/breno-sales.jpg' },
      'Phillipe Gabriel': { arquivo: 'jogadores/phillipe-gabriel.jpg' },
      'Andrey Fernandes': { arquivo: 'jogadores/andrey-fernandes.jpg' },
    },
  },
  {
    // Inscritos na Copinha 2027, divulgados em 22/12/2026.
    id: 'sub-20', nome: 'Sub-20', volta: 'sub-20.html', mostrar: true, conferido: '27/12/2026',
    gol: ['Lucas Andrade', 'Alemão', 'Miguel', 'Oséias'],
    lat: ['Breno', 'Lucas Melim', 'Erik Leite', 'Alisson'],
    zag: ['Kaique Ferreira', 'Breno Sales', 'Cristopher', 'Renan', 'Villar', 'Yuri Domingues'],
    mei: ['Léo Félix', 'Bernardo Manes', 'Guilherme Melo', 'Luís Felipe', 'Tedesco', 'Lorenzzo', 'Medina'],
    ata: ['Matheus Lopes', 'Juninho', 'Allan Santos', 'Ian', 'Lucas Ovídio', 'Bruno Lopes', 'Pedro Augusto', 'Diego Minete', 'Rodrigo Júnior'],
    fotos: { 'Breno Sales': { arquivo: 'jogadores/breno-sales.jpg' } },
  },
  {
    // Elenco de outubro/2026 (Wikipédia), sem as 8 que o clube não renovou e com a Annaysa, anunciada para 2027.
    // Aninha e Tita sobem da base, mas falta saber a posição.
    id: 'feminino', nome: 'Feminino', fem: true, volta: 'feminino.html', mostrar: true, conferido: '27/12/2026',
    gol: ['Renata', 'Maria Alyce', 'Belinha'],
    lat: ['Mayara', 'Arielly', 'Liz Barreto', 'Fernanda'],
    zag: ['Vilmara', 'Lidy', 'Ludmila', 'Isa Matos'],
    mei: ['Juh Morais', 'Emilly', 'Arce', 'Derrico', 'Gabi Rocha', 'Myla', 'Graciela Martínez', 'Carolzinha', 'Nayara Couto'],
    ata: ['Lourdes', 'Annaysa', 'Tefah', 'Helô', 'Silmara', 'Giovanna', 'Avril', 'Vick'],
  },
];
