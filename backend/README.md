# Backend de la Pokédex — cómo funciona (para alguien que nunca vio el proyecto)

Este backend tiene **dos trabajos**:

1. Servir el frontend original de la Pokédex (`Index.html`, `Styles.css`, `Index.js`,
   que viven un nivel arriba, en la raíz del repo).
2. Exponer una API propia (`/api/...`) que el frontend consume, y documentarla con
   Swagger en `/api-docs`.

No hay base de datos: los "favoritos" viven en un array en memoria (`let favoritos = []`
en `app.js`). Si reiniciás el servidor, se pierden. Es intencional — el objetivo del
TP es mostrar cómo se documenta una API con Swagger, no armar persistencia real.

## Archivos y para qué sirve cada uno

| Archivo                  | Qué es                                                                                     |
|---------------------------|---------------------------------------------------------------------------------------------|
| `app.js`                  | El servidor Express. Acá viven todas las rutas (`app.get`, `app.post`, etc.) y `app.listen`. |
| `swagger.js`              | Script que **genera** la documentación. Define título, tags y modelos, y le dice a `swagger-autogen` que lea `app.js` para armar la spec. |
| `swagger_output.json`     | El archivo generado por `swagger.js`. Es la "spec" (especificación) que `swagger-ui-express` convierte en la interfaz visual de `/api-docs`. Se regenera cada vez que corrés `npm run generate-docs`; no hace falta tocarlo a mano. |
| `package.json`            | Dependencias (`express`, `swagger-ui-express`, `swagger-autogen`) y los scripts `npm start` / `npm run generate-docs`. |

## El flujo de una request, paso a paso

Ejemplo: el usuario busca "pikachu" en el buscador de la Pokédex.

```
1. El navegador (Index.js) hace: fetch("/api/pokemon/pikachu")
2. Esa request llega a app.js, a esta ruta:
     app.get('/api/pokemon/:nombreOrId', async (req, res) => { ... })
3. app.js NO tiene los datos de pikachu. Así que él mismo hace de "cliente":
     fetch(`https://pokeapi.co/api/v2/pokemon/pikachu`)
   (esto es la PokeAPI, la API pública real de Pokémon)
4. Si PokeAPI responde 404 -> nuestra API responde 404 con un mensaje en español.
   Si responde bien -> nuestra API reenvía el mismo JSON tal cual, con status 200.
5. Index.js recibe la respuesta exactamente igual que antes (cuando llamaba
   directo a pokeapi.co), así que no tuvo que cambiar su lógica de mostrarPokemon().
```

Por eso a este backend se le dice "proxy documentado": no guarda ni transforma los
datos de Pokémon, solo los intermedia y los **documenta** con Swagger. Los únicos
datos propios que guarda son los **favoritos**.

Para favoritos el flujo es más simple, todo pasa dentro de `app.js`, sin llamar a
PokeAPI (salvo en el POST, que sí valida contra PokeAPI que el Pokémon exista antes
de guardarlo):

```
POST /api/favoritos  { "nombre": "pikachu" }
  -> valida que venga "nombre" (si no, 400)
  -> valida que no esté ya guardado (si está, 409)
  -> le pregunta a PokeAPI si "pikachu" existe (si no, 404)
  -> lo agrega al array `favoritos` en memoria
  -> responde 201 con el objeto creado
```

## ¿Qué son esos comentarios raros `// #swagger.description = ...`?

Dentro de cada ruta en `app.js` vas a ver comentarios como:

```js
// #swagger.tags = ['Pokemon']
// #swagger.description = 'Obtiene los datos completos de un Pokémon...'
```

Esto **no es documentación normal para humanos** (aunque también sirve para eso) —
es la sintaxis que entiende la librería `swagger-autogen`. Cuando corrés
`node swagger.js`, esa librería lee el archivo `app.js`, encuentra estos comentarios
pegados a cada `app.get/post/put/delete`, y arma automáticamente el
`swagger_output.json` con esa info (a qué grupo pertenece cada endpoint, qué
parámetros recibe, qué respuestas puede devolver). Sin esos comentarios, Swagger
igual detectaría que la ruta existe, pero sin descripciones ni ejemplos.

## Cómo correrlo

```bash
cd backend
npm install

# Primera vez, o cada vez que cambies las rutas/comentarios de app.js:
npm run generate-docs   # regenera swagger_output.json y levanta el servidor

# Si swagger_output.json ya está generado y no cambiaste rutas:
npm start
```

Con el servidor corriendo:

- Pokédex (frontend): http://localhost:3000/
- API propia: http://localhost:3000/api/pokemon/pikachu (por ejemplo)
- Documentación interactiva Swagger: http://localhost:3000/api-docs

En `/api-docs` podés desplegar cualquier endpoint, tocar "Try it out", completar
parámetros y ejecutarlo de verdad contra este mismo servidor — no es una simulación,
te va a devolver la respuesta real (incluyendo los datos que trae desde PokeAPI).

## Errores comunes al levantarlo

- **"Cannot find module './swagger_output.json'"**: corré primero
  `npm run generate-docs` (no `npm start`) para que ese archivo se genere.
- **Puerto 3000 ocupado**: cerrá el proceso anterior o corré con otro puerto:
  `PORT=4000 npm start` (Linux/Mac) o `$env:PORT=4000; npm start` (PowerShell).
