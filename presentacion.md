# Presentación — chuleta rápida

## Qué es esto (30 segundos)

Una Pokédex web: buscás un Pokémon por nombre y te muestra imagen, tipo, peso y
altura. Antes el frontend llamaba directo a la PokeAPI (externa). Para este TP le
agregué un **backend propio en Node/Express** que:

- hace de **proxy** hacia la PokeAPI (para los datos de Pokémon/tipos), y
- tiene un **CRUD propio de favoritos** (en memoria, sin base de datos).

Todo eso lo documenté con **Swagger** (`swagger-autogen` + `swagger-ui-express`),
accesible en `/api-docs`, donde se puede probar cada endpoint en vivo.

## Cómo ejecutarlo

```bash
cd backend
npm install
npm run generate-docs   # genera la doc y levanta el server
```

- App: `http://localhost:3000/`
- Swagger: `http://localhost:3000/api-docs`

(Si ya existe `swagger_output.json`, alcanza con `npm start`.)

## Los 7 endpoints (para nombrarlos de memoria)

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/pokemon/:nombreOrId` | Trae un Pokémon por nombre o ID |
| GET | `/api/pokemon` | Lista paginada (`?limit=&offset=`) |
| GET | `/api/tipo/:nombre` | Info de un tipo (ej: electric) |
| GET | `/api/favoritos` | Lista mis favoritos |
| POST | `/api/favoritos` | Agrega un favorito |
| PUT | `/api/favoritos/:nombre` | Edita la nota de un favorito |
| DELETE | `/api/favoritos/:nombre` | Borra un favorito |

Los 3 GET de arriba **no inventan datos**: le preguntan a la PokeAPI real y devuelven
lo mismo que ella. Los 4 de favoritos sí son míos, viven en un array en memoria.

## Cómo explicar el código si preguntan

**"¿Cómo fluye una búsqueda?"**
`Index.js` (frontend) → `fetch("/api/pokemon/pikachu")` → llega a `app.js`
(Express) → `app.js` le hace `fetch` a `pokeapi.co` → si existe, reenvía el mismo
JSON; si no, responde 404 con mensaje propio.

**"¿Por qué agregaste favoritos si no estaba en el TP original?"**
Porque la consigna de Swagger pide mostrar POST/PUT/DELETE, y la PokeAPI es de solo
lectura (no tiene forma de "crear" o "borrar" nada ahí). Favoritos me da un caso de
escritura real para documentar y probar.

**"¿Cómo se genera la documentación de Swagger?"**
`swagger.js` define título, tags y modelos, y le dice a `swagger-autogen` que lea
`app.js`. Ahí, arriba de cada ruta, hay comentarios especiales
(`// #swagger.description = '...'`) que esa librería detecta y usa para armar el
`swagger_output.json`. Ese JSON es lo que `swagger-ui-express` convierte en la
página visual de `/api-docs`.

**"¿Dónde se guardan los favoritos? ¿Persisten?"**
No, es un array en memoria (`let favoritos = []` en `app.js`). Se pierden al
reiniciar el servidor — a propósito, para no meter una base de datos y mantener el
foco del TP en Swagger.

**"¿Por qué el backend está en una carpeta separada (`/backend`) y no en la raíz?"**
Porque el frontend ya tenía un `Index.js` en la raíz, y en Windows los nombres de
archivo no distinguen mayúsculas/minúsculas — `index.js` (patrón típico de backend)
hubiera pisado al `Index.js` del frontend. Separar en `/backend` evita el choque.

**"¿Qué códigos de error maneja?"** 200 (ok), 201 (favorito creado), 400 (falta el
nombre), 404 (no existe el Pokémon/tipo/favorito), 409 (favorito duplicado), 500
(falló la PokeAPI o error interno).

## Si algo no arranca

- Falta `swagger_output.json` → corré `npm run generate-docs` en vez de `npm start`.
- Puerto 3000 ocupado → cerrá el proceso anterior o `PORT=4000 npm start`.

## Dónde está cada cosa (por si piden mostrar código)

- `backend/app.js` — rutas y lógica.
- `backend/swagger.js` — configuración de Swagger (qué genera la doc).
- `Index.js` (raíz) — frontend, solo cambió la URL base.
- `TP_Swagger.md` — entrega formal completa (para leer/adjuntar).
- `backend/README.md` — explicación técnica más larga, por si querés repasar antes.
