// backend/app.js
// API propia de la Pokedex: actua como proxy documentado sobre PokeAPI
// y agrega un CRUD propio de "favoritos" en memoria.

const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerFile = require('./swagger_output.json');

const app = express();
const PORT = process.env.PORT || 3000;

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

app.use(express.json());

// Sirve el frontend original (Index.html, Styles.css, Index.js) desde la raiz del proyecto.
app.use(express.static(path.join(__dirname, '..')));

// Documentacion interactiva de la API
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

// ------------------------------------------------------------------
// "Base de datos" en memoria para favoritos
// ------------------------------------------------------------------
let favoritos = [];

function buscarFavorito(nombre) {
  return favoritos.find(
    (f) => f.nombre.toLowerCase() === String(nombre).toLowerCase()
  );
}

// ------------------------------------------------------------------
// GET /api/pokemon/:nombreOrId -> obtiene un pokemon por nombre o id
// ------------------------------------------------------------------
app.get('/api/pokemon/:nombreOrId', async (req, res) => {
  // #swagger.tags = ['Pokemon']
  // #swagger.description = 'Obtiene los datos completos de un Pokémon por nombre o ID, consultando PokéAPI.'
  /* #swagger.parameters['nombreOrId'] = {
       in: 'path',
       description: 'Nombre (en minúsculas) o ID numérico del Pokémon. Ej: pikachu, 25',
       required: true,
       type: 'string'
  } */
  try {
    const { nombreOrId } = req.params;
    const respuesta = await fetch(
      `${POKEAPI_BASE}/pokemon/${String(nombreOrId).toLowerCase()}`
    );

    if (respuesta.status === 404) {
      // #swagger.responses[404] = { schema: { $ref: '#/definitions/Error' }, description: 'El Pokémon no existe.' }
      return res
        .status(404)
        .json({ error: `No se encontró el Pokémon "${nombreOrId}".` });
    }
    if (!respuesta.ok) {
      // #swagger.responses[500] = { schema: { $ref: '#/definitions/Error' }, description: 'Error al consultar PokéAPI.' }
      return res.status(500).json({ error: 'Error al consultar PokéAPI.' });
    }

    const data = await respuesta.json();
    // #swagger.responses[200] = { description: 'Pokémon encontrado.' }
    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ------------------------------------------------------------------
// GET /api/pokemon -> lista paginada de pokemones
// ------------------------------------------------------------------
app.get('/api/pokemon', async (req, res) => {
  // #swagger.tags = ['Pokemon']
  // #swagger.description = 'Obtiene un listado paginado de Pokémon.'
  /* #swagger.parameters['limit'] = {
       in: 'query',
       description: 'Cantidad de resultados a devolver (default 20).',
       required: false,
       type: 'integer'
  } */
  /* #swagger.parameters['offset'] = {
       in: 'query',
       description: 'Cantidad de resultados a saltear desde el inicio (default 0).',
       required: false,
       type: 'integer'
  } */
  try {
    const limit = req.query.limit || 20;
    const offset = req.query.offset || 0;
    const respuesta = await fetch(
      `${POKEAPI_BASE}/pokemon?limit=${limit}&offset=${offset}`
    );

    if (!respuesta.ok) {
      // #swagger.responses[500] = { schema: { $ref: '#/definitions/Error' }, description: 'Error al consultar PokéAPI.' }
      return res.status(500).json({ error: 'Error al consultar PokéAPI.' });
    }

    const data = await respuesta.json();
    // #swagger.responses[200] = { description: 'Listado de Pokémon.' }
    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ------------------------------------------------------------------
// GET /api/tipo/:nombre -> informacion de un tipo de pokemon
// ------------------------------------------------------------------
app.get('/api/tipo/:nombre', async (req, res) => {
  // #swagger.tags = ['Tipos']
  // #swagger.description = 'Obtiene información de un tipo de Pokémon (por ejemplo qué Pokémon pertenecen a ese tipo).'
  /* #swagger.parameters['nombre'] = {
       in: 'path',
       description: 'Nombre del tipo. Ej: electric, water, fire',
       required: true,
       type: 'string'
  } */
  try {
    const { nombre } = req.params;
    const respuesta = await fetch(
      `${POKEAPI_BASE}/type/${String(nombre).toLowerCase()}`
    );

    if (respuesta.status === 404) {
      // #swagger.responses[404] = { schema: { $ref: '#/definitions/Error' }, description: 'El tipo no existe.' }
      return res
        .status(404)
        .json({ error: `No se encontró el tipo "${nombre}".` });
    }
    if (!respuesta.ok) {
      // #swagger.responses[500] = { schema: { $ref: '#/definitions/Error' }, description: 'Error al consultar PokéAPI.' }
      return res.status(500).json({ error: 'Error al consultar PokéAPI.' });
    }

    const data = await respuesta.json();
    // #swagger.responses[200] = { description: 'Información del tipo encontrada.' }
    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ------------------------------------------------------------------
// GET /api/favoritos -> lista los favoritos guardados
// ------------------------------------------------------------------
app.get('/api/favoritos', (req, res) => {
  // #swagger.tags = ['Favoritos']
  // #swagger.description = 'Lista todos los Pokémon marcados como favoritos.'
  // #swagger.responses[200] = { description: 'Listado de favoritos.' }
  res.status(200).json(favoritos);
});

// ------------------------------------------------------------------
// POST /api/favoritos -> agrega un pokemon a favoritos
// ------------------------------------------------------------------
app.post('/api/favoritos', async (req, res) => {
  // #swagger.tags = ['Favoritos']
  // #swagger.description = 'Agrega un Pokémon a la lista de favoritos. Verifica contra PokéAPI que el Pokémon exista.'
  /* #swagger.parameters['body'] = {
       in: 'body',
       required: true,
       schema: { $ref: '#/definitions/NuevoFavorito' }
  } */
  try {
    const { nombre, nota } = req.body || {};

    if (!nombre || String(nombre).trim() === '') {
      // #swagger.responses[400] = { schema: { $ref: '#/definitions/Error' }, description: 'Falta el nombre del Pokémon.' }
      return res
        .status(400)
        .json({ error: 'El campo "nombre" es obligatorio.' });
    }

    const nombreNormalizado = nombre.trim().toLowerCase();

    if (buscarFavorito(nombreNormalizado)) {
      // #swagger.responses[409] = { schema: { $ref: '#/definitions/Error' }, description: 'El Pokémon ya está en favoritos.' }
      return res
        .status(409)
        .json({ error: `"${nombreNormalizado}" ya está en favoritos.` });
    }

    // Verificamos que el pokemon exista de verdad antes de guardarlo
    const respuesta = await fetch(`${POKEAPI_BASE}/pokemon/${nombreNormalizado}`);
    if (respuesta.status === 404) {
      // #swagger.responses[404] = { schema: { $ref: '#/definitions/Error' }, description: 'El Pokémon no existe.' }
      return res
        .status(404)
        .json({ error: `No se encontró el Pokémon "${nombreNormalizado}".` });
    }

    const nuevoFavorito = {
      nombre: nombreNormalizado,
      nota: nota || '',
      fechaAgregado: new Date().toISOString(),
    };
    favoritos.push(nuevoFavorito);

    // #swagger.responses[201] = { schema: { $ref: '#/definitions/Favorito' }, description: 'Favorito creado.' }
    res.status(201).json(nuevoFavorito);
  } catch (e) {
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ------------------------------------------------------------------
// PUT /api/favoritos/:nombre -> actualiza la nota de un favorito
// ------------------------------------------------------------------
app.put('/api/favoritos/:nombre', (req, res) => {
  // #swagger.tags = ['Favoritos']
  // #swagger.description = 'Actualiza la nota de un favorito ya existente.'
  /* #swagger.parameters['nombre'] = {
       in: 'path',
       description: 'Nombre del Pokémon favorito a modificar.',
       required: true,
       type: 'string'
  } */
  /* #swagger.parameters['body'] = {
       in: 'body',
       required: true,
       schema: { nota: 'Mi favorito de siempre' }
  } */
  const { nombre } = req.params;
  const { nota } = req.body || {};

  const favorito = buscarFavorito(nombre);
  if (!favorito) {
    // #swagger.responses[404] = { schema: { $ref: '#/definitions/Error' }, description: 'El favorito no existe.' }
    return res
      .status(404)
      .json({ error: `"${nombre}" no está en la lista de favoritos.` });
  }

  favorito.nota = nota || '';
  // #swagger.responses[200] = { schema: { $ref: '#/definitions/Favorito' }, description: 'Favorito actualizado.' }
  res.status(200).json(favorito);
});

// ------------------------------------------------------------------
// DELETE /api/favoritos/:nombre -> elimina un favorito
// ------------------------------------------------------------------
app.delete('/api/favoritos/:nombre', (req, res) => {
  // #swagger.tags = ['Favoritos']
  // #swagger.description = 'Elimina un Pokémon de la lista de favoritos.'
  /* #swagger.parameters['nombre'] = {
       in: 'path',
       description: 'Nombre del Pokémon favorito a eliminar.',
       required: true,
       type: 'string'
  } */
  const { nombre } = req.params;
  const indice = favoritos.findIndex(
    (f) => f.nombre.toLowerCase() === String(nombre).toLowerCase()
  );

  if (indice === -1) {
    // #swagger.responses[404] = { schema: { $ref: '#/definitions/Error' }, description: 'El favorito no existe.' }
    return res
      .status(404)
      .json({ error: `"${nombre}" no está en la lista de favoritos.` });
  }

  const [eliminado] = favoritos.splice(indice, 1);
  // #swagger.responses[200] = { description: 'Favorito eliminado.' }
  res.status(200).json({ mensaje: 'Favorito eliminado.', favorito: eliminado });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Documentación Swagger en http://localhost:${PORT}/api-docs`);
});

module.exports = app;
