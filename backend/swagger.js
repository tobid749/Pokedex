// backend/swagger.js
// Genera swagger_output.json a partir de las anotaciones de app.js
// y despues levanta el servidor (mismo patron visto en clase).

const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Pokedex API',
    description:
      'API propia desarrollada para el TP de Swagger. Actúa como proxy documentado sobre PokeAPI (búsqueda de Pokémon, listado y tipos) y agrega un CRUD propio en memoria para gestionar una lista de Pokémon favoritos.',
    version: '1.0.0',
  },
  host: 'localhost:3000',
  basePath: '/',
  schemes: ['http'],
  tags: [
    {
      name: 'Pokemon',
      description: 'Consulta de Pokémon (proxy documentado sobre PokeAPI)',
    },
    {
      name: 'Tipos',
      description: 'Consulta de tipos de Pokémon (proxy sobre PokeAPI)',
    },
    {
      name: 'Favoritos',
      description: 'CRUD propio para administrar una lista de Pokémon favoritos',
    },
  ],
  definitions: {
    Favorito: {
      nombre: 'pikachu',
      nota: 'Mi Pokémon inicial',
      fechaAgregado: '2026-09-04T12:00:00.000Z',
    },
    NuevoFavorito: {
      nombre: 'pikachu',
      nota: 'Mi Pokémon inicial',
    },
    Error: {
      error: 'Descripción del error ocurrido',
    },
  },
};

const outputFile = './swagger_output.json';
const endpointsFiles = ['./app.js'];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  require('./app');
});
